/* Decoração de fundo: luzes de Natal e neve (partilhada pelo contador, pelo login e pelo calendário). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Luzes */
  function luzes() {
    const ul = $('.luzes');
    if (!ul) return;
    ul.replaceChildren();
    const cores = ['#ff3b3b', '#ffd23f', '#3fd16f', '#4aa3ff'];
    const n = Math.ceil(innerWidth / 26);
    for (let i = 0; i < n; i++) {
      const li = document.createElement('li');
      li.style.setProperty('--c', cores[i % cores.length]);
      li.style.setProperty('--d', ((i * 0.37) % 2.4).toFixed(2) + 's');
      ul.append(li);
    }
  }
  luzes();
  let rl; addEventListener('resize', () => { clearTimeout(rl); rl = setTimeout(luzes, 250); });

  /* Neve */
  const cv = $('#neve');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let w = 0, h = 0, flocos = [];
  const novo = aleatorio => {
    const z = Math.random();
    return { x: Math.random() * w, y: aleatorio ? Math.random() * h : -10, r: 0.8 + z * 2.8,
             v: 0.25 + z * 1.1, d: Math.random() * 6.28, a: 0.4 + z * 0.5 };
  };
  function medir() {
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(140, Math.max(45, w * h / 14000)));
    while (flocos.length < n) flocos.push(novo(true));
    flocos.length = n;
  }
  function desenhar() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flocos) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${f.a})`;
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fill();
    }
  }
  function passo() {
    for (const f of flocos) {
      f.d += 0.012;
      f.x += Math.sin(f.d) * 0.35;
      f.y += f.v;
      if (f.y > h + 6) Object.assign(f, novo(false));
      if (f.x > w + 6) f.x = -6; else if (f.x < -6) f.x = w + 6;
    }
    desenhar();
    requestAnimationFrame(passo);
  }
  medir();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { medir(); if (reduz) desenhar(); }, 150); });
  if (reduz) desenhar(); else requestAnimationFrame(passo);
})();
