import { WA, WA_MSG } from './data.js';
import { track } from './analytics.js';
import { initHero } from './hero.js';
import { initDemos } from './demos.js';
import { initIntro } from './intro.js';

const root = document.documentElement;
root.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer:fine)').matches;

/* WhatsApp: links com mensagem pré-preenchida por contexto */
const waUrl = k => `https://wa.me/${WA.number}?text=${encodeURIComponent(WA_MSG[k] || WA_MSG.geral)}`;
function setWa(a, k) {
  a.dataset.wa = k;
  a.href = waUrl(k);
  a.target = '_blank';
  a.rel = 'noopener';
}
document.querySelectorAll('[data-wa]').forEach(a => {
  setWa(a, a.dataset.wa);
  a.addEventListener('click', () => track('whatsapp_click', { context: a.dataset.wa, place: a.closest('section,header,footer')?.id || a.className }));
});
const num = document.getElementById('wa-num');
if (num) { num.textContent = WA.display; if (num.tagName === 'A') setWa(num, 'geral'); }

/* Título do hero: cada linha sobe em sequência */
document.querySelectorAll('.hero-t .ln').forEach((ln, i) => {
  const s = document.createElement('span');
  s.style.setProperty('--i', i);
  s.append(...ln.childNodes);
  ln.append(s);
});

/* Navegação */
const nav = document.getElementById('nav');
const menu = document.getElementById('menu');
const burger = document.getElementById('burger');
const fab = document.querySelector('.fab');
const toTop = document.querySelector('.totop');
const hero = document.getElementById('inicio');
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  nav.classList.toggle('solid', y > 24);
  nav.classList.toggle('hide', y > 600 && y > lastY && !nav.classList.contains('open'));
  lastY = y;
  if (fab) fab.classList.toggle('show', y > (hero?.offsetHeight || 600) * 0.8);
  if (toTop) toTop.classList.toggle('show', y > innerHeight * 1.2);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const setMenu = open => {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  document.body.style.overflow = open ? 'hidden' : '';
};
burger?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
matchMedia('(min-width: 921px)').addEventListener('change', e => e.matches && setMenu(false));

/* Link ativo no menu */
const links = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
secs.forEach(s => navIO.observe(s));

/* Indicador 01/04 das frentes */
const prog = document.getElementById('p-prog');
const fronts = [...document.querySelectorAll('.pillar[id]')];
if (prog && fronts.length) {
  const dots = [...prog.querySelectorAll('i')];
  const setF = i => { prog.querySelector('b').textContent = String(i + 1).padStart(2, '0'); dots.forEach((d, j) => d.classList.toggle('on', j === i)); };
  setF(0);
  const frontIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setF(fronts.indexOf(e.target)); }), { rootMargin: '-45% 0px -45% 0px' });
  fronts.forEach(f => frontIO.observe(f));
  const first = fronts[0], last = fronts[fronts.length - 1];
  const showProg = () => {
    const a = first.getBoundingClientRect().top, b = last.getBoundingClientRect().bottom;
    prog.classList.toggle('show', a < innerHeight * 0.5 && b > innerHeight * 0.5);
  };
  addEventListener('scroll', showProg, { passive: true });
  showProg();
}

const modeBtn = document.getElementById('mode');
function applyMode(m) {
  root.dataset.mode = m;
  try { localStorage.setItem('st-mode', m); } catch {}
  modeBtn?.setAttribute('aria-label', m === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', m === 'dark' ? '#08090D' : '#F5F7FA');
}
applyMode(root.dataset.mode || 'dark');
modeBtn?.addEventListener('click', e => {
  const next = root.dataset.mode === 'dark' ? 'light' : 'dark';
  track('theme_toggle', { mode: next });
  if (!document.startViewTransition || reduce) return applyMode(next);
  const x = e.clientX || innerWidth - 40, y = e.clientY || 40;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => applyMode(next)).ready.then(() => {
    root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' });
  });
});

/* Revelação ao rolar */
const rvIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
document.querySelectorAll('[data-rv], .vis-ai').forEach(n => rvIO.observe(n));

/* Frase da visão: acende palavra por palavra */
const stmt = document.getElementById('statement');
let words = [];
if (stmt) {
  const parts = stmt.textContent.trim().split(/\s+/);
  const firstEnd = parts.findIndex(w => w.endsWith('.'));
  const hiFrom = firstEnd >= 0 && firstEnd < parts.length - 1 ? firstEnd + 1 : parts.length - 3; // segunda frase em destaque
  stmt.setAttribute('aria-label', stmt.textContent.trim());
  stmt.replaceChildren(...parts.flatMap((w, i) => {
    const s = document.createElement('span');
    s.className = 'w' + (i >= hiFrom ? ' y' : ''); s.textContent = w; s.setAttribute('aria-hidden', 'true');
    return [s, document.createTextNode(' ')];
  }));
  words = [...stmt.querySelectorAll('.w')];
  if (reduce) words.forEach(w => w.classList.add('lit'));
}

/* Etapas: linha de progresso */
const steps = document.getElementById('steps');
const stepItems = steps ? [...steps.children] : [];

let ticking = false;
function progress() {
  ticking = false;
  const vh = innerHeight;
  if (words.length && !reduce) {
    const r = stmt.getBoundingClientRect();
    const p = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0), 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
  }
  if (steps) {
    const r = steps.getBoundingClientRect();
    const p = reduce ? 1 : Math.min(Math.max((vh * 0.8 - r.top) / (vh * 0.5), 0), 1);
    steps.style.setProperty('--p', p.toFixed(3));
    stepItems.forEach((li, i) => li.classList.toggle('on', p >= (i + 0.35) / stepItems.length));
  }
}
const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(progress); } };
addEventListener('scroll', req, { passive: true });
addEventListener('resize', req, { passive: true });
progress();

/* Conversão: tipo de solução muda a mensagem */
const picks = [...document.querySelectorAll('#picks [data-k]')];
const convMsg = document.getElementById('conv-msg');
const convCta = document.getElementById('conv-cta');
function pick(k) {
  picks.forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  if (convMsg) convMsg.textContent = WA_MSG[k] || WA_MSG.geral;
  if (convCta) setWa(convCta, k);
}
picks.forEach((b, i) => {
  b.addEventListener('click', () => { pick(b.dataset.k); track('contact_pick', { solution: b.dataset.k }); });
  b.addEventListener('keydown', e => {
    let j = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % picks.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + picks.length) % picks.length;
    if (j != null) { e.preventDefault(); picks[j].focus(); picks[j].click(); }
  });
});
pick(picks.find(b => b.getAttribute('aria-checked') === 'true')?.dataset.k || 'geral');

/* Botão magnético */
if (fine && !reduce) {
  document.querySelectorAll('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + 'px');
      b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });
}

/* FAQ: registra perguntas abertas */
document.querySelectorAll('.qa details').forEach(d => d.addEventListener('toggle', () => d.open && track('faq_open', { q: d.querySelector('summary')?.textContent.trim() })));

initIntro();
initHero();
initDemos();

// Voltar ao topo
document.querySelector('.totop')?.addEventListener('click', e => {
  e.preventDefault();
  scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  track('back_to_top');
});
