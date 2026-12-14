/* ==========================================================================
   DATOS DEL CATÁLOGO, PEDIDOS Y EMPRENDEDORES — MARKETPLACE CONECTA
   ========================================================================== */
const PRODUCTS = [
  {
    id: "ps5",
    shortName: "PS5",
    fullName: "PlayStation 5",
    price: 3000.00,
    oldPrice: 3399.00,
    basePrice: 2542.37,
    taxAmount: 457.63,
    taxIncluded: true,
    shippingCost: 0,
    freeShipping: true,
    warrantyMonths: 12,
    verifiedDeal: true,
    category: "tech",
    stock: 8,
    deliveryEstimate: "Mañana (Envío Express Gratis)",
    seller: "TechStore Oficial Perú",
    sellerRating: "4.9 ★ (1,240 ventas verificadas)",
    image: "assets/img/ps5.png",
    shortDesc: "Consola de videojuegos de alta potencia",
    cardLines: [
      { text: "Ya incluye impuesto (IGV)", highlight: false },
      { text: "Envío gratis", highlight: true },
      { text: "+ Garantía 12 meses", highlight: false }
    ],
    sketchBullets: [
      "Ya incluye impuesto",
      "Envío gratis"
    ],
    specs: [
      "Almacenamiento SSD ultra rápido de 825 GB",
      "Resolución hasta 4K a 120 Hz con Ray Tracing",
      "Incluye 1 control inalámbrico DualSense original",
      "Voltaje dual 110V–240V compatible en todo el Perú"
    ],
    warrantyPolicy: "Garantía oficial de 12 meses ante fallas de fábrica. Devolución gratuita en 30 días desde la app con reembolso en 24 horas.",
    reviews: [
      { author: "Andrea R. (Compra verificada)", rating: 5, comment: "Llegó al día siguiente sin cargos extra. El precio mostrado fue exactamente lo que pagué." },
      { author: "Luis T. (Compra verificada)", rating: 5, comment: "Excelente consola y garantía registrada automáticamente en mi recibo." }
    ],
    keywords: ["play", "pley", "playstation", "ps5", "consola", "videojuegos", "sony"]
  },
  {
    id: "aire",
    shortName: "Aire acondicionado",
    fullName: "Aire Acondicionado Portátil EcoCool",
    price: 200.00,
    oldPrice: 260.00,
    basePrice: 200.00,
    taxAmount: 36.00,
    taxIncluded: false,
    shippingCost: 0,
    freeShipping: true,
    warrantyMonths: 12,
    verifiedDeal: true,
    category: "budget",
    stock: 14,
    deliveryEstimate: "Pasado mañana",
    seller: "ClimaHogar Emprendedores",
    sellerRating: "4.8 ★ (430 ventas verificadas)",
    image: "assets/img/aire.png",
    shortDesc: "Climatizador compacto silencioso de bajo consumo energético",
    cardLines: [
      { text: "+ Impuesto (S/ 36.00 IGV — Total S/ 236.00)", highlight: false },
      { text: "+ Garantía 12 meses", highlight: true }
    ],
    sketchBullets: [
      "+ Impuesto transparente (S/ 36.00 IGV)",
      "Envío gratis incluido"
    ],
    specs: [
      "Enfriamiento rápido para habitaciones de hasta 18 m²",
      "Panel digital LED con temporizador y modo nocturno",
      "Bajo consumo eléctrico (Clase A)",
      "Incluye control remoto y filtro lavable"
    ],
    warrantyPolicy: "Garantía directa de 12 meses con cambio inmediato si presenta defectos de fábrica.",
    reviews: [
      { author: "Rosa M. (Compra verificada)", rating: 5, comment: "Muy fácil de usar para mi mamá, botones claros y enfría súper rápido." }
    ],
    keywords: ["aire", "acondicionado", "acondisionado", "ventilador", "clima", "frio", "hogar"]
  },
  {
    id: "laptop",
    shortName: "Laptop Estudio Pro 14 pulg.",
    fullName: "Laptop Estudio Pro 14 pulg. Ryzen 7",
    price: 2450.00,
    oldPrice: 2890.00,
    basePrice: 2076.27,
    taxAmount: 373.73,
    taxIncluded: true,
    shippingCost: 0,
    freeShipping: true,
    warrantyMonths: 24,
    verifiedDeal: true,
    category: "tech",
    stock: 5,
    deliveryEstimate: "Mañana",
    seller: "CompuAndes Verificado",
    sellerRating: "4.9 ★ (890 ventas verificadas)",
    image: "assets/img/laptop.png",
    shortDesc: "Portátil ligera ideal para universidad y trabajo remoto",
    cardLines: [
      { text: "Ya incluye impuesto (IGV)", highlight: false },
      { text: "Envío gratis", highlight: true },
      { text: "+ Garantía 24 meses", highlight: false }
    ],
    sketchBullets: [
      "Ya incluye impuesto",
      "Envío gratis"
    ],
    specs: [
      "Procesador 8 núcleos, 16 GB RAM DDR4, 512 GB SSD NVMe",
      "Pantalla antirreflejo Full HD IPS de 14 pulgadas",
      "Batería de hasta 10 horas y peso de 1.35 kg",
      "Teclado en español con cámara con obturador de privacidad"
    ],
    warrantyPolicy: "24 meses de garantía extendida en centros autorizados a nivel nacional.",
    reviews: [
      { author: "Diego P. (Estudiante verificado)", rating: 5, comment: "La compré con el filtro de ofertas verificadas para la universidad. Rápida y ligera." }
    ],
    keywords: ["laptop", "laptp", "computadora", "notebook", "estudio", "trabajo", "pc"]
  },
  {
    id: "audifonos",
    shortName: "Audífonos ANC Studio",
    fullName: "Audífonos Inalámbricos ANC Studio",
    price: 320.00,
    oldPrice: 390.00,
    basePrice: 271.19,
    taxAmount: 48.81,
    taxIncluded: true,
    shippingCost: 0,
    freeShipping: true,
    warrantyMonths: 12,
    verifiedDeal: true,
    category: "budget",
    stock: 19,
    deliveryEstimate: "Hoy mismo (Lima Metropolitana)",
    seller: "AudioLab Perú",
    sellerRating: "4.8 ★ (615 ventas verificadas)",
    image: "assets/img/audifonos.png",
    shortDesc: "Cancelación activa de ruido y 40 horas de batería",
    cardLines: [
      { text: "Ya incluye impuesto (IGV)", highlight: false },
      { text: "Envío gratis", highlight: true },
      { text: "+ Garantía 12 meses", highlight: false }
    ],
    sketchBullets: [
      "Ya incluye impuesto",
      "Envío gratis"
    ],
    specs: [
      "Cancelación activa de ruido híbrida (-38 dB)",
      "Bluetooth 5.3 multipunto (conecta laptop y celular a la vez)",
      "Almohadillas ergonómicas de espuma viscoelástica",
      "Carga rápida USB-C (10 min = 5 horas de uso)"
    ],
    warrantyPolicy: "12 meses de garantía y cambio sin costo en los primeros 30 días.",
    reviews: [
      { author: "Valeria S. (Compra verificada)", rating: 5, comment: "Ideales para trabajar en oficina o estudiar sin ruido." }
    ],
    keywords: ["audifonos", "auriculares", "cascos", "bluetooth", "musica", "anc"]
  },
  {
    id: "cafetera",
    shortName: "Cafetera Express Barista",
    fullName: "Cafetera Express Barista 15 Bares",
    price: 480.00,
    oldPrice: 550.00,
    basePrice: 406.78,
    taxAmount: 73.22,
    taxIncluded: true,
    shippingCost: 0,
    freeShipping: true,
    warrantyMonths: 12,
    verifiedDeal: false,
    category: "budget",
    stock: 7,
    deliveryEstimate: "Mañana",
    seller: "Café & Hogar Emprende",
    sellerRating: "4.7 ★ (210 ventas verificadas)",
    image: "assets/img/cafetera.png",
    shortDesc: "Prepara espresso y cappuccino cremoso en 45 segundos",
    cardLines: [
      { text: "Ya incluye impuesto (IGV)", highlight: false },
      { text: "Envío gratis", highlight: true },
      { text: "+ Garantía 12 meses", highlight: false }
    ],
    sketchBullets: [
      "Ya incluye impuesto",
      "Envío gratis"
    ],
    specs: [
      "Bomba italiana de 15 bares de presión constante",
      "Espumador de leche orientable de acero inoxidable",
      "Depósito de agua desmontable de 1.5 litros",
      "Apagado automático de seguridad"
    ],
    warrantyPolicy: "12 meses de garantía con soporte técnico directo del emprendedor verificado.",
    reviews: [
      { author: "Jorge L. (Compra verificada)", rating: 5, comment: "Llegó súper bien embalada y hace un café excelente." }
    ],
    keywords: ["cafetera", "cafe", "espresso", "cocina", "hogar"]
  },
  {
    id: "mochila",
    shortName: "Mochila Antirrobo Tech",
    fullName: "Mochila Antirrobo Impermeable 15.6 pulg.",
    price: 145.00,
    oldPrice: 185.00,
    basePrice: 122.88,
    taxAmount: 22.12,
    taxIncluded: true,
    shippingCost: 0,
    freeShipping: true,
    warrantyMonths: 6,
    verifiedDeal: true,
    category: "budget",
    stock: 25,
    deliveryEstimate: "Mañana",
    seller: "Taller Textil Lima (Emprendedor)",
    sellerRating: "4.9 ★ (520 ventas verificadas)",
    image: "assets/img/mochila.png",
    shortDesc: "Compartimento acolchado para laptop y puerto USB externo",
    cardLines: [
      { text: "Ya incluye impuesto (IGV)", highlight: false },
      { text: "Envío gratis", highlight: true },
      { text: "+ Garantía 6 meses", highlight: false }
    ],
    sketchBullets: [
      "Ya incluye impuesto",
      "Envío gratis"
    ],
    specs: [
      "Tela repelente al agua de alta resistencia",
      "Cierres ocultos antirrobo en el respaldo",
      "Bolsillo acolchado para laptops de hasta 15.6 pulgadas",
      "Producto peruano elaborado por emprendedores locales"
    ],
    warrantyPolicy: "6 meses de garantía en costuras y cierres con cambio directo.",
    reviews: [
      { author: "Camila V. (Estudiante verificada)", rating: 5, comment: "Excelente precio y calidad, además apoyo a un emprendimiento local." }
    ],
    keywords: ["mochila", "bolso", "laptop", "universidad", "antirrobo", "viaje"]
  }
];

const INITIAL_ORDERS = [
  {
    code: "#MC-2026-7310",
    productName: "Audífonos Inalámbricos ANC Studio",
    total: 320.00,
    status: "En camino (Llega hoy antes de las 6:00 p. m.)",
    attentionNeeded: "Confirma si recibirás en portería o departamento",
    steps: [
      { label: "Pago único confirmado", time: "Ayer, 10:15 a. m.", done: true },
      { label: "Preparado y verificado por tienda", time: "Ayer, 2:40 p. m.", done: true },
      { label: "En ruta de entrega", time: "Hoy, 8:05 a. m.", done: true },
      { label: "Entregado en tu domicilio", time: "Estimado hoy", done: false }
    ]
  }
];
