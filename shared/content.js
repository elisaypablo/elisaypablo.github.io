// All the wedding content, written once and shared by the three prototypes.
// Anything still unknown is null and shows as "por confirmar". Phone, bank account and guests are invented.
// Places, routes and prices were looked up on 2026-10-03; times and prices are approximate.
window.WEDDING = {
  couple: { names: ["Elisa", "Pablo"] },
  date: "2027-06-19",
  town: "El Puerto de Santa María",
  region: "Cádiz",

  venues: [
    {
      id: "iglesia",
      role: "Ceremonia",
      name: "Iglesia de los Jesuitas",
      // One line each, then the town: the cards set them one under the other.
      address: ["Parroquia de San Francisco", "Calle San Francisco, 27"],
      town: "El Puerto de Santa María",
      time: "18:00",
      mapsUrl: "https://maps.app.goo.gl/c4S36PhNR4nh9tQX9",
      parking: "El aparcamiento público más cercano es el de la plaza de Elías Ahuja, junto a la plaza de toros, a unos 6 minutos andando.",
    },
    {
      id: "dehesa",
      role: "Celebración",
      name: "Dehesa Bolaños",
      address: ["Carretera CA-3113, km 13", "Camino de Dehesa de Bolaños"],
      town: "Jerez de la Frontera",
      time: null,
      mapsUrl: "https://maps.app.goo.gl/2mMuKthanithWDrLA",
      parking: "La finca tiene aparcamiento propio.",
    },
  ],
  transfer: "De la iglesia a la finca hay unos 18 km: entre 20 y 30 minutos en coche.",

  // From the couple, 2026-12-09: guests at the church at 18:00, mass at 18:30 "en principio".
  // note shows next to the time; the rest of the times are still null.
  schedule: [
    { time: "18:00", title: "Llegada a la iglesia", venue: "iglesia" },
    { time: "18:30", title: "Ceremonia", venue: "iglesia", note: "en principio" },
    { time: null, title: "Cóctel", venue: "dehesa" },
    { time: null, title: "Cena", venue: "dehesa" },
    { time: null, title: "Fiesta", venue: "dehesa" },
  ],
  // Sunset in El Puerto on 19 June 2027 (rounded). Prototype B's sun clock marks it.
  sunset: "21:45",

  // Buses (2026-12-13): one from the church to the finca after the mass, and several back at the end
  // of the night. Times still unknown: null and [] show "por confirmar". Prototype A ignores these.
  buses: {
    outbound: { from: "iglesia", to: "dehesa", time: null },
    back: { from: "dehesa", times: [], to: "Plaza de toros de El Puerto", toNote: "en principio" },
  },

  // For those who keep going after the finca.
  afterParty: {
    name: "Guateque",
    address: "Bajada del Castillo, El Puerto de Santa María",
    map: "https://www.google.com/maps/search/?api=1&query=Guateque+Bajada+del+Castillo+El+Puerto+de+Santa+Mar%C3%ADa",
  },

  travel: [
    {
      from: "Desde Madrid",
      options: [
        { mode: "Tren", title: "Alvia directo desde Atocha", duration: "unas 4 h",
          text: "Sin cambios hasta El Puerto, con tres o cuatro trenes al día. La estación está a 25 minutos andando de la iglesia.",
          url: "https://www.renfe.com/es/es" },
        { mode: "Avión", title: "Vuelo a Jerez", duration: "1 h 20 min de vuelo",
          text: "Iberia vuela de Madrid a Jerez. Del aeropuerto a El Puerto hay unos 30 km: entre 25 y 35 minutos en taxi o en coche.",
          url: "https://www.aena.es/es/jerez.html" },
        { mode: "Avión", title: "Vuelo a Sevilla", duration: "",
          text: "Desde el aeropuerto de Sevilla son unos 124 km por la AP-4, sin peaje: entre 1 h 15 y 1 h 30 en coche.",
          url: "https://www.aena.es/es/sevilla.html" },
        { mode: "Coche", title: "Por la A-4 y la AP-4", duration: "unas 6 h 15 min",
          text: "Unos 607 km pasando por Córdoba y Sevilla. Desde Sevilla, la AP-4 no tiene peaje.",
          url: "https://www.google.com/maps/dir/?api=1&origin=Madrid&destination=36.59909,-6.2332432&travelmode=driving" },
      ],
    },
    {
      from: "Desde Sevilla",
      options: [
        { mode: "Coche", title: "Por la AP-4", duration: "1 h 10 min – 1 h 20 min",
          text: "Unos 115 km sin peaje hasta El Puerto.",
          url: "https://www.google.com/maps/dir/?api=1&origin=Sevilla&destination=36.59909,-6.2332432&travelmode=driving" },
        { mode: "Tren", title: "Media Distancia o Alvia desde Santa Justa", duration: "1 h – 1 h 15 min",
          text: "Varios trenes al día. La estación de El Puerto está a 25 minutos andando de la iglesia.",
          url: "https://www.renfe.com/es/es" },
        { mode: "Autobús", title: "Transportes Generales Comes", duration: "1 h – 1 h 45 min",
          text: "Sale del Prado de San Sebastián y llega junto a la estación de tren de El Puerto.",
          url: "https://www.tgcomes.es" },
      ],
    },
    {
      from: "Sin coche",
      options: [
        { mode: "Taxi", title: "Puerto Taxi", duration: "",
          text: "La agrupación de taxis de El Puerto: 956 85 85 84 o la app EnTaxi. Tienen coches de siete plazas.",
          url: "https://www.puertotaxi.es" },
        { mode: "VTC", title: "Uber", duration: "",
          text: "Funciona en la bahía de Cádiz, solo con reserva desde la app.",
          url: "https://www.uber.com/global/es/cities/puerto-de-sta-maria/" },
        { mode: "Tren", title: "Cercanías C1", duration: "",
          text: "Une Cádiz, El Puerto, Valdelagrana, Jerez y su aeropuerto. Útil si os alojáis en otro pueblo de la bahía.",
          url: "https://www.renfe.com/es/es" },
      ],
    },
  ],

  // The car-share board, under "Cómo llegar". Places suggested when typing where one leaves from.
  rides: {
    title: "compartir coche",
    intro: "Si venís en coche y os sobra sitio, o si os vendría bien que os acercaran, apuntaos aquí. Solo lo ven los invitados.",
    places: ["El Puerto de Santa María", "Jerez de la Frontera", "Cádiz", "Sevilla", "Madrid", "Málaga", "Córdoba", "Granada", "Huelva", "Rota", "Chiclana", "Sanlúcar de Barrameda"],
  },

  stay: {
    intro: "Para que solo tengáis que preocuparos de pasarlo bien",
    disclaimer: "Recomendaciones de ejemplo, buscadas para el prototipo. Tiempos y precios aproximados; Elisa y Pablo las revisarán.",
    // Hotel discounts the couple negotiated, shown first under "Dónde dormir". The hotels themselves
    // live in the sheet's "Descuentos" tab (docs/hoja-de-google.md); the demo ones are in demo below.
    discounts: {
      intro: "Algunos hoteles nos han hecho un descuento para vosotros. Reservad con el código y antes de la fecha que pone.",
    },
    categories: [
      {
        id: "dormir",
        title: "Dónde dormir",
        teaser: "Cerca de la iglesia, junto a la playa o en Jerez",
        intro: "Cerca de la finca no hay hoteles, así que lo más cómodo es El Puerto o Jerez: desde los dos se tarda lo mismo.",
        // ⁠ (word joiner) keeps each run of € symbols on one line.
        legend: "Precio por noche: € menos de 60 €, €⁠€ de 60 a 120 €, €⁠€⁠€ de 120 a 180 €, €⁠€⁠€⁠€ más de 180 €. En junio subirá algo.",
        groups: [
          {
            zone: "En el centro, cerca de la iglesia",
            items: [
              { name: "Hostal Costa Luz", stars: 2, price: "€€", toChurch: "8 min a pie", toVenue: "30 min en coche",
                blurb: "A 8 minutos andando de la iglesia y con aparcamiento propio, junto a la plaza de toros.",
                url: "http://www.hostalcostaluz.com/" },
              { name: "Petit Palace Santa María", price: "€€", toChurch: "11 min a pie", toVenue: "30 min en coche",
                blurb: "Junto al río Guadalete, con piscina y terraza con vistas.",
                url: "https://www.petitpalace.com/es/petit-palace-santa-maria/" },
              { name: "Sercotel Puerto de Santa María", price: "€", toChurch: "15 min a pie", toVenue: "28 min en coche",
                blurb: "Céntrico y económico, al lado del castillo de San Marcos. No tiene aparcamiento.",
                url: "https://www.sercotelhoteles.com/es/hotel-puerto-de-santa-maria" },
              { name: "Crisol Monasterio de San Miguel", stars: 4, price: "€€", toChurch: "16 min a pie", toVenue: "28 min en coche",
                blurb: "Un monasterio del siglo XVIII en pleno centro.",
                url: "https://www.eurostarshotels.com/crisol-monasterio-de-san-miguel.html" },
              { name: "Soho Boutique Duques de Medinaceli", stars: 5, price: "€€€€", toChurch: "20 min a pie", toVenue: "28 min en coche",
                blurb: "Un palacete con piscina, para darse un capricho.",
                url: "https://www.sohohoteles.com/destinos/hotel-soho-boutique-duques-de-medinaceli-5/" },
            ],
          },
          {
            zone: "Junto a la playa",
            items: [
              { name: "Hotel Puerto Bahía & Spa", stars: 4, price: "€€", toChurch: "9 min en coche", toVenue: "33 min en coche",
                blurb: "En primera línea de la playa de Valdelagrana.",
                url: "https://www.hotelpuertobahia.com" },
              { name: "Hotel Puerto Sherry", stars: 4, price: "€€", toChurch: "9 min en coche", toVenue: "36 min en coche",
                blurb: "En el puerto deportivo, con vistas a la bahía de Cádiz.",
                url: "https://www.hotelpuertosherry.com" },
              { name: "Apartamentos Soho Boutique Vistahermosa", kind: "apartamentos", price: "€€", toChurch: "4 min en coche", toVenue: "31 min en coche",
                blurb: "De uno y dos dormitorios, con piscina: cómodos para ir en grupo o en familia.",
                url: "https://www.sohohoteles.com/destinos/soho-boutique-vistahermosa-apartamentos/" },
            ],
          },
          {
            zone: "En Jerez de la Frontera",
            items: [
              { name: "Hipotels Sherry Park", stars: 4, price: "€€", toChurch: "20 min en coche", toVenue: "26 min en coche",
                blurb: "Piscina entre jardines, en una de las zonas más tranquilas de Jerez.",
                url: "https://www.hipotels.com/en/hotels/sherrypark/" },
              { name: "Soho Boutique Jerez", stars: 4, price: "€€", toChurch: "20 min en coche", toVenue: "25 min en coche",
                blurb: "En las antiguas bodegas Williams & Humbert, con piscina.",
                url: "https://www.sohohoteles.com/destinos/hotel-soho-boutique-jerez-4/" },
            ],
          },
        ],
      },
      {
        id: "comer",
        title: "Dónde comer",
        teaser: "Marisco, tapas y algún capricho",
        intro: "Si venís el fin de semana, El Puerto se come a bocados.",
        legend: "Precio por persona: € menos de 20 €, €⁠€ de 20 a 40 €, €⁠€⁠€ de 40 a 80 €, €⁠€⁠€⁠€ más de 80 €.",
        items: [
          { name: "Romerijo", style: "Marisco y freiduría", price: "€",
            blurb: "El clásico de la Ribera del Marisco: más de 70 años cociendo y friendo.",
            url: "https://www.romerijo.com" },
          { name: "Los Portales", style: "Pescado y marisco", price: "€€",
            blurb: "Pescado y marisco de la bahía, junto al Guadalete.",
            url: "https://www.google.com/maps/search/?api=1&query=Los+Portales+El+Puerto+de+Santa+Maria" },
          { name: "La Pescadería", style: "Pescado y marisco", price: "€€",
            blurb: "Casa con solera y patio interior, en la calle Luna.",
            url: "https://www.google.com/maps/search/?api=1&query=La+Pescaderia+El+Puerto+de+Santa+Maria" },
          { name: "La Bodeguilla del Bar Jamón", style: "Tapas y cocina de aquí", price: "€€",
            blurb: "Cocina portuense y vinos de Jerez; casa familiar desde 1989.",
            url: "https://www.labodeguilladelbarjamon.com" },
          { name: "Bodegas Obregón", style: "Taberna de vinos", price: "€",
            blurb: "La taberna más antigua del Puerto, con vino de la casa.",
            url: "https://www.turismoelpuerto.com/bodegas-obregon" },
          { name: "La Taberna del Chef del Mar", style: "La taberna de Ángel León", price: "€€",
            blurb: "La versión informal de Aponiente, en el local donde empezó todo.",
            url: "https://www.google.com/maps/search/?api=1&query=La+Taberna+del+Chef+del+Mar+El+Puerto+de+Santa+Maria" },
          { name: "El Faro de El Puerto", style: "Cocina de mercado", price: "€€€",
            blurb: "Cocina andaluza con toques creativos, desde 1987.",
            url: "https://www.elfarodelpuerto.com" },
          { name: "Aponiente", style: "Tres estrellas Michelin", price: "€€€€",
            blurb: "En un antiguo molino de mareas. Para una ocasión muy especial.",
            url: "https://www.aponiente.com" },
        ],
      },
      {
        id: "hacer",
        title: "Qué hacer",
        teaser: "Bodegas, playas y escapadas cerca",
        intro: "Si venís unos días, la bahía de Cádiz da para mucho.",
        items: [
          { name: "Castillo de San Marcos", duration: "A 11 min andando de la iglesia",
            blurb: "Una fortaleza del siglo XIII; la visita termina con cata de vinos.",
            url: "https://www.castillodesanmarcos.com" },
          { name: "Bodegas Osborne", duration: "Visita de 1 h 30 min",
            blurb: "Bodega de 1772 a 9 minutos de la iglesia, con visita guiada y cata.",
            url: "https://www.osborne.es/en/experiencia-bodega-osborne-cadiz-visita-catas" },
          { name: "Bodegas Gutiérrez Colosía", duration: "Con reserva",
            blurb: "Bodega de 1838 a orillas del Guadalete.",
            url: "https://www.gutierrezcolosia.com" },
          { name: "Playas de El Puerto", duration: "La Puntilla, a 24 min andando",
            blurb: "Más de 16 km de playas; La Puntilla es la más cercana al centro.",
            url: "http://www.turismoelpuerto.com/playas" },
          { name: "Catamarán a Cádiz", duration: "30 min de travesía",
            blurb: "Cruzad la bahía desde la avenida de la Bajamar.",
            url: "https://www.cmtbc.es" },
          { name: "Los Toruños", duration: "Rutas en bici de 1 h 30 min",
            blurb: "Marisma y pinar entre El Puerto y Puerto Real.",
            url: "https://www.juntadeandalucia.es/avra/opencms/parque-torunos/contenido/8-Comollegar/como-llegar.html" },
          { name: "Real Escuela Andaluza del Arte Ecuestre", duration: "En Jerez, a 20 min en coche",
            blurb: "El espectáculo «Cómo bailan los caballos andaluces».",
            url: "https://www.realescuela.org" },
          { name: "Doñana desde Sanlúcar", duration: "Excursión de 2 h 30 min",
            blurb: "En barco desde Bajo de Guía, a 30 minutos en coche. Los domingos de verano no sale.",
            url: "https://www.donanavisitas.es/en/producto/visit-donana-from-sanlucar-de-barrameda/" },
        ],
      },
      {
        id: "peluquerias",
        title: "Peluquerías",
        teaser: "Para llegar de punta en blanco",
        intro: "Conviene reservar con tiempo: junio es temporada de bodas.",
        items: [
          { name: "Paranoia Peluqueros", blurb: "Salón grande a 6 minutos andando de la iglesia.",
            url: "https://paranoiapeluqueros.es/" },
          { name: "La Pelu de Francis", blurb: "Peluquería y estética, con maquillaje y recogidos.",
            url: "https://www.peluqueriayesteticacadiz.com/" },
          { name: "Rubén Sánchez Peluqueros", blurb: "Peluquería, estética y maquillaje, en Bahía Mar.",
            url: "https://rubensanchezpeluqueros.com/" },
          { name: "Vanroc Academia", blurb: "Peinados de novia y para bodas y eventos.",
            url: "https://peluqueriavanroc.wixsite.com/academia" },
          { name: "Peluquería Cuqui", blurb: "Para ellos: barbería en la calle Larga.",
            url: "https://www.peluqueriacuqui.es/" },
        ],
      },
    ],
  },

  gifts: {
    intro: "Lo que más nos ilusiona es que vengáis. Si además queréis tener un detalle, aquí tenéis algunas ideas.",
    howItWorks: "Elegid un regalo y decidid cómo: comprarlo vosotros o aportar dinero para él por transferencia. La barra enseña lo que llevamos entre todos.",
    freeText: "Si preferís no elegir ningún regalo, también podéis hacernos una transferencia sin más.",
    // Still to agree with the couple (rule 3 and how bought gifts reach them). null shows "por confirmar".
    buyNote: null,
    incompleteNote: null,
    // Invented examples: the couple will choose their own. Photos are free Unsplash images, linked.
    // In the real web this list lives in the "Regalos" tab of the sheet, so the couple can edit it.
    items: [
      { id: "cafetera", name: "Cafetera espresso", price: 180, blurb: "Para los cafés de domingo sin prisa.",
        photo: "https://images.unsplash.com/photo-1637029436347-e33bf98a5412" },
      { id: "vajilla", name: "Vajilla para doce", price: 200, blurb: "Para las comidas familiares que se alargan hasta la merienda.",
        photo: "https://images.unsplash.com/photo-1715690998809-11c2a60558fd" },
      { id: "robot", name: "Robot de cocina", price: 350, blurb: "Para cocinar juntos, o al menos intentarlo.",
        photo: "https://images.unsplash.com/photo-1758565810987-ca8d617ea7be" },
      { id: "sabanas", name: "Sábanas de lino", price: 120, blurb: "Frescas para el verano del sur.",
        photo: "https://images.unsplash.com/photo-1639690222869-1e608aa51f82" },
      { id: "toallas", name: "Juego de toallas", price: 90, blurb: "De algodón gordito, de las que duran años.",
        photo: "https://images.unsplash.com/photo-1639298107851-058984903954" },
      { id: "maleta", name: "Maleta de cabina", price: 160, blurb: "Para la luna de miel y todos los viajes que vengan.",
        photo: "https://images.unsplash.com/photo-1670888616427-764112453941" },
      { id: "tocadiscos", name: "Tocadiscos", price: 220, blurb: "Para poner nuestra canción las veces que haga falta.",
        photo: "https://images.unsplash.com/photo-1458560871784-56d23406c091" },
      { id: "jarron", name: "Jarrón de cerámica", price: 70, blurb: "Hecho a mano, para las flores de cada semana.",
        photo: "https://images.unsplash.com/photo-1687191883721-257d8cad5b54" },
      { id: "copas", name: "Copas de vino", price: 80, blurb: "Para brindar por vosotros en casa.",
        photo: "https://images.unsplash.com/photo-1610218588059-acb49be9efca" },
      { id: "jardin", name: "Hamaca para la terraza", price: 120, blurb: "Para las siestas largas de verano.",
        photo: "https://images.unsplash.com/photo-1787215861820-ddc99cd72494" },
      { id: "cena", name: "Una cena para dos", price: 150, blurb: "Para celebrar el primer aniversario como toca.",
        photo: "https://images.unsplash.com/photo-1599458252573-56ae36120de1" },
      { id: "viaje", name: "Nuestra luna de miel", price: 600, blurb: "Entre todos, una parte del viaje de novios.",
        photo: "https://images.unsplash.com/photo-1783443161072-45bba8151b52" },
    ],
  },

  // The Apps Script behind the wedding's sheet (docs/hoja-de-google.md). Used only on the published
  // web: anywhere else (this repository, the tests, a file opened by hand) the web is a demo that
  // keeps everything in the browser. Whether guests' answers count yet is decided in the sheet
  // ("modo" in the Config tab), not here.
  backend: {
    url: "https://script.google.com/macros/s/AKfycbzf2-FQYx2ho7RZ630StMLUjuQ69MFDHq8MF41WpFDVOqvJtXEt0Yy9b38dv9fj-Opr/exec",
    host: "elisaypablo.github.io",
  },

  // Demo mode only. Invented data so the list never looks empty; "Reiniciar la demo" comes back to it.
  demo: {
    bank: { iban: "ES00 0000 0000 0000 0000 0000", holder: "Elisa y Pablo (número inventado)" },
    // Invented, to show the panel filled in. Same fields the sheet's "Descuentos" tab gives the web;
    // deadline is the last day to book with the code (YYYY-MM-DD).
    discounts: [
      { name: "Hotel de ejemplo (inventado)", discount: "15 % sobre la tarifa del día", code: "BODAEYP",
        howToBook: "En su web, con el código en «Código promocional».", deadline: "2027-04-30", url: "https://www.example.com" },
      { name: "Apartamentos de ejemplo (inventados)", discount: "Desayuno incluido", code: "",
        howToBook: "Llamando por teléfono y diciendo que venís a la boda de Elisa y Pablo.", deadline: "", url: "" },
    ],
    // Invented posts for the car-share board. No phones: in the demo, "write" opens WhatsApp's
    // contact picker rather than anybody's real number.
    rides: [
      { id: "ej-marta", kind: "ofrece", name: "Marta G. (ejemplo)", from: "Sevilla", legs: "ida-vuelta", seats: 3, when: "Saldría sobre las 15:00", note: "Volvemos a Sevilla esa misma noche, después de la cena.", phone: "", at: "2026-12-01T10:00:00.000Z" },
      { id: "ej-javi", kind: "ofrece", name: "Javi y Lucía (ejemplo)", from: "Madrid", legs: "ida", seats: 2, when: "El viernes por la tarde", note: "", phone: "", at: "2026-12-02T10:00:00.000Z" },
      { id: "ej-carmen", kind: "busca", name: "Carmen R. (ejemplo)", from: "Sevilla", legs: "ida-vuelta", seats: 1, when: "", note: "Sin coche y sin prisa: me adapto.", phone: "", at: "2026-12-03T10:00:00.000Z" },
      { id: "ej-pedro", kind: "busca", name: "Pedro S. (ejemplo)", from: "Jerez", legs: "vuelta", seats: 2, when: "Después de la fiesta", note: "Dormimos en Jerez, no en El Puerto.", phone: "", at: "2026-12-04T10:00:00.000Z" },
      { id: "ej-ana", kind: "ofrece", name: "Ana P. (ejemplo)", from: "Cádiz", legs: "ida-vuelta", seats: 0, when: "", note: "", phone: "", at: "2026-12-05T10:00:00.000Z" },
    ],
    seed: {
      rsvps: [
        { name: "Carmen Ruiz Gómez", coming: "si", diet: "", bus: "ida-vuelta", single: "", others: "", phone: "", address: "", advice: "Reíros mucho, sobre todo de vosotros mismos.", at: "2026-10-01T18:20:00.000Z" },
      ],
      entries: [
        { giftId: "vajilla", kind: "buy", name: "Carmen Ruiz Gómez", amount: 200, message: "¡Para muchas comidas en familia!", at: "2026-10-01T18:30:00.000Z" },
        { giftId: "viaje", kind: "money", name: "Los primos de Sevilla", amount: 150, message: "Que lo disfrutéis muchísimo.", at: "2026-10-02T20:15:00.000Z" },
        { giftId: "cafetera", kind: "money", name: "Marta y Luis", amount: 60, message: "", at: "2026-10-03T09:05:00.000Z" },
        { giftId: "libre", kind: "money", name: "Los vecinos del cuarto", amount: 50, message: "¡Enhorabuena!", at: "2026-10-04T12:40:00.000Z" },
      ],
    },
  },

  rsvp: {
    deadline: "2027-05-01",
    askBus: true,
    busQuestion: "¿Necesitarás el autobús de la iglesia a la finca?",
  },

  faq: [
    { q: "¿Hasta cuándo podemos confirmar?", a: "Antes del 1 de mayo de 2027, para poder cerrar números con la finca." },
    { q: "¿Cuál es el código de vestimenta?", a: "Formal de verano. Hará calor por la tarde y la celebración es en una finca: si lleváis tacón, mejor ancho." },
    { q: "¿Qué tiempo hará?", a: "En junio, El Puerto ronda los 27 °C de día y los 18 °C de noche. El 19 de junio el sol se pone hacia las 21:45." },
    { q: "¿Dónde aparco?", a: "En la iglesia, en el aparcamiento de la plaza de Elías Ahuja, a unos 6 minutos andando. La finca tiene aparcamiento propio." },
    // see: "buses" lets a prototype link the answer to its bus times (B does; A shows the text).
    { q: "¿Habrá autobús?", a: "Sí. Uno sale de la iglesia hacia la finca después de la misa, y a la vuelta hay varios que dejan en la Plaza de toros de El Puerto (en principio). Las horas las pondremos en cuanto las tengamos. Cuando confirmes, dinos si lo necesitas solo para ir, para ir y volver o solo para volver.", see: "buses" },
    { q: "¿Puedo llevar acompañante?", a: "En la invitación pone quién está invitado. Cada persona confirma por su cuenta; si tenéis dudas, escribidnos sin problema." },
    { q: "¿Y los niños, o alguien sin móvil?", a: "Quien venga con ellos confirma por ellos: en el formulario hay un hueco para sus nombres y sus alergias." },
    { q: "¿Qué os regalamos?", a: "Lo que más nos ilusiona es que vengáis. Si además queréis tener un detalle, tenéis la lista de bodas." },
    { q: "¿A qué hora acaba?", a: "Por confirmar, pero no pronto." },
  ],

  // Empty in the prototypes: wa.me then opens WhatsApp's contact picker instead of a real number.
  contact: { whatsapp: "" },

  // Mood photos (free Unsplash images, linked). "example" marks places that are not the real venue.
  photos: {
    iglesia: { src: "https://images.unsplash.com/photo-1781150044628-79d5b329b0be", alt: "Catedral de Cádiz entre palmeras", example: true },
    dehesa: { src: "https://images.unsplash.com/photo-1516444516313-2e9b9e390ef2", alt: "Cortijo andaluz entre girasoles", example: true },
    coast: { src: "https://images.unsplash.com/photo-1703531494163-fddea266fe7e", alt: "Atardecer en la playa de Valdelagrana, El Puerto de Santa María" },
    cadiz: { src: "https://images.unsplash.com/photo-1714258940168-fcaeb145b4b5", alt: "La Caleta de Cádiz a la hora dorada" },
    rooftops: { src: "https://images.unsplash.com/photo-1788277476580-130ee2f1b28d", alt: "Azoteas blancas de Cádiz frente al mar" },
    bodega: { src: "https://images.unsplash.com/photo-1726244574536-9313e7dd1248", alt: "Botas de vino apiladas en una bodega de Jerez" },
    bodegaHall: { src: "https://images.unsplash.com/photo-1726244574492-0530e0883a00", alt: "Pasillo de botas en una bodega de Jerez" },
    field: { src: "https://images.unsplash.com/photo-1767022090451-e4cd70da5980", alt: "Campo dorado en verano bajo el cielo azul" },
    rings: { src: "https://images.unsplash.com/photo-1554047310-ab6170fc7b10", alt: "Dos alianzas sobre una piedra" },
    table: { src: "https://images.unsplash.com/photo-1788266190570-be60ba0c6db2", alt: "Mesa puesta junto al mar al atardecer" },
    olive: { src: "https://images.unsplash.com/photo-1613225943651-ce10f0326dbb", alt: "Rama de olivo contra el cielo" },
  },

  credits: "Fotos de ejemplo de Unsplash. Recomendaciones buscadas para el prototipo; tiempos y precios aproximados.",
};
