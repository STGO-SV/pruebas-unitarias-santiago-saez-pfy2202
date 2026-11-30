export const destinos = [
  {
    id: 'torres-del-paine',
    nombre: 'Torres del Paine',
    pais: 'Chile',
    actividades: [
      'Senderismo a Base Torres',
      'Navegación por el lago Grey',
      'Avistamiento de fauna',
    ],
  },
  {
    id: 'cusco',
    nombre: 'Cusco',
    pais: 'Perú',
    actividades: [
      'Visita a Machu Picchu',
      'Recorrido por el Valle Sagrado',
      'Mercado de San Pedro',
    ],
  },
  {
    id: 'bariloche',
    nombre: 'Bariloche',
    pais: 'Argentina',
    actividades: [
      'Paseo por Circuito Chico',
      'Kayak en el Nahuel Huapi',
      'Visita al Cerro Campanario',
    ],
  },
]

export const ofertas = {
  'torres-del-paine': {
    vuelos: [
      {
        id: 'vuelo-paine-1',
        aerolinea: 'Austral Vuelos',
        origen: 'Santiago',
        salida: '2027-01-12',
        regreso: '2027-01-17',
        precio: 128900,
        moneda: 'CLP',
        disponible: true,
      },
      {
        id: 'vuelo-paine-2',
        aerolinea: 'Cielo Patagón',
        origen: 'Puerto Montt',
        salida: '2027-02-04',
        regreso: '2027-02-09',
        precio: 94900,
        moneda: 'CLP',
        disponible: false,
      },
    ],
    hoteles: [
      {
        id: 'hotel-paine-1',
        nombre: 'Lodge Viento Sur',
        entrada: '2027-01-12',
        salida: '2027-01-17',
        precio: 87000,
        moneda: 'CLP',
        disponible: true,
      },
      {
        id: 'hotel-paine-2',
        nombre: 'Refugio Lago Azul',
        entrada: '2027-02-04',
        salida: '2027-02-09',
        precio: 65000,
        moneda: 'CLP',
        disponible: false,
      },
    ],
  },
  cusco: {
    vuelos: [
      {
        id: 'vuelo-cusco-1',
        aerolinea: 'Andes del Sol',
        origen: 'Santiago',
        salida: '2027-04-10',
        regreso: '2027-04-16',
        precio: 280,
        moneda: 'USD',
        disponible: true,
      },
    ],
    hoteles: [
      {
        id: 'hotel-cusco-1',
        nombre: 'Posada del Valle',
        entrada: '2027-04-10',
        salida: '2027-04-16',
        precio: 240,
        moneda: 'PEN',
        disponible: true,
      },
    ],
  },
  bariloche: {
    vuelos: [],
    hoteles: [
      {
        id: 'hotel-bariloche-1',
        nombre: 'Hostería del Lago',
        entrada: '2027-02-15',
        salida: '2027-02-19',
        precio: 72000,
        moneda: 'ARS',
        disponible: false,
      },
    ],
  },
}
