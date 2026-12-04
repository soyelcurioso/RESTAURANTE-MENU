# Gohan Michoacano — Menú Digital y Pedidos por WhatsApp

Plantilla web lista para subir a **GitHub Pages**, inspirada en el flujo de pedido por pasos y promociones:
- **Portada de restaurante:** Nombre **Gohan Michoacano**, estado, calificación, métodos de pago y barra fija.
- **Carrusel de Promociones:** Tarjetas deslizables con flechas, indicadores y etiqueta de modalidad (*Envío y Local* o *Solo en el establecimiento*).
- **Personalizador por pasos:** Barra de progreso (*"1 de 3 categorías seleccionadas"*), botones que indican opciones faltantes y selección visual de platillos/bebidas.
- **Checkout completo:** Elección entre *A domicilio* / *Recoger aquí*, *Lo antes posible* / *Programar hora*, validación de nombre y WhatsApp a 10 dígitos, forma de pago y notas especiales.
- **Confirmación y Tarjeta de Fidelidad:** Genera código de pedido, **palabra clave** para recoger/confirmar, suma sellos en el navegador y abre WhatsApp con el resumen listo.

## Cómo editar tu menú y número de WhatsApp
Abre `menu-data.js` y modifica `window.RESTAURANT_CONFIG`:
- `whatsappNumber`: Tu número con código de país sin `+` ni espacios (ejemplo: `"5214430000000"`).
- `promotions`: Promociones y combos con sus pasos de personalización.
- `categories` e `items`: Categorías, platillos, precios y opciones.

## Publicar en GitHub Pages
1. Sube `index.html`, `styles.css`, `menu-data.js`, `app.js` y `README.md` a la raíz de tu repositorio en GitHub.
2. Entra a **Settings -> Pages**, elige la rama `main` y la carpeta `/ (root)`, y guarda.
