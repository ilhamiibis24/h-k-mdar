import { Delaunay } from 'd3-delaunay';
import {
  ArmyComposition,
  BuildingDefinition,
  BuildingType,
  City,
  MercenaryContract,
  Nation,
  ReligionId,
  TechId,
  UnitDefinition,
  UnitType,
} from './types';
import {
  CURATED_COUNTRIES,
  CityCatalogSeed,
  EXTRA_WORLD_COUNTRIES,
  REGION_BUFFS,
  REGION_UNIQUE_BUILDINGS,
} from './worldCatalog';
import { EXTRA_PROVINCES_BY_ISO } from './worldProvincesExtra';
import { GLOBAL_EXPANSION_PROVINCES_BY_ISO } from './worldProvincesGlobal';
import {
  CountryGeoRecord,
  getMapGeometry,
  haversineKm,
  isPointInsideCountry,
} from './mapGeometry';

export interface ReligionMeta {
  id: ReligionId;
  name: string;
  shortName: string;
  symbol: string;
  color: string;
}

export const RELIGION_META: Record<ReligionId, ReligionMeta> = {
  islam: {
    id: 'islam',
    name: 'İslam',
    shortName: 'İslam',
    symbol: '☪',
    color: '#10b981',
  },
  christianity_catholic: {
    id: 'christianity_catholic',
    name: 'Katolik Hristiyanlık',
    shortName: 'Katolik',
    symbol: '✝',
    color: '#f59e0b',
  },
  christianity_orthodox: {
    id: 'christianity_orthodox',
    name: 'Ortodoks Hristiyanlık',
    shortName: 'Ortodoks',
    symbol: '☦',
    color: '#a855f7',
  },
  christianity_protestant: {
    id: 'christianity_protestant',
    name: 'Protestan Hristiyanlık',
    shortName: 'Protestan',
    symbol: '✟',
    color: '#38bdf8',
  },
  hinduism: {
    id: 'hinduism',
    name: 'Hinduizm',
    shortName: 'Hinduizm',
    symbol: 'ॐ',
    color: '#f97316',
  },
  buddhism: {
    id: 'buddhism',
    name: 'Budizm',
    shortName: 'Budizm',
    symbol: '☸',
    color: '#eab308',
  },
  east_asian: {
    id: 'east_asian',
    name: 'Doğu Asya Gelenekleri',
    shortName: 'Doğu Asya',
    symbol: '☯',
    color: '#ec4899',
  },
  judaism: {
    id: 'judaism',
    name: 'Musevilik',
    shortName: 'Musevilik',
    symbol: '✡',
    color: '#60a5fa',
  },
  traditional: {
    id: 'traditional',
    name: 'Yerel & Geleneksel İnançlar',
    shortName: 'Geleneksel',
    symbol: '☀',
    color: '#94a3b8',
  },
};

// Real-world primary religion per ISO 3-digit country code
const RELIGION_BY_ISO: Record<string, ReligionId> = {
  // İslam (Türkiye, Ortadoğu, Kuzey Afrika, Orta Asya, Güney/GD Asya)
  '792': 'islam', '031': 'islam', '364': 'islam', '368': 'islam', '760': 'islam',
  '682': 'islam', '818': 'islam', '784': 'islam', '634': 'islam', '414': 'islam',
  '512': 'islam', '887': 'islam', '400': 'islam', '422': 'islam', '275': 'islam',
  '048': 'islam', '012': 'islam', '504': 'islam', '788': 'islam', '434': 'islam',
  '729': 'islam', '478': 'islam', '466': 'islam', '562': 'islam', '148': 'islam',
  '686': 'islam', '270': 'islam', '324': 'islam', '694': 'islam', '854': 'islam',
  '706': 'islam', '262': 'islam', '174': 'islam', '566': 'islam', '586': 'islam',
  '050': 'islam', '004': 'islam', '398': 'islam', '860': 'islam', '795': 'islam',
  '417': 'islam', '762': 'islam', '360': 'islam', '458': 'islam', '096': 'islam',
  '008': 'islam', '070': 'islam', 'XNC': 'islam', 'XKO': 'islam', '732': 'islam',
  // Ortodoks Hristiyanlık
  '643': 'christianity_orthodox', '804': 'christianity_orthodox', '112': 'christianity_orthodox',
  '300': 'christianity_orthodox', '100': 'christianity_orthodox', '642': 'christianity_orthodox',
  '688': 'christianity_orthodox', '499': 'christianity_orthodox', '807': 'christianity_orthodox',
  '498': 'christianity_orthodox', '268': 'christianity_orthodox', '051': 'christianity_orthodox',
  '196': 'christianity_orthodox', '231': 'christianity_orthodox', '232': 'christianity_orthodox',
  // Katolik Hristiyanlık (Batı/Güney/Orta Avrupa, Latin Amerika, Filipinler, Afrika)
  '250': 'christianity_catholic', '380': 'christianity_catholic', '724': 'christianity_catholic',
  '620': 'christianity_catholic', '616': 'christianity_catholic', '040': 'christianity_catholic',
  '056': 'christianity_catholic', '372': 'christianity_catholic', '191': 'christianity_catholic',
  '705': 'christianity_catholic', '703': 'christianity_catholic', '348': 'christianity_catholic',
  '203': 'christianity_catholic', '440': 'christianity_catholic', '442': 'christianity_catholic',
  '470': 'christianity_catholic', '076': 'christianity_catholic', '032': 'christianity_catholic',
  '484': 'christianity_catholic', '152': 'christianity_catholic', '604': 'christianity_catholic',
  '170': 'christianity_catholic', '862': 'christianity_catholic', '218': 'christianity_catholic',
  '068': 'christianity_catholic', '600': 'christianity_catholic', '858': 'christianity_catholic',
  '192': 'christianity_catholic', '214': 'christianity_catholic', '332': 'christianity_catholic',
  '320': 'christianity_catholic', '340': 'christianity_catholic', '222': 'christianity_catholic',
  '558': 'christianity_catholic', '188': 'christianity_catholic', '591': 'christianity_catholic',
  '630': 'christianity_catholic', '608': 'christianity_catholic', '626': 'christianity_catholic',
  '180': 'christianity_catholic', '178': 'christianity_catholic', '024': 'christianity_catholic',
  '266': 'christianity_catholic', '226': 'christianity_catholic', '120': 'christianity_catholic',
  '646': 'christianity_catholic', '108': 'christianity_catholic', '140': 'christianity_catholic',
  '508': 'christianity_catholic', '450': 'christianity_catholic', '384': 'christianity_catholic',
  '800': 'christianity_catholic',
  // Protestan Hristiyanlık (Kuzey Amerika, Kuzey Avrupa, Okyanusya, Güney/Doğu Afrika)
  '840': 'christianity_protestant', '124': 'christianity_protestant', '826': 'christianity_protestant',
  '276': 'christianity_protestant', '528': 'christianity_protestant', '756': 'christianity_protestant',
  '752': 'christianity_protestant', '578': 'christianity_protestant', '246': 'christianity_protestant',
  '208': 'christianity_protestant', '352': 'christianity_protestant', '304': 'christianity_protestant',
  '233': 'christianity_protestant', '428': 'christianity_protestant', '036': 'christianity_protestant',
  '554': 'christianity_protestant', '598': 'christianity_protestant', '242': 'christianity_protestant',
  '710': 'christianity_protestant', '516': 'christianity_protestant', '072': 'christianity_protestant',
  '716': 'christianity_protestant', '894': 'christianity_protestant', '454': 'christianity_protestant',
  '404': 'christianity_protestant', '834': 'christianity_protestant', '288': 'christianity_protestant',
  '430': 'christianity_protestant', '728': 'christianity_protestant', '388': 'christianity_protestant',
  '044': 'christianity_protestant', '084': 'christianity_protestant', '328': 'christianity_protestant',
  '740': 'christianity_protestant', '780': 'christianity_protestant', '426': 'christianity_protestant',
  '748': 'christianity_protestant',
  // Hinduizm
  '356': 'hinduism', '524': 'hinduism', '480': 'hinduism',
  // Budizm
  '764': 'buddhism', '104': 'buddhism', '116': 'buddhism', '418': 'buddhism',
  '144': 'buddhism', '496': 'buddhism', '064': 'buddhism',
  // Doğu Asya (Konfüçyüs/Şinto/Tao/Budist sentez)
  '156': 'east_asian', '392': 'east_asian', '410': 'east_asian', '408': 'east_asian',
  '158': 'east_asian', '704': 'east_asian', '702': 'east_asian',
  // Musevilik
  '376': 'judaism',
};

