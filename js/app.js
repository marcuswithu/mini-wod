// =====================================================================
// mini-WOD: app (sem dependências, roda direto no navegador)
// Rotas:  #/            início (busca de movimentos + treinos + histórico)
//         #/m/<id>      página de um movimento (GIF grande)
//         #/w/<id>      página de um treino
// =====================================================================

const app = document.getElementById("app");
const HISTORY_KEY = "miniwod.history.v1";

// ---------- utilidades ----------
const norm = (s) => (s || "").toString().normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const esc = (s) => (s || "").toString().replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDate = (iso) => { const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const fmtClock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

function loadHistory() { try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; } }
function saveHistory(list) { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); return true; } catch { return false; } }

function searchMovements(q) {
  const nq = norm(q);
  const all = Object.entries(MOVEMENTS).map(([id, m]) => ({ id, ...m }));
  if (!nq) return all.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const words = nq.split(/\s+/);
  return all
    .map((m) => {
      const hay = norm([m.name, m.category, m.works, m.description, ...(m.aliases || [])].join(" | "));
      if (!words.every((w) => hay.includes(w))) return null;
      const score = norm(m.name).startsWith(nq) ? 0 : norm(m.name).includes(nq) ? 1 : 2;
      return { ...m, score };
    })
    .filter(Boolean)
    .sort((a, b) => a.score - b.score || a.name.localeCompare(b.name, "pt-BR"));
}

function workoutsUsing(moveId) {
  const out = [];
  WORKOUTS.forEach((w) => w.blocks.forEach((b) => b.items.forEach((it) => {
    if (it.move === moveId) out.push({ w, b, it });
  })));
  return out;
}

const effortText = (w) => (w.effortMax ? `${w.effort} a ${w.effortMax}/10` : `${w.effort}/10`);

const roundReps = (w) => {
  const amrap = w.blocks.find((b) => b.type === "amrap");
  return amrap ? amrap.items.reduce((s, it) => s + (it.count || 0), 0) : 0;
};

// ---------- conversor lb <-> kg ----------
const LB_TO_KG = 0.45359237;
const fmtNum = (n) => (Math.round(n * 10) / 10).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
const parseNum = (s) => parseFloat(String(s).replace(",", "."));

function converterHtml() {
  const eq = (typeof EQUIPMENT !== "undefined" ? EQUIPMENT : []);
  return `
    <section class="converter">
      <h2 class="section-title">Converter peso</h2>
      <div class="conv-row">
        <label><input type="text" inputmode="decimal" data-unit="lb" placeholder="0"><span>lb</span></label>
        <span class="conv-eq">=</span>
        <label><input type="text" inputmode="decimal" data-unit="kg" placeholder="0"><span>kg</span></label>
      </div>
      ${eq.length ? `<p class="muted small">${eq.map((e) => `${esc(e.name)}: <b>${fmtNum(e.kg)} kg</b> = <b>${fmtNum(e.kg / LB_TO_KG)} lb</b>`).join(" · ")}</p>` : ""}
    </section>`;
}

function setupConverter(root) {
  const conv = root.querySelector(".converter");
  if (!conv) return;
  const lb = conv.querySelector('[data-unit="lb"]'), kg = conv.querySelector('[data-unit="kg"]');
  lb.addEventListener("input", () => { const v = parseNum(lb.value); kg.value = isNaN(v) ? "" : fmtNum(v * LB_TO_KG); });
  kg.addEventListener("input", () => { const v = parseNum(kg.value); lb.value = isNaN(v) ? "" : fmtNum(v / LB_TO_KG); });
}

// ---------- tela inicial ----------
let lastQuery = "";

function renderHome() {
  normalizeHistory();
  const workouts = [...WORKOUTS].sort((a, b) => b.number - a.number);
  const hist = loadHistory();
  app.innerHTML = `
    <section>
      <h2 class="section-title">Treinos</h2>
      <div class="wod-list">
        ${workouts.map((w) => `
          <a class="wod-card" href="#/w/${w.id}">
            <div class="wod-num">${w.number}</div>
            <div class="wod-info">
              <strong>${esc(w.title)} · ${esc(w.format)}</strong>
              <span>${fmtDate(w.date)} · ${esc(w.mode)} · esforço ${effortText(w)}</span>
            </div>
            <span class="chev">›</span>
          </a>`).join("")}
      </div>
    </section>

    <a class="gif-card" href="#/gifteca">
      <div class="gif-card-icon">GIF</div>
      <div class="wod-info"><strong>GIFteca de movimentos</strong><span>${Object.keys(MOVEMENTS).length} movimentos · buscar pelo nome</span></div>
      <span class="chev">›</span>
    </a>

    ${converterHtml()}

    <section>
      <h2 class="section-title">Histórico</h2>
      <div id="hist-box"><p class="muted small">Carregando...</p></div>
    </section>
  `;

  setupConverter(app);
  fillHistory();
}

// explicação do movimento (GIFteca, página do movimento e janela por cima do treino)
const firstSentence = (t) => (t || "").split(/(?<=\.)\s/)[0];
function moveInfoHtml(m) {
  return `
    ${m.description ? `<div class="info-sec"><h3>O que é</h3><p>${esc(m.description)}</p></div>` : ""}
    ${m.works ? `<div class="info-sec"><h3>O que trabalha</h3><p>${esc(m.works)}</p></div>` : ""}
    ${m.tips ? `<div class="info-sec"><h3>Como fazer</h3><p>${esc(m.tips)}</p></div>` : ""}`;
}

// imagem do movimento, ou aviso quando o GIF ainda não chegou
const gifImg = (m, lazy) => m.gif ? `<img src="${m.gif}" alt="${esc(m.name)}"${lazy ? ' loading="lazy"' : ""}>` : `<div class="gif-soon"><span>GIF em breve</span><strong>${esc(m.name)}</strong></div>`;

// ---------- GIFteca ----------
function renderGifteca() {
  app.innerHTML = `
    <a href="#/" class="back">‹ Início</a>
    <section class="search-wrap">
      <h1 class="page-title">GIFteca</h1>
      <label for="q" class="eyebrow">Buscar movimento</label>
      <input id="q" type="search" placeholder="ex: swing, flexão, squat..." autocomplete="off" value="${esc(lastQuery)}">
      <div id="results"></div>
    </section>`;
  const input = document.getElementById("q");
  const results = document.getElementById("results");
  const draw = () => {
    lastQuery = input.value;
    const list = searchMovements(input.value);
    if (!list.length) { results.innerHTML = `<p class="muted">Nenhum movimento encontrado.</p>`; return; }
    // Um único resultado: já mostra o GIF direto
    if (list.length === 1 && input.value.trim()) {
      const m = list[0];
      results.innerHTML = `
        <a class="single-hit" href="#/m/${m.id}">
          ${gifImg(m)}
          <div><strong>${esc(m.name)}</strong><span>${esc(m.category || "")}</span></div>
        </a>
        <div class="info-box">${moveInfoHtml(m)}<a class="btn ghost info-more" href="#/m/${m.id}">Ver página do movimento</a></div>`;
      return;
    }
    results.innerHTML = `<ul class="move-list">${list.map((m) => `
      <li><a href="#/m/${m.id}" class="move-row"><div><strong>${esc(m.name)}</strong> <span class="cat">${esc(m.category || "")}</span><p class="move-desc">${esc(firstSentence(m.description))}</p></div><span class="chev">›</span></a></li>`).join("")}</ul>`;
  };
  input.addEventListener("input", draw);
  draw();
}

