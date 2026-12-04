// Edita este archivo con los datos reales de Gohan Michoacano, precios y número de WhatsApp.
// Nota: usa el número con código de país sin "+" ni espacios (ejemplo para México: "5214420000000").

const RESTAURANT_CONFIG = {
  name: "Gohan Michoacano",
  subtitle: "Gohans al estilo michoacano, entradas, paquetes y pedidos rápidos por WhatsApp.",
  badge: "Menú disponible",
  hours: "Horario: Martes a Domingo de 1:00 PM a 10:00 PM",
  whatsappNumber: "5214420000000",
  currency: "$",
  deliveryFee: 25,
  freeDeliveryFrom: 0, // Pon un monto (ej. 350) para envío gratis a partir de ese subtotal, o 0 para desactivar
  categories: [
    "Todos",
    "Gohans",
    "Entradas",
    "Paquetes",
    "Bebidas"
  ],
  items: [
    {
      id: "gohan-clasico",
      category: "Gohans",
      name: "Gohan Michoacano Clásico",
      price: 115,
      description: "Arroz blanco al vapor con proteína a elegir, queso, aguacate y salsa de la casa.",
      image: "",
      optionsLabel: "Proteína / estilo",
      options: ["Pollo teriyaki", "Res a la plancha", "Camarón", "Combinado"],
      extras: [
        { name: "Queso extra", price: 18 },
        { name: "Aguacate extra", price: 20 },
        { name: "Salsa picante extra", price: 10 }
      ],
      allowNote: true
    },
    {
      id: "gohan-especial",
      category: "Gohans",
      name: "Gohan Especial de la Casa",
      price: 145,
      description: "Porción abundante con doble proteína, toque michoacano, ajonjolí y aderezo.",
      image: "",
      optionsLabel: "Tamaño / preparación",
      options: ["Normal", "Extra salsa", "Sin picante"],
      extras: [
        { name: "Queso extra", price: 18 },
        { name: "Aguacate extra", price: 20 },
        { name: "Tampico", price: 22 }
      ],
      allowNote: true
    },
    {
      id: "entrada-1",
      category: "Entradas",
      name: "Entrada para empezar",
      price: 75,
      description: "Entrada caliente ideal para acompañar tu gohan.",
      image: "",
      optionsLabel: "Presentación",
      options: ["Individual", "Para compartir"],
      extras: [
        { name: "Aderezo extra", price: 12 }
      ],
      allowNote: true
    },
    {
      id: "paq-1",
      category: "Paquetes",
      name: "Combo Pareja Michoacano",
      price: 255,
      description: "2 gohans a elegir + 1 entrada + 2 bebidas.",
      image: "",
      optionsLabel: "Bebidas incluidas",
      options: ["2 Coca-Cola 355ml", "1 Coca-Cola + 1 Fuze Tea", "2 Fuze Tea"],
      extras: [
        { name: "Aguacate extra (x2)", price: 35 }
      ],
      allowNote: true
    },
    {
      id: "beb-1",
      category: "Bebidas",
      name: "Bebida fría 355ml",
      price: 30,
      description: "Refrescos y tés fríos listos para acompañar tu pedido.",
      image: "",
      optionsLabel: "Sabor",
      options: ["Coca-Cola 355ml", "Coca-Cola Sin Azúcar 355ml", "Sprite 355ml", "Fuze Tea Durazno"],
      extras: [],
      allowNote: false
    }
  ]
};
