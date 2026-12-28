/**
 * IVÀNMY PORTAFOLIO — INTERACCIÓN REPISA FÍSICA, EVENTOS Y SUBPÁGINAS
 * - Inicio centrado en Orinn (índice 3).
 * - Arrastre horizontal paso a paso (mouse y táctil) + selección por teclado/click.
 * - Hover/click independiente entre portada y contraportada (también reutilizado en fichas de juego).
 * - Carrusel de eventos y lightbox compartido para galerías.
 */

const gamesData = [
  { id: 'genetrace', title: 'Genetrace', slug: 'genetrace' },
  { id: '32-segundos', title: '32 Segundos', slug: '32-segundos' },
  { id: 'orinn', title: 'Orinn', slug: 'orinn' },
  { id: 'pixelfest', title: 'PixelFest', slug: 'pixelfest' },
  { id: 'samurai-fighters', title: 'Samurai Fighters', slug: 'samurai-fighters' },
  { id: 'shoot-the-beat', title: 'Shoot The Beat', slug: 'shoot-the-beat' },
  { id: 'the-journey-of-migas', title: 'The Journey of Migas!', slug: 'the-journey-of-migas' }
];

let currentIndex = 3;

const gameSavedSides = {
  'genetrace': 'front',
  '32-segundos': 'front',
  'pixelfest': 'front',
  'orinn': 'front',
  'samurai-fighters': 'front',
  'shoot-the-beat': 'front',
  'the-journey-of-migas': 'front'
};

const MAIN_SCRIPT_SRC = document.currentScript ? document.currentScript.src : '';
initBrandLoader();

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initSingleLineTitles();
  initProjectHeroCaseSync();
  initShelf();
  initStandaloneCaseFlips();
  initPlayableEmbeds();
  initRoleBubbles();
  initProjectDossier();
  initEventGroupToggles();
  initAppModals();
  initGalleryShowcase();
  initGameplayFloatDock();
  initEventsCarousel();
  initTetrisSeam();
  initBioTimeline();
  initLightbox();
});

/* AJUSTAR TITULOS PRINCIPALES (.project-title) PARA MANTENER SIEMPRE UNA SOLA LINEA */
function initSingleLineTitles() {
  const titles = Array.from(document.querySelectorAll('.project-title'));
  if (titles.length === 0) return;

  function fitTitle(title) {
    title.style.fontSize = '';
    const parent = title.parentElement;
    if (!parent) return;

    const pcs = getComputedStyle(parent);
    const padX = (parseFloat(pcs.paddingLeft) || 0) + (parseFloat(pcs.paddingRight) || 0);
    const maxW = Math.floor(parent.clientWidth - padX);
    if (maxW <= 0) return;

    const naturalW = title.scrollWidth;
    if (naturalW <= maxW) return;

    const baseSize = parseFloat(getComputedStyle(title).fontSize) || 24;
    let nextSize = Math.max(12, Math.floor((baseSize * (maxW / naturalW)) * 10) / 10);
    title.style.fontSize = `${nextSize}px`;

    let guard = 0;
    while (title.scrollWidth > maxW && nextSize > 12 && guard < 12) {
      nextSize = Math.max(12, Math.floor((nextSize - 0.5) * 10) / 10);
      title.style.fontSize = `${nextSize}px`;
      guard += 1;
    }
  }

  function fitAll() {
    titles.forEach(fitTitle);
  }

  fitAll();
  window.addEventListener('resize', fitAll);
  window.addEventListener('load', fitAll);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitAll);
  }

  if (typeof ResizeObserver !== 'undefined') {
    const lastWidths = new WeakMap();
    const ro = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const w = Math.round(entry.contentRect.width);
        if (lastWidths.get(entry.target) === w) return;
        lastWidths.set(entry.target, w);
        const t = Array.from(entry.target.children).find((c) => c.classList && c.classList.contains('project-title'));
        if (t) fitTitle(t);
      });
    });
    const observed = new Set();
    titles.forEach((t) => {
      if (t.parentElement && !observed.has(t.parentElement)) {
        observed.add(t.parentElement);
        ro.observe(t.parentElement);
      }
    });
  }
}

/* ADAPTAR ALTURA DE LA CARÁTULA EN FICHAS AL BLOQUE DERECHO (TEXTO + WIDGET) */
function initProjectHeroCaseSync() {
  const heroes = Array.from(document.querySelectorAll('.project-hero'));
  if (heroes.length === 0) return;

  function syncHero(hero) {
    const showcase = hero.querySelector('.project-case-showcase');
    const pkg = showcase?.querySelector('.game-cover-package');
    const summary = hero.querySelector('.project-summary');
    if (!showcase || !pkg || !summary) return;

    if (!window.matchMedia('(min-width: 768px)').matches) {
      pkg.style.removeProperty('--case-h');
      return;
    }

    pkg.style.removeProperty('--case-h');

    const cs = getComputedStyle(showcase);
    const availW = showcase.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const summaryH = Math.ceil(summary.offsetHeight);
    if (availW <= 0 || summaryH <= 0) return;

    // --case-h es la altura interna de la caja y +14px su grosor visual; reservamos 58px para el botón lupa
    const maxHFromW = Math.floor((availW - 58) / 0.92);
    const maxHFromVp = Math.floor((window.innerHeight - 130) * 0.9);
    const desiredH = Math.round(summaryH * 1.08);
    const targetH = Math.max(260, Math.min(desiredH, maxHFromW, maxHFromVp));

    pkg.style.setProperty('--case-h', `${targetH}px`);
  }

  function syncAll() {
    heroes.forEach(syncHero);
  }

  syncAll();
  window.addEventListener('resize', syncAll);
  window.addEventListener('load', syncAll);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncAll);
  }

  if (typeof ResizeObserver !== 'undefined') {
    heroes.forEach((hero) => {
      const summary = hero.querySelector('.project-summary');
      if (!summary) return;
      const ro = new ResizeObserver(() => syncHero(hero));
      ro.observe(summary);
    });
  }
}

/* MENÚ HAMBURGUESA MÓVIL (< 768px) */
function initMobileNav() {
  const header = document.querySelector('.site-header');
  const container = header?.querySelector('.header-container');
  const nav = header?.querySelector('.header-nav');
  if (!header || !container || !nav || container.querySelector('.nav-toggle')) return;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nav-toggle d-flex d-md-none';
  toggle.setAttribute('aria-label', 'Abrir menú de navegación');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<span></span><span></span><span></span>';
  container.appendChild(toggle);

  function setMenuOpen(open) {
    header.classList.toggle('is-nav-open', open);
    document.body.classList.toggle('nav-menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
  }

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(!header.classList.contains('is-nav-open'));
  });

  nav.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('click', (e) => {
    if (header.classList.contains('is-nav-open') && !header.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-nav-open')) {
      setMenuOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && header.classList.contains('is-nav-open')) {
      setMenuOpen(false);
    }
  });
}

