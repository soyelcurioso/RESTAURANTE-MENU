# Menú Digital para Restaurante (Listo para GitHub Pages)

Proyecto estático en **HTML, CSS y JavaScript** con estructura de portada, categorías filtrables, buscador, opciones por platillo, resumen de pedido y envío directo del resumen formateado a **WhatsApp**.

## Archivos incluidos
- `index.html`: Estructura principal de la página.
- `styles.css`: Estilos visuales y diseño adaptable a celular y computadora.
- `menu-data.js`: Datos del restaurante, número de WhatsApp, categorías, precios y platillos.
- `app.js`: Lógica de filtros, carrito, vista previa y enlace de WhatsApp.

## Cómo editar tu carta y precios
Abre `menu-data.js` y modifica `RESTAURANT_CONFIG`:
- `name`, `subtitle`, `badge`, `hours`: Datos de portada.
- `whatsappNumber`: Tu número con código de país, sin `+` ni espacios (ejemplo para México: `"5214420000000"`).
- `categories`: Lista de pestañas del menú.
- `items`: Arreglo con cada platillo (`id`, `category`, `name`, `price`, `description`, `image`, `optionsLabel`, `options`, `allowNote`).

## Cómo subirlo a GitHub y activar GitHub Pages
1. Crea un repositorio nuevo en GitHub (puede ser público).
2. Sube los archivos `index.html`, `styles.css`, `menu-data.js`, `app.js` y `README.md` a la raíz del repositorio (asegúrate de que `index.html` quede en la raíz y no dentro de una subcarpeta extra).
3. En GitHub, entra a **Settings -> Pages**.
4. En **Build and deployment -> Branch**, selecciona la rama principal (`main`) y la carpeta `/ (root)`, luego guarda.
5. Espera un par de minutos y abre la URL de GitHub Pages que te muestre GitHub.
