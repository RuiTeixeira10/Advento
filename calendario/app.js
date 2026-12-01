/* ==========================================================================
   Calendário do Advento — lógica
   (não precisas de mexer aqui; o que se personaliza está em conteudo.js)
   ========================================================================== */
(() => {
  'use strict';

  const C = window.CONFIG;
  const DIAS = window.DIAS || [];
  const $ = (s, r = document) => r.querySelector(s);
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const K = reduz ? 0.15 : 1;                       // fator de duração das animações

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ---------------------------------------------------------------- Tempo */
  let diaTeste = C.diaTeste || 1;

  // Que dia de dezembro é "hoje" (na hora de Lisboa)? 0 = ainda não começou; 999 = já passou.
  function diaAtual() {
    if (C.modoTeste) return diaTeste;
    let y, m, d;
    try {
      const p = new Intl.DateTimeFormat('en-GB', {
        timeZone: C.fusoHorario || 'Europe/Lisbon', year: 'numeric', month: 'numeric', day: 'numeric'
      }).formatToParts(new Date());
      const g = t => parseInt(p.find(x => x.type === t).value, 10);
      y = g('year'); m = g('month'); d = g('day');
    } catch (e) {
      const n = new Date(); y = n.getFullYear(); m = n.getMonth() + 1; d = n.getDate();
    }
    if (y > C.ano) return 999;
    if (y < C.ano || m < 12) return 0;
    return d;
  }

  /* ------------------------------------------------------------ Memória local */
  const CHAVE = `advento-${C.ano}-abertos`;
  let abertos = new Set();
  try { abertos = new Set(JSON.parse(localStorage.getItem(CHAVE) || '[]')); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify([...abertos])); } catch (e) {} };

  /* ----------------------------------------------------------- Aleatório fixo */
  // Gerador com semente: o "aleatório" é sempre igual para ela (o layout não muda de visita para visita).
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------ Desenho do presente */
  const CORES = [
    { a: '#b3202a', b: '#c92f3a' },   // vermelho
    { a: '#1d6b46', b: '#27855a' },   // pinheiro
    { a: '#24478f', b: '#3260b8' },   // azul
    { a: '#7b1f45', b: '#982b5c' },   // bordô
    { a: '#efe4cc', b: '#fbf3e0' },   // marfim
    { a: '#1b6b75', b: '#248895' }    // petróleo
  ];

  function presenteSVG(texto, cor) {
    return `
<svg viewBox="0 0 120 130" aria-hidden="true" focusable="false">
  <ellipse class="sombra" cx="60" cy="123" rx="44" ry="6"/>
  <ellipse class="brilho" cx="60" cy="42" rx="48" ry="40" fill="url(#brilhoGrad)"/>
  <path class="estrela" d="M60 18 L62.47 24.6 L69.51 24.91 L63.99 29.3 L65.88 36.09 L60 32.2 L54.12 36.09 L56.01 29.3 L50.49 24.91 L57.53 24.6 Z" fill="#ffe27a" stroke="#d9a627" stroke-width="1"/>
  <rect class="corpo" x="16" y="54" width="88" height="66" rx="5" fill="${cor.a}"/>
  <rect x="16" y="54" width="88" height="66" rx="5" fill="url(#sombreado)"/>
  <path class="interior" d="M17 54 H103 Q60 71 17 54 Z" fill="url(#interiorGrad)"/>
  <g class="fita-corpo">
    <rect x="53" y="54" width="14" height="66" fill="url(#ouro)"/>
    <rect x="58" y="54" width="3" height="66" fill="#fff3b0" opacity=".55"/>
  </g>
  <g class="selo"><circle cx="60" cy="92" r="17"/><text x="60" y="99">${texto}</text></g>
  <g class="tampa">
    <rect x="9" y="38" width="102" height="21" rx="5" fill="${cor.b}"/>
    <rect x="9" y="38" width="102" height="21" rx="5" fill="url(#sombreado)"/>
    <rect x="53" y="38" width="14" height="21" fill="url(#ouro)"/>
  </g>
  <g class="laco">
    <path class="cauda cauda-e" d="M57 40 L40 66 L50 62 L54 69 L63 42 Z" fill="url(#ouro)"/>
    <path class="cauda cauda-d" d="M63 40 L80 66 L70 62 L66 69 L57 42 Z" fill="url(#ouro)"/>
    <g class="volta volta-e">
      <path d="M60 37 C48 12 18 14 24 32 C28 44 50 42 60 37 Z" fill="url(#ouro)"/>
      <path d="M57 36 C48 22 32 22 33 31" fill="none" stroke="#fff3b0" stroke-opacity=".7" stroke-width="1.4"/>
    </g>
    <g class="volta volta-d">
      <path d="M60 37 C72 12 102 14 96 32 C92 44 70 42 60 37 Z" fill="url(#ouro)"/>
      <path d="M63 36 C72 22 88 22 87 31" fill="none" stroke="#fff3b0" stroke-opacity=".7" stroke-width="1.4"/>
    </g>
    <ellipse class="no" cx="60" cy="37" rx="7.5" ry="6.5" fill="url(#ouro)"/>
  </g>
</svg>`;
  }

  /* ------------------------------------------------------------ Aviso (toast) */
  let avisoT;
  function aviso(msg) {
    const a = $('#aviso');
    a.textContent = msg;
    a.classList.add('visivel');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => a.classList.remove('visivel'), 2600);
  }

  /* ------------------------------------------------------------ Efeitos */
  function faiscas(gift) {
    for (let i = 0; i < 14; i++) {
      const f = el('i', 'faisca');
      const ang = Math.random() * Math.PI * 2, dist = 45 + Math.random() * 70;
      f.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      f.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 20) + 'px');
      f.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
      gift.append(f);
      setTimeout(() => f.remove(), 1400);
    }
  }

  function confete() {
    if (reduz) return;
    const box = $('#confete');
    const cores = ['#e8c36a', '#b3202a', '#1d6b46', '#fdf6e3', '#4aa3ff', '#ffd23f'];
    for (let i = 0; i < 36; i++) {
      const c = el('i');
      c.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      c.style.setProperty('--c', cores[i % cores.length]);
      c.style.setProperty('--t', (2.2 + Math.random() * 1.6).toFixed(2) + 's');
      c.style.setProperty('--d', (Math.random() * 0.5).toFixed(2) + 's');
      c.style.setProperty('--dx', Math.round(Math.random() * 120 - 60) + 'px');
      c.style.setProperty('--rot', Math.round(360 + Math.random() * 540) + 'deg');
      box.append(c);
      setTimeout(() => c.remove(), 4500);
    }
  }

  // Corações que sobem quando se toca nas fotos
  function coracoes(x, y) {
    if (reduz) return;
    const sim = ['❤️', '💖', '✨', '💛'];
    for (let i = 0; i < 5; i++) {
      const c = el('span', 'coracao', sim[Math.floor(Math.random() * sim.length)]);
      c.style.left = (x + (Math.random() * 60 - 30)) + 'px';
      c.style.top = (y - 10) + 'px';
      c.style.setProperty('--dx', Math.round(Math.random() * 70 - 35) + 'px');
      c.style.animationDelay = (i * 0.07).toFixed(2) + 's';
      document.body.append(c);
      setTimeout(() => c.remove(), 1700);
    }
  }

  /* ------------------------------------------------------------ Pop-up */
  const modal = $('#modal'), corpo = $('#modal-corpo'), fitaDia = $('#modal-dia');
  let focoAnterior = null, fecharT;

  function abrirModal(no, rotulo, foco) {
    clearTimeout(fecharT);
    corpo.replaceChildren(no);
    fitaDia.textContent = rotulo;
    focoAnterior = foco || document.activeElement;
    modal.hidden = false;
    document.documentElement.classList.add('trancado');
    void modal.offsetWidth;                          // força o browser a registar o estado inicial
    modal.classList.add('aberto');
    corpo.scrollTop = 0;
    $('.fechar', modal).focus({ preventScroll: true });
  }

  function fecharModal() {
    if (modal.hidden) return;
    modal.classList.remove('aberto');
    document.documentElement.classList.remove('trancado');
    fecharT = setTimeout(() => { modal.hidden = true; corpo.replaceChildren(); }, 330);
    if (focoAnterior && focoAnterior.focus) focoAnterior.focus({ preventScroll: true });
  }

  modal.addEventListener('click', e => { if (!e.target.closest('.cartao') || e.target.closest('.fechar')) fecharModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') fecharModal(); });

  /* ------------------------------------------------------------ Media (cifrada ou normal) */
  // Quando o site está protegido por palavra-passe, as fotos/vídeos estão cifrados (ficheiros .bin).
  // Aqui são decifrados no telemóvel dela e mostrados a partir da memória.
  const MIMES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
                  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', m4v: 'video/mp4',
                  mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav' };
  const cacheMedia = new Map();
  function carregarMedia(src) {
    const M = window.MEDIA;
    if (!M || !M.key || !M.map || !M.map[src]) return Promise.resolve(src);
    if (cacheMedia.has(src)) return cacheMedia.get(src);
    const tipo = MIMES[(src.split('.').pop() || '').toLowerCase()] || 'application/octet-stream';
    const p = fetch(M.map[src])
      .then(r => { if (!r.ok) throw new Error('em falta'); return r.arrayBuffer(); })
      .then(buf => crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, M.key, new Uint8Array(buf, 12)))
      .then(plano => URL.createObjectURL(new Blob([plano], { type: tipo })));
    cacheMedia.set(src, p);
    p.catch(() => cacheMedia.delete(src));
    return p;
  }

  /* ------------------------------------------------------------ Conteúdo de cada dia */
  function ficheiroEmFalta(caminho) {
    return el('p', 'falta', `Falta adicionar este ficheiro: ${caminho}`);
  }

  function spotifyURL(v) {
    // Aceita links como https://open.spotify.com/intl-pt/track/ID?si=...  (música, álbum, playlist, podcast…)
    const m = String(v).match(/(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/);
    if (m) return `https://open.spotify.com/embed/${m[1]}/${m[2]}`;
    return 'https://open.spotify.com/embed/' + String(v).replace(/^\/+/, '');
  }

  function construirDia(d) {
    const frag = document.createDocumentFragment();
    if (d.etiqueta) frag.append(el('span', 'chip', d.etiqueta));
    frag.append(el('h2', '', d.titulo || `Dia ${d.dia}`));

    const fotos = [].concat(d.foto || []);
    const efeito = d.efeito === 'polaroids' && fotos.length > 0;     // animação de fotos a "cair" no cartão
    const pilha = efeito ? el('div', 'pilha') : null;
    fotos.forEach((src, i) => {
      const fig = el('figure', 'polaroid' + (efeito ? ' queda' : ''));
      if (efeito) {
        fig.style.setProperty('--i', i);
        fig.style.setProperty('--r', ((i % 2 ? 1 : -1) * (2 + (i * 1.3) % 3)).toFixed(1) + 'deg');   // inclinação final
        fig.style.setProperty('--r0', ((i % 2 ? 1 : -1) * 26) + 'deg');                              // inclinação ao entrar
        fig.append(el('i', 'fita'));
      }
      const img = new Image();
      img.alt = d.legenda || d.titulo || 'Fotografia';
      img.decoding = 'async';
      // Se escreveres o nome sem extensão (ex.: "media/primeira"), tenta .jpg, .jpeg, .png, .webp…
      const candidatos = /\.[A-Za-z0-9]{2,5}$/.test(src) ? [src] : ['.jpg', '.jpeg', '.png', '.webp', '.jfif', '.avif', '.gif', '.JPG', '.JPEG', '.PNG', '.WEBP', '.JFIF', '.AVIF', '.GIF'].map(e => src + e);
      let k = 0;
      const tentar = () => carregarMedia(candidatos[k]).then(u => { img.src = u; }).catch(proximo);
      const proximo = () => {
        if (++k < candidatos.length) tentar();
        else { fig.classList.add('entra'); fig.replaceChildren(ficheiroEmFalta(candidatos.length > 1 ? src + '  (tentei .jpg, .jpeg, .png, .webp, .jfif, .avif, .gif — confirma o nome e a extensão reais, e que está na pasta calendario/media)' : src)); }
      };
      img.onerror = proximo;
      img.onload = () => fig.classList.add('entra');
      tentar();
      fig.append(img);
      if (d.legenda && i === fotos.length - 1) fig.append(el('figcaption', '', d.legenda));
      (pilha || frag).append(fig);
    });
    if (pilha) {
      pilha.addEventListener('pointerdown', e => coracoes(e.clientX, e.clientY));
      frag.append(pilha);
    }

    if (d.video) {
      const v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'metadata';
      v.setAttribute('playsinline', '');
      v.onerror = () => v.replaceWith(ficheiroEmFalta(d.video));
      carregarMedia(d.video).then(u => { v.src = u; }).catch(() => v.replaceWith(ficheiroEmFalta(d.video)));
      frag.append(v);
    }
    if (d.youtube) {
      const f = el('iframe', 'yt');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(d.youtube) + '?rel=0';
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true; f.loading = 'lazy'; f.title = d.titulo || 'Vídeo';
      frag.append(f);
    }
    if (d.spotify) {
      const f = el('iframe', 'sp');
      f.src = spotifyURL(d.spotify);
      f.allow = 'encrypted-media'; f.loading = 'lazy'; f.title = d.titulo || 'Música';
      frag.append(f);
    }
    if (d.audio) {
      const a = document.createElement('audio');
      a.controls = true; a.preload = 'metadata';
      a.onerror = () => a.replaceWith(ficheiroEmFalta(d.audio));
      carregarMedia(d.audio).then(u => { a.src = u; }).catch(() => a.replaceWith(ficheiroEmFalta(d.audio)));
      frag.append(a);
    }

    if (d.texto) {
      const soTexto = !fotos.length && !d.video && !d.youtube && !d.spotify && !d.audio;
      frag.append(el('p', 'texto' + (soTexto && d.texto.length < 150 ? ' citacao' : ''), d.texto));
    }
    if (d.assinatura) frag.append(el('p', 'assinatura', d.assinatura));

    // Caça ao tesouro: letra deste dia
    const T = C.cacaAoTesouro;
    if (T && T.ativo) {
      const i = (T.dias || []).indexOf(d.dia);
      if (i >= 0 && T.palavra[i]) {
        const caixa = el('div', 'achado');
        caixa.append(el('span', '', `🗝️ Encontraste uma letra do tesouro (${i + 1} de ${T.dias.length})`));
        caixa.append(el('strong', '', T.palavra[i].toUpperCase()));
        if (tesouroCompleto()) caixa.append(el('p', 'texto', T.mensagemFinal || 'Descobriste a palavra toda!'));
        frag.append(caixa);
      }
    }
    return frag;
  }

  function abrirDia(dia, gift) {
    const d = DIAS.find(x => x.dia === dia) || { dia, titulo: 'Surpresa!', texto: 'Este presente ainda está por preencher.' };
    abrirModal(construirDia(d), `Dia ${dia}`, gift);
  }

  /* ------------------------------------------------------------ Caça ao tesouro */
  function tesouroCompleto() {
    const T = C.cacaAoTesouro;
    if (!T || !T.ativo) return false;
    const n = Math.min(T.palavra.length, T.dias.length);
    return n > 0 && T.dias.slice(0, n).every(d => abertos.has(d));
  }

  function desenharTesouro() {
    const T = C.cacaAoTesouro, sec = $('#tesouro');
    if (!T || !T.ativo || !T.palavra || !T.dias || !T.dias.length) { sec.hidden = true; return; }
    sec.hidden = false;
    sec.replaceChildren();
    sec.append(el('span', 'tesouro-titulo', '🗝️ Caça ao tesouro'));
    const linha = el('div', 'tesouro-letras');
    const n = Math.min(T.palavra.length, T.dias.length);
    for (let i = 0; i < n; i++) {
      const ok = abertos.has(T.dias[i]);
      linha.append(el('span', 'letra' + (ok ? ' certa' : ''), ok ? T.palavra[i].toUpperCase() : '?'));
    }
    sec.append(linha);
    const completo = tesouroCompleto();
    sec.classList.toggle('completo', completo);
    if (completo) {
      sec.append(el('span', 'tesouro-dica', 'Toca aqui para ver a mensagem'));
      sec.setAttribute('role', 'button'); sec.tabIndex = 0;
    } else {
      sec.append(el('span', 'tesouro-dica', T.dica || 'Há letras escondidas em alguns presentes…'));
      sec.removeAttribute('role'); sec.removeAttribute('tabindex');
    }
  }

  function mostrarMensagemTesouro() {
    if (!tesouroCompleto()) return;
    const T = C.cacaAoTesouro, no = document.createDocumentFragment();
    no.append(el('span', 'chip', 'Caça ao tesouro'));
    no.append(el('h2', '', 'Palavra descoberta!'));
    const caixa = el('div', 'achado');
    caixa.append(el('strong', '', T.palavra.toUpperCase()));
    caixa.append(el('p', 'texto', T.mensagemFinal || ''));
    no.append(caixa);
    abrirModal(no, '🗝️ Tesouro', $('#tesouro'));
  }

  /* ------------------------------------------------------------ Estados dos presentes */
  const nomeData = dia => `${dia} de dezembro`;

  function atualizarEstados() {
    const hoje = diaAtual();
    document.querySelectorAll('.gift').forEach(b => {
      const dia = +b.dataset.dia, aberto = abertos.has(dia);
      b.classList.toggle('bloqueado', dia > hoje && !aberto);
      b.classList.toggle('hoje', dia === hoje && !aberto);
      b.setAttribute('aria-label',
        aberto ? `Presente do dia ${dia}, já aberto` :
        dia > hoje ? `Presente do dia ${dia}, abre a ${nomeData(dia)}` :
        `Presente do dia ${dia}, pronto a abrir`);
    });
    const total = C.totalDias;
    const prog = $('#progresso');
    prog.textContent = hoje >= 1 && hoje <= total
      ? `Hoje é dia ${hoje} · ${abertos.size} de ${total} presentes abertos`
      : `${abertos.size} de ${total} presentes abertos`;
    desenharTesouro();
    const tt = $('.teste span');
    if (tt) tt.textContent = `🧪 Teste · dia ${diaTeste}`;
  }

  /* ------------------------------------------------------------ Clique num presente */
  const aAbrir = new Set();

  function aoClicar(dia, gift) {
    const hoje = diaAtual();
    if (dia > hoje && !abertos.has(dia)) {
      gift.classList.remove('tremer'); void gift.offsetWidth; gift.classList.add('tremer');
      aviso(`Ainda não! Este presente abre a ${nomeData(dia)} 🎄`);
      return;
    }
    if (abertos.has(dia)) {
      if (aAbrir.has(dia)) return;
      abrirDia(dia, gift);
      return;
    }
    if (aAbrir.has(dia)) return;
    aAbrir.add(dia);

    gift.classList.add('abrindo');
    setTimeout(() => {
      gift.classList.remove('abrindo');
      gift.classList.add('open');
      abertos.add(dia);
      guardar();
    }, 380 * K);
    setTimeout(() => faiscas(gift), 1150 * K + 380 * K);
    setTimeout(() => {
      aAbrir.delete(dia);
      atualizarEstados();
      abrirDia(dia, gift);
      confete();
    }, 2300 * K + 380 * K);
  }

  /* ------------------------------------------------------------ Montar o calendário */
  function montar() {
    $('#calendario').hidden = false;
    $('#dedicatoria').textContent = C.dedicatoria || '';
    $('#titulo').textContent = C.titulo;
    $('#subtitulo').textContent = C.subtitulo || '';
    $('#rodape').textContent = C.rodape || '';

    const rnd = mulberry32(C.ano * 7 + 13);
    let ordem = Array.from({ length: C.totalDias }, (_, i) => i + 1);
    if (C.ordemAleatoria) {
      for (let i = ordem.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
      }
    }

    const lista = $('#presentes');
    let corAnt = -1;
    ordem.forEach(dia => {
      let ci; do { ci = Math.floor(rnd() * CORES.length); } while (ci === corAnt);
      corAnt = ci;
      const li = el('li', 'slot');
      li.style.setProperty('--s', (0.78 + rnd() * 0.46).toFixed(2));       // tamanho: 0.78 a 1.24
      li.style.setProperty('--r', (rnd() * 10 - 5).toFixed(1) + 'deg');    // inclinação
      li.style.setProperty('--y', Math.round(rnd() * 28) + 'px');          // altura
      const b = el('button', 'gift');
      b.type = 'button';
      b.dataset.dia = dia;
      b.innerHTML = presenteSVG(dia, CORES[ci]);
      b.append(el('span', 'cadeado', '🔒'));
      if (abertos.has(dia)) b.classList.add('open');
      b.addEventListener('click', () => aoClicar(dia, b));
      li.append(b);
      lista.append(li);
    });

    const t = $('#tesouro');
    t.addEventListener('click', mostrarMensagemTesouro);
    t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mostrarMensagemTesouro(); } });

    if (C.modoTeste) montarTeste();
    atualizarEstados();
    setInterval(atualizarEstados, 30000);            // se passar a meia-noite com o site aberto
  }

  function montarTeste() {
    const barra = el('div', 'teste');
    const menos = el('button', '', '◀'), mais = el('button', '', '▶'), rep = el('button', '', 'repor');
    const txt = el('span', '', '');
    menos.onclick = () => { diaTeste = Math.max(0, diaTeste - 1); atualizarEstados(); };
    mais.onclick = () => { diaTeste = Math.min(C.totalDias, diaTeste + 1); atualizarEstados(); };
    rep.onclick = () => { try { localStorage.removeItem(CHAVE); } catch (e) {} location.reload(); };
    barra.append(menos, txt, mais, rep);
    document.body.append(barra);
  }

  /* ------------------------------------------------------------ Arranque */
  document.title = '🎄 ' + C.titulo;
  montar();
})();
