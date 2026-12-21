import { Nation, TechBranch, TechId, TechNode } from './types';

export const TECH_BRANCH_META: Record<
  TechBranch,
  { name: string; subtitle: string; accent: string; upperLabel: string; lowerLabel: string }
> = {
  military: {
    name: 'Kara Harbi & Zırhlı Doktrin',
    subtitle: 'Blitzkrieg tank/SİHA hattı veya füze & otomatik garnizon savunma hattı',
    accent: '#ef4444',
    upperLabel: 'Zırhlı Yarma & SİHA',
    lowerLabel: 'Füze & Otomatik Garnizon',
  },
  naval: {
    name: 'Deniz Kuvvetleri & Deniz Aşırı Sefer',
    subtitle: 'Amfibi komando & hızlı okyanus seferleri veya kıyı savunma & deniz ticareti',
    accent: '#06b6d4',
    upperLabel: 'Amfibi & Hızlı Sefer',
    lowerLabel: 'Kıyı Savunma & Ticaret',
  },
  air_space: {
    name: 'Hava Kuvvetleri, Radar & Uzay',
    subtitle: 'Süpersonik jet & hayalet bombardıman veya uydu keşif & yörünge radarı',
    accent: '#38bdf8',
    upperLabel: 'Hava Taarruz & Hayalet',
    lowerLabel: 'Uydu & Yörünge İstihbaratı',
  },
  industry: {
    name: 'Çelik, Ağır Sanayi & Yapay Zeka',
    subtitle: 'Seri üretim & lojistik veya endüstriyel robotik & yapay zeka otomasyonu',
    accent: '#d4a853',
    upperLabel: 'Üretim & Lojistik',
    lowerLabel: 'Robotik & Yapay Zeka',
  },
  society_faith: {
    name: 'Toplum, İnanç, Diplomasi & Paralı Ordu',
    subtitle: 'Din akademisi & küresel turizm veya paralı asker loncaları & siber diplomasi',
    accent: '#a855f7',
    upperLabel: 'İnanç & Küresel Turizm',
    lowerLabel: 'Paralı Ordu & Siber',
  },
  nuclear: {
    name: 'Nükleer & Füzyon Enerjisi',
    subtitle: 'Nükleer silah & caydırıcılık veya sivil nükleer enerji & sığınak kalkanı',
    accent: '#f59e0b',
    upperLabel: 'Nükleer Silah & Caydırıcılık',
    lowerLabel: 'Sivil Enerji & Sığınaklar',
  },
};

export const TECH_BRANCH_ORDER: TechBranch[] = [
  'military',
  'naval',
  'air_space',
  'industry',
  'society_faith',
  'nuclear',
];

