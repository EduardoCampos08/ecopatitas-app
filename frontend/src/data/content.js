// ============================================================================
// CONFIGURACIÓN CENTRAL DE TU MARCA (Edita aquí tu nombre, WhatsApp y precios)
// ============================================================================
export const BRAND_CONFIG = {
  name: 'EcoPatitas',
  tagline: 'Un pedacito de parque en tu departamento',
  whatsappNumber: '524613431429', // Cambia por tu número con código de país (sin + ni espacios)
  instagramHandle: '@succuvia',
  city: 'Envíos a domicilio',
  stampsForReward: 8,
  rewardText: '1 Repuesto de Pasto Natural GRATIS',
  padsSavedPerPurchase: 45, // Tapetes entrenadores desechables evitados por cada baño/repuesto
};

export function getWhatsAppLink(message) {
  return `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// ============================================================================
// RECOMENDADOR DE TAMAÑOS Y CATÁLOGO
// ============================================================================
export const PRODUCT_SIZES = [
  {
    id: 'chico',
    name: 'Chico',
    weightRange: 'Hasta 8 kg',
    breeds: 'Chihuahua, Pomerania, Yorkshire, Shih Tzu, Maltés',
    dimensions: '50 × 50 cm',
    kitPrice: 750,
    refillPrice: 300,
    grassLifeDays: 21,
    badge: 'Ideal departamentos',
    emoji: '🐕',
    description: 'Base impermeable con drenaje inteligente + pasto natural fresco cultivado hidropónicamente.',
  },
  {
    id: 'mediano',
    name: 'Mediano',
    weightRange: '8 a 18 kg',
    breeds: 'Pug, Bulldog Francés, Beagle, Corgi, Schnauzer',
    dimensions: '70 × 60 cm',
    kitPrice: 950,
    refillPrice: 400,
    grassLifeDays: 18,
    badge: 'Más vendido ⭐',
    emoji: '🐶',
    description: 'Espacio amplio para que dé vueltas cómodo antes de hacer. Absorbe olores de forma 100% natural.',
  },
  {
    id: 'grande',
    name: 'Grande',
    weightRange: 'Más de 18 kg',
    breeds: 'Golden Retriever, Labrador, Husky, Pastor Alemán',
    dimensions: '90 × 80 cm',
    kitPrice: 1400,
    refillPrice: 700,
    grassLifeDays: 14,
    badge: 'Máxima absorción',
    emoji: '🦮',
    description: 'Doble capa de tierra orgánica y base reforzada de alta resistencia para razas grandes.',
  },
];

// ============================================================================
// PASOS DEL MANUAL ANIMADO DE CUIDADO
// ============================================================================
export const CARE_MANUAL_STEPS = [
  {
    id: 1,
    title: 'Ubicación perfecta',
    subtitle: 'Paso 1 · Luz y ventilación',
    iconType: 'sun',
    color: 'from-amber-400 to-orange-500',
    bgSoft: 'bg-amber-50',
    summary: 'Coloca el baño en un lugar fijo, tranquilo y con buena circulación de aire (balcón, patio, cuarto de lavado o cerca de una ventana).',
    tips: [
      'Evita cambiarlo de lugar durante las primeras 2 semanas para no confundir a tu perrito.',
      'Con luz indirecta dura verde y fresco mucho más tiempo.',
      'Si está en exterior, protégelo de lluvias intensas directas para no saturar la base.'
    ],
  },
  {
    id: 2,
    title: 'Riego inteligente',
    subtitle: 'Paso 2 · Mantén vivo el pasto',
    iconType: 'water',
    color: 'from-sky-400 to-blue-600',
    bgSoft: 'bg-sky-50',
    summary: 'Rocía el pasto suavemente con un atomizador cada 2 o 3 días para mantener la humedad de las raíces sin encharcar.',
    tips: [
      'No eches cubetadas de agua: usa atomizador (10 a 15 disparos uniformes).',
      'El rocío ayuda a que las bacterias benéficas de la tierra neutralicen el olor a amoniaco.',
      'En temporada de calor intenso, rocía un poco cada tercer día por la tarde.'
    ],
  },
  {
    id: 3,
    title: 'Limpieza en 10 segundos',
    subtitle: 'Paso 3 · Cero olores',
    iconType: 'sparkles',
    color: 'from-emerald-400 to-eco-600',
    bgSoft: 'bg-eco-50',
    summary: 'La orina se filtra y se neutraliza de forma natural en la tierra. Solo recoge los sólidos con una bolsita biodegradable.',
    tips: [
      'Recoge los sólidos al momento para mantener el pasto siempre limpio para sus patitas.',
      'Nunca uses cloro ni químicos fuertes sobre el pasto; queman la raíz y alejan a tu perro.',
      'Para la base plástica/madera, pasa un trapo húmedo con agua y un chorrito de vinagre blanco al cambiar repuesto.'
    ],
  },
  {
    id: 4,
    title: 'Primer encuentro mágico',
    subtitle: 'Paso 4 · Instinto natural',
    iconType: 'heart',
    color: 'from-rose-400 to-pink-600',
    bgSoft: 'bg-rose-50',
    summary: 'El aroma a tierra y pasto fresco activa su instinto natural. ¡Haz que su primera visita sea una experiencia súper positiva!',
    tips: [
      'Llévalo al baño justo al despertar, 15 min después de comer y después de jugar.',
      'Si antes usaba tapete desechable, frota suavemente una esquina usada sobre el pasto el primer día.',
      'En cuanto termine de hacer, dale un premio y felicítalo con entusiasmo (refuerzo positivo).'
    ],
  },
  {
    id: 5,
    title: 'Renovación ecológica',
    subtitle: 'Paso 5 · Ciclo 100% compostable',
    iconType: 'recycle',
    color: 'from-lime-500 to-emerald-600',
    bgSoft: 'bg-lime-50',
    summary: 'Cada 2 a 4 semanas (según el tamaño de tu perro), enrolla el pasto usado, compóstalo y coloca tu repuesto fresco.',
    tips: [
      'Tu medidor en la app te avisará cuándo es el momento ideal para pedir tu repuesto.',
      'El pasto usado es 100% orgánico: puedes ponerlo en composta o desecharlo en basura orgánica.',
      '¡Cada repuesto te suma 1 huellita en tu tarjeta de cliente frecuente!'
    ],
  },
];

// ============================================================================
// CHECKLIST DE ENTRENAMIENTO (7 DÍAS)
// ============================================================================
export const TRAINING_CHECKLIST = [
  { day: 1, title: 'Presentación sin presión', desc: 'Deja que olfatee el pasto libremente y coloca un par de premios encima para crear asociación positiva.' },
  { day: 2, title: 'Horarios clave', desc: 'Llévalo con correa al despertar y 15 minutos después de cada comida. Usa siempre la misma palabra clave (ej. "Al baño").' },
  { day: 3, title: 'Transferencia de aroma', desc: 'Si aún duda, coloca un trocito pequeño de papel con un poco de su pipí sobre el pasto para guiar su olfato.' },
  { day: 4, title: 'Fiesta de refuerzo', desc: 'Ten premios listos junto al baño. Prémialo en los 3 segundos exactos después de terminar, ¡no después!' },
  { day: 5, title: 'Limpieza de accidentes', desc: 'Si hace fuera, nunca lo regañes. Limpia con limpiador enzimático (no cloro) para que no vuelva a marcar ese piso.' },
  { day: 6, title: 'Autonomía guiada', desc: 'Deja que se acerque solo al baño cuando veas señales (olfatear el suelo en círculos) y celebra cuando acierte.' },
  { day: 7, title: '¡Hábito consolidado!', desc: 'Mantén premios ocasionales durante la segunda semana y disfruta de un hogar libre de tapetes plásticos.' },
];

// ============================================================================
// DIAGNÓSTICO RÁPIDO "SOS"
// ============================================================================
export const SOS_ITEMS = [
  {
    id: 'chew',
    question: 'Mi perrito muerde o rasca el pasto',
    emoji: '🦷',
    answer: 'Es súper común en cachorros curiosos los primeros 2 días. Redirige suavemente su atención con un juguete mordedor y evita jugar cerca del baño para que entienda que es zona de baño, no de juego. En cuanto lo use una vez para hacer pipí, dejará de morderlo.',
  },
  {
    id: 'beside',
    question: 'Hace pipí a un ladito del baño',
    emoji: '🎯',
    answer: 'Puede que el tapete le quede justo de tamaño o que aún conserve el olor de tapetes viejos en el piso. Limpia el piso alrededor con limpiador enzimático y, durante 3 días, acércalo con correa justo al centro del pasto.',
  },
  {
    id: 'yellow',
    question: 'El pasto se está poniendo amarillo rápido',
    emoji: '🌾',
    answer: 'La orina concentrada tiene alto nitrógeno. Rocía el pasto con agua cada 2 días (especialmente en su zona favorita) y asegúrate de que reciba luz natural indirecta. Si pasaron más de 2-3 semanas, ya cumplió su ciclo y toca repuesto.',
  },
  {
    id: 'sleep',
    question: '¡Se acuesta a dormir en el pasto!',
    emoji: '😴',
    answer: '¡Señal de que le encanta lo fresco que se siente! Si aún no hace pipí ahí, levántalo suavemente y llévalo a su camita. Una vez que marque el pasto con su orina, dejará de usarlo como cama.',
  },
];

// ============================================================================
// MURO DE PERRITOS FELICES (Social proof en la Landing)
// ============================================================================
export const HAPPY_DOGS = [
  {
    id: 1,
    petName: 'Toby',
    breed: 'Bulldog Francés · Tamaño Mediano',
    owner: 'Valeria M.',
    quote: 'Al segundo día ya lo usaba solo. Mi depa dejó de oler a tapete desechable y ya llevo 4 sellos.',
    avatarBg: 'bg-amber-100',
    emoji: '🐶',
    stamps: 4,
  },
  {
    id: 2,
    petName: 'Luna',
    breed: 'Pomerania · Tamaño Chico',
    owner: 'Carlos R.',
    quote: 'El manual animado me salvó porque Luna mordía el pasto al inicio. Seguí el tip SOS y listo.',
    avatarBg: 'bg-rose-100',
    emoji: '🐩',
    stamps: 6,
  },
  {
    id: 3,
    petName: 'Max',
    breed: 'Golden Retriever · Tamaño Grande',
    owner: 'Fernanda G.',
    quote: 'Me encanta ver cuántos tapetes de plástico hemos evitado. El medidor me recuerda pedir repuesto a tiempo.',
    avatarBg: 'bg-sky-100',
    emoji: '🦮',
    stamps: 8,
  },
];

// ============================================================================
// DATOS INICIALES PARA MODO DEMO (Sin necesidad de configurar Supabase primero)
// ============================================================================
export const DEMO_CUSTOMERS = [
  {
    id: 'demo-user-1',
    nombre: 'Sofía Martínez',
    email: 'sofia@ejemplo.com',
    telefono: '55 4821 9034',
    pet_name: 'Toby',
    pet_size: 'mediano',
    pet_avatar: '🐶',
    member_code: 'TOBY84',
    rol: 'admin',
    loyalty_cards: [
      {
        id: 'card-1',
        sellos_actuales: 5,
        meta_sellos: 8,
        total_compras: 5,
        premios_disponibles: 0,
        last_grass_renewal: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ]
  },
  {
    id: 'demo-user-2',
    nombre: 'Diego Hernández',
    email: 'diego@ejemplo.com',
    telefono: '55 9102 3341',
    pet_name: 'Canela',
    pet_size: 'chico',
    pet_avatar: '🐕',
    member_code: 'CANE22',
    rol: 'cliente',
    loyalty_cards: [
      {
        id: 'card-2',
        sellos_actuales: 7,
        meta_sellos: 8,
        total_compras: 7,
        premios_disponibles: 0,
        last_grass_renewal: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ]
  },
  {
    id: 'demo-user-3',
    nombre: 'Mariana López',
    email: 'mariana@ejemplo.com',
    telefono: '55 7734 1120',
    pet_name: 'Bruno',
    pet_size: 'grande',
    pet_avatar: '🦮',
    member_code: 'BRUN91',
    rol: 'cliente',
    loyalty_cards: [
      {
        id: 'card-3',
        sellos_actuales: 2,
        meta_sellos: 8,
        total_compras: 10,
        premios_disponibles: 1,
        last_grass_renewal: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ]
  }
];