// ---------- página de movimento ----------
function renderMovement(id) {
  const m = MOVEMENTS[id];
  if (!m) return renderNotFound();
  const uses = workoutsUsing(id);
  app.innerHTML = `
    <a href="#/gifteca" class="back">‹ GIFteca</a>
    <article class="move-page">
      <span class="eyebrow">${esc(m.category || "Movimento")}</span>
      <h1>${esc(m.name)}</h1>
      <div class="gif-frame big">${gifImg(m)}</div>
      <div class="info-box">${moveInfoHtml(m)}</div>
      ${m.aliases && m.aliases.length ? `<p class="aliases">Também chamado de: ${m.aliases.map(esc).join(", ")}</p>` : ""}
      ${uses.length ? `
        <h2 class="section-title">Aparece em</h2>
        <ul class="move-list">${uses.map(({ w, b, it }) => `
          <li><a href="#/w/${w.id}"><strong>${esc(w.title)} · ${esc(b.title)}</strong><span>${esc(it.reps)}${it.detail ? ` (${esc(it.detail)})` : ""}</span><span class="chev">›</span></a></li>`).join("")}
        </ul>` : ""}
    </article>
  `;
}

// ---------- página de treino ----------
const timers = {};
let wakeLock = null;

async function keepAwake(on) {
  try {
    if (on && "wakeLock" in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request("screen");
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { /* sem suporte, tudo bem */ }
}

let audioCtx = null;
// Som: no iPhone/iPad o som de sites segue o modo silencioso, a menos que a página
// peça a sessão de áudio "playback" (que toca no silencioso, mas pausa a música de outros apps).
const SOUND_KEY = "miniwod.sound.v1";
const soundMode = () => { try { return localStorage.getItem(SOUND_KEY) || "sempre"; } catch { return "sempre"; } };
function applySoundMode() {
  try { if (navigator.audioSession) navigator.audioSession.type = soundMode() === "sempre" ? "playback" : "auto"; } catch {}
}
function unlockAudio() {
  try {
    applySoundMode();
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state !== "running") audioCtx.resume();
    const src = audioCtx.createBufferSource(); src.buffer = audioCtx.createBuffer(1, 1, 22050);
    src.connect(audioCtx.destination); src.start(0);
  } catch {}
}
["pointerdown", "touchend", "click"].forEach((ev) => document.addEventListener(ev, unlockAudio, { capture: true }));
document.addEventListener("visibilitychange", () => { if (!document.hidden && audioCtx && audioCtx.state !== "running") audioCtx.resume().catch(() => {}); });

function soundHtml() {
  const m = soundMode();
  return `
    <div class="sound-row">
      <span class="lbl">Som do timer</span>
      <div class="seg" id="sound-seg">
        <button data-sound="sempre" class="${m === "sempre" ? "on" : ""}">Tocar no silencioso</button>
        <button data-sound="silencioso" class="${m !== "sempre" ? "on" : ""}">Seguir o silencioso</button>
      </div>
      <button class="btn ghost test-sound" id="test-sound">Testar som</button>
      <p class="muted small sound-hint">${m === "sempre" ? "Toca mesmo com o aparelho no silencioso. Se houver música tocando em outro app, ela pausa." : "Respeita o modo silencioso e deixa a música de outros apps tocando junto. No silencioso, não apita."}</p>
    </div>`;
}
function setupSound() {
  const seg = document.getElementById("sound-seg");
  if (!seg) return;
  seg.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    try { localStorage.setItem(SOUND_KEY, b.dataset.sound); } catch {}
    applySoundMode();
    const box = seg.closest(".sound-row"); box.outerHTML = soundHtml(); setupSound();
  }));
  document.getElementById("test-sound").addEventListener("click", () => { unlockAudio(); beep(990, 0.35, 2); });
}

function beep(freq = 880, dur = 0.18, times = 1) {
  try {
    applySoundMode();
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state !== "running") audioCtx.resume();
    for (let i = 0; i < times; i++) {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = freq; o.connect(g); g.connect(audioCtx.destination);
      const t = audioCtx.currentTime + i * (dur + 0.12);
      g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.start(t); o.stop(t + dur);
    }
  } catch { /* sem áudio */ }
  try { navigator.vibrate && navigator.vibrate(times > 1 ? [200, 100, 200, 100, 400] : 150); } catch {}
}

const blockMinutes = (b) => (b.cycles ? b.cycles * b.items.length : b.minutes);
let emomCycles = 0; // ciclos escolhidos no EMOM com seleção (lido pelo placar)

function cycleSelectHtml(b) {
  return `
    <div class="log-row iv-rounds"><span class="lbl">Ciclos</span>
      <div class="seg cyc">${b.cycleOptions.map((n) => `<button data-cycles="${n}" class="${n === b.cycles ? "on" : ""}">${n} (${n * b.items.length} min)</button>`).join("")}</div>
    </div>`;
}

function timerHtml(key, minutes, emomSize = 0, tap = false) {
  return `
    <div class="timer${emomSize ? " emom" : ""}" data-timer="${key}" data-total="${minutes * 60000}" data-emom="${emomSize}" data-tap="${tap ? 1 : ""}">
      <div class="clock-wrap">
        <div class="clock">${fmtClock(minutes * 60000)}</div>
        ${emomSize ? `<div class="emom-status">Minuto 1 de ${minutes} · Ciclo 1 de ${Math.ceil(minutes / emomSize)}</div>` : ""}
      </div>
      <div class="timer-btns">
        <button class="btn primary" data-act="toggle">Iniciar</button>
        <button class="btn ghost" data-act="reset">Zerar</button>
      </div>
      ${tap ? `<button class="btn done-min" data-act="done-min" disabled>Terminei o minuto</button>` : ""}
    </div>`;
}