export const TECH_NODES: TechNode[] = [
  // ── Branch 1: Kara Harbi & Zırhlı Doktrin (6) ───────────────────────────
  {
    id: 'modern_infantry',
    branch: 'military',
    tier: 1,
    lane: 'root',
    name: 'Modern Piyade Teçhizatı',
    cost: 60,
    baseTurns: 2,
    shortEffect: 'Tüm birliklerin saldırı gücü +%15, piyade savunması +%12 artar.',
  },
  {
    id: 'main_battle_tanks',
    branch: 'military',
    tier: 2,
    lane: 'upper',
    name: 'Yeni Nesil Tanklar (MBT)',
    cost: 115,
    baseTurns: 3,
    requires: 'modern_infantry',
    shortEffect: 'Zırhlı Tank gücü +%28, sur yıkımı +%18, birlik yükseltme çeliği -%12.',
  },
  {
    id: 'autonomous_drones',
    branch: 'military',
    tier: 3,
    lane: 'upper',
    name: 'Otonom SİHA & Sürü Doktrini',
    cost: 205,
    baseTurns: 4,
    requires: 'main_battle_tanks',
    shortEffect: 'SİHA & Özel Kuvvet gücü +%35 artar, tüm ordu bakımı -%22 düşer.',
  },
  {
    id: 'precision_missiles',
    branch: 'military',
    tier: 2,
    lane: 'lower',
    name: 'Hassas Güdümlü Füzeler',
    cost: 120,
    baseTurns: 3,
    requires: 'modern_infantry',
    shortEffect: 'Füze & Topçu gücü +%32, kale/sur gedik açma +%35 artar.',
  },
  {
    id: 'fortress_garrison_automation',
    branch: 'military',
    tier: 3,
    lane: 'lower',
    name: 'Otomatik Garnizon Savunma Ağı',
    cost: 195,
    baseTurns: 4,
    requires: 'precision_missiles',
    unlocksLabel: 'Özellik: Oto-Garnizon',
    shortEffect: 'Sur kurulu şehirler her 2 turda +1 ücretsiz garnizon piyadesi kazanır; garnizon savunması +%25.',
  },
  {
    id: 'future_soldier_systems',
    branch: 'military',
    tier: 4,
    lane: 'capstone',
    name: 'Dış İskelet & Komuta Ağı',
    cost: 310,
    baseTurns: 5,
    requiresAny: ['autonomous_drones', 'fortress_garrison_automation'],
    unlocksLabel: 'Özellik: +1 Tur Hareketi',
    shortEffect: 'Tüm birlik taarruzu +%20, küresel savunma +%15, tur başı +1 hareket hakkı.',
  },

  // ── Branch 2: Deniz Kuvvetleri & Deniz Aşırı Seferler (6) ──────────────
  {
    id: 'blue_water_navy',
    branch: 'naval',
    tier: 1,
    lane: 'root',
    name: 'Açık Deniz Donanması',
    cost: 60,
    baseTurns: 2,
    shortEffect: 'Liman geliri +%25, deniz aşırı sefer ikmal maliyeti -%25 azalır.',
  },
  {
    id: 'amphibious_corps',
    branch: 'naval',
    tier: 2,
    lane: 'upper',
    name: 'Amfibi Çıkarma Kolordusu',
    cost: 115,
    baseTurns: 3,
    requires: 'blue_water_navy',
    unlocksLabel: 'Yeni Birlik: Amfibi Komando',
    shortEffect: 'Limanlarda Amfibi Komando basımını açar (+%45 deniz çıkarma bonusu).',
  },
  {
    id: 'fast_sea_transport',
    branch: 'naval',
    tier: 3,
    lane: 'upper',
    name: 'Hızlı Deniz Aşırı Konvoylar',
    cost: 190,
    baseTurns: 4,
    requires: 'amphibious_corps',
    unlocksLabel: 'Özellik: -1 Tur Deniz Seferi',
    shortEffect: 'Tüm deniz aşırı sefer süreleri 1 tur kısalır, deniz çıkarması +%25 güçlenir.',
  },
  {
    id: 'coastal_artillery',
    branch: 'naval',
    tier: 2,
    lane: 'lower',
    name: 'Kıyı Savunma Bataryaları',
    cost: 110,
    baseTurns: 3,
    requires: 'blue_water_navy',
    shortEffect: 'Tüm kıyı şehirlerinin savunması +%35 artar, deniz ablukasına direnç sağlar.',
  },
  {
    id: 'maritime_hegemony',
    branch: 'naval',
    tier: 3,
    lane: 'lower',
    name: 'Küresel Deniz Ticaret Ağı',
    cost: 185,
    baseTurns: 4,
    requires: 'coastal_artillery',
    shortEffect: 'Liman geliri +%40, ticaret paktı geliri +%25, kıyı şehir mutluluğu +6.',
  },
  {
    id: 'carrier_strike_groups',
    branch: 'naval',
    tier: 4,
    lane: 'capstone',
    name: 'Uçak Gemisi Taarruz Grubu',
    cost: 305,
    baseTurns: 5,
    requiresAny: ['fast_sea_transport', 'maritime_hegemony'],
    unlocksLabel: 'Özellik: +2 Eşzamanlı Filo',
    shortEffect: 'Deniz aşırı sefer taarruzu +%35, ek -1 tur sefer hızı, +2 eşzamanlı deniz filosu kapasitesi.',
  },

  // ── Branch 3: Hava Kuvvetleri, Radar & Uzay (6) ────────────────────────
  {
    id: 'air_defense_grid',
    branch: 'air_space',
    tier: 1,
    lane: 'root',
    name: 'Entegre Hava Savunma',
    cost: 60,
    baseTurns: 2,
    shortEffect: 'Tahkimat/kale savunması +%30, nükleer saldırı hasarı -%22 azalır.',
  },
  {
    id: 'jet_propulsion',
    branch: 'air_space',
    tier: 2,
    lane: 'upper',
    name: 'Süpersonik Jet Motorları',
    cost: 120,
    baseTurns: 3,
    requires: 'air_defense_grid',
    shortEffect: 'Savaş Uçağı Filosu gücü +%28, havalimanı turizmi +%20 artar.',
  },
  {
    id: 'stealth_aviation',
    branch: 'air_space',
    tier: 3,
    lane: 'upper',
    name: '5. Nesil Hayalet Havacılık',
    cost: 215,
    baseTurns: 4,
    requires: 'jet_propulsion',
    unlocksLabel: 'Yeni Birlik: Hayalet Bombardıman',
    shortEffect: 'Havalimanı Sv.2+ şehirlerde Hayalet Bombardıman Uçağı açar; hava taarruzu +%38, sur yıkımı +%25.',
  },
  {
    id: 'satellite_recon',
    branch: 'air_space',
    tier: 2,
    lane: 'lower',
    name: 'Uydu Keşif Ağı',
    cost: 125,
    baseTurns: 3,
    requires: 'air_defense_grid',
    unlocksLabel: 'Özellik: Komşu İstihbaratı',
    shortEffect: 'Komşu ülkelerin şehirleri tahmini (~), sınır ve kıyı şehirleri kesin görünür.',
  },
  {
    id: 'orbital_radar',
    branch: 'air_space',
    tier: 3,
    lane: 'lower',
    name: 'Küresel Yörünge Radarı',
    cost: 210,
    baseTurns: 4,
    requires: 'satellite_recon',
    unlocksLabel: 'Özellik: Küresel Keşif',
    shortEffect: 'Dünyadaki tüm kıyı ve büyük şehirlerin asker durumu görünür; nükleer hasar -%20 daha azalır.',
  },
  {
    id: 'hypersonic_shield',
    branch: 'air_space',
    tier: 4,
    lane: 'capstone',
    name: 'Hipersonik Kalkan & Yörünge',
    cost: 320,
    baseTurns: 5,
    requiresAny: ['stealth_aviation', 'orbital_radar'],
    shortEffect: 'Küresel savunma +%25, kıyı savunması +%30, istikrar +3/tur, barış şansı +20.',
  },

  // ── Branch 4: Çelik, Ağır Sanayi & Yapay Zeka (6) ──────────────────────
  {
    id: 'bessemer_steel',
    branch: 'industry',
    tier: 1,
    lane: 'root',
    name: 'İleri Çelik Metalurjisi',
    cost: 55,
    baseTurns: 2,
    shortEffect: 'Çelik Fabrikası üretimi +%35, birlik seviye yükseltme maliyeti -%15.',
  },
  {
    id: 'mass_production',
    branch: 'industry',
    tier: 2,
    lane: 'upper',
    name: 'Seri Üretim Bantları',
    cost: 110,
    baseTurns: 3,
    requires: 'bessemer_steel',
    shortEffect: 'Sivil & Askerî Fabrika verimi +%28, bina inşa maliyeti -%12.',
  },
  {
    id: 'smart_logistics',
    branch: 'industry',
    tier: 3,
    lane: 'upper',
    name: 'Akıllı Limanlar & Lojistik',
    cost: 185,
    baseTurns: 4,
    requires: 'mass_production',
    unlocksLabel: 'Özellik: +1 Hareket & -1T Sefer',
    shortEffect: '+1 hareket hakkı/tur, deniz aşırı sefer -1 tur, liman +%35, ticaret +%22.',
  },
  {
    id: 'industrial_robotics',
    branch: 'industry',
    tier: 2,
    lane: 'lower',
    name: 'Endüstriyel Robotik Hatları',
    cost: 120,
    baseTurns: 3,
    requires: 'bessemer_steel',
    shortEffect: 'Çelik üretimi +%25, bina inşa maliyeti -%15 daha düşer, fabrika geliri +%18.',
  },
  {
    id: 'ai_automation',
    branch: 'industry',
    tier: 3,
    lane: 'lower',
    name: 'Yapay Zeka Otomasyonu',
    cost: 210,
    baseTurns: 4,
    requires: 'industrial_robotics',
    unlocksLabel: 'Özellik: +1 Ar-Ge Yuvası',
    shortEffect: '+1 Araştırma Yuvası (Toplam 3), vergi +%25, çelik +%25, insan gücü +%22.',
  },
  {
    id: 'quantum_computing',
    branch: 'industry',
    tier: 4,
    lane: 'capstone',
    name: 'Kuantum Bilişim Ağı',
    cost: 320,
    baseTurns: 5,
    requiresAny: ['smart_logistics', 'ai_automation'],
    unlocksLabel: 'Özellik: +1 Ar-Ge Yuvası',
    shortEffect: '+1 Araştırma Yuvası (Toplam 4), Ar-Ge hızı +%45, toplam hazine +%25.',
  },

  // ── Branch 5: Toplum, İnanç, Diplomasi & Paralı Ordu (6) ───────────────
  {
    id: 'cultural_festivals',
    branch: 'society_faith',
    tier: 1,
    lane: 'root',
    name: 'Kültür & Refah Reformu',
    cost: 55,
    baseTurns: 2,
    shortEffect: 'Tüm şehirlerde yerel halk mutluluğu +10 artar, istikrar +2/tur.',
  },
  {
    id: 'cleric_academies',
    branch: 'society_faith',
    tier: 2,
    lane: 'upper',
    name: 'İlahiyat & Din Adamı Akademisi',
    cost: 115,
    baseTurns: 3,
    requires: 'cultural_festivals',
    shortEffect: 'Din adamı dönüştürme hızı +%55, maliyeti -%30, dinî huzursuzluk azalır.',
  },
  {
    id: 'global_tourism',
    branch: 'society_faith',
    tier: 3,
    lane: 'upper',
    name: 'Küresel Havacılık & Turizm',
    cost: 185,
    baseTurns: 4,
    requires: 'cleric_academies',
    shortEffect: 'Havalimanı turizm geliri +%50, şehir mutluluğu +8, şehir satın alma -%15.',
  },
  {
    id: 'mercenary_guilds',
    branch: 'society_faith',
    tier: 2,
    lane: 'lower',
    name: 'Paralı Asker Sözleşmeleri',
    cost: 115,
    baseTurns: 3,
    requires: 'cultural_festivals',
    unlocksLabel: 'Yeni Sözleşme: Kara Muhafızlar',
    shortEffect: 'Seçkin Kara Muhafız paralı alayını açar; paralı asker kiralama & bakımı -%25, güç +%25.',
  },
  {
    id: 'cyber_warfare',
    branch: 'society_faith',
    tier: 3,
    lane: 'lower',
    name: 'Siber İstihbarat & Diplomasi',
    cost: 195,
    baseTurns: 4,
    requires: 'mercenary_guilds',
    shortEffect: 'Casusluk maliyeti -%45, diplomatik hediye etkisi +6, ticaret paktı +%35.',
  },
  {
    id: 'grand_coalition',
    branch: 'society_faith',
    tier: 4,
    lane: 'capstone',
    name: 'Büyük Koalisyon Konseyi',
    cost: 300,
    baseTurns: 5,
    requiresAny: ['global_tourism', 'cyber_warfare'],
    shortEffect: 'Müttefiki savaşa çağırma şansı +%25, barış şansı +20, ticaret paktı +%30.',
  },

  // ── Branch 6: Nükleer & Füzyon Enerjisi (7) ────────────────────────────
  {
    id: 'uranium_enrichment',
    branch: 'nuclear',
    tier: 1,
    lane: 'root',
    name: 'Uranyum Zenginleştirme',
    cost: 75,
    baseTurns: 2,
    shortEffect: 'Nükleer programın temelini atar; fabrika ve enerji geliri +%14.',
  },
  {
    id: 'nuclear_reactors',
    branch: 'nuclear',
    tier: 2,
    lane: 'upper',
    name: 'Nükleer Reaktör İnşası',
    cost: 135,
    baseTurns: 3,
    requires: 'uranium_enrichment',
    unlocksLabel: 'Yeni Bina: Nükleer Reaktör',
    shortEffect: 'Şehirlerde Nükleer Reaktör kurulumunu açar (her tur zenginleştirme).',
  },
  {
    id: 'tactical_nukes',
    branch: 'nuclear',
    tier: 3,
    lane: 'upper',
    name: 'Taktik Nükleer Başlık',
    cost: 210,
    baseTurns: 4,
    requires: 'nuclear_reactors',
    unlocksLabel: 'Özellik: Nükleer Saldırı',
    shortEffect: 'Nükleer başlık üretimi ve düşman şehirlere Nükleer Saldırı yetkisi açar.',
  },
  {
    id: 'thermonuclear_deterrence',
    branch: 'nuclear',
    tier: 4,
    lane: 'upper',
    name: 'Termonükleer Caydırıcılık',
    cost: 280,
    baseTurns: 5,
    requires: 'tactical_nukes',
    shortEffect: 'Nükleer başlık üretimi +%55 hızlanır, yıkım +%15, barış şansı +18.',
  },
  {
    id: 'civil_nuclear_grid',
    branch: 'nuclear',
    tier: 2,
    lane: 'lower',
    name: 'Sivil Nükleer Enerji Şebekesi',
    cost: 130,
    baseTurns: 3,
    requires: 'uranium_enrichment',
    shortEffect: 'Tüm şehirlerde fabrika geliri +%18, çelik +%20, yerel mutluluk +6 artar.',
  },
  {
    id: 'radiation_bunkers',
    branch: 'nuclear',
    tier: 3,
    lane: 'lower',
    name: 'Ulusal Nükleer Sığınak Ağı',
    cost: 200,
    baseTurns: 4,
    requires: 'civil_nuclear_grid',
    shortEffect: 'Gelen nükleer saldırı hasarı -%40 azalır, tüm şehir savunması +%15, istikrar +2/tur.',
  },
  {
    id: 'fusion_power',
    branch: 'nuclear',
    tier: 5,
    lane: 'capstone',
    name: 'Temiz Füzyon Enerjisi',
    cost: 360,
    baseTurns: 6,
    requiresAny: ['thermonuclear_deterrence', 'radiation_bunkers'],
    shortEffect: 'Toplam hazine +%25, çelik +%35, tüm şehirlerde +10 mutluluk, Ar-Ge +%25.',
  },
];

