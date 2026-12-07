'use strict';

/* =========================================================
   Ícones (traço 1.75, mesma família em todo o app)
   ========================================================= */
const ICONS = {
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><path d="M15.5 4.8a3.5 3.5 0 0 1 0 6.4"/><path d="M18 14.8c1.9.7 3.1 2.5 3.5 5.2"/>',
  shirt: '<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c-.5 1.7-2 3-4 3S8.5 4.7 8 3Z"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2"/><path d="M9.5 2.5h5"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clipboard: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="M9 11h6M9 15h4"/>',
  shuffle: '<path d="M3 7h3.5c2 0 3.2 1 4.3 2.7l2.4 4.6c1 1.7 2.3 2.7 4.3 2.7H21"/><path d="M3 17h3.5c1.2 0 2.1-.4 2.9-1.1"/><path d="M14.6 8.1c.8-.7 1.7-1.1 2.9-1.1H21"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>',
  share: '<path d="M12 3v12"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  play: '<path d="M7 4.5v15l12-7.5Z" fill="currentColor" stroke-linejoin="round"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20.5h7M9.5 17h5v3.5h-5Z"/>',
  trash:'<path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5.5M14 11v5.5"/>',
  up: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  next: '<path d="M5 5v14l10-7Z" fill="currentColor" stroke-linejoin="round"/><path d="M19 5v14"/>',
};
function svg(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
function hydrateIcons(root = document) {
  root.querySelectorAll('i[data-icon]').forEach(i => { if (!i.firstChild) i.innerHTML = svg(i.dataset.icon); });
}
function icon(name) {
  const i = document.createElement('i');
  i.dataset.icon = name;
  i.innerHTML = svg(name);
  return i;
}

/* =========================================================
   Estado
   ========================================================= */
const STORE_KEY = 'futdosgordo:v1';

const COLORS = [
  { name: 'Azul', c: '#3a7bff' },
  { name: 'Vermelho', c: '#e5484d' },
  { name: 'Branco', c: '#eceeea' },
  { name: 'Preto', c: '#4a4f4c' },
  { name: 'Laranja', c: '#ff8a1f' },
  { name: 'Verde', c: '#30a46c' },
  { name: 'Rosa', c: '#ff5fa2' },
  { name: 'Celeste', c: '#5ec8f2' },
  { name: 'Grená', c: '#8e2a3c' },
  { name: 'Cinza', c: '#8d99ae' },
];

const DEFAULT_STATE = {
  players: [],               // {id, name, level(1-5), present}
  settings: { perTeam: 6, minutes: 10, goals: 2, balanced: true, v: 2 },
  teams: [],                 // {id, name, color, players:[playerId]}
  match: null,               // {a, b, sa, sb, queue:[teamId], remaining, endAt, done, n}
  history: [],               // {a, ca, b, cb, sa, sb, ts}
};

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      const out = { ...structuredClone(DEFAULT_STATE), ...s, settings: { ...DEFAULT_STATE.settings, ...(s.settings || {}) } };
      // v2: nível volta a vir ligado (numa versão anterior ficou desligado por padrão)
      if (!out.settings.v) out.settings = { ...out.settings, balanced: true, v: 2 };
      return out;
    }
  } catch (e) { /* storage indisponível */ }
  return structuredClone(DEFAULT_STATE);
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignora */ }
}

const uid = () => Math.random().toString(36).slice(2, 10);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

function el(tag, props = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') n.className = v;
    else if (k === 'style') n.style.cssText = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) n.append(c);
  return n;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

/* =========================================================
   Navegação
   ========================================================= */
function showView(name) {
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  $$('.tab').forEach(t => {
    const on = t.dataset.view === name;
    t.classList.toggle('active', on);
    if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
  });
  window.scrollTo({ top: 0 });
}
$$('.tab').forEach(t => t.addEventListener('click', () => showView(t.dataset.view)));

/* =========================================================
   Jogadores
   ========================================================= */
const normName = s => s.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');

function addPlayer(name, present = true) {
  name = name.trim().replace(/\s+/g, ' ');
  if (!name) return false;
  const existing = state.players.find(p => normName(p.name) === normName(name));
  if (existing) { existing.present = present || existing.present; return false; }
  state.players.push({ id: uid(), name, level: 3, present });
  return true;
}

$('#formAdd').addEventListener('submit', e => {
  e.preventDefault();
  const inp = $('#inpName');
  if (!addPlayer(inp.value)) toast('Esse nome já está na lista');
  inp.value = '';
  inp.focus();
  save(); renderPlayers();
});

/** Como os confirmados vão ser divididos (mesma regra do sorteio). */
function teamSizes(n) {
  const per = state.settings.perTeam;
  if (n < 2) return [];
  if (n < per * 2) { const a = Math.ceil(n / 2); return [a, n - a]; }
  const full = Math.floor(n / per), rest = n % per;
  return rest ? [...Array(full).fill(per), rest] : Array(full).fill(per);
}

