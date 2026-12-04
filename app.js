(function () {
  const config = window.RESTAURANT_CONFIG || {};
  const currency = config.currency || "$";
  const LAST_ORDER_KEY = `gohan_michoacano_last_order_${config.name || "default"}`;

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
    repeatLastBtn: document.getElementById("repeat-last-btn"),
    clearCartBtn: document.getElementById("clear-cart-btn"),
    deliveryType: document.getElementById("delivery-type"),
    addressField: document.getElementById("address-field"),
    customerName: document.getElementById("customer-name"),
    customerAddress: document.getElementById("customer-address"),
    paymentMethod: document.getElementById("payment-method"),
    cashChangeField: document.getElementById("cash-change-field"),
    cashAmount: document.getElementById("cash-amount"),
    orderNote: document.getElementById("order-note"),
    orderSubtotal: document.getElementById("order-subtotal"),
    deliveryFeeRow: document.getElementById("delivery-fee-row"),
    deliveryFeeAmount: document.getElementById("delivery-fee-amount"),
    orderTotal: document.getElementById("order-total"),
    changeRow: document.getElementById("change-row"),
    changeAmount: document.getElementById("change-amount"),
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

  function getItemUnitPrice(entry) {
    const base = Number(entry.basePrice ?? entry.price) || 0;
    const extrasSum = (entry.extras || []).reduce((acc, ex) => acc + (Number(ex.price) || 0), 0);
    return base + extrasSum;
  }

  function getSubtotal() {
    return cart.reduce((sum, item) => sum + getItemUnitPrice(item) * item.qty, 0);
  }

  function getDeliveryFee(subtotal) {
    if (cart.length === 0) return 0;
    if (els.deliveryType.value !== "A domicilio") return 0;
    const freeFrom = Number(config.freeDeliveryFrom) || 0;
    const baseFee = Number(config.deliveryFee) || 0;
    if (freeFrom > 0 && subtotal >= freeFrom) return 0;
    return baseFee;
  }

  function getTotal() {
    const subtotal = getSubtotal();
    return subtotal + getDeliveryFee(subtotal);
  }

  function getChange(total) {
    if (els.paymentMethod.value !== "Efectivo") return null;
    const paid = parseFloat(els.cashAmount.value);
    if (isNaN(paid) || paid <= 0) return null;
    return paid - total;
  }

  function loadLastOrderButton() {
    try {
      const raw = localStorage.getItem(LAST_ORDER_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.cart) && parsed.cart.length > 0) {
        els.repeatLastBtn.classList.remove("hidden");
      }
    } catch (_) {}
  }

  function saveLastOrder() {
    try {
      const payload = {
        cart,
        customerName: els.customerName.value.trim(),
        deliveryType: els.deliveryType.value,
        customerAddress: els.customerAddress.value.trim(),
        paymentMethod: els.paymentMethod.value,
        savedAt: Date.now()
      };
      localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(payload));
      els.repeatLastBtn.classList.remove("hidden");
    } catch (_) {}
  }

  function repeatLastOrder() {
    try {
      const raw = localStorage.getItem(LAST_ORDER_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.cart) || !parsed.cart.length) return;
      cart = parsed.cart.map((item) => ({ ...item }));
      if (parsed.customerName && !els.customerName.value) {
        els.customerName.value = parsed.customerName;
      }
      if (parsed.deliveryType) {
        els.deliveryType.value = parsed.deliveryType;
        els.addressField.classList.toggle("hidden", els.deliveryType.value !== "A domicilio");
      }
      if (parsed.customerAddress && !els.customerAddress.value) {
        els.customerAddress.value = parsed.customerAddress;
      }
      if (parsed.paymentMethod) {
        els.paymentMethod.value = parsed.paymentMethod;
        els.cashChangeField.classList.toggle("hidden", els.paymentMethod.value !== "Efectivo");
      }
      updateCartUI();
    } catch (_) {}
  }

  function initHeaderAndFooter() {
    const titleName = config.name || "Gohan Michoacano";
    document.title = `${titleName} — Menú Digital y Pedidos por WhatsApp`;
    els.storeName.textContent = titleName;
    els.storeSubtitle.textContent = config.subtitle || "";
    els.storeBadge.textContent = config.badge || "Menú";
    els.storeHours.textContent = config.hours || "";
    els.footerInfo.textContent = `${titleName} · ${config.hours || ""}`;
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
      const extrasText = (item.extras || []).map((e) => e.name).join(" ");
      const haystack = `${item.name} ${item.description || ""} ${item.category || ""} ${extrasText}`.toLowerCase();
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

      const hasExtras = Array.isArray(item.extras) && item.extras.length > 0;
      const extrasHtml = hasExtras
        ? `
          <div class="extras-group">
            <span class="extras-title">Extras opcionales</span>
            ${item.extras.map((ex, idx) => `
              <label class="extra-item">
                <span class="extra-left">
                  <input type="checkbox" class="dish-extra-checkbox" data-extra-index="${idx}" />
                  <span>${escapeHtml(ex.name)}</span>
                </span>
                <span class="extra-price">+${formatMoney(ex.price)}</span>
              </label>
            `).join("")}
          </div>
        `
        : "";

      const noteHtml = item.allowNote
        ? `
          <label class="field">
            <span>Nota del platillo (opcional)</span>
            <input type="text" class="dish-note-input" placeholder="Ej. Sin cebolla, poco picante..." />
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
            ${extrasHtml}
            ${noteHtml}
            <button type="button" class="btn btn-primary add-btn">Agregar al pedido</button>
          </div>
        </div>
      `;

      const addBtn = card.querySelector(".add-btn");
      addBtn.addEventListener("click", () => {
        const selectEl = card.querySelector(".dish-option-select");
        const noteEl = card.querySelector(".dish-note-input");
        const checkedBoxes = [...card.querySelectorAll(".dish-extra-checkbox:checked")];

        const selectedOption = selectEl ? selectEl.value : "";
        const customNote = noteEl ? noteEl.value.trim() : "";
        const selectedExtras = checkedBoxes
          .map((box) => {
            const idx = Number(box.dataset.extraIndex);
            const ex = (item.extras || [])[idx];
            return ex ? { name: ex.name, price: Number(ex.price) || 0 } : null;
          })
          .filter(Boolean);

        addToCart({
          id: item.id,
          name: item.name,
          basePrice: Number(item.price) || 0,
          option: selectedOption,
          extras: selectedExtras,
          note: customNote
        });

        checkedBoxes.forEach((box) => {
          box.checked = false;
        });
        if (noteEl) noteEl.value = "";
      });

      els.menuGrid.appendChild(card);
    });
  }

  function extrasKey(extras) {
    return (extras || []).map((e) => `${e.name}:${e.price}`).join("|");
  }

  function addToCart(entry) {
    const targetExtrasKey = extrasKey(entry.extras);
    const existing = cart.find(
      (c) =>
        c.id === entry.id &&
        c.option === entry.option &&
        c.note === entry.note &&
        extrasKey(c.extras) === targetExtrasKey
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
    const storeTitle = config.name || "Gohan Michoacano";
    const lines = [];
    lines.push(`Hola, me gustaría hacer un pedido en *${storeTitle}*:`);
    lines.push("");

    if (!cart.length) {
      lines.push("(Aún no has agregado platillos)");
    } else {
      cart.forEach((item, idx) => {
        const unitPrice = getItemUnitPrice(item);
        const subtotal = unitPrice * item.qty;
        lines.push(`${idx + 1}. *${item.qty}x ${item.name}* — ${formatMoney(subtotal)}`);
        if (item.option) {
          lines.push(`   • Opción: ${item.option}`);
        }
        if (item.extras && item.extras.length > 0) {
          const extrasNames = item.extras.map((e) => `${e.name} (+${formatMoney(e.price)})`).join(", ");
          lines.push(`   • Extras: ${extrasNames}`);
        }
        if (item.note) {
          lines.push(`   • Nota: ${item.note}`);
        }
      });
    }

    const subtotal = getSubtotal();
    const deliveryFee = getDeliveryFee(subtotal);
    const total = subtotal + deliveryFee;
    const change = getChange(total);

    lines.push("");
    lines.push(`*Subtotal:* ${formatMoney(subtotal)}`);
    if (els.deliveryType.value === "A domicilio") {
      lines.push(`*Envío:* ${deliveryFee === 0 ? "Gratis" : formatMoney(deliveryFee)}`);
    }
    lines.push(`*Total estimado:* ${formatMoney(total)}`);

    const delivery = els.deliveryType.value;
    const name = els.customerName.value.trim();
    const address = els.customerAddress.value.trim();
    const payment = els.paymentMethod.value;
    const cashPaid = parseFloat(els.cashAmount.value);
    const note = els.orderNote.value.trim();

    lines.push(`*Entrega:* ${delivery}`);
    if (delivery === "A domicilio" && address) {
      lines.push(`*Dirección:* ${address}`);
    }
    if (name) {
      lines.push(`*Nombre:* ${name}`);
    }
    lines.push(`*Pago:* ${payment}`);
    if (payment === "Efectivo" && !isNaN(cashPaid) && cashPaid > 0) {
      lines.push(`*Paga con:* ${formatMoney(cashPaid)}`);
      if (change !== null && change >= 0) {
        lines.push(`*Cambio:* ${formatMoney(change)}`);
      }
    }
    if (note) {
      lines.push(`*Nota general:* ${note}`);
    }

    return lines.join("
");
  }

  function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = getSubtotal();
    const deliveryFee = getDeliveryFee(subtotal);
    const totalAmount = subtotal + deliveryFee;
    const change = getChange(totalAmount);

    els.heroCartCount.textContent = String(totalCount);
    els.orderSubtotal.textContent = formatMoney(subtotal);

    const isDelivery = els.deliveryType.value === "A domicilio";
    els.deliveryFeeRow.classList.toggle("hidden", !isDelivery || cart.length === 0);
    els.deliveryFeeAmount.textContent = deliveryFee === 0 ? "Gratis" : formatMoney(deliveryFee);

    els.orderTotal.textContent = formatMoney(totalAmount);

    const showChange = els.paymentMethod.value === "Efectivo" && change !== null && cart.length > 0;
    els.changeRow.classList.toggle("hidden", !showChange);
    if (showChange) {
      els.changeAmount.textContent = change >= 0 ? formatMoney(change) : "Monto menor al total";
    }

    if (!cart.length) {
      els.cartItems.innerHTML = `<p class="empty-cart">Tu pedido está vacío. Agrega gohans o platillos desde el menú.</p>`;
    } else {
      els.cartItems.innerHTML = "";
      cart.forEach((item, index) => {
        const div = document.createElement("div");
        div.className = "cart-item";

        const unitPrice = getItemUnitPrice(item);
        const details = [];
        if (item.option) details.push(`Opción: ${item.option}`);
        if (item.extras && item.extras.length > 0) {
          details.push(`Extras: ${item.extras.map((e) => e.name).join(", ")}`);
        }
        if (item.note) details.push(`Nota: ${item.note}`);

        div.innerHTML = `
          <div class="cart-item-top">
            <span>${escapeHtml(item.name)}</span>
            <span>${formatMoney(unitPrice * item.qty)}</span>
          </div>
          ${details.length ? `<div class="cart-item-meta">${escapeHtml(details.join(" · "))}</div>` : ""}
          <div class="cart-item-bottom">
            <span class="cart-item-meta">${formatMoney(unitPrice)} c/u</span>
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
    if (cleanPhone) {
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

    els.repeatLastBtn.addEventListener("click", repeatLastOrder);

    els.clearCartBtn.addEventListener("click", () => {
      cart = [];
      updateCartUI();
    });

    els.deliveryType.addEventListener("change", () => {
      const isDelivery = els.deliveryType.value === "A domicilio";
      els.addressField.classList.toggle("hidden", !isDelivery);
      updateCartUI();
    });

    els.paymentMethod.addEventListener("change", () => {
      const isCash = els.paymentMethod.value === "Efectivo";
      els.cashChangeField.classList.toggle("hidden", !isCash);
      updateCartUI();
    });

    [els.customerName, els.customerAddress, els.cashAmount, els.orderNote].forEach((input) => {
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
        return;
      }
      saveLastOrder();
    });

    els.openCartHero.addEventListener("click", () => {
      document.getElementById("order-panel").scrollIntoView({ behavior: "smooth" });
    });
  }

  initHeaderAndFooter();
  loadLastOrderButton();
  renderCategories();
  renderMenu();
  updateCartUI();
  bindEvents();
})();
