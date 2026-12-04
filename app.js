(function () {
  const cfg = window.RESTAURANT_CONFIG || {};
  const currency = cfg.currency || "$";
  const loyaltyGoal = (cfg.loyalty && cfg.loyalty.goal) || 8;
  const LOYALTY_KEY = "gohan_michoacano_stamps_v1";

  let activeCategory = "Todos";
  let searchQuery = "";
  let cart = [];
  let deliveryMode = "A domicilio";
  let timingMode = "Lo antes posible";
  let currentPromoIndex = 0;

  // Estado del modal personalizador
  let currentCustomProduct = null;
  let currentSelections = {};
  let currentItemNote = "";
  let currentItemQty = 1;

  const $ = (id) => document.getElementById(id);

  function money(val) {
    return `${currency}${Number(val || 0).toFixed(2)}`;
  }

  function esc(str) {
    const d = document.createElement("div");
    d.textContent = str == null ? "" : String(str);
    return d.innerHTML;
  }

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add("hidden"), 2400);
  }

  function getStamps() {
    return Math.max(0, parseInt(localStorage.getItem(LOYALTY_KEY) || "0", 10) || 0);
  }

  function setStamps(val) {
    localStorage.setItem(LOYALTY_KEY, String(Math.max(0, val)));
    renderLoyalty();
  }

  function renderLoyalty() {
    const stamps = getStamps();
    const currentCycle = stamps % loyaltyGoal;
    const completedRewards = Math.floor(stamps / loyaltyGoal);

    $("loyalty-count-mini").textContent = String(currentCycle);
    $("loyalty-goal-mini").textContent = String(loyaltyGoal);
    $("loyalty-progress-text").textContent = `${currentCycle} de ${loyaltyGoal} sellos` +
      (completedRewards > 0 ? ` (${completedRewards} premio(s) ganado(s))` : "");

    const wrap = $("loyalty-stamps");
    wrap.innerHTML = "";
    for (let i = 1; i <= loyaltyGoal; i++) {
      const s = document.createElement("span");
      s.className = `stamp-circle ${i <= currentCycle ? "filled" : ""}`;
      s.textContent = i <= currentCycle ? "★" : String(i);
      wrap.appendChild(s);
    }
  }

  function initStoreHeader() {
    const name = cfg.name || "Gohan Michoacano";
    document.title = `${name} — Menú Digital y Pedidos por WhatsApp`;
    $("topbar-name").textContent = name;
    $("store-name").textContent = name;
    $("cart-store-eyebrow").textContent = name;
    $("store-logo").textContent = cfg.logoText || "GM";
    $("store-status").textContent = cfg.statusText || "Abierto";
    $("store-tagline").textContent = cfg.tagline || "";
    $("store-rating").textContent = `★ ${cfg.rating || "4.9"}`;
    $("store-delivery-badge").textContent = cfg.deliveryBadge || "Envío y para recoger";
    $("store-count-badge").textContent = `${(cfg.items || []).length} platillos`;
    $("footer-info").textContent = `${name} · Menú digital con pedidos directos por WhatsApp`;
    $("footer-phone").textContent = cfg.whatsappNumber ? `WhatsApp: +${cfg.whatsappNumber}` : "";

    const payWrap = $("payment-badges");
    payWrap.innerHTML = "";
    (cfg.paymentMethods || []).forEach((m) => {
      const span = document.createElement("span");
      span.className = "pay-chip";
      span.textContent = m;
      payWrap.appendChild(span);
    });

    const paySelect = $("payment-method");
    paySelect.innerHTML = "";
    (cfg.paymentMethods || ["Efectivo"]).forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m;
      opt.textContent = m;
      paySelect.appendChild(opt);
    });
  }

  function renderPromotions() {
    const promos = cfg.promotions || [];
    const section = $("promos-section");
    if (!promos.length) {
      section.classList.add("hidden");
      return;
    }

    $("promos-count-pill").textContent = `${promos.length} DISPONIBLES`;
    const track = $("promos-track");
    const dots = $("promos-dots");
    track.innerHTML = "";
    dots.innerHTML = "";

    promos.forEach((promo, idx) => {
      const card = document.createElement("article");
      card.className = "promo-card";

      const bgStyle = promo.image ? `style="background-image:url('${esc(promo.image)}')"` : "";
      const btnHtml = promo.localOnly
        ? `<button type="button" class="promo-btn local-only" disabled>🏪 Solo en el establecimiento</button>`
        : `<button type="button" class="promo-btn dark">Personalizar</button>`;

      card.innerHTML = `
        <div class="promo-media" ${bgStyle}>
          <span class="promo-price-tag">${esc(promo.badge || money(promo.price))}</span>
          <span class="promo-media-label">PROMO</span>
        </div>
        <div class="promo-content">
          <div>
            <div class="promo-mode">${esc(promo.modeLabel || "")}</div>
            <h3 class="promo-title">${esc(promo.title)}</h3>
            <p class="promo-desc">${esc(promo.description || "")}</p>
          </div>
          ${btnHtml}
        </div>
      `;

      if (!promo.localOnly) {
        card.querySelector(".promo-btn").addEventListener("click", () => {
          openCustomizer({
            id: promo.id,
            name: promo.title,
            basePrice: Number(promo.price) || 0,
            steps: promo.steps || [],
            allowNote: true
          });
        });
      }

      track.appendChild(card);

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `promo-dot ${idx === 0 ? "active" : ""}`;
      dot.setAttribute("aria-label", `Ir a promoción ${idx + 1}`);
      dot.addEventListener("click", () => scrollToPromo(idx));
      dots.appendChild(dot);
    });
  }

  function scrollToPromo(index) {
    const promos = cfg.promotions || [];
    if (!promos.length) return;
    currentPromoIndex = (index + promos.length) % promos.length;
    const track = $("promos-track");
    const card = track.children[currentPromoIndex];
    if (card) {
      track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: "smooth" });
    }
    Array.from($("promos-dots").children).forEach((d, i) => {
      d.classList.toggle("active", i === currentPromoIndex);
    });
  }

  function renderCategoryTabs() {
    const cats = ["Todos", ...(cfg.categories || [])];
    const nav = $("category-tabs");
    nav.innerHTML = "";
    cats.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-tab ${activeCategory === cat ? "active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategoryTabs();
        renderMenuSections();
      });
      nav.appendChild(btn);
    });
  }

  function renderMenuSections() {
    const container = $("menu-sections-container");
    container.innerHTML = "";
    const q = searchQuery.trim().toLowerCase();
    const allItems = cfg.items || [];

    const filtered = allItems.filter((item) => {
      const matchCat = activeCategory === "Todos" || item.category === activeCategory;
      const hay = `${item.name} ${item.description || ""} ${item.category || ""}`.toLowerCase();
      return matchCat && (!q || hay.includes(q));
    });

    if (!filtered.length) {
      container.innerHTML = `<p>No se encontraron platillos con esa búsqueda.</p>`;
      return;
    }

    const catsToShow = activeCategory === "Todos"
      ? [...new Set(filtered.map((i) => i.category))]
      : [activeCategory];

    catsToShow.forEach((catName) => {
      const catItems = filtered.filter((i) => i.category === catName);
      if (!catItems.length) return;

      const sec = document.createElement("section");
      sec.className = "menu-category-block";
      sec.innerHTML = `<h3 class="menu-category-title">${esc(catName)}</h3><div class="items-grid"></div>`;
      const grid = sec.querySelector(".items-grid");

      catItems.forEach((item) => {
        const card = document.createElement("article");
        card.className = "item-card";

        const thumbHtml = item.image
          ? `<img class="item-thumb" src="${esc(item.image)}" alt="${esc(item.name)}" loading="lazy" />`
          : `<div class="item-thumb">${esc((item.category || "GM").slice(0, 6).toUpperCase())}</div>`;

        card.innerHTML = `
          <div class="item-card-info">
            <h4 class="item-card-title">${esc(item.name)}</h4>
            <p class="item-card-desc">${esc(item.description || "")}</p>
            <div class="item-card-bottom">
              <span class="item-price">${esc(item.pricePrefix || "")}${money(item.price)} MXN</span>
              <button type="button" class="plus-btn" aria-label="Agregar ${esc(item.name)}">+</button>
            </div>
          </div>
          ${thumbHtml}
        `;

        card.querySelector(".plus-btn").addEventListener("click", () => {
          const hasSteps = Array.isArray(item.steps) && item.steps.length > 0;
          if (hasSteps || item.allowNote) {
            openCustomizer({
              id: item.id,
              name: item.name,
              basePrice: Number(item.price) || 0,
              steps: item.steps || [],
              allowNote: Boolean(item.allowNote)
            });
          } else {
            addCartEntry({
              id: item.id,
              name: item.name,
              unitPrice: Number(item.price) || 0,
              details: [],
              note: "",
              qty: 1
            });
            showToast(`✓ ¡${item.name} agregado al pedido!`);
          }
        });

        grid.appendChild(card);
      });

      container.appendChild(sec);
    });
  }

  function openCustomizer(product) {
    currentCustomProduct = product;
    currentSelections = {};
    currentItemNote = "";
    currentItemQty = 1;

    $("cust-title").textContent = product.name;
    $("cust-qty-val").textContent = "1";
    renderCustomizerBody();
    $("customizer-modal").classList.remove("hidden");
  }

  function getCustomizerUnitPrice() {
    if (!currentCustomProduct) return 0;
    let extra = 0;
    (currentCustomProduct.steps || []).forEach((step) => {
      const sel = currentSelections[step.id];
      if (sel && sel.extraPrice) {
        extra += Number(sel.extraPrice) || 0;
      }
    });
    return currentCustomProduct.basePrice + extra;
  }

  function renderCustomizerBody() {
    const p = currentCustomProduct;
    if (!p) return;

    const steps = p.steps || [];
    const requiredSteps = steps.filter((s) => s.required);
    const completedRequired = requiredSteps.filter((s) => Boolean(currentSelections[s.id]));

    const progressWrap = $("cust-progress-wrap");
    if (requiredSteps.length > 0) {
      progressWrap.classList.remove("hidden");
      const pct = Math.round((completedRequired.length / requiredSteps.length) * 100);
      $("cust-progress-fill").style.width = `${pct}%`;
      $("cust-progress-text").textContent = `${completedRequired.length} de ${requiredSteps.length} categorías seleccionadas`;
    } else {
      progressWrap.classList.add("hidden");
    }

    const container = $("cust-steps-container");
    container.innerHTML = "";

    steps.forEach((step) => {
      const sec = document.createElement("div");
      sec.className = "step-section";
      const chosen = currentSelections[step.id];

      sec.innerHTML = `
        <div class="step-header">
          <strong>${esc(step.title)}</strong>
          <span class="step-pill ${chosen ? "done" : ""}">${chosen ? esc(chosen.label) : "Obligatorio"}</span>
        </div>
        <div class="choices-grid"></div>
      `;

      const grid = sec.querySelector(".choices-grid");
      (step.options || []).forEach((opt) => {
        const isSelected = chosen && chosen.label === opt.label;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `choice-card ${isSelected ? "selected" : ""}`;
        const extraLabel = opt.extraPrice > 0 ? `+${money(opt.extraPrice)}` : (opt.tag || "Incluido");
        btn.innerHTML = `
          <span class="choice-card-title">${esc(opt.label)}</span>
          <span class="choice-card-sub">${esc(extraLabel)}</span>
        `;
        btn.addEventListener("click", () => {
          currentSelections[step.id] = opt;
          renderCustomizerBody();
        });
        grid.appendChild(btn);
      });

      container.appendChild(sec);
    });

    if (p.allowNote) {
      const noteDiv = document.createElement("div");
      noteDiv.className = "form-group";
      noteDiv.innerHTML = `
        <label class="group-label">NOTA DEL PLATILLO (OPCIONAL)</label>
        <input type="text" id="cust-note-input" class="input-control" placeholder="Ej. Sin alga, sin aguacate, extra salsa..." value="${esc(currentItemNote)}" />
      `;
      noteDiv.querySelector("input").addEventListener("input", (e) => {
        currentItemNote = e.target.value;
      });
      container.appendChild(noteDiv);
    }

    const unitPrice = getCustomizerUnitPrice();
    $("cust-price").textContent = `${money(unitPrice)} MXN`;

    const missingCount = requiredSteps.length - completedRequired.length;
    const confirmBtn = $("cust-confirm-btn");
    if (missingCount > 0) {
      confirmBtn.disabled = true;
      confirmBtn.textContent = missingCount === 1 ? "Falta 1 opción" : `Faltan ${missingCount} opciones`;
    } else {
      confirmBtn.disabled = false;
      confirmBtn.textContent = `Agregar por ${money(unitPrice * currentItemQty)}`;
    }
  }

  function addCartEntry(entry) {
    const signature = JSON.stringify({ id: entry.id, details: entry.details, note: entry.note });
    const existing = cart.find((c) => c.signature === signature);
    if (existing) {
      existing.qty += entry.qty;
    } else {
      cart.push({ ...entry, signature });
    }
    updateCartUI();
  }

  function getTotals() {
    const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
    const shipping = deliveryMode === "A domicilio" ? (Number(cfg.shippingCost) || 0) : 0;
    return {
      count: cart.reduce((acc, item) => acc + item.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping
    };
  }

  function buildWhatsAppMessage(orderMeta) {
    const lines = [];
    lines.push(`Hola *${cfg.name || "Gohan Michoacano"}*, quiero hacer el siguiente pedido:`);
    if (orderMeta && orderMeta.orderCode) {
      lines.push(`*Pedido:* #${orderMeta.orderCode} | *Clave:* ${orderMeta.keyword}`);
    }
    lines.push("");

    cart.forEach((item, idx) => {
      lines.push(`${idx + 1}. *${item.qty}x ${item.name}* — ${money(item.unitPrice * item.qty)}`);
      if (item.details && item.details.length) {
        lines.push(`   • ${item.details.join(" | ")}`);
      }
      if (item.note) {
        lines.push(`   • Nota: ${item.note}`);
      }
    });

    const totals = getTotals();
    lines.push("");
    lines.push(`*Entrega:* ${deliveryMode}`);
    lines.push(`*Horario:* ${timingMode === "Programar hora" && $("scheduled-time").value ? `Programado (${$("scheduled-time").value})` : "Lo antes posible"}`);

    const name = $("customer-name").value.trim();
    const phone = $("customer-phone").value.trim();
    const address = $("customer-address").value.trim();
    const payment = $("payment-method").value;
    const notes = $("order-notes").value.trim();

    if (name) lines.push(`*Cliente:* ${name}`);
    if (phone) lines.push(`*Teléfono:* ${phone}`);
    if (deliveryMode === "A domicilio" && address) {
      lines.push(`*Dirección:* ${address}`);
    }
    lines.push(`*Pago:* ${payment}`);
    if (notes) lines.push(`*Notas:* ${notes}`);
    lines.push(`*Total:* ${money(totals.total)} MXN`);

    return lines.join("\n");
  }

  function updateCartUI() {
    const totals = getTotals();
    $("topbar-cart-count").textContent = String(totals.count);

    const floatBar = $("floating-cart-bar");
    if (totals.count > 0) {
      floatBar.classList.remove("hidden");
      $("floating-cart-items").textContent = `${totals.count} producto(s)`;
      $("floating-cart-total").textContent = `${money(totals.total)} MXN`;
    } else {
      floatBar.classList.add("hidden");
    }

    const list = $("cart-items-list");
    list.innerHTML = "";

    if (!cart.length) {
      list.innerHTML = `<p>Tu carrito está vacío. Selecciona platillos del menú para comenzar.</p>`;
    } else {
      cart.forEach((item, idx) => {
        const row = document.createElement("div");
        row.className = "cart-row";
        const meta = [...(item.details || []), item.note ? `Nota: ${item.note}` : ""].filter(Boolean).join(" · ");
        row.innerHTML = `
          <div class="cart-row-info">
            <strong>${esc(item.name)}</strong>
            ${meta ? `<div class="cart-row-meta">${esc(meta)}</div>` : ""}
            <div class="cart-row-meta">${money(item.unitPrice)} c/u</div>
          </div>
          <div class="qty-stepper">
            <button type="button" class="qty-btn dec">−</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn inc">+</button>
          </div>
        `;
        row.querySelector(".dec").addEventListener("click", () => {
          item.qty -= 1;
          if (item.qty <= 0) cart.splice(idx, 1);
          updateCartUI();
        });
        row.querySelector(".inc").addEventListener("click", () => {
          item.qty += 1;
          updateCartUI();
        });
        list.appendChild(row);
      });
    }

    $("summary-subtotal").textContent = money(totals.subtotal);
    $("summary-shipping").textContent = deliveryMode === "Recoger aquí"
      ? "Gratis (Recoger)"
      : (totals.shipping === 0 ? "Gratis" : money(totals.shipping));
    $("summary-total").textContent = `${money(totals.total)} MXN`;
    $("submit-order-btn").textContent = `Confirmar y enviar • ${money(totals.total)} MXN`;
    $("wa-preview").value = buildWhatsAppMessage();
  }

  function bindEvents() {
    $("promo-prev").addEventListener("click", () => scrollToPromo(currentPromoIndex - 1));
    $("promo-next").addEventListener("click", () => scrollToPromo(currentPromoIndex + 1));

    $("search-input").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderMenuSections();
    });

    $("open-cart-btn").addEventListener("click", () => $("cart-modal").classList.remove("hidden"));
    $("floating-open-cart").addEventListener("click", () => $("cart-modal").classList.remove("hidden"));
    $("close-cart").addEventListener("click", () => $("cart-modal").classList.add("hidden"));

    $("clear-cart-btn").addEventListener("click", () => {
      cart = [];
      updateCartUI();
    });

    $("close-customizer").addEventListener("click", () => $("customizer-modal").classList.add("hidden"));
    $("cust-qty-dec").addEventListener("click", () => {
      if (currentItemQty > 1) {
        currentItemQty -= 1;
        $("cust-qty-val").textContent = String(currentItemQty);
        renderCustomizerBody();
      }
    });
    $("cust-qty-inc").addEventListener("click", () => {
      currentItemQty += 1;
      $("cust-qty-val").textContent = String(currentItemQty);
      renderCustomizerBody();
    });

    $("cust-confirm-btn").addEventListener("click", () => {
      if (!currentCustomProduct) return;
      const details = (currentCustomProduct.steps || [])
        .map((s) => currentSelections[s.id] && currentSelections[s.id].label)
        .filter(Boolean);

      addCartEntry({
        id: currentCustomProduct.id,
        name: currentCustomProduct.name,
        unitPrice: getCustomizerUnitPrice(),
        details,
        note: currentItemNote.trim(),
        qty: currentItemQty
      });

      $("customizer-modal").classList.add("hidden");
      showToast("✓ ¡Agregado con éxito!");
    });

    document.querySelectorAll("[data-delivery]").forEach((btn) => {
      btn.addEventListener("click", () => {
        deliveryMode = btn.getAttribute("data-delivery");
        document.querySelectorAll("[data-delivery]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        $("address-group").classList.toggle("hidden", deliveryMode !== "A domicilio");
        updateCartUI();
      });
    });

    document.querySelectorAll("[data-timing]").forEach((btn) => {
      btn.addEventListener("click", () => {
        timingMode = btn.getAttribute("data-timing");
        document.querySelectorAll("[data-timing]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        $("schedule-time-wrap").classList.toggle("hidden", timingMode !== "Programar hora");
        updateCartUI();
      });
    });

    ["customer-name", "customer-phone", "customer-address", "payment-method", "order-notes", "scheduled-time"].forEach((id) => {
      $(id).addEventListener("input", updateCartUI);
      $(id).addEventListener("change", updateCartUI);
    });

    $("copy-msg-btn").addEventListener("click", async () => {
      const txt = $("wa-preview").value;
      try {
        await navigator.clipboard.writeText(txt);
        showToast("✓ Resumen copiado");
      } catch (_) {
        $("wa-preview").select();
        document.execCommand("copy");
        showToast("✓ Resumen copiado");
      }
    });

    $("submit-order-btn").addEventListener("click", () => {
      if (!cart.length) {
        showToast("Agrega al menos un platillo primero.");
        return;
      }
      const name = $("customer-name").value.trim();
      const phone = $("customer-phone").value.replace(/\D/g, "");
      const address = $("customer-address").value.trim();

      if (!name) {
        showToast("✕ Escribe tu nombre.");
        $("customer-name").focus();
        return;
      }
      if (phone.length !== 10) {
        showToast("✕ Escribe tu número de WhatsApp a 10 dígitos.");
        $("customer-phone").focus();
        return;
      }
      if (deliveryMode === "A domicilio" && !address) {
        showToast("✕ Escribe tu dirección de entrega.");
        $("customer-address").focus();
        return;
      }

      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const orderCode = `GM${randomNum}`;
      const keyword = `GOHAN${randomNum}`;
      const finalMsg = buildWhatsAppMessage({ orderCode, keyword });

      const newStamps = getStamps() + 1;
      setStamps(newStamps);

      $("track-order-id").textContent = `PEDIDO #${orderCode}`;
      $("track-keyword").textContent = keyword;
      $("track-summary-text").value = finalMsg;
      const cyclePos = newStamps % loyaltyGoal === 0 ? loyaltyGoal : newStamps % loyaltyGoal;
      $("track-loyalty-status").textContent = `Llevas ${cyclePos} de ${loyaltyGoal} sellos para ganar ${(cfg.loyalty && cfg.loyalty.rewardText) || "tu recompensa"}.`;

      const cleanRestaurantWa = String(cfg.whatsappNumber || "").replace(/\D/g, "");
      const waUrl = cleanRestaurantWa
        ? `https://wa.me/${cleanRestaurantWa}?text=${encodeURIComponent(finalMsg)}`
        : "#";
      $("track-wa-link").href = waUrl;

      $("cart-modal").classList.add("hidden");
      $("tracking-modal").classList.remove("hidden");

      if (cleanRestaurantWa) {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
    });

    $("close-tracking").addEventListener("click", () => $("tracking-modal").classList.add("hidden"));
    $("track-done-btn").addEventListener("click", () => {
      cart = [];
      updateCartUI();
      $("tracking-modal").classList.add("hidden");
    });

    $("open-loyalty-btn").addEventListener("click", () => {
      document.querySelector(".loyalty-banner").scrollIntoView({ behavior: "smooth" });
    });

    $("reset-loyalty-btn").addEventListener("click", () => {
      setStamps(0);
      showToast("Tarjeta de sellos reiniciada");
    });
  }

  initStoreHeader();
  renderPromotions();
  renderCategoryTabs();
  renderMenuSections();
  renderLoyalty();
  updateCartUI();
  bindEvents();
})();