function setupTimer(el) {
  const key = el.dataset.timer, total = +el.dataset.total;
  const clock = el.querySelector(".clock"), toggle = el.querySelector('[data-act="toggle"]');
  const emomSize = +el.dataset.emom || 0;
  const block = el.closest(".block");
  const status = el.querySelector(".emom-status");
  const totalMin = Math.round(total / 60000);
  const t = timers[key] = { remaining: total, endAt: null, iv: null, warned: false, lastMin: 0, lastSec: null, taps: {} };
  const tapBtn = el.querySelector('[data-act="done-min"]');
  const bData = tapBtn ? (WORKOUTS.find((w) => key.startsWith(w.id)) || { blocks: [] }).blocks.find((x) => x.type === "emom") : null;

  // "Terminei o minuto": anota quantos segundos sobraram em cada minuto
  const publishEmom = (final) => {
    if (!bData) return;
    const doneMins = final ? totalMin : Math.floor((total - t.remaining) / 60000);
    const used = Object.keys(t.taps).length > 0;
    const no = [];
    for (let m = 0; m < doneMins; m++) {
      const it = bData.items[m % emomSize];
      if (it.rest) continue;
      if (t.taps[m] == null ? used : t.taps[m] <= 5) no.push(`${it.short || it.text} no ciclo ${Math.floor(m / emomSize) + 1}`);
    }
    emomResult = { semDescanso: used ? no.join(", ") : "", ciclos: final ? Math.ceil(totalMin / emomSize) : Math.floor(doneMins / emomSize) };
    document.dispatchEvent(new CustomEvent("emom-result"));
  };
  if (tapBtn) tapBtn.addEventListener("click", () => {
    if (!t.iv) return;
    const elapsed = total - (t.endAt - Date.now());
    const m = Math.floor(elapsed / 60000), left = Math.ceil((60000 - (elapsed % 60000)) / 1000);
    if (bData.items[m % emomSize].rest || t.taps[m] != null) return;
    t.taps[m] = left;
    block.querySelectorAll(".items .item")[m % emomSize].classList.add("is-tapped");
    tapBtn.textContent = `Descanso: ${left} s`; tapBtn.disabled = true;
    publishEmom(false);
  });

  // EMOM: destaca o exercício do minuto atual e apita na virada
  const emomUpdate = () => {
    const elapsed = total - t.remaining;
    const minIdx = Math.min(totalMin - 1, Math.floor(elapsed / 60000));       // 0..15
    const secLeft = Math.ceil((60000 - (elapsed % 60000)) / 1000);             // 60..1
    const cur = minIdx % emomSize;
    status.textContent = `Minuto ${minIdx + 1} de ${totalMin} · Ciclo ${Math.floor(minIdx / emomSize) + 1} de ${Math.ceil(totalMin / emomSize)} · ${secLeft}s`;
    block.querySelectorAll(".items .item").forEach((li, i) => li.classList.toggle("is-now", i === cur && t.remaining > 0));
    if (tapBtn) {
      const isRest = bData.items[cur].rest, tapped = t.taps[minIdx] != null;
      if (!tapped) { tapBtn.textContent = isRest ? "Minuto de descanso" : "Terminei o minuto"; tapBtn.disabled = !t.iv || isRest; }
      block.querySelectorAll(".items .item").forEach((li, i) => { if (i !== cur || !tapped) li.classList.remove("is-tapped"); });
    }
    if (t.iv) {
      if (minIdx !== t.lastMin) { t.lastMin = minIdx; beep(990, 0.35, 1); publishEmom(false); }
      else if (secLeft <= 3 && secLeft !== t.lastSec && t.remaining > 1000) beep(660, 0.1, 1);
      t.lastSec = secLeft;
    }
  };

  const tick = () => {
    t.remaining = t.endAt - Date.now();
    if (emomSize) emomUpdate();
    else if (!t.warned && t.remaining <= 60000 && total > 60000) { t.warned = true; beep(660, 0.15, 1); }
    if (t.remaining <= 0) {
      stop(); t.remaining = 0; el.classList.add("done"); toggle.textContent = "Fim!"; toggle.disabled = true;
      if (emomSize) { status.textContent = "Fim do EMOM!"; block.querySelectorAll(".item.is-now, .item.is-tapped").forEach((li) => li.classList.remove("is-now", "is-tapped")); }
      if (tapBtn) { tapBtn.disabled = true; tapBtn.textContent = "Fim!"; publishEmom(true); }
      beep(990, 0.3, 3);
    }
    clock.textContent = fmtClock(t.remaining);
  };
  const stop = () => { clearInterval(t.iv); t.iv = null; t.endAt = null; el.classList.remove("running"); keepAwake(Object.values(timers).some((x) => x.iv)); };

  toggle.addEventListener("click", () => {
    if (t.iv) { t.remaining = t.endAt - Date.now(); stop(); toggle.textContent = "Continuar"; return; }
    beep(880, 0.12, 1);
    t.endAt = Date.now() + t.remaining; t.iv = setInterval(tick, 250);
    el.classList.add("running"); toggle.textContent = "Pausar"; keepAwake(true);
  });
  el.querySelector('[data-act="reset"]').addEventListener("click", () => {
    stop(); t.remaining = total; t.warned = false; t.lastMin = 0; t.lastSec = null; t.taps = {}; el.classList.remove("done");
    if (tapBtn) { tapBtn.disabled = true; tapBtn.textContent = "Terminei o minuto"; emomResult = null; document.dispatchEvent(new CustomEvent("emom-result")); }
    block.querySelectorAll(".item.is-tapped").forEach((li) => li.classList.remove("is-tapped"));
    toggle.disabled = false; toggle.textContent = "Iniciar"; clock.textContent = fmtClock(total);
    if (emomSize) { emomUpdate(); block.querySelectorAll(".item.is-now").forEach((li) => li.classList.remove("is-now")); }
  });
}

function itemHtml(it, checkable, minuteLabel) {
  if (!it.move) {
    return `
    <li class="item text-only${checkable ? " checkable" : ""}">
      <div class="item-body">
        <div class="reps">${esc(it.reps)}</div>
        <div class="item-name plain">${esc(it.text)}</div>
        ${it.detail ? `<div class="detail">${esc(it.detail)}</div>` : ""}
      </div>
      ${checkable ? `<button class="check" aria-label="Marcar como feito">✓</button>` : ""}
    </li>`;
  }
  const m = MOVEMENTS[it.move] || { name: it.move, gif: "" };
  return `
    <li class="item${checkable ? " checkable" : ""}">
      <div class="gif-frame">${gifImg(m, true)}</div>
      <div class="item-body">
        ${minuteLabel ? `<div class="min-label">${esc(minuteLabel)}</div>` : ""}
        <div class="reps">${esc(it.reps)}</div>
        <a class="item-name" href="#/m/${it.move}">${esc(m.name)}</a>
        ${it.detail ? `<div class="detail">${esc(it.detail)}</div>` : ""}
      </div>
      ${checkable ? `<button class="check" aria-label="Marcar como feito">✓</button>` : ""}
    </li>`;
}

function renderWorkout(id) {
  const w = WORKOUTS.find((x) => x.id === id);
  if (!w) return renderNotFound();
  Object.values(timers).forEach((t) => clearInterval(t.iv));
  for (const k in timers) delete timers[k];
  const perRound = roundReps(w);

  app.innerHTML = `
    <a href="#/" class="back">‹ Início</a>
    <header class="wod-head">
      <span class="eyebrow">${fmtDate(w.date)} · ${esc(w.mode)}</span>
      <h1>${esc(w.title)} <small>${esc(w.format)}</small></h1>
      <div class="effort" title="Esforço alvo">
        ${Array.from({ length: 10 }, (_, i) => `<span class="${i < w.effort ? "on" : i < (w.effortMax || 0) ? "on soft" : ""}"></span>`).join("")}
        <b>${effortText(w)}</b>
      </div>
      ${w.totalTime || w.equipment || w.watch ? `
      <dl class="meta">
        ${w.totalTime ? `<div><dt>Tempo total</dt><dd>${esc(w.totalTime)}</dd></div>` : ""}
        ${w.equipment ? `<div><dt>Equipamento</dt><dd>${w.equipment.map(esc).join(", ")}</dd></div>` : ""}
        ${w.watch ? `<div><dt>Watch</dt><dd>${esc(w.watch)}</dd></div>` : ""}
      </dl>` : ""}
      ${w.notes && w.notes.length ? `<div class="notes">${w.notes.map((n) => `<p>${esc(n)}</p>`).join("")}</div>` : ""}
      ${soundHtml()}
      ${w.avoid && w.avoid.length ? `<div class="avoid"><strong>Quando não fazer</strong>${w.avoid.map((n) => `<p>${esc(n)}</p>`).join("")}</div>` : ""}
    </header>

    ${w.blocks.map((b, bi) => `
      <section class="block block-${b.type}">
        <div class="block-head">
          <h2>${esc(b.title)} <small class="block-min">${b.type === "fortime" ? `limite ${b.minutes} min` : b.type === "interval" ? `${intervalMinutes(b, b.rounds)} min` : `${blockMinutes(b)} min`}</small></h2>
        </div>
        ${b.instructions ? `<p class="muted">${esc(b.instructions)}</p>` : ""}
        ${b.type === "emom" && b.cycleOptions ? cycleSelectHtml(b) : ""}
        ${b.type === "fortime" ? forTimeHtml(b) : b.type === "interval" ? intervalHtml(b) : timerHtml(`${w.id}-${bi}`, blockMinutes(b), b.type === "emom" ? b.items.length : 0, b.tapToFinish)}
        <ul class="items">${b.items.map((it, i) => itemHtml(it, b.type === "warmup" || b.type === "cooldown", b.type === "emom" ? `Minuto ${i + 1}` : b.type === "interval" ? `Exercício ${i + 1}` : "")).join("")}</ul>
        ${b.type === "fortime" ? setsHtml(b) : ""}
        ${b.type === "amrap" && !w.log ? scoreHtml(perRound) : ""}
      </section>`).join("")}

    ${w.log ? logHtml(w) : ""}

    ${converterHtml()}
  `;

  emomResult = null;
  app.querySelectorAll(".timer:not(.ft):not(.iv)").forEach(setupTimer);
  app.querySelectorAll(".block-emom").forEach((blockEl) => {
    const bi = w.blocks.findIndex((x) => x.type === "emom"), b = w.blocks[bi];
    blockEl.querySelectorAll("[data-cycles]").forEach((btn) => btn.addEventListener("click", () => {
      const old = blockEl.querySelector(".timer");
      if (timers[old.dataset.timer] && timers[old.dataset.timer].iv) return; // não troca com o relógio rodando
      clearInterval((timers[old.dataset.timer] || {}).iv);
      const n = +btn.dataset.cycles, mins = n * b.items.length;
      blockEl.querySelectorAll("[data-cycles]").forEach((x) => x.classList.toggle("on", x === btn));
      blockEl.querySelector(".block-min").textContent = `${mins} min`;
      old.insertAdjacentHTML("afterend", timerHtml(`${w.id}-${bi}`, mins, b.items.length, b.tapToFinish));
      old.remove(); setupTimer(blockEl.querySelector(".timer"));
      emomResult = null; document.dispatchEvent(new CustomEvent("emom-result"));
    }));
  });
  app.querySelectorAll(".block-interval").forEach((el) => setupInterval(el, w.blocks.find((b) => b.type === "interval")));
  forTimeResult = null; forTimeRounds = null;
  app.querySelectorAll(".block-fortime").forEach((el) => setupForTime(el, w.blocks.find((b) => b.type === "fortime"), w.id));
  setupMoveOverlay();
  setupSound();
  setupConverter(app);
  app.querySelectorAll(".item.checkable").forEach((li) => {
    li.querySelector(".check").addEventListener("click", () => li.classList.toggle("is-done"));
  });
  if (w.log) setupLog(w);
  else if (perRound) setupScore(w, perRound);
}

