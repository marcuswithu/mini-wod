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
              <span>${fmtDate(w.date)} · ${esc(w.mode)} · esforço ${w.effort}/10</span>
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
          <li><span>${fmtDate(h.date)} · ${esc(h.title)}</span><strong>${h.rounds} voltas + ${h.extra} reps</strong>${h.rpe ? `<em>esforço sentido ${h.rpe}/10</em>` : ""}</li>`).join("")}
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

function timerHtml(key, minutes) {
  return `
    <div class="timer" data-timer="${key}" data-total="${minutes * 60000}">
      <div class="clock">${fmtClock(minutes * 60000)}</div>
      <div class="timer-btns">
        <button class="btn primary" data-act="toggle">Iniciar</button>
        <button class="btn ghost" data-act="reset">Zerar</button>
      </div>
    </div>`;
}

function setupTimer(el) {
  const key = el.dataset.timer, total = +el.dataset.total;
  const clock = el.querySelector(".clock"), toggle = el.querySelector('[data-act="toggle"]');
  const t = timers[key] = { remaining: total, endAt: null, iv: null, warned: false };

  const tick = () => {
    t.remaining = t.endAt - Date.now();
    if (!t.warned && t.remaining <= 60000 && total > 60000) { t.warned = true; beep(660, 0.15, 1); }
    if (t.remaining <= 0) {
      stop(); t.remaining = 0; el.classList.add("done"); toggle.textContent = "Fim!"; toggle.disabled = true;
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
    stop(); t.remaining = total; t.warned = false; el.classList.remove("done");
    toggle.disabled = false; toggle.textContent = "Iniciar"; clock.textContent = fmtClock(total);
  });
}

function itemHtml(it, checkable) {
  const m = MOVEMENTS[it.move] || { name: it.move, gif: "" };
  return `
    <li class="item${checkable ? " checkable" : ""}">
      <div class="gif-frame"><img src="${m.gif}" alt="${esc(m.name)}" loading="lazy"></div>
      <div class="item-body">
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
        ${Array.from({ length: 10 }, (_, i) => `<span class="${i < w.effort ? "on" : ""}"></span>`).join("")}
        <b>${w.effort}/10</b>
      </div>
      ${w.notes && w.notes.length ? `<div class="notes">${w.notes.map((n) => `<p>${esc(n)}</p>`).join("")}</div>` : ""}
    </header>

    ${w.blocks.map((b, bi) => `
      <section class="block block-${b.type}">
        <div class="block-head">
          <h2>${esc(b.title)} <small>${b.minutes} min</small></h2>
        </div>
        ${b.instructions ? `<p class="muted">${esc(b.instructions)}</p>` : ""}
        ${timerHtml(`${w.id}-${bi}`, b.minutes)}
        <ul class="items">${b.items.map((it) => itemHtml(it, b.type === "warmup")).join("")}</ul>
        ${b.type === "amrap" ? scoreHtml(perRound) : ""}
      </section>`).join("")}

    ${converterHtml()}
  `;

  app.querySelectorAll(".timer").forEach(setupTimer);
  setupConverter(app);
  app.querySelectorAll(".item.checkable").forEach((li) => {
    li.querySelector(".check").addEventListener("click", () => li.classList.toggle("is-done"));
  });
  if (perRound) setupScore(w, perRound);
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
