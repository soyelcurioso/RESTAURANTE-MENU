# Gohan Michoacano — Menú Digital para GitHub Pages

Proyecto estático en **HTML, CSS y JavaScript** configurado para **Gohan Michoacano**, con envío de pedidos formateados por **WhatsApp**.

## Funciones incluidas
- Portada, buscador instantáneo y filtros por categoría.
- Selección de opción principal, **extras con costo adicional** (`extras`) y notas por platillo.
- Cálculo automático de **subtotal**, **costo de envío a domicilio** (con opción de envío gratis a partir de cierto monto) y **cambio estimado en efectivo**.
- Botón **"Repetir último"** guardado localmente en el navegador del cliente tras enviar un pedido.
- Vista previa del mensaje, botón para copiar el texto y envío directo a **WhatsApp**.

## Cómo editar tu carta y precios
Abre `menu-data.js` y modifica `RESTAURANT_CONFIG`:
- `name`, `subtitle`, `badge`, `hours`: Datos del local.
- `whatsappNumber`: Tu número con código de país sin `+` ni espacios (ejemplo para México: `"5214420000000"`).
- `deliveryFee` y `freeDeliveryFrom`: Costo de envío a domicilio y umbral de envío gratis.
- `categories` e `items`: Tus categorías, platillos, precios y extras.
