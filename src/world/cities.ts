import { CityId } from '../types/game.ts';

export interface CityLandmark {
  id: CityId;
  name: string;
  subtitle: string;
  description: string;
  spawn: [number, number, number];
  cameraOffset: [number, number, number];
  accentHex: string;
  highlights: string[];
  sitSpots: [number, number, number, number][]; // x, y, z, rotY
}

export const UZBEKISTAN_CITIES: CityLandmark[] = [
  {
    id: 'tashkent',
    name: 'Toshkent',
    subtitle: 'Amir Temur xiyoboni va Tashkent City',
    description:
      'Chinorli xiyobonlar boʻylab sayr qiling, Amir Temur haykali, ulkan favvora, Chorsu gumbazi va zamonaviy osmonoʻpar binolarni tomosha qiling.',
    spawn: [0, 0, 18],
    cameraOffset: [0, 4.5, 9],
    accentHex: '#0ea5e9',
    highlights: ['Amir Temur xiyoboni', 'Tashkent City osmonoʻparlari', 'Katta favvora'],
    sitSpots: [
      [-8, 0, 6, Math.PI / 4],
      [8, 0, 6, -Math.PI / 4],
      [-8, 0, -6, (3 * Math.PI) / 4],
      [8, 0, -6, (-3 * Math.PI) / 4],
    ],
  },
  {
    id: 'samarkand',
    name: 'Samarqand',
    subtitle: 'Registon maydoni',
    description:
      'Ipak yoʻli gavhari boʻlgan koʻrkam moviy gumbazlar va naqshinkor Temuriylar peshtoqlari ostida birga turing.',
    spawn: [-110, 0, -68],
    cameraOffset: [0, 4.5, 9],
    accentHex: '#14b8a6',
    highlights: ['Ulugʻbek madrasasi', 'Sherdor madrasasi', 'Tillakori gumbazi'],
    sitSpots: [
      [-118, 0, -82, Math.PI / 2],
      [-102, 0, -82, -Math.PI / 2],
      [-110, 0, -76, Math.PI],
    ],
  },
  {
    id: 'bukhara',
    name: 'Buxoro',
    subtitle: 'Poi Kalon va Labi Hovuz',
    description:
      'Kalon minorasi atrofidagi qadimiy koʻchalarda sayr qiling va zumrad hovuz boʻyidagi choyxona soʻrilarida hordiq chiqaring.',
    spawn: [-120, 0, 102],
    cameraOffset: [0, 4.5, 9],
    accentHex: '#f59e0b',
    highlights: ['Kalon minorasi', 'Labi Hovuz', 'Choyxona soʻrilari'],
    sitSpots: [
      [-109, 0.35, 84, -Math.PI / 2],
      [-131, 0.35, 84, Math.PI / 2],
    ],
  },
  {
    id: 'khiva',
    name: 'Xiva',
    subtitle: 'Ichan Qalʼa majmuasi',
    description:
      'Qadimiy qalʼa darvozalaridan kirib, moviy koshinli Kalta Minor va sahro bagʻridagi goʻzal hovlilarni kashf eting.',
    spawn: [115, 0, 108],
    cameraOffset: [0, 4.5, 9],
    accentHex: '#06b6d4',
    highlights: ['Kalta Minor', 'Ichan Qalʼa devorlari', 'Gʻarbiy darvoza'],
    sitSpots: [
      [108, 0, 92, Math.PI / 3],
      [122, 0, 92, -Math.PI / 3],
    ],
  },
  {
    id: 'shahrisabz',
    name: 'Shahrisabz',
    subtitle: 'Oqsaroy majmuasi',
    description:
      'Zarafshon togʻlari etagidagi atirgul bogʻlari va Oqsaroyning ulkan mozaikali peshtoqlari orasida sayr qiling.',
    spawn: [115, 0, -64],
    cameraOffset: [0, 4.5, 9],
    accentHex: '#8b5cf6',
    highlights: ['Oqsaroy peshtoqlari', 'Togʻ etaklari', 'Atirgul bogʻlari'],
    sitSpots: [
      [108, 0, -76, Math.PI / 2],
      [122, 0, -76, -Math.PI / 2],
    ],
  },
  {
    id: 'fergana',
    name: 'Fargʻona',
    subtitle: 'Yashil bogʻlar va anhor',
    description:
      'Majnun tollar va gulzorlar bilan oʻralgan moviy anhor ustidagi yogʻoch koʻprikda osoyishta lahzalarni baham koʻring.',
    spawn: [0, 0, 150],
    cameraOffset: [0, 4.5, 9],
    accentHex: '#10b981',
    highlights: ['Romantik koʻprik', 'Oq marmar shiypon', 'Atirgul arkalar'],
    sitSpots: [
      [-6, 0, 134, Math.PI / 2],
      [6, 0, 134, -Math.PI / 2],
      [0, 0.1, 126, 0],
    ],
  },
];

export function getCityById(id: CityId): CityLandmark {
  return UZBEKISTAN_CITIES.find((c) => c.id === id) || UZBEKISTAN_CITIES[0];
}

export function detectNearestCity(x: number, z: number): CityLandmark {
  let best = UZBEKISTAN_CITIES[0];
  let bestDist = Infinity;
  for (const city of UZBEKISTAN_CITIES) {
    const dx = x - city.spawn[0];
    const dz = z - city.spawn[2];
    const d = dx * dx + dz * dz;
    if (d < bestDist) {
      bestDist = d;
      best = city;
    }
  }
  return best;
}

export interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const WORLD_COLLIDERS: BuildingCollider[] = [
  // Tashkent central monument plinth
  { minX: -4.2, maxX: 4.2, minZ: -4.2, maxZ: 4.2 },
  // Tashkent City Towers (North-West & North-East)
  { minX: -42, maxX: -28, minZ: -38, maxZ: -24 },
  { minX: 28, maxX: 42, minZ: -38, maxZ: -24 },
  { minX: -6, maxX: 6, minZ: -48, maxZ: -36 },
  // Samarkand Madrasahs (West, East, North around -110, -90)
  { minX: -144, maxX: -130, minZ: -108, maxZ: -74 },
  { minX: -90, maxX: -76, minZ: -108, maxZ: -74 },
  { minX: -127, maxX: -93, minZ: -124, maxZ: -110 },
  // Bukhara Kalyan Minaret & Pool
  { minX: -135, maxX: -127, minZ: 64, maxZ: 72 },
  { minX: -126, maxX: -114, minZ: 80, maxZ: 90 },
  // Khiva Kalta Minor & Fortress walls
  { minX: 100, maxX: 108, minZ: 74, maxZ: 82 },
  { minX: 122, maxX: 132, minZ: 72, maxZ: 86 },
  // Shahrisabz Ak-Saray Twin Piers
  { minX: 102, maxX: 109, minZ: -94, maxZ: -86 },
  { minX: 121, maxX: 128, minZ: -94, maxZ: -86 },
  // Fergana Gazebo pillars
  { minX: -3, maxX: 3, minZ: 123, maxZ: 129 },
];

export const WORLD_BOUND = 205;
