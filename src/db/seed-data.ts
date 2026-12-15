/**
 * Contenido real de Amaru reunido de fuentes públicas (Instagram @amaru_spgg,
 * OpenTable, Google). Lo marcado con "POR CONFIRMAR" es una suposición o hay
 * fuentes que no coinciden: valídalo con el restaurante antes de publicar.
 *
 * Este archivo alimenta dos cosas:
 *  1. `npm run db:seed` para poblar Neon.
 *  2. El sitio cuando no hay DATABASE_URL (modo sin conexión).
 */

export const restaurantSeed = {
  name: "Amaru",
  tagline: "Curated for the discerning.", // bio de Instagram
  description:
    "Restaurante y bar de estilo speakeasy en San Pedro Garza García. Cocina contemporánea e internacional con toques latinos, cortes de carne, coctelería de autor y un ambiente íntimo y elegante.",
  addressLine: "Av. José Vasconcelos 616",
  addressDetail: "Planta alta de San Carlos Valle, Valle del Campestre",
  city: "San Pedro Garza García, N.L.",
  postalCode: "66265",
  phone: "+52 81 8378 4792", // teléfono del negocio publicado en Google
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Amaru+Av.+Jos%C3%A9+Vasconcelos+616+San+Pedro+Garza+Garc%C3%ADa",
  instagramHandle: "amaru_spgg",
  priceRange: "$500 a $1,000 MXN", // EJEMPLO: OpenTable dice $500+, Google $400–$1,000
  reservationPolicy:
    "Con reservación, guardamos tu mesa 10 minutos; después se libera. Si necesitas cambiar o cancelar, avísanos con al menos 2 horas de anticipación por teléfono, WhatsApp o desde Mi cuenta. Cancelar no tiene costo.",
};

// POR CONFIRMAR con el restaurante: capacidad real del salón y reglas.
export const reservationSettingsSeed = {
  slotMinutes: 30,
  seatingMinutes: 120,
  maxCovers: 60,
  maxPartySize: 10,
  minAdvanceMinutes: 60,
  maxDaysAhead: 60,
  lastSeatingBeforeCloseMinutes: 90,
  maxActivePerUser: 3,
};

type DaySeed = {
  dayOfWeek: number;
  isClosed: boolean;
  opensAt: string | null;
  closesAt: string | null;
  note?: string;
};

export const hoursSeed: DaySeed[] = [
  { dayOfWeek: 0, isClosed: false, opensAt: "13:00", closesAt: "18:00" },
  { dayOfWeek: 1, isClosed: true, opensAt: null, closesAt: null },
  { dayOfWeek: 2, isClosed: false, opensAt: "17:00", closesAt: "00:00" },
  { dayOfWeek: 3, isClosed: false, opensAt: "17:00", closesAt: "00:00" },
  { dayOfWeek: 4, isClosed: false, opensAt: "17:00", closesAt: "00:00" },
  // POR CONFIRMAR: Google dice 5:00 p.m.; Instagram y OpenTable, desde la 1:00 p.m.
  { dayOfWeek: 5, isClosed: false, opensAt: "13:00", closesAt: "02:00" },
  { dayOfWeek: 6, isClosed: false, opensAt: "13:00", closesAt: "02:00" },
];

type ItemSeed = { name: string; description?: string; priceMxn?: number; isSignature?: boolean };
type CategorySeed = {
  slug: string;
  name: string;
  section: "food" | "drinks";
  description?: string;
  items: ItemSeed[];
};