function initShelf() {
  const stage = document.querySelector('.shelf-stage');
  const track = document.querySelector('.shelf-track');

  if (!stage || !track || track.querySelectorAll('.game-item').length === 0) return;

  const getItems = () => Array.from(track.querySelectorAll('.game-item'));

  const getItemId = (item, fallbackIdx) => {
    if (item && item.dataset && item.dataset.slug) return item.dataset.slug;
    return (gamesData[fallbackIdx] && gamesData[fallbackIdx].id) || '';
  };

  function syncDataIndices() {
    getItems().forEach((item, idx) => {
      item.setAttribute('data-index', String(idx));
    });
  }

  function resolveInitialIndex() {
    const currentItems = getItems();
    const prefSlug = (track.dataset.initialSlug || '').trim();
    if (prefSlug) {
      const idx = currentItems.findIndex((el) => el.dataset.slug === prefSlug);
      if (idx >= 0) return idx;
    }
    const orinnIdx = currentItems.findIndex((el) => el.dataset.slug === 'orinn');
    return orinnIdx >= 0 ? orinnIdx : Math.min(3, currentItems.length - 1);
  }

  let isDragging = false;
  let hasDragged = false;
  let dragStartX = 0;
  let dragDeltaX = 0;

  // En teléfonos y tablets verticales (< 1200px portrait) usamos vitrina dedicada; en horizontal vuelve la repisa clásica
  const isPortraitVitrine = () => window.matchMedia('(max-width: 1199.98px) and (orientation: portrait)').matches;
  const isTouchTapFlip = () => window.innerWidth < 768 || isPortraitVitrine() || window.matchMedia('(pointer: coarse)').matches;

  // Inyectar título del juego dentro de la ficha móvil (visibilidad controlada por media query)
  getItems().forEach((item, i) => {
    const metaInfo = item.querySelector('.case-meta-info');
    if (metaInfo && !metaInfo.querySelector('.case-mobile-title')) {
      const titleSpan = document.createElement('span');
      titleSpan.className = 'case-mobile-title';
      titleSpan.textContent = item.dataset.title || (gamesData[i] && gamesData[i].title) || '';
      metaInfo.prepend(titleSpan);
    }
  });

  // Construir dock móvil con los lomos reales en su orden actual
  let mobileDock = stage.querySelector('.shelf-mobile-dock');
  let mobileButtons = [];
  let mobileCounter = null;

  function buildMobileSpines(spinesTray) {
    spinesTray.innerHTML = '';
    mobileButtons = [];
    getItems().forEach((item, i) => {
      const spineSrc = item.querySelector('.game-spine-img')?.getAttribute('src') || '';
      const slug = getItemId(item, i);
      const title = item.dataset.title || (gamesData[i] && gamesData[i].title) || '';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shelf-mobile-spine-btn';
      btn.dataset.index = String(i);
      if (slug) btn.dataset.slug = slug;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', `Seleccionar ${title}`);
      btn.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false');
      btn.title = title;

      const img = document.createElement('img');
      img.src = spineSrc;
      img.alt = `Lomo de ${title}`;
      img.draggable = false;
      btn.appendChild(img);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const curIdx = getItems().indexOf(item);
        if (curIdx >= 0 && curIdx !== currentIndex) selectGame(curIdx);
      });

      spinesTray.appendChild(btn);
      mobileButtons.push(btn);
    });
  }

  let spinesTrayRef = null;
  if (!mobileDock) {
    mobileDock = document.createElement('div');
    mobileDock.className = 'shelf-mobile-dock';
    mobileDock.setAttribute('aria-label', 'Selector rápido de juegos');

    const dockRow = document.createElement('div');
    dockRow.className = 'shelf-mobile-dock-row';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'shelf-mobile-arrow prev';
    prevBtn.setAttribute('aria-label', 'Juego anterior');
    prevBtn.innerHTML = '&#8249;';
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectGame(currentIndex - 1);
    });

    spinesTrayRef = document.createElement('div');
    spinesTrayRef.className = 'shelf-mobile-spines';
    spinesTrayRef.setAttribute('role', 'tablist');
    spinesTrayRef.setAttribute('aria-label', 'Lomos de juegos');

    buildMobileSpines(spinesTrayRef);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'shelf-mobile-arrow next';
    nextBtn.setAttribute('aria-label', 'Siguiente juego');
    nextBtn.innerHTML = '&#8250;';
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectGame(currentIndex + 1);
    });

    dockRow.append(prevBtn, spinesTrayRef, nextBtn);

    const caption = document.createElement('div');
    caption.className = 'shelf-mobile-caption';
    caption.innerHTML = '<span class="shelf-mobile-hint">Toca la carátula para girar &middot; Desliza</span>';

    mobileCounter = document.createElement('span');
    mobileCounter.className = 'shelf-mobile-counter';
    mobileCounter.setAttribute('aria-live', 'polite');
    caption.appendChild(mobileCounter);

    mobileDock.append(dockRow, caption);
    stage.appendChild(mobileDock);
  }

  function selectGame(index, immediate = false) {
    const items = getItems();
    if (items.length === 0) return;
    if (index < 0) index = items.length - 1;
    if (index >= items.length) index = 0;
    currentIndex = index;

    items.forEach((item, i) => {
      const pkg = item.querySelector('.game-cover-package');
      const isActive = i === currentIndex;
      item.classList.toggle('active', isActive);
      item.setAttribute('aria-selected', isActive ? 'true' : 'false');

      if (isActive && pkg) {
        const gameId = getItemId(item, i);
        const savedSide = gameSavedSides[gameId] || 'front';
        pkg.classList.toggle('show-back', savedSide === 'back');
      }
    });

    mobileButtons.forEach((btn, i) => {
      const isActive = i === currentIndex;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (mobileCounter) {
      mobileCounter.textContent = `${currentIndex + 1} / ${items.length}`;
    }

    requestAnimationFrame(() => {
      centerActiveItem(immediate);
    });
  }

  function centerActiveItem(immediate = false) {
    const items = getItems();
    const activeItem = items[currentIndex];
    if (!activeItem) return;

    // En móvil o tablet vertical, o cuando todos los ítems caben en el ancho visible, mantener centrado natural
    if (isPortraitVitrine() || track.scrollWidth <= stage.clientWidth) {
      track.style.transform = 'none';
      return;
    }

    track.style.transition = immediate
      ? 'none'
      : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';

    const stageWidth = stage.clientWidth;
    const trackWidth = track.scrollWidth;
    const itemLeft = activeItem.offsetLeft;
    const itemWidth = activeItem.offsetWidth;
    // Compensación proporcional por la banderita lateral sin empujar la carátula fuera del borde
    const flagOffset = Math.min(55, Math.max(0, Math.round((stageWidth - itemWidth) * 0.12)));
    let targetX = (stageWidth / 2) - (itemLeft + (itemWidth / 2) + flagOffset);

    const minX = stageWidth - trackWidth - 16;
    const maxX = 16;
    targetX = Math.max(minX, Math.min(maxX, targetX));

    if (itemLeft + targetX < 16) {
      targetX = Math.min(maxX, 16 - itemLeft);
    }

    track.style.transform = `translateX(${targetX}px)`;
  }

  // Hover preview y click para fijar portada/contraportada
  getItems().forEach((item) => {
    const pkg = item.querySelector('.game-cover-package');
    if (!pkg) return;

    const getCurIdx = () => getItems().indexOf(item);
    const getActiveId = () => {
      const curItems = getItems();
      return getItemId(curItems[currentIndex], currentIndex);
    };

    const contraportada = pkg.querySelector('.case-side.contraportada');
    const portada = pkg.querySelector('.case-side.portada');

    if (contraportada) {
      contraportada.addEventListener('mouseenter', () => {
        if (!isTouchTapFlip() && item.classList.contains('active')) pkg.classList.add('show-back');
      });

      contraportada.addEventListener('click', (e) => {
        e.stopPropagation();
        if (hasDragged || !item.classList.contains('active')) return;
        const activeId = getActiveId();
        if (isTouchTapFlip()) {
          const nextBack = !pkg.classList.contains('show-back');
          gameSavedSides[activeId] = nextBack ? 'back' : 'front';
          pkg.classList.toggle('show-back', nextBack);
          return;
        }
        gameSavedSides[activeId] = 'back';
        pkg.classList.add('show-back');
      });
    }

    if (portada) {
      portada.addEventListener('mouseenter', () => {
        if (!isTouchTapFlip() && item.classList.contains('active')) pkg.classList.remove('show-back');
      });

      portada.addEventListener('click', (e) => {
        e.stopPropagation();
        if (hasDragged || !item.classList.contains('active')) return;
        const activeId = getActiveId();
        if (isTouchTapFlip()) {
          const nextBack = !pkg.classList.contains('show-back');
          gameSavedSides[activeId] = nextBack ? 'back' : 'front';
          pkg.classList.toggle('show-back', nextBack);
          return;
        }
        gameSavedSides[activeId] = 'front';
        pkg.classList.remove('show-back');
      });
    }

    pkg.addEventListener('mouseleave', () => {
      if (item.classList.contains('active')) {
        const saved = gameSavedSides[getActiveId()] || 'front';
        pkg.classList.toggle('show-back', saved === 'back');
      }
    });

    // Selección por clic en lomos o activación por teclado
    item.addEventListener('click', () => {
      if (hasDragged) return;
      const idx = getCurIdx();
      if (idx >= 0 && idx !== currentIndex) selectGame(idx);
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const idx = getCurIdx();
        if (idx >= 0 && idx !== currentIndex) {
          selectGame(idx);
        } else if (pkg) {
          const nextBack = !pkg.classList.contains('show-back');
          gameSavedSides[getActiveId()] = nextBack ? 'back' : 'front';
          pkg.classList.toggle('show-back', nextBack);
        }
      }
    });
  });

  // Navegación global con flechas del teclado
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      selectGame(currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      selectGame(currentIndex + 1);
    }
  });

  // Arrastre paso a paso con ratón
  let hasSwitched = false;

  stage.addEventListener('mousedown', (e) => {
    if (e.target.closest('button') || e.target.closest('a')) return;
    isDragging = true;
    hasDragged = false;
    hasSwitched = false;
    dragStartX = e.clientX;
    dragDeltaX = 0;

    stage.classList.add('is-dragging');
    track.style.transition = 'none';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    dragDeltaX = e.clientX - dragStartX;

    if (Math.abs(dragDeltaX) > 16) hasDragged = true;
    if (hasSwitched) return;

    if (dragDeltaX <= -30) {
      hasSwitched = true;
      selectGame(currentIndex + 1);
    } else if (dragDeltaX >= 30) {
      hasSwitched = true;
      selectGame(currentIndex - 1);
    }
  });

  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    stage.classList.remove('is-dragging');

    if (!hasSwitched) {
      if (dragDeltaX <= -22) selectGame(currentIndex + 1);
      else if (dragDeltaX >= 22) selectGame(currentIndex - 1);
    }

    hasSwitched = false;

    if (Math.abs(dragDeltaX) <= 16) {
      hasDragged = false;
    } else {
      setTimeout(() => { hasDragged = false; }, 80);
    }
  });

  // Navegación táctil en móviles
  let touchStartX = 0;
  let touchStartY = 0;
  let touchDeltaX = 0;
  let touchIsHorizontal = false;
  let touchHasSwitched = false;

  stage.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchDeltaX = 0;
    touchIsHorizontal = false;
    touchHasSwitched = false;
    hasDragged = false;
    track.style.transition = 'none';
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    touchDeltaX = currentX - touchStartX;
    const diffY = currentY - touchStartY;

    if (!touchIsHorizontal && Math.abs(touchDeltaX) > Math.abs(diffY) && Math.abs(touchDeltaX) > 6) {
      touchIsHorizontal = true;
    }

    if (touchIsHorizontal) {
      hasDragged = true;
      if (touchHasSwitched) return;

      if (touchDeltaX <= -24) {
        touchHasSwitched = true;
        selectGame(currentIndex + 1);
      } else if (touchDeltaX >= 24) {
        touchHasSwitched = true;
        selectGame(currentIndex - 1);
      }
    }
  }, { passive: true });

  stage.addEventListener('touchend', () => {
    if (touchIsHorizontal && !touchHasSwitched) {
      if (touchDeltaX <= -18) selectGame(currentIndex + 1);
      else if (touchDeltaX >= 18) selectGame(currentIndex - 1);
    }

    touchHasSwitched = false;
    setTimeout(() => { hasDragged = false; }, 120);
  });

  window.addEventListener('resize', () => centerActiveItem(true));
  window.addEventListener('orientationchange', () => setTimeout(() => centerActiveItem(true), 120));

  selectGame(resolveInitialIndex(), true);
  window.addEventListener('load', () => centerActiveItem(true));

  // Sincronización automática cuando Studio Kit reordena carátulas o cambia data-initial-slug
  if (typeof MutationObserver !== 'undefined') {
    let syncing = false;
    const obs = new MutationObserver((mutations) => {
      if (syncing) return;
      syncing = true;
      try {
        const currentItems = getItems();
        const activeBefore = currentItems.find((el) => el.classList.contains('active'));
        const attrChanged = mutations.some((m) => m.type === 'attributes' && m.attributeName === 'data-initial-slug');
        if (mutations.some((m) => m.type === 'childList')) {
          syncDataIndices();
          if (spinesTrayRef) buildMobileSpines(spinesTrayRef);
        }
        if (attrChanged) {
          selectGame(resolveInitialIndex(), false);
        } else if (activeBefore) {
          const newIdx = getItems().indexOf(activeBefore);
          selectGame(newIdx >= 0 ? newIdx : resolveInitialIndex(), true);
        }
      } finally {
        syncing = false;
      }
    });
    obs.observe(track, { childList: true, attributes: true, attributeFilter: ['data-initial-slug'] });
  }
}

