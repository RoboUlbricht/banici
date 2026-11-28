/**
 * Preddefinované svety – každý svet kombinuje mapu, ekonomické parametre a skupinu pracovníkov.
 */
const WORLD_PRESETS = [
  {
    id: 'mala-stolna',
    name: '1. Malá štôlňa',
    subtitle: 'Jednoduchá štôlňa s jednou čelbou, haldou, stupou a tromi baníkmi',
    maxMineOre: 140,
    initialDepots: {
      portalRawOre: 1,
      portalWaste: 1,
      stupaRawOre: 1,
      stupaConc: 0
    },
    layout: [
      '11111111111111111111',
      '1111100000W000000011',
      '11277866666666440001',
      '1111100000W000440001',
      '1100003300W000000001',
      '11000033099000000001',
      '11000000099000000001',
      '10000000006666655001',
      '1000000000W000055001',
      '1000000000W000000001',
      '1100000000W000000011',
      '11111111111111111111'
    ],
    workers: [
      { type: 'digger', id: 1, name: 'Jozef', color: '#38bdf8', x: 15, y: 7, energy: 92, hunger: 12, coins: 6 },
      { type: 'hauler', id: 2, name: 'Ondrej', color: '#4ade80', x: 16, y: 7, energy: 95, hunger: 15, coins: 5 },
      { type: 'stamper', id: 3, name: 'Tomáš', color: '#f472b6', x: 15, y: 8, energy: 94, hunger: 14, coins: 6 }
    ]
  },
  {
    id: 'spanodolinsky-revir',
    name: '2. Špaňodolinský revír',
    subtitle: 'Kopáči na čelbe, behači s huntíkmi, drvenie v stupe a výkup koncentrátu',
    maxMineOre: 240,
    initialDepots: {
      portalRawOre: 2,
      portalWaste: 2,
      stupaRawOre: 1,
      stupaConc: 0
    },
    layout: [
      '11111111111111111111111111',
      '11277711100000W00000000011',
      '11111711000000W00000000001',
      '11277786666666W66664400001',
      '11111110000000W00004400001',
      '11000000033000W00000000001',
      '11000000033009900000000001',
      '11111100000009900000005501',
      '11277866666666W66666665501',
      '11111710000000W00000000001',
      '11277710000000W00000000001',
      '11111110000000W00000000001',
      '10000000000000W00000000001',
      '10000000000000W00000000001',
      '11000000000000W00000000011',
      '11111111111111111111111111'
    ],
    workers: [
      { type: 'digger', id: 1, name: 'Jozef', color: '#38bdf8', x: 22, y: 7, energy: 92, hunger: 12, coins: 6 },
      { type: 'digger', id: 2, name: 'Matej', color: '#60a5fa', x: 22, y: 8, energy: 88, hunger: 18, coins: 5 },
      { type: 'hauler', id: 3, name: 'Ondrej', color: '#4ade80', x: 21, y: 8, energy: 95, hunger: 15, coins: 5 },
      { type: 'hauler', id: 4, name: 'Štefan', color: '#34d399', x: 23, y: 8, energy: 90, hunger: 20, coins: 4 },
      { type: 'stamper', id: 5, name: 'Tomáš', color: '#f472b6', x: 23, y: 7, energy: 94, hunger: 14, coins: 6 }
    ]
  },
  {
    id: 'velky-bansky-komplex',
    name: '3. Veľký banský komplex',
    subtitle: 'Tri štôlne so šiestimi čelbami, dve stupy, dve haldy a deväť pracovníkov',
    maxMineOre: 420,
    initialDepots: {
      portalRawOre: 4,
      portalWaste: 4,
      stupaRawOre: 2,
      stupaConc: 0
    },
    layout: [
      '111111111111111111111111111111',
      '1127771110000000W0000000000011',
      '1111171100000000W0000440000001',
      '112777786666666666666440000001',
      '1111111100000000W0000000000001',
      '110000000033000990000000055001',
      '110000000033000996666666655001',
      '1127771100000000W0000000000001',
      '111117786666666666666666600001',
      '1127771100000000W0000000000001',
      '1111111000000000W0000000000001',
      '110000000033000996666666655001',
      '110000000033000990000000055001',
      '1127771100000000W0000000000001',
      '111117786666666666666440000001',
      '1127771100000000W0000440000001',
      '1100000000000000W0000000000011',
      '111111111111111111111111111111'
    ],
    workers: [
      { type: 'digger', id: 1, name: 'Jozef', color: '#38bdf8', x: 25, y: 5, energy: 92, hunger: 12, coins: 6 },
      { type: 'digger', id: 2, name: 'Matej', color: '#60a5fa', x: 26, y: 5, energy: 88, hunger: 18, coins: 5 },
      { type: 'hauler', id: 3, name: 'Ondrej', color: '#4ade80', x: 25, y: 6, energy: 95, hunger: 15, coins: 5 },
      { type: 'hauler', id: 4, name: 'Štefan', color: '#34d399', x: 26, y: 6, energy: 90, hunger: 20, coins: 4 },
      { type: 'stamper', id: 5, name: 'Tomáš', color: '#f472b6', x: 24, y: 6, energy: 94, hunger: 14, coins: 6 },
      { type: 'digger', id: 6, name: 'Peter', color: '#0ea5e9', x: 25, y: 11, energy: 91, hunger: 10, coins: 6 },
      { type: 'digger', id: 7, name: 'Pavol', color: '#818cf8', x: 26, y: 11, energy: 89, hunger: 16, coins: 5 },
      { type: 'hauler', id: 8, name: 'Marek', color: '#22c55e', x: 25, y: 12, energy: 93, hunger: 14, coins: 5 },
      { type: 'stamper', id: 9, name: 'Lukáš', color: '#e879f9', x: 26, y: 12, energy: 90, hunger: 12, coins: 6 }
    ]
  },
  {
    id: 'revir-s-hutou',
    name: '4. Revír s hutou',
    subtitle: 'Jedna baňa, drvenie v stupe, 6-hodinové tavenie kovu v hute a jeho predaj',
    maxMineOre: 160,
    initialDepots: {
      portalRawOre: 2,
      portalWaste: 2,
      stupaRawOre: 2,
      stupaConc: 0,
      smelterConc: 0,
      smelterMetal: 0
    },
    layout: [
      '1111111111111111111111',
      '1111100000W00000000011',
      '1127786666666600044001',
      '1111100000W00000044001',
      '1100003300W00000000001',
      '1100003309900000000001',
      '1100000009966HH0000001',
      '1000000000W00HH0000001',
      '1000000000666666665501',
      '1000000000W00000005501',
      '1000000000W00000000001',
      '1000000000W00000000001',
      '1100000000W00000000011',
      '1111111111111111111111'
    ],
    workers: [
      { type: 'digger', id: 1, name: 'Jozef', color: '#38bdf8', x: 18, y: 8, energy: 92, hunger: 12, coins: 6 },
      { type: 'hauler', id: 2, name: 'Ondrej', color: '#4ade80', x: 19, y: 8, energy: 95, hunger: 15, coins: 5 },
      { type: 'stamper', id: 3, name: 'Tomáš', color: '#f472b6', x: 18, y: 9, energy: 94, hunger: 14, coins: 6 },
      { type: 'smelter', id: 4, name: 'Juraj', color: '#fb7185', x: 19, y: 9, energy: 92, hunger: 12, coins: 6 }
    ]
  }
];
