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
      const hay = norm([m.name, m.category, ...(m.aliases || [])].join(" | "));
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
  const workouts = [...WORKOUTS].sort((a, b) => b.number - a.number);
  const hist = loadHistory();
  app.innerHTML = `
    <section class="search-wrap">
      <label for="q" class="eyebrow">Buscar movimento</label>
      <input id="q" type="search" placeholder="ex: swing, flexão, squat..." autocomplete="off" value="${esc(lastQuery)}">
      <div id="results"></div>
    </section>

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

    ${converterHtml()}

    ${hist.length ? `
    <section>
      <h2 class="section-title">Histórico</h2>
      <ul class="hist">
        ${hist.slice().reverse().map((h) => `
          <li><span>${fmtDate(h.date)} · ${esc(h.title)}</span>${h.summary ? `<em class="hist-sum">${esc(h.summary)}</em>` : `<strong>${h.rounds} voltas + ${h.extra} reps</strong>${h.rpe ? `<em>esforço sentido ${h.rpe}/10</em>` : ""}`}</li>`).join("")}
      </ul>
    </section>` : ""}
  `;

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
          <img src="${m.gif}" alt="${esc(m.name)}">
          <div><strong>${esc(m.name)}</strong><span>${esc(m.category || "")}</span></div>
        </a>`;
      return;
    }
    results.innerHTML = `<ul class="move-list">${list.map((m) => `
      <li><a href="#/m/${m.id}"><strong>${esc(m.name)}</strong><span>${esc(m.category || "")}</span><span class="chev">›</span></a></li>`).join("")}</ul>`;
  };
  input.addEventListener("input", draw);
  draw();
  setupConverter(app);
}

// ---------- página de movimento ----------
function renderMovement(id) {
  const m = MOVEMENTS[id];
  if (!m) return renderNotFound();
  const uses = workoutsUsing(id);
  app.innerHTML = `
    <a href="#/" class="back">‹ Buscar outro movimento</a>
    <article class="move-page">
      <span class="eyebrow">${esc(m.category || "Movimento")}</span>
      <h1>${esc(m.name)}</h1>
      <div class="gif-frame big"><img src="${m.gif}" alt="${esc(m.name)}"></div>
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
function beep(freq = 880, dur = 0.18, times = 1) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < times; i++) {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = freq; o.connect(g); g.connect(audioCtx.destination);
      const t = audioCtx.currentTime + i * (dur + 0.12);
      g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.start(t); o.stop(t + dur);
    }
  } catch { /* sem áudio */ }
  try { navigator.vibrate && navigator.vibrate(times > 1 ? [200, 100, 200, 100, 400] : 150); } catch {}
}

function timerHtml(key, minutes, emomSize = 0) {
  return `
    <div class="timer${emomSize ? " emom" : ""}" data-timer="${key}" data-total="${minutes * 60000}" data-emom="${emomSize}">
      <div class="clock-wrap">
        <div class="clock">${fmtClock(minutes * 60000)}</div>
        ${emomSize ? `<div class="emom-status">Minuto 1 de ${minutes} · Ciclo 1 de ${Math.ceil(minutes / emomSize)}</div>` : ""}
      </div>
      <div class="timer-btns">
        <button class="btn primary" data-act="toggle">Iniciar</button>
        <button class="btn ghost" data-act="reset">Zerar</button>
      </div>
    </div>`;
}

