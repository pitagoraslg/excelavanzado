/* ¡Ganas si me atrapas! · partes compartidas (estudiante y pantalla)
   Juego creado por: Jarlin Figueroa M.A. */
'use strict';
const ATRAPA = (() => {
  /* ---------- términos ---------- */
  // 40 términos de la Misión Práctica de S.O. (Módulo 1)
  const DRIVE = ['Carpeta', 'Explorador', 'Documentos', 'Este equipo', 'Disco local', 'Propiedades', 'Capacidad', 'Disponible',
    'Gigabyte', 'Almacenamiento', 'Administrador', 'Procesos', 'CPU', 'Memoria', 'RAM', 'Procesador', 'Red', 'Rendimiento',
    'Finalizar tarea', 'Configuración', 'Sistema', 'Información', 'Inicio', 'cmd', 'ver', 'dir', 'mkdir', 'cd', 'Comando',
    'Ruta', 'Captura', 'Recortes', 'Atajo', 'Pegar', 'Renombrar', 'Google Docs', 'Compartir', 'Vínculo', 'Lector', 'Restringido'];
  const INFO = ['Teclado', 'Mouse', 'Monitor', 'Impresora', 'Bocina', 'HDMI', 'Antivirus', 'Disquete', 'USB', 'Laptop',
    'Bluetooth', 'Router', 'Webcam', 'Escáner', 'Batería', 'Cargador', 'Tableta', 'Píxel', 'OneDrive', 'Dropbox', 'iCloud',
    'Word', 'Excel', 'PowerPoint', 'WhatsApp', 'TikTok', 'Instagram', 'Micrófono', 'Audífonos', 'Joystick', 'Emoji', 'Virus',
    'Linux', 'macOS', 'Android', 'ping', 'exit', 'Calculadora', 'Paint', 'Spotify'];
  const COTI = ['Arroz', 'Habichuelas', 'Guagua', 'Mango', 'Plátano', 'Pelota', 'Zapato', 'Cuaderno', 'Lápiz', 'Bicicleta', 'Colmado', 'Playa',
    'Sancocho', 'Merengue', 'Béisbol', 'Paraguas', 'Cocina', 'Ventana', 'Perro', 'Gato', 'Helado', 'Camisa', 'Reloj', 'Silla', 'Mesa', 'Escoba',
    'Nevera', 'Abanico', 'Motoconcho', 'Café', 'Cine', 'Tambora', 'Lluvia', 'Libreta', 'Aguacate'];
  const N = 25, META = 30, CUENTA = 4000, PASO = 1000;
  const DURS = [60, 120, 180, 300, 600].map(s => s * 1000), DUR0 = 120000, DMIN = 15000, DMAX = 30 * 60000;
  const COLS = ['#1E6FE0', '#1FA463', '#E5484D', '#7B5CE0', '#F08C00', '#0FA3B1', '#D6336C', '#5C7CFA', '#2F9E44', '#AE3EC9', '#E8590C', '#1098AD', '#C2255C', '#3B5BDB'];

  /* ---------- tablero determinista: misma ronda y mismo segundo = mismas palabras para todos ---------- */
  const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const cache = new Map();
  function tablero(ronda, tick) {
    const k = ronda + '#' + tick; if (cache.has(k)) return cache.get(k);
    const R = rng(hash(k)), ri = n => Math.floor(R() * n);
    const pick = (arr, n, usados) => { const out = []; let g = 0; while (out.length < n && g++ < 500) { const w = arr[ri(arr.length)]; if (!usados.has(w)) { usados.add(w); out.push(w); } } return out; };
    const usados = new Set(), nd = 3 + ri(3); // de 3 a 5 términos de la misión por segundo
    const ninfo = 9 + ri(4);
    const cel = [...pick(DRIVE, nd, usados).map(w => ({ w, d: 1 })), ...pick(INFO, ninfo, usados).map(w => ({ w, d: 0 })), ...pick(COTI, N - nd - ninfo, usados).map(w => ({ w, d: 0 }))];
    for (let i = cel.length - 1; i > 0; i--) { const j = ri(i + 1); [cel[i], cel[j]] = [cel[j], cel[i]]; }
    let prev = -1; cel.forEach(c => { let x; do { x = ri(COLS.length); } while (x === prev); prev = x; c.c = COLS[x]; });
    if (cache.size > 400) cache.clear(); cache.set(k, cel); return cel;
  }

  /* ---------- ranking: más palabras; empate = quien llegó primero a ese puntaje ---------- */
  function ranking(J) {
    return Object.entries(J || {}).filter(([, j]) => j && j.n).map(([id, j]) => ({ id, n: j.n, c: j.c || 0, p: j.p || 0, t: j.t || 0, ok: j.ok || 0, mal: j.mal || 0 }))
      .sort((a, b) => b.p - a.p || (a.p ? a.t - b.t : 0) || a.c - b.c);
  }
  // guiones suaves: la palabra larga se corta solo si no cabe
  const HY = { 'Administrador': 'Adminis­trador', 'Configuración': 'Configu­ración', 'Rendimiento': 'Rendi­miento', 'Información': 'Infor­mación', 'Propiedades': 'Propie­dades', 'Restringido': 'Restrin­gido', 'Explorador': 'Explo­rador', 'Documentos': 'Docu­mentos', 'Calculadora': 'Calcu­ladora', 'Almacenamiento': 'Almace­namiento', 'Comentarista': 'Comen­tarista', 'Sincronizar': 'Sincro­nizar', 'Destacados': 'Desta­cados', 'Procesador': 'Proce­sador', 'PowerPoint': 'Power­Point', 'Habichuelas': 'Habi­chuelas', 'Motoconcho': 'Moto­concho', 'Audífonos': 'Audí­fonos', 'Antivirus': 'Anti­virus' };
  const ver = w => HY[w] || w;
  const color = id => COLS[hash(id || '') % COLS.length];
  const reloj = ms => { ms = Math.max(0, ms || 0); const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const marca = ms => { const s = Math.max(0, ms || 0) / 1000; return s < 60 ? `${s.toFixed(1).replace('.', ',')} s` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')} min`; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- sonido (Web Audio, sin archivos) ---------- */
  let AC = null, OUTN = null;
  const A = { muted: false, music: true, onState: null };
  const ac = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume().catch(() => {}); return AC; };
  const OUT = a => { if (!OUTN) { const m = a.createGain(), c = a.createDynamicsCompressor(); m.gain.value = 2.4; c.threshold.value = -10; c.ratio.value = 4; m.connect(c).connect(a.destination); OUTN = m; } return OUTN; };
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  const unlock = () => { const a = ac(); if (!a) return; if (!a.__u) { try { const b = a.createBuffer(1, 1, 22050), s = a.createBufferSource(); s.buffer = b; s.connect(a.destination); s.start(0); a.__u = 1; } catch (e) {} }
    if (a.state !== 'running') a.resume().catch(() => {}); setTimeout(() => A.onState && A.onState(), 150); };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(t => document.addEventListener(t, unlock, true));
  const corriendo = () => !!(AC && AC.state === 'running');
  const toneAt = (f, t, d, type = 'sine', v = .15, f2, music) => { const a = AC; if (!a || A.muted || (music && !A.music)) return;
    const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(OUT(a)); o.start(t); o.stop(t + d + .05); };
  const noiseAt = (t, d, f0, f1, v = .2, q = 1.2, type = 'bandpass', music) => { const a = AC; if (!a || A.muted || (music && !A.music)) return;
    const n = Math.max(1, Math.floor(a.sampleRate * d)), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t); if (f1 !== f0) fl.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.value = v; s.connect(fl).connect(g).connect(OUT(a)); s.start(t); };
  const tone = (f, d, type, v, t0 = 0, f2) => { const a = ac(); if (a) toneAt(f, a.currentTime + t0, d, type, v, f2); };
  const noise = (d, f0, f1, v, q, t0 = 0, type) => { const a = ac(); if (a) noiseAt(a.currentTime + t0, d, f0, f1, v, q, type); };
  let lastTap = 0;
  const S = {
    // atrapar: "pling" que sube con los puntos + brillo
    atrapa: k => { const b = 660 + Math.min(k % 12, 11) * 40; tone(b, .08, 'square', .06); tone(b * 1.5, .14, 'triangle', .1, .05); tone(b * 2, .2, 'sine', .05, .1); noise(.12, 3000, 7000, .07, 1, 0, 'highpass'); },
    // error: "boing" que cae
    mal: () => { tone(320, .3, 'triangle', .14, 0, 90); tone(160, .22, 'square', .05, .05, 110); noise(.12, 600, 200, .12, 1.5); },
    // cada segundo: burbuja suave con tono distinto
    flip: () => { const f = [880, 988, 1047, 1175, 1319][Math.floor(Math.random() * 5)]; tone(f, .07, 'sine', .035, 0, f * 1.25); },
    tap: () => { const n = performance.now(); if (n - lastTap < 60) return; lastTap = n; tone(880, .05, 'triangle', .07); tone(1320, .05, 'sine', .04, .03); },
    racha: n => { const base = [523, 659, 784, 1047]; base.slice(0, Math.min(4, 1 + Math.floor(n / 3))).forEach((f, i) => tone(f * (n >= 10 ? 1.5 : 1), .14, 'triangle', .1, i * .06)); noise(.3, 2000, 8000, .08, 1, .1, 'highpass'); },
    rachaRota: () => { tone(392, .12, 'triangle', .07); tone(330, .18, 'triangle', .06, .1); },
    alerta: () => { [988, 0, 988].forEach((f, i) => f && tone(f, .12, 'square', .06, i * .16)); },
    record: () => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .22, 'triangle', .12, i * .1)); noise(1, 3000, 9000, .1, 1, .6, 'highpass'); tone(1568, .9, 'sine', .06, .7); },
    hover: () => { const n = performance.now(); if (n - lastTap < 90) return; lastTap = n; tone(1800, .03, 'sine', .03); },
    ding: () => { tone(1175, .2, 'sine', .1); tone(1568, .3, 'sine', .06, .08); },
    join: () => { tone(660, .08, 'triangle', .08); tone(990, .12, 'triangle', .08, .08); },
    count: () => { tone(660, .18, 'square', .09); },
    go: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, 'square', .09, i * .07)); tone(1047, .6, 'triangle', .1, .3); noise(.6, 400, 4000, .2, 1.2, 0); },
    tick: () => { tone(1500, .04, 'square', .06); },
    meta: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .25, 'square', .08, i * .08)); noise(.8, 3000, 9000, .12, 1, .4, 'highpass'); tone(2093, .8, 'sine', .07, .5); },
    hito: () => { [784, 988, 1175].forEach((f, i) => tone(f, .16, 'triangle', .1, i * .07)); },
    end: () => { [880, 698, 587, 440].forEach((f, i) => tone(f, .35, 'square', .08, i * .16)); tone(220, 1.2, 'triangle', .14, .6); noise(1.2, 300, 120, .25, .8, .6); },
    fan: () => { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, .26, 'triangle', .14, i * .11)); [262, 392, 523].forEach(f => tone(f, 1.4, 'sine', .06, .8)); noise(1.2, 3000, 9000, .1, 1, .8, 'highpass'); }
  };

  /* ---------- música de fondo suave (tranquila, en bucle) ---------- */
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  // Do – La menor – Fa – Sol, con campanitas suaves
  const CH = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]];
  const MEL = [[76,0,0,0,79,0,0,0,77,0,76,0,74,0,0,0],[72,0,0,0,76,0,0,0,74,0,72,0,71,0,0,0],
               [69,0,0,0,72,0,0,0,77,0,76,0,74,0,0,0],[71,0,0,0,74,0,0,0,79,0,77,0,74,0,0,0]];
  const MUS = { timer: null, next: 0, step: 0, fast: false };
  function sched() {
    const a = AC; if (!a) return; const spb = 60 / (MUS.fast ? 112 : 96) / 4;
    while (MUS.next < a.currentTime + .2) {
      const s = MUS.step, t = MUS.next, bar = Math.floor(s / 16) % 4, i = s % 16, ch = CH[bar];
      if (i === 0) { toneAt(mf(ch[0] - 12), t, spb * 15, 'sine', .11, null, true); ch.slice(1).forEach(n => toneAt(mf(n), t, spb * 15, 'triangle', .018, null, true)); }
      if (i === 8) toneAt(mf(ch[0] - 12), t, spb * 7, 'sine', .07, null, true);
      if (i % 2 === 0) toneAt(mf(ch[[1, 2, 3, 2, 1, 2, 3, 2][(i / 2) % 8]] + 12), t, spb * 2.2, 'sine', .028, null, true);
      if (i % 4 === 2) noiseAt(t, .04, 6000, 6000, .025, 1, 'highpass', true);
      const m = MEL[bar][i]; if (m && s >= 64) toneAt(mf(m + 12), t, spb * 5, 'sine', .03, null, true);
      MUS.next += spb; MUS.step = (MUS.step + 1) % 128;
    }
  }
  const musica = {
    start() { const a = ac(); if (!a || MUS.timer) return; MUS.next = a.currentTime + .1; MUS.step = 0; MUS.timer = setInterval(sched, 30); },
    stop() { clearInterval(MUS.timer); MUS.timer = null; },
    rapida(v) { MUS.fast = !!v; },
    get on() { return !!MUS.timer; }
  };

  /* ---------- confeti ---------- */
  let fx, fc, parts = [], anim = false;
  function confeti(n = 160) {
    if (!fx) { fx = document.createElement('canvas'); fx.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:90'; document.body.appendChild(fx); fc = fx.getContext('2d');
      const fit = () => { fx.width = innerWidth; fx.height = innerHeight; }; fit(); addEventListener('resize', fit); }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < n; i++) parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 300, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 3, l: 260,
      c: ['#1E6FE0', '#4FB3F6', '#1FA463', '#F5B700', '#E5484D', '#7B5CE0'][i % 6], s: 7 + Math.random() * 7, r: Math.random() * 6 });
    if (!anim) { anim = true; requestAnimationFrame(loop); }
  }
  function loop() { fc.clearRect(0, 0, fx.width, fx.height); parts = parts.filter(p => p.l > 0 && p.y < fx.height + 30);
    parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .03; p.l--; p.r += .15; fc.save(); fc.translate(p.x, p.y); fc.rotate(p.r); fc.fillStyle = p.c; fc.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fc.restore(); });
    if (parts.length) requestAnimationFrame(loop); else { anim = false; fc.clearRect(0, 0, fx.width, fx.height); } }

  /* ---------- Firebase (mismo proyecto de los otros juegos) ---------- */
  function firebaseListo() {
    const cfg = { apiKey: "AIzaSyCLrT88lr0by0elfhI6bwdbgFN3u3ORCDI", authDomain: "excel-avanzado-icadep.firebaseapp.com", databaseURL: "https://excel-avanzado-icadep-default-rtdb.firebaseio.com",
      projectId: "excel-avanzado-icadep", storageBucket: "excel-avanzado-icadep.firebasestorage.app", messagingSenderId: "391674719896", appId: "1:391674719896:web:738cc75c1d9720dd7caaed" };
    const APP = ["https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js", "https://cdnjs.cloudflare.com/ajax/libs/firebase/10.13.2/firebase-app-compat.min.js"];
    const DB = ["https://www.gstatic.com/firebasejs/10.13.2/firebase-database-compat.js", "https://cdnjs.cloudflare.com/ajax/libs/firebase/10.13.2/firebase-database-compat.min.js"];
    const load = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    const fb = urls => { let i = 0; const n = () => i >= urls.length ? Promise.reject() : load(urls[i++]).catch(n); return n(); };
    return fb(APP).then(() => fb(DB)).then(() => { firebase.initializeApp(cfg); return firebase.database(); });
  }

  return { ver, DRIVE, INFO, COTI, N, META, CUENTA, PASO, DURS, DUR0, DMIN, DMAX, tablero, ranking, color, reloj, marca, esc, A, S, musica, confeti, firebaseListo, corriendo, unlock, ac };
})();