/* CARATULA INTERACTIVA EN FICHAS */
function initStandaloneCaseFlips() {
  const isTouchDevice = () => window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;

  document.querySelectorAll('.project-case-showcase .game-cover-package').forEach((pkg) => {
    let lockedSide = 'front';
    const contraportada = pkg.querySelector('.case-side.contraportada');
    const portada = pkg.querySelector('.case-side.portada');

    if (contraportada) {
      contraportada.addEventListener('mouseenter', () => {
        if (!isTouchDevice()) pkg.classList.add('show-back');
      });
      contraportada.addEventListener('click', () => {
        if (isTouchDevice()) {
          lockedSide = lockedSide === 'back' ? 'front' : 'back';
          pkg.classList.toggle('show-back', lockedSide === 'back');
          return;
        }
        lockedSide = 'back';
        pkg.classList.add('show-back');
      });
    }

    if (portada) {
      portada.addEventListener('mouseenter', () => {
        if (!isTouchDevice()) pkg.classList.remove('show-back');
      });
      portada.addEventListener('click', () => {
        if (isTouchDevice()) {
          lockedSide = lockedSide === 'back' ? 'front' : 'back';
          pkg.classList.toggle('show-back', lockedSide === 'back');
          return;
        }
        lockedSide = 'front';
        pkg.classList.remove('show-back');
      });
    }

    pkg.addEventListener('mouseleave', () => {
      pkg.classList.toggle('show-back', lockedSide === 'back');
    });
  });
}

/* DEMOS WEB JUGABLES ITCH.IO (SOLO PC) */
function initPlayableEmbeds() {
  const wrappers = document.querySelectorAll('.itch-play-wrapper');
  if (wrappers.length === 0) return;

  const canPlayOnPc = () => window.matchMedia('(min-width: 992px) and (hover: hover)').matches;

  wrappers.forEach((wrapper) => {
    const stage = wrapper.querySelector('.itch-play-stage');
    const launchBtn = wrapper.querySelector('[data-itch-launch]');
    const bar = wrapper.querySelector('.itch-play-bar');
    const fullscreenBtn = wrapper.querySelector('[data-itch-fullscreen]');
    const closeBtn = wrapper.querySelector('[data-itch-close]');
    if (!stage || !launchBtn) return;

    const embedSrc = stage.dataset.embedSrc;
    const embedTitle = stage.dataset.embedTitle || 'Juego HTML5 en Itch.io';
    if (!embedSrc) return;

    function unloadEmbed() {
      const existingFrame = stage.querySelector('iframe');
      if (existingFrame) existingFrame.remove();
      stage.classList.remove('is-loaded');
      if (bar) bar.classList.remove('is-visible');
    }

    launchBtn.addEventListener('click', () => {
      if (!canPlayOnPc() || stage.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      iframe.src = embedSrc;
      iframe.title = embedTitle;
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('allow', 'autoplay; fullscreen; gamepad');
      iframe.setAttribute('frameborder', '0');
      stage.appendChild(iframe);
      stage.classList.add('is-loaded');
      if (bar) bar.classList.add('is-visible');
    });

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', () => {
        const iframe = stage.querySelector('iframe');
        const target = iframe || stage;
        if (target.requestFullscreen) target.requestFullscreen();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', unloadEmbed);
    }

    window.addEventListener('resize', () => {
      if (!canPlayOnPc() && stage.classList.contains('is-loaded')) {
        unloadEmbed();
      }
    });
  });
}

/* BURBUJAS INTERACTIVAS DE ROL Y SISTEMAS */
function initRoleBubbles() {
  document.querySelectorAll('.role-bubbles-block').forEach((block) => {
    const buttons = block.querySelectorAll('.role-bubble-btn');
    const panes = block.querySelectorAll('.role-bubble-pane');
    if (buttons.length === 0 || panes.length === 0) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.roleKey;
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panes.forEach((p) => {
          p.classList.toggle('is-active', p.dataset.rolePane === key);
        });
      });
    });
  });
}

/* DESPLEGABLE PARA GRUPOS DE EVENTOS (EVENTOS DE PIXELFEST) */
function initEventGroupToggles() {
  const toggles = Array.from(document.querySelectorAll('[data-event-group-toggle]'));
  if (toggles.length === 0) return;

  function setDrawerOpen(toggleEl, drawerEl, open, { scrollIntoView = false } = {}) {
    toggleEl.classList.toggle('is-open', open);
    toggleEl.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawerEl.classList.toggle('is-open', open);
    drawerEl.setAttribute('aria-hidden', open ? 'false' : 'true');
    if ('inert' in drawerEl) drawerEl.inert = !open;

    if (open) {
      window.dispatchEvent(new Event('resize'));
      if (scrollIntoView) {
        setTimeout(() => {
          const rect = drawerEl.getBoundingClientRect();
          if (rect.top > window.innerHeight * 0.72) {
            toggleEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 120);
      }
    }
  }

  toggles.forEach((toggleEl) => {
    const targetId = toggleEl.getAttribute('data-event-group-toggle');
    const drawerEl = targetId ? document.getElementById(targetId) : null;
    if (!drawerEl) return;

    if ('inert' in drawerEl) drawerEl.inert = !drawerEl.classList.contains('is-open');

    const toggleAction = () => {
      const next = !drawerEl.classList.contains('is-open');
      setDrawerOpen(toggleEl, drawerEl, next, { scrollIntoView: next });
    };

    toggleEl.addEventListener('click', (e) => {
      if (e.target.closest('a, [data-no-group-toggle]')) return;
      toggleAction();
    });

    toggleEl.addEventListener('keydown', (e) => {
      if (e.target !== toggleEl) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleAction();
      }
    });
  });

  function openDrawerForHash() {
    const rawHash = window.location.hash;
    if (!rawHash || rawHash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(rawHash.slice(1)));
    if (!target) return;
    const parentDrawer = target.closest('.pixelfest-events-drawer');
    if (!parentDrawer) return;
    const ownerToggle = document.querySelector(`[data-event-group-toggle="${parentDrawer.id}"]`);
    if (ownerToggle) {
      setDrawerOpen(ownerToggle, parentDrawer, true);
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 160);
    }
  }

  openDrawerForHash();
  window.addEventListener('hashchange', openDrawerForHash);
}

