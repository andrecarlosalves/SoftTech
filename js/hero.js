// Núcleo de inteligência do hero: esfera de partículas em pseudo-3D (Canvas 2D),
// anel de órbita, conexões com os cartões flutuantes e pulsos de dados.
export function initHero() {
  const hero = document.getElementById('inicio');
  const cv = document.getElementById('core');
  if (!hero || !cv) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = [...hero.querySelectorAll('[data-anchor]')];
  const heroIn = hero.querySelector('.hero-in');

  const N = 420;
  const pts = [];
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = ga * i;
    pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, s: Math.random() });
  }
  // partículas soltas ao redor
  const dust = Array.from({ length: 70 }, () => ({
    a: Math.random() * Math.PI * 2, r: 1.25 + Math.random() * 0.9, y: (Math.random() - 0.5) * 1.4, sp: 0.1 + Math.random() * 0.25,
  }));

  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 100, anchors = [];
  let mx = 0, my = 0, tx = 0, ty = 0, t = 0, running = false, visible = true, raf = 0;

  const colors = () => {
    const light = document.documentElement.dataset.mode === 'light';
    return light
      ? { dot: [70, 70, 224], hi: [14, 22, 40], line: 'rgba(70,70,224,.28)', yel: '#4B4BF0', glow: 'rgba(91,91,255,.2)' }
      : { dot: [140, 140, 255], hi: [245, 247, 250], line: 'rgba(140,140,255,.22)', yel: '#6B6BFF', glow: 'rgba(91,91,255,.3)' };
  };
  let C = colors();

  function measure() {
    const b = hero.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = b.width; H = b.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const stacked = W <= 920 || matchMedia('(max-width:1200px) and (orientation:portrait)').matches;
    if (!stacked) {
      cx = W * 0.69; cy = H * 0.36; R = Math.min(W, H) * 0.19;
    } else {
      const top = heroIn ? heroIn.offsetTop : H * 0.45;
      cx = W * 0.5; cy = Math.max(top * 0.56, 150); R = Math.min(W * 0.3, top * 0.3);
    }
    anchors = cards.filter(c => c.offsetParent !== null && getComputedStyle(c).display !== 'none').map(c => {
      const r = c.getBoundingClientRect();
      return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 };
    });
    C = colors();
  }

  function frame(dt) {
    t += dt;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    ctx.clearRect(0, 0, W, H);
    const ox = cx + mx * 14, oy = cy + my * 10;

    // conexões com cartões
    anchors.forEach((a, i) => {
      const mx2 = (ox + a.x) / 2 + (i % 2 ? 40 : -40), my2 = (oy + a.y) / 2 - 30;
      ctx.strokeStyle = C.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(mx2, my2, a.x, a.y); ctx.stroke();
      // pulso
      const p = ((t * 0.00028 + i * 0.27) % 1);
      const q = 1 - p;
      const px = q * q * ox + 2 * q * p * mx2 + p * p * a.x;
      const py = q * q * oy + 2 * q * p * my2 + p * p * a.y;
      ctx.fillStyle = C.yel; ctx.globalAlpha = Math.sin(p * Math.PI);
      ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    });

    // halo
    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, R * 1.6);
    g.addColorStop(0, C.glow); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, R * 1.6, 0, 7); ctx.fill();

    // esfera
    const ry = t * 0.00018 + mx * 0.4, rx = 0.35 + my * 0.25;
    const cyr = Math.cos(ry), syr = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx);
    const proj = [];
    for (const p of pts) {
      let x = p.x * cyr - p.z * syr, z = p.x * syr + p.z * cyr, y = p.y;
      const y2 = y * cxr - z * sxr; z = y * sxr + z * cxr; y = y2;
      const breathe = 1 + Math.sin(t * 0.0012 + p.s * 6) * 0.025;
      const f = 2.6 / (2.6 + z);
      proj.push({ x: ox + x * R * f * breathe, y: oy + y * R * f * breathe, z, s: p.s });
    }
    proj.sort((a, b) => a.z - b.z);
    for (const p of proj) {
      const d = (1 - p.z) / 2; // 1 = frente
      const hot = p.s > 0.93;
      const c = hot ? C.hi : C.dot;
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${0.15 + d * 0.8})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, (hot ? 1.9 : 1.2) + d * 1.1, 0, 7); ctx.fill();
    }
    // ligações internas (frente)
    ctx.strokeStyle = C.line; ctx.lineWidth = 0.6; ctx.beginPath();
    for (let i = proj.length - 60; i < proj.length - 1; i += 3) {
      const a = proj[i], b = proj[i + 1];
      if (Math.hypot(a.x - b.x, a.y - b.y) < R * 0.5) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
    }
    ctx.stroke();

    // anéis de órbita
    ctx.save(); ctx.translate(ox, oy);
    for (let k = 0; k < 2; k++) {
      ctx.save(); ctx.rotate(k ? -0.5 : 0.35);
      ctx.strokeStyle = k ? C.line : 'rgba(120,120,255,.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, 0, R * (1.32 + k * 0.18), R * (0.36 + k * 0.06), 0, 0, 7); ctx.stroke();
      const a = t * (k ? -0.0005 : 0.0007);
      ctx.fillStyle = k ? `rgb(${C.hi})` : C.yel;
      ctx.beginPath(); ctx.arc(Math.cos(a) * R * (1.32 + k * 0.18), Math.sin(a) * R * (0.36 + k * 0.06), 3.2, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // núcleo
    const pr = R * 0.17 * (1 + Math.sin(t * 0.002) * 0.06);
    ctx.fillStyle = C.yel; ctx.beginPath(); ctx.arc(ox, oy, pr, 0, 7); ctx.fill();
    ctx.strokeStyle = C.yel; ctx.globalAlpha = 0.35; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(ox, oy, pr * 1.9, 0, 7); ctx.stroke();
    const w = (t * 0.0006) % 1;
    ctx.globalAlpha = 0.5 * (1 - w); ctx.beginPath(); ctx.arc(ox, oy, pr * (1.2 + w * 3), 0, 7); ctx.stroke();
    ctx.globalAlpha = 1;

    // poeira
    for (const d of dust) {
      const a = d.a + t * 0.0001 * d.sp;
      const z = Math.sin(a);
      ctx.fillStyle = `rgba(${C.dot[0]},${C.dot[1]},${C.dot[2]},${0.12 + (z + 1) * 0.15})`;
      ctx.beginPath(); ctx.arc(ox + Math.cos(a) * R * d.r * 1.3, oy + d.y * R + z * R * 0.2, 1.1, 0, 7); ctx.fill();
    }
  }

  let last = 0;
  function loop(now) {
    const dt = Math.min(now - (last || now), 50); last = now;
    frame(dt);
    raf = running ? requestAnimationFrame(loop) : 0;
  }
  function start() { if (reduce || running || !visible || document.hidden) return; running = true; last = 0; raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); raf = 0; }

  measure();
  t = 4000; frame(0);
  addEventListener('resize', () => { measure(); if (!running) frame(0); }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  new MutationObserver(() => { C = colors(); if (!running) frame(0); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
  if (matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  }
  // cartões entram com animação: reposiciona as âncoras depois
  setTimeout(measure, 1600);
  start();
}