export const TECH_BY_ID: Record<TechId, TechNode> = Object.fromEntries(
  TECH_NODES.map((n) => [n.id, n])
) as Record<TechId, TechNode>;

export interface TechModifiers {
  attackPct: number;
  infantryDefensePct: number;
  artilleryAttackPct: number;
  cavalryElitePct: number;
  airAttackPct: number;
  mercenaryPowerPct: number;
  mercenaryCostDiscountPct: number;
  garrisonDefensePct: number;
  autoGarrisonRegen: boolean;
  wallBreachBonusPct: number;
  upkeepDiscountPct: number;
  factoryOutputPct: number;
  steelOutputPct: number;
  unitUpgradeDiscountPct: number;
  tradeIncomePct: number;
  tourismIncomePct: number;
  taxIncomePct: number;
  buildCostDiscountPct: number;
  grossIncomePct: number;
  wallDefensePct: number;
  navalAttackPct: number;
  expeditionCostDiscountPct: number;
  expeditionTurnReduction: number;
  extraExpeditionSlots: number;
  portIncomePct: number;
  coastalDefensePct: number;
  globalDefensePct: number;
  globalOrbitalRadar: boolean;
  giftRelationFlat: number;
  tradePactPct: number;
  stabilityPerTurn: number;
  happinessBonus: number;
  conversionSpeedPct: number;
  clericCostDiscountPct: number;
  cityPurchaseDiscountPct: number;
  allyCallBonusFlat: number;
  extraActionsPerTurn: number;
  manpowerRegenPct: number;
  peaceChanceFlat: number;
  researchSpeedPct: number;
  spyCostDiscountPct: number;
  nuclearDamageReductionPct: number;
  nuclearProductionBonusPct: number;
  extraResearchSlots: number;
}

