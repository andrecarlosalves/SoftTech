// Abertura animada: símbolo da SoftTech se monta e revela o site.
// Só na primeira visita da sessão; toque ou tecla pula; respeita "reduzir movimento" (decidido no <head>).
export function initIntro() {
  const root = document.documentElement;
  const el = document.getElementById('intro');
  if (!el) return;
  if (!root.classList.contains('intro-run')) { el.remove(); return; }
  try { sessionStorage.setItem('st-intro', '1'); } catch (e) {}
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    clearTimeout(tm);
    el.classList.add('out');
    root.classList.remove('intro-run');
    document.dispatchEvent(new Event('intro:done'));
    setTimeout(() => el.remove(), 800);
  };
  const tm = setTimeout(finish, 1500);
  el.addEventListener('pointerdown', finish);
  addEventListener('keydown', finish, { once: true });
}