function scoreHtml(perRound) {
  return `
    <div class="score">
      <h3>Placar</h3>
      <div class="steppers">
        <div class="stepper" data-field="rounds">
          <span class="lbl">Voltas completas</span>
          <div class="ctrl"><button data-d="-1">−</button><output>0</output><button data-d="1" class="plus">+</button></div>
        </div>
        <div class="stepper" data-field="extra">
          <span class="lbl">Reps extras</span>
          <div class="ctrl"><button data-d="-1">−</button><output>0</output><button data-d="1" class="plus">+</button></div>
        </div>
      </div>
      <p class="total">Total: <b id="total-reps">0</b> reps <span class="muted">(${perRound} por volta)</span></p>
      <label class="rpe">Esforço sentido
        <select id="rpe"><option value="">-</option>${Array.from({ length: 10 }, (_, i) => `<option>${i + 1}</option>`).join("")}</select>
      </label>
      <div class="score-btns">
        <button class="btn primary" id="save">Salvar resultado</button>
        <button class="btn ghost" id="copy">Copiar</button>
      </div>
      <p class="muted small" id="score-msg"></p>
    </div>`;
}

function setupScore(w, perRound) {
  const state = { rounds: 0, extra: 0 };
  const totalEl = document.getElementById("total-reps"), msg = document.getElementById("score-msg");
  const update = () => {
    app.querySelectorAll(".stepper").forEach((s) => (s.querySelector("output").textContent = state[s.dataset.field]));
    totalEl.textContent = state.rounds * perRound + state.extra;
  };
  app.querySelectorAll(".stepper").forEach((s) => s.querySelectorAll("button").forEach((b) =>
    b.addEventListener("click", () => { const f = s.dataset.field; state[f] = Math.max(0, state[f] + +b.dataset.d); update(); })));

  const summary = () => {
    const rpe = document.getElementById("rpe").value;
    return `${w.title} (${w.format}) · ${fmtDate(todayIso())}\n${state.rounds} voltas + ${state.extra} reps = ${state.rounds * perRound + state.extra} reps` + (rpe ? `\nEsforço sentido: ${rpe}/10` : "");
  };
  document.getElementById("save").addEventListener("click", () => {
    const hist = loadHistory();
    hist.push({ wod: w.id, title: w.title, date: todayIso(), rounds: state.rounds, extra: state.extra, rpe: document.getElementById("rpe").value || null });
    msg.textContent = saveHistory(hist) ? "Salvo neste aparelho. Aparece no histórico da tela inicial." : "Não consegui salvar neste navegador. Use \"Copiar\".";
  });
  document.getElementById("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(summary()); msg.textContent = "Copiado!"; }
    catch { msg.textContent = summary(); }
  });
}

// ---------- GIF do movimento por cima do treino (não sai da página nem zera o timer) ----------
function setupMoveOverlay() {
  app.querySelectorAll("a.item-name").forEach((a) => a.addEventListener("click", (ev) => {
    const id = decodeURIComponent((a.getAttribute("href") || "").split("/").pop());
    const m = MOVEMENTS[id];
    if (!m) return;
    ev.preventDefault();
    const ov = document.createElement("div");
    ov.className = "overlay";
    ov.innerHTML = `
      <div class="overlay-card" role="dialog" aria-label="${esc(m.name)}">
        <div class="overlay-head"><strong>${esc(m.name)}</strong><button class="overlay-x" aria-label="Fechar">✕</button></div>
        <div class="gif-frame big">${gifImg(m)}</div>
        <div class="info-box">${moveInfoHtml(m)}</div>
        <button class="btn ghost overlay-close">Voltar ao treino</button>
      </div>`;
    const close = () => ov.remove();
    ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
    ov.querySelectorAll(".overlay-x, .overlay-close").forEach((x) => x.addEventListener("click", close));
    document.body.appendChild(ov);
  }));
}

// ---------- For Time (conta pra cima, com limite) ----------
function forTimeHtml(b) {
  return `
    <div class="timer ft">
      <div class="clock-wrap">
        <div class="clock">00:00</div>
        <div class="emom-status ft-status">Limite: ${b.minutes}:00</div>
      </div>
      <div class="timer-btns">
        <button class="btn primary" data-act="toggle">Iniciar</button>
        <button class="btn ghost" data-act="finish">Terminei</button>
      </div>
    </div>
    <div class="ft-bar"><span></span></div>`;
}

function setsHtml(b) {
  return `
    <ol class="sets">
      ${b.parts.map((p, pi) => p.sets.map((st, si) => `
        <li class="set${st.rest ? " rest" : ""}" data-part="${pi}" data-label="${esc(p.title)} · ${esc(st.text)}">
          <button class="set-btn">
            <span class="set-part">${esc(p.title)}</span>
            <span class="set-text">${esc(st.text)}</span>
            <span class="set-split"></span>
          </button>
        </li>`).join("")).join("")}
    </ol>
    <button class="btn ghost small-btn" data-act="ft-reset">Zerar cronômetro e séries</button>`;
}

let forTimeResult = null; // { text } lido pelo "O que anotar"
let forTimeRounds = null; // voltas completas no For Time
let emomResult = null;    // { semDescanso, ciclos } do EMOM com "Terminei o minuto"

