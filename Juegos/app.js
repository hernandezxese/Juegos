(() => {
  'use strict';

  const STORAGE_KEY = 'ps1_vault_games_v1';
  const PIN_KEY = 'ps1_vault_pin_v1';
  const RAWG_KEY = 'ps1_vault_rawg_key_v1';
  const CRT_KEY = 'ps1_vault_crt_v1';
  const PAGE_SIZE = 48;

  const CONSOLES_ORDER = ['PS1', 'PS2', 'PS3', 'PS4', 'PS5', 'Switch', 'Switch 2', 'SNES', 'NES', 'GBA'];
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

  // Estado global
  const state = {
    games: [],
    privateMode: false,
    page: 1,
    filters: {
      q: '',
      consola: 'ALL',
      region: 'ALL',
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
    batchStop: false
  };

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

  // Persistencia
  function loadGames() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          state.games = parsed;
          return;
        }
      }
    } catch (e) {
      console.warn('Error leyendo localStorage:', e);
    }
    state.games = JSON.parse(JSON.stringify(window.INITIAL_GAMES || []));
    saveGames();
  }

  function saveGames() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.games));
    } catch (e) {
      toast('Aviso: espacio de LocalStorage lleno. Exporta un respaldo JSON.');
    }
    updateFooterStatus();
  }

  function getPin() {
    return localStorage.getItem(PIN_KEY) || '1994';
  }

  function getRawgKey() {
    return localStorage.getItem(RAWG_KEY) || '';
  }

  function updateFooterStatus() {
    const el = $('#footer-status');
    if (el) {
      const covers = state.games.filter(g => g.caratula).length;
      el.textContent = `SLOT 1 // ${state.games.length} TÍTULOS · ${covers} CARÁTULAS`;
    }
  }

  // Filtrado y ordenamiento
  function getFilteredGames() {
    const f = state.filters;
    const q = f.q.trim().toLowerCase();

    let list = state.games.filter(g => {
      if (f.consola !== 'ALL' && g.consola !== f.consola) return false;
      if (f.region !== 'ALL' && g.region !== f.region) return false;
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
          g.titulo,
          g.tituloOriginalExcel,
          g.consola,
          g.desarrollador,
          g.genero,
          g.detalle,
          g.edicion,
          g.region
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (f.sort) {
        case 'az': return a.titulo.localeCompare(b.titulo, 'es');
        case 'za': return b.titulo.localeCompare(a.titulo, 'es');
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

  // Render helper: Carátula o Placeholder estilizado
  function renderCoverMarkup(g, showBadges = true) {
    const badgesTop = showBadges ? `
      <div class="cover-badges-top">
        <span class="badge badge-console">${esc(g.consola)}</span>
        <span class="badge badge-region">${esc(g.region)}</span>
      </div>` : '';

    const bottomTags = [];
    if (g.formatoEspecial === 'Repro' || g.estadoFisico === 'Repro') bottomTags.push('<span class="badge badge-repro">Repro</span>');
    if (g.formatoEspecial === 'Solo CD' || g.estadoFisico === 'Solo CD') bottomTags.push('<span class="badge badge-solocd">Solo CD</span>');
    if (g.estadoFisico === 'Sellado') bottomTags.push('<span class="badge badge-sellado">Sellado</span>');
    if (g.esEdicionEspecial && g.edicion) bottomTags.push(`<span class="badge badge-special">${esc(g.edicion)}</span>`);
    if (g.intercambiable) bottomTags.push('<span class="badge badge-trade">Intercambiable</span>');
    if (g.estadoJuego === 'Completado') bottomTags.push('<span class="badge badge-done">✓ Completado</span>');
    else if (g.estadoJuego === 'Jugando') bottomTags.push('<span class="badge badge-playing">▶ Jugando</span>');

    const badgesBottom = (showBadges && bottomTags.length)
      ? `<div class="cover-badges-bottom">${bottomTags.slice(0, 3).join('')}</div>`
      : '';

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

    return `
      <div class="cover-box ${consoleClass(g.consola)}">
        ${imgOrPh}
        ${badgesTop}
        ${badgesBottom}
      </div>
    `;
  }

  // =========================================================
  // VISTA 1: DASHBOARD + GALERÍA
  // =========================================================
  function renderHome() {
    const app = $('#app');
    const total = state.games.length;
    const completed = state.games.filter(g => g.estadoJuego === 'Completado').length;
    const playing = state.games.filter(g => g.estadoJuego === 'Jugando').length;
    const pending = total - completed - playing;
    const tradable = state.games.filter(g => g.intercambiable).length;
    const specials = state.games.filter(g => g.esEdicionEspecial).length;
    const sealed = state.games.filter(g => g.estadoFisico === 'Sellado').length;

    const pctDone = total ? Math.round((completed / total) * 100) : 0;
    const pctPlay = total ? Math.round((playing / total) * 100) : 0;

    // Finanzas (solo Modo Privado)
    let financeHTML = '';
    if (state.privateMode) {
      const withBuy = state.games.filter(g => typeof g.valorCompraCLP === 'number' && !Number.isNaN(g.valorCompraCLP));
      const totalBuy = withBuy.reduce((s, g) => s + g.valorCompraCLP, 0);
      const withCurr = state.games.filter(g => typeof g.valorActualCLP === 'number' && !Number.isNaN(g.valorActualCLP));
      const totalCurr = withCurr.reduce((s, g) => s + g.valorActualCLP, 0);
      const avgBuy = withBuy.length ? Math.round(totalBuy / withBuy.length) : 0;

      financeHTML = `
        <div class="dash-grid" style="margin-top:12px;">
          <div class="stat-card private-card">
            <span class="stat-label">🔓 Inversión Registrada (CLP)</span>
            <span class="stat-value">${formatCLP(totalBuy)}</span>
            <span class="stat-sub">${withBuy.length} de ${total} juegos con precio</span>
          </div>
          <div class="stat-card private-card">
            <span class="stat-label">Valor Actual Aprox. (CLP)</span>
            <span class="stat-value">${withCurr.length ? formatCLP(totalCurr) : 'Sin datos'}</span>
            <span class="stat-sub">${withCurr.length} juegos tasados</span>
          </div>
          <div class="stat-card private-card">
            <span class="stat-label">Promedio por Juego</span>
            <span class="stat-value">${formatCLP(avgBuy)}</span>
            <span class="stat-sub">Sobre juegos con valor de compra</span>
          </div>
        </div>
      `;
    }

    // Contadores por consola
    const consoleCounts = {};
    state.games.forEach(g => { consoleCounts[g.consola] = (consoleCounts[g.consola] || 0) + 1; });
    const orderedConsoles = CONSOLES_ORDER.filter(c => consoleCounts[c]);
    Object.keys(consoleCounts).forEach(c => { if (!orderedConsoles.includes(c)) orderedConsoles.push(c); });

    const consolePillsHTML = [
      `<button class="console-pill ${state.filters.consola === 'ALL' ? 'active' : ''}" data-console="ALL">Todas <span class="pill-count">${total}</span></button>`,
      ...orderedConsoles.map(c => `
        <button class="console-pill ${state.filters.consola === c ? 'active' : ''}" data-console="${esc(c)}">
          ${esc(c)} <span class="pill-count">${consoleCounts[c]}</span>
        </button>
      `)
    ].join('');

    // Opciones dinámicas de filtros
    const regions = [...new Set(state.games.map(g => g.region).filter(Boolean))].sort();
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
      ? pageItems.map(g => `
          <article class="game-card" data-slug="${esc(g.slug)}" tabindex="0" role="button" aria-label="Ver ${esc(g.titulo)}">
            ${renderCoverMarkup(g, true)}
            <div class="card-body">
              <h3 class="card-title">${esc(g.titulo)}</h3>
              <div class="card-meta">
                <span>${g.anio || '—'} · ${esc(g.genero || '')}</span>
              </div>
              ${state.privateMode ? `
                <div class="card-price">
                  <span>Compra:</span>
                  <span>${g.valorCompraCLP !== null && g.valorCompraCLP !== undefined ? formatCLP(g.valorCompraCLP) : '—'}</span>
                </div>
              ` : ''}
            </div>
          </article>
        `).join('')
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
      <!-- DASHBOARD -->
      <section class="ps-panel" aria-label="Resumen de colección">
        <div class="section-header">
          <h2 class="section-title"><span class="g-cro">✕</span> Dashboard de Colección</h2>
          <span class="mono" style="font-size:11px; color:var(--text-dim);">10 PLATAFORMAS ACTIVAS</span>
        </div>

        <div class="dash-grid">
          <div class="stat-card">
            <span class="stat-label">Total Juegos</span>
            <span class="stat-value">${total}</span>
            <span class="stat-sub">${orderedConsoles.length} consolas</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Completados</span>
            <span class="stat-value" style="color:var(--ps-tri)">${completed}</span>
            <span class="stat-sub">${pctDone}% · ${playing} jugando · ${pending} pend.</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Intercambiables</span>
            <span class="stat-value" style="color:var(--ps-squ)">${tradable}</span>
            <span class="stat-sub">Disponibles para cambio</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Ed. Especiales / Sellados</span>
            <span class="stat-value" style="color:var(--gold)">${specials} / ${sealed}</span>
            <span class="stat-sub">Piezas destacadas</span>
          </div>
        </div>

        <div class="progress-wrap">
          <div class="progress-bar-track" title="Progreso de juegos completados">
            <div class="progress-seg-done" style="width:${pctDone}%"></div>
            <div class="progress-seg-play" style="width:${pctPlay}%"></div>
          </div>
          <div class="progress-legend">
            <span><strong class="g-tri">●</strong> Completados: ${completed}</span>
            <span><strong class="g-cro">●</strong> Jugando: ${playing}</span>
            <span><strong style="color:var(--text-dim)">●</strong> Pendientes: ${pending}</span>
          </div>
        </div>

        ${financeHTML}
      </section>

      <!-- CONSOLAS + FILTROS -->
      <section class="ps-panel" aria-label="Filtros y búsqueda">
        <div class="console-strip" id="console-strip">${consolePillsHTML}</div>

        <div class="search-row" style="margin-top:12px;">
          <div class="search-input-wrap">
            <span class="search-icon">🔍</span>
            <input id="f-search" type="search" class="ps-input" placeholder="Buscar por título, desarrollador, género, detalle..." value="${esc(state.filters.q)}" />
          </div>
          <button id="btn-reset-filters" class="btn-ps" title="Limpiar filtros">
            <span class="g-tri">△</span> Limpiar filtros
          </button>
        </div>

        <div class="filters-bar">
          <div class="filter-group">
            <label class="field-label" for="f-region">Región</label>
            <select id="f-region" class="ps-select">
              <option value="ALL">Todas las regiones</option>
              ${regions.map(r => `<option value="${esc(r)}" ${state.filters.region === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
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
            <label class="field-label" for="f-estado-juego">Progreso</label>
            <select id="f-estado-juego" class="ps-select">
              <option value="ALL" ${state.filters.estadoJuego === 'ALL' ? 'selected' : ''}>Todos</option>
              <option value="Pendiente" ${state.filters.estadoJuego === 'Pendiente' ? 'selected' : ''}>Pendientes</option>
              <option value="Jugando" ${state.filters.estadoJuego === 'Jugando' ? 'selected' : ''}>Jugando</option>
              <option value="Completado" ${state.filters.estadoJuego === 'Completado' ? 'selected' : ''}>Completados</option>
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
              <option value="SI" ${state.filters.edicionEspecial === 'SI' ? 'selected' : ''}>Solo ediciones especiales</option>
              <option value="NO" ${state.filters.edicionEspecial === 'NO' ? 'selected' : ''}>Solo edición estándar</option>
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
        ${state.privateMode ? `<button class="btn-ps btn-ps-primary" id="btn-quick-add">+ Agregar juego</button>` : ''}
      </div>

      <section class="games-grid" id="games-grid" aria-label="Galería de juegos">
        ${cardsHTML}
      </section>

      ${paginationHTML}
    `;

    bindHomeEvents();
  }

  function bindHomeEvents() {
    $('#console-strip')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.console-pill');
      if (!btn) return;
      state.filters.consola = btn.dataset.console;
      state.page = 1;
      renderHome();
    });

    const searchInput = $('#f-search');
    if (searchInput) {
      let timer;
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          state.filters.q = searchInput.value;
          state.page = 1;
          renderHome();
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
        state.filters[key] = el.value;
        state.page = 1;
        renderHome();
      });
    };
    bindSelect('#f-region', 'region');
    bindSelect('#f-estado-fis', 'estadoFisico');
    bindSelect('#f-estado-juego', 'estadoJuego');
    bindSelect('#f-intercambiable', 'intercambiable');
    bindSelect('#f-edicion', 'edicionEspecial');
    bindSelect('#f-decada', 'decada');
    bindSelect('#f-anio', 'anio');
    bindSelect('#f-sort', 'sort');

    $('#btn-reset-filters')?.addEventListener('click', () => {
      state.filters = {
        q: '', consola: 'ALL', region: 'ALL', estadoFisico: 'ALL',
        estadoJuego: 'ALL', intercambiable: 'ALL', edicionEspecial: 'ALL',
        decada: 'ALL', anio: 'ALL', sort: 'consola'
      };
      state.page = 1;
      renderHome();
      toast('Filtros restablecidos');
    });

    $('#btn-quick-add')?.addEventListener('click', () => {
      state.editingId = null;
      state.adminTab = 'form';
      location.hash = '#/admin';
    });

    $('#games-grid')?.addEventListener('click', (e) => {
      const card = e.target.closest('.game-card');
      if (!card) return;
      location.hash = `#/juego/${card.dataset.slug}`;
    });

    $('#games-grid')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('.game-card');
        if (card) {
          e.preventDefault();
          location.hash = `#/juego/${card.dataset.slug}`;
        }
      }
    });

    $('#pg-prev')?.addEventListener('click', () => {
      if (state.page > 1) { state.page--; renderHome(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    $('#pg-next')?.addEventListener('click', () => {
      state.page++; renderHome(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // =========================================================
  // VISTA 2: PÁGINA DEDICADA POR JUEGO (#/juego/slug)
  // =========================================================
  function renderGameDetail(slug) {
    const app = $('#app');
    const game = state.games.find(g => g.slug === slug);
    if (!game) {
      app.innerHTML = `
        <div class="ps-panel empty-state">
          <h3>Juego no encontrado</h3>
          <p>El título solicitado no existe en tu colección.</p>
          <a href="#/" class="btn-ps btn-ps-primary" style="margin-top:14px;">← Volver a la galería</a>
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

    const badges = [
      `<span class="badge badge-console ${consoleClass(game.consola)}">${esc(game.consola)}</span>`,
      `<span class="badge badge-region">${esc(game.region)}</span>`,
      `<span class="badge">${esc(game.estadoFisico)}</span>`
    ];
    if (game.formatoEspecial === 'Repro') badges.push('<span class="badge badge-repro">Repro</span>');
    if (game.formatoEspecial === 'Solo CD') badges.push('<span class="badge badge-solocd">Solo CD</span>');
    if (game.edicion) badges.push(`<span class="badge badge-special">${esc(game.edicion)}</span>`);
    if (game.intercambiable) badges.push('<span class="badge badge-trade">Intercambiable</span>');

    let financeBlock = '';
    if (state.privateMode) {
      const hasBuy = typeof game.valorCompraCLP === 'number' && !Number.isNaN(game.valorCompraCLP);
      const hasCurr = typeof game.valorActualCLP === 'number' && !Number.isNaN(game.valorActualCLP);
      const diff = (hasBuy && hasCurr) ? (game.valorActualCLP - game.valorCompraCLP) : null;

      financeBlock = `
        <div class="finance-panel">
          <div class="section-header" style="margin-bottom:6px;">
            <span class="section-title" style="color:var(--ps-tri);">🔓 Información Privada (CLP)</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn-ps" id="btn-fetch-single-cover">🖼 Buscar carátula (RAWG)</button>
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
        <a href="#/" class="btn-ps"><span class="g-cir">○</span> Volver a la galería</a>
        <div style="display:flex; gap:8px;">
          ${prevGame ? `<a href="#/juego/${esc(prevGame.slug)}" class="btn-ps">← ${esc(prevGame.titulo.slice(0, 22))}${prevGame.titulo.length > 22 ? '…' : ''}</a>` : ''}
          ${nextGame ? `<a href="#/juego/${esc(nextGame.slug)}" class="btn-ps">${esc(nextGame.titulo.slice(0, 22))}${nextGame.titulo.length > 22 ? '…' : ''} →</a>` : ''}
        </div>
      </div>

      <article class="ps-panel">
        <div class="detail-layout">
          <div class="detail-cover-wrap">
            ${renderCoverMarkup(game, false)}
          </div>

          <div>
            <h1 class="detail-title">${esc(game.titulo)}</h1>
            <div class="detail-badges">${badges.join('')}</div>

            <!-- Controles rápidos -->
            <div class="quick-controls">
              <div>
                <div class="field-label" style="margin-bottom:6px;">Estado de progreso</div>
                <div class="status-btn-group">
                  ${['Pendiente', 'Jugando', 'Completado'].map(st => `
                    <button class="status-chip ${game.estadoJuego === st ? 'active-' + st : ''}" data-status="${st}">${st}</button>
                  `).join('')}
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
              <div class="spec-item"><div class="spec-key">Consola</div><div class="spec-val">${esc(game.consola)}</div></div>
              <div class="spec-item"><div class="spec-key">Año / Década</div><div class="spec-val mono">${game.anio || '—'} (${esc(game.decada || '—')})</div></div>
              <div class="spec-item"><div class="spec-key">Región</div><div class="spec-val mono">${esc(game.region)}</div></div>
              <div class="spec-item"><div class="spec-key">Género</div><div class="spec-val">${esc(game.genero || '—')}</div></div>
              <div class="spec-item"><div class="spec-key">Desarrollador</div><div class="spec-val">${esc(game.desarrollador || '—')}</div></div>
              <div class="spec-item"><div class="spec-key">Estado Físico</div><div class="spec-val">${esc(game.estadoFisico || '—')}</div></div>
              <div class="spec-item"><div class="spec-key">Edición</div><div class="spec-val">${esc(game.edicion || 'Estándar')}</div></div>
              <div class="spec-item"><div class="spec-key">Detalle / Notas</div><div class="spec-val">${esc(game.detalle || 'Sin observaciones')}</div></div>
            </div>

            ${financeBlock}
          </div>
        </div>
      </article>
    `;

    // Eventos rápidos de estado
    app.querySelectorAll('[data-status]').forEach(btn => {
      btn.addEventListener('click', () => {
        game.estadoJuego = btn.dataset.status;
        saveGames();
        toast(`Estado actualizado a: ${game.estadoJuego}`);
        renderGameDetail(game.slug);
      });
    });

    $('#btn-toggle-trade')?.addEventListener('click', () => {
      game.intercambiable = !game.intercambiable;
      saveGames();
      toast(game.intercambiable ? 'Marcado como intercambiable' : 'Quitado de intercambiables');
      renderGameDetail(game.slug);
    });

    $('#btn-edit-game')?.addEventListener('click', () => {
      state.editingId = game.id;
      state.adminTab = 'form';
      location.hash = `#/admin/editar/${game.id}`;
    });

    $('#btn-delete-game')?.addEventListener('click', () => {
      if (confirm(`¿Eliminar "${game.titulo}" (${game.consola}) de tu colección?`)) {
        state.games = state.games.filter(g => g.id !== game.id);
        saveGames();
        toast('Juego eliminado');
        location.hash = '#/';
      }
    });

    $('#btn-fetch-single-cover')?.addEventListener('click', async () => {
      const apiKey = getRawgKey();
      if (!apiKey) {
        toast('Configura tu API Key gratuita de RAWG en Panel Admin → Carátulas.');
        state.adminTab = 'covers';
        location.hash = '#/admin';
        return;
      }
      toast('Buscando carátula en RAWG...');
      const res = await fetchRawgGame(game.titulo, apiKey);
      if (res && res.background_image) {
        game.caratula = res.background_image;
        saveGames();
        toast('¡Carátula encontrada y guardada!');
        renderGameDetail(game.slug);
      } else {
        toast('No se encontró carátula automática. Puedes pegar una URL en Editar ficha.');
      }
    });
  }

  // =========================================================
  // VISTA 3: PANEL DE ADMINISTRACIÓN (#/admin)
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
        <a href="#/" class="btn-ps"><span class="g-cir">○</span> Volver a la galería</a>
        <span class="mono" style="color:var(--ps-tri); font-size:12px;">🔓 MODO ADMIN ACTIVO</span>
      </div>

      <section class="ps-panel">
        <div class="admin-tabs">
          <button class="btn-ps ${state.adminTab === 'form' ? 'btn-ps-primary' : ''}" data-tab="form">
            ${editingGame ? '✎ Editar Juego' : '+ Agregar Juego'}
          </button>
          <button class="btn-ps ${state.adminTab === 'covers' ? 'btn-ps-primary' : ''}" data-tab="covers">
            🖼 Carátulas Automáticas (RAWG)
          </button>
          <button class="btn-ps ${state.adminTab === 'backup' ? 'btn-ps-primary' : ''}" data-tab="backup">
            💾 Respaldo JSON y PIN
          </button>
        </div>

        <div id="admin-tab-content"></div>
      </section>
    `;

    app.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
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
            <label class="field-label" for="gf-region">Región</label>
            <input id="gf-region" class="ps-input" value="${esc(val('region', 'USA'))}" placeholder="USA, EU, JAP, MEX..." />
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
            <label class="field-label" for="gf-edicion">Edición (ej. Greatest Hits, 3 tornillos)</label>
            <input id="gf-edicion" class="ps-input" value="${esc(val('edicion'))}" />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-detalle">Detalle / Observaciones</label>
            <input id="gf-detalle" class="ps-input" value="${esc(val('detalle'))}" placeholder="Sellado, label gastado, etc." />
          </div>
          <div class="filter-group">
            <label class="field-label" for="gf-estado-juego">Progreso</label>
            <select id="gf-estado-juego" class="ps-select">
              ${['Pendiente', 'Jugando', 'Completado'].map(s => `<option value="${s}" ${val('estadoJuego', 'Pendiente') === s ? 'selected' : ''}>${s}</option>`).join('')}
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
            <label class="field-label" for="gf-caratula">URL de Carátula (o busca con RAWG)</label>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <input id="gf-caratula" class="ps-input" style="flex:1;" value="${esc(val('caratula'))}" placeholder="https://..." />
              <button type="button" class="btn-ps" id="btn-rawg-autocomplete">✨ Autocompletar con RAWG</button>
            </div>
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

    $('#btn-cancel-edit')?.addEventListener('click', () => {
      state.editingId = null;
      location.hash = `#/juego/${g.slug}`;
    });

    $('#btn-rawg-autocomplete')?.addEventListener('click', async () => {
      const title = $('#gf-titulo').value.trim();
      const apiKey = getRawgKey();
      if (!title) return toast('Escribe un título primero.');
      if (!apiKey) return toast('Guarda tu API Key de RAWG en la pestaña "Carátulas Automáticas".');
      toast('Consultando RAWG...');
      const data = await fetchRawgGame(title, apiKey);
      if (!data) return toast('No se encontraron coincidencias en RAWG.');
      if (data.background_image) $('#gf-caratula').value = data.background_image;
      if (data.released && !$('#gf-anio').value) $('#gf-anio').value = data.released.slice(0, 4);
      if (data.genres?.length && !$('#gf-genero').value) $('#gf-genero').value = data.genres.map(x => x.name).join(' / ');
      toast('¡Datos autocompletados!');
    });

    $('#game-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const titulo = $('#gf-titulo').value.trim();
      const consola = $('#gf-consola').value;
      const anioVal = $('#gf-anio').value ? parseInt($('#gf-anio').value, 10) : null;
      const decada = anioVal ? `${Math.floor(anioVal / 10) * 10}s` : 'Sin definir';
      const compraVal = $('#gf-compra').value !== '' ? parseInt($('#gf-compra').value, 10) : null;
      const actualVal = $('#gf-actual').value !== '' ? parseInt($('#gf-actual').value, 10) : null;
      const estadoFis = $('#gf-estado-fis').value;

      let formatoEspecial = null;
      if (estadoFis === 'Repro') formatoEspecial = 'Repro';
      else if (estadoFis === 'Solo CD') formatoEspecial = 'Solo CD';
      else if (estadoFis === 'Pirata de época') formatoEspecial = 'Pirata de época';

      if (isEdit) {
        Object.assign(g, {
          titulo,
          consola,
          formatoEspecial,
          region: $('#gf-region').value.trim().toUpperCase() || 'SIN REGION',
          anio: anioVal,
          decada,
          genero: $('#gf-genero').value.trim(),
          desarrollador: $('#gf-dev').value.trim(),
          estadoFisico: estadoFis,
          edicion: $('#gf-edicion').value.trim(),
          detalle: $('#gf-detalle').value.trim(),
          estadoJuego: $('#gf-estado-juego').value,
          valorCompraCLP: compraVal,
          valorActualCLP: actualVal,
          caratula: $('#gf-caratula').value.trim(),
          esEdicionEspecial: $('#gf-especial').checked,
          intercambiable: $('#gf-trade').checked
        });
        saveGames();
        state.editingId = null;
        toast('Ficha actualizada correctamente');
        location.hash = `#/juego/${g.slug}`;
      } else {
        const baseSlug = slugify(`${titulo}-${consola}`);
        let slug = baseSlug;
        let n = 2;
        while (state.games.some(x => x.slug === slug)) {
          slug = `${baseSlug}-${n++}`;
        }
        const newGame = {
          id: `${slugify(consola)}-${Date.now()}`,
          slug,
          titulo,
          tituloOriginalExcel: titulo,
          consola,
          formatoEspecial,
          region: $('#gf-region').value.trim().toUpperCase() || 'USA',
          anio: anioVal,
          decada,
          genero: $('#gf-genero').value.trim() || 'Por definir',
          desarrollador: $('#gf-dev').value.trim() || 'Por definir',
          caratula: $('#gf-caratula').value.trim(),
          estadoFisico: estadoFis,
          detalle: $('#gf-detalle').value.trim(),
          edicion: $('#gf-edicion').value.trim(),
          esEdicionEspecial: $('#gf-especial').checked,
          estadoJuego: $('#gf-estado-juego').value,
          intercambiable: $('#gf-trade').checked,
          valorCompraCLP: compraVal,
          valorActualCLP: actualVal
        };
        state.games.unshift(newGame);
        saveGames();
        toast('¡Juego agregado a la colección!');
        location.hash = `#/juego/${newGame.slug}`;
      }
    });
  }

  function renderAdminCovers() {
    const container = $('#admin-tab-content');
    const missingTotal = state.games.filter(g => !g.caratula).length;
    const savedKey = getRawgKey();

    container.innerHTML = `
      <h2 class="section-title" style="margin-bottom:10px;">Descarga automática de carátulas (RAWG.io API)</h2>
      <p style="color:var(--text-muted); margin-bottom:14px;">
        Obtén una API Key gratuita en <strong>rawg.io/apidocs</strong> (toma 1 minuto), pégala aquí y el sistema descargará automáticamente las carátulas de tus <strong>${missingTotal}</strong> juegos pendientes, guardándolas en tu navegador.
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
          <label class="field-label" for="batch-console-select">Consola a procesar</label>
          <select id="batch-console-select" class="ps-select">
            <option value="ALL">Toda la colección (${missingTotal} sin carátula)</option>
            ${CONSOLES_ORDER.map(c => {
              const m = state.games.filter(g => g.consola === c && !g.caratula).length;
              return `<option value="${c}">${c} (${m} pendientes)</option>`;
            }).join('')}
          </select>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn-ps btn-ps-success" id="btn-start-batch">▶ Iniciar descarga de carátulas</button>
        <button class="btn-ps btn-ps-danger hidden" id="btn-stop-batch">■ Detener</button>
      </div>

      <div id="batch-progress-wrap" class="progress-wrap hidden" style="margin-top:14px;">
        <div class="progress-bar-track">
          <div id="batch-bar" class="progress-seg-done" style="width:0%"></div>
        </div>
        <div id="batch-status" class="mono" style="font-size:11px; color:var(--text-muted); margin-top:6px;"></div>
      </div>
      <div id="batch-log" class="log-box hidden"></div>
    `;

    $('#btn-save-rawg').addEventListener('click', () => {
      const k = $('#rawg-key-input').value.trim();
      localStorage.setItem(RAWG_KEY, k);
      toast(k ? 'API Key de RAWG guardada' : 'API Key eliminada');
    });

    $('#btn-stop-batch').addEventListener('click', () => {
      state.batchStop = true;
      toast('Deteniendo proceso...');
    });

    $('#btn-start-batch').addEventListener('click', async () => {
      const apiKey = $('#rawg-key-input').value.trim() || getRawgKey();
      if (!apiKey) return toast('Primero ingresa y guarda tu RAWG API Key.');
      localStorage.setItem(RAWG_KEY, apiKey);

      const targetConsole = $('#batch-console-select').value;
      const queue = state.games.filter(g => !g.caratula && (targetConsole === 'ALL' || g.consola === targetConsole));
      if (!queue.length) return toast('Todos los juegos seleccionados ya tienen carátula.');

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
        if (res && res.background_image) {
          g.caratula = res.background_image;
          ok++;
          logBox.innerHTML += `<div style="color:var(--ps-tri)">[OK] ${esc(g.titulo)} (${esc(g.consola)})</div>`;
        } else {
          logBox.innerHTML += `<div style="color:var(--text-dim)">[--] Sin resultado: ${esc(g.titulo)}</div>`;
        }
        logBox.scrollTop = logBox.scrollHeight;
        if (i % 5 === 0) saveGames();
        await new Promise(r => setTimeout(r, 260));
      }

      saveGames();
      state.batchRunning = false;
      $('#btn-start-batch').disabled = false;
      $('#btn-stop-batch').classList.add('hidden');
      $('#batch-status').textContent = `Finalizado: ${ok} carátulas nuevas guardadas.`;
      toast(`Proceso completado: ${ok} carátulas agregadas.`);
    });
  }

  function renderAdminBackup() {
    const container = $('#admin-tab-content');
    container.innerHTML = `
      <h2 class="section-title" style="margin-bottom:12px;">Respaldo de Base de Datos y Seguridad</h2>
      <div class="form-grid">
        <div class="spec-item">
          <div class="spec-key">Exportar respaldo completo</div>
          <p style="font-size:12px; color:var(--text-muted); margin:6px 0 12px;">
            Descarga tu <code>games.json</code> actualizado con todos tus cambios, estados, precios CLP y URLs de carátulas.
          </p>
          <button class="btn-ps btn-ps-primary" id="btn-export-json">⬇ Descargar games.json</button>
        </div>

        <div class="spec-item">
          <div class="spec-key">Importar respaldo JSON</div>
          <p style="font-size:12px; color:var(--text-muted); margin:6px 0 12px;">
            Restaura tu colección desde un archivo <code>games.json</code> guardado previamente.
          </p>
          <input type="file" id="import-json-file" accept=".json" class="ps-input" style="margin-bottom:8px;" />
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
          <div class="spec-key">Restaurar catálogo original del Excel</div>
          <p style="font-size:12px; color:var(--text-muted); margin:6px 0 12px;">
            Borra los cambios locales y vuelve a los 320 juegos originales generados desde tu Excel.
          </p>
          <button class="btn-ps btn-ps-danger" id="btn-reset-original">↺ Restaurar original</button>
        </div>
      </div>
    `;

    $('#btn-export-json').addEventListener('click', () => {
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
      if (!file) return toast('Selecciona un archivo .json primero.');
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!Array.isArray(parsed)) throw new Error('Formato inválido');
          state.games = parsed;
          saveGames();
          toast(`¡Importados ${parsed.length} juegos correctamente!`);
          location.hash = '#/';
        } catch (err) {
          toast('Error: el archivo JSON no es válido.');
        }
      };
      reader.readAsText(file);
    });

    $('#btn-change-pin').addEventListener('click', () => {
      const np = $('#new-pin-input').value.trim();
      if (np.length < 4) return toast('El PIN debe tener al menos 4 dígitos.');
      localStorage.setItem(PIN_KEY, np);
      $('#new-pin-input').value = '';
      toast('PIN actualizado correctamente');
    });

    $('#btn-reset-original').addEventListener('click', () => {
      if (confirm('¿Seguro que deseas descartar los cambios locales y restaurar los 320 juegos originales?')) {
        state.games = JSON.parse(JSON.stringify(window.INITIAL_GAMES || []));
        saveGames();
        toast('Catálogo original restaurado');
        location.hash = '#/';
      }
    });
  }

  // RAWG API Helper
  async function fetchRawgGame(title, apiKey) {
    try {
      const url = `https://api.rawg.io/api/games?key=${encodeURIComponent(apiKey)}&search=${encodeURIComponent(title)}&page_size=1`;
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const json = await resp.json();
      return json.results && json.results.length ? json.results[0] : null;
    } catch (e) {
      return null;
    }
  }

  // =========================================================
  // MODO PRIVADO & MODAL PIN
  // =========================================================
  function updatePrivateUI() {
    const btn = $('#btn-private-toggle');
    const icon = $('#private-icon');
    const label = $('#private-label');
    const adminBtn = $('#btn-admin-nav');

    if (state.privateMode) {
      btn.classList.add('unlocked');
      icon.textContent = '🔓';
      label.textContent = 'Modo Privado ON';
      adminBtn.classList.remove('hidden');
    } else {
      btn.classList.remove('unlocked');
      icon.textContent = '🔒';
      label.textContent = 'Modo Privado';
      adminBtn.classList.add('hidden');
      if (state.filters.sort === 'price-desc' || state.filters.sort === 'price-asc') {
        state.filters.sort = 'consola';
      }
    }
  }

  function openPinModal() {
    $('#pin-error').classList.add('hidden');
    $('#pin-input').value = '';
    $('#pin-modal').classList.remove('hidden');
    setTimeout(() => $('#pin-input').focus(), 40);
  }

  function closePinModal() {
    $('#pin-modal').classList.add('hidden');
  }

  // =========================================================
  // ROUTER SPA
  // =========================================================
  function route() {
    const hash = location.hash || '#/';
    if (hash.startsWith('#/juego/')) {
      const slug = decodeURIComponent(hash.replace('#/juego/', ''));
      renderGameDetail(slug);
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
    }
  }

  // Inicialización
  function init() {
    loadGames();
    updatePrivateUI();
    updateFooterStatus();

    // CRT preferencia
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
    });

    $('#btn-private-toggle').addEventListener('click', () => {
      if (state.privateMode) {
        state.privateMode = false;
        updatePrivateUI();
        toast('Modo Privado bloqueado');
        route();
      } else {
        openPinModal();
      }
    });

    $('#btn-admin-nav').addEventListener('click', () => {
      state.editingId = null;
      location.hash = '#/admin';
    });

    $('#pin-modal-close').addEventListener('click', closePinModal);
    $('#pin-cancel').addEventListener('click', closePinModal);
    $('#pin-modal').addEventListener('click', (e) => {
      if (e.target.id === 'pin-modal') closePinModal();
    });

    $('#pin-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if ($('#pin-input').value.trim() === getPin()) {
        state.privateMode = true;
        closePinModal();
        updatePrivateUI();
        toast('🔓 Modo Privado desbloqueado');
        route();
      } else {
        $('#pin-error').classList.remove('hidden');
        $('#pin-input').select();
      }
    });

    // Atajo ESC (○ Volver)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('#pin-modal').classList.contains('hidden')) {
          closePinModal();
        } else if (location.hash && location.hash !== '#/') {
          location.hash = '#/';
        }
      }
    });

    window.addEventListener('hashchange', route);
    route();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