export function getCountryReligion(iso: string, region: string): ReligionId {
  if (RELIGION_BY_ISO[iso]) return RELIGION_BY_ISO[iso];
  if (region === 'Ortadoğu' || region === 'Kuzey Afrika' || region === 'Orta Asya') return 'islam';
  if (region === 'Latin Amerika' || region === 'Güney Amerika' || region === 'Karayipler') return 'christianity_catholic';
  if (region === 'Kuzey Avrupa' || region === 'Kuzey Amerika' || region === 'Okyanusya') return 'christianity_protestant';
  if (region === 'Doğu Avrupa' || region === 'Balkanlar') return 'christianity_orthodox';
  if (region === 'Doğu Asya') return 'east_asian';
  if (region === 'Güneydoğu Asya') return 'buddhism';
  if (region === 'Güney Asya') return 'hinduism';
  if (region === 'Sahra Altı Afrika' || region === 'Afrika') return 'traditional';
  return 'christianity_catholic';
}

export const MAX_UNIT_LEVEL = 10;
export const UNIT_LEVEL_MULT_BY_LV = [
  1.0, // unused 0
  1.0, // Lv 1 (base)
  1.15, // Lv 2
  1.32, // Lv 3
  1.52, // Lv 4
  1.74, // Lv 5
  2.0, // Lv 6
  2.28, // Lv 7
  2.6, // Lv 8
  2.95, // Lv 9
  3.35, // Lv 10
];

export const UNIT_DEFINITIONS: Record<UnitType, UnitDefinition> = {
  infantry: {
    type: 'infantry',
    name: 'Mekanize Piyade Tümeni',
    role: 'Ekonomik, dayanıklı hat ve şehir savunma tümeni · Kışla Sv. 1',
    requiredBarracks: 1,
    cost: 46,
    steelCost: 0,
    manpowerCost: 2,
    attack: 10,
    defense: 11,
    upkeep: 3,
    wallBreachBonus: 0,
  },
  cavalry: {
    type: 'cavalry',
    name: 'Zırhlı Tank Tümeni',
    role: 'Yüksek taarruz ve cephe yarma zırhlı birliği · Kışla Sv. 2 · Çelik gerektirir',
    requiredBarracks: 2,
    cost: 86,
    steelCost: 5,
    manpowerCost: 3,
    attack: 23,
    defense: 15,
    upkeep: 5,
    wallBreachBonus: 0.08,
  },
  artillery: {
    type: 'artillery',
    name: 'Füze & Topçu Bataryası',
    role: 'Düşman tahkimatını parçalar (-%45 savunma) · Kışla Sv. 3 · Çelik gerektirir',
    requiredBarracks: 3,
    cost: 136,
    steelCost: 8,
    manpowerCost: 4,
    attack: 31,
    defense: 12,
    upkeep: 8,
    wallBreachBonus: 0.45,
  },
  elite: {
    type: 'elite',
    name: 'SİHA & Özel Kuvvetler',
    role: 'Modern hassas taarruz ve seçkin savunma gücü · Kışla Sv. 4 · Çelik gerektirir',
    requiredBarracks: 4,
    cost: 210,
    steelCost: 11,
    manpowerCost: 5,
    attack: 47,
    defense: 36,
    upkeep: 11,
    wallBreachBonus: 0.22,
  },
  aircraft: {
    type: 'aircraft',
    name: 'Savaş Uçağı Filosu',
    role: 'Hava üstünlüğü ve kale/sur bombardımanı · Havalimanı Sv. 1 · Yüksek çelik gerektirir',
    requiredBarracks: 0,
    requiredAirport: 1,
    cost: 240,
    steelCost: 14,
    manpowerCost: 4,
    attack: 54,
    defense: 30,
    upkeep: 13,
    wallBreachBonus: 0.36,
  },
  marines: {
    type: 'marines',
    name: 'Amfibi Deniz Komandosu',
    role: 'Deniz aşırı çıkarmalarda +%45 saldırı · Ar-Ge: Amfibi Çıkarma + Liman Sv. 1',
    requiredBarracks: 0,
    requiredPort: 1,
    requiredTech: 'amphibious_corps',
    navalAttackBonusPct: 45,
    cost: 125,
    steelCost: 4,
    manpowerCost: 3,
    attack: 29,
    defense: 24,
    upkeep: 6,
    wallBreachBonus: 0.16,
  },
  stealth_bomber: {
    type: 'stealth_bomber',
    name: 'Hayalet Bombardıman Filosu',
    role: 'Sur ve kaleleri %55 kırar · Ar-Ge: 5. Nesil Hayalet Havacılık + Havalimanı Sv. 2',
    requiredBarracks: 0,
    requiredAirport: 2,
    requiredTech: 'stealth_aviation',
    cost: 340,
    steelCost: 22,
    manpowerCost: 4,
    attack: 76,
    defense: 34,
    upkeep: 17,
    wallBreachBonus: 0.55,
  },
  mercenary: {
    type: 'mercenary',
    name: 'Paralı Asker Alayı',
    role: 'Paralı Asker Pazarından anında kiralanır · 0 İnsan Gücü, yüksek tur bakımı',
    requiredBarracks: 0,
    isMercenary: true,
    cost: 55,
    steelCost: 0,
    manpowerCost: 0,
    attack: 16,
    defense: 13,
    upkeep: 6,
    wallBreachBonus: 0.05,
  },
};

export const UNIT_ORDER: UnitType[] = [
  'infantry',
  'cavalry',
  'artillery',
  'elite',
  'aircraft',
  'marines',
  'stealth_bomber',
  'mercenary',
];

export const RECRUITABLE_UNIT_ORDER: UnitType[] = [
  'infantry',
  'cavalry',
  'artillery',
  'elite',
  'aircraft',
  'marines',
  'stealth_bomber',
];

export const MAX_MERCENARIES_PER_TURN = 3;

export const MERCENARY_CONTRACTS: MercenaryContract[] = [
  {
    id: 'border_raiders',
    name: 'Sınır Akıncıları Bölüğü',
    subtitle: 'Hızlı müdahale paralı piyade alayı · Anında konuşlanır (0 İnsan Gücü)',
    cost: 145,
    units: { mercenary: 3 },
  },
  {
    id: 'armored_legion',
    name: 'Zırhlı Lejyon Tugayı',
    subtitle: 'Ağır paralı alay + destek tankı · Ani cephe yarma gücü (0 Çelik)',
    cost: 300,
    units: { mercenary: 4, cavalry: 1 },
  },
  {
    id: 'amphibious_corsairs',
    name: 'Deniz Korsanları & Amfibi Filo',
    subtitle: 'Kıyı şehirlerine anında konuşlanan deniz aşırı çıkarma kuvveti',
    cost: 345,
    units: { mercenary: 3, marines: 2 },
    coastalOnly: true,
  },
  {
    id: 'black_guard',
    name: 'Seçkin Kara Muhafız Alayı',
    subtitle: 'Ağır elit paralı ordu + SİHA desteği · Paralı Asker Sözleşmeleri veya Kışla Sv.3+',
    cost: 465,
    units: { mercenary: 5, elite: 2 },
    requiredTech: 'mercenary_guilds',
    minBarracksFallback: 3,
  },
];

export function createZeroArmy(): ArmyComposition {
  return {
    infantry: 0,
    cavalry: 0,
    artillery: 0,
    elite: 0,
    aircraft: 0,
    marines: 0,
    stealth_bomber: 0,
    mercenary: 0,
  };
}

// Balanced & re-tuned scaling tables: early levels restrained (no runaway gold at Lv. 2!),
// while high levels (up to Lv. 10–12) reward long-term strategic investment!
export const CIV_FACTORY_INCOME_BY_LV = [0, 11, 25, 43, 66, 94, 128, 168, 215, 270, 334, 408, 492];
export const BAZAAR_INCOME_BY_LV = [0, 8, 18, 32, 50, 72, 99, 132, 172, 220, 276, 342, 420];
export const STEEL_MILL_OUTPUT_BY_LV = [0, 5, 11, 19, 29, 41, 56, 74, 95, 120, 149, 182, 220];
export const RESEARCH_LAB_POINTS_BY_LV = [0, 5, 12, 21, 33, 48, 66, 88, 114, 144, 178, 216, 260];
export const WALL_DEFENSE_PCT_BY_LV = [0, 20, 44, 72, 106, 144, 188, 236, 290, 350, 416, 488, 566];
export const BARRACKS_COMBAT_BONUS_BY_LV = [0, 0, 2, 5, 9, 14, 20, 27, 35, 44, 54, 65, 78];
export const BARRACKS_MANPOWER_BY_LV = [0, 4, 9, 15, 22, 30, 39, 50, 62, 76, 92, 110, 130];
export const MIL_FACTORY_MANPOWER_BY_LV = [0, 3, 7, 12, 18, 25, 33, 42, 52, 64, 77, 92, 108];
export const AIRPORT_TOURISM_BY_LV = [0, 9, 20, 35, 54, 78, 108, 144, 188, 240, 302];
export const AIRPORT_HAPPINESS_BY_LV = [0, 4, 7, 10, 13, 16, 19, 22, 25, 28, 32];
export const PORT_INCOME_BY_LV = [0, 10, 23, 40, 62, 88, 120, 158, 202, 252, 310];
export const PORT_NAVAL_ATK_PCT_BY_LV = [0, 8, 17, 28, 40, 54, 70, 88, 108, 130, 155];
export const EXCHANGE_ROUTE_INCOME_BY_LV = [0, 5, 12, 21, 33, 48, 66, 87, 112, 140, 172];
export const BANK_MULTIPLIER_PCT_BY_LV = [0, 8, 18, 30, 44, 60, 78, 98, 120, 145, 175];
export const REACTOR_ENRICHMENT_BY_LV = [0, 14, 30, 50, 74, 102, 135, 174, 220];

