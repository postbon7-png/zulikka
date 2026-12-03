import type { ChallengeDefinition, CityId } from '../types/game.ts';

export interface WorldGem {
  id: string;
  cityId: CityId;
  x: number;
  y: number;
  z: number;
}

export interface WorldPhotoZone {
  id: string;
  cityId: CityId;
  challengeId: string;
  title: string;
  x: number;
  z: number;
  radius: number;
}

export const WORLD_GEMS: WorldGem[] = [
  // Toshkent (3)
  { id: 'gem-tash-1', cityId: 'tashkent', x: -11, y: 1.0, z: 12 },
  { id: 'gem-tash-2', cityId: 'tashkent', x: 11, y: 1.0, z: 12 },
  { id: 'gem-tash-3', cityId: 'tashkent', x: 0, y: 1.0, z: -14 },
  // Samarqand (3)
  { id: 'gem-sam-1', cityId: 'samarkand', x: -120, y: 1.0, z: -90 },
  { id: 'gem-sam-2', cityId: 'samarkand', x: -100, y: 1.0, z: -90 },
  { id: 'gem-sam-3', cityId: 'samarkand', x: -110, y: 1.0, z: -102 },
  // Buxoro (3)
  { id: 'gem-bux-1', cityId: 'bukhara', x: -129, y: 1.0, z: 84 },
  { id: 'gem-bux-2', cityId: 'bukhara', x: -111, y: 1.0, z: 94 },
  { id: 'gem-bux-3', cityId: 'bukhara', x: -120, y: 1.0, z: 72 },
  // Xiva (3)
  { id: 'gem-xiv-1', cityId: 'khiva', x: 106, y: 1.0, z: 96 },
  { id: 'gem-xiv-2', cityId: 'khiva', x: 124, y: 1.0, z: 96 },
  { id: 'gem-xiv-3', cityId: 'khiva', x: 115, y: 1.0, z: 74 },
  // Shahrisabz (3)
  { id: 'gem-sha-1', cityId: 'shahrisabz', x: 104, y: 1.0, z: -72 },
  { id: 'gem-sha-2', cityId: 'shahrisabz', x: 126, y: 1.0, z: -72 },
  { id: 'gem-sha-3', cityId: 'shahrisabz', x: 115, y: 1.0, z: -90 },
  // Fargʻona (3)
  { id: 'gem-far-1', cityId: 'fergana', x: -14, y: 1.0, z: 132 },
  { id: 'gem-far-2', cityId: 'fergana', x: 14, y: 1.0, z: 132 },
  { id: 'gem-far-3', cityId: 'fergana', x: 0, y: 1.35, z: 140 },
];

