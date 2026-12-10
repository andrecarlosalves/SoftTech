// Abertura animada: partículas são puxadas para o símbolo da SoftTech, a rede se liga,
// o nó índigo acende e o site se abre a partir dele.
// Só na primeira visita da sessão; toque ou tecla pula; respeita "reduzir movimento" (decidido no <head>).
const LINES = [[144,190,256,136],[144,190,256,256],[144,190,256,376],[144,322,256,136],[144,322,256,256],[144,322,256,376],[256,136,372,256],[256,256,372,256],[256,376,372,256]];
const NODES = [[144,190],[144,322],[256,136],[256,256],[256,376],[372,256]];

export function initIntro() {
  const root = document.documentElement;
  const el = document.getElementById('intro');
  if (!el) return;
  if (!root.classList.contains('intro-run')) { el.remove(); return; }
  try { sessionStorage.setItem('st-intro', '1'); } catch (e) {}

  const cv = document.getElementById('intro-cv');
  const mark = el.querySelector('.intro-mark');
  const ctx = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const r = mark.getBoundingClientRect(), s = r.width / 512;
  const pt = (x, y) => [r.left + (x - 2) * s, r.top + y * s];
  const out = pt(372, 256);
  el.style.setProperty('--x', out[0] + 'px'); el.style.setProperty('--y', out[1] + 'px');

  // partículas que vêm das bordas e são puxadas para os nós
  const far = Math.hypot(W, H) * 0.62, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const P = Array.from({ length: Math.min(140, Math.round(W * H / 9000)) }, (_, i) => {
    const a = Math.random() * Math.PI * 2, d = far * (0.75 + Math.random() * 0.5);
    const tgt = NODES[i % 5];
    return { sx: cx + Math.cos(a) * d, sy: cy + Math.sin(a) * d, t: pt(tgt[0] + (Math.random() - .5) * 30, tgt[1] + (Math.random() - .5) * 30),
      d0: Math.random() * 260, dur: 520 + Math.random() * 320, w: 0.8 + Math.random() * 1.6, c: Math.random() < 0.35 ? '140,140,255' : '245,247,250' };
  });
  const L = LINES.map(l => [pt(l[0], l[1]), pt(l[2], l[3])]);
  const ease = x => x * x * x;

  let raf = 0, t0 = 0, done = false;
  function draw(now) {
    if (!t0) t0 = now;
    const t = now - t0;
    ctx.clearRect(0, 0, W, H);
    // brilho de fundo que cresce
    const g = ctx.createRadialGradient(out[0], out[1], 0, out[0], out[1], far);
    const glow = Math.min(1, t / 1300);
    g.addColorStop(0, `rgba(91,91,255,${0.22 * glow})`); g.addColorStop(1, 'rgba(91,91,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // partículas
    ctx.lineCap = 'round';
    for (const p of P) {
      const k = (t - p.d0) / p.dur;
      if (k <= 0 || k >= 1.05) continue;
      const a = ease(Math.min(k, 1)), b = ease(Math.max(0, Math.min(k, 1) - 0.12));
      const x = p.sx + (p.t[0] - p.sx) * a, y = p.sy + (p.t[1] - p.sy) * a;
      const xb = p.sx + (p.t[0] - p.sx) * b, yb = p.sy + (p.t[1] - p.sy) * b;
      ctx.strokeStyle = `rgba(${p.c},${0.25 + 0.6 * Math.min(k, 1)})`; ctx.lineWidth = p.w;
      ctx.beginPath(); ctx.moveTo(xb, yb); ctx.lineTo(x, y); ctx.stroke();
    }
    // sinais percorrendo as ligações até o nó índigo
    const sig = (i, from, len) => {
      const k = (t - from) / len; if (k <= 0 || k >= 1) return;
      const [a, b] = L[i], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
      ctx.fillStyle = '#A9A9FF'; ctx.shadowColor = '#5B5BFF'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(x, y, Math.max(2.5, 7 * s * 2), 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    };
    for (let i = 0; i < 6; i++) sig(i, 980 + i * 25, 200);
    for (let i = 6; i < 9; i++) sig(i, 1150, 170);
    if (t < 2200 && !done) raf = requestAnimationFrame(draw);
  }
  raf = requestAnimationFrame(draw);

  const finish = () => {
    if (done) return; done = true;
    clearTimeout(tm); cancelAnimationFrame(raf);
    el.classList.add('out');
    root.classList.remove('intro-run');
    document.dispatchEvent(new Event('intro:done'));
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('open')));
    setTimeout(() => el.remove(), 1100);
  };
  const tm = setTimeout(finish, 2150);
  el.addEventListener('pointerdown', finish);
  addEventListener('keydown', finish, { once: true });
}