export const BUILDING_DEFINITIONS: Record<BuildingType, BuildingDefinition> = {
  research_lab: {
    type: 'research_lab',
    name: 'Araştırma Tesisi',
    category: 'research',
    maxLevel: 12,
    baseCost: 145,
    costMultiplier: 1.46,
    shortEffect: 'Şehir içi Ar-Ge puanını ve teknoloji araştırma hızını Sv. 12’ye kadar katlar',
    levelDetails: [
      'Sv. 1: Bilim Laboratuvarı (+5 Ar-Ge/tur)',
      'Sv. 2: Üniversite Kampüsü (+12 Ar-Ge/tur)',
      'Sv. 3: Savunma Ar-Ge Merkezi (+21 Ar-Ge/tur)',
      'Sv. 4: Ulusal Teknokent (+33 Ar-Ge/tur)',
      'Sv. 5: İleri Fizik Enstitüsü (+48 Ar-Ge/tur)',
      'Sv. 6: Süper Bilgisayar Merkezi (+66 Ar-Ge/tur)',
      'Sv. 7: Kuantum Araştırma Üssü (+88 Ar-Ge/tur)',
      'Sv. 8: Ulusal Bilim Akademisi (+114 Ar-Ge/tur)',
      'Sv. 9: Stratejik Teknoloji Vadisi (+144 Ar-Ge/tur)',
      'Sv. 10: Kıtasal İnovasyon Kenti (+178 Ar-Ge/tur)',
      'Sv. 11: Hiper-Bilişim Enstitüsü (+216 Ar-Ge/tur)',
      'Sv. 12: Küresel Bilim Zirvesi (+260 Ar-Ge/tur)',
    ],
  },
  steel_mill: {
    type: 'steel_mill',
    name: 'Çelik Fabrikası',
    category: 'industrial',
    maxLevel: 12,
    baseCost: 135,
    costMultiplier: 1.45,
    shortEffect: 'Tank, topçu, savaş uçağı üretimi ve birlik seviye yükseltmeleri için stratejik çelik üretir',
    levelDetails: [
      'Sv. 1: Demir-Çelik Atölyesi (+5 çelik/tur)',
      'Sv. 2: Yüksek Fırın Tesisi (+11 çelik/tur)',
      'Sv. 3: Modern Haddehane (+19 çelik/tur)',
      'Sv. 4: Zırh Çeliği Dökümhanesi (+29 çelik/tur)',
      'Sv. 5: Ağır Metalurji Kompleksi (+41 çelik/tur)',
      'Sv. 6: Alaşım & Titanyum Tesisi (+56 çelik/tur)',
      'Sv. 7: Otomatik Çelik Üretim Hattı (+74 çelik/tur)',
      'Sv. 8: Stratejik Ağır Metal Üssü (+95 çelik/tur)',
      'Sv. 9: Süper Alaşım Endüstrisi (+120 çelik/tur)',
      'Sv. 10: Kıtasal Çelik Havzası (+149 çelik/tur)',
      'Sv. 11: Nano-Çelik Kompleksi (+182 çelik/tur)',
      'Sv. 12: Küresel Metalurji Devi (+220 çelik/tur)',
    ],
  },
  civ_factory: {
    type: 'civ_factory',
    name: 'Sivil Fabrika',
    category: 'industrial',
    maxLevel: 12,
    baseCost: 150,
    costMultiplier: 1.46,
    shortEffect: 'Kademeli sanayi geliri, yerel halk mutluluğu ve ulusal inşaat indirimi sağlar',
    levelDetails: [
      'Sv. 1: Sanayi Tesisi (+11 altın/tur)',
      'Sv. 2: Organize Sanayi (+25 altın/tur)',
      'Sv. 3: Ağır Endüstri (+43 altın/tur)',
      'Sv. 4: Otomasyon Hattı (+66 altın/tur)',
      'Sv. 5: Mega Sanayi Kompleksi (+94 altın/tur)',
      'Sv. 6: Robotik Üretim Kenti (+128 altın/tur)',
      'Sv. 7: Kıtasal Sanayi Üssü (+168 altın/tur)',
      'Sv. 8: Akıllı Üretim Havzası (+215 altın/tur)',
      'Sv. 9: İleri Endüstri Koridoru (+270 altın/tur)',
      'Sv. 10: Stratejik Hiper-Endüstri (+334 altın/tur)',
      'Sv. 11: Otonom Mega Fabrika (+408 altın/tur)',
      'Sv. 12: Dünya Sanayi Başkenti (+492 altın/tur)',
    ],
  },
  mil_factory: {
    type: 'mil_factory',
    name: 'Askerî Fabrika',
    category: 'industrial',
    maxLevel: 12,
    baseCost: 160,
    costMultiplier: 1.48,
    shortEffect: 'Asker maliyetini düşürür, ulusal taarruz gücünü ve insan gücünü Sv. 12’ye kadar büyütür',
    levelDetails: [
      'Sv. 1: Silah Atölyesi (+3 insan gücü)',
      'Sv. 2: Zırhlı Araç Hattı (+7 insan gücü)',
      'Sv. 3: Füze & Mühimmat Fabrikası (+12 insan gücü)',
      'Sv. 4: Savunma Sanayi Üssü (+18 insan gücü)',
      'Sv. 5: Stratejik Harp Kompleksi (+25 insan gücü)',
      'Sv. 6: Otonom Silah Fabrikası (+33 insan gücü)',
      'Sv. 7: Ağır Zırh Tersanesi (+42 insan gücü)',
      'Sv. 8: Topyekûn Harp Endüstrisi (+52 insan gücü)',
      'Sv. 9: Akıllı Mühimmat Üssü (+64 insan gücü)',
      'Sv. 10: Stratejik Füze Kompleksi (+77 insan gücü)',
      'Sv. 11: Küresel Savunma Devi (+92 insan gücü)',
      'Sv. 12: İmparatorluk Cephaneliği (+108 insan gücü)',
    ],
  },
  barracks: {
    type: 'barracks',
    name: 'Askerî Üs & Kışla',
    category: 'military',
    maxLevel: 12,
    baseCost: 135,
    costMultiplier: 1.48,
    shortEffect: 'Kara birliklerini ve yükseltme kilidini açar; Sv. 12’de +%78 muharebe bonusu verir',
    levelDetails: [
      'Sv. 1: Mekanize Piyade açılır (+4 nüfus)',
      'Sv. 2: Zırhlı Tank açılır (+9 nüfus, +%2 muharebe)',
      'Sv. 3: Füze & Topçu + Sınır Keşfi (+15 nüfus, +%5)',
      'Sv. 4: SİHA & Özel Kuvvetler açılır (+22 nüfus, +%9)',
      'Sv. 5: Kolordu Karargâhı (+30 nüfus, +%14)',
      'Sv. 6: Elit Harp Akademisi (+39 nüfus, +%20)',
      'Sv. 7: Stratejik Ordu Komutanlığı (+50 nüfus, +%27)',
      'Sv. 8: Ulusal Merkez Üssü (+62 nüfus, +%35)',
      'Sv. 9: Kıtasal Karargâh (+76 nüfus, +%44)',
      'Sv. 10: Modern Zırhlı Kolordu (+92 nüfus, +%54)',
      'Sv. 11: Yüksek Komuta Akademisi (+110 nüfus, +%65)',
      'Sv. 12: İmparatorluk Harp Üssü (+130 nüfus, +%78)',
    ],
  },
  airport: {
    type: 'airport',
    name: 'Havalimanı & Hava Üssü',
    category: 'aviation',
    maxLevel: 10,
    baseCost: 165,
    costMultiplier: 1.5,
    shortEffect: 'Savaş Uçağı Filosu basımını açar, güçlü turizm geliri ve yerel halk mutluluğu sağlar',
    levelDetails: [
      'Sv. 1: Bölgesel Pist (Uçak açılır, +9 turizm, +4 mutluluk)',
      'Sv. 2: Ulusal Havalimanı (+20 turizm, +7 mutluluk)',
      'Sv. 3: Taktik Hava Üssü (+35 turizm, +10 mutluluk)',
      'Sv. 4: Uluslararası Terminal (+54 turizm, +13 mutluluk)',
      'Sv. 5: Stratejik Jet Filosu Üssü (+78 turizm, +16 mutluluk)',
      'Sv. 6: Kıtasal Havacılık Merkezi (+108 turizm, +19 mutluluk)',
      'Sv. 7: Mega Turizm & Hava Koridoru (+144 turizm, +22 mutluluk)',
      'Sv. 8: Süpersonik Hava Üssü (+188 turizm, +25 mutluluk)',
      'Sv. 9: Küresel Aktarma Merkezi (+240 turizm, +28 mutluluk)',
      'Sv. 10: Uzay & Havacılık Başkenti (+302 turizm, +32 mutluluk)',
    ],
  },
  walls: {
    type: 'walls',
    name: 'Kale, Sur & Hava Savunma',
    category: 'defense',
    maxLevel: 12,
    baseCost: 120,
    costMultiplier: 1.46,
    shortEffect: 'Haritadaki kale görselini geliştirir; Sv. 12’de +%566 şehir savunması sağlar',
    levelDetails: [
      'Sv. 1: Karakol & Sığınak (+%20 savunma)',
      'Sv. 2: Tahkimli Kale Burcu (+%44 savunma)',
      'Sv. 3: Çift Kuleli Sur Hattı (+%72 savunma)',
      'Sv. 4: Radar & Hava Savunma Kalesi (+%106 savunma)',
      'Sv. 5: Tabyalı Büyük Hisar (+%144 savunma)',
      'Sv. 6: Zırhlı Stratejik Hisar (+%188 savunma)',
      'Sv. 7: Çok Katmanlı Füze Kalkanı (+%236 savunma)',
      'Sv. 8: Ağır Kuşatma Kalesi (+%290 savunma)',
      'Sv. 9: Yeraltı Komuta Kalesi (+%350 savunma)',
      'Sv. 10: Demir Kubbe Tahkimatı (+%416 savunma)',
      'Sv. 11: Stratejik Süper Hisar (+%488 savunma)',
      'Sv. 12: Aşılmaz İmparatorluk Kalesi (+%566 savunma)',
    ],
  },
  port: {
    type: 'port',
    name: 'Deniz Üssü & Liman',
    category: 'maritime',
    maxLevel: 10,
    baseCost: 150,
    costMultiplier: 1.5,
    shortEffect: 'Deniz ulaşımı, amfibi çıkarma (+%155’e kadar) ve kademeli deniz ticareti sağlar',
    coastalOnly: true,
    levelDetails: [
      'Sv. 1: Deniz yolu açılır (+10 altın, +%8 çıkarma)',
      'Sv. 2: Ticaret Filosu & kıyı keşfi (+23 altın, +%17 çıkarma)',
      'Sv. 3: Donanma Üssü & tam keşif (+40 altın, +%28 çıkarma)',
      'Sv. 4: Kruvazör Tersanesi (+62 altın, +%40 çıkarma)',
      'Sv. 5: Uçak Gemisi Üssü (+88 altın, +%54 çıkarma)',
      'Sv. 6: Okyanus Filo Komutanlığı (+120 altın, +%70 çıkarma)',
      'Sv. 7: Stratejik Konteyner Limanı (+158 altın, +%88 çıkarma)',
      'Sv. 8: Denizaltı & Fırkateyn Üssü (+202 altın, +%108 çıkarma)',
      'Sv. 9: Kıtasal Deniz Üssü (+252 altın, +%130 çıkarma)',
      'Sv. 10: Küresel Okyanus Komutanlığı (+310 altın, +%155 çıkarma)',
    ],
  },
  bazaar: {
    type: 'bazaar',
    name: 'Ticaret & Lojistik Merkezi',
    category: 'trade',
    maxLevel: 12,
    baseCost: 125,
    costMultiplier: 1.46,
    shortEffect: 'İlk seviyelerde dengeli, yüksek seviyelerde (Sv. 12) dev ticaret geliri ve yerel mutluluk verir',
    levelDetails: [
      'Sv. 1: Yerel Pazar (+8 altın/tur, +2 mutluluk)',
      'Sv. 2: Ticaret Bölgesi (+18 altın/tur, +4 mutluluk)',
      'Sv. 3: Bölgesel Lojistik (+32 altın/tur, +6 mutluluk)',
      'Sv. 4: Serbest Ticaret Bölgesi (+50 altın/tur, +8 mutluluk)',
      'Sv. 5: Uluslararası Lojistik (+72 altın/tur, +10 mutluluk)',
      'Sv. 6: Kıtasal Ticaret Merkezi (+99 altın/tur, +12 mutluluk)',
      'Sv. 7: Küresel İhracat Üssü (+132 altın/tur, +14 mutluluk)',
      'Sv. 8: Metropol Ticaret Havzası (+172 altın/tur, +16 mutluluk)',
      'Sv. 9: Mega Lojistik Koridoru (+220 altın/tur, +18 mutluluk)',
      'Sv. 10: Dünya Ticaret Merkezi (+276 altın/tur, +20 mutluluk)',
      'Sv. 11: Kıtasal Ekonomi Başkenti (+342 altın/tur, +22 mutluluk)',
      'Sv. 12: Küresel Refah Zirvesi (+420 altın/tur, +25 mutluluk)',
    ],
  },
  exchange: {
    type: 'exchange',
    name: 'Küresel Borsa',
    category: 'trade',
    maxLevel: 10,
    baseCost: 145,
    costMultiplier: 1.5,
    shortEffect: 'Barışçıl ve müttefik komşu bağlantılarından katlanan ek gelir üretir (Sv. 10)',
    levelDetails: [
      'Sv. 1: Bölge Borsası (+5 altın × rota)',
      'Sv. 2: Ulusal Borsa (+12 altın × rota)',
      'Sv. 3: Kıtasal Borsa (+21 altın × rota)',
      'Sv. 4: Emtia Borsası (+33 altın × rota)',
      'Sv. 5: Finans Kulesi (+48 altın × rota)',
      'Sv. 6: Küresel Borsa (+66 altın × rota)',
      'Sv. 7: Uluslararası Sermaye Üssü (+87 altın × rota)',
      'Sv. 8: Dijital Ticaret Borsası (+112 altın × rota)',
      'Sv. 9: Stratejik Finans Merkezi (+140 altın × rota)',
      'Sv. 10: Dünya Finans Zirvesi (+172 altın × rota)',
    ],
  },
  bank: {
    type: 'bank',
    name: 'Finans & Merkez Bankası',
    category: 'trade',
    maxLevel: 10,
    baseCost: 180,
    costMultiplier: 1.52,
    shortEffect: 'Şehir gelirini Sv. 10’da +%175 çarpanla büyütür ve ek bilim puanı verir',
    levelDetails: [
      'Sv. 1: Bölge Bankası (+%8 şehir geliri)',
      'Sv. 2: Yatırım Bankası (+%18 şehir geliri)',
      'Sv. 3: Ulusal Merkez Bankası (+%30 şehir geliri)',
      'Sv. 4: Kıtasal Rezerv Bankası (+%44 şehir geliri)',
      'Sv. 5: Egemen Varlık Fonu (+%60 şehir geliri)',
      'Sv. 6: Küresel Rezerv Merkezi (+%78 şehir geliri)',
      'Sv. 7: Uluslararası Hazine Kulesi (+%98 şehir geliri)',
      'Sv. 8: Stratejik Sermaye Bankası (+%120 şehir geliri)',
      'Sv. 9: Kıtasal Varlık Merkezi (+%145 şehir geliri)',
      'Sv. 10: Dünya Merkez Bankası (+%175 şehir geliri)',
    ],
  },
  reactor: {
    type: 'reactor',
    name: 'Nükleer Reaktör',
    category: 'nuclear',
    maxLevel: 8,
    baseCost: 270,
    costMultiplier: 1.56,
    requiredTech: 'nuclear_reactors',
    shortEffect: 'Nükleer zenginleştirme ve bilim puanı üretir (100 puanda +1 Başlık · Sv. 8)',
    levelDetails: [
      'Sv. 1: Araştırma Reaktörü (+14 zenginleştirme/tur)',
      'Sv. 2: Plütonyum Tesisi (+30 zenginleştirme/tur)',
      'Sv. 3: Stratejik Nükleer Santral (+50 zenginleştirme/tur)',
      'Sv. 4: Hızlı Üretken Reaktör (+74 zenginleştirme/tur)',
      'Sv. 5: Füzyon Deney Kompleksi (+102 zenginleştirme/tur)',
      'Sv. 6: Ağır İzotop Santrali (+135 zenginleştirme/tur)',
      'Sv. 7: Stratejik Enerji Reaktörü (+174 zenginleştirme/tur)',
      'Sv. 8: Füzyon & Caydırıcılık Zirvesi (+220 zenginleştirme/tur)',
    ],
  },
  unique: {
    type: 'unique',
    name: 'Ulusal Özel Yapı',
    category: 'unique',
    maxLevel: 10,
    baseCost: 165,
    costMultiplier: 1.52,
    shortEffect: 'Seviyesi yükseldikçe katlanan ülkeye özgü stratejik anıt ve güç bonusu (Sv. 10)',
    levelDetails: [
      'Sv. 1: Ulusal Merkez Kurulumu',
      'Sv. 2: Gelişmiş Ulusal Kompleks',
      'Sv. 3: Stratejik Anıt Kompleks',
      'Sv. 4: Büyük Devlet Akademisi',
      'Sv. 5: Küresel Prestij Merkezi',
      'Sv. 6: Yüzyılın Stratejik Anıtı',
      'Sv. 7: Kıtasal Medeniyet Üssü',
      'Sv. 8: Ulusal Güç Zirvesi',
      'Sv. 9: İmparatorluk Akademisi',
      'Sv. 10: Ebedî Devlet Anıtı',
    ],
  },
};

