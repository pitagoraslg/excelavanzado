/* Operación Núcleo · Las 10 Bóvedas del Hardware — código compartido (estudiante y profesor)
   Juego desarrollado por: Jarlin Figueroa, M.A. */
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

  /* ---------- las 10 bóvedas: transmisiones, pistas y contenido ---------- */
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
    { n: 4, ico: '📖', nom: 'Archivo del Diario', juego: 'Completar frases', col: '#ffd23f',
      intro: [['n', 'En el archivo está el diario del Centro de Control… pero GLITCH borró palabras clave.'],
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
              ['g', '¡Desarmé la computadora más importante del Centro de Control! ¡Buena suerte armándola!'],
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
              ['g', '¡Nunca adivinarás mis preguntas! ¡Soy el virus más listo del Centro de Control!'],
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

  /* ---------- sonido y música (Web Audio, sin archivos) ---------- */
  let AC = null, OUT = null, muted = false, NB = null;
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); const comp = AC.createDynamicsCompressor(); OUT = AC.createGain(); OUT.gain.value = 2.2; OUT.connect(comp); comp.connect(AC.destination);
      NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const ch = NB.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(f, d, type, v, when, f2, dest) {
    const a = ac(); if (!a || muted) return; const t = a.currentTime + (when || 0);
    const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(dest || OUT); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d, v, when, fStart, fEnd, type, dest, at) {
    const a = ac(); if (!a || muted) return; const t = at != null ? at : a.currentTime + (when || 0);
    const s = a.createBufferSource(); s.buffer = NB; const fl = a.createBiquadFilter(); fl.type = type || 'bandpass'; fl.Q.value = 1.2;
    fl.frequency.setValueAtTime(fStart || 800, t); fl.frequency.exponentialRampToValueAtTime(fEnd || 200, t + d);
    const g = a.createGain(); g.gain.setValueAtTime(v || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(dest || OUT); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
  }
  const S = {
    click: () => { tone(1400, 0.05, 'sine', 0.09); tone(2100, 0.04, 'sine', 0.05, 0.02); },
    ok: () => { tone(880, 0.12, 'triangle', 0.2); tone(1320, 0.22, 'sine', 0.18, 0.07); },
    mal: () => { tone(220, 0.25, 'sawtooth', 0.12, 0, 90); noise(0.18, 0.12, 0, 900, 300); },
    flip: () => { noise(0.08, 0.1, 0, 4000, 1500); tone(1000, 0.05, 'sine', 0.05, 0, 1600); },
    pista: () => { [1175, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.45, 'sine', 0.1, i * 0.06)); },
    puerta: () => { noise(0.6, 0.18, 0, 200, 5000); tone(110, 0.6, 'sine', 0.3, 0, 220); tone(660, 0.3, 'triangle', 0.14, 0.5, 990); tone(1320, 0.4, 'sine', 0.08, 0.6); },
    llave: () => { [988, 1319, 1568, 1976, 2637].forEach((f, i) => tone(f, 0.35, 'triangle', 0.15, i * 0.07)); tone(3136, 0.8, 'sine', 0.07, 0.4); noise(0.6, 0.05, 0.3, 9000, 4000, 'highpass'); },
    gana: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'square', 0.08, i * 0.12)); [1047, 1319, 1568, 2093].forEach(f => tone(f, 1.4, 'triangle', 0.11, 0.55)); noise(0.8, 0.08, 0.55, 8000, 3000, 'highpass'); },
    join: () => { tone(880, 0.12, 'sine', 0.2); tone(1320, 0.2, 'sine', 0.18, 0.1); },
    tick: () => tone(1500, 0.03, 'square', 0.04),
    risa: () => { for (let i = 0; i < 7; i++) tone(200 + Math.random() * 600, 0.07, 'square', 0.05, i * 0.07, 120 + Math.random() * 300); noise(0.4, 0.06, 0, 3000, 600); },
    whoosh: () => noise(0.4, 0.15, 0, 300, 4000),
    type: () => tone(1700 + Math.random() * 500, 0.02, 'square', 0.018),
    scan: () => tone(400, 0.35, 'sine', 0.1, 0, 1800),
    place: () => { tone(180, 0.12, 'sine', 0.28, 0, 90); tone(2400, 0.05, 'square', 0.04, 0.03); },
    racha: n => { [0, 4, 7, 12].slice(0, Math.min(4, n)).forEach((s, i) => tone(784 * Math.pow(2, s / 12), 0.15, 'triangle', 0.12, i * 0.05)); }
  };

  /* música de fondo: 6 temas generados en vivo, cambian según la pantalla */
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  const TEMAS = {
    base: { bpm: 96, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], bass: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0], arp: [0, -1, 1, -1, 2, -1, 1, -1, 0, -1, 2, -1, 1, -1, 2, -1], arpT: 'sine', kick: [0, 8], hat: [4, 12], snare: [], lead: null, pad: 'triangle' },
    calma: { bpm: 78, prog: [[50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [45, 48, 52, 55]], bass: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], arp: [0, -1, -1, 2, -1, -1, 3, -1, 1, -1, -1, 2, -1, -1, -1, -1], arpT: 'triangle', kick: [], hat: [2, 6, 10, 14], snare: [], lead: null, pad: 'sine' },
    enfoque: { bpm: 108, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], bass: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], arp: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1], arpT: 'square', kick: [0, 4, 8, 12], hat: [2, 6, 10, 14], snare: [], lead: null, pad: 'triangle' },
    accion: { bpm: 138, prog: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]], bass: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], arp: [2, -1, 1, -1, 0, -1, 1, -1, 2, -1, 1, -1, 0, 1, 2, -1], arpT: 'sawtooth', kick: [0, 4, 8, 12], hat: [2, 6, 10, 14, 15], snare: [4, 12], lead: null, pad: 'sawtooth' },
    tension: { bpm: 100, prog: [[48, 51, 55], [44, 48, 51], [46, 50, 53], [43, 47, 50]], bass: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1], arp: [-1, -1, -1, -1, 2, -1, -1, -1, -1, -1, -1, -1, 1, -1, -1, -1], arpT: 'sine', kick: [0, 10], hat: [3, 7, 11, 15], snare: [8], lead: [72, 0, 0, 0, 0, 0, 0, 0, 71, 0, 0, 0, 68, 0, 0, 0], pad: 'sawtooth' },
    victoria: { bpm: 118, prog: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], bass: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0], arp: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 1], arpT: 'triangle', kick: [0, 8], hat: [4, 12], snare: [4, 12], lead: [79, 0, 76, 0, 79, 0, 84, 0, 0, 0, 83, 0, 79, 0, 0, 0], pad: 'triangle' }
  };
  const MUS = (() => {
    let tema = null, T = null, timer = null, step = 0, next = 0, bus = null, on = true; const VOL = 0.55;
    function getBus() { const a = ac(); if (!a) return null; if (!bus) { bus = a.createGain(); bus.gain.value = 0.0001; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; bus.connect(lp); lp.connect(OUT); } return bus; }
    function nota(f, t, d, type, v, cut) {
      const a = AC, o = a.createOscillator(), g = a.createGain(), fl = a.createBiquadFilter(); o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = cut || 2500;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(fl); fl.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05);
    }
    function golpe(kind, t) {
      const a = AC;
      if (kind === 'k') { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.22); }
      else if (kind === 'h') noise(0.04, 0.05, 0, 9000, 7000, 'highpass', bus, t);
      else noise(0.14, 0.12, 0, 2000, 900, 'bandpass', bus, t);
    }
    function paso(s, t) {
      const dur16 = 60 / T.bpm / 4, ch = T.prog[Math.floor(s / 16) % T.prog.length], i = s % 16;
      if (i === 0) ch.forEach(m => nota(mf(m), t, dur16 * 16, T.pad, 0.028, T.pad === 'sawtooth' ? 900 : 1600));
      if (T.bass[i]) nota(mf(ch[0] - 12), t, dur16 * (T.bass[(i + 1) % 16] ? 0.9 : 1.8), T === TEMAS.accion ? 'sawtooth' : 'sine', T === TEMAS.accion ? 0.07 : 0.11, 700);
      const k = T.arp[i]; if (k >= 0 && ch[k % ch.length] != null) nota(mf(ch[k % ch.length] + 12 + (k >= ch.length ? 12 : 0)), t, dur16 * 1.6, T.arpT, T.arpT === 'sine' || T.arpT === 'triangle' ? 0.05 : 0.022, T.arpT === 'sine' ? 4000 : 2400);
      if (T.lead && T.lead[i] && Math.floor(s / 16) % 2 === 1) nota(mf(T.lead[i]), t, dur16 * 5, 'sine', 0.045, 3000);
      if (T.kick.includes(i)) golpe('k', t);
      if (T.hat.includes(i)) golpe('h', t);
      if (T.snare.includes(i)) golpe('s', t);
    }
    function sched() { const a = AC; if (!a || !T) return; while (next < a.currentTime + 0.15) { if (!muted) paso(step, next); next += 60 / T.bpm / 4; step = (step + 1) % 64; } }
    function arrancar() {
      const a = ac(); if (!a || !tema) return; getBus(); const t = a.currentTime;
      bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(0.0001, t, 0.12);
      setTimeout(() => { T = TEMAS[tema]; step = 0; next = AC.currentTime + 0.06; if (!timer) timer = setInterval(sched, 30);
        if (on && !muted) bus.gain.setTargetAtTime(VOL, AC.currentTime, 0.5); }, timer ? 380 : 0);
    }
    return {
      tema: n => { if (n === tema) return; tema = n; if (on) arrancar(); },
      on: v => { if (v === undefined) return on; on = v; if (on) { if (!timer) arrancar(); else if (bus) bus.gain.setTargetAtTime(VOL, AC.currentTime, 0.4); } else if (bus) bus.gain.setTargetAtTime(0.0001, AC.currentTime, 0.2); },
      despertar: () => { if (on && tema && !timer) arrancar(); },
      actual: () => tema
    };
  })();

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

  window.BOVEDA = { ROOT, PALABRA, LETRA, IMG, CR, NOM, PUERTAS, esc, mezclar, dur, reloj, color, llaves, estrellas, ranking, abierta, S, MUS, ac,
    setMuted: m => { muted = m; }, isMuted: () => muted, audioOk: () => !!(AC && AC.state === 'running'), confeti, firebaseListo };
})();
