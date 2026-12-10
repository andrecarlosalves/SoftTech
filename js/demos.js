import { SEGMENTS, FALLBACK, JOURNEY, PIPE, PIPE_LOG, SYS, SITE, SITE_COLORS } from './data.js';
import { track } from './analytics.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 120) : ms));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const now = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/* ---------- Abas ---------- */
function initTabs(onOpen) {
  const tabs = [...document.querySelectorAll('.tabs [role=tab]')];
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    onOpen(tab.id);
    track('demo_tab', { tab: tab.id });
  };
  document.querySelectorAll('a[data-tab]').forEach(a => a.addEventListener('click', () => {
    const t = document.getElementById(a.dataset.tab);
    if (t) { select(t); track('demo_try_link', { tab: t.id }); }
  }));
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j != null) { e.preventDefault(); select(tabs[j], true); }
    });
  });
}

/* ---------- Demo 02a: converse você mesmo ---------- */
function initAgent() {
  const segs = document.getElementById('segs');
  const log = document.getElementById('cb-log');
  const sug = document.getElementById('cb-sug');
  const form = document.getElementById('cb-form');
  const input = document.getElementById('cb-msg');
  const name = document.getElementById('cb-name');
  if (!segs) return;
  let cur = 'clinica', busy = false, miss = 0, token = 0;

  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const add = (cls, text) => { const m = el('div', 'mg ' + cls, text); log.append(m); scroll(); return m; };

  async function bot(text, done) {
    const my = token;
    const d = el('div', 'dots'); d.setAttribute('aria-label', 'digitando'); d.append(el('i'), el('i'), el('i'));
    log.append(d); scroll();
    await wait(500 + Math.min(text.length * 9, 900));
    if (my !== token) return;
    d.remove(); add('b', text);
    if (done) { await wait(250); if (my === token) add('t', '✓ ' + done); }
  }

  function chips() {
    sug.replaceChildren(...SEGMENTS[cur].sug.map(s => {
      const b = el('button', '', s); b.type = 'button';
      b.addEventListener('click', () => ask(s));
      return b;
    }));
  }

  function setSeg(k) {
    cur = k; token++; busy = false; miss = 0;
    [...segs.children].forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    name.textContent = SEGMENTS[k].name;
    log.replaceChildren();
    chips();
    bot(SEGMENTS[k].hello);
  }

  async function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; add('u', q);
    track('demo_agent_message', { segment: cur });
    const n = norm(q);
    const hit = SEGMENTS[cur].intents.find(it => it.k.some(k => n.includes(norm(k))));
    if (hit) await bot(hit.a, hit.done);
    else await bot(FALLBACK[miss++ % FALLBACK.length]);
    busy = false;
  }

  Object.entries(SEGMENTS).forEach(([k, s]) => {
    const b = el('button', '', s.label); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.k = k;
    b.addEventListener('click', () => { setSeg(k); track('demo_segment', { segment: k }); });
    b.addEventListener('keydown', e => {
      const list = [...segs.children], i = list.indexOf(b);
      let j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % list.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + list.length) % list.length;
      if (j != null) { e.preventDefault(); list[j].focus(); list[j].click(); }
    });
    segs.append(b);
  });
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });

  let started = false;
  return () => { if (!started) { started = true; setSeg('clinica'); } };
}

/* ---------- Demo 02b: conversa no WhatsApp ---------- */
function initJourney() {
  const log = document.getElementById('wa-log');
  const steps = [...document.querySelectorAll('#journey li')];
  const btn = document.getElementById('wa-play');
  const status = document.getElementById('wa-status');
  if (!log) return () => {};
  let run = 0, played = false;

  const mark = i => steps.forEach((li, j) => { li.classList.toggle('on', j === i); li.classList.toggle('done', j < i); });
  const scroll = () => { log.scrollTop = log.scrollHeight; };

  async function play() {
    const my = ++run; played = true;
    log.replaceChildren(); mark(-1);
    track('demo_whatsapp_play');
    for (const m of JOURNEY) {
      if (my !== run) return;
      mark(m.step);
      if (m.from !== 'u') {
        status.textContent = 'digitando…';
        const d = el('div', 'dots'); d.append(el('i'), el('i'), el('i')); log.append(d); scroll();
        await wait(900);
        if (my !== run) return;
        d.remove(); status.textContent = 'online';
      } else await wait(700);
      if (my !== run) return;
      if (m.from === 'card') {
        const c = el('div', 'cardmsg'); c.append(el('b', '', m.title), ...m.lines.map(l => el('span', '', l)), el('em', '', m.em));
        log.append(c);
      } else {
        const b = el('div', 'mg ' + m.from, m.text); const tm = el('time', '', now()); b.append(tm); log.append(b);
        if (m.quick) {
          scroll(); await wait(500); if (my !== run) return;
          const q = el('div', 'quick'); const opts = m.quick.map(s => el('span', '', s)); q.append(...opts); log.append(q);
          scroll(); await wait(900); if (my !== run) return;
          opts[m.pick].classList.add('pick');
          await wait(400); if (my !== run) return;
          const u = el('div', 'mg u', m.quick[m.pick]); u.append(el('time', '', now())); log.append(u);
        }
      }
      scroll();
      await wait(800);
    }
    if (my === run) mark(steps.length);
  }
  btn.addEventListener('click', play);
  return () => { if (!played) play(); };
}

