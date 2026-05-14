/**
 * Cartfily STOREFRONT — vanilla modules (customer-facing only)
 * Prefix mentally: Shop* namespaces · DOM ids prefixed sf-
 */
(function () {
  "use strict";

  const STORAGE_CART = "cartfily-shop-cart-v1";
  const STORAGE_WISH = "cartfily-shop-wish-v1";
  /** Same key as backoffice.js — orders merge into the admin dashboard for this browser. */
  const ADMIN_DB_KEY = "cartfily-admin-v1";

  /** ------- Catalog (demo fallback when admin DB not present) ------- */
  const FALLBACK_CATALOG = [
    {
      id: "store_p1",
      title: "Meridian Wool Coat",
      category: "men",
      price: 348,
      salePrice: 298,
      image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=900&q=80",
      blurb: "Italian wool · structured shoulders · matte horn buttons.",
      description:
        "Cut from double-faced wool with a clean editorial line. Designed for city transitions: crisp enough for tailored meetings, soft enough for evening walks.",
    },
    {
      id: "store_p2",
      title: "Nova Runner Pro",
      category: "women",
      price: 168,
      salePrice: null,
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80",
      blurb: "Breathable knit · responsive foam · route-ready grip.",
      description:
        "A daily trainer tuned for volume and comfort. Knit upper adapts to motion while the chassis keeps transitions stable on concrete and track.",
    },
    {
      id: "store_p3",
      title: "Pulse Studio Display",
      category: "electronics",
      price: 1299,
      salePrice: 1199,
      image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=900&q=80",
      blurb: '27" 5K · P3 wide color · ambient-balanced backlight.',
      description:
        "Reference-grade panel for photographers and motion designers. Anti-reflective coating and factory calibration make workflows predictable.",
    },
    {
      id: "store_p4",
      title: "Arc Ceramic Vase Set",
      category: "home",
      price: 86,
      salePrice: null,
      image: "https://images.unsplash.com/photo-1578500494199-246f612d84b4?w=900&q=80",
      blurb: "Matte trio · kiln-fired · styled for shelving.",
      description:
        "Stackable silhouettes with subtle glaze variance. Each piece is finished by hand — slight irregularities are intentional.",
    },
    {
      id: "store_p5",
      title: "Signal Backpack",
      category: "men",
      price: 198,
      salePrice: 168,
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=80",
      blurb: "Weatherproof shell · laptop sleeve · modular straps.",
      description:
        "Tech commuter shell with magnetic fid-lock entry and ventilated back panel. Rated for light rain and chaotic terminals.",
    },
    {
      id: "store_p6",
      title: "Lumen Desk Lamp",
      category: "home",
      price: 142,
      salePrice: null,
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=80",
      blurb: "Warm dimmable ring · gesture brightness.",
      description:
        "Diffused LED ring eliminates glare on monitors. Touch slider with memory returns to your preferred evening warmth.",
    },
    {
      id: "store_p7",
      title: "Vertex Noise Buds",
      category: "electronics",
      price: 249,
      salePrice: 219,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=80",
      blurb: "Hybrid ANC · titanium drivers · 32h case.",
      description:
        "Adaptive cancellation profiles for office, transit, and outdoor wind. Case supports wireless + fast USB-C top-ups.",
    },
    {
      id: "store_p8",
      title: "Nocturne Silk Shirt",
      category: "women",
      price: 118,
      salePrice: null,
      image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=900&q=80",
      blurb: "Sand-washed silk · relaxed drape.",
      description:
        "Low-luster silk with mother-of-pearl buttons. Cut slightly oversized for tuck drape or open layering.",
    },
  ];

  const FALLBACK_CATEGORIES = [
    { id: "all", label: "All", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80" },
    { id: "men", label: "Men", image: "https://images.unsplash.com/photo-1490578474895-699cd4de2d4e?w=600&q=80" },
    { id: "women", label: "Women", image: "https://images.unsplash.com/photo-1469334031218-e382a71b224b?w=600&q=80" },
    { id: "electronics", label: "Electronics", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80" },
    { id: "home", label: "Home", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80" },
  ];

  /** ------- Utilities ------- */
  function esc(s) {
    const n = document.createElement("div");
    n.textContent = s == null ? "" : String(s);
    return n.innerHTML;
  }

  function fmtMoney(n) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
      Number(n) || 0
    );
  }

  function debounce(fn, ms) {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  }

  function unitPrice(p) {
    return p.salePrice != null ? p.salePrice : p.price;
  }

  /** ------- Persistence ------- */
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function loadAdminDbRaw() {
    try {
      const raw = localStorage.getItem(ADMIN_DB_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveAdminDb(db) {
    localStorage.setItem(ADMIN_DB_KEY, JSON.stringify(db));
  }

  const PLACEHOLDER_IMG =
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80";

  function stripHtml(html) {
    if (!html) return "";
    const d = document.createElement("div");
    d.innerHTML = String(html);
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  }

  function mapAdminProductToShop(p) {
    const imgs = Array.isArray(p.images) ? p.images : [];
    const image = imgs[0] || PLACEHOLDER_IMG;
    const descPlain = stripHtml(p.description);
    const tagStr = Array.isArray(p.tags) ? p.tags.join(" ") : "";
    const blurb =
      descPlain.length > 120 ? descPlain.slice(0, 117).trim() + "…" : descPlain || tagStr || (p.title || "Product");
    const sale =
      p.discountPrice != null && p.discountPrice !== "" && Number(p.discountPrice) < Number(p.price)
        ? Number(p.discountPrice)
        : null;
    return {
      id: p.id,
      title: p.title || "Untitled",
      category: p.categoryId || "",
      price: Number(p.price) || 0,
      salePrice: sale,
      image,
      blurb,
      description: descPlain || blurb,
      brand: p.brand || "",
    };
  }

  function getCatalog() {
    const db = loadAdminDbRaw();
    if (!db || !Array.isArray(db.products)) return FALLBACK_CATALOG;
    return db.products.filter((p) => p.active !== false).map(mapAdminProductToShop);
  }

  function getShopCategories() {
    const db = loadAdminDbRaw();
    if (!db || !Array.isArray(db.products)) return FALLBACK_CATEGORIES;
    const allRow = { id: "all", label: "All", image: FALLBACK_CATEGORIES[0].image };
    if (!Array.isArray(db.categories) || db.categories.length === 0) return [allRow];
    const rest = db.categories.map((c) => ({
      id: c.id,
      label: c.name || c.id,
      image: c.image || PLACEHOLDER_IMG,
    }));
    return [allRow, ...rest];
  }

  function ensureValidCategory() {
    const cats = getShopCategories();
    if (!cats.some((c) => c.id === state.category)) state.category = "all";
  }

  function findProduct(id) {
    return getCatalog().find((x) => x.id === id);
  }

  function submitOrderToAdmin(name, email) {
    const db = loadAdminDbRaw();
    if (!db || !Array.isArray(db.products)) {
      Snackbar.show("Open Back office once (backoffice.html) here to initialize the store, then checkout.");
      return false;
    }
    if (!Array.isArray(db.orders)) db.orders = [];
    if (!Array.isArray(db.customers)) db.customers = [];
    if (!Array.isArray(db.notifications)) db.notifications = [];

    const total = Cart.subtotal();
    const items = state.cart.map((l) => ({ title: l.title, qty: l.qty, price: l.price }));
    const now = new Date().toISOString();
    const orderId = `CF-${Date.now().toString(36).toUpperCase()}`;
    const emailNorm = email.trim().toLowerCase();

    let customerId;
    const existing = db.customers.find((c) => String(c.email).toLowerCase() === emailNorm);
    if (existing) {
      customerId = existing.id;
      existing.orders = Number(existing.orders || 0) + 1;
      existing.spent = Number(existing.spent || 0) + total;
      existing.lastActive = now;
      if (name.trim()) existing.name = name.trim();
    } else {
      customerId = `cus_shop_${Date.now().toString(36)}`;
      db.customers.push({
        id: customerId,
        name: name.trim(),
        email: email.trim(),
        provider: "Shop",
        orders: 1,
        spent: total,
        lastActive: now,
        blocked: false,
      });
    }

    db.orders.unshift({
      id: orderId,
      customerId,
      items,
      total,
      paymentStatus: "Paid",
      shippingStatus: "Processing",
      createdAt: now,
      trackingId: "",
      shipping: {
        name: name.trim(),
        line1: "",
        city: "",
        region: "",
        postal: "",
        country: "",
        phone: "",
      },
      timeline: [{ at: now, label: "Order placed (storefront)" }],
    });

    items.forEach((line) => {
      const prod = db.products.find((p) => p.title === line.title);
      if (prod && typeof prod.stock === "number") prod.stock = Math.max(0, prod.stock - line.qty);
    });

    db.notifications.unshift({
      id: `n_${Date.now().toString(36)}`,
      type: "order",
      title: `New order ${orderId}`,
      body: `${name.trim()} checked out ${fmtMoney(total)}.`,
      at: now,
      read: false,
    });

    saveAdminDb(db);
    state.cart = [];
    persistCart();
    Cart.syncBadge();
    Cart.renderDrawer();
    const nameInput = document.getElementById("sfCoName");
    const emailInput = document.getElementById("sfCoEmail");
    if (nameInput) nameInput.value = "";
    if (emailInput) emailInput.value = "";
    Snackbar.show(`Order ${orderId} saved · open Back office → Orders`);
    return true;
  }

  /** ------- State ------- */
  const state = {
    category: "all",
    search: "",
    cart: loadJson(STORAGE_CART, []),
    wishlist: loadJson(STORAGE_WISH, []),
  };

  function persistCart() {
    saveJson(STORAGE_CART, state.cart);
  }
  function persistWish() {
    saveJson(STORAGE_WISH, state.wishlist);
  }

  /** ------- Toast ------- */
  const Snackbar = {
    el: null,
    t: null,
    init() {
      this.el = document.getElementById("sfSnackbar");
    },
    show(msg) {
      if (!this.el) return;
      this.el.textContent = msg;
      this.el.classList.add("is-visible");
      clearTimeout(this.t);
      this.t = setTimeout(() => this.el.classList.remove("is-visible"), 2600);
    },
  };

  /** ------- Modal (product & wishlist) ------- */
  const Modal = {
    root: null,
    init() {
      this.root = document.getElementById("sfModalRoot");
      document.getElementById("sfModalScrim")?.addEventListener("click", () => this.close());
      document.getElementById("sfModalClose")?.addEventListener("click", () => this.close());
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") this.close();
      });
    },
    open(html) {
      if (!this.root) return;
      const body = document.getElementById("sfModalBody");
      if (body) body.innerHTML = html;
      this.root.classList.add("is-open");
      this.root.setAttribute("aria-hidden", "false");
    },
    close() {
      if (!this.root) return;
      this.root.classList.remove("is-open");
      this.root.setAttribute("aria-hidden", "true");
      const body = document.getElementById("sfModalBody");
      if (body) body.innerHTML = "";
    },
  };

  /** ------- Cart ------- */
  const Cart = {
    add(id) {
      const p = findProduct(id);
      if (!p) return;
      const price = unitPrice(p);
      const row = state.cart.find((l) => l.id === id);
      if (row) row.qty += 1;
      else state.cart.push({ id, title: p.title, price, image: p.image, qty: 1 });
      persistCart();
      this.syncBadge();
      Snackbar.show("Added to bag");
    },
    setQty(index, delta) {
      const row = state.cart[index];
      if (!row) return;
      row.qty += delta;
      if (row.qty <= 0) state.cart.splice(index, 1);
      persistCart();
      this.syncBadge();
      this.renderDrawer();
    },
    subtotal() {
      return state.cart.reduce((s, l) => s + l.price * l.qty, 0);
    },
    syncBadge() {
      const n = state.cart.reduce((s, l) => s + l.qty, 0);
      const el = document.getElementById("sfCartCount");
      if (el) el.textContent = String(n);
    },
    openDrawer() {
      const d = document.getElementById("sfCartDrawer");
      if (!d) return;
      this.renderDrawer();
      d.classList.add("is-open");
      d.setAttribute("aria-hidden", "false");
    },
    closeDrawer() {
      const d = document.getElementById("sfCartDrawer");
      if (!d) return;
      d.classList.remove("is-open");
      d.setAttribute("aria-hidden", "true");
    },
    renderDrawer() {
      const wrap = document.getElementById("sfCartLines");
      const sub = document.getElementById("sfCartSubtotal");
      if (!wrap || !sub) return;
      if (!state.cart.length) {
        wrap.innerHTML = `<div class="sf-empty" style="border:none">Your bag is empty.</div>`;
        sub.textContent = fmtMoney(0);
        return;
      }
      wrap.innerHTML = state.cart
        .map(
          (l, i) => `
        <div class="sf-line">
          <div class="sf-line-thumb" style="background-image:url('${esc(l.image)}')"></div>
          <div class="sf-line-info">
            <strong>${esc(l.title)}</strong>
            <div class="sf-line-meta">${esc(fmtMoney(l.price))} · Qty ${l.qty}</div>
            <div class="sf-qty">
              <button type="button" aria-label="Decrease" data-cart-i="${i}" data-d="-1">−</button>
              <span>${l.qty}</span>
              <button type="button" aria-label="Increase" data-cart-i="${i}" data-d="1">+</button>
            </div>
          </div>
        </div>`
        )
        .join("");
      wrap.querySelectorAll("[data-cart-i]").forEach((btn) =>
        btn.addEventListener("click", () => Cart.setQty(Number(btn.dataset.cartI), Number(btn.dataset.d)))
      );
      sub.textContent = fmtMoney(Cart.subtotal());
    },
  };

  /** ------- Wishlist ------- */
  const Wishlist = {
    toggle(id) {
      const ix = state.wishlist.indexOf(id);
      if (ix >= 0) {
        state.wishlist.splice(ix, 1);
        Snackbar.show("Removed from wishlist");
      } else {
        state.wishlist.push(id);
        Snackbar.show("Saved to wishlist");
      }
      persistWish();
      this.sync();
      renderProductGrid();
    },
    has(id) {
      return state.wishlist.includes(id);
    },
    sync() {
      const el = document.getElementById("sfWishCount");
      if (el) el.textContent = String(state.wishlist.length);
      const btn = document.getElementById("sfWishlistBtn");
      if (btn) btn.classList.toggle("is-on", state.wishlist.length > 0);
    },
    openPanel() {
      const rows = state.wishlist.map((id) => findProduct(id)).filter(Boolean);
      if (!rows.length) {
        Modal.open(`<div class="sf-modal-copy"><h2 id="sfModalTitle">Wishlist</h2><p>Save pieces you love — tap the heart on any card.</p></div>`);
        return;
      }
      Modal.open(`
        <div class="sf-catalog-head" style="margin-bottom:18px"><h2 id="sfModalTitle">Wishlist</h2><p>${rows.length} saved items</p></div>
        <div class="sf-product-grid">
          ${rows
            .map(
              (p) => `
            <article class="sf-card">
              <div class="sf-card-media" style="background-image:url('${esc(p.image)}')"></div>
              <div class="sf-card-body">
                <h3>${esc(p.title)}</h3>
                <div class="sf-price-row"><strong>${esc(fmtMoney(unitPrice(p)))}</strong></div>
                <div class="sf-card-actions">
                  <button type="button" class="sf-btn sf-btn-primary" data-view="${esc(p.id)}">Quick view</button>
                  <button type="button" class="sf-btn sf-btn-ghost" data-add="${esc(p.id)}">Add</button>
                </div>
              </div>
            </article>`
            )
            .join("")}
        </div>`);
      requestAnimationFrame(() => {
        const body = document.getElementById("sfModalBody");
        body?.querySelectorAll("[data-view]").forEach((b) =>
          b.addEventListener("click", () => {
            Modal.close();
            openProductModal(b.dataset.view);
          })
        );
        body?.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => Cart.add(b.dataset.add)));
      });
    },
  };

  /** ------- Render ------- */
  function filteredProducts() {
    ensureValidCategory();
    const q = state.search.trim().toLowerCase();
    return getCatalog().filter((p) => {
      if (state.category !== "all" && p.category !== state.category) return false;
      if (!q) return true;
      const blob = `${p.title} ${p.blurb} ${p.description} ${p.brand || ""}`.toLowerCase();
      return blob.includes(q);
    });
  }

  function renderCategoryChips(container) {
    if (!container) return;
    container.innerHTML = getShopCategories().map((c) => {
      const active = state.category === c.id ? " is-active" : "";
      return `<button type="button" class="sf-chip${active}" data-cat="${esc(c.id)}">${esc(c.label)}</button>`;
    }).join("");
    container.querySelectorAll("[data-cat]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        syncChipActiveStates();
        renderProductGrid();
        updateCatalogSubtitle();
        MobileNav.close();
      })
    );
  }

  function syncChipActiveStates() {
    document.querySelectorAll(".sf-chips .sf-chip, .sf-mobile-chips .sf-chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.cat === state.category);
    });
  }

  function renderCategoryCards() {
    const el = document.getElementById("sfCategoryCards");
    if (!el) return;
    const cats = getShopCategories().filter((c) => c.id !== "all");
    el.innerHTML = cats
      .map(
        (c) => `
      <article class="sf-cat-card sf-glass" data-cat="${esc(c.id)}">
        <div class="sf-cat-card-media" style="background-image:url('${esc(c.image)}')"></div>
        <div class="sf-cat-card-body">
          <strong>${esc(c.label)}</strong>
          <span>Explore collection</span>
        </div>
      </article>`
      )
      .join("");
    el.querySelectorAll("[data-cat]").forEach((card) =>
      card.addEventListener("click", () => {
        state.category = card.dataset.cat;
        syncChipActiveStates();
        renderProductGrid();
        updateCatalogSubtitle();
        document.getElementById("sf-catalog")?.scrollIntoView({ behavior: "smooth" });
      })
    );
  }

  function updateCatalogSubtitle() {
    const sub = document.getElementById("sfCatalogSubtitle");
    if (!sub) return;
    const cat = getShopCategories().find((c) => c.id === state.category);
    sub.textContent =
      state.category === "all"
        ? "Full catalog · quick view any piece."
        : `${cat ? cat.label : ""} · curated picks in this world.`;
  }

  function openProductModal(id) {
    const p = findProduct(id);
    if (!p) return;
    const sale = p.salePrice != null;
    const wishActive = Wishlist.has(p.id);
    Modal.open(`
      <div class="sf-modal-layout">
        <div class="sf-modal-hero" style="background-image:url('${esc(p.image)}')"></div>
        <div class="sf-modal-copy">
          <h2 id="sfModalTitle">${esc(p.title)}</h2>
          <div class="sf-price-row">
            <strong>${esc(fmtMoney(unitPrice(p)))}</strong>
            ${sale ? `<s>${esc(fmtMoney(p.price))}</s>` : ""}
          </div>
          <p>${esc(p.description)}</p>
          <div class="sf-modal-actions">
            <button type="button" class="sf-btn sf-btn-primary" id="sfModalAdd">Add to bag</button>
            <button type="button" class="sf-btn sf-btn-ghost" id="sfModalWish">${wishActive ? "Remove from wishlist" : "Wishlist"}</button>
          </div>
        </div>
      </div>`);
    document.getElementById("sfModalAdd")?.addEventListener("click", () => Cart.add(p.id));
    document.getElementById("sfModalWish")?.addEventListener("click", () => {
      Wishlist.toggle(p.id);
      Modal.close();
      openProductModal(p.id);
    });
  }

  function renderProductGrid() {
    const grid = document.getElementById("sfProductGrid");
    if (!grid) return;
    const items = filteredProducts();
    if (!items.length) {
      grid.innerHTML = `<div class="sf-empty">No products match filters.</div>`;
      return;
    }
    grid.innerHTML = items
      .map((p) => {
        const sale = p.salePrice != null;
        const wOn = Wishlist.has(p.id);
        return `
        <article class="sf-card">
          <div class="sf-card-media" style="background-image:url('${esc(p.image)}')"></div>
          <div class="sf-card-body">
            <h3>${esc(p.title)}</h3>
            <p class="sf-card-meta">${esc(p.blurb)}</p>
            <div class="sf-price-row">
              <strong>${esc(fmtMoney(unitPrice(p)))}</strong>
              ${sale ? `<s>${esc(fmtMoney(p.price))}</s>` : ""}
            </div>
            <div class="sf-card-actions">
              <button type="button" class="sf-btn sf-btn-primary" data-view="${esc(p.id)}">Quick view</button>
              <button type="button" class="sf-btn sf-btn-ghost" data-add="${esc(p.id)}">Add</button>
              <button type="button" class="sf-btn sf-btn-ghost ${wOn ? "is-active" : ""}" style="flex:0;padding:12px 14px" data-wish="${esc(
          p.id
        )}" aria-label="Wishlist">${wOn ? "♥" : "♡"}</button>
            </div>
          </div>
        </article>`;
      })
      .join("");
    grid.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => openProductModal(b.dataset.view)));
    grid.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => Cart.add(b.dataset.add)));
    grid.querySelectorAll("[data-wish]").forEach((b) => b.addEventListener("click", () => Wishlist.toggle(b.dataset.wish)));
  }

  /** ------- Mobile nav ------- */
  const MobileNav = {
    init() {
      const sheet = document.getElementById("sfMobileNav");
      document.getElementById("sfMenuOpen")?.addEventListener("click", () => this.open());
      document.getElementById("sfMenuClose")?.addEventListener("click", () => this.close());
      document.getElementById("sfMobileScrim")?.addEventListener("click", () => this.close());
    },
    open() {
      document.getElementById("sfMobileNav")?.classList.add("is-open");
      renderCategoryChips(document.getElementById("sfMobileChips"));
    },
    close() {
      document.getElementById("sfMobileNav")?.classList.remove("is-open");
    },
  };

  /** ------- Boot ------- */
  function initScrollAnchors() {
    document.querySelectorAll("[data-scroll]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const sel = btn.getAttribute("data-scroll");
        document.querySelector(sel)?.scrollIntoView({ behavior: "smooth" });
      })
    );
    document.getElementById("sfLogoHome")?.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function init() {
    Snackbar.init();
    Modal.init();

    renderCategoryChips(document.getElementById("sfCategoryChips"));
    renderCategoryCards();
    renderProductGrid();
    updateCatalogSubtitle();
    Cart.syncBadge();
    Wishlist.sync();
    initScrollAnchors();
    MobileNav.init();

    document.getElementById("sfSearch")?.addEventListener(
      "input",
      debounce((e) => {
        state.search = e.target.value;
        renderProductGrid();
      }, 180)
    );

    document.getElementById("sfCartOpen")?.addEventListener("click", () => Cart.openDrawer());
    document.getElementById("sfCartClose")?.addEventListener("click", () => Cart.closeDrawer());
    document.getElementById("sfCartScrim")?.addEventListener("click", () => Cart.closeDrawer());

    document.getElementById("sfWishlistBtn")?.addEventListener("click", () => Wishlist.openPanel());

    window.addEventListener("storage", (e) => {
      if (e.key !== ADMIN_DB_KEY) return;
      renderCategoryChips(document.getElementById("sfCategoryChips"));
      renderCategoryChips(document.getElementById("sfMobileChips"));
      renderCategoryCards();
      syncChipActiveStates();
      renderProductGrid();
      updateCatalogSubtitle();
    });

    document.getElementById("sfCheckout")?.addEventListener("click", () => {
      if (!state.cart.length) {
        Snackbar.show("Bag is empty");
        return;
      }
      const nameEl = document.getElementById("sfCoName");
      const emailEl = document.getElementById("sfCoEmail");
      const name = nameEl?.value?.trim() || "";
      const email = emailEl?.value?.trim() || "";
      if (!name) {
        Snackbar.show("Add your name to place the order");
        nameEl?.focus();
        return;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        Snackbar.show("Add a valid email");
        emailEl?.focus();
        return;
      }
      submitOrderToAdmin(name, email);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