// Nombres tomados de reels y reseñas. Descripciones y precios: EJEMPLO para el
// portafolio (no hay menú oficial publicado). Confirmar con el restaurante.
export const menuSeed: CategorySeed[] = [
  {
    slug: "entradas",
    name: "Entradas",
    section: "food",
    items: [
      { name: "Tartar de atún", description: "Atún aleta amarilla, aguacate, ajonjolí y aderezo de soya con cítricos.", priceMxn: 345, isSignature: true },
      { name: "Aguachile de diezmillo", description: "Diezmillo sellado en aguachile de chiles toreados, pepino y cebolla morada.", priceMxn: 320, isSignature: true },
      { name: "Elotitos callejeros", description: "Elote tierno con mayonesa de chipotle, queso cotija y chile piquín.", priceMxn: 185 },
      { name: "Ensalada de alcachofa", description: "Corazones de alcachofa, arúgula, parmesano y vinagreta de limón amarillo.", priceMxn: 245 },
    ],
  },
  {
    slug: "cortes",
    name: "Cortes",
    section: "food",
    description: "Nuestra especialidad.",
    items: [
      { name: "Rib eye a la ceniza", description: "Rib eye de 400 g cocinado sobre brasa y ceniza, con sal de grano y chimichurri.", priceMxn: 890, isSignature: true },
      { name: "Rib eye Amaru con chicharrón", description: "Rib eye de 400 g con chicharrón de rib eye crujiente y salsa de la casa.", priceMxn: 950, isSignature: true },
      { name: "Carrilleras de rib eye", description: "Carrilleras cocinadas a fuego lento con puré de papa ahumado.", priceMxn: 420 },
    ],
  },
  {
    slug: "fuertes",
    name: "Platos fuertes",
    section: "food",
    items: [{ name: "Cachetada de filete", description: "Filete de res sobre tostada de maíz con aguacate y salsa macha.", priceMxn: 395 }, { name: "Salmón", description: "Salmón a la parrilla con risotto de limón y espárragos.", priceMxn: 465 }],
  },
  {
    slug: "postres",
    name: "Postres",
    section: "food",
    items: [{ name: "Pastel de chocolate", description: "Pastel tibio de chocolate semiamargo con helado de vainilla.", priceMxn: 195 }, { name: "Not a Milkshake", description: "Postre helado de vainilla y caramelo servido como malteada. Sin alcohol.", priceMxn: 210, isSignature: true }],
  },
  {
    slug: "cocteleria",
    name: "Coctelería de autor",
    section: "drinks",
    items: [{ name: "Mezcalita", description: "Mezcal joven, limón, jarabe natural y sal de gusano.", priceMxn: 220 }, { name: "Paloma negra", description: "Tequila blanco, toronja, carbón activado y sal de chile.", priceMxn: 235, isSignature: true }],
  },
  {
    slug: "bebidas",
    name: "Bebidas",
    description: "Vinos, cervezas y opciones sin alcohol.",
    section: "drinks",
    items: [
      { name: "Vino tinto por copa", description: "Selección de la casa. Pregunta por la carta de vinos.", priceMxn: 230 },
      { name: "Cerveza artesanal", description: "Cervezas de productores de la región.", priceMxn: 120 },
      { name: "Mocktail de frutos rojos", description: "Frutos rojos, limón y agua mineral. Sin alcohol.", priceMxn: 140 },
      { name: "Limonada de pepino y menta", description: "Sin alcohol.", priceMxn: 95 },
    ],
  },
];

// Inspirados en las historias destacadas de Instagram (The Drinks, The Food,
// The Steaks, The Exp.). Redacción propia: ajústala con el restaurante.
export const highlightsSeed = [
  {
    title: "Speakeasy",
    body: "Un espacio íntimo en la planta alta de San Carlos Valle, con luz tenue y ambiente para quedarse.",
  },
  {
    title: "Cortes a la ceniza",
    body: "Rib eye y cortes preparados con técnica de brasa y ceniza, el corazón de la cocina.",
  },
  {
    title: "Coctelería de autor",
    body: "Coctelería pensada para acompañar la cocina, de la mezcalita a la paloma negra.",
  },
  {
    title: "Grupos y ocasiones",
    body: "Mesas amplias para celebraciones y cenas especiales. Para 6 personas o más, llámanos o escríbenos por WhatsApp.",
  },
];

// Sin imágenes reales hasta tener permiso por escrito del restaurante.
export const gallerySeed: {
  publicId: string; // public_id de Cloudinary
  alt: string;
  credit?: string;
  isPermissionCleared: boolean;
}[] = [];