/* MODALES FLOTANTES DE PROFUNDIDAD PARA APPS */
function initAppModals() {
  const openBtns = document.querySelectorAll('[data-app-modal-open]');
  const modals = document.querySelectorAll('.app-modal-backdrop');
  if (openBtns.length === 0 || modals.length === 0) return;

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.hidden = true;
    if (!document.querySelector('.app-modal-backdrop.is-open')) {
      document.body.classList.remove('app-modal-open');
    }
  }

  function openModal(modal) {
    if (!modal) return;
    modals.forEach((m) => {
      if (m !== modal) closeModal(m);
    });
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.classList.add('app-modal-open');
  }

  openBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (e.target.closest('a, [data-no-app-modal]')) return;
      const targetId = btn.getAttribute('data-app-modal-open');
      if (targetId) openModal(document.getElementById(targetId));
    });

    btn.addEventListener('keydown', (e) => {
      if (e.target !== btn) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const targetId = btn.getAttribute('data-app-modal-open');
        if (targetId) openModal(document.getElementById(targetId));
      }
    });
  });

  modals.forEach((modal) => {
    modal.querySelectorAll('[data-app-modal-close]').forEach((closeBtn) => {
      closeBtn.addEventListener('click', () => closeModal(modal));
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (document.querySelector('.lightbox-modal.open')) return;
    const opened = document.querySelector('.app-modal-backdrop.is-open');
    if (!opened) return;
    if (e.key === 'Escape') {
      closeModal(opened);
    } else if (e.key === 'ArrowRight') {
      opened.querySelector('.gallery-stage-arrow.next')?.click();
    } else if (e.key === 'ArrowLeft') {
      opened.querySelector('.gallery-stage-arrow.prev')?.click();
    }
  });
}

/* GALERÍA PRINCIPAL EN GRANDE PARA FICHAS DE JUEGO (ESTILO STEAM) */
function initGalleryShowcase() {
  document.querySelectorAll('.gallery-showcase').forEach((showcase) => {
    const stageWrap = showcase.querySelector('.gallery-stage-wrap');
    const stageImg = showcase.querySelector('.gallery-stage-img');
    const stageVideo = showcase.querySelector('.gallery-stage-video');
    const captionEl = showcase.querySelector('.gallery-stage-caption');
    const counterEl = showcase.querySelector('.gallery-stage-counter');
    const prevBtn = showcase.querySelector('.gallery-stage-arrow.prev');
    const nextBtn = showcase.querySelector('.gallery-stage-arrow.next');
    const thumbs = Array.from(showcase.querySelectorAll('.gallery-thumb-btn'));
    if (!stageImg || thumbs.length === 0) return;

    let current = 0;

    function clearStageVideo() {
      if (!stageVideo) return;
      const existing = stageVideo.querySelector('iframe');
      if (existing) existing.remove();
    }

    function mountStageVideo(embedUrl, videoTitle) {
      if (!stageVideo || !embedUrl) return;
      const existing = stageVideo.querySelector('iframe');
      if (existing && existing.getAttribute('src') === embedUrl) return;
      clearStageVideo();
      const iframe = document.createElement('iframe');
      iframe.src = embedUrl;
      iframe.title = videoTitle || 'Gameplay';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      stageVideo.appendChild(iframe);
    }

    function showSlide(index, { scrollThumb = false } = {}) {
      if (index < 0) index = thumbs.length - 1;
      if (index >= thumbs.length) index = 0;
      current = index;

      const thumb = thumbs[current];
      const videoEmbed = thumb.dataset.videoEmbed || '';
      const videoTitle = thumb.dataset.videoTitle || thumb.dataset.alt || 'Gameplay';
      const src = thumb.dataset.src || '';
      const alt = thumb.dataset.alt || '';
      const parentPane = showcase.closest('.dossier-pane');
      const isPaneVisible = !parentPane || (!parentPane.hidden && parentPane.classList.contains('is-active'));

      if (videoEmbed && stageVideo) {
        if (stageWrap) stageWrap.classList.add('is-video-active');
        if (isPaneVisible) {
          mountStageVideo(videoEmbed, videoTitle);
        } else {
          clearStageVideo();
        }
        stageImg.removeAttribute('data-lightbox');
      } else {
        if (stageWrap) stageWrap.classList.remove('is-video-active');
        clearStageVideo();
        stageImg.src = src;
        stageImg.alt = alt;
        stageImg.dataset.lightbox = src;
        stageImg.dataset.alt = alt;
      }

      if (captionEl) captionEl.textContent = alt;
      if (counterEl) counterEl.textContent = `${current + 1} / ${thumbs.length}`;

      thumbs.forEach((t, idx) => {
        const isAct = idx === current;
        t.classList.toggle('is-active', isAct);
        t.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });

      if (scrollThumb) {
        thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }

    showcase.addEventListener('dossier:pane-active', () => {
      const thumb = thumbs[current];
      const videoEmbed = thumb?.dataset.videoEmbed || '';
      if (videoEmbed) {
        mountStageVideo(videoEmbed, thumb.dataset.videoTitle || thumb.dataset.alt || 'Gameplay');
      }
    });

    showcase.addEventListener('dossier:pane-inactive', () => {
      clearStageVideo();
    });

    thumbs.forEach((thumb, idx) => {
      thumb.addEventListener('click', () => showSlide(idx, { scrollThumb: true }));
    });

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(current - 1, { scrollThumb: true }));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(current + 1, { scrollThumb: true }));

    showSlide(0);
  });
}

/* DOSSIER INTERACTIVO DE PESTAÑAS LADO A LADO EN FICHAS DE JUEGO */
function initProjectDossier() {
  document.querySelectorAll('.project-dossier').forEach((dossier) => {
    const tabBtns = Array.from(dossier.querySelectorAll('[data-dossier-tab]'));
    const panes = Array.from(dossier.querySelectorAll('[data-dossier-pane]'));
    const stage = dossier.querySelector('.dossier-stage');
    if (tabBtns.length === 0 || panes.length === 0) return;

    let lastSyncedDevH = 0;

    function measurePaneHeight(pane) {
      if (!pane) return 0;
      if (!pane.hidden && pane.classList.contains('is-active')) {
        return Math.ceil(pane.offsetHeight);
      }
      const prevStyle = {
        position: pane.style.position,
        visibility: pane.style.visibility,
        pointerEvents: pane.style.pointerEvents,
        left: pane.style.left,
        top: pane.style.top,
        width: pane.style.width,
        animation: pane.style.animation
      };
      const wasActive = pane.classList.contains('is-active');
      const wasHidden = pane.hidden;

      let measureW = stage ? stage.clientWidth : dossier.clientWidth;
      if (stage) {
        const scs = getComputedStyle(stage);
        measureW -= (parseFloat(scs.paddingLeft) || 0) + (parseFloat(scs.paddingRight) || 0);
      }

      pane.style.position = 'absolute';
      pane.style.visibility = 'hidden';
      pane.style.pointerEvents = 'none';
      pane.style.left = '0';
      pane.style.top = '0';
      if (measureW > 0) pane.style.width = `${measureW}px`;
      pane.style.animation = 'none';
      pane.classList.add('is-active');
      pane.hidden = false;

      const measured = Math.ceil(pane.offsetHeight);

      pane.classList.toggle('is-active', wasActive);
      pane.hidden = wasHidden;
      pane.style.position = prevStyle.position;
      pane.style.visibility = prevStyle.visibility;
      pane.style.pointerEvents = prevStyle.pointerEvents;
      pane.style.left = prevStyle.left;
      pane.style.top = prevStyle.top;
      pane.style.width = prevStyle.width;
      pane.style.animation = prevStyle.animation;

      return measured;
    }

    function syncDossierStageHeight() {
      if (!stage) return;
      const devPane = panes.find((p) => p.dataset.dossierPane === 'desarrollo') || panes[0];
      const galPane = panes.find((p) => p.dataset.dossierPane === 'galeria');
      if (!devPane) return;

      panes.forEach((p) => {
        p.style.minHeight = '';
        p.style.height = '';
        p.style.overflow = '';
        p.style.justifyContent = '';
      });

      const galShowcase = galPane ? galPane.querySelector('.gallery-showcase') : null;
      const galStage = galPane ? galPane.querySelector('.gallery-stage-wrap') : null;
      const galVideo = galPane ? galPane.querySelector('.gallery-stage-video') : null;
      const galThumbs = galPane ? galPane.querySelector('.gallery-thumbs') : null;
      const thumbBtns = galThumbs ? Array.from(galThumbs.querySelectorAll('.gallery-thumb-btn')) : [];

      if (galShowcase) {
        galShowcase.style.width = '';
        galShowcase.style.maxWidth = '';
        galShowcase.style.height = '';
        galShowcase.style.marginInline = '';
      }
      if (galStage) {
        galStage.style.width = '';
        galStage.style.height = '';
        galStage.style.aspectRatio = '';
      }
      if (galVideo) {
        galVideo.style.width = '';
      }
      thumbBtns.forEach((b) => {
        b.style.flex = '';
      });

      const devH = measurePaneHeight(devPane);
      if (!galPane || devH <= 0) return;

      lastSyncedDevH = devH;
      galPane.style.minHeight = `${devH}px`;
      galPane.style.justifyContent = 'center';

      if (!galShowcase || !galStage) return;

      const isDesktop = window.matchMedia('(min-width: 992px)').matches;
      if (!isDesktop) return;

      // Mantener la misma altura exacta que DESARROLLO sin dejar bordes vacíos laterales:
      // el contenedor teatro ocupa el 100% del ancho y el medio 16:9 se centra dentro.
      galPane.style.height = `${devH}px`;
      galPane.style.overflow = 'hidden';

      if (thumbBtns.length > 0) {
        const thumbH = Math.min(Math.max(44, Math.round(devH * 0.14)), 68);
        const thumbW = Math.round((thumbH * 16) / 9);
        thumbBtns.forEach((b) => {
          b.style.flex = `0 0 ${thumbW}px`;
        });
      }

      const thumbsH = galThumbs ? Math.ceil(galThumbs.offsetHeight) : 0;
      const rowGap = parseFloat(getComputedStyle(galShowcase).rowGap) || 10;
      const gap = thumbsH > 0 ? rowGap : 0;
      const availStageH = Math.max(180, devH - thumbsH - gap);
      const stageMaxNaturalH = galStage.clientWidth > 0 ? Math.floor((galStage.clientWidth * 9) / 16) : availStageH;
      const stageH = Math.min(availStageH, stageMaxNaturalH);
      const mediaW = Math.floor((stageH * 16) / 9);

      galStage.style.width = '100%';
      galStage.style.aspectRatio = 'auto';
      galStage.style.height = `${stageH}px`;
      if (galVideo) {
        galVideo.style.width = `min(100%, ${mediaW}px)`;
      }
    }

    function activateTab(key, moveFocus) {
      tabBtns.forEach((btn) => {
        const active = btn.dataset.dossierTab === key;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.setAttribute('tabindex', active ? '0' : '-1');
        if (active && moveFocus) btn.focus();
      });

      panes.forEach((pane) => {
        const active = pane.dataset.dossierPane === key;
        pane.classList.toggle('is-active', active);
        pane.hidden = !active;
        const showcase = pane.querySelector('.gallery-showcase');
        if (showcase) {
          showcase.dispatchEvent(new CustomEvent(active ? 'dossier:pane-active' : 'dossier:pane-inactive'));
        }
      });

      syncDossierStageHeight();
    }

    tabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        activateTab(btn.dataset.dossierTab, false);
      });

      btn.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabBtns.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabBtns.length) % tabBtns.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabBtns.length - 1;

        if (nextIdx !== null) {
          e.preventDefault();
          activateTab(tabBtns[nextIdx].dataset.dossierTab, true);
        }
      });
    });

    document.querySelectorAll('[data-dossier-jump]').forEach((jumpBtn) => {
      jumpBtn.addEventListener('click', () => {
        const key = jumpBtn.dataset.dossierJump;
        if (tabBtns.some((b) => b.dataset.dossierTab === key)) {
          activateTab(key, false);
          dossier.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    const initialBtn = tabBtns.find((btn) => btn.classList.contains('is-active')) || tabBtns[0];
    activateTab(initialBtn.dataset.dossierTab, false);
    window.addEventListener('resize', syncDossierStageHeight);
    window.addEventListener('load', syncDossierStageHeight);

    const devPaneObsTarget = panes.find((p) => p.dataset.dossierPane === 'desarrollo') || panes[0];
    if (devPaneObsTarget && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        if (devPaneObsTarget.hidden || !devPaneObsTarget.classList.contains('is-active')) return;
        const curH = Math.ceil(devPaneObsTarget.offsetHeight);
        if (curH > 0 && Math.abs(curH - lastSyncedDevH) > 1) {
          syncDossierStageHeight();
        }
      });
      ro.observe(devPaneObsTarget);
    }
  });
}

