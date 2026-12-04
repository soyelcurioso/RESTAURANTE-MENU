// Edita aquí la carta, precios, promociones y número de WhatsApp de Gohan Michoacano.
// Formato WhatsApp México: "521" + 10 dígitos (ej. "5214430000000").

window.RESTAURANT_CONFIG = {
  name: "Gohan Michoacano",
  logoText: "GM",
  tagline: "Sushi, gohan y especialidades • Michoacán",
  statusText: "Abierto",
  rating: "4.9",
  deliveryBadge: "Envío y para recoger",
  shippingCost: 0,
  whatsappNumber: "5214430000000",
  currency: "$",
  paymentMethods: [
    "Efectivo",
    "Pago con tarjeta",
    "Transferencia bancaria",
    "Vales de despensa"
  ],
  loyalty: {
    goal: 8,
    rewardText: "un rollo o gohan clásico gratis"
  },
  promotions: [
    {
      id: "promo-pareja",
      title: "Arma tu pareja Gohan",
      price: 185,
      badge: "$185 MXN",
      modeLabel: "🛵 Envío y 🏪 Local",
      description: "Elige 2 bases o rollos participantes + 1 bebida de 355 ml.",
      localOnly: false,
      steps: [
        {
          id: "p1",
          title: "Selecciona tu primer platillo",
          required: true,
          options: [
            { label: "Gohan Clásico Pollo", extraPrice: 0, tag: "Gohan" },
            { label: "California Roll", extraPrice: 0, tag: "Rollos" }
          ]
        },
        {
          id: "p2",
          title: "Selecciona tu segundo platillo",
          required: true,
          options: [
            { label: "Gohan Arrachera", extraPrice: 0, tag: "Gohan" },
            { label: "Mar y Tierra Roll", extraPrice: 0, tag: "Rollos" }
          ]
        },
        {
          id: "p3",
          title: "Selecciona tu bebida (355 ml)",
          required: true,
          options: [
            { label: "Coca-Cola 355 ml", extraPrice: 0, tag: "Bebidas" },
            { label: "Coca-Cola Sin Azúcar 355 ml", extraPrice: 0, tag: "Bebidas" },
            { label: "Sprite 355 ml", extraPrice: 0, tag: "Bebidas" },
            { label: "Fuze Tea Durazno", extraPrice: 0, tag: "Bebidas" }
          ]
        }
      ]
    },
    {
      id: "promo-combo",
      title: "Combo Especialidades",
      price: 155,
      badge: "$155 MXN",
      modeLabel: "🛵 Envío y 🏪 Local",
      description: "1 rollo empanizado especial + entrada + refresco a elegir.",
      localOnly: false,
      steps: [
        {
          id: "c1",
          title: "Elige tu rollo especial",
          required: true,
          options: [
            { label: "Cielo, Mar y Tierra", extraPrice: 0, tag: "Empanizado" },
            { label: "Michoacano Roll", extraPrice: 0, tag: "Especial" }
          ]
        },
        {
          id: "c2",
          title: "Elige tu bebida",
          required: true,
          options: [
            { label: "Coca-Cola 355 ml", extraPrice: 0, tag: "Bebidas" },
            { label: "Fanta 355 ml", extraPrice: 0, tag: "Bebidas" },
            { label: "Delaware Punch 355 ml", extraPrice: 0, tag: "Bebidas" }
          ]
        }
      ]
    },
    {
      id: "promo-local",
      title: "Miércoles 2x1 en Rollos Clásicos",
      price: 130,
      badge: "$130 MXN",
      modeLabel: "🏪 Local",
      description: "Válido únicamente consumiendo directamente en sucursal.",
      localOnly: true
    }
  ],
  categories: ["Gohan", "Rollos", "Entradas", "Bebidas"],
  items: [
    {
      id: "gohan-clasico",
      category: "Gohan",
      name: "Gohan Clásico",
      price: 95,
      pricePrefix: "",
      description: "Cama de arroz al vapor con queso crema, aguacate, ajonjolí y proteína a elegir.",
      image: "",
      allowNote: true,
      steps: [
        {
          id: "prot",
          title: "Elige tu proteína",
          required: true,
          options: [
            { label: "Pollo teriyaki", extraPrice: 0 },
            { label: "Surimi preparado", extraPrice: 0 },
            { label: "Camarón empanizado", extraPrice: 15 }
          ]
        }
      ]
    },
    {
      id: "gohan-michoacano",
      category: "Gohan",
      name: "Gohan Michoacano Especial",
      price: 120,
      pricePrefix: "",
      description: "Arroz al vapor con arrachera, camarón, tampico, aguacate y salsa anguila.",
      image: "",
      allowNote: true
    },
    {
      id: "rollo-california",
      category: "Rollos",
      name: "California Roll",
      price: 85,
      pricePrefix: "",
      description: "Surimi, pepino, aguacate y queso crema por dentro; ajonjolí por fuera.",
      image: "",
      allowNote: true
    },
    {
      id: "rollo-mar-tierra",
      category: "Rollos",
      name: "Mar y Tierra Empanizado",
      price: 115,
      pricePrefix: "",
      description: "Res, camarón, queso crema y aguacate, empanizado crujiente con salsa tampico.",
      image: "",
      allowNote: true
    },
    {
      id: "entrada-kushiages",
      category: "Entradas",
      name: "Orden de Kushiages (3 pzas)",
      price: 65,
      pricePrefix: "",
      description: "Brochetas empanizadas acompañadas de aderezo chipotle y salsa anguila.",
      image: "",
      allowNote: true,
      steps: [
        {
          id: "relleno",
          title: "Elige el relleno",
          required: true,
          options: [
            { label: "Queso manchego", extraPrice: 0 },
            { label: "Camarón con queso", extraPrice: 10 },
            { label: "Plátano con queso", extraPrice: 0 }
          ]
        }
      ]
    },
    {
      id: "bebida-refresco",
      category: "Bebidas",
      name: "Refresco 355 ml",
      price: 20,
      pricePrefix: "DESDE ",
      description: "Refresco en lata de 355 ml bien frío.",
      image: "",
      allowNote: false,
      steps: [
        {
          id: "sabor",
          title: "Selecciona una opción",
          required: true,
          options: [
            { label: "Coca-Cola", extraPrice: 5 },
            { label: "Coca-Cola Sin Azúcar", extraPrice: 0 },
            { label: "Delaware Punch", extraPrice: 0 },
            { label: "Fanta", extraPrice: 0 },
            { label: "Lift", extraPrice: 0 },
            { label: "Sprite", extraPrice: 0 }
          ]
        }
      ]
    }
  ]
};