function setupTimer(el) {
  const key = el.dataset.timer, total = +el.dataset.total;
  const clock = el.querySelector(".clock"), toggle = el.querySelector('[data-act="toggle"]');
  const emomSize = +el.dataset.emom || 0;
  const block = el.closest(".block");
  const status = el.querySelector(".emom-status");
  const totalMin = Math.round(total / 60000);
  const t = timers[key] = { remaining: total, endAt: null, iv: null, warned: false, lastMin: 0, lastSec: null };

  // EMOM: destaca o exercício do minuto atual e apita na virada
  const emomUpdate = () => {
    const elapsed = total - t.remaining;
    const minIdx = Math.min(totalMin - 1, Math.floor(elapsed / 60000));       // 0..15
    const secLeft = Math.ceil((60000 - (elapsed % 60000)) / 1000);             // 60..1
    const cur = minIdx % emomSize;
    status.textContent = `Minuto ${minIdx + 1} de ${totalMin} · Ciclo ${Math.floor(minIdx / emomSize) + 1} de ${Math.ceil(totalMin / emomSize)} · ${secLeft}s`;
    block.querySelectorAll(".items .item").forEach((li, i) => li.classList.toggle("is-now", i === cur && t.remaining > 0));
    if (t.iv) {
      if (minIdx !== t.lastMin) { t.lastMin = minIdx; beep(990, 0.35, 1); }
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
      if (emomSize) { status.textContent = "Fim do EMOM!"; block.querySelectorAll(".item.is-now").forEach((li) => li.classList.remove("is-now")); }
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
    stop(); t.remaining = total; t.warned = false; t.lastMin = 0; t.lastSec = null; el.classList.remove("done");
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
      <div class="gif-frame"><img src="${m.gif}" alt="${esc(m.name)}" loading="lazy"></div>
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
    </header>

    ${w.blocks.map((b, bi) => `
      <section class="block block-${b.type}">
        <div class="block-head">
          <h2>${esc(b.title)} <small>${b.minutes} min</small></h2>
        </div>
        ${b.instructions ? `<p class="muted">${esc(b.instructions)}</p>` : ""}
        ${timerHtml(`${w.id}-${bi}`, b.minutes, b.type === "emom" ? b.items.length : 0)}
        <ul class="items">${b.items.map((it, i) => itemHtml(it, b.type === "warmup" || b.type === "cooldown", b.type === "emom" ? `Minuto ${i + 1}` : "")).join("")}</ul>
        ${b.type === "amrap" && !w.log ? scoreHtml(perRound) : ""}
      </section>`).join("")}

    ${w.log ? logHtml(w) : ""}

    ${converterHtml()}
  `;

  app.querySelectorAll(".timer").forEach(setupTimer);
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

// ---------- placar genérico ("O que anotar") ----------
function logHtml(w) {
  return `
    <section class="block score log">
      <h3>O que anotar</h3>
      ${w.log.map((f) => {
        if (f.type === "stepper") return `
          <div class="log-row"><span class="lbl">${esc(f.label)}</span>
            <div class="ctrl" data-log="${f.id}" data-val="${f.start || 0}"><button data-d="-1">−</button><output>${f.start || 0}</output><button data-d="1" class="plus">+</button></div>
          </div>`;
        if (f.type === "yesno") return `
          <div class="log-row"><span class="lbl">${esc(f.label)}</span>
            <div class="seg" data-log="${f.id}" data-val=""><button data-v="sim">Sim</button><button data-v="não">Não</button></div>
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
  const summary = () => [w.title, ...w.log.map((f) => {
    const v = get(f.id);
    if (f.type === "stepper") return `${f.label.toLowerCase()}: ${v}`;
    if (f.type === "yesno") return `${f.label.toLowerCase()} ${v || "-"}`;
    if (f.type === "rpe") return `esforço ${v || "-"}/10`;
    return `${f.label.toLowerCase()}: ${v || "nenhum"}`;
  })].join(" | ");
  const update = () => { prev.textContent = summary(); };

  root.querySelectorAll(".ctrl[data-log]").forEach((c) => c.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    c.dataset.val = Math.max(0, +c.dataset.val + +b.dataset.d); c.querySelector("output").textContent = c.dataset.val; update();
  })));
  root.querySelectorAll(".seg[data-log]").forEach((sg) => sg.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    sg.dataset.val = b.dataset.v; sg.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); update();
  })));
  root.querySelectorAll("select[data-log], input[data-log]").forEach((el) => el.addEventListener("input", update));
  update();

  document.getElementById("save").addEventListener("click", () => {
    const hist = loadHistory();
    hist.push({ wod: w.id, title: w.title, date: todayIso(), summary: summary() });
    msg.textContent = saveHistory(hist) ? "Salvo neste aparelho. Aparece no histórico da tela inicial." : "Não consegui salvar neste navegador. Use \"Copiar\".";
  });
  document.getElementById("copy").addEventListener("click", async () => {
    const text = `${summary()} | ${fmtDate(todayIso())}`;
    try { await navigator.clipboard.writeText(text); msg.textContent = "Copiado!"; } catch { msg.textContent = text; }
  });
}

function renderNotFound() {
  app.innerHTML = `<a href="#/" class="back">‹ Início</a><p>Não encontrei isso por aqui.</p>`;
}

// ---------- roteador ----------
function route() {
  const [, kind, id] = (location.hash || "#/").replace(/^#/, "").split("/");
  if (kind === "m") renderMovement(decodeURIComponent(id));
  else if (kind === "w") renderWorkout(decodeURIComponent(id));
  else renderHome();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();
