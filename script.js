(() => {
  "use strict";

  /* ==================== DATOS DE EJEMPLO ==================== */
  const DEFAULT_PREFERENCES = {
    locality: "Miraflores",
    maxFare: 2.5,
    priority: "Equilibrada"
  };

  const ROUTES_DATA = [
    {
      id: "ruta-83",
      name: "Ruta 83",
      code: "83",
      corridor: "Miraflores – Centro Histórico",
      durationMin: 32,
      fare: 2.0,
      combinableWith: ["Ruta 12", "Ruta 5"],
      safety: "Alta",
      congestion: "Media",
      localities: ["Miraflores", "San Isidro", "Centro"],
      stopInfo: "Paradero Av. Arequipa cdra. 45 — frecuencia cada 6 min."
    },
    {
      id: "ruta-12",
      name: "Ruta 12",
      code: "12",
      corridor: "San Isidro – Surco",
      durationMin: 24,
      fare: 2.5,
      combinableWith: ["Ruta 83", "Ruta 73"],
      safety: "Alta",
      congestion: "Baja",
      localities: ["San Isidro", "Miraflores", "Surco"],
      stopInfo: "Paradero Javier Prado — embarque ordenado y techado."
    },
    {
      id: "ruta-5",
      name: "Ruta 5",
      code: "5",
      corridor: "San Miguel – Miraflores",
      durationMin: 38,
      fare: 1.8,
      combinableWith: ["Ruta 83", "Ruta 41"],
      safety: "Media",
      congestion: "Media",
      localities: ["San Miguel", "Pueblo Libre", "Miraflores"],
      stopInfo: "Paradero Av. La Marina — mayor demanda entre 7:30 y 9:00."
    },
    {
      id: "ruta-73",
      name: "Ruta 73",
      code: "73",
      corridor: "Surco – Jesús María",
      durationMin: 42,
      fare: 2.5,
      combinableWith: ["Ruta 12", "Ruta 41"],
      safety: "Alta",
      congestion: "Alta",
      localities: ["Surco", "Miraflores", "Jesús María"],
      stopInfo: "Paradero Benavides — flujo alto en hora punta."
    },
    {
      id: "ruta-41",
      name: "Ruta 41",
      code: "41",
      corridor: "Pueblo Libre – San Isidro",
      durationMin: 21,
      fare: 2.0,
      combinableWith: ["Ruta 5", "Ruta 73"],
      safety: "Alta",
      congestion: "Baja",
      localities: ["Pueblo Libre", "San Isidro", "San Miguel"],
      stopInfo: "Paradero Av. Brasil — baja congestión durante el día."
    },
    {
      id: "ruta-29",
      name: "Ruta 29",
      code: "29",
      corridor: "Barranco – San Isidro",
      durationMin: 27,
      fare: 3.0,
      combinableWith: ["Ruta 12", "Ruta 83"],
      safety: "Alta",
      congestion: "Baja",
      localities: ["Barranco", "Miraflores", "San Isidro"],
      stopInfo: "Paradero Estación Balta — servicio directo con paradas fijas."
    }
  ];

  const DEFAULT_FAVORITES = ["ruta-83", "ruta-12", "ruta-5", "ruta-73"];
  const STORAGE_KEYS = {
    prefs: "rutafacil_prefs_v1",
    favs: "rutafacil_favs_v1"
  };

  /* ==================== ESTADO DE LA APLICACIÓN ==================== */
  const state = {
    currentScreen: "home", // "home" | "chat" | "favorites"
    searchQuery: "",
    activeFilter: "all",
    preferences: loadStorage(STORAGE_KEYS.prefs, { ...DEFAULT_PREFERENCES }),
    favorites: loadStorage(STORAGE_KEYS.favs, [...DEFAULT_FAVORITES]),
    selectedDetailRouteId: null,
    chatBusy: false,
    chatMenuState: "main"
  };

  /* ==================== REFERENCIAS DOM ==================== */
  const screens = {
    home: document.getElementById("screen-home"),
    chat: document.getElementById("screen-chat"),
    favorites: document.getElementById("screen-favorites")
  };

  const els = {
    appMain: document.getElementById("app-main"),
    navButtons: document.querySelectorAll(".nav-item"),
    prefsSummary: document.getElementById("active-prefs-summary"),
    searchInput: document.getElementById("route-search"),
    clearSearchBtn: document.getElementById("btn-clear-search"),
    filterChips: document.querySelectorAll(".filter-chip"),
    routesCount: document.getElementById("routes-count"),
    routesCarousel: document.getElementById("routes-carousel"),
    routesEmpty: document.getElementById("routes-empty"),
    btnResetFilters: document.getElementById("btn-reset-filters"),
    carouselPrev: document.getElementById("carousel-prev"),
    carouselNext: document.getElementById("carousel-next"),
    btnOpenChat: document.getElementById("btn-open-chat"),
    btnChatBack: document.getElementById("btn-chat-back"),
    btnResetChat: document.getElementById("btn-reset-chat"),
    chatMessages: document.getElementById("chat-messages"),
    chatLoading: document.getElementById("chat-loading"),
    chatOptionsLabel: document.getElementById("chat-options-label"),
    chatOptions: document.getElementById("chat-options"),
    favoritesList: document.getElementById("favorites-list"),
    favoritesEmpty: document.getElementById("favorites-empty"),
    btnGoExplore: document.getElementById("btn-go-explore"),
    btnProfile: document.getElementById("btn-profile"),
    detailModal: document.getElementById("detail-modal"),
    detailModalTitle: document.getElementById("detail-modal-title"),
    detailModalCorridor: document.getElementById("detail-modal-corridor"),
    detailModalBody: document.getElementById("detail-modal-body"),
    btnDetailFav: document.getElementById("btn-detail-fav"),
    profileModal: document.getElementById("profile-modal"),
    profileModalBody: document.getElementById("profile-modal-body"),
    btnProfileToChat: document.getElementById("btn-profile-to-chat"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  /* ==================== UTILIDADES ==================== */
  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Sin persistencia disponible (modo privado restringido)
    }
  }

  function formatFare(amount) {
    return `S/ ${amount.toFixed(2)}`;
  }

  function getTimeNow() {
    const now = new Date();
    return now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function routeMatchesProfile(route) {
    const withinBudget = route.fare <= state.preferences.maxFare;
    const matchesLocality = route.localities.includes(state.preferences.locality);
    return withinBudget && matchesLocality;
  }

  function createRouteIllustrationSVG(code) {
    return `
      <svg viewBox="0 0 84 96" width="76" height="86" aria-hidden="true" fill="none">
        <rect x="4" y="6" width="76" height="84" rx="10" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="1.5"/>
        <path d="M16 74 L32 48 L52 54 L68 24" stroke="#1D4ED8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="16" cy="74" r="4" fill="#1D4ED8"/>
        <circle cx="68" cy="24" r="4" fill="#1D4ED8"/>
        <rect x="18" y="14" width="38" height="20" rx="6" fill="#EFF6FF" stroke="#BFDBFE"/>
        <text x="37" y="28" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#1D4ED8">R-${code}</text>
        <rect x="14" y="80" width="56" height="4" rx="2" fill="#E5E7EB"/>
      </svg>
    `;
  }

  function createBookmarkSVG(filled) {
    return `
      <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"
        fill="${filled ? "currentColor" : "none"}"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
      </svg>
    `;
  }

  /* ==================== NAVEGACIÓN ENTRE PANTALLAS ==================== */
  function navigateTo(targetScreen, navKey) {
    state.currentScreen = targetScreen;

    Object.entries(screens).forEach(([key, section]) => {
      section.hidden = key !== targetScreen;
      section.classList.toggle("screen--active", key === targetScreen);
    });

    const activeNav = navKey || (targetScreen === "favorites" ? "favorites" : "home");
    els.navButtons.forEach((btn) => {
      const isActive = btn.dataset.nav === activeNav;
      btn.classList.toggle("nav-item--active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    if (targetScreen === "home") {
      renderHome();
      els.appMain.scrollTop = 0;
    } else if (targetScreen === "favorites") {
      renderFavorites();
      els.appMain.scrollTop = 0;
    } else if (targetScreen === "chat") {
      scrollChatToBottom();
    }
  }

  /* ==================== PANTALLA 1: RENDERIZADO ==================== */
  function getFilteredRoutes() {
    const query = state.searchQuery.trim().toLowerCase();

    return ROUTES_DATA.filter((route) => {
      const textMatch =
        !query ||
        route.name.toLowerCase().includes(query) ||
        route.corridor.toLowerCase().includes(query) ||
        route.combinableWith.some((c) => c.toLowerCase().includes(query)) ||
        route.localities.some((loc) => loc.toLowerCase().includes(query));

      if (!textMatch) return false;

      switch (state.activeFilter) {
        case "match":
          return routeMatchesProfile(route);
        case "economica":
          return route.fare <= 2.0;
        case "rapida":
          return route.durationMin <= 30;
        case "segura":
          return route.safety === "Alta";
        default:
          return true;
      }
    });
  }

  function renderHome() {
    els.prefsSummary.textContent =
      `Perfil activo: ${state.preferences.locality} · Hasta ${formatFare(state.preferences.maxFare)} · ${state.preferences.priority}`;

    const filtered = getFilteredRoutes();
    els.routesCount.textContent =
      filtered.length === 1 ? "1 ruta disponible" : `${filtered.length} rutas disponibles`;

    els.routesCarousel.innerHTML = "";

    if (filtered.length === 0) {
      els.routesCarousel.hidden = true;
      els.routesEmpty.hidden = false;
      return;
    }

    els.routesCarousel.hidden = false;
    els.routesEmpty.hidden = true;

    const fragment = document.createDocumentFragment();

    filtered.forEach((route) => {
      const isFav = state.favorites.includes(route.id);
      const isMatch = routeMatchesProfile(route);

      const card = document.createElement("article");
      card.className = "route-card";
      card.innerHTML = `
        <button
          type="button"
          class="route-card-fav ${isFav ? "route-card-fav--saved" : ""}"
          data-fav-id="${route.id}"
          aria-pressed="${isFav}"
          aria-label="${isFav ? `Quitar ${route.name} de favoritos` : `Guardar ${route.name} en favoritos`}"
          title="${isFav ? "Guardada en favoritos" : "Guardar en favoritos"}"
        >
          ${createBookmarkSVG(isFav)}
        </button>

        <div class="route-thumb">
          ${createRouteIllustrationSVG(route.code)}
        </div>

        <div class="route-card-body">
          <div>
            ${isMatch ? '<span class="route-match-pill">Adecuada a tu perfil</span>' : ""}
            <h2 class="route-name">${route.name}</h2>
            <ul class="route-meta-list">
              <li><strong>Duración:</strong> ${route.durationMin} min</li>
              <li><strong>Pasaje:</strong> ${formatFare(route.fare)}</li>
              <li><strong>Combina con:</strong> ${route.combinableWith.join(", ")}</li>
            </ul>
          </div>
          <div class="route-card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-detail-id="${route.id}">
              Ver detalles
            </button>
          </div>
        </div>
      `;

      fragment.appendChild(card);
    });

    els.routesCarousel.appendChild(fragment);
  }

  /* ==================== PANTALLA 3: FAVORITOS ==================== */
  function renderFavorites() {
    const savedRoutes = state.favorites
      .map((id) => ROUTES_DATA.find((r) => r.id === id))
      .filter(Boolean);

    els.favoritesList.innerHTML = "";

    if (savedRoutes.length === 0) {
      els.favoritesList.hidden = true;
      els.favoritesEmpty.hidden = false;
      return;
    }

    els.favoritesList.hidden = false;
    els.favoritesEmpty.hidden = true;

    const fragment = document.createDocumentFragment();

    savedRoutes.forEach((route) => {
      const li = document.createElement("li");
      li.className = "favorite-item";
      li.innerHTML = `
        <div class="favorite-item-info">
          <p class="favorite-item-name">${route.name}</p>
          <p class="favorite-item-sub">${route.corridor} · ${route.durationMin} min</p>
        </div>
        <div class="favorite-item-actions">
          <button type="button" class="btn btn-primary btn-sm" data-detail-id="${route.id}">
            Ver detalles
          </button>
          <button
            type="button"
            class="remove-fav-btn"
            data-fav-id="${route.id}"
            aria-label="Quitar ${route.name} de favoritos"
            title="Quitar de favoritos"
          >
            &times;
          </button>
        </div>
      `;
      fragment.appendChild(li);
    });

    els.favoritesList.appendChild(fragment);
  }

  function toggleFavorite(routeId) {
    const route = ROUTES_DATA.find((r) => r.id === routeId);
    if (!route) return;

    const index = state.favorites.indexOf(routeId);
    if (index >= 0) {
      state.favorites.splice(index, 1);
      showToast(`${route.name} quitada de favoritos`);
    } else {
      state.favorites.unshift(routeId);
      showToast(`${route.name} guardada en favoritos`);
    }

    saveStorage(STORAGE_KEYS.favs, state.favorites);
    renderHome();
    renderFavorites();

    if (state.selectedDetailRouteId === routeId && !els.detailModal.hidden) {
      updateDetailFavButton(routeId);
    }
  }

  /* ==================== MODALES (DETALLES Y PERFIL) ==================== */
  function openDetailModal(routeId) {
    const route = ROUTES_DATA.find((r) => r.id === routeId);
    if (!route) return;

    state.selectedDetailRouteId = routeId;
    els.detailModalTitle.textContent = route.name;
    els.detailModalCorridor.textContent = route.corridor;

    const withinBudget = route.fare <= state.preferences.maxFare;

    els.detailModalBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-stat">
          <span class="detail-stat-label">Costo del pasaje</span>
          <span class="detail-stat-value">${formatFare(route.fare)}</span>
        </div>
        <div class="detail-stat">
          <span class="detail-stat-label">Duración estimada</span>
          <span class="detail-stat-value">${route.durationMin} min</span>
        </div>
        <div class="detail-stat">
          <span class="detail-stat-label">Condiciones de seguridad</span>
          <span class="detail-stat-value">${route.safety}</span>
        </div>
        <div class="detail-stat">
          <span class="detail-stat-label">Congestión del paradero</span>
          <span class="detail-stat-value">${route.congestion}</span>
        </div>
      </div>
      <div class="detail-stat" style="margin-bottom: 12px;">
        <span class="detail-stat-label">Rutas combinables</span>
        <span class="detail-stat-value">${route.combinableWith.join(", ")}</span>
      </div>
      <p class="detail-note">
        ${route.stopInfo} ${
          withinBudget
            ? `El pasaje se ajusta a tu límite actual (${formatFare(state.preferences.maxFare)}).`
            : `El pasaje supera tu límite actual de ${formatFare(state.preferences.maxFare)}.`
        }
      </p>
    `;

    updateDetailFavButton(routeId);
    els.detailModal.hidden = false;
  }

  function updateDetailFavButton(routeId) {
    const isFav = state.favorites.includes(routeId);
    els.btnDetailFav.textContent = isFav ? "Quitar de favoritos" : "Guardar en favoritos";
  }

  function openProfileModal() {
    els.profileModalBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-stat">
          <span class="detail-stat-label">Localidad habitual</span>
          <span class="detail-stat-value">${state.preferences.locality}</span>
        </div>
        <div class="detail-stat">
          <span class="detail-stat-label">Pasaje máximo</span>
          <span class="detail-stat-value">${formatFare(state.preferences.maxFare)}</span>
        </div>
      </div>
      <div class="detail-stat" style="margin-bottom: 12px;">
        <span class="detail-stat-label">Prioridad de viaje</span>
        <span class="detail-stat-value">${state.preferences.priority}</span>
      </div>
      <p class="detail-note">
        Puedes modificar o restablecer estas preferencias automáticamente desde el asistente conversacional.
      </p>
    `;
    els.profileModal.hidden = false;
  }

  function closeModal(modalEl) {
    modalEl.hidden = true;
  }

  /* ==================== PANTALLA 2: CHAT CONVERSACIONAL ==================== */
  function appendChatMessage(sender, text, extraAction = null) {
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble chat-bubble--${sender}`;

    const textNode = document.createElement("div");
    textNode.textContent = text;
    bubble.appendChild(textNode);

    if (extraAction) {
      const actionWrap = document.createElement("div");
      actionWrap.className = "chat-inline-action";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary btn-sm";
      btn.textContent = extraAction.label;
      btn.addEventListener("click", extraAction.onClick);
      actionWrap.appendChild(btn);
      bubble.appendChild(actionWrap);
    }

    const meta = document.createElement("span");
    meta.className = "chat-bubble-meta";
    meta.textContent = getTimeNow();
    bubble.appendChild(meta);

    els.chatMessages.appendChild(bubble);
    scrollChatToBottom();
  }

  function scrollChatToBottom() {
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  }

  function setChatBusy(isBusy) {
    state.chatBusy = isBusy;
    els.chatLoading.hidden = !isBusy;
    els.chatOptions.querySelectorAll("button").forEach((btn) => {
      btn.disabled = isBusy;
    });
    if (isBusy) {
      scrollChatToBottom();
    }
  }

  function renderChatOptions(menuName) {
    state.chatMenuState = menuName;
    els.chatOptions.innerHTML = "";

    let options = [];
    if (menuName === "main") {
      els.chatOptionsLabel.textContent = "Selecciona una opción:";
      options = [
        { label: "Modificar preferencias", action: () => handleModifyPreferencesMenu() },
        { label: "Restablecer por defecto", action: () => handleResetDefaultPreferences() },
        { label: "Ver mis preferencias", action: () => handleShowCurrentPreferences() },
        { label: "Recomendar ruta ideal", action: () => handleRecommendRoute() },
        { label: "Ayuda sobre rutas y filtros", action: () => handleHelpInfo() }
      ];
    } else if (menuName === "modify") {
      els.chatOptionsLabel.textContent = "¿Qué preferencia deseas actualizar?";
      options = [
        { label: "Pasaje máx. S/ 2.00", action: () => applyPreferenceUpdate({ maxFare: 2.0 }, "Quiero establecer un pasaje máximo de S/ 2.00.") },
        { label: "Pasaje máx. S/ 3.00", action: () => applyPreferenceUpdate({ maxFare: 3.0 }, "Quiero establecer un pasaje máximo de S/ 3.00.") },
        { label: "Localidad: San Isidro", action: () => applyPreferenceUpdate({ locality: "San Isidro" }, "Quiero cambiar mi localidad a San Isidro.") },
        { label: "Localidad: Surco", action: () => applyPreferenceUpdate({ locality: "Surco" }, "Quiero cambiar mi localidad a Surco.") },
        { label: "Prioridad: Alta seguridad", action: () => applyPreferenceUpdate({ priority: "Alta seguridad" }, "Prefiero priorizar rutas con alta seguridad.") },
        { label: "Volver al menú", action: () => renderChatOptions("main") }
      ];
    }

    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chat-option-btn";
      btn.textContent = opt.label;
      btn.disabled = state.chatBusy;
      btn.addEventListener("click", opt.action);
      els.chatOptions.appendChild(btn);
    });
  }

  function initChat() {
    els.chatMessages.innerHTML = "";
    setChatBusy(false);
    appendChatMessage("bot", "¡Hola! Soy tu asistente de IA. ¿Cómo puedo ayudarte?");
    renderChatOptions("main");
  }

  function handleResetDefaultPreferences() {
    if (state.chatBusy) return;
    appendChatMessage("user", "Quiero restablecer mis preferencias por defecto.");
    setChatBusy(true);

    setTimeout(() => {
      appendChatMessage("bot", "¡Claro! Un segundo.");
    }, 300);

    setTimeout(() => {
      state.preferences = { ...DEFAULT_PREFERENCES };
      saveStorage(STORAGE_KEYS.prefs, state.preferences);
      renderHome();
      setChatBusy(false);
      appendChatMessage(
        "bot",
        `Listo. Tus preferencias se restablecieron por defecto (Localidad: ${state.preferences.locality}, Pasaje máximo: ${formatFare(state.preferences.maxFare)}, Prioridad: ${state.preferences.priority}). ¿En qué más puedo ayudarte?`
      );
      renderChatOptions("main");
    }, 1500);
  }

  function handleModifyPreferencesMenu() {
    if (state.chatBusy) return;
    appendChatMessage("user", "Quiero modificar mis preferencias.");
    setChatBusy(true);

    setTimeout(() => {
      setChatBusy(false);
      appendChatMessage(
        "bot",
        "Perfecto. Elige qué ajuste deseas guardar en tu perfil para personalizar las rutas recomendadas:"
      );
      renderChatOptions("modify");
    }, 550);
  }

  function applyPreferenceUpdate(patch, userText) {
    if (state.chatBusy) return;
    appendChatMessage("user", userText);
    setChatBusy(true);

    setTimeout(() => {
      appendChatMessage("bot", "¡Claro! Un segundo.");
    }, 280);

    setTimeout(() => {
      state.preferences = { ...state.preferences, ...patch };
      saveStorage(STORAGE_KEYS.prefs, state.preferences);
      renderHome();
      setChatBusy(false);
      appendChatMessage(
        "bot",
        `Actualizado en tu perfil: Localidad ${state.preferences.locality}, Pasaje máximo ${formatFare(state.preferences.maxFare)}, Prioridad ${state.preferences.priority}.`,
        {
          label: "Ver rutas recomendadas",
          onClick: () => {
            state.activeFilter = "match";
            syncFilterChipsUI();
            navigateTo("home", "home");
          }
        }
      );
      renderChatOptions("main");
    }, 1300);
  }

  function handleShowCurrentPreferences() {
    if (state.chatBusy) return;
    appendChatMessage("user", "Quiero ver mis preferencias actuales.");
    setChatBusy(true);

    setTimeout(() => {
      setChatBusy(false);
      appendChatMessage(
        "bot",
        `Tu perfil actual tiene configurado: Localidad ${state.preferences.locality}, Pasaje máximo ${formatFare(state.preferences.maxFare)} y Prioridad ${state.preferences.priority}.`
      );
      renderChatOptions("main");
    }, 600);
  }

  function handleRecommendRoute() {
    if (state.chatBusy) return;
    appendChatMessage("user", "Recomiéndame una ruta según mi perfil.");
    setChatBusy(true);

    setTimeout(() => {
      const matching = ROUTES_DATA.filter(routeMatchesProfile).sort((a, b) => a.durationMin - b.durationMin);
      const best = matching[0] || ROUTES_DATA[0];
      setChatBusy(false);

      appendChatMessage(
        "bot",
        `Te recomiendo la ${best.name} (${best.corridor}). Dura aprox. ${best.durationMin} min, cuesta ${formatFare(best.fare)} y tiene seguridad ${best.safety.toLowerCase()}.`,
        {
          label: `Ver detalles de ${best.name}`,
          onClick: () => openDetailModal(best.id)
        }
      );
      renderChatOptions("main");
    }, 900);
  }

  function handleHelpInfo() {
    if (state.chatBusy) return;
    appendChatMessage("user", "¿Cómo uso los filtros y favoritos?");
    setChatBusy(true);

    setTimeout(() => {
      setChatBusy(false);
      appendChatMessage(
        "bot",
        "En Inicio puedes buscar rutas, deslizar las tarjetas hacia la derecha, pulsar el ícono superior derecho para guardarlas en Favoritos y abrir Ver detalles para consultar pasaje, seguridad y congestión."
      );
      renderChatOptions("main");
    }, 650);
  }

  /* ==================== EVENTOS ==================== */
  function syncFilterChipsUI() {
    els.filterChips.forEach((chip) => {
      const active = chip.dataset.filter === state.activeFilter;
      chip.classList.toggle("filter-chip--active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
  }

  function bindEvents() {
    // Navegación inferior
    els.navButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.nav;
        if (target === "home") {
          navigateTo("home", "home");
        } else if (target === "favorites") {
          navigateTo("favorites", "favorites");
        } else if (target === "routes") {
          state.searchQuery = "";
          state.activeFilter = "all";
          els.searchInput.value = "";
          els.clearSearchBtn.hidden = true;
          syncFilterChipsUI();
          navigateTo("home", "routes");
          document.getElementById("routes-section").scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    // Búsqueda
    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      els.clearSearchBtn.hidden = state.searchQuery.length === 0;
      renderHome();
    });

    els.clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      els.searchInput.value = "";
      els.clearSearchBtn.hidden = true;
      els.searchInput.focus();
      renderHome();
    });

    // Filtros
    els.filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.activeFilter = chip.dataset.filter;
        syncFilterChipsUI();
        renderHome();
      });
    });

    els.btnResetFilters.addEventListener("click", () => {
      state.searchQuery = "";
      state.activeFilter = "all";
      els.searchInput.value = "";
      els.clearSearchBtn.hidden = true;
      syncFilterChipsUI();
      renderHome();
    });

    // Controles de carrusel
    els.carouselPrev.addEventListener("click", () => {
      els.routesCarousel.scrollBy({ left: -290, behavior: "smooth" });
    });

    els.carouselNext.addEventListener("click", () => {
      els.routesCarousel.scrollBy({ left: 290, behavior: "smooth" });
    });

    // Delegación de eventos en tarjetas de Inicio y lista de Favoritos
    document.addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-fav-id]");
      if (favBtn) {
        toggleFavorite(favBtn.dataset.favId);
        return;
      }

      const detailBtn = e.target.closest("[data-detail-id]");
      if (detailBtn) {
        openDetailModal(detailBtn.dataset.detailId);
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        const modal = document.getElementById(closeBtn.dataset.closeModal);
        if (modal) closeModal(modal);
      }
    });

    // Botones del chat
    els.btnOpenChat.addEventListener("click", () => navigateTo("chat", "home"));
    els.btnChatBack.addEventListener("click", () => navigateTo("home", "home"));
    els.btnResetChat.addEventListener("click", () => initChat());

    // Favoritos vacío -> ir a Inicio
    els.btnGoExplore.addEventListener("click", () => navigateTo("home", "home"));

    // Perfil y modales
    els.btnProfile.addEventListener("click", openProfileModal);
    els.btnDetailFav.addEventListener("click", () => {
      if (state.selectedDetailRouteId) {
        toggleFavorite(state.selectedDetailRouteId);
      }
    });

    els.btnProfileToChat.addEventListener("click", () => {
      closeModal(els.profileModal);
      navigateTo("chat", "home");
    });

    // Cerrar modales al hacer clic fuera o presionar Escape
    [els.detailModal, els.profileModal].forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.detailModal.hidden) closeModal(els.detailModal);
        if (!els.profileModal.hidden) closeModal(els.profileModal);
      }
    });
  }

  /* ==================== INICIALIZACIÓN ==================== */
  bindEvents();
  renderHome();
  renderFavorites();
  initChat();
})();