function setupForTime(blockEl, b, wId) {
  const storeKey = `miniwod.ft.${wId}`;
  const cap = b.minutes * 60000;
  const el = blockEl.querySelector(".timer.ft"), clock = el.querySelector(".clock"), status = el.querySelector(".ft-status");
  const toggle = el.querySelector('[data-act="toggle"]'), finishBtn = el.querySelector('[data-act="finish"]');
  const bar = blockEl.querySelector(".ft-bar span");
  const sets = [...blockEl.querySelectorAll(".set:not(.rest)")];
  // linhas de descanso: só marcam/desmarcam, não contam nas séries
  blockEl.querySelectorAll(".set.rest .set-btn").forEach((btn) => btn.addEventListener("click", () => {
    const li = btn.closest(".set"); li.classList.toggle("is-done");
    li.querySelector(".set-split").textContent = li.classList.contains("is-done") && now() > 0 ? `aos ${fmtClock(Math.min(now(), cap))}` : "";
  }));
  // voltas completas = blocos com todas as séries marcadas
  const roundsDone = () => b.parts.filter((p, pi) => sets.filter((li) => li.dataset.part == pi).every((li) => li.classList.contains("is-done"))).length;
  const publishRounds = () => { forTimeRounds = roundsDone(); document.dispatchEvent(new CustomEvent("fortime-rounds")); };
  const key = "fortime";
  const t = timers[key] = { elapsed: 0, startAt: null, iv: null, ended: false, warned: false };

  const now = () => (t.startAt ? t.elapsed + (Date.now() - t.startAt) : t.elapsed);
  const doneCount = () => sets.filter((s) => s.classList.contains("is-done")).length;

  // guarda o estado no aparelho: sobrevive a abrir outra tela, recarregar ou trocar de app
  const save = () => {
    try {
      localStorage.setItem(storeKey, JSON.stringify({
        elapsed: t.elapsed, startAt: t.startAt, ended: t.ended, warned: t.warned, at: Date.now(),
        splits: sets.map((li) => (li.classList.contains("is-done") ? li.querySelector(".set-split").textContent || "-" : null))
      }));
    } catch {}
  };
  const clearSaved = () => { try { localStorage.removeItem(storeKey); } catch {} };

  const publish = () => {
    const e = Math.min(now(), cap), n = doneCount();
    let text = "";
    if (t.ended && n === sets.length && e < cap) text = fmtClock(e);
    else if (t.ended && e >= cap) {
      const last = sets.filter((s) => s.classList.contains("is-done")).pop();
      text = `limite de ${b.minutes} min, chegou até ${last ? last.dataset.label : "o início"} (${n} de ${sets.length} séries)`;
    } else if (t.ended) text = n === 0 ? fmtClock(e) : `${fmtClock(e)} (parou em ${n} de ${sets.length} séries)`;
    forTimeResult = text ? { text } : null;
    document.dispatchEvent(new CustomEvent("fortime-result"));
  };

  const draw = () => {
    const e = Math.min(now(), cap);
    clock.textContent = fmtClock(e);
    bar.style.width = `${(e / cap) * 100}%`;
    const left = cap - e;
    status.textContent = t.ended ? (e >= cap ? "Tempo esgotado!" : `Terminou em ${fmtClock(e)}`) : `Limite: ${b.minutes}:00 · faltam ${fmtClock(left)} · ${doneCount()}/${sets.length} séries`;
  };

  const stopClock = () => { if (t.startAt) { t.elapsed += Date.now() - t.startAt; t.startAt = null; } clearInterval(t.iv); t.iv = null; el.classList.remove("running"); keepAwake(false); };
  const showEnded = () => { el.classList.add("done"); toggle.textContent = "Fim!"; toggle.disabled = true; finishBtn.disabled = true; };
  const end = () => {
    stopClock(); t.ended = true; showEnded();
    beep(990, 0.3, 3); draw(); publish(); save();
  };

  const tick = () => {
    const e = now();
    if (!t.warned && cap - e <= 60000) { t.warned = true; beep(660, 0.15, 1); }
    if (e >= cap) { t.elapsed = cap; t.startAt = null; return end(); }
    draw();
  };

  toggle.addEventListener("click", () => {
    if (t.ended) return;
    if (t.iv) { stopClock(); toggle.textContent = "Continuar"; draw(); save(); return; }
    beep(880, 0.12, 1);
    t.startAt = Date.now(); run(); save();
  });
  const run = () => { t.iv = setInterval(tick, 250); el.classList.add("running"); toggle.textContent = "Pausar"; keepAwake(true); };
  finishBtn.addEventListener("click", () => { if (now() > 0 && !t.ended) end(); });

  sets.forEach((li, i) => li.querySelector(".set-btn").addEventListener("click", () => {
    if (li.classList.contains("is-done")) {
      li.classList.remove("is-done"); li.querySelector(".set-split").textContent = "";
    } else {
      li.classList.add("is-done");
      li.querySelector(".set-split").textContent = now() > 0 ? `aos ${fmtClock(Math.min(now(), cap))}` : "";
      // última série com o relógio rodando = terminou
      if (doneCount() === sets.length && t.iv) { save(); publishRounds(); return end(); }
    }
    draw(); if (t.ended) publish(); save(); publishRounds();
  }));

  blockEl.querySelector('[data-act="ft-reset"]').addEventListener("click", () => {
    stopClock(); Object.assign(t, { elapsed: 0, startAt: null, ended: false, warned: false });
    el.classList.remove("done"); toggle.disabled = false; finishBtn.disabled = false; toggle.textContent = "Iniciar";
    sets.forEach((li) => { li.classList.remove("is-done"); li.querySelector(".set-split").textContent = ""; });
    draw(); clearSaved(); forTimeResult = null; document.dispatchEvent(new CustomEvent("fortime-result"));
  });

  // restaura o que estava em andamento (descarta se for de mais de 6 h atrás)
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(storeKey)); } catch {}
  if (saved && Date.now() - saved.at < 6 * 3600000) {
    Object.assign(t, { elapsed: saved.elapsed || 0, startAt: saved.startAt || null, ended: !!saved.ended, warned: !!saved.warned });
    (saved.splits || []).forEach((sp, i) => { if (sp !== null && sets[i]) { sets[i].classList.add("is-done"); sets[i].querySelector(".set-split").textContent = sp === "-" ? "" : sp; } });
    if (t.ended) { showEnded(); publish(); }
    else if (t.startAt) { run(); tick(); }
    else if (t.elapsed > 0) toggle.textContent = "Continuar";
  } else if (saved) clearSaved();
  draw(); if (doneCount()) publishRounds();
}

// ---------- Intervalado (trabalho/descanso) ----------
const intervalMinutes = (b, rounds) => Math.round((rounds * b.items.length * (b.work + b.rest)) / 60);
let intervalRounds = 2; // passadas escolhidas (lido pelo placar)

function intervalHtml(b) {
  const opts = b.roundOptions || [b.rounds];
  return `
    ${opts.length > 1 ? `
    <div class="log-row iv-rounds"><span class="lbl">Passadas</span>
      <div class="seg">${opts.map((n) => `<button data-rounds="${n}" class="${n === b.rounds ? "on" : ""}">${n} (${intervalMinutes(b, n)} min)</button>`).join("")}</div>
    </div>` : ""}
    <div class="timer iv">
      <div class="clock-wrap">
        <div class="phase">Pronto</div>
        <div class="clock">${fmtClock(b.work * 1000)}</div>
        <div class="emom-status iv-status"></div>
      </div>
      <div class="timer-btns">
        <button class="btn primary" data-act="toggle">Iniciar</button>
        <button class="btn ghost" data-act="reset">Zerar</button>
      </div>
    </div>`;
}