export function getTechModifiers(unlocked: TechId[]): TechModifiers {
  const has = (id: TechId) => unlocked.includes(id);
  return {
    attackPct:
      (has('modern_infantry') ? 15 : 0) +
      (has('main_battle_tanks') ? 8 : 0) +
      (has('future_soldier_systems') ? 20 : 0),
    infantryDefensePct: has('modern_infantry') ? 12 : 0,
    artilleryAttackPct: has('precision_missiles') ? 32 : 0,
    cavalryElitePct:
      (has('main_battle_tanks') ? 28 : 0) + (has('autonomous_drones') ? 35 : 0),
    airAttackPct:
      (has('jet_propulsion') ? 28 : 0) + (has('stealth_aviation') ? 38 : 0),
    mercenaryPowerPct: has('mercenary_guilds') ? 25 : 0,
    mercenaryCostDiscountPct: has('mercenary_guilds') ? 25 : 0,
    garrisonDefensePct: has('fortress_garrison_automation') ? 25 : 0,
    autoGarrisonRegen: has('fortress_garrison_automation'),
    wallBreachBonusPct:
      (has('main_battle_tanks') ? 18 : 0) +
      (has('precision_missiles') ? 35 : 0) +
      (has('stealth_aviation') ? 25 : 0),
    upkeepDiscountPct: has('autonomous_drones') ? 22 : 0,
    factoryOutputPct:
      (has('mass_production') ? 28 : 0) +
      (has('industrial_robotics') ? 18 : 0) +
      (has('uranium_enrichment') ? 14 : 0) +
      (has('civil_nuclear_grid') ? 18 : 0),
    steelOutputPct:
      (has('bessemer_steel') ? 35 : 0) +
      (has('industrial_robotics') ? 25 : 0) +
      (has('ai_automation') ? 25 : 0) +
      (has('civil_nuclear_grid') ? 20 : 0) +
      (has('fusion_power') ? 35 : 0),
    unitUpgradeDiscountPct:
      (has('bessemer_steel') ? 15 : 0) + (has('main_battle_tanks') ? 12 : 0),
    tradeIncomePct: has('smart_logistics') ? 22 : 0,
    tourismIncomePct:
      (has('jet_propulsion') ? 20 : 0) + (has('global_tourism') ? 50 : 0),
    taxIncomePct: has('ai_automation') ? 25 : 0,
    buildCostDiscountPct:
      (has('mass_production') ? 12 : 0) + (has('industrial_robotics') ? 15 : 0),
    grossIncomePct:
      (has('quantum_computing') ? 25 : 0) + (has('fusion_power') ? 25 : 0),
    wallDefensePct: has('air_defense_grid') ? 30 : 0,
    navalAttackPct:
      (has('smart_logistics') ? 20 : 0) +
      (has('fast_sea_transport') ? 25 : 0) +
      (has('carrier_strike_groups') ? 35 : 0),
    expeditionCostDiscountPct: has('blue_water_navy') ? 25 : 0,
    expeditionTurnReduction:
      (has('fast_sea_transport') ? 1 : 0) +
      (has('smart_logistics') ? 1 : 0) +
      (has('carrier_strike_groups') ? 1 : 0),
    extraExpeditionSlots: has('carrier_strike_groups') ? 2 : 0,
    portIncomePct:
      (has('blue_water_navy') ? 25 : 0) +
      (has('smart_logistics') ? 35 : 0) +
      (has('maritime_hegemony') ? 40 : 0),
    coastalDefensePct:
      (has('coastal_artillery') ? 35 : 0) + (has('hypersonic_shield') ? 30 : 0),
    globalDefensePct:
      (has('hypersonic_shield') ? 25 : 0) +
      (has('future_soldier_systems') ? 15 : 0) +
      (has('radiation_bunkers') ? 15 : 0),
    globalOrbitalRadar: has('orbital_radar'),
    giftRelationFlat: has('cyber_warfare') ? 6 : 0,
    tradePactPct:
      (has('maritime_hegemony') ? 25 : 0) +
      (has('cyber_warfare') ? 35 : 0) +
      (has('grand_coalition') ? 30 : 0),
    stabilityPerTurn:
      (has('cultural_festivals') ? 2 : 0) +
      (has('hypersonic_shield') ? 3 : 0) +
      (has('radiation_bunkers') ? 2 : 0),
    happinessBonus:
      (has('cultural_festivals') ? 10 : 0) +
      (has('global_tourism') ? 8 : 0) +
      (has('civil_nuclear_grid') ? 6 : 0) +
      (has('fusion_power') ? 10 : 0),
    conversionSpeedPct: has('cleric_academies') ? 55 : 0,
    clericCostDiscountPct: has('cleric_academies') ? 30 : 0,
    cityPurchaseDiscountPct: has('global_tourism') ? 15 : 0,
    allyCallBonusFlat: has('grand_coalition') ? 25 : 0,
    extraActionsPerTurn:
      (has('smart_logistics') ? 1 : 0) + (has('future_soldier_systems') ? 1 : 0),
    manpowerRegenPct: has('ai_automation') ? 22 : 0,
    peaceChanceFlat:
      (has('hypersonic_shield') ? 20 : 0) +
      (has('thermonuclear_deterrence') ? 18 : 0) +
      (has('grand_coalition') ? 20 : 0),
    researchSpeedPct:
      (has('quantum_computing') ? 45 : 0) + (has('fusion_power') ? 25 : 0),
    spyCostDiscountPct: has('cyber_warfare') ? 45 : 0,
    nuclearDamageReductionPct:
      (has('air_defense_grid') ? 22 : 0) +
      (has('orbital_radar') ? 20 : 0) +
      (has('radiation_bunkers') ? 40 : 0),
    nuclearProductionBonusPct: has('thermonuclear_deterrence') ? 55 : 0,
    extraResearchSlots:
      (has('ai_automation') ? 1 : 0) + (has('quantum_computing') ? 1 : 0),
  };
}

