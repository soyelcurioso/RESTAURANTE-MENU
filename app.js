(function () {
  const config = window.RESTAURANT_CONFIG || {};
  const currency = config.currency || "$";

  let activeCategory = "Todos";
  let searchQuery = "";
  let cart = [];

  const els = {
    storeBadge: document.getElementById("store-badge"),
    storeName: document.getElementById("store-name"),
    storeSubtitle: document.getElementById("store-subtitle"),
    storeHours: document.getElementById("store-hours"),
    heroCartCount: document.getElementById("hero-cart-count"),
    openCartHero: document.getElementById("open-cart-hero"),
    searchInput: document.getElementById("search-input"),
    categoryTabs: document.getElementById("category-tabs"),
    menuGrid: document.getElementById("menu-grid"),
    cartItems: document.getElementById("cart-items"),
    clearCartBtn: document.getElementById("clear-cart-btn"),
    deliveryType: document.getElementById("delivery-type"),
    addressField: document.getElementById("address-field"),
    customerName: document.getElementById("customer-name"),
    customerAddress: document.getElementById("customer-address"),
    paymentMethod: document.getElementById("payment-method"),
    orderNote: document.getElementById("order-note"),
    orderTotal: document.getElementById("order-total"),
    waPreview: document.getElementById("wa-preview"),
    copyWaBtn: document.getElementById("copy-wa-btn"),
    sendWaBtn: document.getElementById("send-wa-btn"),
    footerInfo: document.getElementById("footer-info"),
    footerPhone: document.getElementById("footer-phone")
  };

  function formatMoney(amount) {
    return `${currency}${Number(amount || 0).toFixed(2)}`;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  function initHeaderAndFooter() {
    document.title = `${config.name || "Menú Digital"} — Pedidos por WhatsApp`;
    els.storeName.textContent = config.name || "Restaurante";
    els.storeSubtitle.textContent = config.subtitle || "";
    els.storeBadge.textContent = config.badge || "Menú";
    els.storeHours.textContent = config.hours || "";
    els.footerInfo.textContent = `${config.name || "Restaurante"} · ${config.hours || ""}`;
    els.footerPhone.textContent = config.whatsappNumber
      ? `WhatsApp: +${config.whatsappNumber}`
      : "Configura tu número en menu-data.js";
  }

  function renderCategories() {
    const categories = config.categories && config.categories.length
      ? config.categories
      : ["Todos", ...new Set((config.items || []).map((i) => i.category))];

    els.categoryTabs.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tab-btn ${activeCategory === cat ? "active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategories();
        renderMenu();
      });
      els.categoryTabs.appendChild(btn);
    });
  }

  function getFilteredItems() {
    const items = config.items || [];
    const q = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCat = activeCategory === "Todos" || item.category === activeCategory;
      const haystack = `${item.name} ${item.description || ""} ${item.category || ""}`.toLowerCase();
      const matchesSearch = !q || haystack.includes(q);
      return matchesCat && matchesSearch;
    });
  }

  function renderMenu() {
    const filtered = getFilteredItems();
    els.menuGrid.innerHTML = "";

    if (!filtered.length) {
      els.menuGrid.innerHTML = `<p class="empty-cart">No se encontraron platillos con ese filtro.</p>`;
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "dish-card";

      const imageHtml = item.image
        ? `<img class="dish-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" />`
        : "";

      const hasOptions = Array.isArray(item.options) && item.options.length > 0;
      const optionsHtml = hasOptions
        ? `
          <label class="field">
            <span>${escapeHtml(item.optionsLabel || "Elige una opción")}</span>
            <select class="dish-option-select">
              ${item.options.map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join("")}
            </select>
          </label>
        `
        : "";

      const noteHtml = item.allowNote
        ? `
          <label class="field">
            <span>Nota del platillo (opcional)</span>
            <input type="text" class="dish-note-input" placeholder="Ej. Sin cebolla, bien cocido..." />
          </label>
        `
        : "";

      card.innerHTML = `
        ${imageHtml}
        <div class="dish-body">
          <div class="dish-top">
            <h3 class="dish-title">${escapeHtml(item.name)}</h3>
            <span class="dish-price">${formatMoney(item.price)}</span>
          </div>
          <p class="dish-desc">${escapeHtml(item.description || "")}</p>
          <div class="dish-options">
            ${optionsHtml}
            ${noteHtml}
            <button type="button" class="btn btn-primary add-btn">Agregar al pedido</button>
          </div>
        </div>
      `;

      const addBtn = card.querySelector(".add-btn");
      addBtn.addEventListener("click", () => {
        const selectEl = card.querySelector(".dish-option-select");
        const noteEl = card.querySelector(".dish-note-input");
        const selectedOption = selectEl ? selectEl.value : "";
        const customNote = noteEl ? noteEl.value.trim() : "";

        addToCart({
          id: item.id,
          name: item.name,
          price: Number(item.price) || 0,
          option: selectedOption,
          note: customNote
        });

        if (noteEl) noteEl.value = "";
      });

      els.menuGrid.appendChild(card);
    });
  }

  function addToCart(entry) {
    const existing = cart.find(
      (c) => c.id === entry.id && c.option === entry.option && c.note === entry.note
    );
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...entry, qty: 1 });
    }
    updateCartUI();
  }

  function changeQty(index, delta) {
    const item = cart[index];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart.splice(index, 1);
    }
    updateCartUI();
  }

  function buildWhatsAppMessage() {
    const lines = [];
    lines.push(`Hola, me gustaría hacer un pedido en *${config.name || "el restaurante"}*:`);
    lines.push("");

    if (!cart.length) {
      lines.push("(Aún no has agregado platillos)");
    } else {
      cart.forEach((item, idx) => {
        const subtotal = item.price * item.qty;
        lines.push(`${idx + 1}. *${item.qty}x ${item.name}* — ${formatMoney(subtotal)}`);
        if (item.option) {
          lines.push(`   • Opción: ${item.option}`);
        }
        if (item.note) {
          lines.push(`   • Nota: ${item.note}`);
        }
      });
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    lines.push("");
    lines.push(`*Total estimado:* ${formatMoney(total)}`);

    const delivery = els.deliveryType.value;
    const name = els.customerName.value.trim();
    const address = els.customerAddress.value.trim();
    const payment = els.paymentMethod.value;
    const note = els.orderNote.value.trim();

    lines.push(`*Entrega:* ${delivery}`);
    if (delivery === "A domicilio" && address) {
      lines.push(`*Dirección:* ${address}`);
    }
    if (name) {
      lines.push(`*Nombre:* ${name}`);
    }
    lines.push(`*Pago:* ${payment}`);
    if (note) {
      lines.push(`*Nota general:* ${note}`);
    }

    return lines.join("
");
  }

  function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    els.heroCartCount.textContent = String(totalCount);
    els.orderTotal.textContent = formatMoney(totalAmount);

    if (!cart.length) {
      els.cartItems.innerHTML = `<p class="empty-cart">Tu pedido está vacío. Agrega platillos desde el menú.</p>`;
    } else {
      els.cartItems.innerHTML = "";
      cart.forEach((item, index) => {
        const div = document.createElement("div");
        div.className = "cart-item";

        const details = [];
        if (item.option) details.push(`Opción: ${item.option}`);
        if (item.note) details.push(`Nota: ${item.note}`);

        div.innerHTML = `
          <div class="cart-item-top">
            <span>${escapeHtml(item.name)}</span>
            <span>${formatMoney(item.price * item.qty)}</span>
          </div>
          ${details.length ? `<div class="cart-item-meta">${escapeHtml(details.join(" · "))}</div>` : ""}
          <div class="cart-item-bottom">
            <span class="cart-item-meta">${formatMoney(item.price)} c/u</span>
            <div class="qty-controls">
              <button type="button" class="qty-btn dec-btn" aria-label="Restar cantidad">−</button>
              <span>${item.qty}</span>
              <button type="button" class="qty-btn inc-btn" aria-label="Sumar cantidad">+</button>
            </div>
          </div>
        `;

        div.querySelector(".dec-btn").addEventListener("click", () => changeQty(index, -1));
        div.querySelector(".inc-btn").addEventListener("click", () => changeQty(index, 1));
        els.cartItems.appendChild(div);
      });
    }

    const message = buildWhatsAppMessage();
    els.waPreview.value = message;

    const cleanPhone = String(config.whatsappNumber || "").replace(/\D/g, "");
    if (cleanPhone && cart.length > 0) {
      els.sendWaBtn.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
      els.sendWaBtn.classList.remove("disabled");
    } else if (cleanPhone) {
      els.sendWaBtn.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    } else {
      els.sendWaBtn.href = "#";
    }
  }

  function bindEvents() {
    els.searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderMenu();
    });

    els.clearCartBtn.addEventListener("click", () => {
      cart = [];
      updateCartUI();
    });

    els.deliveryType.addEventListener("change", () => {
      const isDelivery = els.deliveryType.value === "A domicilio";
      els.addressField.classList.toggle("hidden", !isDelivery);
      updateCartUI();
    });

    [els.customerName, els.customerAddress, els.paymentMethod, els.orderNote].forEach((input) => {
      input.addEventListener("input", updateCartUI);
      input.addEventListener("change", updateCartUI);
    });

    els.copyWaBtn.addEventListener("click", async () => {
      const text = els.waPreview.value;
      try {
        await navigator.clipboard.writeText(text);
        const prev = els.copyWaBtn.textContent;
        els.copyWaBtn.textContent = "¡Copiado!";
        setTimeout(() => {
          els.copyWaBtn.textContent = prev;
        }, 1500);
      } catch (_) {
        els.waPreview.select();
        document.execCommand("copy");
      }
    });

    els.sendWaBtn.addEventListener("click", (e) => {
      const cleanPhone = String(config.whatsappNumber || "").replace(/\D/g, "");
      if (!cleanPhone) {
        e.preventDefault();
        alert("Primero configura tu número de WhatsApp en el archivo menu-data.js.");
        return;
      }
      if (!cart.length) {
        e.preventDefault();
        alert("Agrega al menos un platillo a tu pedido antes de enviarlo por WhatsApp.");
      }
    });

    els.openCartHero.addEventListener("click", () => {
      document.getElementById("order-panel").scrollIntoView({ behavior: "smooth" });
    });
  }

  initHeaderAndFooter();
  renderCategories();
  renderMenu();
  updateCartUI();
  bindEvents();
})();