function setupInterval(blockEl, b) {
  const el = blockEl.querySelector(".timer.iv"), clock = el.querySelector(".clock"), phaseEl = el.querySelector(".phase"), status = el.querySelector(".iv-status");
  const toggle = el.querySelector('[data-act="toggle"]');
  const items = [...blockEl.querySelectorAll(".items .item")];
  const slot = (b.work + b.rest) * 1000, n = b.items.length;
  const name = (i) => b.items[i].short || (MOVEMENTS[b.items[i].move] || {}).name || "";
  const t = timers.interval = { elapsed: 0, startAt: null, iv: null, ended: false, lastKey: null, lastSec: null };
  let rounds = b.rounds;
  intervalRounds = rounds;
  const total = () => rounds * n * slot;
  const now = () => (t.startAt ? t.elapsed + (Date.now() - t.startAt) : t.elapsed);

  const draw = () => {
    const e = Math.min(now(), total());
    const idx = Math.min(rounds * n - 1, Math.floor(e / slot));
    const round = Math.floor(idx / n), ex = idx % n;
    const inSlot = e - idx * slot, working = inSlot < b.work * 1000;
    const left = working ? b.work * 1000 - inSlot : slot - inSlot;
    const isLast = idx === rounds * n - 1;
    if (t.ended) {
      phaseEl.textContent = "Fim!"; clock.textContent = "00:00"; status.textContent = `${rounds} passadas concluídas`;
      el.dataset.phase = "done"; items.forEach((li) => li.classList.remove("is-now", "is-next")); return;
    }
    el.dataset.phase = !t.startAt && e === 0 ? "ready" : working ? "work" : "rest";
    phaseEl.textContent = el.dataset.phase === "ready" ? `Primeiro: ${name(0)}` : working ? `Trabalho: ${name(ex)}` : (isLast ? "Descanso final" : `Troca: próximo ${name((ex + 1) % n)}`);
    clock.textContent = fmtClock(left);
    status.textContent = `Passada ${round + 1} de ${rounds} · exercício ${ex + 1} de ${n} · faltam ${fmtClock(total() - e)}`;
    items.forEach((li, i) => {
      li.classList.toggle("is-now", e > 0 && working && i === ex);
      li.classList.toggle("is-next", e > 0 && !working && i === (ex + 1) % n && !isLast);
    });
    // bipes: 3-2-1 antes de cada virada, bipe longo ao começar trabalho, duplo ao trocar
    if (t.startAt) {
      const key = `${idx}-${working}`, sec = Math.ceil(left / 1000);
      if (key !== t.lastKey) { if (t.lastKey !== null) (working ? beep(990, 0.35, 1) : beep(520, 0.15, 2)); t.lastKey = key; }
      else if (sec <= 3 && sec !== t.lastSec) beep(660, 0.1, 1);
      t.lastSec = sec;
    }
  };

  const stopClock = () => { if (t.startAt) { t.elapsed += Date.now() - t.startAt; t.startAt = null; } clearInterval(t.iv); t.iv = null; el.classList.remove("running"); keepAwake(false); };
  const tick = () => {
    if (now() >= total()) { stopClock(); t.elapsed = total(); t.ended = true; el.classList.add("done"); toggle.textContent = "Fim!"; toggle.disabled = true; beep(990, 0.3, 3); }
    draw();
  };

  toggle.addEventListener("click", () => {
    if (t.ended) return;
    if (t.iv) { stopClock(); toggle.textContent = "Continuar"; draw(); return; }
    if (now() === 0) { beep(990, 0.35, 1); t.lastKey = "0-true"; }
    t.startAt = Date.now(); t.iv = setInterval(tick, 200);
    el.classList.add("running"); toggle.textContent = "Pausar"; keepAwake(true);
    blockEl.querySelectorAll("[data-rounds]").forEach((x) => (x.disabled = true));
  });
  const reset = () => {
    stopClock(); Object.assign(t, { elapsed: 0, startAt: null, ended: false, lastKey: null, lastSec: null });
    el.classList.remove("done"); toggle.disabled = false; toggle.textContent = "Iniciar";
    blockEl.querySelectorAll("[data-rounds]").forEach((x) => (x.disabled = false));
    draw();
  };
  el.querySelector('[data-act="reset"]').addEventListener("click", reset);

  blockEl.querySelectorAll("[data-rounds]").forEach((btn) => btn.addEventListener("click", () => {
    rounds = +btn.dataset.rounds; intervalRounds = rounds;
    blockEl.querySelectorAll("[data-rounds]").forEach((x) => x.classList.toggle("on", x === btn));
    blockEl.querySelector(".block-min").textContent = `${intervalMinutes(b, rounds)} min`;
    reset(); document.dispatchEvent(new CustomEvent("interval-rounds"));
  }));
  draw();
}

// ---------- placar genérico ("O que anotar") ----------
function logHtml(w) {
  return `
    <section class="block score log">
      <h3>O que anotar</h3>
      <div class="log-row"><span class="lbl">Data do treino</span><input type="date" id="log-date" value="${todayIso()}"></div>
      ${w.log.map((f) => {
        if (f.type === "stepper") return `
          <div class="log-row"><span class="lbl">${esc(f.label)}</span>
            <div class="ctrl" data-log="${f.id}" data-val="${f.start || 0}"${f.max ? ` data-max="${f.max}"` : ""}><button data-d="-1">−</button><output>${f.start || 0}</output><button data-d="1" class="plus">+</button></div>
          </div>`;
        if (f.type === "choice") return `
          <div class="log-row"><span class="lbl">${esc(f.label)}</span>
            <div class="seg wrap" data-log="${f.id}" data-val="${esc(f.default || "")}">${f.options.map((o) => `<button data-v="${esc(o)}" class="${o === f.default ? "on" : ""}">${esc(o)}</button>`).join("")}</div>
          </div>`;
        if (f.type === "yesno") return `
          <div class="log-row"><span class="lbl">${esc(f.label)}</span>
            <div class="seg" data-log="${f.id}" data-val=""><button data-v="sim">Sim</button><button data-v="não">Não</button></div>
          </div>`;
        if (f.type === "interval-grid") return `
          <div class="log-row col"><span class="lbl">${esc(f.label)}</span>
            <div class="grid-wrap" data-grid="${f.id}"></div>
          </div>`;
        if (f.type === "rpe") return `
          <div class="log-row"><span class="lbl">${esc(f.label)}</span>
            <select data-log="${f.id}"><option value="">-</option>${Array.from({ length: 10 }, (_, i) => `<option>${i + 1}</option>`).join("")}</select>
          </div>`;
        return `
          <div class="log-row col"><span class="lbl">${esc(f.label)}</span>
            <input type="text" data-log="${f.id}" placeholder="${esc(f.placeholder || "")}">
          </div>`;
      }).join("")}
      <pre class="log-preview" id="log-preview"></pre>
      <div class="score-btns">
        <button class="btn primary" id="save">Salvar resultado</button>
        <button class="btn ghost" id="copy">Copiar</button>
      </div>
      <p class="muted small" id="score-msg"></p>
    </section>`;
}