function renderPlayers() {
  const list = $('#playerList');
  list.replaceChildren();
  const sorted = [...state.players].sort((a, b) =>
    (b.present - a.present) || a.name.localeCompare(b.name, 'pt-BR'));

  for (const p of sorted) {
    const level = state.settings.balanced ? el('button', {
      class: 'level', 'aria-label': `Nível ${p.level} de 5. Toque para mudar`,
      onclick: () => { p.level = p.level % 5 + 1; save(); renderPlayers(); },
    },
      el('span', { class: 'lv-num' }, `NÍV ${p.level}`),
      el('span', { class: 'pips', 'aria-hidden': 'true' },
        [1, 2, 3, 4, 5].map(n => el('span', { class: n <= p.level ? 'on' : '' }))),
    ) : null;

    list.append(el('li', { class: 'player' + (p.present ? '' : ' out') },
      el('button', {
        class: 'toggle', 'aria-pressed': String(p.present),
        onclick: () => { p.present = !p.present; save(); renderPlayers(); },
      },
        el('span', { class: 'box' }, icon('check')),
        el('span', { class: 'pname' }, p.name)),
      level,
      el('button', {
        class: 'del', 'aria-label': 'Remover ' + p.name,
        onclick: () => {
          if (!confirm(`Tirar ${p.name} da lista?`)) return;
          state.players = state.players.filter(x => x.id !== p.id);
          save(); renderPlayers();
        },
      }, icon('x')),
    ));
  }

  const n = state.players.filter(p => p.present).length;
  $('#countPresent').textContent = n;
  const sizes = teamSizes(n);
  const per = state.settings.perTeam;
  let note = '';
  if (n === 0) note = `Times de ${per}`;
  else if (n < 2) note = 'Precisa de pelo menos 2';
  else {
    const full = sizes.filter(s => s === per).length;
    const short = sizes.find(s => s !== per);
    note = sizes.length === full
      ? `${sizes.length} times de ${per}`
      : full ? `${plural(full, 'time', 'times')} de ${per} + 1 de ${short}` : `2 times de ${sizes[0]} e ${sizes[1]}`;
    if (sizes.length > 2) note += ' · ganhador fica';
  }
  $('#drawPreview').textContent = note;
  $('#emptyPlayers').hidden = state.players.length > 0;
  $('#btnClearPlayers').hidden = state.players.length === 0;
  $('#btnToggleAll').hidden = state.players.length === 0;
  $('#btnToggleAll').textContent = state.players.length && state.players.every(p => p.present) ? 'Desmarcar todos' : 'Marcar todos';
  $('#btnDraw').disabled = n < 2;
}

$('#btnToggleAll').onclick = () => {
  const all = state.players.every(p => p.present);
  state.players.forEach(p => p.present = !all);
  save(); renderPlayers();
};
$('#btnClearPlayers').onclick = () => {
  if (!confirm(`Apagar os ${state.players.length} jogadores da lista? Os times sorteados também somem.`)) return;
  releaseWakeLock();
  state.players = [];
  state.teams = [];
  state.match = null;
  save();
  renderAll();
  toast('Lista apagada');
  $('#inpName').focus();
};

/* Colar lista do WhatsApp
   Aceita: "1. Zé", "1- Zé ✅", "01) Zé", "• Zé", "Zé" (um por linha).
   Ignora: cabeçalho da mensagem quando a lista é numerada, linhas numeradas vazias ("7."),
   texto entre parênteses, "[06/12 19:32] Fulano:" do WhatsApp e tudo depois de
   "lista de espera" / "não vão" / "fora". */
const NUMBERED = /^\s*\d{1,2}\s*[.\-)º°:]+\s*/u;
const BULLET = /^\s*[-•*–—>]\s*\S/u;
const STOP =/\bespera\b|n[ãa]o\s+v[ãa]o\b|desist|^\W*fora\W*$/iu;

function parseList(text) {
  let lines = text.split(/\r?\n/)
    .map(l => l.replace(/^\[[^\]]*\]\s*[^:]{1,40}:\s*/u, ''))   // prefixo de mensagem copiada
    .map(l => l.trim());

  const cut = lines.findIndex(l => STOP.test(l.replace(NUMBERED, '')) && !NUMBERED.test(l));
  if (cut > 0) lines = lines.slice(0, cut);

  // se a lista tem marcador (número ou •/-), só as linhas com marcador contam
  const marker = [NUMBERED, BULLET].find(re => lines.filter(l => re.test(l)).length >= 2);
  const seen = new Set();
  const names = [];
  for (let l of lines) {
    if (marker && !marker.test(l)) continue;                      // cabeçalho, avisos
    l = l
      .replace(NUMBERED, '')
      .replace(/^[\s\-•*–—>]+/u, '')                               // "- Zé", "• Zé"
      .replace(/\([^)]*\)/g, '')                                   // "(chego 20h)"
      .replace(/[^\p{L}\p{N}\s'.-]/gu, '')                         // emojis, ✅
      .replace(/\s+/g, ' ').replace(/^[\s.\-]+|[\s.\-]+$/g, '').trim();
    if (!l || l.length > 30 || !/\p{L}/u.test(l)) continue;
    const k = normName(l);
    if (seen.has(k)) continue;
    seen.add(k);
    names.push(l);
  }
  return names;
}

function renderBulkPreview() {
  const names = parseList($('#txtBulk').value);
  $('#bulkCount').textContent = names.length
    ? `${plural(names.length, 'nome encontrado', 'nomes encontrados')}`
    : 'Nenhum nome ainda';
  $('#bulkPreview').replaceChildren(...names.map(n => {
    const isNew = !state.players.some(p => normName(p.name) === normName(n));
    return el('li', { class: isNew ? 'new' : '' }, n);
  }));
  $('#btnBulkOk').disabled = names.length === 0;
  $('#btnBulkOk').textContent = names.length ? `Confirmar ${names.length}` : 'Confirmar';
}