export const BUILDING_ORDER: BuildingType[] = [
  'research_lab',
  'steel_mill',
  'civ_factory',
  'mil_factory',
  'barracks',
  'airport',
  'walls',
  'port',
  'bazaar',
  'exchange',
  'bank',
  'reactor',
  'unique',
];

// Contemporary 2025 starting nuclear states (realistic starting arsenal + unlocked nuclear techs)
const STARTING_NUCLEAR_NATIONS: Record<string, { nukes: number; reactorLv: number }> = {
  '840': { nukes: 3, reactorLv: 2 }, // ABD
  '643': { nukes: 3, reactorLv: 2 }, // Rusya
  '156': { nukes: 2, reactorLv: 2 }, // Çin
  '250': { nukes: 2, reactorLv: 1 }, // Fransa
  '826': { nukes: 2, reactorLv: 1 }, // Birleşik Krallık
  '356': { nukes: 1, reactorLv: 1 }, // Hindistan
  '586': { nukes: 1, reactorLv: 1 }, // Pakistan
  '376': { nukes: 1, reactorLv: 1 }, // İsrail
};

// Curated strategic maritime sea lanes connecting Turkish coasts, Mediterranean, Black Sea, and oceans
const STRATEGIC_SEA_LANES: Array<[string, string]> = [
  // Türkiye Domestic Coastal Sea Transport
  ['tr_istanbul', 'tr_canakkale'],
  ['tr_istanbul', 'tr_bursa'],
  ['tr_istanbul', 'tr_zonguldak'],
  ['tr_istanbul', 'tr_samsun'],
  ['tr_samsun', 'tr_trabzon'],
  ['tr_canakkale', 'tr_izmir'],
  ['tr_izmir', 'tr_mugla'],
  ['tr_mugla', 'tr_antalya'],
  ['tr_antalya', 'tr_mersin'],
  ['tr_mersin', 'tr_hatay'],
  // Black Sea & Eastern Mediterranean from Türkiye
  ['tr_istanbul', 'bg_burgas'],
  ['tr_istanbul', 'bg_varna'],
  ['tr_istanbul', 'ro_constanta'],
  ['tr_istanbul', 'ua_odessa'],
  ['tr_samsun', 'ua_odessa'],
  ['tr_trabzon', 'ge_batumi'],
  ['tr_trabzon', 'ru_rostov'],
  ['tr_canakkale', 'gr_thessaloniki'],
  ['tr_izmir', 'gr_athens'],
  ['tr_mugla', 'gr_rhodes'],
  ['tr_antalya', 'eg_alexandria'],
  ['tr_antalya', 'cy_nicosia'],
  ['tr_mersin', 'c_XNC'],
  ['tr_hatay', 'sy_latakia'],
  // Mediterranean & Aegean
  ['gr_athens', 'gr_heraklion'],
  ['gr_athens', 'gr_rhodes'],
  ['gr_athens', 'it_bari'],
  ['gr_patras', 'it_naples'],
  ['gr_heraklion', 'eg_alexandria'],
  ['gr_heraklion', 'ly_capital'],
  ['gr_rhodes', 'cy_nicosia'],
  ['it_palermo', 'tn_capital'],
  ['it_rome', 'fr_marseille'],
  ['es_barcelona', 'dz_algiers'],
  ['es_seville', 'ma_rabat'],
  ['fr_marseille', 'dz_algiers'],
  // North Atlantic & North Sea
  ['gb_london', 'fr_bordeaux'],
  ['gb_london', 'nl_rotterdam'],
  ['gb_london', 'no_bergen'],
  ['gb_belfast', 'ie_dublin'],
  ['gb_edinburgh', 'is_capital'],
  ['is_capital', 'gl_capital'],
  ['gl_capital', 'ca_montreal'],
  ['gb_london', 'us_newyork'],
  ['pt_lisbon', 'us_newyork'],
  ['es_seville', 'br_salvador'],
  ['pt_lisbon', 'br_rio'],
  ['se_stockholm', 'fi_helsinki'],
  ['se_stockholm', 'pl_gdansk'],
  ['dk_copenhagen', 'no_oslo'],
  ['dk_copenhagen', 'de_hamburg'],
  ['ru_stpetersburg', 'fi_helsinki'],
  // Red Sea & Indian Ocean
  ['sa_jeddah', 'eg_cairo'],
  ['ae_dubai', 'ir_shiraz'],
  ['ae_dubai', 'pk_karachi'],
  ['pk_karachi', 'in_mumbai'],
  ['in_mumbai', 'om_capital'],
  ['in_chennai', 'lk_capital'],
  ['in_kolkata', 'sg_capital'],
  ['za_durban', 'mg_capital'],
  ['za_capetown', 'ar_buenosaires'],
  ['ng_lagos', 'br_salvador'],
  ['sn_capital', 'br_salvador'],
  // East Asia & Pacific
  ['cn_shanghai', 'jp_fukuoka'],
  ['cn_shanghai', 'tw_capital'],
  ['kr_busan', 'jp_fukuoka'],
  ['ru_vladivostok', 'jp_sapporo'],
  ['jp_tokyo', 'us_losangeles'],
  ['jp_tokyo', 'ph_capital'],
  ['tw_capital', 'ph_capital'],
  ['ph_capital', 'id_jakarta'],
  ['sg_capital', 'id_jakarta'],
  ['my_capital', 'id_medan'],
  ['id_surabaya', 'au_perth'],
  ['id_surabaya', 'pg_capital'],
  ['pg_capital', 'au_brisbane'],
  ['au_sydney', 'nz_auckland'],
  ['au_sydney', 'us_losangeles'],
  // Americas Maritime
  ['us_miami', 'cu_capital'],
  ['cu_capital', 'mx_guadalajara'],
  ['us_houston', 'pa_capital'],
  ['us_losangeles', 'mx_guadalajara'],
  ['us_seattle', 'ca_vancouver'],
  ['pa_capital', 'co_capital'],
];

