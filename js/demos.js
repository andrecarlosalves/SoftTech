import { SEGMENTS, FALLBACK, JOURNEY, PIPE, PIPE_LOG, SYS } from './data.js';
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

/* ---------- Demo A: agente ---------- */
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

/* ---------- Demo B: jornada WhatsApp ---------- */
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

/* ---------- Demo C: fluxo de processo ---------- */
function initFlow() {
  const pipe = document.getElementById('pipe');
  const con = document.getElementById('con');
  const st = document.getElementById('con-st');
  const btn = document.getElementById('flow-run');
  const srcs = [...document.querySelectorAll('.seg2 [data-src]')];
  if (!pipe) return;
  let src = 'whatsapp', run = 0;

  const nodes = PIPE.map((p, i) => {
    const li = el('li');
    li.append(el('span', 'pn', String(i + 1).padStart(2, '0')), el('b', '', p.t), el('small', '', p.s), el('span', 'st', 'aguardando'));
    pipe.append(li); return li;
  });
  const empty = () => { con.replaceChildren(el('li', 'empty', 'Clique em "Executar fluxo" para iniciar.')); };
  const reset = () => { nodes.forEach(n => { n.classList.remove('run', 'ok'); n.querySelector('.st').textContent = 'aguardando'; }); st.textContent = 'aguardando'; st.className = ''; };
  empty();

  srcs.forEach(b => b.addEventListener('click', () => {
    src = b.dataset.src; run++;
    srcs.forEach(x => x.setAttribute('aria-checked', x === b));
    reset(); empty(); btn.disabled = false;
  }));

  btn.addEventListener('click', async () => {
    const my = ++run; reset(); con.replaceChildren();
    btn.disabled = true; st.textContent = 'executando'; st.className = 'on';
    track('demo_flow_run', { source: src });
    let elapsed = 0;
    for (let i = 0; i < nodes.length; i++) {
      if (my !== run) return;
      const n = nodes[i];
      n.classList.add('run'); n.querySelector('.st').textContent = 'executando';
      const d = 650 + Math.random() * 450;
      await wait(d); if (my !== run) return;
      elapsed += d / 1000;
      n.classList.remove('run'); n.classList.add('ok'); n.querySelector('.st').textContent = 'concluído';
      const li = el('li'); li.append(el('span', '', '+' + elapsed.toFixed(1).replace('.', ',') + 's'), document.createTextNode(PIPE_LOG[src][i]));
      con.append(li); con.scrollTop = con.scrollHeight;
    }
    st.textContent = 'concluído'; st.className = 'done'; btn.disabled = false;
  });
}

/* ---------- Demo D: sistema sob medida ---------- */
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

export function initDemos() {
  initSystem();
  const openA = initAgent();
  const openB = initJourney();
  initFlow();
  initTabs(id => { if (id === 'tab-b') openB(); });
  // Inicia o agente quando a seção aparece
  const sec = document.getElementById('demonstracoes');
  if (sec && openA) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { openA(); o.disconnect(); } }, { rootMargin: '200px' }).observe(sec);
}
