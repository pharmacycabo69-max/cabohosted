/**
 * The 13 packages: contents, sizes, prices and the rules that decide where
 * each one works. No imports, so tests can load this file directly.
 *
 * Prices are USD for the package only. Getting it to the guest is shown as a
 * separate line (see `quote`). This repository is public: never add product
 * costs, packing costs or margins here.
 */
export type Lang = 'en' | 'es';
export type Text = Record<Lang, string>;
export type PlaceType = 'hotel' | 'villa' | 'condo' | 'yacht';
export type Audience = 'couple' | 'family' | 'friends' | 'wedding' | 'business';
export type Answer = 'yes' | 'no' | 'unsure';

export type Item = { qty: number; name: Text };
export type Size = {
  id: string;
  label: Text;
  price: number;
  items: Item[];
  /** Present only when the standard version has alcohol. */
  alcoholFree?: { price: number; items: Item[] };
};
export type Package = {
  id: string;
  name: string;
  line: 'hotel' | 'group' | 'villa';
  promise: Text;
  description: Text;
  /** Search title and description. Keep out the terms reserved for sister sites. */
  title: Text;
  places: PlaceType[];
  audiences: Audience[];
  needs?: 'kitchen' | 'fridge';
  leadHours: number;
  /** Sold per unit with a minimum order (Welcome Bags). */
  minUnits?: number;
  sizes: Size[];
  extras: Text[];
  notes: Text[];
};

export const HANDOFF_FEE = 35;
export const FREE_HANDOFF_FROM = 200;
/** Collecting at the marina pickup point instead of a drop-off. */
export const PICKUP_FEE = 0;
export const ALCOHOL_HOURS = '8:00 AM – 10:00 PM';

const tx = (en: string, es: string): Text => ({ en, es });
const it = (qty: number, en: string, es: string): Item => ({ qty, name: tx(en, es) });