$('#btnBulk').onclick = () => { $('#txtBulk').value = ''; renderBulkPreview(); $('#dlgBulk').showModal(); };
$('#btnBulkEmpty').onclick = () => $('#btnBulk').click();
$('#txtBulk').addEventListener('input', renderBulkPreview);
$('#btnPaste').onclick = async () => {
  try {
    $('#txtBulk').value = await navigator.clipboard.readText();
    renderBulkPreview();
  } catch (e) {
    $('#txtBulk').focus();
    toast('Segura no campo e toca em Colar');
  }
};
$('#btnBulkOk').onclick = () => {
  const names = parseList($('#txtBulk').value);
  if (!names.length) { toast('Nenhum nome encontrado'); return; }
  if ($('#chkBulkOnly').checked) state.players.forEach(p => p.present = false);
  let added = 0;
  for (const n of names) if (addPlayer(n, true)) added++;
  save(); renderPlayers();
  $('#dlgBulk').close();
  toast(`${plural(names.length, 'confirmado', 'confirmados')} · ${plural(added, 'novo', 'novos')}`);
};
$$('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
// fechar sheet tocando fora
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

/* =========================================================
   Sorteio
   ========================================================= */
function drawTeams() {
  const present = state.players.filter(p => p.present);
  if (present.length < 2) { toast('Precisa de pelo menos 2 confirmados'); return; }

  const caps = teamSizes(present.length);
  const colors = shuffle(COLORS);
  const teams = caps.map((cap, i) => ({
    id: uid(),
    name: colors[i % colors.length].name,
    color: colors[i % colors.length].c,
    players: [], cap, total: 0,
  }));

  const pool = shuffle(present);
  if (state.settings.balanced) {
    // mais fortes primeiro (empates ficam aleatórios pelo shuffle);
    // cada um vai pro time com menos gente e, empatado, menor soma de nível
    pool.sort((a, b) => b.level - a.level);
    for (const p of pool) {
      const open = teams.filter(t => t.players.length < t.cap);
      const minFill = Math.min(...open.map(t => t.players.length / t.cap));
      const cands = open.filter(t => t.players.length / t.cap === minFill);
      const minTotal = Math.min(...cands.map(t => t.total));
      const best = shuffle(cands.filter(t => t.total === minTotal))[0];
      best.players.push(p.id);
      best.total += p.level;
    }
  } else {
    let i = 0;
    for (const t of teams) { t.players = pool.slice(i, i + t.cap).map(p => p.id); i += t.cap; }
  }

  state.teams = teams.map(({ id, name, color, players }) => ({ id, name, color, players }));
  state.match = null;
  newMatch();
  renderTeams();
  showView('teams');
  toast('Times sorteados');
}

$('#btnDraw').onclick = drawTeams;
$('#btnRedraw').onclick = () => {
  const m = state.match;
  if (m && (m.sa || m.sb || m.endAt || m.n > 1 || m.remaining < durationMs()))
    if (!confirm('A partida já começou. Sortear de novo mesmo assim?')) return;
  drawTeams();
};

const playerById = id => state.players.find(p => p.id === id);
const teamById = id => state.teams.find(t => t.id === id);
const teamPlayers = t => t.players.map(playerById).filter(Boolean);

/** Ordem atual: os dois em campo e depois a fila. */
function teamOrder() {
  const m = state.match;
  if (!m) return state.teams.map(t => t.id);
  return [m.a, m.b, ...m.queue];
}

function renderTeams() {
  const grid = $('#teamsGrid');
  grid.replaceChildren();
  const per = state.settings.perTeam;
  const order = teamOrder();
  const m = state.match;

  order.map(teamById).filter(Boolean).forEach((t, idx) => {
    const ps = teamPlayers(t);
    const total = ps.reduce((s, p) => s + p.level, 0);
    const missing = per - ps.length;
    const tag = idx < 2
      ? el('span', { class: 'tag on' }, m && m.endAt ? 'Em campo' : 'Começa')
      : el('span', { class: 'tag' }, `${idx - 1}º na fila`);

    grid.append(el('article', { class: 'team', style: `--team:${t.color}` },
      el('div', { class: 'team-head' },
        el('h2', { class: 'team-name' }, t.name), tag),
      el('ol', {}, ps.map(p => el('li', {}, p.name))),
      el('div', { class: 'team-foot' },
        [plural(ps.length, 'jogador', 'jogadores'),
          state.settings.balanced ? `nível ${total}` : null,
          missing > 0 && order.length > 2 ? `faltam ${missing}` : null].filter(Boolean).join(' · ')),
    ));
  });

  const has = state.teams.length > 0;
  $('#emptyTeams').hidden = has;
  $('#btnStartMatch').closest('.cta-bar').hidden = !has;
  $('#teamsToolbar').hidden = !has;
  $('#teamsEyebrow').textContent = has
    ? `${plural(state.teams.length, 'time', 'times')} · ${plural(state.teams.reduce((s, t) => s + t.players.length, 0), 'jogador', 'jogadores')}`
    : 'Sorteio';
}

$('#btnShare').onclick = async () => {
  const lines = ['⚽ *FUT DOS GORDO*', ''];
  teamOrder().map(teamById).filter(Boolean).forEach((t, i) => {
    lines.push(`*${t.name.toUpperCase()}*${i < 2 ? '' : ` (${i - 1}º na fila)`}`);
    teamPlayers(t).forEach(p => lines.push(`• ${p.name}`));
    lines.push('');
  });
  const s = state.settings;
  lines.push(`${s.minutes} min ou ${s.goals} gols`);
  const text = lines.join('\n').trim();
  try {
    if (navigator.share) { await navigator.share({ text }); return; }
    await navigator.clipboard.writeText(text);
    toast('Copiado. Agora é só colar no grupo');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    prompt('Copie o texto:', text);
  }
};

$('#btnStartMatch').onclick = () => {
  if (!state.match) newMatch();
  showView('match');
};

/* =========================================================
   Partida
   ========================================================= */
const durationMs = () => Math.max(1, state.settings.minutes) * 60_000;

function newMatch() {
  if (state.teams.length < 2) return;
  const [a, b, ...rest] = state.teams.map(t => t.id);
  state.match = { a, b, sa: 0, sb: 0, queue: rest, remaining: durationMs(), endAt: null, done: false, n: 1, goals: [], histId: null };
  save();
  renderMatch();
}

function currentRemaining() {
  const m = state.match;
  if (!m) return 0;
  return m.endAt ? Math.max(0, m.endAt - Date.now()) : m.remaining;
}

function fmt(ms) {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function play() {
  const m = state.match;
  if (!m || m.done) return;
  unlockAudio();
  if (m.endAt) {
    pause();
  } else {
    if (m.remaining <= 0) m.remaining = durationMs();
    m.endAt = Date.now() + m.remaining;
    requestWakeLock();
    beep(880, 0.12);
  }
  save();
  renderMatch();
}

function pause() {
  const m = state.match;
  if (m && m.endAt) {
    m.remaining = Math.max(0, m.endAt - Date.now());
    m.endAt = null;
  }
  releaseWakeLock();
}

function resetClock() {
  const m = state.match;
  if (!m) return;
  if ((m.sa || m.sb || m.endAt || m.remaining < durationMs()) && !confirm('Zerar cronômetro e placar desta partida?')) return;
  pause();
  removeHistory(m);
  Object.assign(m, { sa: 0, sb: 0, remaining: durationMs(), endAt: null, done: false, goals: [] });
  save();
  renderMatch();
}

/* ---------- Gols com autor ---------- */
const elapsedMs = () => Math.max(0, durationMs() - currentRemaining());
const minuteOf = ms => Math.min(state.settings.minutes, Math.floor(ms / 60_000) + 1);
let scorerSide = null;

function askScorer(side) {
  const m = state.match;
  if (!m || (m.done && Math.max(m.sa, m.sb) >= state.settings.goals)) { toast('Jogo encerrado. Corrija o placar ou vá pro próximo'); return; }
  unlockAudio();
  const team = teamById(side === 'a' ? m.a : m.b);
  const ps = teamPlayers(team);
  if (!ps.length) { registerGoal(side, null); return; }
  scorerSide = side;
  const goalsBy = pid => (m.goals || []).filter(g => g.pid === pid).length;
  $('#dlgScorer').style.setProperty('--team', team.color);
  $('#scorerEyebrow').textContent = `Gol do ${team.name} · ${minuteOf(elapsedMs())}'`;
  $('#scorerGrid').replaceChildren(...ps.map(p => {
    const n = goalsBy(p.id);
    return el('button', { class: 'scorer', onclick: () => { $('#dlgScorer').close(); registerGoal(side, p.id); } },
      el('span', {}, p.name), n ? el('span', { class: 'scorer-n' }, String(n)) : null);
  }));
  $('#dlgScorer').showModal();
}
$('#btnNoScorer').onclick = () => { $('#dlgScorer').close(); if (scorerSide) registerGoal(scorerSide, null); };

function registerGoal(side, pid) {
  const m = state.match;
  if (!m) return;
  m.goals ||= [];
  const k = side === 'a' ? 'sa' : 'sb';
  m.goals.push({ side, pid, at: elapsedMs() });
  m[k]++;
  const sc = $(`#side${side.toUpperCase()} .score`);
  sc.classList.remove('pop'); void sc.offsetWidth; sc.classList.add('pop');
  navigator.vibrate?.(80);
  if (m.histId) upsertHistory();
  save();
  renderMatch();
  const who = pid ? playerById(pid)?.name : null;
  if (m[k] >= state.settings.goals && !m.done) finish();
  else if (who) toast(`Gol de ${who}`);
}

function removeGoal(side) {
  const m = state.match;
  if (!m) return;
  const k = side === 'a' ? 'sa' : 'sb';
  if (m[k] === 0) return;
  m.goals ||= [];
  for (let i = m.goals.length - 1; i >= 0; i--) if (m.goals[i].side === side) { m.goals.splice(i, 1); break; }
  m[k]--;
  // corrigiu um gol errado depois do fim: volta o jogo
  if (m.done && Math.max(m.sa, m.sb) < state.settings.goals && currentRemaining() > 0) {
    m.done = false;
    removeHistory(m);
  } else if (m.histId) upsertHistory();
  save();
  renderMatch();
}

/* ---------- Histórico (um registro por jogo encerrado) ---------- */
function upsertHistory() {
  const m = state.match;
  const A = teamById(m.a), B = teamById(m.b);
  const snap = t => teamPlayers(t).map(p => ({ id: p.id, name: p.name }));
  const entry = {
    id: m.histId || uid(), n: m.n || 1,
    a: A.name, ca: A.color, b: B.name, cb: B.color, sa: m.sa, sb: m.sb, ts: Date.now(),
    goals: (m.goals || []).map(g => ({ side: g.side, pid: g.pid, name: g.pid ? playerById(g.pid)?.name || null : null, at: g.at })),
    pa: snap(A), pb: snap(B),
  };
  const i = state.history.findIndex(h => h.id === entry.id);
  if (i >= 0) state.history[i] = entry; else state.history.unshift(entry);
  state.history = state.history.slice(0, 80);
  m.histId = entry.id;
}
function removeHistory(m) {
  if (!m.histId) return;
  state.history = state.history.filter(h => h.id !== m.histId);
  m.histId = null;
}

function finish() {
  const m = state.match;
  pause();
  m.done = true;
  upsertHistory();
  save();
  renderMatch();
  whistle();
  navigator.vibrate?.([300, 100, 300, 100, 600]);
  openEndDialog();
}

/**
 * Próxima partida. Regra com 3+ times: ganhador fica, perdedor vai pro fim da fila.
 * Se o time que entra estiver incompleto, pode puxar jogadores sorteados de quem saiu.
 */
function planNext(stayId, outIds) {
  const m = state.match;
  const q = [...m.queue, ...outIds];
  let a, b;
  if (stayId) { a = stayId; b = q.shift(); } else { a = q.shift(); b = q.shift(); }

  // quem pode emprestar: times que acabaram de sair e não voltam agora
  const donors = outIds.filter(id => id !== a && id !== b).map(teamById).filter(Boolean);
  const per = state.settings.perTeam;
  const fills = [];
  for (const id of [a, b]) {
    if (id === stayId) continue;
    const t = teamById(id);
    const missing = per - t.players.length;
    const donor = donors.find(d => d.players.length > 0);
    if (missing > 0 && donor) fills.push({ team: t, donor, count: Math.min(missing, donor.players.length) });
  }
  return { a, b, queue: q, fills };
}

function openEndDialog() {
  const m = state.match;
  const A = teamById(m.a), B = teamById(m.b);
  const winner = m.sa > m.sb ? A : m.sb > m.sa ? B : null;
  const loser = winner === A ? B : A;
  const byGoals = Math.max(m.sa, m.sb) >= state.settings.goals;

  $('#endEyebrow').textContent = `Jogo ${m.n} · ${byGoals ? 'fechou nos gols' : 'acabou o tempo'}`;
  $('#endTitle').textContent = winner ? `${winner.name} venceu` : 'Empate';
  const sA = el('span', { class: winner === B ? 'lose' : '' }, String(m.sa));
  const sB = el('span', { class: winner === A ? 'lose' : '' }, String(m.sb));
  $('#endScore').replaceChildren(sA, el('span', { class: 'sep' }, '×'), sB);

  // gols do jogo, em ordem
  const goals = m.goals || [];
  $('#endGoals').replaceChildren(...goals.map(g => {
    const t = g.side === 'a' ? A : B;
    return el('li', {},
      el('span', { class: 'g-min' }, `${minuteOf(g.at)}'`),
      swatch(t.color),
      el('span', { class: 'g-name' }, liveName(g) || 'Sem autor'));
  }));
  // destaque: quem mais marcou (desempate: do time vencedor)
  const tally = new Map();
  for (const g of goals) if (g.pid) tally.set(g.pid, (tally.get(g.pid) || 0) + 1);
  const winSide = winner === A ? 'a' : winner === B ? 'b' : null;
  const sideOf = pid => goals.find(g => g.pid === pid)?.side;
  const best = [...tally].sort((x, y) => (y[1] - x[1]) || ((sideOf(y[0]) === winSide) - (sideOf(x[0]) === winSide)))[0];
  $('#endStar').hidden = !best;
  if (best) $('#endStarName').textContent = `${playerById(best[0])?.name || ''} · ${plural(best[1], 'gol', 'gols')}`;

  const actions = $('#endActions');
  actions.replaceChildren();
  const fixBtn = el('button', { class: 'btn ghost', onclick: () => $('#dlgEnd').close() }, 'Corrigir placar');

  const setFill = plan => {
    const f = plan.fills[0];
    $('#fillWrap').hidden = !f;
    if (f) $('#fillText').textContent =
      `Completar o ${f.team.name} (faltam ${f.count}) sorteando ${f.count === 1 ? 'um jogador' : f.count + ' jogadores'} do ${f.donor.name}`;
  };

  if (winner) {
    const plan = planNext(winner.id, [loser.id]);
    const entering = teamById(plan.b);
    $('#endInfo').textContent = state.teams.length > 2
      ? `${winner.name} fica. ${loser.name} vai pro fim da fila e entra o ${entering.name}.`
      : `Revanche: ${winner.name} × ${loser.name}.`;
    setFill(plan);
    actions.append(fixBtn, el('button', {
      class: 'btn primary', onclick: () => nextMatch(winner.id, [loser.id]),
    }, icon('next'), 'Próximo jogo'));
  } else {
    setFill({ fills: [] });
    const many = m.queue.length >= 2;
    $('#endInfo').textContent = state.teams.length > 2 ? 'Quem fica em campo?' : 'Começa outro jogo com os mesmos times.';
    if (state.teams.length > 2) {
      actions.append(
        el('button', { class: 'btn primary', onclick: () => nextMatch(A.id, [B.id]) }, `Fica ${A.name}`),
        el('button', { class: 'btn primary', onclick: () => nextMatch(B.id, [A.id]) }, `Fica ${B.name}`),
      );
      if (many) actions.append(el('button', { class: 'btn ghost wide', onclick: () => nextMatch(null, [A.id, B.id]) }, 'Saem os dois'));
    } else {
      actions.append(el('button', { class: 'btn primary', onclick: () => nextMatch(A.id, [B.id]) }, icon('next'), 'Próximo jogo'));
    }
    actions.append(fixBtn);
    // no empate o time que sai depende da escolha: texto genérico
    const anyFill = [planNext(A.id, [B.id]), planNext(B.id, [A.id]), many ? planNext(null, [A.id, B.id]) : { fills: [] }]
      .some(p => p.fills.length);
    $('#fillWrap').hidden = !anyFill;
    if (anyFill) $('#fillText').textContent = 'Se o time que entrar estiver incompleto, completar sorteando jogadores de quem saiu';
  }
  if (!$('#dlgEnd').open) $('#dlgEnd').showModal();
}

function nextMatch(stayId, outIds) {
  const m = state.match;
  upsertHistory();

  const plan = planNext(stayId, outIds);
  const moved = [];
  if ($('#chkFill').checked && !$('#fillWrap').hidden) {
    for (const f of plan.fills) {
      const picks = shuffle(f.donor.players).slice(0, f.count);
      f.donor.players = f.donor.players.filter(id => !picks.includes(id));
      f.team.players.push(...picks);
      moved.push(`${picks.map(id => playerById(id)?.name).filter(Boolean).join(', ')} → ${f.team.name}`);
    }
  }

  state.match = { a: plan.a, b: plan.b, sa: 0, sb: 0, queue: plan.queue, remaining: durationMs(), endAt: null, done: false, n: (m.n || 1) + 1, goals: [], histId: null };
  save();
  $('#dlgEnd').close();
  renderMatch();
  renderTeams();
  if (moved.length) toast(moved.join(' · '));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function moveUp(i) {
  const q = state.match.queue;
  if (i <= 0) return;
  [q[i - 1], q[i]] = [q[i], q[i - 1]];
  save(); renderMatch(); renderTeams();
}

function renderSide(sel, team, score, lead) {
  const side = $(sel);
  side.style.setProperty('--team', team.color);
  side.classList.toggle('lead', lead);
  $('.label', side).textContent = team.name;
  $('.score', side).textContent = score;
  $('.plus', side).setAttribute('aria-label', `Gol do ${team.name}`);
  $('.minus', side).setAttribute('aria-label', `Tirar gol do ${team.name}`);
  $('.minus', side).disabled = score === 0;
}

/** "Zé 2 · Carlão" a partir de uma lista de gols. */
function scorerLine(goals, nameOf) {
  const count = new Map();
  let none = 0;
  for (const g of goals) {
    const n = nameOf(g);
    if (!n) { none++; continue; }
    count.set(n, (count.get(n) || 0) + 1);
  }
  const parts = [...count].map(([n, c]) => c > 1 ? `${n} ${c}` : n);
  if (none) parts.push(none > 1 ? `sem autor ${none}` : 'sem autor');
  return parts.join(' · ');
}
const liveName = g => g.pid ? playerById(g.pid)?.name : null;

function swatch(color) { return el('span', { class: 'swatch', style: `--team:${color}` }); }

function renderMatch() {
  renderStats();
  const m = state.match;
  const valid = m && teamById(m.a) && teamById(m.b);
  $('#matchEmpty').hidden = !!valid;
  $('#matchBox').hidden = !valid;
  $('.tab[data-view="match"]').classList.toggle('has-live', !!(valid && m.endAt));
  if (!valid) return;

  const g = state.settings.goals;
  $('#ruleText').textContent = `${state.settings.minutes} min · ${plural(g, 'gol', 'gols')} encerra`;
  $('#gameNo').textContent = `Jogo ${m.n || 1}`;

  const A = teamById(m.a), B = teamById(m.b);
  renderSide('#sideA', A, m.sa, m.sa > m.sb);
  renderSide('#sideB', B, m.sb, m.sb > m.sa);
  const goals = m.goals || [];
  $('#sideA .scorers').textContent = scorerLine(goals.filter(g => g.side === 'a'), liveName);
  $('#sideB .scorers').textContent = scorerLine(goals.filter(g => g.side === 'b'), liveName);
  $('#rosterA').replaceChildren(el('li', {}, swatch(A.color), ' ', el('strong', {}, A.name)), ...teamPlayers(A).map(p => el('li', {}, p.name)));
  $('#rosterB').replaceChildren(el('li', {}, swatch(B.color), ' ', el('strong', {}, B.name)), ...teamPlayers(B).map(p => el('li', {}, p.name)));
  updateClock();

  const btn = $('#btnPlay');
  const [ic, label] = m.done ? ['next', 'Próximo jogo']
    : m.endAt ? ['pause', 'Pausar']
      : m.remaining < durationMs() ? ['play', 'Continuar'] : ['play', 'Iniciar'];
  btn.replaceChildren(icon(ic), el('span', {}, label));
  btn.classList.toggle('primary', !m.endAt);
  btn.classList.toggle('ghost', !!m.endAt);

  // fila
  const per = state.settings.perTeam;
  $('#queueList').replaceChildren(...m.queue.map(teamById).filter(Boolean).map((t, i) => {
    const n = t.players.length;
    return el('li', {},
      el('span', { class: 'q-pos' }, String(i + 1)),
      el('span', { class: 'q-name' }, swatch(t.color), el('span', {}, t.name)),
      el('span', { class: 'q-count' + (n < per ? ' warn' : '') }, n < per ? `${n}/${per}` : String(n)),
      i > 0 ? el('button', { class: 'q-up', 'aria-label': `Passar ${t.name} na frente`, onclick: () => moveUp(i) }, icon('up')) : el('span', { style: 'width:36px;flex:none' }),
    );
  }));
  $('#queueEmpty').hidden = m.queue.length > 0;
  $('#queueHint').textContent = m.queue.length ? 'ganhador fica' : '';

  // histórico
  $('#historyList').replaceChildren(...state.history.map(h => el('li', {},
    el('span', { class: 'h-team' + (h.sa > h.sb ? ' win' : '') }, swatch(h.ca), el('span', {}, h.a)),
    el('span', { class: 'h-score' }, `${h.sa}–${h.sb}`),
    el('span', { class: 'h-team right' + (h.sb > h.sa ? ' win' : '') }, el('span', {}, h.b), swatch(h.cb)),
  )));
  $('#historyPanel').hidden = state.history.length === 0;
}

/* =========================================================
   Estatísticas do dia
   ========================================================= */
function computeStats() {
  const players = new Map(), teams = new Map();
  const games = [...state.history].reverse(); // do primeiro ao último
  for (const h of games) {
    const res = h.sa > h.sb ? 'a' : h.sb > h.sa ? 'b' : null;
    for (const [side, list] of [['a', h.pa || []], ['b', h.pb || []]]) {
      for (const p of list) {
        const key = p.id || p.name;
        const s = players.get(key) || { name: p.name, g: 0, w: 0, d: 0, l: 0, j: 0 };
        s.name = playerById(p.id)?.name || p.name;
        s.j++;
        if (!res) s.d++; else if (res === side) s.w++; else s.l++;
        players.set(key, s);
      }
    }
    for (const g of h.goals || []) {
      const name = (g.pid && playerById(g.pid)?.name) || g.name;
      if (!name) continue;
      const key = g.pid || name;
      const s = players.get(key) || { name, g: 0, w: 0, d: 0, l: 0, j: 0 };
      s.g++;
      players.set(key, s);
    }
    for (const [side, name, color, gp, gc] of [['a', h.a, h.ca, h.sa, h.sb], ['b', h.b, h.cb, h.sb, h.sa]]) {
      const key = name + color;
      const t = teams.get(key) || { name, color, j: 0, w: 0, d: 0, l: 0, gp: 0, gc: 0 };
      t.j++; t.gp += gp; t.gc += gc;
      if (!res) t.d++; else if (res === side) t.w++; else t.l++;
      teams.set(key, t);
    }
  }
  const rankP = [...players.values()].sort((a, b) =>
    (b.g - a.g) || (b.w - a.w) || (a.j - b.j) || a.name.localeCompare(b.name, 'pt-BR'));
  const rankT = [...teams.values()].sort((a, b) =>
    (b.w - a.w) || ((b.gp - b.gc) - (a.gp - a.gc)) || (b.gp - a.gp));
  return { players: rankP, teams: rankT, games: games.length };
}

function renderStats() {
  const st = computeStats();
  const has = st.games > 0;
  $('#statsEmpty').hidden = has;
  $('#statsBox').hidden = !has;
  if (!has) return;

  const totalGoals = state.history.reduce((s, h) => s + h.sa + h.sb, 0);
  $('#statsEyebrow').textContent = `${plural(st.games, 'jogo', 'jogos')} · ${plural(totalGoals, 'gol', 'gols')}`;

  // craque do dia
  const star = st.players.find(p => p.g > 0) || st.players.find(p => p.w > 0);
  $('#starCard').hidden = !star;
  if (star) {
    $('#starName').textContent = star.name;
    $('#starLine').textContent = [plural(star.g, 'gol', 'gols'), plural(star.w, 'vitória', 'vitórias'), plural(star.j, 'jogo', 'jogos')].join(' · ');
  }
  // time do dia
  const tt = st.teams[0];
  $('#teamCard').hidden = !tt || tt.w === 0;
  if (tt) {
    $('#teamCard').style.setProperty('--team', tt.color);
    $('#teamName').textContent = tt.name;
    $('#teamLine').textContent = `${plural(tt.w, 'vitória', 'vitórias')} em ${plural(tt.j, 'jogo', 'jogos')} · ${tt.gp} gols feitos`;
  }

  // ranking de jogadores
  $('#rankPlayers').replaceChildren(...st.players.map((p, i) => el('tr', { class: i === 0 && p.g > 0 ? 'top' : '' },
    el('td', { class: 'pos' }, String(i + 1)),
    el('td', { class: 'name' }, p.name),
    el('td', { class: 'num strong' }, String(p.g)),
    el('td', { class: 'num' }, String(p.w)),
    el('td', { class: 'num muted' }, String(p.j)),
  )));

  // times
  $('#rankTeams').replaceChildren(...st.teams.map(t => el('tr', {},
    el('td', { class: 'name' }, el('span', { class: 'cell-team' }, swatch(t.color), t.name)),
    el('td', { class: 'num' }, String(t.j)),
    el('td', { class: 'num strong' }, String(t.w)),
    el('td', { class: 'num' }, String(t.d)),
    el('td', { class: 'num' }, String(t.l)),
    el('td', { class: 'num muted' }, `${t.gp}:${t.gc}`),
  )));

  // jogos
  $('#gameList').replaceChildren(...state.history.map(h => {
    const line = side => scorerLine((h.goals || []).filter(g => g.side === side), g => g.name);
    return el('li', {},
      el('div', { class: 'game-row' },
        el('span', { class: 'g-no' }, `J${h.n || ''}`),
        el('span', { class: 'h-team' + (h.sa > h.sb ? ' win' : '') }, swatch(h.ca), el('span', {}, h.a)),
        el('span', { class: 'h-score' }, `${h.sa}–${h.sb}`),
        el('span', { class: 'h-team right' + (h.sb > h.sa ? ' win' : '') }, el('span', {}, h.b), swatch(h.cb))),
      (line('a') || line('b')) ? el('div', { class: 'game-goals' },
        el('span', {}, line('a')), el('span', { class: 'right' }, line('b'))) : null,
    );
  }));
}

$('#btnShareStats').onclick = () => {
  const st = computeStats();
  const lines = ['⚽ *FUT DOS GORDO · RESUMO*', ''];
  const star = st.players.find(p => p.g > 0);
  if (star) lines.push(`🏆 Craque do dia: *${star.name}* (${plural(star.g, 'gol', 'gols')}, ${plural(star.w, 'vitória', 'vitórias')})`, '');
  const scorers = st.players.filter(p => p.g > 0);
  if (scorers.length) {
    lines.push('*Artilharia*');
    scorers.forEach((p, i) => lines.push(`${i + 1}. ${p.name} — ${p.g}`));
    lines.push('');
  }
  lines.push('*Times*');
  st.teams.forEach(t => lines.push(`${t.name}: ${plural(t.w, 'vitória', 'vitórias')} em ${t.j}`));
  lines.push('', '*Jogos*');
  [...state.history].reverse().forEach(h => lines.push(`${h.a} ${h.sa} × ${h.sb} ${h.b}`));
  shareText(lines.join('\n'));
};
$('#btnClearStats').onclick = () => $('#btnClearHistory').click();

async function shareText(text) {
  try {
    if (navigator.share) { await navigator.share({ text }); return; }
    await navigator.clipboard.writeText(text);
    toast('Copiado. Agora é só colar no grupo');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    prompt('Copie o texto:', text);
  }
}

function updateClock() {
  const m = state.match;
  if (!m) return;
  const r = currentRemaining();
  const c = $('#clock');
  c.textContent = fmt(r);
  c.setAttribute('aria-label', `Faltam ${fmt(r)}`);
  c.classList.toggle('low', r > 0 && r <= 60_000);
  c.classList.toggle('over', r === 0);
  c.classList.toggle('paused', !m.endAt && r > 0 && r < durationMs());
  $('#progressBar').style.transform = `scaleX(${Math.min(1, r / durationMs())})`;
}

$('#btnPlay').onclick = () => { if (state.match?.done) openEndDialog(); else play(); };
$('#btnReset').onclick = resetClock;
$('#sideA .plus').onclick = () => askScorer('a');
$('#sideA .minus').onclick = () => removeGoal('a');
$('#sideB .plus').onclick = () => askScorer('b');
$('#sideB .minus').onclick = () => removeGoal('b');
$('#btnClearHistory').onclick = () => {
  if (!confirm('Apagar os resultados de hoje?')) return;
  state.history = []; save(); renderMatch();
};

// loop do relógio
let lastBeepSec = null;
setInterval(() => {
  const m = state.match;
  if (!m || !m.endAt) return;
  const r = currentRemaining();
  updateClock();
  const sec = Math.ceil(r / 1000);
  if (sec <= 5 && sec > 0 && sec !== lastBeepSec) { lastBeepSec = sec; beep(660, 0.08); }
  if (r <= 0) { m.remaining = 0; m.endAt = null; finish(); }
}, 200);

/* =========================================================
   Som e tela ligada
   ========================================================= */
let audioCtx = null;
function unlockAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { /* sem áudio */ }
}
function beep(freq = 880, dur = 0.15, when = 0) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + when;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'square';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audioCtx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function whistle() { beep(2200, 0.25, 0); beep(2200, 0.25, 0.35); beep(2200, 0.7, 0.7); }

let wakeLock = null;
async function requestWakeLock() {
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch (e) { /* ok */ }
}
function releaseWakeLock() {
  try { wakeLock?.release(); } catch (e) { /* ok */ }
  wakeLock = null;
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (state.match?.endAt) requestWakeLock();
    updateClock();
  }
});
document.addEventListener('pointerdown', unlockAudio, { once: true });