export interface InitialWorldBundle {
  nations: Record<string, Nation>;
  cities: Record<string, City>;
}

let cachedWorldTemplate: InitialWorldBundle | null = null;

function addBidirectionalRoute(
  cities: Record<string, City>,
  idA: string,
  idB: string,
  type: 'land' | 'sea',
  isBorderCrossing: boolean
) {
  const a = cities[idA];
  const b = cities[idB];
  if (!a || !b || idA === idB) return;

  if (!a.routes.some((r) => r.targetId === idB)) {
    a.routes.push({ targetId: idB, type, isBorderCrossing });
  }
  if (!b.routes.some((r) => r.targetId === idA)) {
    b.routes.push({ targetId: idA, type, isBorderCrossing });
  }
}

/**
 * Generates real geographically-bounded internal regional provinces inside ANY country
 * that has fewer than its area-appropriate province count, guaranteeing every visible country
 * on the world map has HOI4-style state/province borders clipped inside its exact 50m polygon!
 */
function generateGeographicSubProvinces(
  iso: string,
  countryName: string,
  geoRec: CountryGeoRecord,
  existingCities: CityCatalogSeed[],
  projection: ReturnType<typeof getMapGeometry>['projection'],
  targetCount: number,
  coastalNation: boolean
): CityCatalogSeed[] {
  if (existingCities.length >= targetCount || !projection.invert) return [];
  const [[minX, minY], [maxX, maxY]] = geoRec.bounds;
  const w = maxX - minX;
  const h = maxY - minY;
  if (!Number.isFinite(w) || !Number.isFinite(h) || w < 3 || h < 3) return [];

  // Dense candidate grid inside the country's bounding box + centroid neighborhood, filtered strictly by geoContains
  const candidates: Array<{ lon: number; lat: number; x: number; y: number }> = [];
  const steps = targetCount >= 5 ? 10 : 8;
  for (let gx = 1; gx <= steps; gx++) {
    for (let gy = 1; gy <= steps; gy++) {
      const px = minX + (w * gx) / (steps + 1);
      const py = minY + (h * gy) / (steps + 1);
      const inv = projection.invert([px, py]);
      if (!inv || !Number.isFinite(inv[0]) || !Number.isFinite(inv[1])) continue;
      if (isPointInsideCountry(geoRec, [inv[0], inv[1]])) {
        candidates.push({ lon: inv[0], lat: inv[1], x: px, y: py });
      }
    }
  }
  // Fallback radial scan around capital/centroid for thin elongated countries
  if (candidates.length < targetCount && existingCities[0]) {
    const basePt = projection([existingCities[0].lon, existingCities[0].lat]) ?? geoRec.centroid;
    for (let r = 3; r <= 28; r += 3.5) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const px = basePt[0] + Math.cos(ang) * r;
        const py = basePt[1] + Math.sin(ang) * r;
        const inv = projection.invert([px, py]);
        if (!inv || !Number.isFinite(inv[0]) || !Number.isFinite(inv[1])) continue;
        if (isPointInsideCountry(geoRec, [inv[0], inv[1]])) {
          candidates.push({ lon: inv[0], lat: inv[1], x: px, y: py });
        }
      }
    }
  }
  if (candidates.length === 0) return [];

  // Greedily pick farthest-point seeds from existing cities so provinces partition cleanly
  const chosenPts: Array<{ lon: number; lat: number; x: number; y: number }> = existingCities
    .map((c) => {
      const pt = projection([c.lon, c.lat]);
      return pt ? { lon: c.lon, lat: c.lat, x: pt[0], y: pt[1] } : null;
    })
    .filter((v): v is { lon: number; lat: number; x: number; y: number } => Boolean(v));

  const needed = targetCount - existingCities.length;
  const generated: CityCatalogSeed[] = [];
  const usedLabels = new Set<string>();
  const cx = geoRec.centroid[0];
  const cy = geoRec.centroid[1];

  const getRegionName = (x: number, y: number, idx: number): string => {
    const dx = x - cx;
    const dy = y - cy;
    const angle = Math.atan2(dy, dx) * (180 / Math.PI); // +y is South in SVG!
    let dir: string;
    if (Math.hypot(dx, dy) < Math.min(w, h) * 0.14) {
      dir = 'Merkez';
    } else if (angle >= -22.5 && angle < 22.5) {
      dir = 'Doğu';
    } else if (angle >= 22.5 && angle < 67.5) {
      dir = 'Güneydoğu';
    } else if (angle >= 67.5 && angle < 112.5) {
      dir = 'Güney';
    } else if (angle >= 112.5 && angle < 157.5) {
      dir = 'Güneybatı';
    } else if (angle >= 157.5 || angle < -157.5) {
      dir = 'Batı';
    } else if (angle >= -157.5 && angle < -112.5) {
      dir = 'Kuzeybatı';
    } else if (angle >= -112.5 && angle < -67.5) {
      dir = 'Kuzey';
    } else {
      dir = 'Kuzeydoğu';
    }

    const base = `${dir} ${countryName}`;
    if (!usedLabels.has(base)) {
      usedLabels.add(base);
      return base;
    }
    const alt = `${countryName} Bölge ${idx + 1}`;
    usedLabels.add(alt);
    return alt;
  };

  for (let k = 0; k < needed; k++) {
    let bestCand: { lon: number; lat: number; x: number; y: number } | null = null;
    let bestMinDist = -1;

    for (const cand of candidates) {
      let minDist = Infinity;
      for (const p of chosenPts) {
        const d = Math.hypot(cand.x - p.x, cand.y - p.y);
        if (d < minDist) minDist = d;
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestCand = cand;
      }
    }

    if (!bestCand || bestMinDist < 2.2) break;
    chosenPts.push(bestCand);
    generated.push({
      id: `p_${iso}_${k + 1}`,
      name: getRegionName(bestCand.x, bestCand.y, k),
      lon: Number(bestCand.lon.toFixed(2)),
      lat: Number(bestCand.lat.toFixed(2)),
      isCapital: false,
      isMajor: false,
      isCoastal: coastalNation && k === 0,
      population: 13,
    });
  }

  return generated;
}

