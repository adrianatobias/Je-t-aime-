/* NEÓN//MEMORIA — todo se guarda en este navegador (localStorage). */
const PASS_HASH = '67cf69e03359efbc181a076a917108281e913eb81f7de01f3579f09551355316'; // SHA-256 de la clave
const D = window.NEON_DATA || {};
if (D.hero) document.documentElement.style.setProperty('--hero', `url("${D.hero}")`); // fondo
const BASE = D.photos || []; // fotos y textos: vienen de datos.js
const LETTER0 = D.letter || { title: 'Transmisión para ti', body: 'Escribe aquí tu carta.', sign: '' };
const TERM = ['> NM-OS v4.7.1 // núcleo cargado', '> montando /memorias ............ OK', '> enlace neural ................. ESTABLE', '> cifrado de archivo ............ AES-512', '> se requiere clave de acceso_'];

const $ = (s) => document.querySelector(s);
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const pad = (n) => String(n).padStart(2, '0');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Retícula que sigue al cursor */
addEventListener('pointermove', (e) => { $('#reticle').style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });

/* ---------- Contraseña ---------- */
let tries = 0;
const meter = $('#meter');
for (let i = 0; i < 14; i++) meter.appendChild(document.createElement('i'));
$('#pass').addEventListener('input', (e) => {
  [...meter.children].forEach((s, i) => { s.className = i < e.target.value.length ? (i < 6 ? 'on' : 'hot') : ''; });
});
$('#eye').onclick = () => { const p = $('#pass'); p.type = p.type === 'password' ? 'text' : 'password'; };
let n = 0;
const typer = setInterval(() => { $('#term').textContent = TERM.slice(0, ++n).join('\n'); if (n >= TERM.length) clearInterval(typer); }, reduce ? 0 : 350);

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
$('#gate-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = $('#gate-error');
  if (!crypto.subtle) { err.textContent = '> error: abre el sitio con Chrome o con Live Server.'; return; }
  if ((await sha($('#pass').value)) === PASS_HASH) {
    err.textContent = ''; sessionStorage.setItem('neon-ok', '1');
    $('#granted').hidden = false;
    setTimeout(() => { $('#granted').hidden = true; openSite(); }, reduce ? 0 : 1300);
  } else {
    tries++; err.textContent = '> clave incorrecta. acceso denegado.';
    $('#tries').textContent = `NODO 07 · ${tries} INTENTO${tries > 1 ? 'S' : ''} FALLIDO${tries > 1 ? 'S' : ''}`;
    const g = $('.gate-panel'); g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
    $('#pass').select();
  }
});
$('#logout').onclick = () => { sessionStorage.removeItem('neon-ok'); $('#pass').value = ''; meter.childNodes.forEach((s) => (s.className = '')); $('#site').hidden = true; $('#gate').hidden = false; scrollTo(0, 0); };

/* ---------- Sitio ---------- */
let started = false;
function openSite() {
  $('#gate').hidden = true; $('#site').hidden = false;
  if (started) return; started = true;
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const d = new Date();
  $('#session').textContent = `sesión abierta · ${pad(d.getDate())} ${MES[d.getMonth()]} ${d.getFullYear()}`;
  const tick = () => { $('#clock').textContent = new Date().toTimeString().slice(0, 8); };
  tick(); setInterval(tick, 1000);
  initGallery(); initLetter(); initRadio();
}

/* ---------- Galería ---------- */
let cur = 0, lbi = 0;
const all = () => BASE;
const capOf = (it) => it.cap || '';
function initGallery() {
  $('#stage').onclick = () => openLb(cur);
  $('#lb-x').onclick = closeLb;
  $('#lb').addEventListener('click', (e) => { if (e.target === $('#lb')) closeLb(); });
  $('#lb-prev').onclick = () => openLb((lbi + all().length - 1) % all().length);
  $('#lb-next').onclick = () => openLb((lbi + 1) % all().length);
  addEventListener('keydown', (e) => {
    if ($('#lb').hidden) return;
    if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft') $('#lb-prev').click(); else if (e.key === 'ArrowRight') $('#lb-next').click();
  });
  renderGallery();
}
function renderGallery() {
  const items = all(), it = items[cur];
  $('#counter').textContent = `REG.${pad(cur + 1)} / ${pad(items.length)}`;
  $('#stage-img').src = it.src; $('#stage-img').alt = '';
  const box = $('#thumbs'); box.innerHTML = '';
  items.forEach((x, i) => {
    const b = document.createElement('button'); b.className = 'th' + (i === cur ? ' on' : ''); b.setAttribute('aria-label', 'Imagen ' + (i + 1));
    const im = document.createElement('img'); im.src = x.src; im.alt = ''; b.appendChild(im);
    b.onclick = () => { cur = i; renderGallery(); }; box.appendChild(b);
  });
}
function openLb(i) {
  lbi = i; cur = i; const it = all()[i];
  $('#lb-img').src = it.src; $('#lb-img').alt = '';
  $('#lb-n').textContent = `REG.${pad(i + 1)} / ${pad(all().length)}`;
  $('#lb-cap').textContent = capOf(it); $('#lb').hidden = false; renderGallery();
}
function closeLb() { $('#lb').hidden = true; renderGallery(); }