/* PESTAÑA FLOTANTE DE GAMEPLAY EN YOUTUBE (SOLO PC) */
function initGameplayFloatDock() {
  const isPcDesktop = () => window.matchMedia('(min-width: 992px) and (hover: hover)').matches;
  const footer = document.querySelector('.site-footer');

  document.querySelectorAll('.gameplay-float-dock').forEach((dock) => {
    const toggleBtn = dock.querySelector('.gameplay-float-toggle');
    const closeBtn = dock.querySelector('.gameplay-float-close');
    const videoBox = dock.querySelector('.gameplay-float-video');
    const embedUrl = dock.dataset.ytEmbed;
    const videoTitle = dock.dataset.ytTitle || 'Gameplay';
    if (!toggleBtn || !videoBox || !embedUrl) return;

    function syncDockBottom() {
      const baseBottom = 20;
      if (!footer || dock.classList.contains('is-open')) {
        dock.style.bottom = `${baseBottom}px`;
        return;
      }
      const footerRect = footer.getBoundingClientRect();
      const visibleFooter = Math.max(0, window.innerHeight - footerRect.top);
      const safeBottom = visibleFooter > 0 ? Math.max(baseBottom, Math.round(visibleFooter + 16)) : baseBottom;
      dock.style.bottom = `${safeBottom}px`;
    }

    function closeDock() {
      dock.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      const existing = videoBox.querySelector('iframe');
      if (existing) existing.remove();
      syncDockBottom();
    }

    function openDock() {
      if (!isPcDesktop()) return;
      dock.classList.add('is-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      if (!videoBox.querySelector('iframe')) {
        const iframe = document.createElement('iframe');
        iframe.src = embedUrl;
        iframe.title = videoTitle;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        videoBox.appendChild(iframe);
      }
      syncDockBottom();
    }

    toggleBtn.addEventListener('click', () => {
      if (dock.classList.contains('is-open')) closeDock();
      else openDock();
    });

    if (closeBtn) closeBtn.addEventListener('click', closeDock);

    // En PC abrir siempre automáticamente en silencio al entrar
    if (isPcDesktop()) {
      openDock();
    } else {
      syncDockBottom();
    }

    window.addEventListener('scroll', syncDockBottom, { passive: true });
    window.addEventListener('resize', () => {
      if (!isPcDesktop() && dock.classList.contains('is-open')) closeDock();
      syncDockBottom();
    });
  });
}

/* CARRUSEL EVENTOS */
function initEventsCarousel() {
  const track = document.getElementById('events-slides-track');
  const prevBtn = document.getElementById('events-slider-prev');
  const nextBtn = document.getElementById('events-slider-next');
  const dotsContainer = document.getElementById('events-slider-dots');

  if (!track) return;

  const slides = track.querySelectorAll('.event-slide');
  if (slides.length === 0) return;

  const captionCard = document.getElementById('events-caption-card');
  const captionMeta = captionCard ? captionCard.querySelector('.event-slide-meta') : null;
  const captionTitle = captionCard ? captionCard.querySelector('.event-slide-tag') : null;
  const captionDesc = captionCard ? captionCard.querySelector('.event-slide-desc') : null;
  const captionBtn = captionCard ? captionCard.querySelector('.btn-event-banner') : null;

  let slideIndex = 0;
  let autoPlayTimer = null;
  let settleTimer = null;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncCaptionContent(slide) {
    if (!captionCard || !slide) return;
    if (captionMeta) captionMeta.textContent = slide.dataset.meta || '';
    if (captionTitle) captionTitle.textContent = slide.dataset.title || '';
    if (captionDesc) captionDesc.textContent = slide.dataset.desc || '';
    if (captionBtn && slide.dataset.href) captionBtn.setAttribute('href', slide.dataset.href);
  }

  syncCaptionContent(slides[0]);
  if (captionCard) captionCard.classList.add('is-caption-visible');

  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = `events-dot ${i === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Ir al evento ${i + 1}`);
      dot.addEventListener('click', () => {
        goToSlide(i);
        restartTimer();
      });
      dotsContainer.appendChild(dot);
    });
  }

  function revealActiveCaption() {
    if (settleTimer) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }
    syncCaptionContent(slides[slideIndex]);
    if (captionCard) {
      captionCard.classList.add('is-caption-visible');
    }
  }

  track.addEventListener('transitionend', (e) => {
    if (e.target === track && e.propertyName === 'transform') {
      revealActiveCaption();
    }
  });

  function goToSlide(index) {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    if (index === slideIndex) return;
    slideIndex = index;

    if (settleTimer) clearTimeout(settleTimer);
    if (captionCard) captionCard.classList.remove('is-caption-visible');

    slides.forEach((s, i) => {
      s.classList.toggle('active', i === slideIndex);
    });

    track.style.transform = `translateX(-${slideIndex * 100}%)`;

    if (dotsContainer) {
      dotsContainer.querySelectorAll('.events-dot').forEach((d, i) => {
        d.classList.toggle('active', i === slideIndex);
      });
    }

    if (prefersReducedMotion) {
      revealActiveCaption();
    } else {
      settleTimer = setTimeout(revealActiveCaption, 540);
    }

    document.dispatchEvent(new CustomEvent('events:slidechange', { detail: { index: slideIndex } }));
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { goToSlide(slideIndex - 1); restartTimer(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goToSlide(slideIndex + 1); restartTimer(); });

  function startTimer() {
    stopTimer();
    autoPlayTimer = setInterval(() => goToSlide(slideIndex + 1), 5500);
  }

  function stopTimer() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function restartTimer() {
    startTimer();
  }

  const slider = track.closest('.events-slider');
  if (slider) {
    slider.addEventListener('mouseenter', stopTimer);
    slider.addEventListener('mouseleave', startTimer);
  }

  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    stopTimer();
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 40) goToSlide(diff < 0 ? slideIndex + 1 : slideIndex - 1);
    startTimer();
  }, { passive: true });

  startTimer();
}