export function buildWorldTemplate(): InitialWorldBundle {
  if (cachedWorldTemplate) return cachedWorldTemplate;

  const geo = getMapGeometry();
  const nations: Record<string, Nation> = {};
  const cities: Record<string, City> = {};
  const citiesByCountryIso: Record<string, City[]> = {};

  const registerCity = (city: City) => {
    cities[city.id] = city;
    if (!citiesByCountryIso[city.countryCode]) citiesByCountryIso[city.countryCode] = [];
    citiesByCountryIso[city.countryCode].push(city);
  };

  const defaultUnitLevels = (): Record<UnitType, number> => ({
    infantry: 1,
    cavalry: 1,
    artillery: 1,
    elite: 1,
    aircraft: 1,
    marines: 1,
    stealth_bomber: 1,
    mercenary: 1,
  });

  // 1. Register Curated Major & Regional Nations (including Türkiye 81 provinces + expanded world provinces!)
  for (const entry of CURATED_COUNTRIES) {
    const buff = entry.buff ?? REGION_BUFFS[entry.region];
    const uniqueBuilding = entry.uniqueBuilding ?? REGION_UNIQUE_BUILDINGS[entry.region];
    const extraSeeds = EXTRA_PROVINCES_BY_ISO[entry.iso] ?? [];
    const globalSeeds = GLOBAL_EXPANSION_PROVINCES_BY_ISO[entry.iso] ?? [];
    const existingIds = new Set<string>();
    const existingNames = new Set<string>();
    const mergedSeeds: CityCatalogSeed[] = [];
    for (const s of [...entry.cities, ...extraSeeds, ...globalSeeds]) {
      const normName = s.name.toLowerCase();
      if (existingIds.has(s.id) || existingNames.has(normName)) continue;
      existingIds.add(s.id);
      existingNames.add(normName);
      mergedSeeds.push(s);
    }

    // Ensure medium/large curated nations also have rich sub-provinces if sparse
    const geoRec = geo.byIso[entry.iso];
    if (geoRec && mergedSeeds.length < 6 && geoRec.areaPx >= 35) {
      const target =
        geoRec.areaPx >= 500 ? 8 : geoRec.areaPx >= 220 ? 6 : geoRec.areaPx >= 90 ? 5 : 4;
      const autoSeeds = generateGeographicSubProvinces(
        entry.iso,
        entry.name,
        geoRec,
        mergedSeeds,
        geo.projection,
        target,
        mergedSeeds.some((c) => c.isCoastal)
      );
      mergedSeeds.push(...autoSeeds);
    }

    const capSeed = mergedSeeds.find((c) => c.isCapital) ?? mergedSeeds[0];
    const isDenseProvinceNation = mergedSeeds.length >= 20; // e.g., Türkiye 81, ABD, Rusya, Çin, Hindistan
    const nuclearInit = STARTING_NUCLEAR_NATIONS[entry.iso];
    const startingTechs: TechId[] = nuclearInit
      ? ['uranium_enrichment', 'nuclear_reactors', 'tactical_nukes']
      : [];
    const nationReligion = getCountryReligion(entry.iso, entry.region);

    nations[entry.iso] = {
      id: entry.iso,
      iso: entry.iso,
      name: entry.name,
      shortName: entry.shortName,
      region: entry.region,
      religion: nationReligion,
      color: entry.color,
      flag: entry.flag,
      capitalCityId: capSeed.id,
      gold: entry.isMajorPower ? 620 : 400,
      steel: entry.isMajorPower ? 45 : 25,
      science: entry.isMajorPower ? 25 : 12,
      taxRate: 20,
      stability: 80,
      isPlayer: false,
      isMajorPower: Boolean(entry.isMajorPower),
      eliminated: false,
      aiPersonality: entry.aiPersonality ?? 'defensive',
      description:
        entry.description ?? `${entry.name} · ${buff.name} (${buff.summary}).`,
      buff,
      uniqueBuilding,
      unitLevels: defaultUnitLevels(),
      unlockedTechs: startingTechs,
      activeResearch: [],
      nukes: nuclearInit?.nukes ?? 0,
      nuclearProgress: 0,
    };

    for (const c of mergedSeeds) {
      const isCap = Boolean(c.isCapital);
      const isMaj = Boolean(c.isMajor || isCap);
      const barracks = isCap
        ? 2
        : isDenseProvinceNation
          ? c.id === 'tr_istanbul' || (isMaj && c.population >= 23)
            ? 2
            : 1
          : 1;
      const isTrIndustrialHub =
        c.id === 'tr_istanbul' ||
        c.id === 'tr_izmir' ||
        c.id === 'tr_bursa' ||
        c.id === 'tr_kocaeli' ||
        c.id === 'tr_adana' ||
        c.id === 'tr_gaziantep';
      const civFactory = isCap
        ? entry.isMajorPower
          ? 2
          : 1
        : isDenseProvinceNation
          ? isTrIndustrialHub || (entry.iso !== '792' && isMaj && c.population >= 22)
            ? 1
            : 0
          : isMaj && c.population >= 20
            ? 1
            : 0;
      const milFactory = isCap
        ? entry.isMajorPower
          ? 2
          : 1
        : isDenseProvinceNation
          ? c.id === 'tr_istanbul' ||
            c.id === 'tr_izmir' ||
            c.id === 'tr_kocaeli' ||
            (entry.iso !== '792' && isMaj && entry.isMajorPower && c.population >= 23)
            ? 1
            : 0
          : isMaj && entry.isMajorPower && c.population >= 22
            ? 1
            : 0;
      const steelMill = isCap
        ? entry.isMajorPower
          ? 2
          : 1
        : c.id === 'tr_zonguldak' ||
            c.id === 'tr_karabuk' ||
            c.id === 'tr_kocaeli' ||
            c.id === 'tr_hatay' ||
            (isMaj && c.population >= 22)
          ? 1
          : 0;
      const airport = isCap
        ? 1
        : c.id === 'tr_istanbul' || c.id === 'tr_antalya' || (isMaj && entry.isMajorPower && c.population >= 23)
          ? 1
          : 0;
      const reactor = isCap && nuclearInit ? nuclearInit.reactorLv : 0;
      const maxManpower = c.population + barracks * 4 + milFactory * 4;

      const garrison: ArmyComposition = isDenseProvinceNation
        ? isCap || c.id === 'tr_istanbul'
          ? { ...createZeroArmy(), infantry: 3 }
          : isMaj
            ? { ...createZeroArmy(), infantry: 2 }
            : { ...createZeroArmy(), infantry: 1 }
        : isCap
          ? { ...createZeroArmy(), infantry: 3 }
          : isMaj
            ? { ...createZeroArmy(), infantry: 2 }
            : { ...createZeroArmy(), infantry: 2 };

      const fieldArmy: ArmyComposition = isDenseProvinceNation
        ? isCap || c.id === 'tr_istanbul'
          ? { ...createZeroArmy(), infantry: 2, cavalry: 2 }
          : isMaj
            ? { ...createZeroArmy(), infantry: 1, cavalry: 1 }
            : createZeroArmy()
        : isCap
          ? { ...createZeroArmy(), infantry: 2, cavalry: 2 }
          : isMaj
            ? { ...createZeroArmy(), infantry: 1, cavalry: 1 }
            : createZeroArmy();

      const hasStartingPort =
        c.isCoastal &&
        (isCap ||
          (entry.iso === '792' &&
            (c.id === 'tr_istanbul' ||
              c.id === 'tr_izmir' ||
              c.id === 'tr_antalya' ||
              c.id === 'tr_mersin' ||
              c.id === 'tr_trabzon' ||
              c.id === 'tr_samsun' ||
              c.id === 'tr_canakkale')) ||
          (entry.iso !== '792' && isMaj));

      const hasStartingWall =
        isCap ||
        (entry.iso === '792' &&
          (c.id === 'tr_istanbul' ||
            c.id === 'tr_edirne' ||
            c.id === 'tr_kars' ||
            c.id === 'tr_van' ||
            c.id === 'tr_hatay'));

      registerCity({
        id: c.id,
        name: c.name,
        countryCode: entry.iso,
        ownerId: entry.iso,
        lon: c.lon,
        lat: c.lat,
        isCapital: isCap,
        isMajor: isMaj,
        isCoastal: c.isCoastal,
        isBorderCity: false,
        population: c.population,
        manpower: Math.round(maxManpower * 0.78),
        maxManpower,
        religion: nationReligion,
        conversionProgress: 0,
        happiness: isCap ? 76 : 72,
        buildings: {
          civ_factory: civFactory,
          mil_factory: milFactory,
          steel_mill: steelMill,
          research_lab: isCap ? 1 : 0,
          reactor,
          barracks,
          airport,
          walls: hasStartingWall ? 1 : 0,
          port: hasStartingPort ? 1 : 0,
          bazaar: isCap || c.id === 'tr_istanbul' ? 1 : 0,
          exchange: 0,
          bank: 0,
          unique: 0,
        },
        garrison,
        fieldArmy,
        routes: [],
        upgradedThisTurn: false,
        attackedThisTurn: false,
      });
    }
  }

  // 2. Register ALL Remaining World Sovereign Countries WITH Multi-Province HOI4 Subdivisions!
  const isoAliasMap: Record<string, string> = {
    ly_capital: '434',
    tn_capital: '788',
    is_capital: '352',
    gl_capital: '304',
    om_capital: '512',
    lk_capital: '144',
    sg_capital: '702',
    mg_capital: '450',
    sn_capital: '686',
    tw_capital: '158',
    ph_capital: '608',
    my_capital: '458',
    pg_capital: '598',
    cu_capital: '192',
    pa_capital: '591',
    co_capital: '170',
  };

  for (const extra of EXTRA_WORLD_COUNTRIES) {
    if (nations[extra.iso]) continue;
    const geoRec = geo.byIso[extra.iso];
    const lon = extra.lon ?? geoRec?.lonLat[0] ?? 0;
    const lat = extra.lat ?? geoRec?.lonLat[1] ?? 0;
    const capId = `c_${extra.iso}`;
    const buff = REGION_BUFFS[extra.region];
    const uniqueBuilding = REGION_UNIQUE_BUILDINGS[extra.region];
    const pop = extra.population ?? 16;
    const nationReligion = getCountryReligion(extra.iso, extra.region);

    nations[extra.iso] = {
      id: extra.iso,
      iso: extra.iso,
      name: extra.name,
      shortName: extra.name.slice(0, 3).toUpperCase(),
      region: extra.region,
      religion: nationReligion,
      color: extra.color,
      flag: extra.flag,
      capitalCityId: capId,
      gold: 340,
      steel: 22,
      science: 12,
      taxRate: 20,
      stability: 78,
      isPlayer: false,
      isMajorPower: false,
      eliminated: false,
      aiPersonality: 'defensive',
      description: `${extra.name} · ${buff.name} (${buff.summary}).`,
      buff,
      uniqueBuilding,
      unitLevels: defaultUnitLevels(),
      unlockedTechs: [],
      activeResearch: [],
      nukes: 0,
      nuclearProgress: 0,
    };

    const seeds: CityCatalogSeed[] = [
      {
        id: capId,
        name: extra.capital,
        lon,
        lat,
        isCapital: true,
        isMajor: true,
        isCoastal: extra.isCoastal,
        population: pop,
      },
    ];

    const seenNames = new Set<string>([extra.capital.toLowerCase()]);
    const seenIds = new Set<string>([capId]);
    const extraNamed = [
      ...(EXTRA_PROVINCES_BY_ISO[extra.iso] ?? []),
      ...(GLOBAL_EXPANSION_PROVINCES_BY_ISO[extra.iso] ?? []),
    ];
    for (const s of extraNamed) {
      const low = s.name.toLowerCase();
      if (seenIds.has(s.id) || seenNames.has(low)) continue;
      seenIds.add(s.id);
      seenNames.add(low);
      seeds.push(s);
    }

    // Automatically partition any remaining visible sovereign country into 2–8 real bounded provinces!
    if (geoRec && geoRec.areaPx >= 12) {
      const targetProvs =
        geoRec.areaPx >= 950
          ? 8
          : geoRec.areaPx >= 420
            ? 7
            : geoRec.areaPx >= 160
              ? 5
              : geoRec.areaPx >= 45
                ? 4
                : 3;
      if (seeds.length < targetProvs) {
        const autoSeeds = generateGeographicSubProvinces(
          extra.iso,
          extra.name,
          geoRec,
          seeds,
          geo.projection,
          targetProvs,
          extra.isCoastal
        );
        seeds.push(...autoSeeds);
      }
    }

    for (const s of seeds) {
      const isCap = Boolean(s.isCapital);
      const civFactory = isCap ? 1 : 0;
      const milFactory = isCap ? 1 : 0;
      const maxManpower = s.population + 4 + milFactory * 3;
      registerCity({
        id: s.id,
        name: s.name,
        countryCode: extra.iso,
        ownerId: extra.iso,
        lon: s.lon,
        lat: s.lat,
        isCapital: isCap,
        isMajor: Boolean(s.isMajor || isCap),
        isCoastal: s.isCoastal,
        isBorderCity: false,
        population: s.population,
        manpower: Math.round(maxManpower * 0.75),
        maxManpower,
        religion: nationReligion,
        conversionProgress: 0,
        happiness: isCap ? 74 : 70,
        buildings: {
          civ_factory: civFactory,
          mil_factory: milFactory,
          steel_mill: isCap ? 1 : 0,
          research_lab: isCap ? 1 : 0,
          reactor: 0,
          barracks: 1,
          airport: isCap ? 1 : 0,
          walls: 0,
          port: s.isCoastal && isCap ? 1 : 0,
          bazaar: 0,
          exchange: 0,
          bank: 0,
          unique: 0,
        },
        garrison: isCap
          ? { ...createZeroArmy(), infantry: 2 }
          : { ...createZeroArmy(), infantry: 2 },
        fieldArmy: isCap
          ? { ...createZeroArmy(), infantry: 2 }
          : createZeroArmy(),
        routes: [],
        upgradedThisTurn: false,
        attackedThisTurn: false,
      });
    }
  }

  // 3. Build REAL Province-to-Province Internal Border Graph using Delaunay Voronoi Adjacency!
  for (const countryCities of Object.values(citiesByCountryIso)) {
    if (countryCities.length <= 1) continue;

    const iso = countryCities[0].countryCode;
    const maxLandLinkKm =
      iso === '792'
        ? 245
        : countryCities.length >= 25
          ? 1150
          : countryCities.length >= 6
            ? 1350
            : 2600;

    if (countryCities.length >= 3) {
      const pts: Array<[number, number]> = countryCities.map((c) => [c.lon, c.lat]);
      const delaunay = Delaunay.from(pts);
      for (let i = 0; i < countryCities.length; i++) {
        const a = countryCities[i];
        for (const nIdx of delaunay.neighbors(i)) {
          const b = countryCities[nIdx];
          if (!b) continue;
          const dist = haversineKm(a.lon, a.lat, b.lon, b.lat);
          if (dist <= maxLandLinkKm) {
            addBidirectionalRoute(cities, a.id, b.id, 'land', false);
          }
        }
      }
    }

    // Guarantee internal connectivity via Minimum Spanning Tree fallback
    const connected = new Set<string>([countryCities[0].id]);
    const bfsExpand = () => {
      const queue = Array.from(connected);
      while (queue.length > 0) {
        const cur = cities[queue.shift()!];
        for (const r of cur.routes) {
          const nb = cities[r.targetId];
          if (nb && nb.countryCode === cur.countryCode && !connected.has(nb.id)) {
            connected.add(nb.id);
            queue.push(nb.id);
          }
        }
      }
    };
    bfsExpand();

    while (connected.size < countryCities.length) {
      let bestPair: [City, City] | null = null;
      let bestDist = Infinity;
      for (const a of countryCities) {
        if (!connected.has(a.id)) continue;
        for (const b of countryCities) {
          if (connected.has(b.id)) continue;
          const d = haversineKm(a.lon, a.lat, b.lon, b.lat);
          if (d < bestDist) {
            bestDist = d;
            bestPair = [a, b];
          }
        }
      }
      if (!bestPair) break;
      const isIslandSeaHop =
        bestPair[0].isCoastal &&
        bestPair[1].isCoastal &&
        (bestPair[1].id === 'gr_heraklion' ||
          bestPair[1].id === 'gr_rhodes' ||
          bestPair[0].id === 'gr_heraklion' ||
          bestPair[0].id === 'gr_rhodes' ||
          bestPair[1].id === 'gb_belfast' ||
          bestPair[0].id === 'gb_belfast');
      addBidirectionalRoute(
        cities,
        bestPair[0].id,
        bestPair[1].id,
        isIslandSeaHop ? 'sea' : 'land',
        false
      );
      connected.add(bestPair[1].id);
      bfsExpand();
    }
  }

  // 4. Connect REAL International Border-to-Border Provinces using 50m TopoJSON `neighbors()` + Cross-Border Delaunay!
  const processedPairs = new Set<string>();
  for (const [isoA, neighborIsos] of Object.entries(geo.landNeighborsByIso)) {
    const listA = citiesByCountryIso[isoA];
    if (!listA || listA.length === 0) continue;

    for (const isoB of neighborIsos) {
      const listB = citiesByCountryIso[isoB];
      if (!listB || listB.length === 0) continue;
      const pairKey = isoA < isoB ? `${isoA}::${isoB}` : `${isoB}::${isoA}`;
      if (processedPairs.has(pairKey)) continue;
      processedPairs.add(pairKey);

      const combined = [...listA, ...listB];
      const candidates: Array<{ a: City; b: City; dist: number; isDelaunay: boolean }> = [];

      const delaunayCrossPairs = new Set<string>();
      if (combined.length >= 3) {
        const d = Delaunay.from(combined.map((c) => [c.lon, c.lat] as [number, number]));
        for (let i = 0; i < combined.length; i++) {
          const ci = combined[i];
          for (const j of d.neighbors(i)) {
            const cj = combined[j];
            if (ci.countryCode !== cj.countryCode) {
              const k = ci.id < cj.id ? `${ci.id}|${cj.id}` : `${cj.id}|${ci.id}`;
              delaunayCrossPairs.add(k);
            }
          }
        }
      }

      for (const a of listA) {
        for (const b of listB) {
          const k = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
          candidates.push({
            a,
            b,
            dist: haversineKm(a.lon, a.lat, b.lon, b.lat),
            isDelaunay: delaunayCrossPairs.has(k),
          });
        }
      }
      candidates.sort((x, y) => x.dist - y.dist);

      if (!candidates[0]) continue;

      const minDist = candidates[0].dist;
      addBidirectionalRoute(cities, candidates[0].a.id, candidates[0].b.id, 'land', true);

      const maxCrossings =
        Math.max(listA.length, listB.length) >= 20
          ? 5
          : Math.max(listA.length, listB.length) >= 6
            ? 3
            : 2;
      let added = 1;
      const usedA = new Set<string>([candidates[0].a.id]);
      const usedB = new Set<string>([candidates[0].b.id]);

      for (const cand of candidates.slice(1)) {
        if (added >= maxCrossings) break;
        if (!cand.isDelaunay) continue;
        const limitKm = Math.max(minDist * 1.95, 320);
        if (cand.dist > limitKm || cand.dist > 1250) continue;
        if (usedA.has(cand.a.id) && usedB.has(cand.b.id)) continue;
        addBidirectionalRoute(cities, cand.a.id, cand.b.id, 'land', true);
        usedA.add(cand.a.id);
        usedB.add(cand.b.id);
        added += 1;
      }
    }
  }

  // 5. Connect Curated Strategic Sea Lanes
  const resolveCityId = (token: string): string | null => {
    if (cities[token]) return token;
    const mappedIso = isoAliasMap[token];
    if (mappedIso && cities[`c_${mappedIso}`]) return `c_${mappedIso}`;
    return null;
  };

  for (const [rawA, rawB] of STRATEGIC_SEA_LANES) {
    const idA = resolveCityId(rawA);
    const idB = resolveCityId(rawB);
    if (!idA || !idB) continue;
    const isCross = cities[idA].ownerId !== cities[idB].ownerId;
    addBidirectionalRoute(cities, idA, idB, 'sea', isCross);
  }

  // 6. Guarantee 100% Global Graph Connectivity
  const allIds = Object.keys(cities);
  const getComponents = () => {
    const visited = new Set<string>();
    const comps: string[][] = [];
    for (const id of allIds) {
      if (visited.has(id)) continue;
      const comp: string[] = [];
      const queue = [id];
      visited.add(id);
      while (queue.length > 0) {
        const cur = queue.shift()!;
        comp.push(cur);
        for (const r of cities[cur].routes) {
          if (!visited.has(r.targetId)) {
            visited.add(r.targetId);
            queue.push(r.targetId);
          }
        }
      }
      comps.push(comp);
    }
    return comps;
  };

  let comps = getComponents();
  while (comps.length > 1) {
    comps.sort((a, b) => b.length - a.length);
    const mainSet = new Set(comps[0]);
    const isolated = comps[1];

    let bestA: City | null = null;
    let bestB: City | null = null;
    let bestDist = Infinity;

    for (const isoCityId of isolated) {
      const a = cities[isoCityId];
      for (const mainId of mainSet) {
        const b = cities[mainId];
        const d = haversineKm(a.lon, a.lat, b.lon, b.lat);
        if (d < bestDist) {
          bestDist = d;
          bestA = a;
          bestB = b;
        }
      }
    }

    if (bestA && bestB) {
      const isSea = bestA.isCoastal || bestB.isCoastal || bestDist > 600;
      if (isSea) {
        bestA.isCoastal = true;
        bestB.isCoastal = true;
        if (bestA.buildings.port < 1) bestA.buildings.port = 1;
      }
      addBidirectionalRoute(
        cities,
        bestA.id,
        bestB.id,
        isSea ? 'sea' : 'land',
        bestA.ownerId !== bestB.ownerId
      );
    } else {
      break;
    }
    comps = getComponents();
  }

  // 7. Tag every city that has at least 1 foreign border/sea crossing as `isBorderCity`
  for (const city of Object.values(cities)) {
    const hasForeignNeighbor = city.routes.some((r) => {
      const target = cities[r.targetId];
      return Boolean(target && target.ownerId !== city.ownerId);
    });
    city.isBorderCity = hasForeignNeighbor;

    if (hasForeignNeighbor && city.countryCode === '792') {
      if (city.garrison.infantry < 2) city.garrison.infantry = 2;
      if (
        (city.id === 'tr_edirne' ||
          city.id === 'tr_kars' ||
          city.id === 'tr_van' ||
          city.id === 'tr_hatay' ||
          city.id === 'tr_gaziantep') &&
        city.fieldArmy.infantry < 2
      ) {
        city.fieldArmy.infantry = 2;
      }
    }
  }

  cachedWorldTemplate = { nations, cities };
  return cachedWorldTemplate;
}

export function cloneInitialWorld(playerNationId = '792'): {
  nations: Record<string, Nation>;
  cities: Record<string, City>;
} {
  const tpl = buildWorldTemplate();
  const nations: Record<string, Nation> = {};
  for (const [id, n] of Object.entries(tpl.nations)) {
    nations[id] = {
      ...n,
      isPlayer: id === playerNationId,
      unitLevels: { ...n.unitLevels },
      unlockedTechs: [...n.unlockedTechs],
      activeResearch: [],
    };
  }
  const cities: Record<string, City> = {};
  for (const [id, c] of Object.entries(tpl.cities)) {
    cities[id] = {
      ...c,
      buildings: { ...c.buildings },
      garrison: { ...c.garrison },
      fieldArmy: { ...c.fieldArmy },
      routes: c.routes.map((r) => ({ ...r })),
    };
  }
  return { nations, cities };
}
