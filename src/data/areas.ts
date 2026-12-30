/**
 * The seven area pages. Each one groups zones from places.json. No imports of
 * values, so tests can load this file directly.
 *
 * Only write what we can stand behind: no hotel partnerships, no promise to
 * reach a room, no arrival times.
 */
import type { Text } from './packages';

export type Area = {
  id: string;
  slug: Text;
  name: Text;
  zones: string[];
  title: Text;
  metaDesc: Text;
  h1: Text;
  intro: Text;
  /** Package id and why it suits this area. */
  picks: { id: string; why: Text }[];
  questions: { q: Text; a: Text }[];
};

const tx = (en: string, es: string): Text => ({ en, es });

export const areas: Area[] = [
  {
    id: 'medano', slug: tx('medano-beach', 'playa-el-medano'), name: tx('Médano Beach', 'Playa El Médano'), zones: ['medano'],
    title: tx('Médano Beach Hotels: Cabo Arrival Packages', 'Hoteles en Playa El Médano: paquetes de llegada'),
    metaDesc: tx('Staying on or near Médano Beach? Find your hotel and the arrival packages that suit a few days on the sand.', '¿Te quedas en Playa El Médano o cerca? Encuentra tu hotel y los paquetes que van bien con unos días de arena.'),
    h1: tx('Staying at Médano Beach', 'Tu estancia en Playa El Médano'),
    intro: tx('This is the long beach beside the Cabo San Lucas marina, where most days start and end on the sand. Pack for the beach first and the room second.', 'Es la playa larga junto a la marina de Cabo San Lucas, donde casi todos los días empiezan y terminan en la arena. Primero piensa en la playa y después en el cuarto.'),
    picks: [
      { id: 'beach-bag', why: tx('Towels, sunscreen and water for a day you can walk to.', 'Toallas, protector y agua para un día de playa al que llegas caminando.') },
      { id: 'room-ready', why: tx('Works in any room, with or without a fridge.', 'Funciona en cualquier cuarto, con o sin refrigerador.') },
      { id: 'crew-kit', why: tx('For friends sharing a suite.', 'Para amigos que comparten suite.') },
    ],
    questions: [
      { q: tx('Can you bring it to me on the beach?', '¿Me lo pueden llevar a la playa?'), a: tx('We agree on a spot that is easy to find, usually your lobby or front desk. We do not hand packages over on the sand.', 'Acordamos un punto fácil de encontrar, casi siempre tu lobby o la recepción. No entregamos en la arena.') },
      { q: tx('My resort is all-inclusive. What makes sense?', 'Mi resort es todo incluido. ¿Qué me conviene?'), a: tx('Skip the drinks and look at Beach Bag or Room Ready. Ask your resort what it lets guests bring in before you order.', 'Deja las bebidas y mira Beach Bag o Room Ready. Antes de pedir, pregunta a tu resort qué te deja ingresar.') },
    ],
  },
  {
    id: 'san-jose', slug: tx('san-jose-del-cabo', 'san-jose-del-cabo'), name: tx('San José del Cabo', 'San José del Cabo'), zones: ['zona-hotelera-san-jose', 'centro-san-jose'],
    title: tx('San José del Cabo Hotels: Arrival Packages', 'Hoteles en San José del Cabo: paquetes de llegada'),
    metaDesc: tx('Arrival packages for the San José del Cabo hotel zone and the inns downtown. Find your hotel and see what fits.', 'Paquetes de llegada para la Zona Hotelera de San José del Cabo y los hoteles del centro. Encuentra el tuyo y mira qué te sirve.'),
    h1: tx('Staying in San José del Cabo', 'Tu estancia en San José del Cabo'),
    intro: tx('Two different stays share one name: resorts along the beach, and small inns on the streets around the old town. San José is also the closest town to the airport, so your first evening starts sooner.', 'Dos estancias distintas con el mismo nombre: resorts frente a la playa y hoteles pequeños en las calles del centro. San José es también la ciudad más cercana al aeropuerto, así que tu primera noche empieza antes.'),
    picks: [
      { id: 'late-landing', why: tx('For the evening flight, when you would rather not go back out.', 'Para el vuelo de la noche, cuando ya no quieres volver a salir.') },
      { id: 'little-travelers', why: tx('For families settling into a resort on the beach.', 'Para familias que llegan a un resort frente a la playa.') },
      { id: 'room-ready', why: tx('For small inns downtown, where the room may be just a room.', 'Para los hoteles pequeños del centro, donde el cuarto puede ser solo un cuarto.') },
    ],
    questions: [
      { q: tx('My inn downtown has no front desk at night. What happens?', 'Mi hotel del centro no tiene recepción de noche. ¿Qué pasa?'), a: tx('Tell us in the notes. We agree on a time when someone can receive it, or we meet you in person.', 'Dínoslo en las notas. Acordamos una hora en la que alguien lo reciba o te lo damos en persona.') },
      { q: tx('Is this the same as Puerto Los Cabos?', '¿Es lo mismo que Puerto Los Cabos?'), a: tx('No. Puerto Los Cabos is across the estuary, on the east side, and has its own page.', 'No. Puerto Los Cabos está del otro lado del estero, hacia el este, y tiene su propia página.') },
    ],
  },
  {
    id: 'marina', slug: tx('marina-downtown', 'marina-centro'), name: tx('Marina & Downtown Cabo', 'Marina y Centro de Cabo'), zones: ['marina-centro', 'pedregal'],
    title: tx('Cabo Marina & Downtown Hotels: Arrival Packages', 'Hoteles en la Marina y el Centro de Cabo: paquetes'),
    metaDesc: tx('Hotels around the Cabo San Lucas marina, downtown and Pedregal, with packages for a room, a crew or a day on a boat.', 'Hoteles en la marina de Cabo San Lucas, el centro y Pedregal, con paquetes para el cuarto, el grupo o un día en barco.'),
    h1: tx('Staying by the marina or downtown', 'Tu estancia en la marina o el centro'),
    intro: tx('You are in walking distance of the docks and the center of Cabo San Lucas. Hotels here run from hostels to a resort inside Pedregal, so check what your room has before you choose.', 'Estás a unos pasos de los muelles y del centro de Cabo San Lucas. Aquí hay desde hostales hasta un resort dentro de Pedregal, así que revisa qué tiene tu cuarto antes de elegir.'),
    picks: [
      { id: 'boat-day', why: tx('Ready for the morning you board.', 'Listo para la mañana en que subes al barco.') },
      { id: 'crew-kit', why: tx('Cups, drinks and snacks for the group.', 'Vasos, bebidas y botanas para el grupo.') },
      { id: 'minibar-swap', why: tx('If your room has a fridge and little in it.', 'Si tu cuarto tiene refrigerador y casi nada adentro.') },
    ],
    questions: [
      { q: tx('Can I collect it myself by the marina?', '¿Puedo recogerlo yo en la marina?'), a: tx('Yes. Choose “Marina pickup point” in your request. It is RMC Pharmacy, a pharmacy in our group, at Mercado Marina 11, open 24 hours. Wait for a person to confirm your package is ready before you go.', 'Sí. Elige «Punto de entrega en la marina» en tu solicitud. Es RMC Pharmacy, una farmacia de nuestro grupo, en Mercado Marina 11, abierta las 24 horas. Antes de ir, espera a que una persona te confirme que tu paquete está listo.') },
      { q: tx('Can I get Boat Day at the dock?', '¿Me pueden dar el Boat Day en el muelle?'), a: tx('Give us the marina, the name of the boat and your boarding time. A person confirms whether the dock works or whether we meet at your hotel.', 'Danos la marina, el nombre del barco y la hora de abordaje. Una persona confirma si se puede en el muelle o si nos vemos en tu hotel.') },
      { q: tx('I rented a house in Pedregal. Is that different?', 'Renté una casa en Pedregal. ¿Cambia algo?'), a: tx('Yes. It is a gated community, so we need the name on the rental and someone who can authorize the entry. With a kitchen, First Morning and Settle In also work.', 'Sí. Es una comunidad con acceso controlado: necesitamos el nombre de la reservación y alguien que autorice la entrada. Si hay cocina, también te sirven First Morning y Settle In.') },
    ],
  },
  {
    id: 'corridor', slug: tx('the-corridor', 'corredor-turistico'), name: tx('The Corridor', 'Corredor Turístico'), zones: ['cabo-bello-misiones', 'cabo-del-sol', 'corredor-chileno'],
    title: tx('Los Cabos Corridor Resorts: Arrival Packages', 'Resorts del Corredor Turístico: paquetes de llegada'),
    metaDesc: tx('From Cabo Bello and Misiones to Cabo del Sol and Chileno Bay: find your resort or villa and the packages that fit.', 'De Cabo Bello y Misiones a Cabo del Sol y Bahía Chileno: encuentra tu resort o villa y los paquetes que te sirven.'),
    h1: tx('Staying along the Corridor', 'Tu estancia en el Corredor Turístico'),
    intro: tx('Resorts and villa communities spread out along the highway from Cabo San Lucas toward San José, each behind its own entrance. Shops are a drive away, so it helps to have the basics there first.', 'Resorts y comunidades de villas repartidos sobre la carretera de Cabo San Lucas hacia San José, cada uno con su propia entrada. Las tiendas quedan a un trayecto en auto: conviene que lo básico ya esté ahí.'),
    picks: [
      { id: 'first-morning', why: tx('Breakfast in the villa before anyone needs the car.', 'Desayuno en la villa antes de que alguien necesite el auto.') },
      { id: 'settle-in', why: tx('For a week or more in a place with a kitchen.', 'Para una semana o más en un lugar con cocina.') },
      { id: 'room-ready', why: tx('For a resort room without a kitchen.', 'Para un cuarto de resort sin cocina.') },
      { id: 'golf-day', why: tx('For a tee time at one of the courses along the way.', 'Para una salida en alguno de los campos de la zona.') },
    ],
    questions: [
      { q: tx('My villa is behind a gate. What do you need?', 'Mi villa está en una comunidad con caseta. ¿Qué necesitan?'), a: tx('The name of the community, the unit, the name on the reservation and a contact who can authorize the entry.', 'El nombre de la comunidad, la unidad, el nombre de la reservación y un contacto que autorice la entrada.') },
      { q: tx('How do I know if my unit has a kitchen?', '¿Cómo sé si mi unidad tiene cocina?'), a: tx('Many resorts here have both rooms and residences. Your confirmation usually says it. If not, choose “Not sure” and we check with you.', 'Muchos resorts de aquí tienen cuartos y residencias. Tu confirmación suele decirlo. Si no, elige «No sé» y lo revisamos contigo.') },
    ],
  },
  {
    id: 'palmilla', slug: tx('palmilla-costa-azul', 'palmilla-costa-azul'), name: tx('Cabo Real, Palmilla & Costa Azul', 'Cabo Real, Palmilla y Costa Azul'), zones: ['palmilla', 'costa-azul'],
    title: tx('Cabo Real, Palmilla & Costa Azul: Arrival Packages', 'Cabo Real, Palmilla y Costa Azul: paquetes de llegada'),
    metaDesc: tx('Resorts at Cabo Real and Palmilla and the surf hotels of Costa Azul, with packages for two, for golf or for a wedding group.', 'Resorts de Cabo Real y Palmilla y los hoteles de surf de Costa Azul, con paquetes para dos, para golf o para un grupo de boda.'),
    h1: tx('Staying at Cabo Real, Palmilla or Costa Azul', 'Tu estancia en Cabo Real, Palmilla o Costa Azul'),
    intro: tx('The San José end of the Corridor: large resorts and golf at Cabo Real and Palmilla, then the surf beaches of Costa Azul. Groups often split across two or three hotels here.', 'El lado de San José del Corredor: resorts grandes y golf en Cabo Real y Palmilla, y luego las playas de surf de Costa Azul. Aquí los grupos suelen repartirse en dos o tres hoteles.'),
    picks: [
      { id: 'welcome-bags', why: tx('One bag per guest, sorted by hotel if your group is split.', 'Una bolsa por invitado, separadas por hotel si tu grupo está repartido.') },
      { id: 'golf-day', why: tx('For four players with an early start.', 'Para cuatro jugadores que salen temprano.') },
      { id: 'beach-bag', why: tx('For a day at Palmilla or Costa Azul.', 'Para un día en Palmilla o Costa Azul.') },
    ],
    questions: [
      { q: tx('Our guests are in several hotels. Can you split the bags?', 'Nuestros invitados están en varios hoteles. ¿Pueden repartir las bolsas?'), a: tx('Send us the list with each name and hotel. We confirm the drop-offs and their cost before you pay.', 'Mándanos la lista con cada nombre y hotel. Te confirmamos las entregas y su costo antes de que pagues.') },
      { q: tx('Will the hotel put the bags in the rooms?', '¿El hotel sube las bolsas a los cuartos?'), a: tx('That is up to each hotel, and some charge for it. Ask your coordinator there. We hand them over at the lobby or front desk.', 'Lo decide cada hotel y algunos lo cobran. Pregunta a tu coordinador. Nosotros las entregamos en el lobby o la recepción.') },
    ],
  },
  {
    id: 'pacific', slug: tx('pacific-side', 'lado-pacifico'), name: tx('Pacific Side', 'Lado Pacífico'), zones: ['pacifico-sunset', 'diamante-quivira'],
    title: tx('Cabo Pacific Side Resorts: Arrival Packages', 'Resorts del Lado Pacífico de Cabo: paquetes de llegada'),
    metaDesc: tx('Sunset Beach, Quivira, Diamante and the resorts on the Pacific: find yours and the packages that suit staying in.', 'Sunset Beach, Quivira, Diamante y los resorts del Pacífico: encuentra el tuyo y los paquetes para quien prefiere no salir.'),
    h1: tx('Staying on the Pacific side', 'Tu estancia en el Lado Pacífico'),
    intro: tx('Big sunsets, golf and wide open beach. The surf is strong on this side, so ask your resort before you swim. Many resorts are well out of town, and guests tend to stay in.', 'Grandes atardeceres, golf y playa abierta. De este lado el mar es fuerte: pregunta a tu resort antes de meterte. Muchos resorts están lejos del centro y la gente suele quedarse ahí.'),
    picks: [
      { id: 'minibar-swap', why: tx('For sunset on the terrace instead of a trip into town.', 'Para ver el atardecer en la terraza en vez de ir al centro.') },
      { id: 'golf-day', why: tx('For a foursome playing close to the resort.', 'Para cuatro que juegan cerca del resort.') },
      { id: 'mid-stay-refresh', why: tx('For longer stays in a residence with a kitchen.', 'Para estancias largas en una residencia con cocina.') },
    ],
    questions: [
      { q: tx('Is my resort too far out?', '¿Mi resort está demasiado lejos?'), a: tx('No. We come out to Diamante and Quivira too. A person confirms the time, the place and the full total before you pay.', 'No. También vamos a Diamante y Quivira. Una persona te confirma la hora, el punto y el total completo antes de que pagues.') },
      { q: tx('Solmar and Pueblo Bonito have several properties. Which one do I pick?', 'Solmar y Pueblo Bonito tienen varias propiedades. ¿Cuál elijo?'), a: tx('Use the full name on your reservation. Some are on this side and others are at Médano Beach, so the right one saves a wrong trip.', 'Usa el nombre completo de tu reservación. Unas están de este lado y otras en Playa El Médano, así evitamos ir a la equivocada.') },
    ],
  },
  {
    id: 'puerto', slug: tx('puerto-los-cabos', 'puerto-los-cabos'), name: tx('Puerto Los Cabos', 'Puerto Los Cabos'), zones: ['puerto-los-cabos'],
    title: tx('Puerto Los Cabos Hotels: Arrival Packages', 'Hoteles en Puerto Los Cabos: paquetes de llegada'),
    metaDesc: tx('Resorts and small hotels around the Puerto Los Cabos marina and La Playita, with packages for quiet stays and boat days.', 'Resorts y hoteles pequeños alrededor de la marina de Puerto Los Cabos y La Playita, con paquetes para descansar o salir en barco.'),
    h1: tx('Staying at Puerto Los Cabos', 'Tu estancia en Puerto Los Cabos'),
    intro: tx('A marina, golf and a handful of resorts east of San José, next to the village of La Playita. It is quiet, and that is the point.', 'Una marina, golf y unos cuantos resorts al este de San José, junto al pueblo de La Playita. Es tranquilo, y de eso se trata.'),
    picks: [
      { id: 'boat-day', why: tx('For boats leaving from this marina.', 'Para barcos que salen de esta marina.') },
      { id: 'late-landing', why: tx('For the night you arrive after dinner.', 'Para la noche en que llegas después de la cena.') },
      { id: 'room-ready', why: tx('The basics, so you do not have to leave.', 'Lo básico, para que no tengas que salir.') },
    ],
    questions: [
      { q: tx('My boat leaves from “the marina”. Which one?', 'Mi barco sale de «la marina». ¿De cuál?'), a: tx('There are two: Cabo San Lucas and Puerto Los Cabos. They are at opposite ends of Los Cabos, so check with your captain and write it in the notes.', 'Hay dos: Cabo San Lucas y Puerto Los Cabos. Están en extremos opuestos de Los Cabos, así que confírmalo con tu capitán y escríbelo en las notas.') },
      { q: tx('Do you work with my resort?', '¿Trabajan con mi resort?'), a: tx('No. We are independent. We bring your package to the lobby, front desk or a spot we agree on, under your resort’s rules.', 'No. Somos independientes. Llevamos tu paquete al lobby, la recepción o un punto acordado, según las reglas de tu resort.') },
    ],
  },
];

export const getAreaBySlug = (lang: 'en' | 'es', slug: string) => areas.find((a) => a.slug[lang] === slug);