const water1L = (n: number) => it(n, 'Bonafont water, 1 L', 'Agua Bonafont, 1 L');
const water15 = (n: number) => it(n, 'Bonafont water, 1.5 L', 'Agua Bonafont, 1.5 L');
const electrolit = (n: number) => it(n, 'Electrolit electrolyte drink, 625 ml', 'Electrolit, 625 ml');
const peanuts = (n: number) => it(n, 'Mafer salted peanuts, 180 g', 'Cacahuates Mafer salados, 180 g');
const chips = (n: number) => it(n, "Chip's sea salt potato chips, 160 g", "Papas Chip's con sal de mar, 160 g");
const spf = (n: number) => it(n, 'Hawaiian Tropic SPF 50+ sunscreen, 240 ml', 'Protector solar Hawaiian Tropic SPF 50+, 240 ml');
const bars = () => it(1, 'Nature Valley granola bars, box of 6', 'Barras Nature Valley, caja con 6');
const corona = (n: number) => it(n, 'Corona Extra beer, bottle', 'Cerveza Corona Extra, botella');
const wine = (n: number) => it(n, 'Sangre de Toro red wine, 187 ml', 'Vino tinto Sangre de Toro, 187 ml');
const topo = (n: number) => it(n, 'Topo Chico mineral water', 'Agua mineral Topo Chico');
const lacroix = (n: number) => it(n, 'LaCroix sparkling water, 355 ml', 'Agua con gas LaCroix, 355 ml');
const babybel = (n: number) => it(n, 'Babybel mini cheeses', 'Quesos Babybel mini');
const towel = (n: number) => it(n, 'Sun Bum beach towel', 'Toalla de playa Sun Bum');
const afterSun = () => it(1, 'Hawaiian Tropic after sun gel, 7 oz', 'Gel after sun Hawaiian Tropic, 7 oz');
const bananas = (n: number) => it(n, 'Bananas', 'Plátanos');
const oreo = () => it(1, 'Oreo cookies multipack, 252 g', 'Galletas Oreo, multiempaque de 252 g');
const ice = (n: number) => it(n, 'Bag of ice', 'Bolsa de hielo');
const cups = (n: number) => it(n, 'Disposable cups', 'Vasos desechables');
const guac = (n: number) => it(n, 'Fresh guacamole, 1 pint', 'Guacamole fresco, 1 pinta');
const turkey = (n: number) => it(n, 'San Rafael turkey breast, 250 g', 'Pechuga de pavo San Rafael, 250 g');
const salad = (n: number) => it(n, 'Italian salad kit, 300 g', 'Ensalada italiana en kit, 300 g');
const pita = (n: number) => it(n, 'Pita bread, pack', 'Pan pita, paquete');
const coffee = (n: number) => it(n, 'Nescafé Clásico instant coffee, 120 g', 'Café soluble Nescafé Clásico, 120 g');
const juice = (n: number) => it(n, 'Orange juice, 1 L', 'Jugo de naranja, 1 L');
const eggs = (n: number) => it(n, 'Eggs', 'Huevos');
const bread = (n: number) => it(n, 'Sourdough bread, loaf', 'Pan de masa madre, pieza');
const pineapple = (n: number) => it(n, 'Pineapple', 'Piña');
const jam = () => it(1, 'Strawberry guava jam, 270 g', 'Mermelada de fresa con guayaba, 270 g');
const milk1 = (n: number) => it(n, 'Light milk, 1 L', 'Leche light, 1 L');
const milk2 = (n: number) => it(n, 'Whole milk, 1.89 L', 'Leche entera, 1.89 L');
const avocado = (n: number) => it(n, 'Avocados', 'Aguacates');
const tomato = (n: number) => it(n, 'Tomatoes', 'Jitomates');
const salt = () => it(1, 'Salt, 1 kg', 'Sal, 1 kg');
const cereal = (n: number) => it(n, "Kellogg's Corn Flakes, 385 g", "Corn Flakes de Kellogg's, 385 g");
const towels = (n: number) => it(n, 'Kitchen paper towels, 2-pack', 'Papel de cocina, paquete de 2');
const detergent = () => it(1, 'Liquid laundry detergent, 830 ml', 'Detergente líquido para ropa, 830 ml');
const balm = (n: number) => it(n, 'Carmex lip balm', 'Bálsamo labial Carmex');
const people = (n: number) => tx(`${n} people`, `${n} personas`);

const xWater = tx('More water', 'Más agua');
const xIce = tx('Bag of ice', 'Bolsa de hielo');
const xSpf = tx('Extra sunscreen', 'Protector solar extra');
const xAfter = tx('After sun gel', 'Gel after sun');
const xElec = tx('More electrolyte drinks', 'Más Electrolit');
const xSnacks = tx('More snacks', 'Más botanas');

const nCooler = tx('A cooler is not included. Tell us if your group has one.', 'No incluye hielera. Dinos si tu grupo tiene una.');
const nKitchen = tx('Made for places with a kitchen.', 'Pensado para lugares con cocina.');