function setupLog(w) {
  const root = app.querySelector(".log"), msg = document.getElementById("score-msg"), prev = document.getElementById("log-preview");
  const get = (id) => { const el = root.querySelector(`[data-log="${id}"]`); return el.dataset.val !== undefined ? el.dataset.val : el.value.trim(); };
  const ivBlock = w.blocks.find((b) => b.type === "interval");
  const gridVals = {}; // "item-passada" -> valor
  const ivName = (it) => it.short || (MOVEMENTS[it.move] || {}).name || it.text;
  const drawGrid = (gw) => {
    const R = intervalRounds;
    gw.innerHTML = `<table class="rep-grid"><thead><tr><th></th>${Array.from({ length: R }, (_, r) => `<th>${r + 1}ª</th>`).join("")}</tr></thead><tbody>
      ${ivBlock.items.map((it, i) => `<tr><td>${esc(ivName(it))}</td>${Array.from({ length: R }, (_, r) => `<td><input type="text" inputmode="numeric" data-cell="${i}-${r}" value="${gridVals[`${i}-${r}`] || ""}" placeholder="-"></td>`).join("")}</tr>`).join("")}
    </tbody></table>`;
    gw.querySelectorAll("input").forEach((inp) => inp.addEventListener("input", () => { gridVals[inp.dataset.cell] = inp.value.replace(/\D/g, ""); update(); }));
  };
  const gridSummary = () => {
    const R = intervalRounds;
    const done = Array.from({ length: R }, (_, r) => ivBlock.items.some((_, i) => gridVals[`${i}-${r}`])).filter(Boolean).length;
    return [`passadas: ${done || "-"} de ${R}`, ...ivBlock.items.map((it, i) => `${ivName(it)} ${Array.from({ length: R }, (_, r) => gridVals[`${i}-${r}`] || "-").join("/")}`)].join(" | ");
  };
  const summary = () => [w.title, ...w.log.map((f) => {
    const v = f.type === "interval-grid" ? "" : get(f.id);
    if (f.type === "stepper") return `${f.prefix || f.label.toLowerCase()}: ${v}${f.of ? `/${f.of}` : ""}`;
    if (f.prefix) return `${f.prefix}: ${v || "-"}`;
    if (f.type === "yesno") return `${f.label.toLowerCase()} ${v || "-"}`;
    if (f.type === "rpe") return `esforço ${v || "-"}/10`;
    if (f.type === "interval-grid") return gridSummary();
    return `${f.label.toLowerCase()}: ${v || (f.auto ? "-" : "nenhum")}`;
  })].join(" | ");
  const update = () => { prev.textContent = summary(); };

  root.querySelectorAll(".ctrl[data-log]").forEach((c) => c.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    c.dataset.val = Math.min(c.dataset.max ? +c.dataset.max : Infinity, Math.max(0, +c.dataset.val + +b.dataset.d)); c.querySelector("output").textContent = c.dataset.val; update();
  })));
  root.querySelectorAll(".seg[data-log]").forEach((sg) => sg.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    sg.dataset.val = b.dataset.v; sg.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); update();
  })));
  root.querySelectorAll("select[data-log], input[data-log]").forEach((el) => el.addEventListener("input", update));
  root.querySelectorAll("[data-grid]").forEach((gw) => {
    drawGrid(gw);
    document.addEventListener("interval-rounds", () => { if (gw.isConnected) { drawGrid(gw); update(); } });
  });
  // EMOM com "Terminei o minuto": preenche minutos sem descanso e ciclos completos
  if (w.log.some((f) => f.auto === "emom" || f.auto === "emom-cycles")) {
    document.addEventListener("emom-result", () => {
      if (!root.isConnected) return;
      const fe = w.log.find((f) => f.auto === "emom"), fc = w.log.find((f) => f.auto === "emom-cycles");
      if (fe) root.querySelector(`[data-log="${fe.id}"]`).value = emomResult ? emomResult.semDescanso : "";
      if (fc && emomResult) { const c = root.querySelector(`[data-log="${fc.id}"]`); c.dataset.val = emomResult.ciclos; c.querySelector("output").textContent = emomResult.ciclos; }
      update();
    });
  }
  w.log.filter((f) => f.auto === "fortime-rounds").forEach((f) => {
    const c = root.querySelector(`[data-log="${f.id}"]`);
    const setR = () => { if (forTimeRounds == null) return; c.dataset.val = forTimeRounds; c.querySelector("output").textContent = forTimeRounds; update(); };
    setR(); document.addEventListener("fortime-rounds", () => { if (root.isConnected) setR(); });
  });
  w.log.filter((f) => f.auto === "fortime").forEach((f) => {
    const input = root.querySelector(`[data-log="${f.id}"]`);
    input.value = forTimeResult ? forTimeResult.text : "";
    document.addEventListener("fortime-result", () => { input.value = forTimeResult ? forTimeResult.text : ""; update(); });
  });
  update();

  // valores estruturados (coluna "Detalhes") e placar curto (coluna "Placar")
  const values = () => {
    const o = {};
    w.log.forEach((f) => {
      if (f.type === "interval-grid") o[f.id] = { passadas: intervalRounds, itens: ivBlock.items.map((it, i) => ({ nome: ivName(it), reps: Array.from({ length: intervalRounds }, (_, r) => (gridVals[`${i}-${r}`] ? +gridVals[`${i}-${r}`] : null)) })) };
      else if (f.type === "stepper") o[f.id] = +get(f.id);
      else o[f.id] = get(f.id) || null;
    });
    const sp = [...app.querySelectorAll(".set:not(.rest)")].map((li) => li.querySelector(".set-split").textContent.replace("aos ", "")).filter(Boolean);
    if (sp.length) o.parciais = sp;
    return o;
  };
  const placar = () => {
    const v = values(), amrap = w.blocks.find((b) => b.type === "amrap");
    if (amrap && "voltas" in v) return `${v.voltas} voltas + ${v.extras || 0} reps (${v.voltas * roundReps(w) + (v.extras || 0)} reps)`;
    return w.log.filter((f) => f.type !== "rpe" && f.id !== "incomodos").map((f) => {
      if (f.type === "interval-grid") return gridSummary();
      const x = get(f.id);
      if (f.type === "yesno") return `${f.label.toLowerCase()} ${x || "-"}`;
      if (f.prefix) return `${f.prefix}: ${x || "-"}${f.of ? `/${f.of}` : ""}`;
      return f.type === "stepper" ? `${f.label.toLowerCase()}: ${x}` : (x || "-");
    }).join(" | ");
  };
  const fieldVal = (type) => { const f = w.log.find((x) => x.type === type); return f ? get(f.id) : ""; };
  const inc = () => { const f = w.log.find((x) => x.id === "incomodos"); return f ? get(f.id) || "nenhum" : ""; };
  const dateIso = () => document.getElementById("log-date").value || todayIso();

  document.getElementById("save").addEventListener("click", async () => {
    const rec = {
      wod: w.id, title: w.title, date: dateIso(), summary: summary(),
      placar: placar(), esforco: fieldVal("rpe"), incomodos: inc(),
      detalhes: JSON.stringify(values()), id: `${Date.now()}`, sent: false
    };
    const hist = loadHistory(); hist.push(rec); saveHistory(hist);
    msg.textContent = "Enviando...";
    const ok = await sendResult(rec);
    msg.textContent = ok ? "Salvo e enviado para a planilha." : "Salvo neste aparelho. Sem conexão agora: envio de novo quando o app abrir com internet.";
  });
  document.getElementById("copy").addEventListener("click", async () => {
    const text = `${summary()} | ${fmtDate(dateIso())}`;
    try { await navigator.clipboard.writeText(text); msg.textContent = "Copiado!"; } catch { msg.textContent = text; }
  });
}

// ---------- envio para o Google Forms ----------
async function sendResult(rec) {
  if (typeof RESULTS === "undefined" || !RESULTS.formAction) return false;
  const e = RESULTS.entries;
  const body = new URLSearchParams({
    [e.wod]: rec.wod, [e.data]: fmtDate(rec.date), [e.placar]: rec.placar || rec.summary || "",
    [e.esforco]: rec.esforco || "", [e.incomodos]: rec.incomodos || "", [e.detalhes]: rec.detalhes || ""
  });
  try {
    await fetch(RESULTS.formAction, { method: "POST", mode: "no-cors", body });
    const hist = loadHistory(); const h = hist.find((x) => x.id === rec.id); if (h) { h.sent = true; saveHistory(hist); }
    return true;
  } catch { return false; }
}

// ---------- leitura da planilha (histórico universal) ----------
let sheetCache = null; // { rows, at }
async function loadSheet() {
  if (typeof RESULTS === "undefined" || !RESULTS.sheetId) return null;
  if (sheetCache && Date.now() - sheetCache.at < 60000) return sheetCache.rows;
  const url = `https://docs.google.com/spreadsheets/d/${RESULTS.sheetId}/gviz/tq?tqx=out:json&headers=1&t=${Date.now()}`;
  const txt = await (await fetch(url)).text();
  const json = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
  const cols = json.table.cols.map((c) => norm(c.label));
  const idx = (name) => cols.findIndex((c) => c.startsWith(name));
  const ci = { wod: idx("wod"), data: idx("data"), placar: idx("placar"), esf: idx("esforco"), inc: idx("incomodos"), det: idx("detalhes") };
  const cell = (r, i) => (i < 0 || !r.c[i] ? "" : String(r.c[i].f != null && i === ci.data ? r.c[i].f : r.c[i].v != null ? r.c[i].v : ""));
  const rows = json.table.rows.map((r) => {
    const wod = cell(r, ci.wod), w = WORKOUTS.find((x) => x.id === wod);
    const d = cell(r, ci.data).trim(), m = d.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    return { wod, title: w ? w.title : wod, date: m ? `${m[3]}-${m[2]}-${m[1]}` : d, placar: cell(r, ci.placar), esforco: cell(r, ci.esf), incomodos: cell(r, ci.inc), detalhes: cell(r, ci.det), fromSheet: true };
  }).filter((r) => r.wod);
  sheetCache = { rows, at: Date.now() };
  return rows;
}

