/* ==========================================================================
   Acesso: contador → login → (decifra o conteúdo) → calendário
   Este ficheiro é público; os segredos (mensagens, fotos) estão cifrados em cofre.json e m/*.bin
   ========================================================================== */
(() => {
  'use strict';

  // ✏️ ---------- PERSONALIZA AQUI (isto é público) ----------
  const DEDICATORIA = 'Para ti, com amor';
  const ANO = 2026;
  const DICA = "";                      // ex.: 'Dica: o nome do nosso primeiro filme' (deixa vazio para não mostrar)
  // Meia-noite de 1 de dezembro em Lisboa (no inverno Lisboa = UTC).
  const ALVO = Date.UTC(ANO, 11, 1, 0, 0, 0);
  // ---------------------------------------------------------

  const $ = (s, r = document) => r.querySelector(s);
  const mostrar = id => { ['espera', 'login'].forEach(x => { $('#' + x).hidden = x !== id; }); };
  const CHAVE_PW = `advento-${ANO}-acesso`;

  const MINI = `<svg viewBox="0 0 120 130" focusable="false">
      <ellipse class="sombra" cx="60" cy="123" rx="44" ry="6"/>
      <rect x="16" y="54" width="88" height="66" rx="5" fill="#b3202a"/>
      <rect x="16" y="54" width="88" height="66" rx="5" fill="url(#sombreado)"/>
      <rect x="53" y="54" width="14" height="66" fill="url(#ouro)"/>
      <rect x="58" y="54" width="3" height="66" fill="#fff3b0" opacity=".55"/>
      <g class="selo"><circle cx="60" cy="92" r="17"/><text x="60" y="99">♥</text></g>
      <rect x="9" y="38" width="102" height="21" rx="5" fill="#c92f3a"/>
      <rect x="9" y="38" width="102" height="21" rx="5" fill="url(#sombreado)"/>
      <rect x="53" y="38" width="14" height="21" fill="url(#ouro)"/>
      <g class="laco">
        <path d="M57 40 L40 66 L50 62 L54 69 L63 42 Z" fill="url(#ouro)"/>
        <path d="M63 40 L80 66 L70 62 L66 69 L57 42 Z" fill="url(#ouro)"/>
        <path d="M60 37 C48 12 18 14 24 32 C28 44 50 42 60 37 Z" fill="url(#ouro)"/>
        <path d="M60 37 C72 12 102 14 96 32 C92 44 70 42 60 37 Z" fill="url(#ouro)"/>
        <ellipse cx="60" cy="37" rx="7.5" ry="6.5" fill="url(#ouro)"/>
      </g></svg>`;
  document.querySelectorAll('[data-mini]').forEach(e => { e.innerHTML = MINI; });
  document.querySelectorAll('[data-dedic]').forEach(e => { e.textContent = DEDICATORIA; });
  if (DICA) $('#dica').textContent = DICA;

  /* ------------------------------------------------------------ Contador */
  function contador(aoChegar) {
    mostrar('espera');
    const nums = {}, rot = {};
    ['d', 'h', 'm', 's'].forEach(u => { nums[u] = $(`[data-u=${u}] b`); rot[u] = $(`[data-u=${u}] small`); });
    const p2 = n => String(n).padStart(2, '0');
    (function tick() {
      const falta = ALVO - Date.now();
      if (falta <= 0) { aoChegar(); return; }
      const s = Math.floor(falta / 1000), d = Math.floor(s / 86400);
      nums.d.textContent = p2(d);
      nums.h.textContent = p2(Math.floor(s % 86400 / 3600));
      nums.m.textContent = p2(Math.floor(s % 3600 / 60));
      nums.s.textContent = p2(s % 60);
      rot.d.textContent = d === 1 ? 'dia' : 'dias';
      setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    })();
  }

  /* ------------------------------------------------------------ Cifra */
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  // Aceita a data de várias formas: 27/06, 27-6, 27.06, 2706, 27/06/2022 … tudo dá o mesmo resultado (27/06 ou 27/06/2022).
  // Qualquer outra coisa: sem maiúsculas nem espaços a mais.
  const normalizar = s => {
    s = s.normalize('NFC').trim();
    const m = s.match(/^(\d{1,2})\s*[\/\-.\s]\s*(\d{1,2})(?:\s*[\/\-.\s]\s*(\d{2}|\d{4}))?$/) ||
              s.match(/^(\d{2})(\d{2})(\d{2}|\d{4})?$/);
    if (m) {
      const p = n => n.padStart(2, '0');
      const ano = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : '';
      return p(m[1]) + '/' + p(m[2]) + (ano ? '/' + ano : '');
    }
    return s.replace(/\s+/g, ' ').toLowerCase();
  };

  let cofreP = null;
  function cofre() {
    if (!cofreP) cofreP = fetch('cofre.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('sem cofre'); return r.json(); });
    cofreP.catch(() => { cofreP = null; });
    return cofreP;
  }

  // Devolve { key, pacote } ou lança 'errada' (palavra-passe errada) / 'rede' (não conseguiu carregar).
  async function decifrar(pw) {
    let c;
    try { c = await cofre(); } catch (e) { throw 'rede'; }
    try {
      const base = await crypto.subtle.importKey('raw', enc.encode(normalizar(pw)), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: b64(c.salt), iterations: c.iter, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(c.iv) }, key, b64(c.data));
      return { key, pacote: JSON.parse(dec.decode(plano)) };
    } catch (e) { throw 'errada'; }
  }

  function arrancarCalendario({ key, pacote }) {
    window.MEDIA = { key, map: pacote.media || {} };
    const s = document.createElement('script');
    s.textContent = pacote.conteudo;                 // define window.CONFIG e window.DIAS
    document.head.append(s);
    mostrar('');
    const a = document.createElement('script');
    a.src = 'app.js';
    document.body.append(a);
  }

  /* ------------------------------------------------------------ Login */
  function login() {
    mostrar('login');
    const form = $('#form-login'), campo = $('#pw'), erro = $('#erro'), btn = $('#entrar');
    setTimeout(() => campo.focus({ preventScroll: true }), 300);

    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const pw = campo.value;
      if (!pw.trim()) { erro.textContent = 'Escreve a data 🙂'; return; }
      btn.disabled = true; erro.textContent = '';
      btn.textContent = 'A abrir…';
      try {
        const r = await decifrar(pw);
        try { localStorage.setItem(CHAVE_PW, pw); } catch (e) {}
        arrancarCalendario(r);
      } catch (e) {
        btn.disabled = false; btn.textContent = 'Abrir o calendário';
        erro.textContent = e === 'rede' ? 'Não consegui carregar. Tenta outra vez daqui a pouco.' : 'Hmm, não é essa data 🙈 Tenta outra vez.';
        form.classList.remove('tremer'); void form.offsetWidth; form.classList.add('tremer');
        campo.select();
      }
    });
  }

  async function entrar() {
    if (!(window.crypto && crypto.subtle)) {
      mostrar('login');
      $('#erro').textContent = 'Este browser não suporta a abertura segura. Abre o link no Chrome ou no Safari.';
      return;
    }
    let guardada = '';
    try { guardada = localStorage.getItem(CHAVE_PW) || ''; } catch (e) {}
    if (guardada) {
      try { arrancarCalendario(await decifrar(guardada)); return; }
      catch (e) { if (e === 'errada') { try { localStorage.removeItem(CHAVE_PW); } catch (x) {} } }
    }
    login();
  }

  /* ------------------------------------------------------------ Arranque */
  document.title = '🎄 ' + (Date.now() < ALVO ? 'Quase lá…' : 'Calendário do Advento');
  if (Date.now() < ALVO) contador(entrar); else entrar();
})();
