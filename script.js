// 1. CONFIGURA TU NÚMERO DE WHATSAPP AQUÍ (código de país + número, sin espacios ni +)
const TELEFONO_WHATSAPP = "5214420000000";

let cart = {};

function addToCart(name, price) {
  if (!cart[name]) cart[name] = { price, qty: 0 };
  cart[name].qty++;
  updateUI();
}

function changeQty(name, delta) {
  if (!cart[name]) return;
  cart[name].qty += delta;
  if (cart[name].qty <= 0) delete cart[name];
  updateUI();
}

function updateUI() {
  let totalCount = 0;
  let totalPrice = 0;
  const container = document.getElementById("cart-items");
  container.innerHTML = "";

  for (const [name, item] of Object.entries(cart)) {
    totalCount += item.qty;
    totalPrice += item.price * item.qty;
    container.innerHTML += `
      <div class="cart-item">
        <div>
          <strong>${name}</strong><br>
          <small style="color:#6b7280;">$${item.price} c/u</small>
        </div>
        <div class="qty-controls">
          <button onclick="changeQty('${name}', -1)">-</button>
          <span>${item.qty}</span>
          <button onclick="changeQty('${name}', 1)">+</button>
        </div>
      </div>
    `;
  }

  if (totalCount === 0) {
    container.innerHTML = `<p style="color:#6b7280;text-align:center;padding:20px 0;">Tu bolsa está vacía.</p>`;
  }

  document.getElementById("cart-count").innerText = totalCount;
  document.getElementById("cart-total").innerText = `$${totalPrice} MXN`;
}

function toggleCart() {
  document.getElementById("cart-modal").classList.toggle("active");
}

function sendWhatsApp() {
  const entries = Object.entries(cart);
  if (entries.length === 0) return alert("Agrega al menos un platillo primero.");

  let text = "Hola, me gustaría hacer el siguiente pedido:\n\n";
  let total = 0;

  entries.forEach(([name, item]) => {
    const sub = item.price * item.qty;
    total += sub;
    text += `• ${item.qty}x ${name} ($${sub})\n`;
  });

  const address = document.getElementById("order-address").value.trim();
  text += `\n*Total: $${total} MXN*`;
  if (address) text += `\n*Datos/Dirección:* ${address}`;

  const url = `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank");
}

updateUI();
