// Núcleo de inteligência do hero: rede neural em 3D (Canvas 2D).
// Nós ligados por sinapses, sinais índigo percorrendo as ligações e acendendo os nós,
// núcleo central (o nó de saída do logo) e ligações com os cartões flutuantes.
export function initHero() {
  const hero = document.getElementById('inicio');
  const cv = document.getElementById('core');
  if (!hero || !cv) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = [...hero.querySelectorAll('[data-anchor]')];
  const heroIn = hero.querySelector('.hero-in');

  // Rede: nó 0 é o núcleo, no centro. Demais nós dentro de uma esfera.
  const N = 78;
  const nodes = [{ x: 0, y: 0, z: 0, g: 0, core: true }];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  while (nodes.length < N) {
    const x = rnd() * 2 - 1, y = rnd() * 2 - 1, z = rnd() * 2 - 1, d = Math.hypot(x, y, z);
    if (d > 1 || d < 0.38) continue;
    nodes.push({ x, y: y * 0.92, z, g: 0, s: rnd() });
  }
  const adj = nodes.map(() => new Set());
  const edges = [];
  const link = (i, j) => { if (i === j || adj[i].has(j)) return; adj[i].add(j); adj[j].add(i); edges.push([i, j]); };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  for (let i = 1; i < N; i++) {
    nodes.map((n, j) => [j, dist(nodes[i], n)]).filter(([j]) => j !== i && j !== 0).sort((p, q) => p[1] - q[1]).slice(0, 3).forEach(([j]) => link(i, j));
  }
  nodes.map((n, j) => [j, dist(n, nodes[0])]).filter(([j]) => j).sort((p, q) => p[1] - q[1]).slice(0, 9).forEach(([j]) => link(0, j));
  const nb = adj.map(s => [...s]);
  nodes.forEach(n => { n.dc = Math.hypot(n.x, n.y, n.z); });

  // Sinais viajando pelas ligações
  const signals = [];
  const spawn = from => {
    const list = nb[from]; if (!list.length) return;
    // tende a ir em direção ao núcleo
    const sorted = [...list].sort((p, q) => dist(nodes[p], nodes[0]) - dist(nodes[q], nodes[0]));
    const to = rnd() < 0.55 ? sorted[0] : list[Math.floor(rnd() * list.length)];
    signals.push({ a: from, b: to, t: 0, sp: 0.0009 + rnd() * 0.0008 });
  };
  const outer = () => 1 + Math.floor(rnd() * (N - 1));
  for (let i = 0; i < 7; i++) spawn(outer());
  let corePulse = 0;
  // disparos do núcleo até os balões (eles surgem como notificações)
  const shots = []; let introShots = false, nextPing = 0;
  const showAll = () => cards.forEach(c => c.classList.add('on'));
  const ping = el => { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); setTimeout(() => el.classList.remove('ping'), 1000); };
  // montagem da rede: 0 (vazia) a 1 (completa)
  let grow = reduce ? 1 : 0, growing = false;
  const ease = x => 1 - Math.pow(1 - x, 3);
  const kOf = d => Math.max(0, Math.min(1, (grow * 1.45 - (d - 0.3)) / 0.35));

  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 100, anchors = [];
  let mx = 0, my = 0, tx = 0, ty = 0, t = 0, running = false, visible = true, raf = 0;

  const colors = () => {
    const light = document.documentElement.dataset.mode === 'light';
    return light
      ? { node: '14,15,42', edge: '70,70,224', line: 'rgba(70,70,224,.28)', sig: '#4646E0', core: '#5B5BFF', glow: 'rgba(91,91,255,.18)' }
      : { node: '245,247,250', edge: '140,140,255', line: 'rgba(140,140,255,.22)', sig: '#8C8CFF', core: '#5B5BFF', glow: 'rgba(91,91,255,.28)' };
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
      cx = W * 0.74; cy = H * 0.52; R = Math.min(W * 0.2, H * 0.24);
    } else {
      const top = heroIn ? heroIn.offsetTop + heroIn.offsetHeight : H * 0.5;
      const stage = Math.max(H - top, 200);
      cx = W * 0.5; cy = top + stage * 0.52; R = W <= 620 ? Math.min(W * 0.4, stage * 0.42) : Math.min(W * 0.28, stage * 0.3);
    }
    anchors = cards.filter(c => c.offsetParent !== null && getComputedStyle(c).display !== 'none').map(c => {
      const r = c.getBoundingClientRect();
      return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, el: c };
    });
    C = colors();
  }

  function frame(dt) {
    t += dt;
    if (growing && grow < 1) grow = Math.min(1, grow + dt / 1500);
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    ctx.clearRect(0, 0, W, H);
    const ox = cx + mx * 14, oy = cy + my * 10;

    // conexões com os cartões
    const linkA = Math.max(0, Math.min(1, (grow - 0.55) / 0.45));
    if (linkA > 0) anchors.forEach((a, i) => {
      ctx.globalAlpha = linkA;
      const mx2 = (ox + a.x) / 2 + (i % 2 ? 40 : -40), my2 = (oy + a.y) / 2 - 30;
      ctx.strokeStyle = C.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(mx2, my2, a.x, a.y); ctx.stroke();
      const p = ((t * 0.00028 + i * 0.27) % 1), q = 1 - p;
      const px = q * q * ox + 2 * q * p * mx2 + p * p * a.x, py = q * q * oy + 2 * q * p * my2 + p * p * a.y;
      ctx.fillStyle = C.sig; ctx.globalAlpha = Math.sin(p * Math.PI) * linkA;
      ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    });

    // disparos: primeiro um para cada balão, depois um de vez em quando
    if (!introShots && grow > 0.5 && anchors.length) {
      introShots = true;
      anchors.forEach((a, i) => shots.push({ i, p: -i * 0.45, first: true }));
      nextPing = t + 4200;
    }
    if (introShots && t > nextPing && anchors.length) {
      shots.push({ i: Math.floor(Math.random() * anchors.length), p: 0 });
      nextPing = t + 3200 + Math.random() * 1800;
    }
    for (let k = shots.length - 1; k >= 0; k--) {
      const sh = shots[k], a = anchors[sh.i];
      sh.p += dt / 520;
      if (!a) { shots.splice(k, 1); continue; }
      if (sh.p >= 1) {
        shots.splice(k, 1);
        if (sh.first) { a.el.classList.add('on'); }
        ping(a.el); corePulse = Math.max(corePulse, 0.6);
        continue;
      }
      if (sh.p <= 0) continue;
      const mx2 = (ox + a.x) / 2 + (sh.i % 2 ? 40 : -40), my2 = (oy + a.y) / 2 - 30;
      const pos = u => { const q = 1 - u; return [q * q * ox + 2 * q * u * mx2 + u * u * a.x, q * q * oy + 2 * q * u * my2 + u * u * a.y]; };
      const e = 1 - Math.pow(1 - sh.p, 2), [hx, hy] = pos(e), [tx0, ty0] = pos(Math.max(0, e - 0.22));
      const gr = ctx.createLinearGradient(tx0, ty0, hx, hy);
      gr.addColorStop(0, 'rgba(140,140,255,0)'); gr.addColorStop(1, C.sig);
      ctx.strokeStyle = gr; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx0, ty0);
      for (let u = Math.max(0, e - 0.22); u <= e; u += 0.02) { const [x, y] = pos(u); ctx.lineTo(x, y); }
      ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.shadowColor = C.core; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(hx, hy, 3.4, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    }

    // halo
    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, R * 1.5);
    g.addColorStop(0, C.glow); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = ease(grow); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, R * 1.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;

    // projeção 3D
    const ry = t * 0.00012 + mx * 0.5, rx = 0.3 + my * 0.3;
    const cyr = Math.cos(ry), syr = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx);
    const P = nodes.map(n => {
      let x = n.x * cyr - n.z * syr, z = n.x * syr + n.z * cyr, y = n.y;
      const y2 = y * cxr - z * sxr; z = y * sxr + z * cxr; y = y2;
      const f = 2.8 / (2.8 + z);
      return { x: ox + x * R * 1.18 * f, y: oy + y * R * 1.18 * f, z, d: (1 - z) / 2 };
    });

    // sinapses
    ctx.lineWidth = 1;
    for (const [i, j] of edges) {
      const a = P[i], b = P[j], d = (a.d + b.d) / 2;
      const lit = Math.max(nodes[i].g, nodes[j].g), k = Math.min(kOf(nodes[i].dc), kOf(nodes[j].dc));
      if (k <= 0) continue;
      ctx.strokeStyle = `rgba(${C.edge},${(0.07 + d * 0.28 + lit * 0.35) * k})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    // sinais
    if (grow >= 1) for (let k = signals.length - 1; k >= 0; k--) {
      const s = signals[k];
      s.t += s.sp * dt;
      if (s.t >= 1) {
        signals.splice(k, 1);
        if (s.b === 0) { corePulse = 1; spawn(outer()); }
        else { nodes[s.b].g = 1; spawn(s.b); }
        if (signals.length < 7) spawn(outer());
        continue;
      }
      const a = P[s.a], b = P[s.b], t0 = Math.max(0, s.t - 0.18);
      const x = a.x + (b.x - a.x) * s.t, y = a.y + (b.y - a.y) * s.t;
      ctx.strokeStyle = C.sig; ctx.lineWidth = 2; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.moveTo(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0); ctx.lineTo(x, y); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = C.sig;
      ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill();
    }

    // nós (de trás para frente)
    const order = P.map((p, i) => i).filter(i => i).sort((p, q) => P[p].z - P[q].z);
    for (const i of order) {
      const p = P[i], n = nodes[i];
      n.g = Math.max(0, n.g - dt * 0.0012);
      const kk = kOf(n.dc); if (kk <= 0) continue;
      const r = (1.7 + p.d * 2.4) * (1 + n.g * 0.6) * ease(kk);
      if (n.g > 0.02) {
        ctx.fillStyle = C.sig; ctx.globalAlpha = n.g * 0.3;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 3.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = n.g > 0.15 ? C.sig : `rgba(${C.node},${0.3 + p.d * 0.7})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    }

    // núcleo (nó de saída do logo)
    corePulse = Math.max(0, corePulse - dt * 0.0015);
    const pr = R * 0.15 * (1 + Math.sin(t * 0.002) * 0.04 + corePulse * 0.12) * ease(Math.min(1, grow * 3));
    ctx.fillStyle = C.core; ctx.beginPath(); ctx.arc(ox, oy, pr, 0, 7); ctx.fill();
    ctx.strokeStyle = C.core; ctx.lineWidth = 1;
    ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(ox, oy, pr * 1.7, 0, 7); ctx.stroke();
    const w = (t * 0.0005) % 1;
    ctx.globalAlpha = 0.45 * (1 - w); ctx.beginPath(); ctx.arc(ox, oy, pr * (1.2 + w * 3), 0, 7); ctx.stroke();
    if (corePulse > 0) { ctx.globalAlpha = corePulse * 0.6; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox, oy, pr * (1 + (1 - corePulse) * 2.5), 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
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
  setTimeout(() => { measure(); if (!running) frame(0); }, 1600);
  const begin = () => { growing = true; if (reduce) { grow = 1; showAll(); } start(); if (!running) { grow = 1; showAll(); frame(0); } setTimeout(showAll, 4000); };
  if (document.documentElement.classList.contains('intro-run')) {
    document.addEventListener('intro:done', begin, { once: true });
    setTimeout(begin, 4200);
  } else begin();
  start();
}