export const packages: Package[] = [
  {
    id: 'room-ready', name: 'Room Ready', line: 'hotel',
    promise: tx('The things you would look for on your first night.', 'Lo que buscarías la primera noche.'),
    description: tx('Water, electrolytes, snacks and sunscreen, packed for a hotel room. No kitchen or fridge needed.', 'Agua, electrolitos, botanas y protector solar, armado para un cuarto de hotel. No necesita cocina ni refrigerador.'),
    title: tx('Hotel Room Packages in Cabo: Room Ready', 'Paquetes para tu cuarto de hotel en Cabo: Room Ready'),
    places: ['hotel', 'villa', 'condo'], audiences: ['couple', 'family', 'friends', 'business'], leadHours: 24,
    sizes: [
      { id: '2', label: people(2), price: 59, items: [water1L(6), electrolit(2), peanuts(1), chips(1), spf(1)] },
      { id: '4', label: people(4), price: 89, items: [water1L(12), electrolit(4), peanuts(2), chips(2), bars(), spf(1)] },
    ],
    extras: [xWater, xElec, xAfter], notes: [],
  },
  {
    id: 'minibar-swap', name: 'Minibar Swap', line: 'hotel',
    promise: tx('Your own minibar, chosen before you land.', 'Tu propio minibar, elegido antes de aterrizar.'),
    description: tx('Drinks and snacks in room-size portions, with or without alcohol.', 'Bebidas y botanas en tamaño de habitación, con o sin alcohol.'),
    title: tx('Minibar Swap: Room-Size Drinks & Snacks in Cabo', 'Minibar Swap: bebidas y botanas para tu cuarto en Cabo'),
    places: ['hotel'], audiences: ['couple', 'friends', 'business'], needs: 'fridge', leadHours: 24,
    sizes: [
      { id: '2', label: people(2), price: 69, items: [corona(6), wine(2), topo(2), electrolit(2), peanuts(1), chips(1), babybel(6)],
        alcoholFree: { price: 69, items: [lacroix(8), topo(4), electrolit(2), peanuts(1), chips(1), babybel(6)] } },
      { id: '4', label: people(4), price: 114, items: [corona(12), wine(4), topo(4), electrolit(2), peanuts(2), chips(2), babybel(6)],
        alcoholFree: { price: 104, items: [lacroix(16), topo(6), electrolit(2), peanuts(2), chips(2), babybel(6)] } },
    ],
    extras: [xSnacks, xElec, xIce], notes: [tx('You need a fridge in the room.', 'Necesitas refrigerador en el cuarto.')],
  },
  {
    id: 'beach-bag', name: 'Beach Bag', line: 'hotel',
    promise: tx('Go straight from check-in to the sand.', 'Del check-in directo a la arena.'),
    description: tx('Towels to keep, sunscreen, after sun, water and snacks.', 'Toallas que te quedas, protector solar, after sun, agua y botanas.'),
    title: tx('Cabo Beach Bag for Two or Four', 'Beach Bag en Cabo para dos o cuatro'),
    places: ['hotel', 'villa', 'condo'], audiences: ['couple', 'family', 'friends'], leadHours: 48,
    sizes: [
      { id: '2', label: people(2), price: 169, items: [towel(2), spf(1), afterSun(), water1L(6), peanuts(1), chips(1)] },
      { id: '4', label: people(4), price: 309, items: [towel(4), spf(2), afterSun(), water1L(6), peanuts(2), chips(2), bars()] },
    ],
    extras: [xWater, xSpf, xElec], notes: [tx('The towels are yours to keep.', 'Las toallas son tuyas.')],
  },
  {
    id: 'late-landing', name: 'Late Landing', line: 'hotel',
    promise: tx('A light dinner is waiting, however late you land.', 'Una cena ligera te espera, aunque llegues tarde.'),
    description: tx('Salads, turkey, pita, cheese, fruit and water for the night the kitchen is closed.', 'Ensaladas, pavo, pan pita, queso, fruta y agua para cuando la cocina del hotel ya cerró.'),
    title: tx('Late Landing: A Light Arrival Dinner Kit in Cabo', 'Late Landing: cena ligera para llegar tarde a Cabo'),
    places: ['hotel', 'villa', 'condo'], audiences: ['couple', 'family', 'friends', 'business'], leadHours: 24,
    sizes: [
      { id: '2', label: people(2), price: 49, items: [salad(2), turkey(1), pita(1), babybel(6), bananas(6), water1L(6), oreo()] },
      { id: '4', label: people(4), price: 74, items: [salad(4), turkey(2), pita(2), babybel(12), bananas(6), water1L(6), oreo()] },
    ],
    extras: [xWater, xElec, xSnacks],
    notes: [tx('This is fresh food. We hand it to you in person, or you need a fridge.', 'Es comida fresca. Te la damos en persona o necesitas refrigerador.')],
  },
  {
    id: 'little-travelers', name: 'Little Travelers', line: 'hotel',
    promise: tx('Leave the diapers out of the suitcase.', 'Deja los pañales fuera de la maleta.'),
    description: tx('Three days of baby basics and small snacks for one child.', 'Tres días de básicos para bebé y botanas pequeñas para un niño.'),
    title: tx('Cabo Family Arrival Kit: Little Travelers', 'Kit de llegada para familias en Cabo: Little Travelers'),
    places: ['hotel', 'villa', 'condo'], audiences: ['family'], leadHours: 24,
    sizes: [
      { id: '1', label: tx('1 child, 3 days', '1 niño, 3 días'), price: 94, items: [
        it(32, 'Huggies diapers', 'Pañales Huggies'), it(1, 'Huggies wipes, pack', 'Toallitas Huggies, paquete'),
        it(1, 'Mustela diaper cream, 100 ml', 'Crema para pañal Mustela, 100 ml'), it(1, 'Serenity Kids organic puffs, 1.5 oz', 'Puffs orgánicos Serenity Kids, 1.5 oz'),
        it(4, 'Honest Kids organic juice, 6 fl oz', 'Jugo orgánico Honest Kids, 6 fl oz'), bananas(6), oreo()] },
    ],
    extras: [xWater, xSpf],
    notes: [tx("Tell us your child's age and diaper size in the notes.", 'Escribe en las notas la edad de tu hijo y la talla de pañal.')],
  },
  {
    id: 'lost-luggage', name: 'Lost Luggage', line: 'hotel',
    promise: tx('Your bag is late. You do not have to feel it.', 'Tu maleta viene tarde. Que no se note.'),
    description: tx('Toiletries for 48 hours while the airline finds your suitcase.', 'Artículos de aseo para 48 horas mientras la aerolínea encuentra tu maleta.'),
    title: tx('Lost Luggage Kit in Cabo: 48 Hours of Basics', 'Kit para maleta perdida en Cabo: básicos para 48 horas'),
    places: ['hotel', 'villa', 'condo'], audiences: ['couple', 'family', 'friends', 'wedding', 'business'], leadHours: 0,
    sizes: ([1, 2] as const).map((n) => ({
      id: String(n), label: n === 1 ? tx('1 person', '1 persona') : people(2), price: n === 1 ? 49 : 69,
      items: [it(2, 'Colgate toothbrush', 'Cepillo de dientes Colgate'), it(1, 'Colgate toothpaste, 150 ml', 'Pasta de dientes Colgate, 150 ml'),
        it(n, 'Dove deodorant', 'Desodorante Dove'), it(1, 'Pantene shampoo', 'Shampoo Pantene'), it(1, 'Pantene conditioner', 'Acondicionador Pantene'),
        it(n, 'Gillette disposable razor', 'Rastrillo desechable Gillette'), balm(n)],
    })),
    extras: [xSpf, xWater, xElec],
    notes: [tx('Clothes are not included.', 'No incluye ropa.'), tx('Same day only if we confirm it with you.', 'El mismo día solo si te lo confirmamos.')],
  },
  {
    id: 'welcome-bags', name: 'Welcome Bags', line: 'group',
    promise: tx('One bag per guest, with their name on it.', 'Una bolsa por invitado, con su nombre.'),
    description: tx('Welcome bags for groups, companies and wedding guests, ready before they check in.', 'Bolsas de bienvenida para grupos, empresas e invitados de boda, listas antes del check-in.'),
    title: tx('Cabo Welcome Bags for Groups, From 10 Bags', 'Bolsas de bienvenida en Cabo para grupos, desde 10'),
    places: ['hotel', 'villa', 'condo'], audiences: ['wedding', 'business', 'friends'], leadHours: 168, minUnits: 10,
    sizes: [
      { id: 'classic', label: tx('Classic, per person', 'Classic, por persona'), price: 24, items: [
        it(1, 'Crystal Geyser water, 500 ml', 'Agua Crystal Geyser, 500 ml'), electrolit(1), peanuts(1), it(1, 'Doritos Dinamita, 50 g', 'Doritos Dinamita, 50 g'), balm(1)] },
      { id: 'plus', label: tx('Plus, per person', 'Plus, por persona'), price: 59, items: [
        it(1, 'Crystal Geyser water, 500 ml', 'Agua Crystal Geyser, 500 ml'), electrolit(1), peanuts(1), it(1, 'Doritos Dinamita, 50 g', 'Doritos Dinamita, 50 g'), balm(1),
        it(1, 'Hawaiian Tropic face sunscreen SPF 30, 50 ml', 'Protector facial Hawaiian Tropic FPS 30, 50 ml'), it(1, 'Tequila Tradicional, 200 ml', 'Tequila Tradicional, 200 ml')],
        alcoholFree: { price: 49, items: [
          it(1, 'Crystal Geyser water, 500 ml', 'Agua Crystal Geyser, 500 ml'), electrolit(1), peanuts(1), it(1, 'Doritos Dinamita, 50 g', 'Doritos Dinamita, 50 g'), balm(1),
          it(1, 'Hawaiian Tropic face sunscreen SPF 30, 50 ml', 'Protector facial Hawaiian Tropic FPS 30, 50 ml'), topo(1)] } },
    ],
    extras: [xAfter, xElec],
    notes: [tx('Send us the guest list so every bag carries a name.', 'Mándanos la lista de invitados para que cada bolsa lleve un nombre.')],
  },
  {
    id: 'crew-kit', name: 'Crew Kit', line: 'group',
    promise: tx('The first round is already sorted.', 'La primera ronda ya está resuelta.'),
    description: tx('Drinks, ice, cups, snacks and electrolytes for the whole crew.', 'Bebidas, hielo, vasos, botanas y electrolitos para todo el grupo.'),
    title: tx('Cabo Group Trip Packages: Crew Kit', 'Paquetes para viajes en grupo en Cabo: Crew Kit'),
    places: ['hotel', 'villa', 'condo', 'yacht'], audiences: ['friends', 'wedding'], leadHours: 24,
    sizes: [
      { id: '6', label: people(6), price: 129, items: [corona(12), lacroix(8), electrolit(6), ice(3), cups(20), chips(3), guac(1)],
        alcoholFree: { price: 119, items: [lacroix(16), electrolit(6), ice(3), cups(20), chips(3), guac(1)] } },
      { id: '12', label: people(12), price: 234, items: [corona(24), lacroix(16), electrolit(12), ice(5), cups(40), chips(5), guac(2)],
        alcoholFree: { price: 219, items: [lacroix(32), electrolit(12), ice(5), cups(40), chips(5), guac(2)] } },
    ],
    extras: [xIce, xWater, xSnacks], notes: [nCooler],
  },
  {
    id: 'golf-day', name: 'Golf Day', line: 'group',
    promise: tx('Everything for the cart before the first tee.', 'Todo para el carrito antes del primer hoyo.'),
    description: tx('Golf balls, drinks, sunscreen and snacks for a foursome.', 'Pelotas, bebidas, protector solar y botanas para cuatro jugadores.'),
    title: tx('Cabo Golf Day Kit for a Foursome', 'Kit de golf en Cabo para cuatro jugadores'),
    places: ['hotel', 'villa', 'condo'], audiences: ['friends', 'business'], leadHours: 24,
    sizes: [
      { id: '4', label: tx('4 players', '4 jugadores'), price: 159, items: [it(24, 'Kirkland golf balls', 'Pelotas de golf Kirkland'), corona(12), electrolit(4), water1L(6), ice(1), bars(), peanuts(2), spf(1)],
        alcoholFree: { price: 149, items: [it(24, 'Kirkland golf balls', 'Pelotas de golf Kirkland'), lacroix(8), electrolit(4), water1L(6), ice(1), bars(), peanuts(2), spf(1)] } },
    ],
    extras: [xIce, xSpf, xWater],
    notes: [nCooler, tx('Ask your course if you may bring your own drinks.', 'Pregunta a tu campo si puedes llevar tus bebidas.')],
  },
  {
    id: 'boat-day', name: 'Boat Day', line: 'group',
    promise: tx('Step on board with your hands free.', 'Sube a bordo con las manos libres.'),
    description: tx('Drinks, water, ice, snacks and sunscreen for a day on the water.', 'Bebidas, agua, hielo, botanas y protector solar para un día en el mar.'),
    title: tx('Cabo Boat Day Kit for Six', 'Kit para un día en barco en Cabo, para seis'),
    places: ['hotel', 'villa', 'condo', 'yacht'], audiences: ['friends', 'family', 'wedding'], leadHours: 24,
    sizes: [
      { id: '6', label: people(6), price: 124, items: [corona(12), lacroix(8), water1L(12), ice(3), cups(20), chips(3), peanuts(2), spf(1)],
        alcoholFree: { price: 114, items: [lacroix(16), water1L(12), ice(3), cups(20), chips(3), peanuts(2), spf(1)] } },
    ],
    extras: [xIce, xAfter, xElec],
    notes: [nCooler, tx('Ask your captain what you may bring on board.', 'Pregunta a tu capitán qué puedes subir a bordo.')],
  },
  {
    id: 'first-morning', name: 'First Morning', line: 'villa',
    promise: tx('Wake up to breakfast, not to errands.', 'Despierta con desayuno, no con pendientes.'),
    description: tx('Coffee, fruit, bread, juice and eggs for your first morning at the villa.', 'Café, fruta, pan, jugo y huevos para tu primera mañana en la villa.'),
    title: tx('First Morning: Breakfast Basics for Your Cabo Villa', 'First Morning: desayuno listo en tu villa en Cabo'),
    places: ['hotel', 'villa', 'condo'], audiences: ['couple', 'family', 'friends'], needs: 'kitchen', leadHours: 24,
    sizes: [
      { id: '2', label: people(2), price: 49, items: [coffee(1), milk1(1), juice(1), eggs(12), bread(1), bananas(6), pineapple(1), jam()] },
      { id: '6', label: people(6), price: 74, items: [coffee(1), milk1(2), juice(2), eggs(30), bread(2), bananas(12), pineapple(2), jam()] },
    ],
    extras: [xWater, xSnacks], notes: [nKitchen],
  },
  {
    id: 'settle-in', name: 'Settle In', line: 'villa',
    promise: tx('Open the kitchen and find it lived in.', 'Abre la cocina y encuentra todo en su lugar.'),
    description: tx('Kitchen and home basics to start a stay of seven nights or more.', 'Básicos de cocina y casa para empezar una estancia de siete noches o más.'),
    title: tx('Settle In: Basics for a Week or More in Cabo', 'Settle In: básicos para una semana o más en Cabo'),
    places: ['hotel', 'villa', 'condo'], audiences: ['family', 'friends', 'business'], needs: 'kitchen', leadHours: 48,
    sizes: [
      { id: '4', label: people(4), price: 169, items: [water15(12), coffee(1), milk2(2), eggs(30), bread(2), juice(2), bananas(12), pineapple(1), turkey(2), tomato(6), avocado(6), salt(), cereal(1), towels(1), detergent(), peanuts(2), chips(2)] },
      { id: '8', label: people(8), price: 319, items: [water15(24), coffee(2), milk2(4), eggs(60), bread(4), juice(4), bananas(24), pineapple(2), turkey(4), tomato(12), avocado(10), salt(), cereal(2), towels(2), detergent(), peanuts(4), chips(4)] },
    ],
    extras: [xWater, xSnacks, xSpf], notes: [nKitchen],
  },
  {
    id: 'mid-stay-refresh', name: 'Mid-Stay Refresh', line: 'villa',
    promise: tx('Halfway through, and nothing has run out.', 'A media estancia y nada se ha acabado.'),
    description: tx('A top-up of water, fruit, bread, eggs and other basics.', 'Una reposición de agua, fruta, pan, huevo y otros básicos.'),
    title: tx('Mid-Stay Refresh: A Top-Up for Your Cabo Stay', 'Mid-Stay Refresh: reposición a media estancia en Cabo'),
    places: ['hotel', 'villa', 'condo'], audiences: ['family', 'friends', 'business'], needs: 'kitchen', leadHours: 24,
    sizes: [
      { id: '4', label: people(4), price: 94, items: [water15(6), milk2(1), eggs(30), bread(1), juice(2), bananas(12), pineapple(1), turkey(1), avocado(4), towels(1), chips(2)] },
    ],
    extras: [xWater, xSnacks, xElec], notes: [nKitchen],
  },
];

