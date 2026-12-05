/* Operación Núcleo · Las 10 Bóvedas del Hardware — código compartido (estudiante y profesor)
   Juego creado por: Jarlin Figueroa M.A. */
(function () {
  'use strict';
  const qs = new URLSearchParams(location.search);
  const ROOT = (qs.get('raiz') || 'bovedaHW').replace(/[^\w-]/g, '');
  const PALABRA = 'PROCESADOR';

  /* ---------- fotos reales (Wikimedia Commons) ---------- */
  const IMG = {
    cpu: 'img/cpu.jpg', ram: 'img/ram.jpg', placa: 'img/placa.jpg', gpu: 'img/gpu.jpg', ssd: 'img/ssd.jpg', hdd: 'img/hdd.jpg', nvme: 'img/nvme.jpg',
    psu: 'img/hw/psu.jpg', cooler: 'img/hw/cooler.jpg', teclado: 'img/hw/teclado.jpg', mouse: 'img/hw/mouse.jpg', monitor: 'img/hw/monitor.jpg',
    usb: 'img/hw/usb.jpg', webcam: 'img/hw/webcam.jpg', impresora: 'img/hw/impresora.jpg', hdmi: 'img/hw/hdmi.jpg', usbc: 'img/hw/usbc.jpg',
    usba: 'img/hw/usba.jpg', rj45: 'img/hw/rj45.jpg', jack: 'img/hw/jack.jpg', vga: 'img/hw/vga.jpg', bocinas: 'img/hw/bocinas.jpg',
    audifonos: 'img/hw/audifonos.jpg', microfono: 'img/hw/microfono.jpg', escaner: 'img/hw/escaner.jpg', gabinete: 'img/hw/gabinete.jpg'
  };
  const CR = {
    cpu: ['4300streetcar', 'CC BY 4.0', 'AMD_Ryzen_9_9950X.jpg'], ram: ['ElooKoN', 'CC BY-SA 4.0', 'RAM_Module_(SDRAM-DDR4).jpg'],
    placa: ['Kurt Kaiser', 'CC0', 'Computer_motherboard_11.jpg'], gpu: ['FreeMediaKid!', 'CC BY-SA 4.0', 'Nvidia_GeForce_RTX_5060_Ti_16GB,_PNY_Overclocked_Dual_Fan,_front.jpg'],
    ssd: ['D-Kuru', 'CC BY-SA 3.0 AT', 'Vertex_2_Solid_State_Drive_by_OCZ-top_oblique_PNr°0307.jpg'], hdd: ['Evan-Amos', 'CC BY-SA 3.0', 'Laptop-hard-drive-exposed.jpg'],
    nvme: ['D-Kuru', 'CC BY-SA 4.0', 'Samsung_980_PRO_PCIe_4.0_NVMe_SSD_1TB-top_PNr°0915.jpg'],
    psu: ['Victor Korniyenko', 'CC BY-SA 3.0', 'Power Supply ATX-450PNF.jpg'], cooler: ['osman gucel', 'CC BY 2.0', 'Cooler Master Hyper 212 EVO - CPU Cooler with 120mm PWM Fan (RR-212E-20PK-R2).jpg'],
    teclado: ['MichaelMaggs', 'CC BY-SA 3.0', 'QWERTY keyboard.jpg'], mouse: ['Evan-Amos', 'Dominio público', 'Microsoft-wireless-mouse.jpg'],
    monitor: ['Lucasbosch', 'CC BY-SA 4.0', 'EIZO Foris FG2421 VGA computer monitor displaying test pattern.png'], usb: ['Evan-Amos', 'Dominio público', 'SanDisk-Cruzer-USB-4GB-ThumbDrive.jpg'],
    webcam: ['Zsinytwiki', 'CC0', 'Webcam (Logitech c922).jpg'], impresora: ['Joydeep', 'CC BY-SA 3.0', 'HP LaserJet 1020 printer.jpg'],
    hdmi: ['Evan-Amos', 'Dominio público', 'HDMI-Connector.jpg'], usbc: ['Tomato86', 'CC BY-SA 4.0', 'USB-C plug, focus stacked.jpg'],
    usba: ['André Karwath (Aka)', 'CC BY-SA 2.5', 'USB Male Plug Type A.jpg'], rj45: ['www.heimnetzwerke.net', 'CC BY 4.0', 'Patch cable with RJ45 connector.jpg'],
    jack: ['Shaddack', 'Dominio público', 'Photo-audiojacks.jpg'], vga: ['Evan-Amos', 'Dominio público', 'Vga-cable.jpg'],
    bocinas: ['Evan-Amos', 'Dominio público', 'Logitech-usb-speakers.jpg'], audifonos: ['PJ', 'CC BY-SA 3.0', 'Headphones 1.jpg'],
    microfono: ['Evan-Amos', 'Dominio público', 'USB-Microphone.jpg'], escaner: ['Luke Launderville', 'CC BY-SA 3.0', 'Image Scanner.JPG'],
    gabinete: ['Dmitry Makeev', 'CC BY-SA 4.0', 'Computer case - Full Tower.jpg']
  };
  const NOM = {
    cpu: 'Procesador (CPU)', ram: 'Memoria RAM', placa: 'Tarjeta madre', gpu: 'Tarjeta de video (GPU)', ssd: 'Disco SSD', hdd: 'Disco duro (HDD)',
    nvme: 'SSD NVMe M.2', psu: 'Fuente de poder', cooler: 'Disipador (enfriador)', teclado: 'Teclado', mouse: 'Mouse', monitor: 'Monitor',
    usb: 'Memoria USB', webcam: 'Cámara web', impresora: 'Impresora', bocinas: 'Bocinas', audifonos: 'Audífonos', microfono: 'Micrófono',
    escaner: 'Escáner', gabinete: 'Gabinete (torre)'
  };

  /* ---------- las 10 bóvedas: historieta, pistas y contenido ---------- */
  const PUERTAS = [
    { n: 1, ico: '📸', nom: 'Sala de Identificación', juego: 'Fotos reales', col: '#4cc9f0',
      intro: [['n', 'Primera bóveda. Las luces parpadean. Sobre la mesa hay piezas sueltas de una computadora.'],
              ['g', '¡Jejeje! Les borré las etiquetas a todas las piezas. ¡Nadie sabrá cuál es cuál!'],
              ['c', 'Técnico, mira cada foto y di qué componente es. Son 8 piezas reales.']],
      pistas: ['La RAM es una tarjeta larga y delgada con contactos dorados en un borde. El procesador es un cuadrado pequeño y plano.',
               'El disco duro (HDD) tiene un plato redondo, como un CD. La fuente de poder es una caja de metal con muchos cables de colores.'] },
    { n: 2, ico: '🧠', nom: 'Laboratorio de Memoria', juego: 'Juego de memoria', col: '#b197fc',
      intro: [['n', 'El laboratorio está lleno de cartas boca abajo. GLITCH las revolvió todas.'],
              ['g', '¡A ver si tu memoria es mejor que una memoria RAM! ¡Jajaja!'],
              ['c', 'Cada foto tiene su pareja con el nombre. Encuentra las 8 parejas de periféricos.']],
      pistas: ['Los periféricos de entrada meten datos (teclado, mouse, micrófono, cámara web). Los de salida los muestran (monitor, impresora, bocinas).',
               'Una carta de foto siempre se une con una carta de nombre, nunca dos fotos juntas.'] },
    { n: 3, ico: '🔗', nom: 'Centro de Conexiones', juego: 'Aparear dinámico', col: '#3ee39f',
      intro: [['n', 'En el Centro de Conexiones, los cables están cortados. Cada pieza perdió su función.'],
              ['g', '¡Y cada vez que unas una, las demás se moverán! ¡Ja!'],
              ['c', 'Toca una pieza y luego su función. Cuidado, que la columna de la derecha cambia de lugar.']],
      pistas: ['La RAM guarda las cosas por un ratito y se borra al apagar; el SSD guarda los archivos aunque apagues.',
               'La tarjeta madre es la que comunica a todas las piezas. El disipador quita el calor del procesador.'] },
    { n: 4, ico: '📖', nom: 'Archivo de la Historieta', juego: 'Completar frases', col: '#ffd23f',
      intro: [['n', 'En el archivo está el diario de la Ciudadela… pero GLITCH borró palabras clave.'],
              ['g', '¡Puse palabras trampa en el banco! ¡Vas a caer!'],
              ['c', 'Completa la historia con los términos correctos. Algunas palabras del banco sobran.']],
      pistas: ['El cerebro que ejecuta instrucciones es el procesador. La memoria que se vacía al apagar es la RAM.',
               'Windows o Android son ejemplos de sistema operativo. El antivirus es un programa, o sea, software.'] },
    { n: 5, ico: '📥', nom: 'El Clasificador', juego: 'Entrada, salida, proceso…', col: '#ff8fab',
      intro: [['n', 'Una cinta transportadora trae aparatos sin parar. Hay 4 compuertas.'],
              ['g', '¡Mezclé todo! Teclados con monitores, discos con bocinas…'],
              ['c', 'Manda cada aparato a su compuerta: Entrada, Salida, Proceso o Almacenamiento.']],
      pistas: ['Entrada: tú le das información a la PC. Salida: la PC te da información a ti (imagen, sonido, papel).',
               'Proceso: piezas que calculan (CPU, GPU). Almacenamiento: donde se guardan los archivos (discos, memoria USB).'] },
    { n: 6, ico: '🛠️', nom: 'Taller de Ensamblaje', juego: 'Armar la PC', col: '#ffb547',
      intro: [['n', 'En el taller hay una tarjeta madre vacía. Sin piezas, la computadora no enciende.'],
              ['g', '¡Desarmé la computadora más importante de la ciudad! ¡Buena suerte armándola!'],
              ['c', 'Toca una pieza y después el lugar donde va en la tarjeta madre. Ojo: el disipador va encima del procesador.']],
      pistas: ['La tarjeta de video va en la ranura larga PCIe. El SSD pequeño NVMe va en la ranura M.2.',
               'La RAM entra en las ranuras largas al lado del procesador. La fuente de poder se conecta al conector de 24 pines.'] },
    { n: 7, ico: '⚡', nom: 'Túnel Rápido', juego: '¿Hardware o software?', col: '#4cc9f0',
      intro: [['n', 'Un túnel de datos a toda velocidad. Las palabras pasan volando.'],
              ['g', '¡Mezclé programas con piezas! ¡Y van rapidísimo!'],
              ['c', 'Decide rápido: ¿hardware o software? Necesitas 12 aciertos.']],
      pistas: ['Si lo puedes tocar con las manos, es hardware. Si es un programa o una app que se instala, es software.',
               'Windows, Chrome, WhatsApp y los antivirus son software. Teclado, router y RAM son hardware.'] },
    { n: 8, ico: '🔌', nom: 'Sala de Puertos', juego: 'Conectores reales', col: '#b197fc',
      intro: [['n', 'Una pared llena de cables. Cada cable tiene un conector distinto.'],
              ['g', '¡Si conectas el cable equivocado, la pantalla se quedará negra para siempre!'],
              ['c', 'Mira la foto del conector y di cuál es y para qué sirve.']],
      pistas: ['HDMI lleva video y audio a una pantalla o proyector. RJ45 es el cable de red (Ethernet) para internet por cable.',
               'USB-C es pequeño, ovalado y se conecta por cualquier lado. VGA es azul con tornillos y es antiguo.'] },
    { n: 9, ico: '🔄', nom: 'Sala del Arranque', juego: 'Ordenar pasos', col: '#3ee39f',
      intro: [['n', 'La computadora central está apagada. Hay que encenderla en el orden correcto.'],
              ['g', '¡Desordené los pasos del arranque! ¡No va a prender!'],
              ['c', 'Toca los pasos en orden, del primero al último. Son dos secuencias.']],
      pistas: ['Primero el botón y la energía; luego la BIOS revisa el hardware; después carga el sistema operativo.',
               'Un dato viaja así: entra por un periférico de entrada, lo procesa el CPU y sale por un periférico de salida.'] },
    { n: 10, ico: '👾', nom: 'Guarida de GLITCH', juego: 'Test de conceptos', col: '#ff6b6b',
      intro: [['n', 'La última bóveda. GLITCH está ahí, rodeado de pantallas rotas.'],
              ['g', '¡Nunca adivinarás mis preguntas! ¡Soy el virus más listo de la Ciudadela!'],
              ['c', 'Demuéstrale lo que sabes de hardware y software. 8 preguntas y GLITCH se apaga.']],
      pistas: ['Hardware = lo físico. Software = las instrucciones y programas. El sistema operativo es software.',
               'La RAM es temporal. 1 TB es más que 1 GB. Un SSD no tiene partes que se mueven.'] }
  ];

  /* ---------- utilidades ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dur = ms => { ms = Math.max(0, ms || 0); const s = Math.floor(ms / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min`; };
  const reloj = ms => { const s = Math.max(0, Math.floor((ms || 0) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const COLS = ['#4cc9f0', '#3ee39f', '#b197fc', '#ffd23f', '#ff8fab', '#ffb547', '#7ee0ff', '#c3f73a'];
  const color = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return COLS[h % COLS.length]; };
  const llaves = j => Object.keys((j && j.d) || {}).length;
  const estrellas = j => Object.values((j && j.d) || {}).reduce((a, x) => a + (x.s || 0), 0);
  /* ranking: más llaves; terminó antes; última llave antes; entró antes */
  const ranking = J => Object.entries(J || {}).filter(([, j]) => j && j.n).map(([id, j]) => ({ id, ...j, k: llaves(j), st: estrellas(j) }))
    .sort((a, b) => (b.k - a.k) || ((a.fin || 9e15) - (b.fin || 9e15)) || ((a.t || 9e15) - (b.t || 9e15)) || (b.st - a.st) || ((a.c || 0) - (b.c || 0)));
  const abierta = (modo, d, n) => modo !== 'orden' || n === 1 || !!(d && d['p' + (n - 1)]);
  /* letra de la llave de cada bóveda (desordenadas: juntas forman PROCESADOR) */
  const LETRA = { 1: 'S', 2: 'O', 3: 'R', 4: 'P', 5: 'A', 6: 'C', 7: 'D', 8: 'E', 9: 'O', 10: 'R' };

  /* ---------- sonido (Web Audio, sin archivos) ---------- */
  let AC = null, OUT = null, muted = false;
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); const comp = AC.createDynamicsCompressor(); OUT = AC.createGain(); OUT.gain.value = 2.2; OUT.connect(comp); comp.connect(AC.destination); } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(f, d, type, v, when, f2) {
    const a = ac(); if (!a || muted) return; const t = a.currentTime + (when || 0);
    const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(OUT); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d, v, when, fStart, fEnd) {
    const a = ac(); if (!a || muted) return; const t = a.currentTime + (when || 0);
    const b = a.createBuffer(1, Math.floor(a.sampleRate * d), a.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(); s.buffer = b; const fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = 1.2;
    fl.frequency.setValueAtTime(fStart || 800, t); fl.frequency.exponentialRampToValueAtTime(fEnd || 200, t + d);
    const g = a.createGain(); g.gain.setValueAtTime(v || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(OUT); s.start(t);
  }
  const S = {
    click: () => tone(660, 0.06, 'triangle', 0.12),
    ok: () => { tone(660, 0.12, 'triangle', 0.22); tone(990, 0.18, 'triangle', 0.22, 0.08); },
    mal: () => { tone(180, 0.22, 'sawtooth', 0.13, 0, 110); tone(140, 0.25, 'square', 0.06, 0.05, 90); },
    flip: () => noise(0.09, 0.12, 0, 2500, 900),
    pista: () => { [988, 1319, 1760].forEach((f, i) => tone(f, 0.35, 'sine', 0.13, i * 0.07)); },
    puerta: () => { noise(0.7, 0.25, 0, 300, 60); tone(70, 0.5, 'sine', 0.35, 0.05, 45); tone(440, 0.25, 'triangle', 0.12, 0.45, 660); },
    llave: () => { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, 0.3, 'triangle', 0.18, i * 0.08)); tone(2637, 0.6, 'sine', 0.1, 0.42); },
    gana: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'square', 0.1, i * 0.13)); [1047, 1319, 1568].forEach(f => tone(f, 1.1, 'triangle', 0.14, 0.58)); noise(0.5, 0.1, 0.58, 6000, 2000); },
    join: () => { tone(880, 0.12, 'sine', 0.2); tone(1320, 0.2, 'sine', 0.18, 0.1); },
    tick: () => tone(1200, 0.04, 'square', 0.05),
    risa: () => { [420, 380, 440, 360, 400].forEach((f, i) => tone(f, 0.1, 'square', 0.07, i * 0.11, f * 0.8)); },
    whoosh: () => noise(0.35, 0.16, 0, 400, 3000)
  };

  /* ---------- confeti ---------- */
  function confeti(n) {
    let c = document.getElementById('cfx');
    if (!c) { c = document.createElement('canvas'); c.id = 'cfx'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:200'; document.body.appendChild(c); }
    const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const P = []; const cs = ['#ffd23f', '#3ee39f', '#4cc9f0', '#b197fc', '#ff6b6b', '#fff'];
    for (let i = 0; i < (n || 150); i++) P.push({ x: innerWidth / 2 + (Math.random() - .5) * innerWidth * .5, y: innerHeight * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 3, r: Math.random() * 6, s: 5 + Math.random() * 7, c: cs[i % cs.length], l: 140 + Math.random() * 60 });
    (function f() { x.clearRect(0, 0, c.width, c.height); let vivo = false;
      P.forEach(p => { if (p.l-- <= 0) return; vivo = true; p.x += p.vx; p.y += p.vy; p.vy += .3; p.vx *= .99; p.r += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
      if (vivo) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height); })();
  }

  /* ---------- Firebase ---------- */
  function firebaseListo() {
    if (window.DBR) return Promise.resolve(window.DBR);
    const cfg = { apiKey: "AIzaSyCLrT88lr0by0elfhI6bwdbgFN3u3ORCDI", authDomain: "excel-avanzado-icadep.firebaseapp.com", databaseURL: "https://excel-avanzado-icadep-default-rtdb.firebaseio.com",
      projectId: "excel-avanzado-icadep", storageBucket: "excel-avanzado-icadep.firebasestorage.app", messagingSenderId: "391674719896", appId: "1:391674719896:web:738cc75c1d9720dd7caaed" };
    const APP = ["https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js", "https://cdnjs.cloudflare.com/ajax/libs/firebase/10.13.2/firebase-app-compat.min.js"];
    const DB = ["https://www.gstatic.com/firebasejs/10.13.2/firebase-database-compat.js", "https://cdnjs.cloudflare.com/ajax/libs/firebase/10.13.2/firebase-database-compat.min.js"];
    const load = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    const fb = urls => { let i = 0; const n = () => i >= urls.length ? Promise.reject(new Error('sin red')) : load(urls[i++]).catch(n); return n(); };
    return fb(APP).then(() => fb(DB)).then(() => { if (!firebase.apps.length) firebase.initializeApp(cfg); window.DBR = firebase.database(); return window.DBR; });
  }

  window.BOVEDA = { ROOT, PALABRA, LETRA, IMG, CR, NOM, PUERTAS, esc, mezclar, dur, reloj, color, llaves, estrellas, ranking, abierta, S, ac,
    setMuted: m => { muted = m; }, isMuted: () => muted, audioOk: () => !!(AC && AC.state === 'running'), confeti, firebaseListo };
})();