export function getMaxResearchSlots(nation: Nation): number {
  const mods = getTechModifiers(nation.unlockedTechs);
  return 2 + mods.extraResearchSlots;
}

export function isTechPrereqMet(nation: Nation, node: TechNode): boolean {
  if (node.requires && !nation.unlockedTechs.includes(node.requires)) {
    return false;
  }
  if (node.requiresAny && node.requiresAny.length > 0) {
    return node.requiresAny.some((reqId) => nation.unlockedTechs.includes(reqId));
  }
  return true;
}

export function canStartResearch(
  nation: Nation,
  techId: TechId
): { allowed: boolean; reason?: string; node: TechNode } {
  const node = TECH_BY_ID[techId];
  if (nation.unlockedTechs.includes(techId)) {
    return { allowed: false, reason: 'Araştırma tamamlandı', node };
  }
  if ((nation.activeResearch ?? []).some((r) => r.techId === techId)) {
    return { allowed: false, reason: 'Şu an araştırılıyor', node };
  }
  if (!isTechPrereqMet(nation, node)) {
    if (node.requires) {
      return {
        allowed: false,
        reason: `Önce "${TECH_BY_ID[node.requires].name}" tamamlanmalı`,
        node,
      };
    }
    if (node.requiresAny && node.requiresAny.length > 0) {
      const names = node.requiresAny.map((id) => TECH_BY_ID[id].name).join(' veya ');
      return {
        allowed: false,
        reason: `Önce "${names}" tamamlanmalı`,
        node,
      };
    }
  }
  const maxSlots = getMaxResearchSlots(nation);
  if ((nation.activeResearch ?? []).length >= maxSlots) {
    return {
      allowed: false,
      reason: `Tüm araştırma yuvaları dolu (${maxSlots}/${maxSlots})`,
      node,
    };
  }
  return { allowed: true, node };
}

// Legacy alias kept for clean compatibility
export const canResearchTech = canStartResearch;