/* ---------- Demo 03: tarefas automáticas ---------- */
function initFlow() {
  const pipe = document.getElementById('pipe');
  const con = document.getElementById('con');
  const st = document.getElementById('con-st');
  const btn = document.getElementById('flow-run');
  if (!pipe) return;
  let run = 0;

  const nodes = PIPE.map((p, i) => {
    const li = el('li');
    li.append(el('span', 'pn', String(i + 1).padStart(2, '0')), el('b', '', p.t), el('small', '', p.s), el('span', 'st', 'esperando'));
    pipe.append(li); return li;
  });
  con.replaceChildren(el('li', 'empty', 'Clique em "Ver acontecer" para começar.'));

  btn.addEventListener('click', async () => {
    const my = ++run; con.replaceChildren();
    nodes.forEach(n => { n.classList.remove('run', 'ok'); n.querySelector('.st').textContent = 'esperando'; });
    btn.disabled = true; st.textContent = 'acontecendo'; st.className = 'on';
    track('demo_flow_run');
    for (let i = 0; i < nodes.length; i++) {
      if (my !== run) return;
      const n = nodes[i];
      n.classList.add('run'); n.querySelector('.st').textContent = 'acontecendo';
      await wait(750 + Math.random() * 350); if (my !== run) return;
      n.classList.remove('run'); n.classList.add('ok'); n.querySelector('.st').textContent = 'feito';
      const li = el('li'); li.append(el('span', '', PIPE_LOG[i][0]), document.createTextNode(PIPE_LOG[i][1]));
      con.append(li); con.scrollTop = con.scrollHeight;
    }
    await wait(300); if (my !== run) return;
    con.append(el('li', 'sum', '✓ Ninguém da equipe precisou fazer nada disso.'));
    st.textContent = 'pronto'; st.className = 'done'; btn.disabled = false;
    btn.querySelector('span').textContent = 'Ver de novo';
  });
}

/* ---------- Demo 01: site e logo ---------- */
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const SHAPES = {
  circle: c => svgEl('circle', { cx: 20, cy: 20, r: 19, fill: c }),
  round: c => svgEl('rect', { x: 1, y: 1, width: 38, height: 38, rx: 12, fill: c }),
  square: c => svgEl('rect', { x: 2, y: 2, width: 36, height: 36, rx: 4, fill: c }),
  leaf: c => svgEl('path', { d: 'M20 1h19v19A19 19 0 0 1 20 39H1V20A19 19 0 0 1 20 1Z', fill: c }),
  hex: c => svgEl('path', { d: 'M20 1.5 36.5 11v18L20 38.5 3.5 29V11Z', fill: c }),
};
function initials(name) {
  const w = name.split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x) && !/^(de|da|do|das|dos|e|&)$/i.test(x));
  if (!w.length) return 'S';
  const pick = x => [...x].find(ch => /[\p{L}\p{N}]/u.test(ch)) || '';
  return (w.length > 1 ? pick(w[0]) + pick(w[1]) : pick(w[0])).toUpperCase();
}
function logo(name, ramo, color) {
  const wrap = el('span', 'lg');
  const sv = svgEl('svg', { viewBox: '0 0 40 40', 'aria-hidden': 'true' });
  const ini = initials(name);
  const tx = svgEl('text', { x: 20, y: 20, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#fff', 'font-size': ini.length > 1 ? 15 : 19, 'font-weight': 700 });
  tx.textContent = ini;
  sv.append(SHAPES[ramo.shape](color), tx);
  wrap.append(sv, el('b', '', name));
  return wrap;
}
function initSite() {
  const input = document.getElementById('ps-name');
  const ramos = document.getElementById('ps-ramo');
  const cores = document.getElementById('ps-cor');
  const out = document.getElementById('ps-out');
  if (!input) return;
  let r = 'restaurante', c = SITE_COLORS[0][1], typed = false;
  const $ = id => document.getElementById(id);

  function render() {
    const R = SITE[r];
    const name = input.value.trim().replace(/\s+/g, ' ') || 'Sua Empresa';
    out.style.setProperty('--c', c);
    $('sp-url').textContent = (norm(name).replace(/[^a-z0-9]/g, '') || 'suaempresa') + '.com.br';
    $('sp-logo').replaceChildren(logo(name, R, c));
    $('sp-menu').replaceChildren(...R.menu.map(m => el('span', '', m)));
    $('sp-h').textContent = R.h; $('sp-p').textContent = R.p; $('sp-cta').textContent = R.cta;
    $('sp-ic').setAttribute('href', '#' + R.ic);
    $('sp-feat').replaceChildren(...R.feat.map(f => { const d = el('div'); d.append(el('i'), el('span', '', f)); return d; }));
    $('sp-lg1').replaceChildren(logo(name, R, c));
    $('sp-lg2').replaceChildren(logo(name, R, c));
  }
  const radio = (box, key, onPick) => [...box.children].forEach(b => b.addEventListener('click', () => {
    [...box.children].forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; });
    onPick(b.dataset[key]); render();
  }));
  const arrows = box => box.addEventListener('keydown', e => {
    const list = [...box.children], i = list.indexOf(document.activeElement);
    if (i < 0) return;
    let j = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % list.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + list.length) % list.length;
    if (j != null) { e.preventDefault(); list[j].focus(); list[j].click(); }
  });

  Object.entries(SITE).forEach(([k, v]) => {
    const b = el('button', '', v.label); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.k = k;
    b.setAttribute('aria-checked', k === r); b.tabIndex = k === r ? 0 : -1; ramos.append(b);
  });
  SITE_COLORS.forEach(([n, v]) => {
    const b = el('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.c = v;
    b.setAttribute('aria-label', n); b.title = n; b.style.setProperty('--sw', v);
    b.setAttribute('aria-checked', v === c); b.tabIndex = v === c ? 0 : -1; cores.append(b);
  });
  radio(ramos, 'k', k => { r = k; track('demo_site_ramo', { ramo: k }); });
  radio(cores, 'c', v => { c = v; track('demo_site_cor'); });
  arrows(ramos); arrows(cores);
  input.addEventListener('input', () => { render(); if (!typed) { typed = true; track('demo_site_name'); } });
  render();
}