/* =========================================================
   Regras / configurações
   ========================================================= */
let draft = null;
function renderSteppers() {
  $$('.stepper').forEach(s => { $('output', s).textContent = draft[s.dataset.key]; });
}
$$('.stepper').forEach(s => s.addEventListener('click', e => {
  const b = e.target.closest('button[data-step]');
  if (!b) return;
  const k = s.dataset.key, min = +s.dataset.min, max = +s.dataset.max;
  draft[k] = Math.min(max, Math.max(min, draft[k] + +b.dataset.step));
  renderSteppers();
}));

$('#btnSettings').onclick = () => {
  draft = { ...state.settings };
  renderSteppers();
  $('#setBalanced').checked = draft.balanced;
  $('#dlgSettings').showModal();
};
$('#btnSettingsOk').onclick = () => {
  const s = state.settings;
  const oldMs = durationMs();
  Object.assign(s, draft, { balanced: $('#setBalanced').checked });
  const m = state.match;
  if (m && !m.endAt && !m.done && m.remaining === oldMs) m.remaining = durationMs(); // ainda não começou
  save();
  $('#dlgSettings').close();
  renderAll();
  toast('Regras salvas');
};
$('#btnWipe').onclick = () => {
  if (!confirm('Apagar TODOS os jogadores, times e resultados?')) return;
  state = structuredClone(DEFAULT_STATE);
  save();
  $('#dlgSettings').close();
  renderAll();
  showView('players');
};

/* =========================================================
   Início
   ========================================================= */
function renderAll() { renderPlayers(); renderTeams(); renderMatch(); }
hydrateIcons();

// partida que acabou com o app fechado
if (state.match?.endAt && currentRemaining() <= 0) {
  Object.assign(state.match, { remaining: 0, endAt: null, done: true });
  save();
}
if (state.match && state.match.n == null) state.match.n = 1;
renderAll();
const fromHash = { '#jogadores': 'players', '#times': 'teams', '#partida': 'match', '#estatisticas': 'stats' }[location.hash];
if (fromHash) showView(fromHash);
else if (state.match && (state.match.endAt || state.match.n > 1 || state.match.remaining < durationMs())) showView('match');
else if (state.teams.length) showView('teams');
