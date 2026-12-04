// Edita este archivo con los datos reales de tu restaurante, precios y número de WhatsApp.
// Nota: usa el número con código de país sin "+" ni espacios (ejemplo para México: "5214420000000").

const RESTAURANT_CONFIG = {
  name: "Restaurante La Prueba",
  subtitle: "Arma tu pedido en segundos y envíalo listo por WhatsApp.",
  badge: "Menú disponible",
  hours: "Horario: Martes a Domingo de 1:00 PM a 10:00 PM",
  whatsappNumber: "5214420000000",
  currency: "$",
  categories: [
    "Todos",
    "Entradas",
    "Especialidades",
    "Paquetes",
    "Bebidas"
  ],
  items: [
    {
      id: "entrada-1",
      category: "Entradas",
      name: "Entrada de ejemplo",
      price: 85,
      description: "Descripción breve de la entrada, ingredientes principales o porción.",
      image: "",
      optionsLabel: "Presentación",
      options: ["Individual", "Para compartir"],
      allowNote: true
    },
    {
      id: "esp-1",
      category: "Especialidades",
      name: "Platillo principal 1",
      price: 165,
      description: "Platillo estrella de la casa con guarnición incluida.",
      image: "",
      optionsLabel: "Término / preparación",
      options: ["Clásico", "Picante suave", "Extra salsa"],
      allowNote: true
    },
    {
      id: "esp-2",
      category: "Especialidades",
      name: "Platillo principal 2",
      price: 180,
      description: "Agrega aquí tu segundo platillo con su precio actualizado.",
      image: "",
      optionsLabel: "Tamaño",
      options: ["Mediano", "Grande"],
      allowNote: true
    },
    {
      id: "paq-1",
      category: "Paquetes",
      name: "Paquete para 2 personas",
      price: 320,
      description: "Incluye platillos principales y bebidas a elegir.",
      image: "",
      optionsLabel: "Elige tu bebida incluida",
      options: ["Coca-Cola 355ml", "Coca-Cola Sin Azúcar 355ml", "Fuze Tea", "Agua natural"],
      allowNote: true
    },
    {
      id: "beb-1",
      category: "Bebidas",
      name: "Bebida fría",
      price: 35,
      description: "Refrescos y bebidas frías disponibles.",
      image: "",
      optionsLabel: "Sabor",
      options: ["Coca-Cola 355ml", "Coca-Cola Light 355ml", "Sprite 355ml", "Fuze Tea Durazno"],
      allowNote: false
    }
  ]
};