/* ---------- Carta cifrada ---------- */
const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789$%&#@<>=/';
const scr = (t) => t.replace(/[^\s]/g, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
const letter = LETTER0; let decoded = false, parts = [];
function initLetter() {
  $('#decipher').onclick = decipher;
  $('#recipher').onclick = () => { decoded = false; paintLetter(); };
  paintLetter();
}
function paintLetter() {
  const box = $('#lt-text'); box.innerHTML = ''; parts = [];
  const add = (tag, txt, cls) => { const el = document.createElement(tag); if (cls) el.className = cls; box.appendChild(el); parts.push({ el, txt }); el.textContent = decoded ? txt : scr(txt); };
  if (letter.title) add('h3', letter.title);
  letter.body.split(/\n\s*\n/).forEach((p) => add('p', p));
  if (letter.sign) add('p', letter.sign, 'sign');
  $('.lt-body').classList.toggle('locked', !decoded);
  $('#cta').hidden = decoded; $('#recipher').hidden = !decoded;
  $('#bytes').textContent = `mensaje cifrado · ${new Blob([letter.title + letter.body + letter.sign]).size} bytes`;
}
function decipher() {
  decoded = true; $('#cta').hidden = true; $('.lt-body').classList.remove('locked'); $('#recipher').hidden = false;
  const total = parts.reduce((a, p) => a + p.txt.length, 0), t0 = performance.now(), D = reduce ? 1 : 2000;
  (function frame(now) {
    const k = Math.min(1, (now - t0) / D); let left = Math.floor(k * total);
    for (const p of parts) { const r = Math.max(0, Math.min(p.txt.length, left)); left -= p.txt.length; p.el.textContent = p.txt.slice(0, r) + scr(p.txt.slice(r)); }
    if (k < 1) requestAnimationFrame(frame);
  })(t0);
}

/* ---------- Frecuencia / Spotify ---------- */
function initRadio() {
  const eq = $('#eq');
  for (let i = 0; i < 32; i++) {
    const b = document.createElement('i'), hi = 0.35 + Math.random() * 0.65;
    b.style.cssText = `--lo:${(Math.random() * 0.2 + 0.04).toFixed(2)};--hi:${hi.toFixed(2)};--s:${(0.5 + Math.random() * 0.9).toFixed(2)}s`; eq.appendChild(b);
  }
  $('#viz').onclick = () => { const off = eq.classList.toggle('off'); $('#viz').textContent = off ? 'REANUDAR VISUALIZADOR' : 'PAUSAR VISUALIZADOR'; };
  $('#tune').oninput = (e) => { $('#freq').textContent = Number(e.target.value).toFixed(1); };
  $('#sp-form').onsubmit = (e) => { e.preventDefault(); tune($('#sp').value, true); };
  const saved = LS.get('neon-spotify', '') || D.spotify || ''; if (saved) { $('#sp').value = saved; tune(saved, false); }
}
function tune(url, save) {
  const msg = $('#sp-msg'), box = $('#signal');
  if (!url.trim()) { LS.set('neon-spotify', ''); box.querySelector('iframe')?.remove(); box.querySelector('.empty').hidden = false; msg.textContent = 'Señal desconectada.'; return; }
  const m = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|episode|show|artist)\/([A-Za-z0-9]+)/);
  if (!m) { msg.textContent = 'Ese enlace no es de Spotify. Cópialo desde Compartir → Copiar enlace.'; return; }
  box.querySelector('iframe')?.remove(); box.querySelector('.empty').hidden = true;
  const f = document.createElement('iframe');
  f.src = `https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0`; f.title = 'Reproductor de Spotify'; f.loading = 'lazy';
  f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'; box.appendChild(f);
  msg.textContent = 'Señal estable. Dale play. (Deja el campo vacío y pulsa SINTONIZAR para desconectar.)';
  if (save) LS.set('neon-spotify', url.trim());
}

if (sessionStorage.getItem('neon-ok') === '1') openSite();
