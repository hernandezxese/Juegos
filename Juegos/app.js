(() => {
  'use strict';

  const STORAGE_KEY = 'ps1_vault_games_v1';
  const CONSOLES_STORAGE_KEY = 'ps1_vault_consoles_v1';
  const PIN_KEY = 'ps1_vault_pin_v1';
  const RAWG_KEY = 'ps1_vault_rawg_key_v1';
  const CRT_KEY = 'ps1_vault_crt_v1';
  const SFX_KEY = 'ps1_vault_sfx_v1';
  const VIEW_KEY = 'ps1_vault_view_v1';
  const PAGE_SIZE = 48;

  const CONSOLES_ORDER = ['PS1', 'PS2', 'PSP', 'PS3', 'PS4', 'PS5', 'Switch', 'Switch 2', 'SNES', 'NES', 'GBA'];
  const GAME_STATUSES = ['Pendiente', 'Jugando', 'Completado', 'Abandonado'];

  const ESTADOS_FISICOS = [
    'Completo / Estándar',
    'Sellado',
    'Solo CD',
    'Solo CD y Manual',
    'Repro',
    'Pirata de época',
    'Carátula reimpresa',
    'Caja + Código',
    'Con detalles estéticos',
    'Incompleto (Cartucho perdido)'
  ];

  const IDIOMAS_SUGERIDOS = [
    'Español',
    'Inglés',
    'Multi-idioma / Español',
    'Inglés / Español',
    'Inglés (Sub. Español)',
    'Japonés'
  ];

  const JUGADORES_SUGERIDOS = [
    '1 Jugador',
    '1-2 Jugadores',
    '1-4 Jugadores',
    '1 Jugador / Online',
    '1-2 Jugadores / Online',
    'Multijugador Online'
  ];

  // 25 Sagas Especiales (11 principales + 14 detectadas en la colección)
  const SPECIAL_SAGAS = [
    { name: 'Metal Gear', slug: 'metal-gear', color: '#3b4a59' },
    { name: 'Lucha Libre', slug: 'lucha-libre', color: '#c0392b' },
    { name: 'Mario Bros', slug: 'mario-bros', color: '#e52521' },
    { name: 'Pokémon', slug: 'pokemon', color: '#d4a017' },
    { name: 'Marvel & Spider-Man', slug: 'marvel-spider-man', color: '#c81d25' },
    { name: 'Need for Speed', slug: 'need-for-speed', color: '#1b6ca8' },
    { name: 'Dragon Ball', slug: 'dragon-ball', color: '#e67e22' },
    { name: 'Mortal Kombat', slug: 'mortal-kombat', color: '#8e2424' },
    { name: 'Star Wars', slug: 'star-wars', color: '#2b3a4a' },
    { name: 'Final Fantasy', slug: 'final-fantasy', color: '#2980b9' },
    { name: 'Street Fighter', slug: 'street-fighter', color: '#d35400' },
    { name: 'Disney', slug: 'disney', color: '#2e6bd6' },
    { name: 'Resident Evil', slug: 'resident-evil', color: '#7f1d1d' },
    { name: 'Crash Bandicoot', slug: 'crash-bandicoot', color: '#d96b1f' },
    { name: 'Grand Theft Auto', slug: 'grand-theft-auto', color: '#2e7d32' },
    { name: 'Donkey Kong', slug: 'donkey-kong', color: '#8b4513' },
    { name: 'Naruto', slug: 'naruto', color: '#e67300' },
    { name: 'El Señor de los Anillos', slug: 'lord-of-the-rings', color: '#7a5c1d' },
    { name: 'Pac-Man', slug: 'pac-man', color: '#c99700' },
    { name: 'Zelda', slug: 'zelda', color: '#1b7a46' },
    { name: 'Metroid', slug: 'metroid', color: '#6b3fa0' },
    { name: 'Gran Turismo', slug: 'gran-turismo', color: '#1a4f9c' },
    { name: 'Death Stranding', slug: 'death-stranding', color: '#455a64' },
    { name: 'Tortugas Ninja', slug: 'tmnt', color: '#2d8a4e' },
    { name: 'Batman', slug: 'batman', color: '#2c303a' }
  ];

  // Consolas físicas iniciales del coleccionista (editables en Modo Privado)
  const DEFAULT_CONSOLES = [
    {
      id: 'hw-nes',
      nombre: 'Nintendo Entertainment System (NES)',
      plataforma: 'NES',
      variante: 'Front-Loader (NES-001)',
      modeloRevision: 'NES-001 NTSC-U',
      color: 'Gris clásico / Negro',
      anio: 1985,
      diferenciador: 'Carga frontal (tapa abatible) vs Top-Loader (NES-101). Salida AV RCA lateral + RF.',
      almacenamientoMods: 'Original (sin mods)',
      cajaEstado: 'Suelta / Buen estado',
      accesorios: 'Controles originales, cables AV y transformador',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'hw-snes',
      nombre: 'Super Nintendo (SNES)',
      plataforma: 'SNES',
      variante: 'Modelo Original NTSC-U (SNS-001)',
      modeloRevision: 'SNS-001 (SHVC / 1CHIP)',
      color: 'Gris con botones morados',
      anio: 1991,
      diferenciador: 'Carcasa cuadrada americana con botón Eject y salida RGB/S-Video nativa (a diferencia del SNES Jr.).',
      almacenamientoMods: 'Original',
      cajaEstado: 'Suelta / Buen estado',
      accesorios: 'Controles SNES, fuente y cable AV',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'hw-ps1',
      nombre: 'PlayStation 1 (PS1 Fat)',
      plataforma: 'PS1',
      variante: 'PS1 Grande / Original (Fat)',
      modeloRevision: 'SCPH-1001 / 5501 / 7501',
      color: 'Gris PlayStation clásico',
      anio: 1995,
      diferenciador: 'Modelo grande original (vs PSone Slim). Con puerto Parallel I/O trasero y botón Reset independiente.',
      almacenamientoMods: 'Memory Card PS1',
      cajaEstado: 'Suelta / Buen estado',
      accesorios: 'Control DualShock / Digital, Memory Card, cables',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'hw-ps2',
      nombre: 'PlayStation 2 (PS2)',
      plataforma: 'PS2',
      variante: 'Fat / Slim (editable)',
      modeloRevision: 'SCPH-39001 / 50001 / 70001 / 90001',
      color: 'Negro Charcoal',
      anio: 2000,
      diferenciador: 'Fat incluye bahía de expansión HDD 3.5"; Slim reduce grosor con puerto Ethernet integrado y fuente externa/interna según serie.',
      almacenamientoMods: 'Memory Card 8MB',
      cajaEstado: 'Buen estado',
      accesorios: 'DualShock 2, Memory Card, cable AV/Componente',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'hw-psp',
      nombre: 'PlayStation Portable (PSP)',
      plataforma: 'PSP',
      variante: 'PSP-3000 (Slim & Lite)',
      modeloRevision: 'PSP-3000 / 3001',
      color: 'Piano Black',
      anio: 2008,
      diferenciador: 'Pantalla LCD mejorada con mayor gama de color y micrófono integrado (vs PSP-1000 Fat más gruesa y PSP-2000).',
      almacenamientoMods: 'Adaptador Memory Stick / MicroSD',
      cajaEstado: 'Buen estado',
      accesorios: 'Cargador, funda protectora',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'hw-ps3',
      nombre: 'PlayStation 3 (PS3)',
      plataforma: 'PS3',
      variante: 'Fat / Slim / Super Slim (editable)',
      modeloRevision: 'CECH-2001 / 2501 / 4001',
      color: 'Negro',
      anio: 2009,
      diferenciador: 'Fat (primeros modelos con retrocompatibilidad PS2 por hardware y 4 USB), Slim (lector slot-in silencioso) o Super Slim (tapa deslizable).',
      almacenamientoMods: 'Disco interno HDD/SSD',
      cajaEstado: 'Buen estado',
      accesorios: 'DualShock 3, cable HDMI',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'hw-ps4',
      nombre: 'PlayStation 4 (PS4)',
      plataforma: 'PS4',
      variante: 'Fat / Slim / Pro (editable)',
      modeloRevision: 'CUH-1215 / CUH-2215 / CUH-7215',
      color: 'Jet Black',
      anio: 2016,
      diferenciador: 'Fat (carcasa angular con barra LED), Slim (más compacta y eficiente) o Pro (GPU 4K y 3 puertos USB).',
      almacenamientoMods: 'HDD/SSD interno 500GB / 1TB',
      cajaEstado: 'Buen estado',
      accesorios: 'DualShock 4, cables originales',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'hw-switch',
      nombre: 'Nintendo Switch',
      plataforma: 'Switch',
      variante: 'Estándar (V1 / V2) / OLED (editable)',
      modeloRevision: 'HAC-001 / HAC-001(-01) / HEG-001',
      color: 'Neon / Gris',
      anio: 2017,
      diferenciador: 'V1 (batería estándar), V2 (chip Mariko con mayor autonomía) u OLED (pantalla 7", dock con Ethernet y 64GB).',
      almacenamientoMods: 'MicroSD expandible',
      cajaEstado: 'Completa con Dock',
      accesorios: 'Dock, Joy-Con, Grip, cargador original',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'hw-ps5',
      nombre: 'PlayStation 5 (PS5)',
      plataforma: 'PS5',
      variante: 'Estándar con Lector (Fat / Slim)',
      modeloRevision: 'CFI-1215A / CFI-2015A',
      color: 'Blanco / Negro',
      anio: 2020,
      diferenciador: 'Versión con lector Blu-ray Ultra HD 4K y ranura de expansión interna M.2 NVMe PCIe Gen 4.0.',
      almacenamientoMods: 'SSD interno + Expansión M.2 NVMe',
      cajaEstado: 'Completa en caja',
      accesorios: 'DualSense, base, cable HDMI 2.1',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'hw-switch2',
      nombre: 'Nintendo Switch 2',
      plataforma: 'Switch 2',
      variante: 'Edición Estándar 256GB',
      modeloRevision: 'BEE-001',
      color: 'Negro mate con acentos',
      anio: 2026,
      diferenciador: '256 GB de almacenamiento interno, Joy-Con 2 magnéticos, pantalla más grande y retrocompatibilidad con catálogo Switch.',
      almacenamientoMods: '256 GB internos + MicroSD Express',
      cajaEstado: 'Completa en caja',
      accesorios: 'Dock 4K, Joy-Con 2, cargador',
      notas: '',
      foto: '',
      valorCompraCLP: null,
      valorActualCLP: null
    }
  ];

  // Juegos nuevos agregados en v5 (se fusionan automáticamente sin borrar tus datos)
  const EXTRA_SEED_GAMES = [
    {
      id: 'psp-001',
      slug: 'metal-gear-acid-psp',
      titulo: 'Metal Gear Acid',
      tituloOriginalExcel: 'Metal Gear Solid Acid',
      consola: 'PSP',
      saga: 'Metal Gear',
      formatoEspecial: null,
      region: 'USA',
      idioma: 'Inglés',
      jugadores: '1-2 Jugadores',
      anio: 2004,
      decada: '2000s',
      genero: 'Estrategia por Turnos / Cartas',
      desarrollador: 'Kojima Productions / Konami',
      caratula: '',
      capturas: [],
      estadoFisico: 'Completo / Estándar',
      detalle: '',
      edicion: '',
      esEdicionEspecial: false,
      estadoJuego: 'Pendiente',
      valoracion: 0,
      resena: '',
      intercambiable: false,
      valorCompraCLP: null,
      valorActualCLP: null
    },
    {
      id: 'psp-002',
      slug: 'wwe-smackdown-vs-raw-2006-psp',
      titulo: 'WWE SmackDown! vs. Raw 2006',
      tituloOriginalExcel: 'WWE Smackdown vs Raw 2006',
      consola: 'PSP',
      saga: 'Lucha Libre',
      formatoEspecial: null,
      region: 'USA',
      idioma: 'Inglés',
      jugadores: '1-4 Jugadores',
      anio: 2005,
      decada: '2000s',
      genero: 'Deportes / Lucha Libre',
      desarrollador: "Yuke's",
      caratula: '',
      capturas: [],
      estadoFisico: 'Completo / Estándar',
      detalle: '',
      edicion: '',
      esEdicionEspecial: false,
      estadoJuego: 'Pendiente',
      valoracion: 0,
      resena: '',
      intercambiable: false,
      valorCompraCLP: null,
      valorActualCLP: null
    }
  ];

  // ICONOS SVG MINIMALISTAS POR CONSOLA
  const CONSOLE_ICONS = {
    'PS1': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3v3M12 18v3"/></svg>`,
    'PS2': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
    'PSP': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="6.5" width="20.4" height="11" rx="5.5"/><rect x="7" y="8.8" width="10" height="6.4" rx="1"/><circle cx="4.8" cy="12" r="1"/><circle cx="19.2" cy="12" r="1"/></svg>`,
    'PS3': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18C5 10 8 5 12 5s7 5 7 13H5z"/><line x1="8" y1="14" x2="16" y2="14"/></svg>`,
    'PS4': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="6,5 20,5 18,19 4,19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    'PS5': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4c1 5 1 11 0 16h10c-1-5-1-11 0-16l-5 2-5-2z"/><line x1="12" y1="6" x2="12" y2="20"/></svg>`,
    'Switch': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h2V4z"/><path d="M15 4h2a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-2V4z"/><circle cx="6.8" cy="9" r="1" fill="currentColor"/><circle cx="17.2" cy="15" r="1" fill="currentColor"/></svg>`,
    'Switch 2': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 4H6.5a2.5 2.5 0 0 0-2.5 2.5v11A2.5 2.5 0 0 0 6.5 20h2V4z"/><path d="M15.5 4h2a2.5 2.5 0 0 1 2.5 2.5v11a2.5 2.5 0 0 1-2.5 2.5h-2V4z"/><path d="M10.5 9.5c0-1 .8-1.5 1.6-1.5.9 0 1.5.5 1.5 1.3 0 1.4-2.8 2.2-3.1 4.2h3.2" stroke-width="1.7"/></svg>`,
    'SNES': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 10v4M5 12h4"/><circle cx="15.5" cy="11" r="0.9" fill="currentColor"/><circle cx="17.8" cy="12.8" r="0.9" fill="currentColor"/><circle cx="15.5" cy="14" r="0.9" fill="currentColor"/><circle cx="13.5" cy="12.5" r="0.9" fill="currentColor"/></svg>`,
    'NES': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="1.5"/><path d="M6.5 10v4M4.5 12h4"/><circle cx="15.5" cy="13" r="1.2"/><circle cx="18.8" cy="13" r="1.2"/></svg>`,
    'GBA': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"/><rect x="7.5" y="8.5" width="9" height="7" rx="1"/><path d="M5 11v2M4 12h2"/><circle cx="19" cy="11.5" r="0.8" fill="currentColor"/><circle cx="18" cy="13.5" r="0.8" fill="currentColor"/></svg>`
  };

  function renderConsoleIcon(consola) {
    const svg = CONSOLE_ICONS[consola] || CONSOLE_ICONS['PS1'];
    return `<span class="console-ico" aria-hidden="true">${svg}</span>`;
  }

  // Estado global
  const state = {
    games: [],
    consoles: [],
    privateMode: false,
    sfxEnabled: false,
    viewMode: 'grid',
    page: 1,
    rouletteGameId: null,
    editingConsoleId: null,
    filters: {
      q: '',
      consola: 'ALL',
      saga: 'ALL',
      region: 'ALL',
      idioma: 'ALL',
      jugadores: 'ALL',
      valoracion: 'ALL',
      estadoFisico: 'ALL',
      estadoJuego: 'ALL',
      intercambiable: 'ALL',
      edicionEspecial: 'ALL',
      decada: 'ALL',
      anio: 'ALL',
      sort: 'consola'
    },
    adminTab: 'form',
    editingId: null,
    batchRunning: false,
    batchStop: false,
    lightbox: {
      images: [],
      index: 0,
      title: ''
    }
  };

  // SONIDOS SUTILES PS1 (Web Audio)
  let audioCtx = null;
  function playSfx(type = 'tick') {
    if (!state.sfxEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'select') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(990, now + 0.06);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.11);
      } else if (type === 'back') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.08);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(780, now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.start(now);
        osc.stop(now + 0.045);
      }
    } catch (_) {}
  }

  // Utilidades
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (str) => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function formatCLP(num) {
    if (num === null || num === undefined || num === '') return '—';
    const n = Number(num);
    if (Number.isNaN(n)) return '—';
    return '$' + n.toLocaleString('es-CL');
  }

  function slugify(text) {
    return String(text || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  function consoleClass(c) {
    return 'c-' + String(c || '').replace(/\s+/g, '-');
  }

  function toast(msg) {
    const container = $('#toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      toast(successMsg);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast(successMsg);
    }
  }

  // =========================================================
  // DETECCIÓN DE 25 SAGAS, IDIOMA Y JUGADORES (NO DESTRUCTIVA)
  // =========================================================
  function detectSaga(g) {
    const t = `${g.titulo || ''} ${g.tituloOriginalExcel || ''}`.toLowerCase();
    const gen = (g.genero || '').toLowerCase();
    if (t.includes('metal gear') || t.includes("snake's revenge") || t.includes('snake revenge')) return 'Metal Gear';
    if (t.includes('dragon ball')) return 'Dragon Ball';
    if (t.includes('final fantasy')) return 'Final Fantasy';
    if (['wwe', 'wwf', 'aew', 'wcw', 'tna impact', 'smackdown', 'wrestlemania'].some(k => t.includes(k)) || gen.includes('lucha libre')) return 'Lucha Libre';
    if (t.includes('mortal kombat')) return 'Mortal Kombat';
    if (t.includes('street fighter') || t.includes('sfv') || t.includes('sf2') || t.includes('ssf:')) return 'Street Fighter';
    if (t.includes('resident evil')) return 'Resident Evil';
    if (t.includes('pokémon') || t.includes('pokemon') || t.includes('pokkén') || t.includes('pokken') || t.includes('pookopia')) return 'Pokémon';
    if (t.includes('mario') || t.includes('yoshi')) return 'Mario Bros';
    if (t.includes('zelda') || t.includes('tloz')) return 'Zelda';
    if (t.includes('metroid')) return 'Metroid';
    // 14 sagas adicionales identificadas en tu colección
    if (t.includes('need for speed')) return 'Need for Speed';
    if (t.includes('star wars')) return 'Star Wars';
    if (['spider-man', 'spiderman', 'x-men', 'marvel', 'deadpool'].some(k => t.includes(k))) return 'Marvel & Spider-Man';
    if (['disney', 'goof troop', 'mickey mania', 'kingdom hearts'].some(k => t.includes(k))) return 'Disney';
    if (t.includes('crash ')) return 'Crash Bandicoot';
    if (t.includes('grand theft auto') || t.includes('gta ')) return 'Grand Theft Auto';
    if (t.includes('donkey kong')) return 'Donkey Kong';
    if (t.includes('naruto')) return 'Naruto';
    if (t.includes('lord of the rings') || t.includes('middle-earth')) return 'El Señor de los Anillos';
    if (t.includes('pac-man') || t.includes('pac-attack') || t.includes('pacman')) return 'Pac-Man';
    if (t.includes('gran turismo')) return 'Gran Turismo';
    if (t.includes('death stranding')) return 'Death Stranding';
    if (t.includes('ninja turtles') || t.includes('tmnt')) return 'Tortugas Ninja';
    if (t.includes('batman')) return 'Batman';
    return '';
  }

  function inferIdioma(g) {
    const det = (g.detalle || '').toLowerCase();
    const reg = (g.region || '').toUpperCase();
    if (det.includes('español') || det.includes('espanol') || reg === 'ESP') return 'Español';
    if (reg === 'JAP') return 'Japonés';
    if (['PS4', 'PS5', 'Switch', 'Switch 2'].includes(g.consola)) return 'Multi-idioma / Español';
    if (g.consola === 'PS3') return 'Inglés / Español';
    return 'Inglés';
  }

  function inferJugadores(g) {
    const t = (g.titulo || '').toLowerCase();
    const gen = (g.genero || '').toLowerCase();
    if (['mario kart', 'mario party', 'mario strikers', 'smash bros', 'crash bash', 'crash team racing', 'all-stars battle', 'nba jam', 'fifa', 'evolution soccer', 'wwe', 'wwf', 'aew', 'tna', 'wcw', 'super bomberman'].some(k => t.includes(k))) {
      return '1-4 Jugadores';
    }
    if (['overwatch', 'destiny 2', 'helldivers', 'evil dead', 'crash team rumble', 'battlefield'].some(k => t.includes(k)) || gen.includes('mmo') || gen.includes('hero shooter')) {
      return '1 Jugador / Online';
    }
    if (gen.includes('party') || gen.includes('minijuegos')) return '1-4 Jugadores';
    if (gen.includes('lucha') || gen.includes('deportes') || gen.includes('carreras') || gen.includes('beat em up') || gen.includes('run and gun') || gen.includes('combate vehicular') || gen.includes('puzzle') || gen.includes('música')) {
      return '1-2 Jugadores';
    }
    return '1 Jugador';
  }

  function hydrateGame(g) {
    if (!g.jugadores) g.jugadores = inferJugadores(g);
    if (!g.idioma) g.idioma = inferIdioma(g);
    if (typeof g.valoracion !== 'number' || Number.isNaN(g.valoracion)) g.valoracion = 0;
    if (typeof g.resena !== 'string') g.resena = '';
    if (!Array.isArray(g.capturas)) g.capturas = [];
    if (!g.saga) g.saga = detectSaga(g);
    return g;
  }

  function renderStarsInline(rating) {
    if (!rating || rating <= 0) return '';
    const r = Math.min(5, Math.max(0, Math.round(rating)));
    return `<span class="card-stars" title="Valoración: ${r}/5">${'★'.repeat(r)}<span class="star-empty">${'★'.repeat(5 - r)}</span></span>`;
  }

  // Persistencia de juegos y consolas
  function loadData() {
    let loadedGames = null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) loadedGames = parsed;
      }
    } catch (_) {}
    if (!loadedGames) {
      loadedGames = JSON.parse(JSON.stringify(window.INITIAL_GAMES || []));
    }
    state.games = loadedGames.map(hydrateGame);
    // Auto-fusión no destructiva de juegos nuevos (PSP)
    EXTRA_SEED_GAMES.forEach(seed => {
      if (!state.games.some(g => g.slug === seed.slug)) {
        state.games.push(hydrateGame(JSON.parse(JSON.stringify(seed))));
      }
    });

    let loadedConsoles = null;
    try {
      const savedC = localStorage.getItem(CONSOLES_STORAGE_KEY);
      if (savedC) {
        const parsedC = JSON.parse(savedC);
        if (Array.isArray(parsedC) && parsedC.length > 0) loadedConsoles = parsedC;
      }
    } catch (_) {}
    if (!loadedConsoles) {
      loadedConsoles = JSON.parse(JSON.stringify(window.INITIAL_CONSOLES || DEFAULT_CONSOLES));
    }
    state.consoles = loadedConsoles.map(c => {
      if (c.valorCompraCLP === undefined) c.valorCompraCLP = null;
      if (c.valorActualCLP === undefined) c.valorActualCLP = null;
      return c;
    });

    saveGames();
    saveConsoles();
  }

  function saveGames() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.games));
    } catch (_) {
      toast('Aviso: espacio de LocalStorage lleno. Exporta un respaldo games.js.');
    }
    updateFooterStatus();
  }

  function saveConsoles() {
    try {
      localStorage.setItem(CONSOLES_STORAGE_KEY, JSON.stringify(state.consoles));
    } catch (_) {}
    updateFooterStatus();
  }

  function getPin() { return localStorage.getItem(PIN_KEY) || '1994'; }
  function getRawgKey() { return localStorage.getItem(RAWG_KEY) || ''; }

  function updateFooterStatus() {
    const el = $('#footer-status');
    if (el) {
      const covers = state.games.filter(g => g.caratula).length;
      const shots = state.games.filter(g => Array.isArray(g.capturas) && g.capturas.length > 0).length;
      el.textContent = `SLOT 1 // ${state.games.length} JUEGOS · ${state.consoles.length} CONSOLAS · ${covers} CARÁTULAS · ${shots} CAPTURAS`;
    }
  }

  function updateActiveNav(hash) {
    ['#nav-home', '#nav-catalogo', '#nav-consolas', '#nav-sagas', '#nav-trade'].forEach(id => {
      $(id)?.classList.remove('nav-active');
    });
    if (hash.startsWith('#/catalogo') || hash.startsWith('#/juego/')) $('#nav-catalogo')?.classList.add('nav-active');
    else if (hash.startsWith('#/consolas')) $('#nav-consolas')?.classList.add('nav-active');
    else if (hash.startsWith('#/sagas')) $('#nav-sagas')?.classList.add('nav-active');
    else if (hash.startsWith('#/intercambiables')) $('#nav-trade')?.classList.add('nav-active');
    else if (!hash.startsWith('#/admin')) $('#nav-home')?.classList.add('nav-active');
  }

  // Filtrado y ordenamiento del catálogo
  function getFilteredGames() {
    const f = state.filters;
    const q = f.q.trim().toLowerCase();

    let list = state.games.filter(g => {
      if (f.consola !== 'ALL' && g.consola !== f.consola) return false;
      if (f.saga !== 'ALL' && g.saga !== f.saga) return false;
      if (f.region !== 'ALL' && g.region !== f.region) return false;
      if (f.idioma !== 'ALL' && g.idioma !== f.idioma) return false;
      if (f.jugadores !== 'ALL' && g.jugadores !== f.jugadores) return false;
      if (f.valoracion === '5' && g.valoracion !== 5) return false;
      if (f.valoracion === '4+' && g.valoracion < 4) return false;
      if (f.valoracion === '3+' && g.valoracion < 3) return false;
      if (f.valoracion === 'RATED' && g.valoracion <= 0) return false;
      if (f.valoracion === 'UNRATED' && g.valoracion > 0) return false;
      if (f.estadoFisico !== 'ALL' && g.estadoFisico !== f.estadoFisico) return false;
      if (f.estadoJuego !== 'ALL' && g.estadoJuego !== f.estadoJuego) return false;
      if (f.intercambiable === 'SI' && !g.intercambiable) return false;
      if (f.intercambiable === 'NO' && g.intercambiable) return false;
      if (f.edicionEspecial === 'SI' && !g.esEdicionEspecial) return false;
      if (f.edicionEspecial === 'NO' && g.esEdicionEspecial) return false;
      if (f.edicionEspecial !== 'ALL' && f.edicionEspecial !== 'SI' && f.edicionEspecial !== 'NO') {
        if (g.edicion !== f.edicionEspecial) return false;
      }
      if (f.decada !== 'ALL' && g.decada !== f.decada) return false;
      if (f.anio !== 'ALL' && String(g.anio) !== String(f.anio)) return false;

      if (q) {
        const hay = [
          g.titulo, g.tituloOriginalExcel, g.consola, g.saga, g.desarrollador,
          g.genero, g.detalle, g.edicion, g.region, g.idioma, g.jugadores, g.resena
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (f.sort) {
        case 'az': return a.titulo.localeCompare(b.titulo, 'es');
        case 'za': return b.titulo.localeCompare(a.titulo, 'es');
        case 'rating-desc': return (b.valoracion || 0) - (a.valoracion || 0) || a.titulo.localeCompare(b.titulo, 'es');
        case 'year-desc': return (b.anio || 0) - (a.anio || 0) || a.titulo.localeCompare(b.titulo);
        case 'year-asc': return (a.anio || 9999) - (b.anio || 9999) || a.titulo.localeCompare(b.titulo);
        case 'price-desc': return (b.valorCompraCLP || -1) - (a.valorCompraCLP || -1);
        case 'price-asc': return (a.valorCompraCLP ?? 999999999) - (b.valorCompraCLP ?? 999999999);
        case 'consola':
        default: {
          const ia = CONSOLES_ORDER.indexOf(a.consola);
          const ib = CONSOLES_ORDER.indexOf(b.consola);
          if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
          return a.titulo.localeCompare(b.titulo, 'es');
        }
      }
    });

    return list;
  }

  // Render carátula (dentro de .cover-stage uniforme en cards, o directa en detalle)
  function renderCoverBoxInner(g) {
    const imgOrPh = g.caratula
      ? `<img src="${esc(g.caratula)}" alt="Carátula de ${esc(g.titulo)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
         <div class="cover-placeholder" style="display:none">
           <div class="cover-ph-top">
             <span class="cover-ph-console">${esc(g.consola)}</span>
             <span class="cover-ph-year">${g.anio || '—'}</span>
           </div>
           <div class="cover-ph-title">${esc(g.titulo)}</div>
           <div class="cover-ph-footer">${esc(g.desarrollador || g.genero || '')}</div>
         </div>`
      : `<div class="cover-placeholder">
           <div class="cover-ph-top">
             <span class="cover-ph-console">${esc(g.consola)}</span>
             <span class="cover-ph-year">${g.anio || '—'}</span>
           </div>
           <div class="cover-ph-title">${esc(g.titulo)}</div>
           <div class="cover-ph-footer">${esc(g.desarrollador || g.genero || '')}</div>
         </div>`;
    return `<div class="cover-box ${consoleClass(g.consola)}">${imgOrPh}</div>`;
  }

  function renderCoverStage(g) {
    const badgesTop = `
      <div class="cover-badges-top">
        <span class="badge badge-console ${consoleClass(g.consola)}">${renderConsoleIcon(g.consola)} ${esc(g.consola)}</span>
        <span class="badge badge-region">${esc(g.region)}</span>
      </div>`;

    const bottomTags = [];
    if (g.formatoEspecial === 'Repro' || g.estadoFisico === 'Repro') bottomTags.push('<span class="badge badge-repro">Repro</span>');
    if (g.formatoEspecial === 'Solo CD' || g.estadoFisico === 'Solo CD') bottomTags.push('<span class="badge badge-solocd">Solo CD</span>');
    if (g.estadoFisico === 'Sellado') bottomTags.push('<span class="badge badge-sellado">Sellado</span>');
    if (g.esEdicionEspecial && g.edicion) bottomTags.push(`<span class="badge badge-special">${esc(g.edicion)}</span>`);
    if (g.intercambiable) bottomTags.push('<span class="badge badge-trade">Intercambio</span>');
    if (g.estadoJuego === 'Completado') bottomTags.push('<span class="badge badge-done">✓ Completado</span>');
    else if (g.estadoJuego === 'Jugando') bottomTags.push('<span class="badge badge-playing">▶ Jugando</span>');
    else if (g.estadoJuego === 'Abandonado') bottomTags.push('<span class="badge badge-dropped">✕ Abandonado</span>');

    const badgesBottom = bottomTags.length
      ? `<div class="cover-badges-bottom">${bottomTags.slice(0, 2).join('')}</div>`
      : '';

    return `
      <div class="cover-stage">
        ${badgesTop}
        ${renderCoverBoxInner(g)}
        ${badgesBottom}
      </div>
    `;
  }

  function renderGameCard(g, showPrivatePrice = true, idx = 0) {
    return `
      <article class="game-card" style="--i:${Math.min(idx, 20)}" data-slug="${esc(g.slug)}" tabindex="0" role="button" aria-label="Ver ${esc(g.titulo)}">
        ${renderCoverStage(g)}
        <div class="card-body">
          <h3 class="card-title" title="${esc(g.titulo)}">${esc(g.titulo)}</h3>
          <div class="card-meta">
            <span>${g.anio || '—'} · ${esc(g.jugadores || '')}</span>
            ${renderStarsInline(g.valoracion)}
          </div>
          ${(showPrivatePrice && state.privateMode) ? `
            <div class="card-price">
              <span>Compra:</span>
              <span>${g.valorCompraCLP !== null && g.valorCompraCLP !== undefined ? formatCLP(g.valorCompraCLP) : '—'}</span>
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }

  // =========================================================
  // VISTA 1: HOME DINÁMICO CON WIDGETS (#/)
  // =========================================================
  function pickRandomGame() {
    const pool = state.games.filter(g => g.estadoJuego === 'Pendiente');
    const source = pool.length ? pool : state.games;
    if (!source.length) return null;
    const picked = source[Math.floor(Math.random() * source.length)];
    state.rouletteGameId = picked.id;
    return picked;
  }

  function renderHome() {
    const app = $('#app');
    const total = state.games.length;
    const completed = state.games.filter(g => g.estadoJuego === 'Completado').length;
    const playingList = state.games.filter(g => g.estadoJuego === 'Jugando');
    const dropped = state.games.filter(g => g.estadoJuego === 'Abandonado').length;
    const pending = total - completed - playingList.length - dropped;
    const tradable = state.games.filter(g => g.intercambiable).length;
    const ratedList = state.games.filter(g => g.valoracion > 0).sort((a, b) => b.valoracion - a.valoracion || a.titulo.localeCompare(b.titulo, 'es'));

    const pctDone = total ? Math.round((completed / total) * 100) : 0;
    const pctPlay = total ? Math.round((playingList.length / total) * 100) : 0;
    const pctDrop = total ? Math.round((dropped / total) * 100) : 0;

    // Juego de la ruleta
    let rouletteGame = state.games.find(g => g.id === state.rouletteGameId);
    if (!rouletteGame) rouletteGame = pickRandomGame();

    // Finanzas privadas
    let financeHTML = '';
    if (state.privateMode) {
      const withBuy = state.games.filter(g => typeof g.valorCompraCLP === 'number' && !Number.isNaN(g.valorCompraCLP));
      const totalBuy = withBuy.reduce((s, g) => s + g.valorCompraCLP, 0);
      const withCurr = state.games.filter(g => typeof g.valorActualCLP === 'number' && !Number.isNaN(g.valorActualCLP));
      const totalCurr = withCurr.reduce((s, g) => s + g.valorActualCLP, 0);
      const consolesBuy = state.consoles.reduce((s, c) => s + (typeof c.valorCompraCLP === 'number' ? c.valorCompraCLP : 0), 0);
      const consolesCurr = state.consoles.reduce((s, c) => s + (typeof c.valorActualCLP === 'number' ? c.valorActualCLP : 0), 0);

      financeHTML = `
        <div class="dash-grid" style="margin-top:12px;">
          <div class="stat-card private-card">
            <span class="stat-label">🔓 Inversión Juegos (CLP)</span>
            <span class="stat-value">${formatCLP(totalBuy)}</span>
            <span class="stat-sub">${withBuy.length} de ${total} con precio</span>
          </div>
          <div class="stat-card private-card">
            <span class="stat-label">Valor Actual Juegos (CLP)</span>
            <span class="stat-value">${withCurr.length ? formatCLP(totalCurr) : 'Sin tasar'}</span>
            <span class="stat-sub">${withCurr.length} juegos tasados</span>
          </div>
          <div class="stat-card private-card">
            <span class="stat-label">Consolas: Compra / Actual</span>
            <span class="stat-value">${consolesBuy ? formatCLP(consolesBuy) : '—'}</span>
            <span class="stat-sub">Actual aprox.: <strong>${consolesCurr ? formatCLP(consolesCurr) : 'Sin tasar'}</strong></span>
          </div>
        </div>
      `;
    }

    // Distribución por consola
    const consoleCounts = {};
    state.games.forEach(g => { consoleCounts[g.consola] = (consoleCounts[g.consola] || 0) + 1; });
    const sortedConsoles = Object.entries(consoleCounts).sort((a, b) => b[1] - a[1]);
    const maxCount = sortedConsoles.length ? sortedConsoles[0][1] : 1;

    const barsHTML = sortedConsoles.map(([c, count]) => {
      const w = Math.max(6, Math.round((count / maxCount) * 100));
      return `
        <div class="bar-row ${consoleClass(c)}" data-jump-console="${esc(c)}" role="button" tabindex="0" title="Ver juegos de ${esc(c)}">
          <div class="bar-label">${renderConsoleIcon(c)} <span>${esc(c)}</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${w}%"></div></div>
          <div class="bar-val">${count}</div>
        </div>
      `;
    }).join('');

    // Top 8 sagas con más juegos
    const topSagas = SPECIAL_SAGAS
      .map(s => {
        const list = state.games.filter(g => g.saga === s.name);
        const done = list.filter(g => g.estadoJuego === 'Completado').length;
        return { ...s, count: list.length, done, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
      })
      .filter(s => s.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const topSagasHTML = topSagas.map(s => `
      <div class="top-saga-tile" data-jump-saga="${esc(s.slug)}" style="--saga-color:${s.color};" role="button" tabindex="0">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <strong style="font-size:12.5px; color:var(--text-main);">${esc(s.name)}</strong>
          <span class="mono" style="font-size:11px; font-weight:700; color:${s.color};">${s.count}</span>
        </div>
        <div class="progress-bar-track" style="height:5px; margin:7px 0 4px;">
          <div class="progress-seg-done" style="width:${s.pct}%; background:${s.color};"></div>
        </div>
        <div style="font-size:10.5px; color:var(--text-dim);">${s.done}/${s.count} completados</div>
      </div>
    `).join('');

    // Joyas / Mejor valorados
    const highlights = ratedList.length
      ? ratedList.slice(0, 6)
      : state.games.filter(g => g.estadoFisico === 'Sellado' || g.esEdicionEspecial).slice(0, 6);
    const highlightsTitle = ratedList.length ? '★ Mejor Valorados' : '✦ Piezas Destacadas (Sellados y Ed. Especiales)';

    const renderMiniRow = (g) => `
      <div class="mini-game-row" data-open-slug="${esc(g.slug)}" role="button" tabindex="0">
        <div class="mini-game-thumb">
          ${g.caratula ? `<img src="${esc(g.caratula)}" alt="${esc(g.titulo)}" loading="lazy" />` : esc(g.consola)}
        </div>
        <div class="mini-game-info">
          <div class="mini-game-title">${esc(g.titulo)}</div>
          <div class="mini-game-sub">
            <span>${esc(g.consola)} · ${g.anio || '—'}</span>
            ${renderStarsInline(g.valoracion)}
          </div>
        </div>
      </div>
    `;

    app.innerHTML = `
      <!-- PANEL HERO + KPIS -->
      <section class="ps-panel">
        <div class="home-hero">
          <div>
            <h1 class="home-hero-title">Centro de Colección PlayStation & Retro</h1>
            <p class="home-hero-sub">Resumen interactivo de tus <strong>${total} juegos</strong>, <strong>${state.consoles.length} consolas físicas</strong> y <strong>${SPECIAL_SAGAS.length} sagas especiales</strong>.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <a href="#/catalogo" class="btn-ps btn-ps-primary">▦ Abrir Catálogo Completo</a>
            <a href="#/consolas" class="btn-ps">🎮 Ver Mis Consolas</a>
          </div>
        </div>

        <div class="dash-grid">
          <div class="stat-card">
            <span class="stat-label">Total Juegos</span>
            <span class="stat-value">${total}</span>
            <span class="stat-sub">${sortedConsoles.length} plataformas</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Consolas Físicas</span>
            <span class="stat-value" style="color:var(--ps-cro)">${state.consoles.length}</span>
            <span class="stat-sub"><a href="#/consolas" style="text-decoration:underline;">Ver hardware y variantes →</a></span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Completados</span>
            <span class="stat-value" style="color:var(--ps-tri)">${completed}</span>
            <span class="stat-sub">${pctDone}% · ${playingList.length} jugando · ${dropped} aband.</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Intercambiables</span>
            <span class="stat-value" style="color:var(--ps-squ)">${tradable}</span>
            <span class="stat-sub"><a href="#/intercambiables" style="text-decoration:underline;">Vitrina compartible →</a></span>
          </div>
        </div>

        <div class="progress-wrap">
          <div class="progress-bar-track" title="Progreso global">
            <div class="progress-seg-done" style="width:${pctDone}%"></div>
            <div class="progress-seg-play" style="width:${pctPlay}%"></div>
            <div class="progress-seg-dropped" style="width:${pctDrop}%"></div>
          </div>
          <div class="progress-legend">
            <span><strong class="g-tri">●</strong> Completados: ${completed}</span>
            <span><strong class="g-cro">●</strong> Jugando: ${playingList.length}</span>
            <span><strong style="color:var(--dropped)">●</strong> Abandonados: ${dropped}</span>
            <span><strong style="color:var(--text-dim)">●</strong> Pendientes: ${pending}</span>
          </div>
        </div>

        ${financeHTML}
      </section>

      <!-- WIDGETS DINÁMICOS -->
      <div class="home-widgets-grid">
        <!-- Widget 1: Ruleta ¿Qué juego hoy? -->
        <section class="widget-panel widget-col-6">
          <div class="section-header">
            <h2 class="section-title">🎲 ¿Qué juego hoy?</h2>
            <button type="button" class="btn-ps" id="btn-reroll-roulette">↻ Elegir otro</button>
          </div>
          ${rouletteGame ? `
            <div class="roulette-card">
              <div class="roulette-thumb">
                ${rouletteGame.caratula
                  ? `<img src="${esc(rouletteGame.caratula)}" alt="${esc(rouletteGame.titulo)}" />`
                  : `<span class="mono" style="font-size:11px; color:var(--text-dim);">${esc(rouletteGame.consola)}</span>`}
              </div>
              <div class="roulette-info">
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                  <span class="badge badge-console ${consoleClass(rouletteGame.consola)}">${renderConsoleIcon(rouletteGame.consola)} ${esc(rouletteGame.consola)}</span>
                  <span class="badge">${rouletteGame.anio || '—'}</span>
                </div>
                <h3 class="roulette-title">${esc(rouletteGame.titulo)}</h3>
                <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">
                  ${esc(rouletteGame.genero || '')} · ${esc(rouletteGame.jugadores || '')} · ${esc(rouletteGame.idioma || '')}
                </p>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <a href="#/juego/${esc(rouletteGame.slug)}" class="btn-ps btn-ps-primary"><span class="g-cro" style="color:#fff">✕</span> Abrir ficha</a>
                  <button type="button" class="btn-ps" id="btn-roulette-start" data-id="${esc(rouletteGame.id)}">▶ Empezar a jugar</button>
                </div>
              </div>
            </div>
          ` : `<p class="review-empty">No hay juegos disponibles.</p>`}
        </section>

        <!-- Widget 2: Jugando Ahora -->
        <section class="widget-panel widget-col-6">
          <div class="section-header">
            <h2 class="section-title">▶ Jugando Ahora (${playingList.length})</h2>
            <a href="#/catalogo" id="link-filter-playing" style="font-size:11px; color:var(--ps-cro); text-decoration:underline; font-weight:600;">Ver en catálogo →</a>
          </div>
          ${playingList.length
            ? `<div class="mini-games-list">${playingList.slice(0, 6).map(renderMiniRow).join('')}</div>`
            : `<div class="empty-state" style="padding:24px 12px;">
                 <p style="font-size:13px;">No tienes juegos marcados como <strong>Jugando</strong> ahora mismo.</p>
                 <p style="font-size:12px; margin-top:4px;">Usa la ruleta de la izquierda o entra a cualquier ficha para marcarlo.</p>
               </div>`}
        </section>

        <!-- Widget 3: Distribución por Consola -->
        <section class="widget-panel widget-col-5">
          <div class="section-header">
            <h2 class="section-title">📊 Juegos por Plataforma</h2>
            <span class="mono" style="font-size:10px; color:var(--text-dim);">CLIC PARA FILTRAR</span>
          </div>
          <div class="bar-chart-list" id="home-bars">
            ${barsHTML}
          </div>
        </section>

        <!-- Widget 4: Top Sagas Especiales -->
        <section class="widget-panel widget-col-7">
          <div class="section-header">
            <h2 class="section-title">★ Top Sagas de tu Colección</h2>
            <a href="#/sagas" style="font-size:11px; color:var(--ps-cro); text-decoration:underline; font-weight:600;">Ver las ${SPECIAL_SAGAS.length} sagas →</a>
          </div>
          <div class="top-sagas-grid" id="home-top-sagas">
            ${topSagasHTML}
          </div>
        </section>

        <!-- Widget 5: Joyas / Mejor Valorados -->
        <section class="widget-panel widget-col-12">
          <div class="section-header">
            <h2 class="section-title">${highlightsTitle}</h2>
            <a href="#/catalogo" style="font-size:11px; color:var(--ps-cro); text-decoration:underline; font-weight:600;">Explorar todo →</a>
          </div>
          <div class="mini-games-list" id="home-highlights">
            ${highlights.map(renderMiniRow).join('')}
          </div>
        </section>
      </div>
    `;

    // Eventos del Home
    $('#btn-reroll-roulette')?.addEventListener('click', () => {
      playSfx('tick');
      pickRandomGame();
      renderHome();
    });

    $('#btn-roulette-start')?.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      const g = state.games.find(x => x.id === id);
      if (g) {
        playSfx('select');
        g.estadoJuego = 'Jugando';
        saveGames();
        pickRandomGame();
        toast(`"${g.titulo}" movido a Jugando`);
        renderHome();
      }
    });

    $('#link-filter-playing')?.addEventListener('click', (e) => {
      e.preventDefault();
      playSfx('tick');
      state.filters.estadoJuego = 'Jugando';
      state.page = 1;
      location.hash = '#/catalogo';
    });

    $('#home-bars')?.addEventListener('click', (e) => {
      const row = e.target.closest('[data-jump-console]');
      if (!row) return;
      playSfx('select');
      state.filters.consola = row.dataset.jumpConsole;
      state.page = 1;
      location.hash = '#/catalogo';
    });

    $('#home-top-sagas')?.addEventListener('click', (e) => {
      const tile = e.target.closest('[data-jump-saga]');
      if (!tile) return;
      playSfx('select');
      location.hash = `#/sagas/${tile.dataset.jumpSaga}`;
    });

    app.querySelectorAll('[data-open-slug]').forEach(el => {
      el.addEventListener('click', () => {
        playSfx('select');
        location.hash = `#/juego/${el.dataset.openSlug}`;
      });
    });
  }

  // =========================================================
  // VISTA 2: CATÁLOGO COMPLETO CON FILTROS (#/catalogo)
  // =========================================================
  function renderCatalogo() {
    const app = $('#app');
    const total = state.games.length;

    const consoleCounts = {};
    state.games.forEach(g => { consoleCounts[g.consola] = (consoleCounts[g.consola] || 0) + 1; });
    const orderedConsoles = CONSOLES_ORDER.filter(c => consoleCounts[c]);
    Object.keys(consoleCounts).forEach(c => { if (!orderedConsoles.includes(c)) orderedConsoles.push(c); });

    const consolePillsHTML = [
      `<button class="console-pill ${state.filters.consola === 'ALL' ? 'active' : ''}" data-console="ALL">Todas <span class="pill-count">${total}</span></button>`,
      ...orderedConsoles.map(c => `
        <button class="console-pill ${state.filters.consola === c ? 'active' : ''}" data-console="${esc(c)}">
          ${renderConsoleIcon(c)}
          <span>${esc(c)}</span>
          <span class="pill-count">${consoleCounts[c]}</span>
        </button>
      `)
    ].join('');

    const sagaCounts = {};
    state.games.forEach(g => { if (g.saga) sagaCounts[g.saga] = (sagaCounts[g.saga] || 0) + 1; });
    const activeSagas = SPECIAL_SAGAS.filter(s => (sagaCounts[s.name] || 0) > 0);

    const regions = [...new Set(state.games.map(g => g.region).filter(Boolean))].sort();
    const idiomas = [...new Set(state.games.map(g => g.idioma).filter(Boolean))].sort();
    const jugadoresList = [...new Set(state.games.map(g => g.jugadores).filter(Boolean))].sort();
    const estadosFis = [...new Set(state.games.map(g => g.estadoFisico).filter(Boolean))].sort();
    const ediciones = [...new Set(state.games.map(g => g.edicion).filter(Boolean))].sort();
    const decadas = [...new Set(state.games.map(g => g.decada).filter(Boolean))].sort();
    const anios = [...new Set(state.games.map(g => g.anio).filter(Boolean))].sort((a, b) => b - a);

    const filtered = getFilteredGames();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    const startIdx = (state.page - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    const cardsHTML = pageItems.length
      ? pageItems.map((g, i) => renderGameCard(g, true, i)).join('')
      : `<div class="empty-state" style="grid-column: 1 / -1;">
           <h3>Sin resultados en la Memory Card</h3>
           <p>Prueba ajustando o limpiando los filtros activos.</p>
         </div>`;

    const paginationHTML = totalPages > 1 ? `
      <div class="pagination">
        <button class="btn-ps" id="pg-prev" ${state.page <= 1 ? 'disabled' : ''}>← Anterior</button>
        <span class="page-info">Página ${state.page} de ${totalPages}</span>
        <button class="btn-ps" id="pg-next" ${state.page >= totalPages ? 'disabled' : ''}>Siguiente →</button>
      </div>
    ` : '';

    app.innerHTML = `
      <section class="ps-panel" aria-label="Filtros y búsqueda">
        <div class="section-header" style="margin-bottom:10px;">
          <h1 class="section-title"><span class="g-cro">▦</span> Catálogo de Videojuegos</h1>
          <a href="#/sagas" style="font-size:11px; color:var(--ps-cro); text-decoration:underline; font-weight:600;">Explorar por Sagas (${activeSagas.length}) →</a>
        </div>

        <!-- Consolas sin scroll (flex-wrap limpio) -->
        <div class="console-strip" id="console-strip">${consolePillsHTML}</div>

        <div class="search-row" style="margin-top:12px;">
          <div class="search-input-wrap">
            <span class="search-icon">🔍</span>
            <input id="f-search" type="search" class="ps-input" placeholder="Buscar por título, saga, desarrollador, idioma, reseña..." value="${esc(state.filters.q)}" />
          </div>
          <button id="btn-reset-filters" class="btn-ps" title="Limpiar filtros">
            <span class="g-tri">△</span> Limpiar filtros
          </button>
        </div>

        <div class="filters-bar">
          <div class="filter-group">
            <label class="field-label" for="f-saga">Saga Especial</label>
            <select id="f-saga" class="ps-select">
              <option value="ALL">Todas las sagas</option>
              ${activeSagas.map(s => `<option value="${esc(s.name)}" ${state.filters.saga === s.name ? 'selected' : ''}>${esc(s.name)} (${sagaCounts[s.name]})</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-estado-juego">Estado de progreso</label>
            <select id="f-estado-juego" class="ps-select">
              <option value="ALL" ${state.filters.estadoJuego === 'ALL' ? 'selected' : ''}>Todos</option>
              <option value="Pendiente" ${state.filters.estadoJuego === 'Pendiente' ? 'selected' : ''}>Pendientes</option>
              <option value="Jugando" ${state.filters.estadoJuego === 'Jugando' ? 'selected' : ''}>Jugando</option>
              <option value="Completado" ${state.filters.estadoJuego === 'Completado' ? 'selected' : ''}>Completados</option>
              <option value="Abandonado" ${state.filters.estadoJuego === 'Abandonado' ? 'selected' : ''}>Abandonados</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-region">Región</label>
            <select id="f-region" class="ps-select">
              <option value="ALL">Todas las regiones</option>
              ${regions.map(r => `<option value="${esc(r)}" ${state.filters.region === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-idioma">Idioma</label>
            <select id="f-idioma" class="ps-select">
              <option value="ALL">Todos los idiomas</option>
              ${idiomas.map(id => `<option value="${esc(id)}" ${state.filters.idioma === id ? 'selected' : ''}>${esc(id)}</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-jugadores">Jugadores</label>
            <select id="f-jugadores" class="ps-select">
              <option value="ALL">Todos</option>
              ${jugadoresList.map(j => `<option value="${esc(j)}" ${state.filters.jugadores === j ? 'selected' : ''}>${esc(j)}</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-valoracion">Valoración</label>
            <select id="f-valoracion" class="ps-select">
              <option value="ALL" ${state.filters.valoracion === 'ALL' ? 'selected' : ''}>Todas</option>
              <option value="5" ${state.filters.valoracion === '5' ? 'selected' : ''}>★★★★★ (5)</option>
              <option value="4+" ${state.filters.valoracion === '4+' ? 'selected' : ''}>★★★★☆ (4+)</option>
              <option value="3+" ${state.filters.valoracion === '3+' ? 'selected' : ''}>★★★☆☆ (3+)</option>
              <option value="RATED" ${state.filters.valoracion === 'RATED' ? 'selected' : ''}>Solo valorados</option>
              <option value="UNRATED" ${state.filters.valoracion === 'UNRATED' ? 'selected' : ''}>Sin valorar</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-estado-fis">Estado físico</label>
            <select id="f-estado-fis" class="ps-select">
              <option value="ALL">Todos los estados</option>
              ${estadosFis.map(e => `<option value="${esc(e)}" ${state.filters.estadoFisico === e ? 'selected' : ''}>${esc(e)}</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-intercambiable">Intercambiable</label>
            <select id="f-intercambiable" class="ps-select">
              <option value="ALL" ${state.filters.intercambiable === 'ALL' ? 'selected' : ''}>Todos</option>
              <option value="SI" ${state.filters.intercambiable === 'SI' ? 'selected' : ''}>Solo intercambiables</option>
              <option value="NO" ${state.filters.intercambiable === 'NO' ? 'selected' : ''}>No intercambiables</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-edicion">Edición especial</label>
            <select id="f-edicion" class="ps-select">
              <option value="ALL" ${state.filters.edicionEspecial === 'ALL' ? 'selected' : ''}>Todas</option>
              <option value="SI" ${state.filters.edicionEspecial === 'SI' ? 'selected' : ''}>Solo especiales</option>
              <option value="NO" ${state.filters.edicionEspecial === 'NO' ? 'selected' : ''}>Solo estándar</option>
              ${ediciones.map(ed => `<option value="${esc(ed)}" ${state.filters.edicionEspecial === ed ? 'selected' : ''}>${esc(ed)}</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-decada">Década</label>
            <select id="f-decada" class="ps-select">
              <option value="ALL">Todas</option>
              ${decadas.map(d => `<option value="${esc(d)}" ${state.filters.decada === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-anio">Año</label>
            <select id="f-anio" class="ps-select">
              <option value="ALL">Todos</option>
              ${anios.map(y => `<option value="${y}" ${String(state.filters.anio) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
          </div>

          <div class="filter-group">
            <label class="field-label" for="f-sort">Ordenar por</label>
            <select id="f-sort" class="ps-select">
              <option value="consola" ${state.filters.sort === 'consola' ? 'selected' : ''}>Consola + A-Z</option>
              <option value="az" ${state.filters.sort === 'az' ? 'selected' : ''}>Título (A → Z)</option>
              <option value="za" ${state.filters.sort === 'za' ? 'selected' : ''}>Título (Z → A)</option>
              <option value="rating-desc" ${state.filters.sort === 'rating-desc' ? 'selected' : ''}>Valoración (Mayor)</option>
              <option value="year-desc" ${state.filters.sort === 'year-desc' ? 'selected' : ''}>Año (Más reciente)</option>
              <option value="year-asc" ${state.filters.sort === 'year-asc' ? 'selected' : ''}>Año (Más antiguo)</option>
              ${state.privateMode ? `
                <option value="price-desc" ${state.filters.sort === 'price-desc' ? 'selected' : ''}>Precio CLP (Mayor)</option>
                <option value="price-asc" ${state.filters.sort === 'price-asc' ? 'selected' : ''}>Precio CLP (Menor)</option>
              ` : ''}
            </select>
          </div>
        </div>
      </section>

      <div class="results-meta">
        <span>Mostrando <strong class="mono">${filtered.length}</strong> de <strong class="mono">${total}</strong> juegos</span>
        <div class="view-toggle-group">
          <button class="btn-ps ${state.viewMode === 'grid' ? 'active-view' : ''}" id="btn-view-grid" title="Vista Galería">▦ Galería</button>
          <button class="btn-ps ${state.viewMode === 'shelf' ? 'active-view' : ''}" id="btn-view-shelf" title="Vista Estantería compacta">▤ Estantería</button>
          ${state.privateMode ? `<button class="btn-ps btn-ps-primary" id="btn-quick-add">+ Agregar juego</button>` : ''}
        </div>
      </div>

      <section class="games-grid ${state.viewMode === 'shelf' ? 'shelf-mode' : ''}" id="games-grid" aria-label="Galería de juegos">
        ${cardsHTML}
      </section>

      ${paginationHTML}
    `;

    bindCatalogoEvents();
  }

  function bindCatalogoEvents() {
    $('#console-strip')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.console-pill');
      if (!btn) return;
      playSfx('tick');
      state.filters.consola = btn.dataset.console;
      state.page = 1;
      renderCatalogo();
    });

    const searchInput = $('#f-search');
    if (searchInput) {
      let timer;
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          state.filters.q = searchInput.value;
          state.page = 1;
          renderCatalogo();
          const newInput = $('#f-search');
          if (newInput) {
            newInput.focus();
            newInput.setSelectionRange(newInput.value.length, newInput.value.length);
          }
        }, 160);
      });
    }

    const bindSelect = (id, key) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('change', () => {
        playSfx('tick');
        state.filters[key] = el.value;
        state.page = 1;
        renderCatalogo();
      });
    };
    bindSelect('#f-saga', 'saga');
    bindSelect('#f-region', 'region');
    bindSelect('#f-idioma', 'idioma');
    bindSelect('#f-jugadores', 'jugadores');
    bindSelect('#f-valoracion', 'valoracion');
    bindSelect('#f-estado-fis', 'estadoFisico');
    bindSelect('#f-estado-juego', 'estadoJuego');
    bindSelect('#f-intercambiable', 'intercambiable');
    bindSelect('#f-edicion', 'edicionEspecial');
    bindSelect('#f-decada', 'decada');
    bindSelect('#f-anio', 'anio');
    bindSelect('#f-sort', 'sort');

    $('#btn-reset-filters')?.addEventListener('click', () => {
      playSfx('back');
      state.filters = {
        q: '', consola: 'ALL', saga: 'ALL', region: 'ALL', idioma: 'ALL',
        jugadores: 'ALL', valoracion: 'ALL', estadoFisico: 'ALL',
        estadoJuego: 'ALL', intercambiable: 'ALL', edicionEspecial: 'ALL',
        decada: 'ALL', anio: 'ALL', sort: 'consola'
      };
      state.page = 1;
      renderCatalogo();
      toast('Filtros restablecidos');
    });

    $('#btn-view-grid')?.addEventListener('click', () => {
      playSfx('tick');
      state.viewMode = 'grid';
      localStorage.setItem(VIEW_KEY, 'grid');
      renderCatalogo();
    });

    $('#btn-view-shelf')?.addEventListener('click', () => {
      playSfx('tick');
      state.viewMode = 'shelf';
      localStorage.setItem(VIEW_KEY, 'shelf');
      renderCatalogo();
    });

    $('#btn-quick-add')?.addEventListener('click', () => {
      playSfx('select');
      state.editingId = null;
      state.adminTab = 'form';
      location.hash = '#/admin';
    });

    $('#games-grid')?.addEventListener('click', (e) => {
      const card = e.target.closest('.game-card');
      if (!card) return;
      playSfx('select');
      location.hash = `#/juego/${card.dataset.slug}`;
    });

    $('#games-grid')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('.game-card');
        if (card) {
          e.preventDefault();
          playSfx('select');
          location.hash = `#/juego/${card.dataset.slug}`;
        }
      }
    });

    $('#pg-prev')?.addEventListener('click', () => {
      if (state.page > 1) {
        playSfx('tick');
        state.page--;
        renderCatalogo();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
    $('#pg-next')?.addEventListener('click', () => {
      playSfx('tick');
      state.page++;
      renderCatalogo();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // =========================================================
  // VISTA 3: MIS CONSOLAS FÍSICAS (#/consolas)
  // =========================================================
  function renderConsolas() {
    const app = $('#app');
    const editingHw = state.editingConsoleId
      ? state.consoles.find(c => c.id === state.editingConsoleId)
      : null;

    const hwCardsHTML = state.consoles.map(c => {
      const gameCount = state.games.filter(g => g.consola === c.plataforma).length;
      return `
        <article class="console-hw-card ${consoleClass(c.plataforma)}">
          <div class="hw-head">
            <div class="hw-title-wrap">
              <div class="hw-icon-badge">${renderConsoleIcon(c.plataforma)}</div>
              <div>
                <h2 class="hw-name">${esc(c.nombre)}</h2>
                <div class="hw-variant">${esc(c.variante || '')}</div>
              </div>
            </div>
            <span class="badge badge-console ${consoleClass(c.plataforma)}">${c.anio || '—'}</span>
          </div>

          ${c.foto ? `<div class="hw-photo"><img src="${esc(c.foto)}" alt="${esc(c.nombre)}" loading="lazy" onerror="this.parentElement.style.display='none';" /></div>` : ''}

          <div class="hw-specs">
            <div class="hw-spec-cell">
              <div class="hw-spec-k">Modelo / Revisión</div>
              <div class="hw-spec-v mono">${esc(c.modeloRevision || '—')}</div>
            </div>
            <div class="hw-spec-cell">
              <div class="hw-spec-k">Color / Variante</div>
              <div class="hw-spec-v">${esc(c.color || '—')}</div>
            </div>
            <div class="hw-spec-cell full">
              <div class="hw-spec-k">Qué la diferencia de otras versiones</div>
              <div class="hw-spec-v" style="font-weight:500;">${esc(c.diferenciador || '—')}</div>
            </div>
            <div class="hw-spec-cell">
              <div class="hw-spec-k">Almacenamiento / Mods</div>
              <div class="hw-spec-v">${esc(c.almacenamientoMods || '—')}</div>
            </div>
            <div class="hw-spec-cell">
              <div class="hw-spec-k">Estado y Caja</div>
              <div class="hw-spec-v">${esc(c.cajaEstado || '—')}</div>
            </div>
            <div class="hw-spec-cell full">
              <div class="hw-spec-k">Accesorios incluidos</div>
              <div class="hw-spec-v">${esc(c.accesorios || '—')}</div>
            </div>
            ${c.notas ? `
              <div class="hw-spec-cell full">
                <div class="hw-spec-k">Notas personales</div>
                <div class="hw-spec-v" style="font-weight:400;">${esc(c.notas)}</div>
              </div>` : ''}
          </div>

          <div class="hw-footer">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              ${gameCount > 0
                ? `<button type="button" class="btn-ps" data-hw-games="${esc(c.plataforma)}">Ver ${gameCount} juegos →</button>`
                : `<span class="mono" style="font-size:11px; color:var(--text-dim);">Sin juegos físicos listados</span>`}
              ${state.privateMode ? `
                <div class="mono" style="font-size:11px; display:flex; gap:10px; flex-wrap:wrap;">
                  <span style="color:var(--ps-tri); font-weight:700;">Compra: ${c.valorCompraCLP !== null && c.valorCompraCLP !== undefined ? formatCLP(c.valorCompraCLP) : '—'}</span>
                  <span style="color:var(--ps-cro); font-weight:700;">Actual: ${c.valorActualCLP !== null && c.valorActualCLP !== undefined ? formatCLP(c.valorActualCLP) : '—'}</span>
                </div>` : ''}
            </div>
            ${state.privateMode ? `
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn-ps btn-ps-primary" data-hw-edit="${esc(c.id)}">✎ Editar</button>
                <button type="button" class="btn-ps btn-ps-danger" data-hw-del="${esc(c.id)}">🗑</button>
              </div>` : ''}
          </div>
        </article>
      `;
    }).join('');

    const formPanelHTML = (state.privateMode && (state.editingConsoleId === '__NEW__' || editingHw)) ? `
      <section class="ps-panel" id="hw-form-panel" style="border-color:var(--ps-cro);">
        <h2 class="section-title" style="margin-bottom:14px;">${editingHw ? `✎ Editando: ${esc(editingHw.nombre)}` : '+ Agregar Nueva Consola'}</h2>
        <form id="hw-form">
          <div class="form-grid">
            <div class="filter-group">
              <label class="field-label" for="hw-nombre">Nombre de la consola *</label>
              <input id="hw-nombre" class="ps-input" required value="${esc(editingHw?.nombre || '')}" placeholder="Ej: PlayStation 1 (PS1 Fat)" />
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-plataforma">Plataforma asociada</label>
              <select id="hw-plataforma" class="ps-select">
                ${CONSOLES_ORDER.map(p => `<option value="${p}" ${(editingHw?.plataforma || 'PS1') === p ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-variante">Versión / Formato</label>
              <input id="hw-variante" class="ps-input" value="${esc(editingHw?.variante || '')}" placeholder="Ej: PS1 Grande (Fat) / Slim / OLED" />
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-modelo">Modelo / Revisión exacta</label>
              <input id="hw-modelo" class="ps-input" value="${esc(editingHw?.modeloRevision || '')}" placeholder="Ej: SCPH-5501, SNS-001 1CHIP, HAC-001" />
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-color">Color / Edición</label>
              <input id="hw-color" class="ps-input" value="${esc(editingHw?.color || '')}" placeholder="Gris clásico, Piano Black..." />
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-anio">Año</label>
              <input id="hw-anio" type="number" class="ps-input" value="${esc(editingHw?.anio || '')}" placeholder="1995" />
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-mods">Almacenamiento / Mods</label>
              <input id="hw-mods" class="ps-input" value="${esc(editingHw?.almacenamientoMods || '')}" placeholder="SSD 1TB, CFW, FreeMcBoot..." />
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-estado">Estado y Caja</label>
              <input id="hw-estado" class="ps-input" value="${esc(editingHw?.cajaEstado || '')}" placeholder="Completa en caja / Suelta..." />
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-precio">Valor Compra (CLP)</label>
              <input id="hw-precio" type="number" step="500" class="ps-input" value="${esc(editingHw?.valorCompraCLP ?? '')}" placeholder="Ej: 85000" />
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-actual">Valor Actual Aprox. (CLP)</label>
              <input id="hw-actual" type="number" step="500" class="ps-input" value="${esc(editingHw?.valorActualCLP ?? '')}" placeholder="Ej: 120000" />
            </div>
            <div class="filter-group">
              <label class="field-label" for="hw-foto">Foto (URL o img/consola.jpg)</label>
              <input id="hw-foto" class="ps-input" value="${esc(editingHw?.foto || '')}" placeholder="img/ps1-fat.jpg" />
            </div>
          </div>

          <div class="form-grid" style="margin-top:12px;">
            <div class="filter-group" style="grid-column: 1 / -1;">
              <label class="field-label" for="hw-dif">Diferenciador clave frente a otras revisiones</label>
              <textarea id="hw-dif" rows="2" class="ps-textarea" placeholder="Qué distingue exactamente a esta revisión (salidas de video, chip, pantalla, lector, etc.)">${esc(editingHw?.diferenciador || '')}</textarea>
            </div>
            <div class="filter-group" style="grid-column: 1 / -1;">
              <label class="field-label" for="hw-acc">Accesorios incluidos</label>
              <input id="hw-acc" class="ps-input" value="${esc(editingHw?.accesorios || '')}" placeholder="Controles, Memory Cards, cables..." />
            </div>
            <div class="filter-group" style="grid-column: 1 / -1;">
              <label class="field-label" for="hw-notas">Notas personales</label>
              <textarea id="hw-notas" rows="2" class="ps-textarea">${esc(editingHw?.notas || '')}</textarea>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn-ps btn-ps-success">Guardar consola</button>
            <button type="button" class="btn-ps" id="btn-cancel-hw">Cancelar</button>
          </div>
        </form>
      </section>
    ` : '';

    app.innerHTML = `
      <section class="ps-panel">
        <div class="trade-hero">
          <div>
            <h1 class="trade-hero-title">🎮 Mis Consolas Físicas (${state.consoles.length})</h1>
            <p style="color:var(--text-muted); font-size:13px;">
              Registro de tu hardware con las diferencias exactas de cada revisión, modelo, almacenamiento y accesorios.
            </p>
          </div>
          ${state.privateMode
            ? `<button type="button" class="btn-ps btn-ps-primary" id="btn-add-hw">+ Agregar consola</button>`
            : `<span class="mono" style="font-size:11px; color:var(--text-dim);">Desbloquea Modo Privado para editar</span>`}
        </div>
      </section>

      ${formPanelHTML}

      <section class="consoles-grid" id="consoles-grid">
        ${hwCardsHTML}
      </section>
    `;

    $('#btn-add-hw')?.addEventListener('click', () => {
      playSfx('select');
      state.editingConsoleId = '__NEW__';
      renderConsolas();
      $('#hw-form-panel')?.scrollIntoView({ behavior: 'smooth' });
    });

    $('#btn-cancel-hw')?.addEventListener('click', () => {
      playSfx('back');
      state.editingConsoleId = null;
      renderConsolas();
    });

    $('#hw-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      playSfx('select');
      const data = {
        nombre: $('#hw-nombre').value.trim(),
        plataforma: $('#hw-plataforma').value,
        variante: $('#hw-variante').value.trim(),
        modeloRevision: $('#hw-modelo').value.trim(),
        color: $('#hw-color').value.trim(),
        anio: $('#hw-anio').value ? parseInt($('#hw-anio').value, 10) : null,
        almacenamientoMods: $('#hw-mods').value.trim(),
        cajaEstado: $('#hw-estado').value.trim(),
        valorCompraCLP: $('#hw-precio').value !== '' ? parseInt($('#hw-precio').value, 10) : null,
        valorActualCLP: $('#hw-actual').value !== '' ? parseInt($('#hw-actual').value, 10) : null,
        foto: $('#hw-foto').value.trim(),
        diferenciador: $('#hw-dif').value.trim(),
        accesorios: $('#hw-acc').value.trim(),
        notas: $('#hw-notas').value.trim()
      };
      if (editingHw) {
        Object.assign(editingHw, data);
        toast('Consola actualizada');
      } else {
        state.consoles.push({ id: `hw-${Date.now()}`, ...data });
        toast('Consola agregada');
      }
      saveConsoles();
      state.editingConsoleId = null;
      renderConsolas();
    });

    $('#consoles-grid')?.addEventListener('click', (e) => {
      const btnGames = e.target.closest('[data-hw-games]');
      if (btnGames) {
        playSfx('select');
        state.filters.consola = btnGames.dataset.hwGames;
        state.page = 1;
        location.hash = '#/catalogo';
        return;
      }
      const btnEdit = e.target.closest('[data-hw-edit]');
      if (btnEdit) {
        playSfx('tick');
        state.editingConsoleId = btnEdit.dataset.hwEdit;
        renderConsolas();
        $('#hw-form-panel')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      const btnDel = e.target.closest('[data-hw-del]');
      if (btnDel) {
        const hw = state.consoles.find(x => x.id === btnDel.dataset.hwDel);
        if (hw && confirm(`¿Eliminar "${hw.nombre}" de tu lista de consolas?`)) {
          playSfx('back');
          state.consoles = state.consoles.filter(x => x.id !== hw.id);
          saveConsoles();
          toast('Consola eliminada');
          renderConsolas();
        }
      }
    });
  }

  // =========================================================
  // VISTA 4: SAGAS ESPECIALES (#/sagas y #/sagas/slug)
  // =========================================================
  function renderSagas(selectedSlug = '') {
    const app = $('#app');

    if (selectedSlug) {
      const sagaObj = SPECIAL_SAGAS.find(s => s.slug === selectedSlug);
      if (!sagaObj) {
        location.hash = '#/sagas';
        return;
      }
      const sagaGames = state.games
        .filter(g => g.saga === sagaObj.name)
        .sort((a, b) => (a.anio || 9999) - (b.anio || 9999) || a.titulo.localeCompare(b.titulo, 'es'));
      const done = sagaGames.filter(g => g.estadoJuego === 'Completado').length;
      const pct = sagaGames.length ? Math.round((done / sagaGames.length) * 100) : 0;

      app.innerHTML = `
        <div class="detail-nav">
          <a href="#/sagas" class="btn-ps"><span class="g-cir">○</span> Todas las Sagas</a>
          <a href="#/catalogo" class="btn-ps">Ir al catálogo completo</a>
        </div>

        <section class="ps-panel" style="border-top: 4px solid ${sagaObj.color};">
          <div class="trade-hero">
            <div>
              <h1 class="trade-hero-title">★ Saga: ${esc(sagaObj.name)}</h1>
              <p style="color:var(--text-muted); font-size:13px;">
                <strong class="mono">${sagaGames.length}</strong> título(s) en tu colección · <strong class="mono">${done}</strong> completado(s) (${pct}%) — ordenados cronológicamente.
              </p>
            </div>
          </div>
          <div class="progress-wrap" style="margin-top:12px;">
            <div class="progress-bar-track">
              <div class="progress-seg-done" style="width:${pct}%; background:${sagaObj.color};"></div>
            </div>
          </div>
        </section>

        <section class="games-grid ${state.viewMode === 'shelf' ? 'shelf-mode' : ''}" id="saga-games-grid">
          ${sagaGames.map((g, i) => renderGameCard(g, true, i)).join('')}
        </section>
      `;

      $('#saga-games-grid')?.addEventListener('click', (e) => {
        const card = e.target.closest('.game-card');
        if (!card) return;
        playSfx('select');
        location.hash = `#/juego/${card.dataset.slug}`;
      });
      return;
    }

    // Vista índice de todas las sagas con juegos
    const populatedSagas = SPECIAL_SAGAS
      .map(s => {
        const list = state.games.filter(g => g.saga === s.name).sort((a, b) => (a.anio || 9999) - (b.anio || 9999));
        return { ...s, list };
      })
      .filter(s => s.list.length > 0)
      .sort((a, b) => b.list.length - a.list.length);

    const totalInSagas = populatedSagas.reduce((sum, s) => sum + s.list.length, 0);

    const sagaCardsHTML = populatedSagas.map(s => {
      const done = s.list.filter(g => g.estadoJuego === 'Completado').length;
      const pct = Math.round((done / s.list.length) * 100);
      const consoles = [...new Set(s.list.map(g => g.consola))];
      const thumbs = s.list.slice(0, 5).map(g => `
        <div class="saga-mini-thumb" title="${esc(g.titulo)}">
          ${g.caratula ? `<img src="${esc(g.caratula)}" alt="${esc(g.titulo)}" loading="lazy" />` : esc(g.consola)}
        </div>
      `).join('');

      return `
        <article class="saga-card" data-saga-slug="${esc(s.slug)}" style="--saga-color:${s.color};" tabindex="0" role="button">
          <div class="saga-card-head">
            <h2 class="saga-card-title">${esc(s.name)}</h2>
            <span class="saga-card-count">${s.list.length}</span>
          </div>
          <div class="saga-card-thumbs">${thumbs}</div>
          <div class="progress-bar-track" style="height:6px;">
            <div class="progress-seg-done" style="width:${pct}%; background:${s.color};"></div>
          </div>
          <div class="saga-card-meta">
            <span>${done}/${s.list.length} completados (${pct}%)</span>
            <span class="mono">${consoles.length} consolas</span>
          </div>
        </article>
      `;
    }).join('');

    app.innerHTML = `
      <section class="ps-panel">
        <h1 class="trade-hero-title">★ Agrupación por Sagas Especiales (${populatedSagas.length})</h1>
        <p style="color:var(--text-muted); font-size:13px;">
          Tus franquicias principales reunidas a través de todas las consolas (<strong class="mono">${totalInSagas}</strong> juegos agrupados).
        </p>
      </section>

      <section class="sagas-grid" id="sagas-grid">
        ${sagaCardsHTML}
      </section>
    `;

    $('#sagas-grid')?.addEventListener('click', (e) => {
      const card = e.target.closest('.saga-card');
      if (!card) return;
      playSfx('select');
      location.hash = `#/sagas/${card.dataset.sagaSlug}`;
    });
  }

  // =========================================================
  // VISTA 5: VITRINA COMPARTIBLE DE INTERCAMBIABLES (#/intercambiables)
  // =========================================================
  function renderTradables() {
    const app = $('#app');
    const tradables = state.games
      .filter(g => g.intercambiable)
      .sort((a, b) => {
        const ia = CONSOLES_ORDER.indexOf(a.consola);
        const ib = CONSOLES_ORDER.indexOf(b.consola);
        if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        return a.titulo.localeCompare(b.titulo, 'es');
      });

    const cardsHTML = tradables.length
      ? tradables.map((g, i) => renderGameCard(g, false, i)).join('')
      : `<div class="empty-state" style="grid-column: 1 / -1;">
           <h3>Aún no hay juegos marcados como intercambiables</h3>
           <p>Entra a la ficha de cualquier juego y activa "Marcar como Intercambiable" para mostrarlo aquí.</p>
         </div>`;

    app.innerHTML = `
      <section class="ps-panel">
        <div class="trade-hero">
          <div>
            <h1 class="trade-hero-title">⇄ Juegos Disponibles para Intercambio</h1>
            <p style="color:var(--text-muted); font-size:13px;">
              Vitrina pública sin precios privados. Actualmente hay <strong class="mono">${tradables.length}</strong> título(s) disponible(s).
            </p>
          </div>
          <div class="trade-actions">
            <button class="btn-ps btn-ps-primary" id="btn-copy-trade-text" ${!tradables.length ? 'disabled' : ''}>📋 Copiar lista (WhatsApp)</button>
            <button class="btn-ps" id="btn-copy-trade-link">🔗 Copiar enlace</button>
          </div>
        </div>
      </section>

      <section class="games-grid ${state.viewMode === 'shelf' ? 'shelf-mode' : ''}" id="trade-grid" aria-label="Juegos intercambiables">
        ${cardsHTML}
      </section>
    `;

    $('#trade-grid')?.addEventListener('click', (e) => {
      const card = e.target.closest('.game-card');
      if (!card) return;
      playSfx('select');
      location.hash = `#/juego/${card.dataset.slug}`;
    });

    $('#btn-copy-trade-text')?.addEventListener('click', () => {
      playSfx('select');
      const grouped = {};
      tradables.forEach(g => {
        if (!grouped[g.consola]) grouped[g.consola] = [];
        grouped[g.consola].push(g);
      });
      const lines = ['🎮 *JUEGOS DISPONIBLES PARA INTERCAMBIO*', ''];
      Object.keys(grouped).forEach(consoleName => {
        lines.push(`*${consoleName}* (${grouped[consoleName].length})`);
        grouped[consoleName].forEach(g => {
          const extras = [g.region, g.idioma, g.edicion, g.detalle || g.estadoFisico].filter(Boolean).join(' · ');
          lines.push(`• ${g.titulo}${extras ? ` (${extras})` : ''}`);
        });
        lines.push('');
      });
      copyText(lines.join('\n').trim(), 'Lista copiada para WhatsApp / grupos');
    });

    $('#btn-copy-trade-link')?.addEventListener('click', () => {
      playSfx('select');
      const url = `${location.origin}${location.pathname}#/intercambiables`;
      copyText(url, 'Enlace de Intercambiables copiado');
    });
  }

  // =========================================================
  // VISTA 6: PÁGINA DEDICADA POR JUEGO (#/juego/slug)
  // =========================================================
  function renderGameDetail(slug) {
    const app = $('#app');
    const game = state.games.find(g => g.slug === slug);
    if (!game) {
      app.innerHTML = `
        <div class="ps-panel empty-state">
          <h3>Juego no encontrado</h3>
          <p>El título solicitado no existe en tu colección.</p>
          <a href="#/catalogo" class="btn-ps btn-ps-primary" style="margin-top:14px;">← Volver al catálogo</a>
        </div>
      `;
      return;
    }

    const sameConsole = state.games
      .filter(g => g.consola === game.consola)
      .sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
    const idx = sameConsole.findIndex(g => g.id === game.id);
    const prevGame = idx > 0 ? sameConsole[idx - 1] : null;
    const nextGame = idx < sameConsole.length - 1 ? sameConsole[idx + 1] : null;

    const sagaObj = SPECIAL_SAGAS.find(s => s.name === game.saga);

    const badges = [
      `<span class="badge badge-console ${consoleClass(game.consola)}">${renderConsoleIcon(game.consola)} ${esc(game.consola)}</span>`,
      `<span class="badge badge-region">${esc(game.region)}</span>`,
      `<span class="badge">${esc(game.estadoFisico)}</span>`
    ];
    if (sagaObj) {
      badges.push(`<a href="#/sagas/${esc(sagaObj.slug)}" class="badge badge-saga" style="background:${sagaObj.color};">★ ${esc(sagaObj.name)}</a>`);
    }
    if (game.formatoEspecial === 'Repro') badges.push('<span class="badge badge-repro">Repro</span>');
    if (game.formatoEspecial === 'Solo CD') badges.push('<span class="badge badge-solocd">Solo CD</span>');
    if (game.edicion) badges.push(`<span class="badge badge-special">${esc(game.edicion)}</span>`);
    if (game.intercambiable) badges.push('<span class="badge badge-trade">Intercambiable</span>');

    const starsHTML = [1, 2, 3, 4, 5].map(n => `
      <button type="button" class="star-btn ${game.valoracion >= n ? 'filled' : ''}" data-star="${n}" aria-label="Valorar con ${n} estrellas">★</button>
    `).join('');

    const shots = Array.isArray(game.capturas) ? game.capturas.filter(Boolean) : [];
    const screenshotsHTML = shots.length
      ? `<div class="screenshots-section">
           <div class="section-header" style="margin-bottom:4px;">
             <h2 class="section-title">📷 Capturas del Juego (${shots.length})</h2>
           </div>
           <div class="screenshots-grid" id="screenshots-grid">
             ${shots.map((url, i) => `
               <button type="button" class="screenshot-thumb" data-shot-idx="${i}" title="Ampliar captura ${i + 1}">
                 <img src="${esc(url)}" alt="Captura ${i + 1} de ${esc(game.titulo)}" loading="lazy" />
               </button>
             `).join('')}
           </div>
         </div>`
      : (state.privateMode
          ? `<div class="screenshots-section">
               <div class="section-header" style="margin-bottom:4px;">
                 <h2 class="section-title">📷 Capturas del Juego</h2>
                 <button class="btn-ps" id="btn-fetch-shots-empty">✨ Descargar capturas (RAWG)</button>
               </div>
               <p class="review-empty">Sin capturas cargadas aún. Puedes descargarlas desde RAWG o agregarlas en Editar ficha.</p>
             </div>`
          : '');

    let financeBlock = '';
    if (state.privateMode) {
      const hasBuy = typeof game.valorCompraCLP === 'number' && !Number.isNaN(game.valorCompraCLP);
      const hasCurr = typeof game.valorActualCLP === 'number' && !Number.isNaN(game.valorActualCLP);
      const diff = (hasBuy && hasCurr) ? (game.valorActualCLP - game.valorCompraCLP) : null;
      const pcQuery = encodeURIComponent(`${game.titulo} ${game.consola}`);
      const pcUrl = `https://www.pricecharting.com/search-products?q=${pcQuery}&type=prices`;

      financeBlock = `
        <div class="finance-panel">
          <div class="section-header" style="margin-bottom:6px;">
            <span class="section-title" style="color:var(--ps-tri);">🔓 Información Privada (CLP)</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <a href="${pcUrl}" target="_blank" rel="noopener noreferrer" class="btn-ps btn-ps-pricecharting" title="Consultar precio de mercado en PriceCharting">
                📈 PriceCharting
              </a>
              <button class="btn-ps" id="btn-fetch-single-cover">🖼 Carátula + Capturas (RAWG)</button>
              <button class="btn-ps btn-ps-primary" id="btn-edit-game">✎ Editar ficha</button>
              <button class="btn-ps btn-ps-danger" id="btn-delete-game">🗑 Eliminar</button>
            </div>
          </div>
          <div class="finance-grid">
            <div class="spec-item">
              <div class="spec-key">Valor Compra</div>
              <div class="spec-val mono" style="color:var(--ps-tri)">${hasBuy ? formatCLP(game.valorCompraCLP) : 'No registrado'}</div>
            </div>
            <div class="spec-item">
              <div class="spec-key">Valor Actual Aprox.</div>
              <div class="spec-val mono">${hasCurr ? formatCLP(game.valorActualCLP) : 'No tasado'}</div>
            </div>
            <div class="spec-item">
              <div class="spec-key">Diferencia / Plusvalía</div>
              <div class="spec-val mono" style="color:${diff > 0 ? 'var(--ps-tri)' : diff < 0 ? 'var(--ps-cir)' : 'var(--text-muted)'}">
                ${diff !== null ? (diff >= 0 ? '+' : '') + formatCLP(diff) : '—'}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    app.innerHTML = `
      <div class="detail-nav">
        <a href="#/catalogo" class="btn-ps"><span class="g-cir">○</span> Volver al catálogo</a>
        <div style="display:flex; gap:8px;">
          ${prevGame ? `<a href="#/juego/${esc(prevGame.slug)}" class="btn-ps">← ${esc(prevGame.titulo.slice(0, 22))}${prevGame.titulo.length > 22 ? '…' : ''}</a>` : ''}
          ${nextGame ? `<a href="#/juego/${esc(nextGame.slug)}" class="btn-ps">${esc(nextGame.titulo.slice(0, 22))}${nextGame.titulo.length > 22 ? '…' : ''} →</a>` : ''}
        </div>
      </div>

      <article class="ps-panel">
        <div class="detail-layout">
          <div class="detail-cover-wrap">
            ${renderCoverBoxInner(game)}
          </div>

          <div>
            <h1 class="detail-title">${esc(game.titulo)}</h1>
            <div class="detail-badges">${badges.join('')}</div>

            <!-- Controles rápidos: Progreso (con Abandonado), Valoración y Intercambio -->
            <div class="quick-controls">
              <div>
                <div class="field-label" style="margin-bottom:6px;">Estado de progreso</div>
                <div class="status-btn-group">
                  ${GAME_STATUSES.map(st => `
                    <button class="status-chip ${game.estadoJuego === st ? 'active-' + st : ''}" data-status="${st}">${st}</button>
                  `).join('')}
                </div>
              </div>

              <div>
                <div class="field-label" style="margin-bottom:4px;">Tu valoración (${game.valoracion ? game.valoracion + '/5' : 'Sin valorar'})</div>
                <div class="star-rating" id="star-rating">
                  ${starsHTML}
                  ${game.valoracion > 0 ? `<button type="button" class="star-clear-btn" id="btn-clear-star">Quitar</button>` : ''}
                </div>
              </div>

              <div style="margin-left:auto;">
                <div class="field-label" style="margin-bottom:6px;">Intercambio</div>
                <button id="btn-toggle-trade" class="status-chip ${game.intercambiable ? 'active-trade' : ''}">
                  ${game.intercambiable ? '✓ Marcado como Intercambiable' : 'Marcar como Intercambiable'}
                </button>
              </div>
            </div>

            <!-- Ficha técnica -->
            <div class="detail-specs">
              <div class="spec-item"><div class="spec-key">Consola</div><div class="spec-val" style="display:flex; align-items:center; gap:6px;">${renderConsoleIcon(game.consola)} ${esc(game.consola)}</div></div>
              <div class="spec-item"><div class="spec-key">Año / Década</div><div class="spec-val mono">${game.anio || '—'} (${esc(game.decada || '—')})</div></div>
              <div class="spec-item"><div class="spec-key">Cantidad de Jugadores</div><div class="spec-val">${esc(game.jugadores || '1 Jugador')}</div></div>
              <div class="spec-item"><div class="spec-key">Idioma</div><div class="spec-val">${esc(game.idioma || '—')}</div></div>
              <div class="spec-item"><div class="spec-key">Región</div><div class="spec-val mono">${esc(game.region)}</div></div>
              <div class="spec-item"><div class="spec-key">Género</div><div class="spec-val">${esc(game.genero || '—')}</div></div>
              <div class="spec-item"><div class="spec-key">Desarrollador</div><div class="spec-val">${esc(game.desarrollador || '—')}</div></div>
              <div class="spec-item"><div class="spec-key">Saga Especial</div><div class="spec-val">${sagaObj ? `<a href="#/sagas/${esc(sagaObj.slug)}" style="color:${sagaObj.color}; text-decoration:underline;">★ ${esc(sagaObj.name)}</a>` : '—'}</div></div>
              <div class="spec-item"><div class="spec-key">Estado Físico</div><div class="spec-val">${esc(game.estadoFisico || '—')}</div></div>
              <div class="spec-item"><div class="spec-key">Edición</div><div class="spec-val">${esc(game.edicion || 'Estándar')}</div></div>
              <div class="spec-item"><div class="spec-key">Detalle / Notas</div><div class="spec-val">${esc(game.detalle || 'Sin observaciones')}</div></div>
            </div>

            <!-- Reseña personal -->
            <div class="review-panel">
              <div class="section-header" style="margin-bottom:4px;">
                <h2 class="section-title">✍ Reseña Personal</h2>
                <button type="button" class="btn-ps" id="btn-toggle-review-edit">${game.resena ? '✎ Editar reseña' : '+ Escribir reseña'}</button>
              </div>
              <div id="review-display">
                ${game.resena
                  ? `<p class="review-text">${esc(game.resena)}</p>`
                  : `<p class="review-empty">Aún no has escrito una reseña para este juego.</p>`}
              </div>
              <div id="review-editor" class="hidden" style="margin-top:10px;">
                <textarea id="review-textarea" rows="4" class="ps-textarea" placeholder="Escribe tus impresiones, recuerdos, dificultad o notas sobre esta copia...">${esc(game.resena || '')}</textarea>
                <div style="display:flex; gap:8px; margin-top:8px;">
                  <button type="button" class="btn-ps btn-ps-success" id="btn-save-review">Guardar reseña</button>
                  <button type="button" class="btn-ps" id="btn-cancel-review">Cancelar</button>
                </div>
              </div>
            </div>

            ${financeBlock}
          </div>
        </div>

        ${screenshotsHTML}
      </article>
    `;

    app.querySelectorAll('[data-status]').forEach(btn => {
      btn.addEventListener('click', () => {
        playSfx('select');
        game.estadoJuego = btn.dataset.status;
        saveGames();
        toast(`Estado actualizado a: ${game.estadoJuego}`);
        renderGameDetail(game.slug);
      });
    });

    app.querySelectorAll('[data-star]').forEach(btn => {
      btn.addEventListener('click', () => {
        playSfx('select');
        game.valoracion = parseInt(btn.dataset.star, 10);
        saveGames();
        toast(`Valoración guardada: ${game.valoracion}/5 ★`);
        renderGameDetail(game.slug);
      });
    });

    $('#btn-clear-star')?.addEventListener('click', () => {
      playSfx('back');
      game.valoracion = 0;
      saveGames();
      toast('Valoración quitada');
      renderGameDetail(game.slug);
    });

    $('#btn-toggle-trade')?.addEventListener('click', () => {
      playSfx('select');
      game.intercambiable = !game.intercambiable;
      saveGames();
      toast(game.intercambiable ? 'Marcado como intercambiable' : 'Quitado de intercambiables');
      renderGameDetail(game.slug);
    });

    $('#btn-toggle-review-edit')?.addEventListener('click', () => {
      playSfx('tick');
      $('#review-display').classList.toggle('hidden');
      $('#review-editor').classList.toggle('hidden');
      $('#review-textarea')?.focus();
    });
    $('#btn-cancel-review')?.addEventListener('click', () => {
      playSfx('back');
      $('#review-display').classList.remove('hidden');
      $('#review-editor').classList.add('hidden');
    });
    $('#btn-save-review')?.addEventListener('click', () => {
      playSfx('select');
      game.resena = $('#review-textarea').value.trim();
      saveGames();
      toast('Reseña guardada');
      renderGameDetail(game.slug);
    });

    $('#screenshots-grid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-shot-idx]');
      if (!btn) return;
      playSfx('select');
      openLightbox(shots, parseInt(btn.dataset.shotIdx, 10), game.titulo);
    });

    $('#btn-edit-game')?.addEventListener('click', () => {
      playSfx('select');
      state.editingId = game.id;
      state.adminTab = 'form';
      location.hash = `#/admin/editar/${game.id}`;
    });

    $('#btn-delete-game')?.addEventListener('click', () => {
      if (confirm(`¿Eliminar "${game.titulo}" (${game.consola}) de tu colección?`)) {
        playSfx('back');
        state.games = state.games.filter(g => g.id !== game.id);
        saveGames();
        toast('Juego eliminado');
        location.hash = '#/catalogo';
      }
    });

    const handleSingleFetch = async () => {
      const apiKey = getRawgKey();
      if (!apiKey) {
        toast('Configura tu API Key gratuita de RAWG en Panel Admin → Carátulas y Capturas.');
        state.adminTab = 'covers';
        location.hash = '#/admin';
        return;
      }
      playSfx('tick');
      toast('Buscando carátula y capturas en RAWG...');
      const res = await fetchRawgGame(game.titulo, apiKey);
      if (res) {
        let updated = false;
        if (res.background_image && !game.caratula) {
          game.caratula = res.background_image;
          updated = true;
        }
        const rawgShots = extractRawgScreenshots(res);
        if (rawgShots.length) {
          game.capturas = rawgShots;
          updated = true;
        }
        if (updated) {
          saveGames();
          playSfx('select');
          toast(`¡Actualizado! (${rawgShots.length} capturas encontradas)`);
          renderGameDetail(game.slug);
        } else {
          toast('No se encontraron imágenes nuevas en RAWG.');
        }
      } else {
        toast('No se encontraron resultados en RAWG.');
      }
    };

    $('#btn-fetch-single-cover')?.addEventListener('click', handleSingleFetch);
    $('#btn-fetch-shots-empty')?.addEventListener('click', handleSingleFetch);
  }

  // LIGHTBOX CAPTURAS
  function openLightbox(images, index, title) {
    state.lightbox = { images, index, title };
    updateLightbox();
    $('#lightbox-modal').classList.remove('hidden');
  }
  function updateLightbox() {
    const { images, index, title } = state.lightbox;
    if (!images.length) return;
    $('#lightbox-img').src = images[index];
    $('#lightbox-caption').textContent = `${title} — Captura ${index + 1} de ${images.length}`;
    $('#lightbox-prev').classList.toggle('hidden', images.length <= 1);
    $('#lightbox-next').classList.toggle('hidden', images.length <= 1);
  }
  function closeLightbox() { $('#lightbox-modal').classList.add('hidden'); }

  // =========================================================
  // VISTA 7: PANEL DE ADMINISTRACIÓN (#/admin)
  // =========================================================
  function renderAdmin() {
    const app = $('#app');
    if (!state.privateMode) {
      app.innerHTML = `
        <div class="ps-panel empty-state">
          <h3>🔒 Panel de Administración bloqueado</h3>
          <p>Desbloquea el <strong>Modo Privado</strong> en la barra superior para administrar tu colección.</p>
          <button class="btn-ps btn-ps-primary" id="btn-open-pin-from-admin" style="margin-top:14px;">Desbloquear Modo Privado</button>
        </div>
      `;
      $('#btn-open-pin-from-admin')?.addEventListener('click', openPinModal);
      return;
    }

    const editingGame = state.editingId ? state.games.find(g => g.id === state.editingId) : null;

    app.innerHTML = `
      <div class="detail-nav">
        <a href="#/catalogo" class="btn-ps"><span class="g-cir">○</span> Volver al catálogo</a>
        <span class="mono" style="color:var(--ps-tri); font-size:12px;">🔓 MODO ADMIN ACTIVO</span>
      </div>

      <section class="ps-panel">
        <div class="admin-tabs">
          <button class="btn-ps ${state.adminTab === 'form' ? 'btn-ps-primary' : ''}" data-tab="form">
            ${editingGame ? '✎ Editar Juego' : '+ Agregar Juego'}
          </button>
          <button class="btn-ps ${state.adminTab === 'covers' ? 'btn-ps-primary' : ''}" data-tab="covers">
            🖼 Carátulas y Capturas (RAWG)
          </button>
          <button class="btn-ps ${state.adminTab === 'backup' ? 'btn-ps-primary' : ''}" data-tab="backup">
            💾 GitHub Sync (games.js) y PIN
          </button>
        </div>

        <div id="admin-tab-content"></div>
      </section>
    `;

    app.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        playSfx('tick');
        state.adminTab = btn.dataset.tab;
        if (state.adminTab !== 'form') state.editingId = null;
        renderAdmin();
      });
    });

    if (state.adminTab === 'form') renderAdminForm(editingGame);
    else if (state.adminTab === 'covers') renderAdminCovers();
    else renderAdminBackup();
  }

  function renderAdminForm(g) {
    const container = $('#admin-tab-content');
    const isEdit = Boolean(g);
    const val = (k, def = '') => (g && g[k] !== null && g[k] !== undefined ? g[k] : def);
    const currentCover = val('caratula');
    const currentShots = Array.isArray(val('capturas', [])) ? val('capturas', []).join('\n') : '';

    container.innerHTML = `
      <h2 class="section-title" style="margin-bottom:14px;">${isEdit ? `Editando: ${esc(g.titulo)}` : 'Nuevo juego en la colección'}</h2>
      <form id="game-form">
        <div class="form-grid">
          <div class="filter-group">
            <label class="field-label" for="gf-titulo">Título *</label>
            <input id="gf-titulo" class="ps-input" required value="${esc(val('titulo'))}" placeholder="Ej: Metal Gear Solid" />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-consola">Consola *</label>
            <select id="gf-consola" class="ps-select">
              ${CONSOLES_ORDER.map(c => `<option value="${c}" ${val('consola', 'PS1') === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-saga">Saga Especial</label>
            <select id="gf-saga" class="ps-select">
              <option value="">Ninguna / Otra</option>
              ${SPECIAL_SAGAS.map(s => `<option value="${esc(s.name)}" ${val('saga') === s.name ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
            </select>
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-region">Región</label>
            <input id="gf-region" class="ps-input" value="${esc(val('region', 'USA'))}" placeholder="USA, EU, JAP, MEX..." />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-idioma">Idioma</label>
            <input id="gf-idioma" list="idiomas-list" class="ps-input" value="${esc(val('idioma', 'Inglés'))}" />
            <datalist id="idiomas-list">${IDIOMAS_SUGERIDOS.map(i => `<option value="${esc(i)}"></option>`).join('')}</datalist>
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-jugadores">Cantidad de jugadores</label>
            <input id="gf-jugadores" list="jugadores-list" class="ps-input" value="${esc(val('jugadores', '1 Jugador'))}" />
            <datalist id="jugadores-list">${JUGADORES_SUGERIDOS.map(j => `<option value="${esc(j)}"></option>`).join('')}</datalist>
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-anio">Año de lanzamiento</label>
            <input id="gf-anio" type="number" min="1975" max="2035" class="ps-input" value="${esc(val('anio'))}" placeholder="1998" />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-genero">Género</label>
            <input id="gf-genero" class="ps-input" value="${esc(val('genero'))}" placeholder="Sigilo / Acción" />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-dev">Desarrollador</label>
            <input id="gf-dev" class="ps-input" value="${esc(val('desarrollador'))}" placeholder="Konami" />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-estado-fis">Estado físico</label>
            <select id="gf-estado-fis" class="ps-select">
              ${ESTADOS_FISICOS.map(e => `<option value="${e}" ${val('estadoFisico', 'Completo / Estándar') === e ? 'selected' : ''}>${e}</option>`).join('')}
            </select>
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-edicion">Edición</label>
            <input id="gf-edicion" class="ps-input" value="${esc(val('edicion'))}" placeholder="Greatest Hits, 3 tornillos..." />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-detalle">Detalle / Observaciones</label>
            <input id="gf-detalle" class="ps-input" value="${esc(val('detalle'))}" placeholder="Sellado, label gastado..." />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-estado-juego">Estado de progreso</label>
            <select id="gf-estado-juego" class="ps-select">
              ${GAME_STATUSES.map(s => `<option value="${s}" ${val('estadoJuego', 'Pendiente') === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-valoracion">Valoración (0 a 5)</label>
            <select id="gf-valoracion" class="ps-select">
              <option value="0" ${val('valoracion', 0) == 0 ? 'selected' : ''}>Sin valorar</option>
              <option value="1" ${val('valoracion', 0) == 1 ? 'selected' : ''}>★☆☆☆☆ (1)</option>
              <option value="2" ${val('valoracion', 0) == 2 ? 'selected' : ''}>★★☆☆☆ (2)</option>
              <option value="3" ${val('valoracion', 0) == 3 ? 'selected' : ''}>★★★☆☆ (3)</option>
              <option value="4" ${val('valoracion', 0) == 4 ? 'selected' : ''}>★★★★☆ (4)</option>
              <option value="5" ${val('valoracion', 0) == 5 ? 'selected' : ''}>★★★★★ (5)</option>
            </select>
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-compra">Valor Compra (CLP)</label>
            <input id="gf-compra" type="number" step="500" min="0" class="ps-input" value="${esc(val('valorCompraCLP'))}" placeholder="Ej: 25000" />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-actual">Valor Actual Aprox. (CLP)</label>
            <input id="gf-actual" type="number" step="500" min="0" class="ps-input" value="${esc(val('valorActualCLP'))}" placeholder="Ej: 45000" />
          </div>
        </div>

        <div class="form-grid" style="margin-top:14px;">
          <div class="filter-group" style="grid-column: 1 / -1;">
            <label class="field-label" for="gf-caratula">Carátula (URL externa, RAWG o foto real en carpeta <code>img/</code>)</label>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <input id="gf-caratula" class="ps-input" style="flex:1; min-width:220px;" value="${esc(currentCover)}" placeholder="https://... o img/mi-juego.jpg" />
              <button type="button" class="btn-ps" id="btn-rawg-autocomplete">✨ Autocompletar RAWG</button>
              <button type="button" class="btn-ps" id="btn-local-img-path">📷 Usar ruta img/</button>
            </div>
            <div class="cover-preview-row">
              <div class="cover-preview-thumb" id="cover-preview-thumb">
                ${currentCover ? `<img src="${esc(currentCover)}" alt="Vista previa" onerror="this.parentElement.textContent='Sin vista previa';" />` : 'Sin imagen'}
              </div>
              <p class="helper-hint">
                <strong>Fotos reales:</strong> sube tu foto a la carpeta <code>img/</code> en GitHub y presiona <strong>Usar ruta img/</strong> o escribe la ruta directamente.
              </p>
            </div>
          </div>

          <div class="filter-group" style="grid-column: 1 / -1;">
            <label class="field-label" for="gf-capturas">Capturas del juego (una URL o ruta <code>img/</code> por línea)</label>
            <textarea id="gf-capturas" rows="3" class="ps-textarea mono" style="font-size:11px;">${esc(currentShots)}</textarea>
          </div>

          <div class="filter-group" style="grid-column: 1 / -1;">
            <label class="field-label" for="gf-resena">Reseña personal</label>
            <textarea id="gf-resena" rows="3" class="ps-textarea">${esc(val('resena'))}</textarea>
          </div>
        </div>

        <div style="display:flex; gap:20px; margin-top:14px; flex-wrap:wrap;">
          <label style="display:inline-flex; align-items:center; gap:8px; cursor:pointer;">
            <input type="checkbox" id="gf-especial" ${val('esEdicionEspecial', false) ? 'checked' : ''} />
            <span>Marcar como Edición Especial</span>
          </label>
          <label style="display:inline-flex; align-items:center; gap:8px; cursor:pointer;">
            <input type="checkbox" id="gf-trade" ${val('intercambiable', false) ? 'checked' : ''} />
            <span>Disponible como Intercambiable</span>
          </label>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-ps btn-ps-success">${isEdit ? 'Guardar cambios' : 'Agregar a la colección'}</button>
          ${isEdit ? `<button type="button" class="btn-ps" id="btn-cancel-edit">Cancelar edición</button>` : ''}
        </div>
      </form>
    `;

    const updatePreview = (src) => {
      const box = $('#cover-preview-thumb');
      if (!box) return;
      if (!src) box.textContent = 'Sin imagen';
      else box.innerHTML = `<img src="${esc(src)}" alt="Vista previa" onerror="this.parentElement.textContent='No encontrada aún';" />`;
    };

    $('#gf-caratula').addEventListener('input', (e) => updatePreview(e.target.value.trim()));

    $('#btn-local-img-path').addEventListener('click', () => {
      playSfx('tick');
      const titulo = $('#gf-titulo').value.trim();
      const consola = $('#gf-consola').value;
      const suggestedSlug = g ? g.slug : slugify(`${titulo || 'juego'}-${consola}`);
      const path = `img/${suggestedSlug}.jpg`;
      $('#gf-caratula').value = path;
      updatePreview(path);
      toast(`Ruta asignada: ${path}`);
    });

    $('#btn-cancel-edit')?.addEventListener('click', () => {
      playSfx('back');
      state.editingId = null;
      location.hash = `#/juego/${g.slug}`;
    });

    $('#btn-rawg-autocomplete')?.addEventListener('click', async () => {
      const title = $('#gf-titulo').value.trim();
      const apiKey = getRawgKey();
      if (!title) return toast('Escribe un título primero.');
      if (!apiKey) return toast('Guarda tu API Key de RAWG en la pestaña "Carátulas y Capturas".');
      playSfx('tick');
      toast('Consultando RAWG...');
      const data = await fetchRawgGame(title, apiKey);
      if (!data) return toast('No se encontraron coincidencias en RAWG.');
      if (data.background_image) {
        $('#gf-caratula').value = data.background_image;
        updatePreview(data.background_image);
      }
      const shots = extractRawgScreenshots(data);
      if (shots.length) $('#gf-capturas').value = shots.join('\n');
      if (data.released && !$('#gf-anio').value) $('#gf-anio').value = data.released.slice(0, 4);
      if (data.genres?.length && !$('#gf-genero').value) $('#gf-genero').value = data.genres.map(x => x.name).join(' / ');
      playSfx('select');
      toast(`¡Autocompletado! (${shots.length} capturas)`);
    });

    $('#game-form').addEventListener('submit', (e) => {
      e.preventDefault();
      playSfx('select');
      const titulo = $('#gf-titulo').value.trim();
      const consola = $('#gf-consola').value;
      const anioVal = $('#gf-anio').value ? parseInt($('#gf-anio').value, 10) : null;
      const decada = anioVal ? `${Math.floor(anioVal / 10) * 10}s` : 'Sin definir';
      const compraVal = $('#gf-compra').value !== '' ? parseInt($('#gf-compra').value, 10) : null;
      const actualVal = $('#gf-actual').value !== '' ? parseInt($('#gf-actual').value, 10) : null;
      const estadoFis = $('#gf-estado-fis').value;
      const capturasArr = $('#gf-capturas').value.split('\n').map(s => s.trim()).filter(Boolean);

      let formatoEspecial = null;
      if (estadoFis === 'Repro') formatoEspecial = 'Repro';
      else if (estadoFis === 'Solo CD') formatoEspecial = 'Solo CD';
      else if (estadoFis === 'Pirata de época') formatoEspecial = 'Pirata de época';

      const payload = {
        titulo,
        consola,
        saga: $('#gf-saga').value || detectSaga({ titulo, genero: $('#gf-genero').value }),
        formatoEspecial,
        region: $('#gf-region').value.trim().toUpperCase() || 'SIN REGION',
        idioma: $('#gf-idioma').value.trim() || 'Inglés',
        jugadores: $('#gf-jugadores').value.trim() || '1 Jugador',
        anio: anioVal,
        decada,
        genero: $('#gf-genero').value.trim(),
        desarrollador: $('#gf-dev').value.trim(),
        estadoFisico: estadoFis,
        edicion: $('#gf-edicion').value.trim(),
        detalle: $('#gf-detalle').value.trim(),
        estadoJuego: $('#gf-estado-juego').value,
        valoracion: parseInt($('#gf-valoracion').value, 10) || 0,
        resena: $('#gf-resena').value.trim(),
        capturas: capturasArr,
        valorCompraCLP: compraVal,
        valorActualCLP: actualVal,
        caratula: $('#gf-caratula').value.trim(),
        esEdicionEspecial: $('#gf-especial').checked,
        intercambiable: $('#gf-trade').checked
      };

      if (isEdit) {
        Object.assign(g, payload);
        saveGames();
        state.editingId = null;
        toast('Ficha actualizada correctamente');
        location.hash = `#/juego/${g.slug}`;
      } else {
        const baseSlug = slugify(`${titulo}-${consola}`);
        let slug = baseSlug;
        let n = 2;
        while (state.games.some(x => x.slug === slug)) slug = `${baseSlug}-${n++}`;
        const newGame = Object.assign({ id: `${slugify(consola)}-${Date.now()}`, slug, tituloOriginalExcel: titulo }, payload);
        state.games.unshift(newGame);
        saveGames();
        toast('¡Juego agregado a la colección!');
        location.hash = `#/juego/${newGame.slug}`;
      }
    });
  }

  function renderAdminCovers() {
    const container = $('#admin-tab-content');
    const missingCovers = state.games.filter(g => !g.caratula).length;
    const missingShots = state.games.filter(g => !Array.isArray(g.capturas) || g.capturas.length === 0).length;
    const savedKey = getRawgKey();

    container.innerHTML = `
      <h2 class="section-title" style="margin-bottom:10px;">Descarga automática de Carátulas y Capturas (RAWG.io API)</h2>
      <p style="color:var(--text-muted); margin-bottom:14px;">
        Pendientes actuales: <strong>${missingCovers}</strong> sin carátula · <strong>${missingShots}</strong> sin capturas de pantalla.
      </p>

      <div class="form-grid">
        <div class="filter-group">
          <label class="field-label" for="rawg-key-input">RAWG API Key</label>
          <div style="display:flex; gap:8px;">
            <input id="rawg-key-input" type="password" class="ps-input" value="${esc(savedKey)}" placeholder="Pega tu API Key aquí" />
            <button class="btn-ps btn-ps-primary" id="btn-save-rawg">Guardar Key</button>
          </div>
        </div>
        <div class="filter-group">
          <label class="field-label" for="batch-mode-select">Qué descargar</label>
          <select id="batch-mode-select" class="ps-select">
            <option value="both">Carátulas y capturas faltantes</option>
            <option value="shots">Solo capturas faltantes (conserva carátulas)</option>
            <option value="covers">Solo carátulas faltantes</option>
          </select>
        </div>
        <div class="filter-group">
          <label class="field-label" for="batch-console-select">Consola a procesar</label>
          <select id="batch-console-select" class="ps-select">
            <option value="ALL">Toda la colección</option>
            ${CONSOLES_ORDER.map(c => {
              const m = state.games.filter(g => g.consola === c && (!g.caratula || !g.capturas?.length)).length;
              return `<option value="${c}">${c} (${m} con pendientes)</option>`;
            }).join('')}
          </select>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn-ps btn-ps-success" id="btn-start-batch">▶ Iniciar descarga automática</button>
        <button class="btn-ps btn-ps-danger hidden" id="btn-stop-batch">■ Detener</button>
      </div>

      <div id="batch-progress-wrap" class="progress-wrap hidden" style="margin-top:14px;">
        <div class="progress-bar-track"><div id="batch-bar" class="progress-seg-done" style="width:0%"></div></div>
        <div id="batch-status" class="mono" style="font-size:11px; color:var(--text-muted); margin-top:6px;"></div>
      </div>
      <div id="batch-log" class="log-box hidden"></div>
    `;

    $('#btn-save-rawg').addEventListener('click', () => {
      playSfx('select');
      const k = $('#rawg-key-input').value.trim();
      localStorage.setItem(RAWG_KEY, k);
      toast(k ? 'API Key de RAWG guardada' : 'API Key eliminada');
    });

    $('#btn-stop-batch').addEventListener('click', () => {
      playSfx('back');
      state.batchStop = true;
      toast('Deteniendo proceso...');
    });

    $('#btn-start-batch').addEventListener('click', async () => {
      const apiKey = $('#rawg-key-input').value.trim() || getRawgKey();
      if (!apiKey) return toast('Primero ingresa y guarda tu RAWG API Key.');
      localStorage.setItem(RAWG_KEY, apiKey);

      const mode = $('#batch-mode-select').value;
      const targetConsole = $('#batch-console-select').value;
      const queue = state.games.filter(g => {
        if (targetConsole !== 'ALL' && g.consola !== targetConsole) return false;
        const needCover = !g.caratula;
        const needShots = !Array.isArray(g.capturas) || g.capturas.length === 0;
        if (mode === 'covers') return needCover;
        if (mode === 'shots') return needShots;
        return needCover || needShots;
      });
      if (!queue.length) return toast('No hay juegos pendientes para el modo seleccionado.');

      playSfx('select');
      state.batchRunning = true;
      state.batchStop = false;
      $('#btn-start-batch').disabled = true;
      $('#btn-stop-batch').classList.remove('hidden');
      $('#batch-progress-wrap').classList.remove('hidden');
      const logBox = $('#batch-log');
      logBox.classList.remove('hidden');
      logBox.innerHTML = '';

      let ok = 0;
      for (let i = 0; i < queue.length; i++) {
        if (state.batchStop) break;
        const g = queue[i];
        $('#batch-status').textContent = `Procesando ${i + 1} / ${queue.length}: ${g.titulo} (${g.consola})...`;
        $('#batch-bar').style.width = `${Math.round(((i + 1) / queue.length) * 100)}%`;

        const res = await fetchRawgGame(g.titulo, apiKey);
        if (res) {
          let changed = false;
          if ((mode === 'covers' || mode === 'both') && !g.caratula && res.background_image) {
            g.caratula = res.background_image;
            changed = true;
          }
          if ((mode === 'shots' || mode === 'both') && (!g.capturas || g.capturas.length === 0)) {
            const shots = extractRawgScreenshots(res);
            if (shots.length) { g.capturas = shots; changed = true; }
          }
          if (changed) {
            ok++;
            logBox.innerHTML += `<div style="color:#5ee69d">[OK] ${esc(g.titulo)} (${esc(g.consola)}) — ${g.capturas.length} capturas</div>`;
          } else {
            logBox.innerHTML += `<div style="color:#9aa3b8">[--] Sin imágenes nuevas: ${esc(g.titulo)}</div>`;
          }
        } else {
          logBox.innerHTML += `<div style="color:#9aa3b8">[--] Sin resultado: ${esc(g.titulo)}</div>`;
        }
        logBox.scrollTop = logBox.scrollHeight;
        if (i % 5 === 0) saveGames();
        await new Promise(r => setTimeout(r, 260));
      }

      saveGames();
      state.batchRunning = false;
      $('#btn-start-batch').disabled = false;
      $('#btn-stop-batch').classList.add('hidden');
      $('#batch-status').textContent = `Finalizado: ${ok} juegos actualizados.`;
      playSfx('select');
      toast(`Proceso completado: ${ok} juegos actualizados.`);
    });
  }

  function renderAdminBackup() {
    const container = $('#admin-tab-content');
    container.innerHTML = `
      <h2 class="section-title" style="margin-bottom:12px;">Sincronización con GitHub, Respaldo y PIN</h2>
      <div class="form-grid">
        <div class="spec-item" style="border-color:var(--ps-cro); background:#f2f7ff;">
          <div class="spec-key" style="color:var(--ps-cro);">🚀 Sincronizar con GitHub (Juegos + Consolas)</div>
          <p style="font-size:12px; color:var(--text-muted); margin:6px 0 12px;">
            Descarga tu <code>games.js</code> actualizado con tus <strong>${state.games.length} juegos</strong> y tus <strong>${state.consoles.length} consolas físicas</strong>. Súbelo reemplazando <code>data/games.js</code> en tu repositorio de GitHub.
          </p>
          <button class="btn-ps btn-ps-primary" id="btn-export-js">⬇ Descargar games.js (para GitHub)</button>
        </div>

        <div class="spec-item">
          <div class="spec-key">Exportar respaldo JSON</div>
          <p style="font-size:12px; color:var(--text-muted); margin:6px 0 12px;">
            Descarga una copia de seguridad en formato <code>games.json</code> estándar.
          </p>
          <button class="btn-ps" id="btn-export-json">⬇ Descargar games.json</button>
        </div>

        <div class="spec-item">
          <div class="spec-key">Importar respaldo (JSON o games.js)</div>
          <p style="font-size:12px; color:var(--text-muted); margin:6px 0 12px;">
            Restaura tu colección desde un archivo <code>games.json</code> o <code>games.js</code> guardado previamente.
          </p>
          <input type="file" id="import-json-file" accept=".json,.js" class="ps-input" style="margin-bottom:8px;" />
          <button class="btn-ps" id="btn-import-json">⬆ Importar archivo</button>
        </div>

        <div class="spec-item">
          <div class="spec-key">Cambiar PIN del Modo Privado</div>
          <p style="font-size:12px; color:var(--text-muted); margin:6px 0 10px;">
            PIN actual guardado en este navegador (por defecto: <code>1994</code>).
          </p>
          <div style="display:flex; gap:8px;">
            <input id="new-pin-input" type="password" inputmode="numeric" maxlength="8" class="ps-input" placeholder="Nuevo PIN (4-8 dígitos)" />
            <button class="btn-ps btn-ps-success" id="btn-change-pin">Guardar</button>
          </div>
        </div>

        <div class="spec-item">
          <div class="spec-key">Cargar versión publicada en GitHub</div>
          <p style="font-size:12px; color:var(--text-muted); margin:6px 0 12px;">
            Descarta la caché local del navegador y recarga los datos directamente desde <code>data/games.js</code>.
          </p>
          <button class="btn-ps btn-ps-danger" id="btn-reset-original">↺ Recargar desde data/games.js</button>
        </div>
      </div>
    `;

    $('#btn-export-js').addEventListener('click', () => {
      playSfx('select');
      const content =
        `// Actualizado desde PS1 Game Vault (${new Date().toLocaleDateString('es-CL')})\n` +
        `window.INITIAL_GAMES = ${JSON.stringify(state.games, null, 2)};\n` +
        `window.INITIAL_CONSOLES = ${JSON.stringify(state.consoles, null, 2)};\n`;
      const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'games.js';
      a.click();
      URL.revokeObjectURL(a.href);
      toast('games.js descargado (juegos + consolas) — súbelo a data/games.js');
    });

    $('#btn-export-json').addEventListener('click', () => {
      playSfx('select');
      const blob = new Blob([JSON.stringify(state.games, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `games-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Respaldo games.json descargado');
    });

    $('#btn-import-json').addEventListener('click', () => {
      const file = $('#import-json-file').files[0];
      if (!file) return toast('Selecciona un archivo .json o .js primero.');
      const reader = new FileReader();
      reader.onload = () => {
        try {
          let raw = String(reader.result || '').trim();
          if (raw.includes('window.INITIAL_GAMES')) {
            const matchG = raw.match(/window\.INITIAL_GAMES\s*=\s*(\[[\s\S]*?\]);/);
            if (matchG) raw = matchG[1];
          }
          const parsed = JSON.parse(raw);
          if (!Array.isArray(parsed)) throw new Error('Formato inválido');
          state.games = parsed.map(hydrateGame);
          saveGames();
          playSfx('select');
          toast(`¡Importados ${parsed.length} juegos correctamente!`);
          location.hash = '#/catalogo';
        } catch (err) {
          toast('Error: el archivo no tiene un formato JSON/JS válido.');
        }
      };
      reader.readAsText(file);
    });

    $('#btn-change-pin').addEventListener('click', () => {
      const np = $('#new-pin-input').value.trim();
      if (np.length < 4) return toast('El PIN debe tener al menos 4 dígitos.');
      localStorage.setItem(PIN_KEY, np);
      $('#new-pin-input').value = '';
      playSfx('select');
      toast('PIN actualizado correctamente');
    });

    $('#btn-reset-original').addEventListener('click', () => {
      if (confirm('¿Seguro que deseas reemplazar los datos locales por los de data/games.js?')) {
        playSfx('back');
        state.games = JSON.parse(JSON.stringify(window.INITIAL_GAMES || [])).map(hydrateGame);
        if (Array.isArray(window.INITIAL_CONSOLES)) {
          state.consoles = JSON.parse(JSON.stringify(window.INITIAL_CONSOLES));
          saveConsoles();
        }
        saveGames();
        toast('Catálogo recargado desde data/games.js');
        location.hash = '#/';
      }
    });
  }

  // RAWG API Helpers
  async function fetchRawgGame(title, apiKey) {
    try {
      const url = `https://api.rawg.io/api/games?key=${encodeURIComponent(apiKey)}&search=${encodeURIComponent(title)}&page_size=1`;
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const json = await resp.json();
      return json.results && json.results.length ? json.results[0] : null;
    } catch (_) {
      return null;
    }
  }

  function extractRawgScreenshots(rawgGame) {
    if (!rawgGame || !Array.isArray(rawgGame.short_screenshots)) return [];
    const bg = rawgGame.background_image || '';
    const urls = rawgGame.short_screenshots.map(s => s && s.image).filter(u => u && u !== bg);
    return [...new Set(urls)].slice(0, 6);
  }

  // MODO PRIVADO & MODAL PIN
  function updatePrivateUI() {
    const btn = $('#btn-private-toggle');
    const icon = $('#private-icon');
    const label = $('#private-label');
    const adminBtn = $('#btn-admin-nav');

    if (state.privateMode) {
      btn.classList.add('unlocked');
      icon.textContent = '🔓';
      label.textContent = 'Privado ON';
      adminBtn.classList.remove('hidden');
    } else {
      btn.classList.remove('unlocked');
      icon.textContent = '🔒';
      label.textContent = 'Privado';
      adminBtn.classList.add('hidden');
      if (state.filters.sort === 'price-desc' || state.filters.sort === 'price-asc') {
        state.filters.sort = 'consola';
      }
    }
  }

  function updateSfxUI() {
    const btn = $('#btn-sfx');
    const label = $('#sfx-label');
    if (!btn || !label) return;
    btn.classList.toggle('active', state.sfxEnabled);
    btn.setAttribute('aria-pressed', String(state.sfxEnabled));
    label.textContent = state.sfxEnabled ? 'SFX ON' : 'SFX OFF';
  }

  function openPinModal() {
    playSfx('tick');
    $('#pin-error').classList.add('hidden');
    $('#pin-input').value = '';
    $('#pin-modal').classList.remove('hidden');
    setTimeout(() => $('#pin-input').focus(), 40);
  }
  function closePinModal() { $('#pin-modal').classList.add('hidden'); }

  // ROUTER SPA
  function route() {
    const hash = location.hash || '#/';
    updateActiveNav(hash);

    if (hash.startsWith('#/juego/')) {
      const slug = decodeURIComponent(hash.replace('#/juego/', ''));
      renderGameDetail(slug);
      window.scrollTo({ top: 0 });
    } else if (hash.startsWith('#/catalogo')) {
      renderCatalogo();
      window.scrollTo({ top: 0 });
    } else if (hash.startsWith('#/consolas')) {
      renderConsolas();
      window.scrollTo({ top: 0 });
    } else if (hash.startsWith('#/sagas/')) {
      const sagaSlug = decodeURIComponent(hash.replace('#/sagas/', ''));
      renderSagas(sagaSlug);
      window.scrollTo({ top: 0 });
    } else if (hash.startsWith('#/sagas')) {
      renderSagas('');
      window.scrollTo({ top: 0 });
    } else if (hash.startsWith('#/intercambiables')) {
      renderTradables();
      window.scrollTo({ top: 0 });
    } else if (hash.startsWith('#/admin/editar/')) {
      state.editingId = decodeURIComponent(hash.replace('#/admin/editar/', ''));
      state.adminTab = 'form';
      renderAdmin();
      window.scrollTo({ top: 0 });
    } else if (hash.startsWith('#/admin')) {
      renderAdmin();
      window.scrollTo({ top: 0 });
    } else {
      renderHome();
      window.scrollTo({ top: 0 });
    }
  }

  // Inicialización
  function init() {
    loadData();
    state.sfxEnabled = localStorage.getItem(SFX_KEY) === '1';
    state.viewMode = localStorage.getItem(VIEW_KEY) === 'shelf' ? 'shelf' : 'grid';

    updatePrivateUI();
    updateSfxUI();
    updateFooterStatus();

    const crtOn = localStorage.getItem(CRT_KEY) === '1';
    if (crtOn) {
      document.body.classList.add('crt-on');
      $('#btn-crt').classList.add('active');
      $('#btn-crt').setAttribute('aria-pressed', 'true');
    }

    $('#btn-crt').addEventListener('click', () => {
      const active = document.body.classList.toggle('crt-on');
      $('#btn-crt').classList.toggle('active', active);
      $('#btn-crt').setAttribute('aria-pressed', String(active));
      localStorage.setItem(CRT_KEY, active ? '1' : '0');
      playSfx('tick');
    });

    $('#btn-sfx').addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      localStorage.setItem(SFX_KEY, state.sfxEnabled ? '1' : '0');
      updateSfxUI();
      if (state.sfxEnabled) playSfx('select');
      toast(state.sfxEnabled ? 'Sonidos PS1 activados' : 'Sonidos PS1 desactivados');
    });

    $('#btn-private-toggle').addEventListener('click', () => {
      if (state.privateMode) {
        playSfx('back');
        state.privateMode = false;
        updatePrivateUI();
        toast('Modo Privado bloqueado');
        route();
      } else {
        openPinModal();
      }
    });

    $('#btn-admin-nav').addEventListener('click', () => {
      playSfx('select');
      state.editingId = null;
      location.hash = '#/admin';
    });

    $('#pin-modal-close').addEventListener('click', () => { playSfx('back'); closePinModal(); });
    $('#pin-cancel').addEventListener('click', () => { playSfx('back'); closePinModal(); });
    $('#pin-modal').addEventListener('click', (e) => {
      if (e.target.id === 'pin-modal') { playSfx('back'); closePinModal(); }
    });

    $('#pin-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('#pin-input').value.trim() === getPin()) {
        state.privateMode = true;
        closePinModal();
        updatePrivateUI();
        playSfx('select');
        toast('🔓 Modo Privado desbloqueado');
        route();
      } else {
        playSfx('back');
        $('#pin-error').classList.remove('hidden');
        $('#pin-input').select();
      }
    });

    // Eventos Lightbox
    $('#lightbox-close').addEventListener('click', () => { playSfx('back'); closeLightbox(); });
    $('#lightbox-modal').addEventListener('click', (e) => {
      if (e.target.id === 'lightbox-modal') { playSfx('back'); closeLightbox(); }
    });
    $('#lightbox-prev').addEventListener('click', () => {
      playSfx('tick');
      const len = state.lightbox.images.length;
      state.lightbox.index = (state.lightbox.index - 1 + len) % len;
      updateLightbox();
    });
    $('#lightbox-next').addEventListener('click', () => {
      playSfx('tick');
      const len = state.lightbox.images.length;
      state.lightbox.index = (state.lightbox.index + 1) % len;
      updateLightbox();
    });

    // Atajos teclado
    window.addEventListener('keydown', (e) => {
      const lbOpen = !$('#lightbox-modal').classList.contains('hidden');
      if (lbOpen) {
        if (e.key === 'Escape') { playSfx('back'); closeLightbox(); }
        else if (e.key === 'ArrowLeft') { $('#lightbox-prev').click(); }
        else if (e.key === 'ArrowRight') { $('#lightbox-next').click(); }
        return;
      }
      if (e.key === 'Escape') {
        if (!$('#pin-modal').classList.contains('hidden')) {
          playSfx('back');
          closePinModal();
        } else if (location.hash && location.hash !== '#/') {
          playSfx('back');
          location.hash = location.hash.startsWith('#/juego/') ? '#/catalogo' : '#/';
        }
      }
    });

    window.addEventListener('hashchange', route);
    route();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