export const WORLD_PHOTO_ZONES: WorldPhotoZone[] = [
  // Toshkent (2 nuqta)
  { id: 'zone-tash-fountain', cityId: 'tashkent', challengeId: 'ch_tashkent_fountain', title: 'Katta favvora', x: 0, z: 26, radius: 8.5 },
  { id: 'zone-tash-statue', cityId: 'tashkent', challengeId: 'ch_tashkent_monument', title: 'Amir Temur haykali', x: 0, z: 7, radius: 4.5 },
  // Samarqand (2 nuqta)
  { id: 'zone-sam-pool', cityId: 'samarkand', challengeId: 'ch_samarkand_pool', title: 'Registon hovuzi', x: -110, z: -86, radius: 7.5 },
  { id: 'zone-sam-tilya', cityId: 'samarkand', challengeId: 'ch_samarkand_tilya', title: 'Tillakori peshtogʻi', x: -110, z: -108, radius: 6.5 },
  // Buxoro (2 nuqta)
  { id: 'zone-bux-pond', cityId: 'bukhara', challengeId: 'ch_bukhara_pond', title: 'Labi Hovuz boʻyi', x: -120, z: 93, radius: 7.0 },
  { id: 'zone-bux-kalyan', cityId: 'bukhara', challengeId: 'ch_bukhara_kalyan', title: 'Kalon minorasi', x: -131, z: 74, radius: 6.5 },
  // Xiva (2 nuqta)
  { id: 'zone-xiv-gate', cityId: 'khiva', challengeId: 'ch_khiva_gate', title: 'Ichan Qalʼa darvozasi', x: 115, z: 112, radius: 5.5 },
  { id: 'zone-xiv-minaret', cityId: 'khiva', challengeId: 'ch_khiva_minaret', title: 'Kalta Minor etagi', x: 105, z: 86, radius: 7.0 },
  // Shahrisabz (2 nuqta)
  { id: 'zone-sha-gate', cityId: 'shahrisabz', challengeId: 'ch_shahrisabz_gate', title: 'Oqsaroy darvozasi', x: 115, z: -88, radius: 6.5 },
  { id: 'zone-sha-garden', cityId: 'shahrisabz', challengeId: 'ch_shahrisabz_garden', title: 'Atirgul bogʻi', x: 100, z: -74, radius: 6.5 },
  // Fargʻona (2 nuqta)
  { id: 'zone-far-bridge', cityId: 'fergana', challengeId: 'ch_fergana_bridge', title: 'Romantik koʻprik', x: 0, z: 140, radius: 5.5 },
  { id: 'zone-far-gazebo', cityId: 'fergana', challengeId: 'ch_fergana_gazebo', title: 'Oq marmar shiypon', x: 0, z: 126, radius: 5.5 },
];