/* ---------- Demo 04: sistema próprio ---------- */
function initSystem() {
  const seg = document.getElementById('sys-seg');
  const kb = document.getElementById('sys-kb');
  const kpi = document.getElementById('sys-kpi');
  const btn = document.getElementById('sys-new');
  if (!seg) return;
  let cur = 'oficina', orders = [], next = 0, num = 1040;

  function render(flash) {
    const S = SYS[cur];
    kpi.replaceChildren(...S.cols.map((c, i) => {
      const d = el('div', 'kpi'); d.append(el('b', '', String(orders.filter(o => o.col === i).length)), el('span', '', c)); return d;
    }));
    kb.replaceChildren(...S.cols.map((c, i) => {
      const col = el('div', 'kb-col'); col.append(el('p', 'kb-h', c));
      const list = el('div', 'kb-list');
      orders.filter(o => o.col === i).forEach(o => {
        const card = el('div', 'kc' + (o.id === flash ? ' new' : ''));
        card.append(el('small', '', '#' + o.id), el('b', '', o.t), el('span', '', o.d));
        if (i < S.cols.length - 1) {
          const a = el('button', 'kc-go', 'Avançar →'); a.type = 'button';
          a.setAttribute('aria-label', `Avançar pedido ${o.id} para ${S.cols[i + 1]}`);
          a.addEventListener('click', () => { o.col++; render(o.id); track('demo_system_move', { segment: cur }); });
          card.append(a);
        } else card.append(el('em', 'kc-ok', '✓ Concluído'));
        list.append(card);
      });
      if (!list.children.length) list.append(el('p', 'kb-empty', 'Nenhum pedido'));
      col.append(list); return col;
    }));
  }
  function add(col = 0) {
    const it = SYS[cur].items[next++ % SYS[cur].items.length];
    const o = { id: ++num, t: it[0], d: it[1], col }; orders.push(o); return o;
  }
  function setSeg(k) {
    cur = k; orders = []; next = 0; num = 1040;
    [...seg.children].forEach(b => b.setAttribute('aria-checked', b.dataset.k === k));
    add(0); add(0); add(1); add(2);
    render();
  }
  Object.entries(SYS).forEach(([k, v]) => {
    const b = el('button', '', v.label); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.k = k;
    b.addEventListener('click', () => setSeg(k)); seg.append(b);
  });
  btn.addEventListener('click', () => { const o = add(0); render(o.id); track('demo_system_new', { segment: cur }); });
  setSeg('oficina');
}

/* ---------- Demo 02: troca entre os dois modos ---------- */
function initModes(openChat, openWa) {
  const box = document.getElementById('at-mode');
  if (!box) return;
  const btns = [...box.children];
  btns.forEach(b => b.addEventListener('click', () => {
    const m = b.dataset.m;
    btns.forEach(x => x.setAttribute('aria-checked', x === b));
    document.getElementById('sub-chat').hidden = m !== 'chat';
    document.getElementById('sub-wa').hidden = m !== 'wa';
    if (m === 'wa') openWa(); else openChat();
    track('demo_atendimento_modo', { modo: m });
  }));
}

export function initDemos() {
  initSite();
  initSystem();
  const openA = initAgent() || (() => {});
  const openB = initJourney();
  initFlow();
  initModes(openA, openB);
  initTabs(id => {
    if (id === 'tab-a') {
      if (document.getElementById('sub-wa').hidden) openA(); else openB();
    }
  });
}