/* LIGHTBOX GALERIAS */
function initLightbox() {
  if (!document.querySelector('[data-lightbox], .gallery-grid, .gallery-showcase')) return;

  const modal = document.createElement('div');
  modal.className = 'lightbox-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Vista ampliada');
  modal.innerHTML = `
    <span class="lightbox-counter"></span>
    <button class="lightbox-close" type="button" aria-label="Cerrar imagen">×</button>
    <button class="lightbox-nav lightbox-prev" type="button" aria-label="Imagen anterior">&#8249;</button>
    <img class="lightbox-img" src="" alt="">
    <button class="lightbox-nav lightbox-next" type="button" aria-label="Siguiente imagen">&#8250;</button>
  `;
  document.body.appendChild(modal);

  const imgEl = modal.querySelector('.lightbox-img');
  const closeBtn = modal.querySelector('.lightbox-close');
  const prevBtn = modal.querySelector('.lightbox-prev');
  const nextBtn = modal.querySelector('.lightbox-next');
  const counterEl = modal.querySelector('.lightbox-counter');

  let items = [];
  let currentIndex = 0;

  function renderCurrent() {
    if (!items.length) return;
    currentIndex = (currentIndex + items.length) % items.length;
    const item = items[currentIndex];
    modal.classList.remove('is-zoomed');
    imgEl.src = item.src;
    imgEl.alt = item.alt || '';
    const hasMany = items.length > 1;
    prevBtn.classList.toggle('is-hidden', !hasMany);
    nextBtn.classList.toggle('is-hidden', !hasMany);
    counterEl.style.display = hasMany ? 'inline-flex' : 'none';
    counterEl.textContent = `${currentIndex + 1} / ${items.length}`;
  }

  function closeModal() {
    modal.classList.remove('open', 'is-zoomed');
    imgEl.src = '';
    items = [];
  }

  function collectItemsForTrigger(btn) {
    const grid = btn.closest('.gallery-grid');
    if (grid) {
      const cards = Array.from(grid.querySelectorAll('[data-lightbox]'));
      const list = cards.map((c) => ({
        src: c.getAttribute('data-lightbox') || '',
        alt: c.getAttribute('data-alt') || ''
      })).filter((it) => it.src);
      const idx = Math.max(0, cards.indexOf(btn));
      return { list, idx };
    }

    const showcase = btn.closest('.gallery-showcase');
    if (showcase) {
      const photoBtns = Array.from(showcase.querySelectorAll('.gallery-thumb-btn'))
        .filter((t) => !t.getAttribute('data-video-embed') && t.getAttribute('data-src'));
      if (photoBtns.length) {
        const list = photoBtns.map((t) => ({
          src: t.getAttribute('data-src'),
          alt: t.getAttribute('data-alt') || ''
        }));
        const curSrc = btn.getAttribute('data-lightbox');
        const idx = Math.max(0, list.findIndex((it) => it.src === curSrc));
        return { list, idx };
      }
    }

    return {
      list: [{ src: btn.getAttribute('data-lightbox'), alt: btn.getAttribute('data-alt') || '' }],
      idx: 0
    };
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lightbox]');
    if (!btn || modal.contains(btn)) return;
    const src = btn.getAttribute('data-lightbox');
    if (!src) return;
    e.stopPropagation();
    const collected = collectItemsForTrigger(btn);
    items = collected.list;
    currentIndex = collected.idx;
    renderCurrent();
    modal.classList.add('open');
  });

  prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (items.length <= 1) return;
    currentIndex -= 1;
    renderCurrent();
  });

  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (items.length <= 1) return;
    currentIndex += 1;
    renderCurrent();
  });

  imgEl.addEventListener('click', (e) => {
    e.stopPropagation();
    modal.classList.toggle('is-zoomed');
  });

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') {
      closeModal();
    } else if (e.key === 'ArrowRight' && items.length > 1) {
      e.preventDefault();
      currentIndex += 1;
      renderCurrent();
    } else if (e.key === 'ArrowLeft' && items.length > 1) {
      e.preventDefault();
      currentIndex -= 1;
      renderCurrent();
    }
  });
}

/* TRANSICION TETRIS ENTRE SECCIONES (CON PIEZAS DE LA IMAGEN O TEXTURA) */
function initTetrisSeam() {
  const canvases = document.querySelectorAll('.tetris-seam-canvas');
  if (canvases.length === 0) return;

  const styleLink = document.querySelector('link[href*="css/style.css"]');
  const assetBase = styleLink ? new URL('../assets/', styleLink.href).href : 'assets/';

  const bioTextureImg = new Image();
  bioTextureImg.src = `${assetBase}textura-antigua.webp`;

  const shelfTextureImg = new Image();
  shelfTextureImg.src = `${assetBase}textura.webp?v=3`;

  canvases.forEach((canvas) => setupTetrisSeamCanvas(canvas, bioTextureImg, shelfTextureImg));
}