export const getPackage = (id: string) => packages.find((p) => p.id === id);
export const fromPrice = (p: Package) => Math.min(...p.sizes.flatMap((s) => [s.price, s.alcoholFree?.price ?? s.price]));

/** Can this package be offered here? `ask` means we need the guest's answer first. */
export function fits(p: Package, place: PlaceType, has: { kitchen?: Answer; fridge?: Answer } = {}): 'yes' | 'ask' | 'no' {
  if (!p.places.includes(place)) return 'no';
  if (!p.needs) return 'yes';
  const answer = has[p.needs];
  if (answer === 'no') return 'no';
  return answer === 'yes' ? 'yes' : 'ask';
}

const RANK: Record<Audience, string[]> = {
  couple: ['minibar-swap', 'beach-bag', 'room-ready', 'late-landing'],
  family: ['little-travelers', 'room-ready', 'beach-bag', 'late-landing'],
  friends: ['crew-kit', 'beach-bag', 'boat-day', 'golf-day', 'minibar-swap'],
  wedding: ['welcome-bags', 'crew-kit', 'boat-day', 'lost-luggage'],
  business: ['welcome-bags', 'room-ready', 'minibar-swap', 'golf-day', 'late-landing'],
};

/** Up to five packages that work for this stay, best first. `tooSoon` are the ones the date rules out. */
export function recommend(stay: { type: PlaceType; group: Audience; date: string; kitchen?: Answer; fridge?: Answer }, now = new Date()) {
  const { type, group, date, kitchen, fridge } = stay;
  // Hotel rooms rarely have a kitchen, so those packages wait for a clear yes.
  const hasKitchen = kitchen === 'yes' || (type !== 'hotel' && kitchen !== 'no');
  const order = [...(hasKitchen ? ['first-morning', 'settle-in'] : []), ...RANK[group]];
  const rank = (p: Package) => (order.includes(p.id) ? order.indexOf(p.id) : order.length);
  const works = packages
    .filter((p) => fits(p, type, { kitchen, fridge }) !== 'no' && (p.needs !== 'kitchen' || hasKitchen))
    .filter((p) => type === 'yacht' || p.audiences.includes(group))
    .sort((a, b) => rank(a) - rank(b));
  const inTime = works.filter((p) => earliestDate(p, now) <= date);
  // Nobody plans to lose a suitcase: only show that kit for arrivals within two days.
  const soon = earliestDate(getPackage('settle-in')!, now) >= date;
  const planned = inTime.filter((p) => soon || p.id !== 'lost-luggage');
  return { picks: planned.slice(0, 5), tooSoon: works.filter((p) => !inTime.includes(p)) };
}

export type Quote = { unit: number; units: number; subtotal: number; handoff: number; total: number; hasAlcohol: boolean; items: Item[]; size: Size };

/** The only place a total is calculated. The page and the server both use it. */
export function quote(p: Package, sizeId: string, alcoholFree: boolean, units = 1, pickup = false): Quote | null {
  const size = p.sizes.find((s) => s.id === sizeId);
  const min = p.minUnits ?? 1;
  const max = p.minUnits ? 500 : 1;
  if (!size || !Number.isInteger(units) || units < min || units > max) return null;
  const version = alcoholFree && size.alcoholFree ? size.alcoholFree : size;
  const subtotal = version.price * units;
  const handoff = pickup ? PICKUP_FEE : subtotal >= FREE_HANDOFF_FROM ? 0 : HANDOFF_FEE;
  return { unit: version.price, units, subtotal, handoff, total: subtotal + handoff, hasAlcohol: version === size && !!size.alcoholFree, items: version.items, size };
}

/** First arrival date we can accept, as YYYY-MM-DD in Los Cabos time. */
export function earliestDate(p: Package, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mazatlan' }).format(new Date(now.getTime() + p.leadHours * 3_600_000));
}