export const UZBEK_CHALLENGES: ChallengeDefinition[] = [
  // ================= TOSHKENT =================
  {
    id: 'ch_tashkent_fountain',
    title: 'Katta favvora uchrashuvi',
    description: 'Toshkentdagi Katta favvora atrofidagi nurli halqaga boring.',
    category: 'travel',
    cityId: 'tashkent',
    targetCount: 1,
    rewardPoints: 100,
  },
  {
    id: 'ch_tashkent_monument',
    title: 'Amir Temur maydoni markazi',
    description: 'Amir Temur haykali oldidagi shart nuqtasiga yaqin boring.',
    category: 'travel',
    cityId: 'tashkent',
    targetCount: 1,
    rewardPoints: 120,
  },
  {
    id: 'ch_tashkent_gems',
    title: 'Toshkent gavharlari',
    description: 'Toshkent xiyobonlaridan 3 ta Sevgi gavharini toʻplang.',
    category: 'skill',
    cityId: 'tashkent',
    targetCount: 3,
    rewardPoints: 180,
  },
  {
    id: 'ch_tashkent_dance',
    title: 'Poytaxt maydonida raqs',
    description: 'Toshkentda «Raqs» tugmasini bosib bayramona raqsga tushing.',
    category: 'skill',
    cityId: 'tashkent',
    targetCount: 1,
    rewardPoints: 130,
  },
  {
    id: 'ch_tashkent_romance',
    title: 'Toshkent oqshomi muhabbati',
    description: 'Toshkentda ❤️ xabar yuboring, surat oling yoki sherik bilan quchoqlashing.',
    category: 'romance',
    cityId: 'tashkent',
    targetCount: 1,
    rewardPoints: 160,
  },

  // ================= SAMARQAND =================
  {
    id: 'ch_samarkand_pool',
    title: 'Registon hovuzi boʻyida',
    description: 'Samarqanddagi Registon hovuzi yaqinidagi nurli nuqtaga kiring.',
    category: 'travel',
    cityId: 'samarkand',
    targetCount: 1,
    rewardPoints: 100,
  },
  {
    id: 'ch_samarkand_tilya',
    title: 'Tillakori peshtogʻi siri',
    description: 'Shimoliy Tillakori madrasasi peshtogʻi qarshisiga boring.',
    category: 'travel',
    cityId: 'samarkand',
    targetCount: 1,
    rewardPoints: 130,
  },
  {
    id: 'ch_samarkand_gems',
    title: 'Samarqand xazinasi',
    description: 'Registon maydonidagi 3 ta Sevgi gavharini toping.',
    category: 'skill',
    cityId: 'samarkand',
    targetCount: 3,
    rewardPoints: 180,
  },
  {
    id: 'ch_samarkand_dance',
    title: 'Registon raqsi',
    description: 'Samarqand maydonida «Raqs» amalini bajaring.',
    category: 'skill',
    cityId: 'samarkand',
    targetCount: 1,
    rewardPoints: 140,
  },
  {
    id: 'ch_samarkand_romance',
    title: 'Moviy gumbazlar ostida xotira',
    description: 'Samarqandda Surat rejimidan rasm oling yoki ❤️ yuboring.',
    category: 'romance',
    cityId: 'samarkand',
    targetCount: 1,
    rewardPoints: 170,
  },

  // ================= BUXORO =================
  {
    id: 'ch_bukhara_pond',
    title: 'Labi Hovuz sayri',
    description: 'Zumrad Labi Hovuz boʻyidagi shart nuqtasiga yetib boring.',
    category: 'travel',
    cityId: 'bukhara',
    targetCount: 1,
    rewardPoints: 100,
  },
  {
    id: 'ch_bukhara_kalyan',
    title: 'Kalon minorasi poyida',
    description: 'Qadimiy Kalon minorasi etagidagi belgi ichiga kiring.',
    category: 'travel',
    cityId: 'bukhara',
    targetCount: 1,
    rewardPoints: 130,
  },
  {
    id: 'ch_bukhara_sit',
    title: 'Choyxona soʻrisida hordiq',
    description: 'Buxoro soʻrilari yonida «Oʻtirish» tugmasini bosing.',
    category: 'romance',
    cityId: 'bukhara',
    targetCount: 1,
    rewardPoints: 150,
  },
  {
    id: 'ch_bukhara_gems',
    title: 'Buxoro gavharlari',
    description: 'Buxoro koʻchalaridan 3 ta Sevgi gavharini yigʻing.',
    category: 'skill',
    cityId: 'bukhara',
    targetCount: 3,
    rewardPoints: 180,
  },
  {
    id: 'ch_bukhara_romance',
    title: 'Qadimiy shahar surati',
    description: 'Buxoroda esdalik surati oling yoki sherik bilan qoʻl ushlashing.',
    category: 'romance',
    cityId: 'bukhara',
    targetCount: 1,
    rewardPoints: 160,
  },

  // ================= XIVA =================
  {
    id: 'ch_khiva_gate',
    title: 'Ichan Qalʼa darvozasi',
    description: 'Xivaning Gʻarbiy qalʼa darvozasidan kirib nuqtaga boring.',
    category: 'travel',
    cityId: 'khiva',
    targetCount: 1,
    rewardPoints: 100,
  },
  {
    id: 'ch_khiva_minaret',
    title: 'Kalta Minor jozibasi',
    description: 'Moviy koshinli Kalta Minor minorasi oldiga boring.',
    category: 'travel',
    cityId: 'khiva',
    targetCount: 1,
    rewardPoints: 130,
  },
  {
    id: 'ch_khiva_gems',
    title: 'Xiva gavharlari',
    description: 'Ichan Qalʼa ichidagi 3 ta Sevgi gavharini toʻplang.',
    category: 'skill',
    cityId: 'khiva',
    targetCount: 3,
    rewardPoints: 180,
  },
  {
    id: 'ch_khiva_dance',
    title: 'Lazgi ohangida raqs',
    description: 'Xiva qalʼasi ichida «Raqs» amalini bajaring.',
    category: 'skill',
    cityId: 'khiva',
    targetCount: 1,
    rewardPoints: 150,
  },
  {
    id: 'ch_khiva_romance',
    title: 'Sahro yulduzlari muhabbati',
    description: 'Xivada ❤️ xabar yuboring, surat oling yoki quchoqlashing.',
    category: 'romance',
    cityId: 'khiva',
    targetCount: 1,
    rewardPoints: 160,
  },

  // ================= SHAHRISABZ =================
  {
    id: 'ch_shahrisabz_gate',
    title: 'Oqsaroy peshtoqi',
    description: 'Oqsaroyning ulkan peshtoqlari orasidagi nuqtaga kiring.',
    category: 'travel',
    cityId: 'shahrisabz',
    targetCount: 1,
    rewardPoints: 110,
  },
  {
    id: 'ch_shahrisabz_garden',
    title: 'Atirgul bogʻi sayri',
    description: 'Shahrisabz atirgul bogʻi markazidagi belgiga boring.',
    category: 'travel',
    cityId: 'shahrisabz',
    targetCount: 1,
    rewardPoints: 120,
  },
  {
    id: 'ch_shahrisabz_gems',
    title: 'Shahrisabz gavharlari',
    description: 'Oqsaroy atrofidagi 3 ta Sevgi gavharini yigʻing.',
    category: 'skill',
    cityId: 'shahrisabz',
    targetCount: 3,
    rewardPoints: 180,
  },
  {
    id: 'ch_shahrisabz_sit',
    title: 'Bogʻ oʻrindigʻida suhbat',
    description: 'Shahrisabz bogʻida «Oʻtirish» amalini bajaring.',
    category: 'romance',
    cityId: 'shahrisabz',
    targetCount: 1,
    rewardPoints: 140,
  },
  {
    id: 'ch_shahrisabz_romance',
    title: 'Togʻ etagida xotira surati',
    description: 'Shahrisabzda Surat rejimidan rasm oling yoki ❤️ yuboring.',
    category: 'romance',
    cityId: 'shahrisabz',
    targetCount: 1,
    rewardPoints: 160,
  },

  // ================= FARGʻONA =================
  {
    id: 'ch_fergana_bridge',
    title: 'Romantik koʻprik uchrashuvi',
    description: 'Anhor ustidagi yogʻoch koʻprik markaziga chiqing.',
    category: 'travel',
    cityId: 'fergana',
    targetCount: 1,
    rewardPoints: 110,
  },
  {
    id: 'ch_fergana_gazebo',
    title: 'Oq marmar shiypon',
    description: 'Yashil bogʻdagi oq marmar shiypon ichiga kiring.',
    category: 'travel',
    cityId: 'fergana',
    targetCount: 1,
    rewardPoints: 120,
  },
  {
    id: 'ch_fergana_gems',
    title: 'Fargʻona gavharlari',
    description: 'Bogʻ va anhor boʻyidagi 3 ta Sevgi gavharini toʻplang.',
    category: 'skill',
    cityId: 'fergana',
    targetCount: 3,
    rewardPoints: 180,
  },
  {
    id: 'ch_fergana_dance',
    title: 'Bogʻda baxt raqsi',
    description: 'Fargʻona bogʻida «Raqs» yoki «Qoʻl ushlash» ni bajaring.',
    category: 'romance',
    cityId: 'fergana',
    targetCount: 1,
    rewardPoints: 150,
  },
  {
    id: 'ch_fergana_romance',
    title: 'Gulzor xotira surati',
    description: 'Fargʻonada Surat rejimidan rasm oling yoki sherigingizni quchoqlang.',
    category: 'romance',
    cityId: 'fergana',
    targetCount: 1,
    rewardPoints: 160,
  },
];

export function getChallengesForCity(cityId: CityId): ChallengeDefinition[] {
  return UZBEK_CHALLENGES.filter((c) => c.cityId === cityId);
}

export function getGemsForCity(cityId: CityId): WorldGem[] {
  return WORLD_GEMS.filter((g) => g.cityId === cityId);
}

export function getCityGemsChallengeId(cityId: CityId): string {
  return `ch_${cityId}_gems`;
}

export function getJourneyRank(points: number): string {
  if (points >= 1500) return 'Ipak Yoʻli Afsonalari';
  if (points >= 900) return 'Registon Oshiqlar';
  if (points >= 450) return 'Sayohat Yoʻldoshlari';
  if (points >= 150) return 'Ilk Qadamlar';
  return 'Yangi Sayohatchilar';
}