function setupTetrisSeamCanvas(canvas, bioTextureImg, shelfTextureImg) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const slider = canvas.closest('.events-slider');
  const eventsSection = canvas.closest('.events-banner-section');
  const bioSection = canvas.closest('.bio-timeline-section');
  const projectSection = canvas.closest('.project-details-band');
  const section = eventsSection || bioSection || projectSection;
  const isBioSeam = Boolean(bioSection && !slider);
  const isProjectSeam = Boolean(projectSection && !slider && !bioSection);
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const BG_SHELF = '#262626';
  const TETROMINOES = [
    [[0, 0], [1, 0], [2, 0], [3, 0]],
    [[0, 0], [1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [0, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1]],
    [[1, 0], [2, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [1, 1], [2, 1]]
  ];

  const ROWS = 3;
  let width = 0;
  let height = 72;
  let cell = 24;
  let cols = 0;
  let offsetX = 0;
  let photoMask = [];
  let fallingPieces = [];
  let rafId = null;
  let scrollRafId = null;
  let slideWaveTimer = null;
  let hasPlayedIntro = false;

  function getSeamVisibility() {
    return 1;
  }

  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function buildBaseGrid() {
    photoMask = Array.from({ length: ROWS }, () => Array(cols).fill(false));

    // Fila 2 (borde inferior de transición): casi todo el fondo visible salvo muescas puntuales
    for (let c = 0; c < cols; c++) {
      photoMask[2][c] = hash(c * 5 + 3) > 0.14;
    }

    // Fila 1 (intermedia): bloques Tetris saliendo hacia arriba
    for (let c = 0; c < cols; c++) {
      const cluster = hash(Math.floor(c / 2) * 17 + 7);
      const individual = hash(c * 11 + 2);
      if (photoMask[2][c] && (cluster > 0.44 || individual > 0.58)) {
        photoMask[1][c] = true;
      }
    }

    // Fila 0 (borde superior): remates superiores de piezas Tetris
    for (let c = 0; c < cols; c++) {
      const peak = hash(c * 19 + 11);
      if (photoMask[1][c] && peak > 0.74) {
        photoMask[0][c] = true;
      }
    }
  }

  function getActiveSlideMetrics() {
    if (!slider) return null;
    const img = slider.querySelector('.event-slide.active .event-slide-img');
    if (!img || !img.complete || !img.naturalWidth || !img.naturalHeight) return null;

    const sw = slider.clientWidth;
    const sh = slider.clientHeight;
    if (!sw || !sh) return null;

    const scale = Math.max(sw / img.naturalWidth, sh / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    return {
      img,
      scale,
      imgLeft: (sw - drawW) / 2,
      imgTop: (sh - drawH) / 2
    };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    cell = width < 768 ? 20 : 24;
    height = ROWS * cell;
    cols = Math.ceil(width / cell) + 1;
    offsetX = (width - (cols - 1) * cell) / 2;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildBaseGrid();
    drawFrame(performance.now());
  }

  function drawTextureSlice(x, y, size, srcX, srcY) {
    ctx.fillStyle = BG_SHELF;
    ctx.fillRect(x, y, size, size);

    if (!bioTextureImg || !bioTextureImg.complete || !bioTextureImg.naturalWidth || !section) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, size, size);
    ctx.clip();

    ctx.globalAlpha = 0.15;
    const vw = window.innerWidth || width;
    const vh = window.innerHeight || height;
    const scale = Math.max(vw / bioTextureImg.naturalWidth, vh / bioTextureImg.naturalHeight);
    const drawW = bioTextureImg.naturalWidth * scale;
    const drawH = bioTextureImg.naturalHeight * scale;
    const imgLeft = (vw - drawW) / 2;
    const imgTop = (vh - drawH) / 2;
    const rectTop = canvas.getBoundingClientRect().top;
    const sx = (srcX - imgLeft) / scale;
    const sy = (srcY + rectTop - imgTop) / scale;
    const sSize = size / scale;
    ctx.drawImage(bioTextureImg, sx, sy, sSize, sSize, x, y, size, size);
    ctx.restore();
  }

  function drawPhotoBlock(x, y, size, srcX, srcY, metrics, flash = 0, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;

    if (metrics) {
      const sx = (srcX - metrics.imgLeft) / metrics.scale;
      const sy = (srcY - metrics.imgTop) / metrics.scale;
      const sSize = size / metrics.scale;
      ctx.drawImage(metrics.img, sx, sy, sSize, sSize, x, y, size, size);
    } else if (isBioSeam) {
      drawTextureSlice(x, y, size, srcX, srcY);
    } else if (isProjectSeam) {
      ctx.fillStyle = '#1e1e1e';
      ctx.fillRect(x, y, size, size);
    } else {
      ctx.fillStyle = '#333333';
      ctx.fillRect(x, y, size, size);
    }

    // Bisel sutil estilo Tetris sobre la pieza
    ctx.fillStyle = 'rgba(245, 245, 220, 0.16)';
    ctx.fillRect(x, y, size, 1);
    ctx.fillRect(x, y, 1, size);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(x, y + size - 1, size, 1);
    ctx.fillRect(x + size - 1, y, 1, size);

    if (flash > 0) {
      ctx.fillStyle = `rgba(245, 245, 220, ${flash * 0.45})`;
      ctx.fillRect(x, y, size, size);
      ctx.strokeStyle = `rgba(245, 245, 220, ${flash * 0.9})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
    }

    ctx.restore();
  }

  function drawFrame(now) {
    const seamVisibility = getSeamVisibility();
    if (seamVisibility <= 0.01) {
      canvas.style.opacity = '0';
      ctx.clearRect(0, 0, width, height);
      fallingPieces = [];
      return;
    }

    canvas.style.opacity = String(Math.min(1, seamVisibility / 0.28));
    ctx.clearRect(0, 0, width, height);

    const isShelfCellVisible = (r, c) => {
      if (photoMask[r][c]) return false;
      const clearThreshold = (2 - r) * 0.22 + hash(c * 13 + r * 7) * 0.34;
      return seamVisibility >= clearThreshold;
    };

    // Dibujar bloques superiores (#262626 + textura continua en Inicio) dejando recortes Tetris transparentes
    ctx.save();
    ctx.beginPath();
    let hasShelfCells = false;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < cols; c++) {
        if (!isShelfCellVisible(r, c)) continue;
        const x = Math.round(offsetX + c * cell);
        const y = r * cell;
        ctx.rect(x, y, cell, cell);
        hasShelfCells = true;
      }
    }

    if (hasShelfCells) {
      ctx.fillStyle = BG_SHELF;
      ctx.fill();

      if (!isBioSeam && shelfTextureImg && shelfTextureImg.complete && shelfTextureImg.naturalWidth) {
        ctx.clip();
        ctx.globalAlpha = 0.48;
        const tile = 760;
        const vw = window.innerWidth || width;
        const rectTop = canvas.getBoundingClientRect().top;
        const startX = ((((vw - tile) / 2) % tile) + tile) % tile - tile;
        const startY = (((-rectTop % tile) + tile) % tile) - tile;
        for (let ty = startY; ty < height; ty += tile) {
          for (let tx = startX; tx < width; tx += tile) {
            ctx.drawImage(shelfTextureImg, tx, ty, tile, tile);
          }
        }
      }
    }
    ctx.restore();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < cols; c++) {
        const x = Math.round(offsetX + c * cell);
        const y = r * cell;

        if (!isShelfCellVisible(r, c) && seamVisibility > 0.35 && photoMask[r][c]) {
          const topShelf = r > 0 && isShelfCellVisible(r - 1, c);
          const leftShelf = c > 0 && isShelfCellVisible(r, c - 1);
          const rightShelf = c < cols - 1 && isShelfCellVisible(r, c + 1);

          ctx.fillStyle = 'rgba(245, 245, 220, 0.14)';
          if (topShelf) ctx.fillRect(x, y, cell, 1);
          if (leftShelf) ctx.fillRect(x, y, 1, cell);

          ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
          if (rightShelf) ctx.fillRect(x + cell - 1, y, 1, cell);
        }
      }
    }

    if (fallingPieces.length === 0) return;

    const metrics = getActiveSlideMetrics();

    for (let i = fallingPieces.length - 1; i >= 0; i--) {
      const p = fallingPieces[i];
      const elapsed = now - p.spawnTime;
      if (elapsed < p.delay) continue;

      const t = elapsed - p.delay;
      let rowOffset;
      let flash = 0;
      let alpha = 1;

      if (t < p.dropDuration) {
        const progress = t / p.dropDuration;
        const steps = 4;
        const stepped = Math.floor(progress * steps) / steps;
        const micro = (progress * steps) % 1;
        const smoothStep = stepped + (micro < 0.25 ? (micro / 0.25) / steps : 1 / steps);
        rowOffset = p.startRow + (p.targetRow - p.startRow) * Math.min(progress < 0.95 ? smoothStep : 1, 1);
      } else {
        rowOffset = p.targetRow;
        const settleTime = t - p.dropDuration;
        if (settleTime < 280) {
          flash = 1 - settleTime / 280;
        } else if (settleTime < p.holdDuration + 280) {
          flash = 0;
        } else {
          const fadeElapsed = settleTime - (p.holdDuration + 280);
          alpha = Math.max(0, 1 - fadeElapsed / 360);
          if (alpha <= 0) {
            fallingPieces.splice(i, 1);
            continue;
          }
        }
      }

      for (let k = 0; k < p.shape.length; k++) {
        const [dx, dy] = p.shape[k];
        const x = Math.round(offsetX + (p.col + dx) * cell);
        const y = Math.round((rowOffset + dy) * cell);
        const srcX = Math.round(offsetX + (p.col + dx) * cell);
        const srcY = (p.targetRow + dy) * cell;
        if (y + cell <= 0) continue;
        drawPhotoBlock(x, y, cell, srcX, srcY, metrics, flash, alpha);
      }
    }
  }

  function tick(now) {
    drawFrame(now);
    if (fallingPieces.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function ensureLoop() {
    if (!rafId && !prefersReducedMotion) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function spawnPiece(colHint = null, delay = 0) {
    if (prefersReducedMotion || cols < 6 || getSeamVisibility() < 0.35) return;
    const shape = TETROMINOES[Math.floor(Math.random() * TETROMINOES.length)];
    const maxCol = Math.max(2, cols - 5);
    const col = colHint !== null
      ? Math.max(0, Math.min(maxCol, colHint))
      : Math.floor(Math.random() * maxCol);
    const targetRow = Math.random() > 0.45 ? 1 : 0;

    fallingPieces.push({
      shape,
      col,
      startRow: -2,
      targetRow,
      delay,
      dropDuration: 420 + Math.random() * 140,
      holdDuration: 460,
      spawnTime: performance.now()
    });
    ensureLoop();
  }

  function spawnWave(count) {
    if (prefersReducedMotion || cols < 6) return;
    const span = Math.max(1, Math.floor((cols - 4) / count));
    for (let i = 0; i < count; i++) {
      const col = Math.min(cols - 5, i * span + Math.floor(Math.random() * Math.max(1, span - 3)));
      spawnPiece(col, i * 110);
    }
  }

  if (section && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasPlayedIntro && getSeamVisibility() > 0.35) {
          hasPlayedIntro = true;
          spawnWave(width < 768 ? 3 : 5);
        }
      });
    }, { threshold: (isBioSeam || isProjectSeam) ? 0.08 : 0.18 });
    observer.observe(section);
  }

  function onScrollUpdate() {
    if (scrollRafId) return;
    scrollRafId = requestAnimationFrame(() => {
      scrollRafId = null;
      drawFrame(performance.now());
      if (!hasPlayedIntro && section && getSeamVisibility() > 0.45 && section.getBoundingClientRect().top < window.innerHeight - 60) {
        hasPlayedIntro = true;
        spawnWave(width < 768 ? 3 : 5);
      }
    });
  }

  window.addEventListener('scroll', onScrollUpdate, { passive: true });

  if (slider) {
    document.addEventListener('events:slidechange', () => {
      if (slideWaveTimer) clearTimeout(slideWaveTimer);
      slideWaveTimer = setTimeout(() => {
        spawnWave(width < 768 ? 2 : 3);
      }, 520);
    });

    let downX = 0;
    let downY = 0;
    slider.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });
    slider.addEventListener('pointerup', (e) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 10 || e.target.closest('button') || e.target.closest('a')) return;
      const rect = slider.getBoundingClientRect();
      if (e.clientY - rect.top <= 110) {
        const clickedCol = Math.round((e.clientX - rect.left - offsetX) / cell) - 1;
        spawnPiece(clickedCol, 0);
      }
    });
  } else if (bioSection || projectSection) {
    const triggerContainer = bioSection || projectSection;
    triggerContainer.addEventListener('pointerup', (e) => {
      if (e.target.closest('button') || e.target.closest('a')) return;
      const rect = canvas.getBoundingClientRect();
      if (e.clientY >= rect.top && e.clientY <= rect.bottom + 24) {
        const clickedCol = Math.round((e.clientX - rect.left - offsetX) / cell) - 1;
        spawnPiece(clickedCol, 0);
      }
    });
  }

  if (!isBioSeam && shelfTextureImg && !shelfTextureImg.complete) {
    shelfTextureImg.addEventListener('load', () => drawFrame(performance.now()), { once: true });
  }

  window.addEventListener('resize', resize);
  resize();
}

/* LINEA DE TIEMPO Y BLOQUES COLAPSABLES EN BIOGRAFIA (ACORDEÓN ÚNICO) */
function initBioTimeline() {
  const containers = Array.from(document.querySelectorAll('.bio-timeline, .bio-extras'));
  if (containers.length === 0) return;

  let pendingScrollTimer = null;
  let pendingTransitionCleanup = null;

  const cancelPendingScroll = () => {
    if (pendingScrollTimer) {
      clearTimeout(pendingScrollTimer);
      pendingScrollTimer = null;
    }
    if (pendingTransitionCleanup) {
      pendingTransitionCleanup();
      pendingTransitionCleanup = null;
    }
  };

  const ensureItemVisible = (item) => {
    if (!item || !item.classList.contains('is-open')) return;
    const headerEl = document.querySelector('.site-header');
    const headerBottom = (headerEl ? headerEl.getBoundingClientRect().height : 80) + 18;
    const bottomMargin = 24;
    const itemRect = item.getBoundingClientRect();
    const card = item.querySelector('.timeline-card');
    const cardRect = card ? card.getBoundingClientRect() : itemRect;
    const topTarget = itemRect.top;
    const bottomTarget = Math.max(itemRect.bottom, cardRect.bottom);
    const viewportBottom = window.innerHeight - bottomMargin;

    let delta = 0;
    if (topTarget < headerBottom) {
      delta = topTarget - headerBottom;
    } else if (bottomTarget > viewportBottom) {
      const neededDown = bottomTarget - viewportBottom;
      const maxDownWithoutHidingTop = Math.max(0, topTarget - headerBottom);
      delta = Math.min(neededDown, maxDownWithoutHidingTop);
    }

    if (Math.abs(delta) > 4) {
      window.scrollBy({ top: delta, behavior: 'smooth' });
    }
  };

  const scheduleEnsureVisible = (item) => {
    cancelPendingScroll();
    const body = item.querySelector('.timeline-body');
    const run = () => {
      cancelPendingScroll();
      ensureItemVisible(item);
    };

    if (body) {
      const onEnd = (e) => {
        if (e.target !== body || e.propertyName !== 'grid-template-rows') return;
        run();
      };
      body.addEventListener('transitionend', onEnd);
      pendingTransitionCleanup = () => body.removeEventListener('transitionend', onEnd);
    }
    pendingScrollTimer = setTimeout(run, 380);
  };

  const closeOtherItems = (activeItem) => {
    containers.forEach((c) => {
      c.querySelectorAll('.timeline-item.is-open, .bio-extra-item.is-open').forEach((other) => {
        if (other === activeItem) return;
        other.classList.remove('is-open');
        const otherTrigger = other.querySelector('.timeline-trigger');
        if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
      });
    });
  };

  containers.forEach((container) => {
    container.addEventListener('click', (e) => {
      const trigger = e.target.closest('.timeline-trigger');
      if (!trigger || !container.contains(trigger)) return;
      const item = trigger.closest('.timeline-item, .bio-extra-item');
      if (!item) return;
      const next = !item.classList.contains('is-open');
      if (next) {
        closeOtherItems(item);
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        scheduleEnsureVisible(item);
      } else {
        cancelPendingScroll();
        item.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

/* PANTALLA DE CARGA CON LOGO Y PARTÍCULAS (INICIO DE SESIÓN Y RECARGAS F5/CTRL+F5) */
function initBrandLoader() {
  const preloadingClass = 'is-site-preloading';
  const sessionKey = 'ivanmy_loader_seen_v2';

  const clearPreloading = () => {
    document.documentElement.classList.remove(preloadingClass);
  };

  if (typeof window === 'undefined' || !document.body) {
    clearPreloading();
    return;
  }
  if (window.name === 'vsk-responsive-frame' || window.self !== window.top) {
    clearPreloading();
    return;
  }

  const navEntries = window.performance && window.performance.getEntriesByType
    ? window.performance.getEntriesByType('navigation')
    : null;
  let navType = navEntries && navEntries[0] ? navEntries[0].type : '';
  if (!navType && window.performance && window.performance.navigation) {
    navType = window.performance.navigation.type === 1
      ? 'reload'
      : window.performance.navigation.type === 2
        ? 'back_forward'
        : 'navigate';
  }

  let alreadySeen = false;
  try {
    alreadySeen = window.sessionStorage.getItem(sessionKey) === '1';
  } catch {
    alreadySeen = false;
  }

  if (navType !== 'reload' && alreadySeen) {
    clearPreloading();
    return;
  }

  if (document.getElementById('site-brand-loader')) return;

  try {
    window.sessionStorage.setItem(sessionKey, '1');
  } catch {
    // Continuar sin persistencia si sessionStorage está restringido
  }

  document.documentElement.classList.add(preloadingClass);

  const prefersReduced = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  let logoUrl = 'assets/marca/isotipo-blanco.svg';
  try {
    logoUrl = new URL('../assets/marca/isotipo-blanco.svg', MAIN_SCRIPT_SRC || window.location.href).href;
  } catch {
    logoUrl = window.location.pathname.includes('/paginas/')
      ? '../../assets/marca/isotipo-blanco.svg'
      : 'assets/marca/isotipo-blanco.svg';
  }

  const loader = document.createElement('div');
  loader.id = 'site-brand-loader';
  loader.className = 'site-loader';
  loader.setAttribute('data-vsk-injected', 'true');
  loader.setAttribute('role', 'status');
  loader.setAttribute('aria-label', 'Cargando portafolio');

  const canvas = document.createElement('canvas');
  canvas.className = 'site-loader-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const stage = document.createElement('div');
  stage.className = 'site-loader-stage';

  const emblem = document.createElement('div');
  emblem.className = 'site-loader-emblem';

  const glow = document.createElement('div');
  glow.className = 'site-loader-glow';

  const logo = document.createElement('img');
  logo.className = 'site-loader-logo';
  logo.src = logoUrl;
  logo.alt = 'IvànMY';

  emblem.append(glow, logo);

  const meta = document.createElement('div');
  meta.className = 'site-loader-meta';

  const wordmark = document.createElement('span');
  wordmark.className = 'site-loader-wordmark';
  wordmark.textContent = 'IvànMY';

  const line = document.createElement('div');
  line.className = 'site-loader-line';
  line.setAttribute('aria-hidden', 'true');

  meta.append(wordmark, line);
  stage.append(emblem, meta);
  loader.append(canvas, stage);
  document.body.appendChild(loader);

  let rafId = 0;
  let leaving = false;
  let dismissed = false;
  let minElapsed = false;
  let windowLoaded = document.readyState === 'complete';

  const ctx = !prefersReduced ? canvas.getContext('2d') : null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let startTs = performance.now();

  const orbParticles = [];
  const dustParticles = [];

  function makeOrbParticle(index, total) {
    const spread = Math.max(width, height) * 0.55;
    const baseAngle = (index / total) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
    const targetRadius = 78 + Math.random() * 88;
    const tone = index % 3 === 0 ? '255, 255, 255' : index % 2 === 0 ? '245, 245, 220' : '207, 207, 194';
    return {
      angle: baseAngle,
      radius: targetRadius + spread * (0.28 + Math.random() * 0.65),
      targetRadius,
      angularSpeed: (0.004 + Math.random() * 0.006) * (index % 2 === 0 ? 1 : -0.7),
      size: 1.0 + Math.random() * 1.9,
      alpha: 0.25 + Math.random() * 0.58,
      twinkleOffset: Math.random() * Math.PI * 2,
      tone
    };
  }

  function makeDustParticle() {
    const tone = Math.random() < 0.6 ? '245, 245, 220' : '207, 207, 194';
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -(0.08 + Math.random() * 0.24),
      size: 0.7 + Math.random() * 1.4,
      alpha: 0.08 + Math.random() * 0.24,
      phase: Math.random() * Math.PI * 2,
      tone
    };
  }

  function resizeCanvas() {
    if (!ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth || 1280;
    height = window.innerHeight || 720;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (ctx) {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    const orbTotal = 46;
    for (let i = 0; i < orbTotal; i += 1) orbParticles.push(makeOrbParticle(i, orbTotal));
    for (let i = 0; i < 32; i += 1) dustParticles.push(makeDustParticle());

    const render = (now) => {
      if (dismissed) return;
      const elapsed = (now - startTs) / 1000;
      ctx.clearRect(0, 0, width, height);

      const rect = emblem.getBoundingClientRect();
      const cx = rect.width ? rect.left + rect.width * 0.5 : width * 0.5;
      const cy = rect.height ? rect.top + rect.height * 0.5 : height * 0.46;

      // Bruma sutil monocromática de fondo
      for (let i = 0; i < dustParticles.length; i += 1) {
        const d = dustParticles[i];
        d.phase += 0.02;
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) {
          d.y = height + 10;
          d.x = Math.random() * width;
        }
        const a = d.alpha * (0.55 + 0.45 * Math.sin(d.phase));
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${d.tone}, ${a})`;
        ctx.fill();
      }

      // Aros geométricos finos alrededor del logo (sin estilo spinner)
      const dialRadius = Math.max(58, rect.width * 0.44);
      ctx.save();
      ctx.translate(cx, cy);

      ctx.rotate(elapsed * 0.28);
      ctx.strokeStyle = 'rgba(245, 245, 220, 0.24)';
      ctx.lineWidth = 1;
      for (let seg = 0; seg < 3; seg += 1) {
        const startA = seg * ((Math.PI * 2) / 3) + 0.18;
        ctx.beginPath();
        ctx.arc(0, 0, dialRadius, startA, startA + 1.45);
        ctx.stroke();
      }

      ctx.rotate(-elapsed * 0.46);
      ctx.strokeStyle = 'rgba(245, 245, 220, 0.14)';
      ctx.setLineDash([2, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, dialRadius + 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Partículas orbitales que convergen hacia el emblema
      for (let i = 0; i < orbParticles.length; i += 1) {
        const p = orbParticles[i];
        p.angle += p.angularSpeed;

        if (leaving) {
          p.radius += 7.5;
        } else {
          p.radius += (p.targetRadius - p.radius) * 0.042;
        }

        const breathe = Math.sin(elapsed * 1.4 + p.twinkleOffset) * 5;
        const r = p.radius + breathe;
        const x = cx + Math.cos(p.angle) * r;
        const y = cy + Math.sin(p.angle) * r;
        const tw = 0.55 + 0.45 * Math.sin(elapsed * 2.4 + p.twinkleOffset);
        const alpha = Math.max(0, p.alpha * tw * (leaving ? 0.55 : 1));

        ctx.beginPath();
        ctx.arc(x, y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.tone}, ${alpha * 0.16})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.tone}, ${alpha})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
  }

  let safetyTimer = 0;

  function onKeySkip(e) {
    if (e.key === 'Escape') dismiss();
  }

  function dismiss() {
    if (leaving || dismissed) return;
    leaving = true;
    window.clearTimeout(safetyTimer);
    window.removeEventListener('keydown', onKeySkip);
    window.removeEventListener('resize', resizeCanvas);
    clearPreloading();
    loader.classList.add('is-leaving');
    window.setTimeout(() => {
      dismissed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      loader.remove();
    }, 700);
  }

  function tryDismiss() {
    if (windowLoaded && minElapsed) dismiss();
  }

  window.setTimeout(() => {
    minElapsed = true;
    tryDismiss();
  }, prefersReduced ? 400 : 2150);

  if (!windowLoaded) {
    window.addEventListener('load', () => {
      windowLoaded = true;
      tryDismiss();
    }, { once: true });
  }

  loader.addEventListener('click', dismiss);
  window.addEventListener('keydown', onKeySkip);
  safetyTimer = window.setTimeout(dismiss, 4500);
}