function histItemHtml(h) {
  const parts = [h.placar || h.summary || "", h.esforco ? `esforço ${h.esforco}/10` : "", h.incomodos ? `incômodos: ${h.incomodos}` : ""].filter(Boolean).join(" | ");
  return `<li><span>${fmtDate(h.date)} · ${esc(h.title)}</span><em class="hist-sum">${esc(parts)}${h.sent === false ? " · ainda não enviado" : ""}</em></li>`;
}

async function fillHistory() {
  const box = document.getElementById("hist-box");
  if (!box) return;
  const local = loadHistory();
  const pending = local.filter((h) => h.sent === false);
  let rows = null;
  try { rows = await loadSheet(); } catch { rows = null; }
  if (!box.isConnected) return;
  const list = (rows ? [...rows, ...pending] : local).slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const src = rows ? "Da planilha: aparece igual em qualquer aparelho." : (RESULTS.sheetId ? "Não consegui ler a planilha agora. Mostrando o que está salvo neste aparelho." : "");
  box.innerHTML = list.length ? `
    <ul class="hist">${list.map(histItemHtml).join("")}</ul>
    ${pending.length ? `<button class="btn primary send-all" id="send-all">Enviar ${pending.length} resultado(s) deste aparelho para a planilha</button><p class="muted small" id="send-msg"></p>` : ""}
    ${src ? `<p class="muted small">${src}</p>` : ""}` : `<p class="muted small">${src || "Nenhum resultado ainda."}</p>`;
  const sendAll = document.getElementById("send-all");
  if (sendAll) sendAll.addEventListener("click", async () => {
    sendAll.disabled = true; const m = document.getElementById("send-msg"); m.textContent = "Enviando...";
    let ok = 0; const pend = loadHistory().filter((h) => h.sent === false);
    for (const h of pend) if (await sendResult(h)) ok++;
    m.textContent = ok === pend.length ? `Pronto: ${ok} enviado(s). A planilha pode levar alguns segundos para mostrar.` : `Enviei ${ok} de ${pend.length}. Tente de novo com internet.`;
    sheetCache = null; setTimeout(fillHistory, 4000);
  });
}

// registros salvos antes da ligação com o Forms: ganham id, placar, esforço e incômodos
function normalizeHistory() {
  const hist = loadHistory(); let changed = false;
  hist.forEach((h, i) => {
    if (h.id) return;
    changed = true;
    h.id = `old-${h.date}-${h.wod}-${i}`;
    if (h.rounds != null) {
      const w = WORKOUTS.find((x) => x.id === h.wod);
      h.placar = `${h.rounds} voltas + ${h.extra || 0} reps (${h.rounds * (w ? roundReps(w) : 44) + (h.extra || 0)} reps)`;
      h.esforco = h.rpe || ""; h.incomodos = "";
      h.summary = `${h.title} | ${h.placar}${h.rpe ? ` | esforço ${h.rpe}/10` : ""}`;
      h.detalhes = JSON.stringify({ voltas: h.rounds, extras: h.extra || 0, esforco: h.rpe || null });
    } else if (h.summary) {
      const parts = h.summary.split(" | ").slice(1);
      const esf = parts.find((x) => x.startsWith("esforço ")), inc = parts.find((x) => x.startsWith("incômodos: "));
      h.esforco = esf ? (esf.match(/esforço (\d+)/) || [])[1] || "" : "";
      h.incomodos = inc ? inc.replace("incômodos: ", "") : "";
      h.placar = parts.filter((x) => x !== esf && x !== inc).join(" | ").replace(/^tempo final: /, "").replace(/ \(parou em 0 de \d+ séries\)/, "");
      h.detalhes = "";
    }
    h.sent = false;
  });
  if (changed) saveHistory(hist);
}

// reenvia o que ficou pendente (ex: salvo sem internet)
async function flushPending() {
  if (!navigator.onLine) return;
  for (const h of loadHistory().filter((x) => x.id && x.sent === false && !x.id.startsWith("old-"))) await sendResult(h);
}

function renderNotFound() {
  app.innerHTML = `<a href="#/" class="back">‹ Início</a><p>Não encontrei isso por aqui.</p>`;
}

// ---------- cronômetro fixo na barra do topo ----------
let activeTimerEl = null;
document.addEventListener("click", (ev) => {
  const btn = ev.target.closest('.timer [data-act="toggle"]');
  if (btn) activeTimerEl = btn.closest(".timer");
}, true);
const hdr = document.getElementById("hdr-timer");
// timer que a pílula mostra: o último iniciado; se ele já acabou, o próximo da página que ainda não acabou
function pillTimer() {
  if (!location.hash.startsWith("#/w/")) return null;
  const all = [...app.querySelectorAll(".timer")];
  if (!all.length) return null;
  if (activeTimerEl && activeTimerEl.isConnected && !activeTimerEl.classList.contains("done")) return activeTimerEl;
  if (activeTimerEl && activeTimerEl.isConnected) {
    const next = all.slice(all.indexOf(activeTimerEl) + 1).find((t) => !t.classList.contains("done"));
    return next || activeTimerEl;
  }
  return all.find((t) => !t.classList.contains("done")) || all[0];
}
hdr.addEventListener("click", () => {
  const el = pillTimer();
  if (!el) return;
  const tg = el.querySelector('[data-act="toggle"]');
  if (tg && !tg.disabled) { activeTimerEl = el; tg.click(); }
});
function hdrLabel(el) {
  const block = el.closest(".block");
  if (el.classList.contains("iv")) return el.querySelector(".phase").textContent.replace(/^(Trabalho|Troca): (próximo )?/, (m, a) => (a === "Troca" ? "Troca › " : ""));
  if (el.classList.contains("ft")) return `${block.querySelectorAll(".set.is-done:not(.rest)").length}/${block.querySelectorAll(".set:not(.rest)").length} séries`;
  const now = block.querySelector(".items .item.is-now .item-name");
  if (el.classList.contains("emom")) {
    const st = (el.querySelector(".emom-status").textContent.match(/Minuto (\d+)/) || [])[1];
    return `${st ? `Min ${st} · ` : ""}${now ? now.textContent : (el.classList.contains("done") ? "Fim" : "")}`;
  }
  return (block.querySelector("h2") || {}).firstChild ? block.querySelector("h2").firstChild.textContent.trim() : "";
}
setInterval(() => {
  const el = pillTimer();
  hdr.hidden = !el;
  if (!el) return;
  const running = el.classList.contains("running"), done = el.classList.contains("done");
  const block = el.closest(".block"), title = block && block.querySelector("h2") ? block.querySelector("h2").firstChild.textContent.trim() : "";
  const started = running || done || el.querySelector('[data-act="toggle"]').textContent !== "Iniciar";
  hdr.querySelector(".hdr-clock").textContent = el.querySelector(".clock").textContent;
  hdr.querySelector(".hdr-label").textContent = started ? (hdrLabel(el) || title) : `Iniciar: ${title}`;
  hdr.querySelector(".hdr-icon").textContent = done ? "✓" : running ? "❚❚" : "▶";
  hdr.className = `hdr-timer${running ? " running" : ""}${done ? " done" : ""}${el.dataset.phase === "rest" ? " rest" : ""}`;
}, 250);

// ---------- roteador ----------
function route() {
  const [, kind, id] = (location.hash || "#/").replace(/^#/, "").split("/");
  if (kind === "m") renderMovement(decodeURIComponent(id));
  else if (kind === "gifteca") renderGifteca();
  else if (kind === "w") renderWorkout(decodeURIComponent(id));
  else renderHome();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
window.addEventListener("online", flushPending);
route();
flushPending();
