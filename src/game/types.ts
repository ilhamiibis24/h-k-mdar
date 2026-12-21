export type ScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type DifficultyLevel = 'easy' | 'normal' | 'hard' | 'legendary';

export type ReligionId =
  | 'islam'
  | 'christianity_catholic'
  | 'christianity_orthodox'
  | 'christianity_protestant'
  | 'hinduism'
  | 'buddhism'
  | 'east_asian'
  | 'judaism'
  | 'traditional';

export type BuildingType =
  | 'civ_factory' // Sivil Fabrika (Lv 0-12): HOI4 sanayi geliri & ulusal inşaat indirimi
  | 'mil_factory' // Askerî Fabrika (Lv 0-12): silah üretimi, ordu maliyeti indirimi & taarruz
  | 'steel_mill' // Çelik Fabrikası (Lv 0-12): tank, topçu, uçak ve birlik yükseltmesi için çelik üretimi
  | 'research_lab' // Araştırma Tesisi (Lv 0-12): şehir içi yüksek Ar-Ge puanı & araştırma hızı
  | 'reactor' // Nükleer Reaktör (Lv 0-8): nükleer zenginleştirme & başlık üretimi
  | 'barracks' // Askerî Üs & Kışla (Lv 1-12): kara birlik sınıfları, insan gücü & elit eğitim
  | 'airport' // Havalimanı & Hava Üssü (Lv 0-10): savaş uçağı üretimi, turizm geliri & halk mutluluğu
  | 'walls' // Kale, Sur & Hava Savunma (Lv 0-12): kademeli kale görseli & savunma artışı
  | 'port' // Deniz Üssü & Liman (Lv 0-10, coastal only): deniz ulaşımı, deniz aşırı sefer & kıyı keşfi
  | 'bazaar' // Ticaret & Lojistik Merkezi (Lv 0-12): dengeli kademeli ticaret geliri & refah
  | 'exchange' // Küresel Borsa (Lv 0-10): komşu bağlantı geliri
  | 'bank' // Finans & Merkez Bankası (Lv 0-10): % şehir geliri çarpanı
  | 'unique'; // Ülkeye Özel Ulusal Yapı (Lv 0-10)

export type UnitType =
  | 'infantry'
  | 'cavalry'
  | 'artillery'
  | 'elite'
  | 'aircraft'
  | 'marines'
  | 'stealth_bomber'
  | 'mercenary';

export interface ArmyComposition {
  infantry: number;
  cavalry: number;
  artillery: number;
  elite: number;
  aircraft: number;
  marines?: number;
  stealth_bomber?: number;
  mercenary?: number;
}

export interface CityBuildings {
  civ_factory: number;
  mil_factory: number;
  steel_mill: number;
  research_lab: number;
  reactor: number;
  barracks: number;
  airport: number;
  walls: number;
  port: number;
  bazaar: number;
  exchange: number;
  bank: number;
  unique: number;
}

export type RouteType = 'land' | 'sea';

export interface CityRoute {
  targetId: string;
  type: RouteType;
  isBorderCrossing?: boolean;
}

export interface City {
  id: string;
  name: string;
  countryCode: string; // ISO 3-digit string matching countries-50m.json
  ownerId: string; // Nation ID (ISO code or id)
  lon: number;
  lat: number;
  isCapital: boolean;
  isMajor: boolean;
  isCoastal: boolean;
  isBorderCity: boolean;
  population: number; // Base economic & manpower weight (10 - 32)
  manpower: number;
  maxManpower: number;
  religion: ReligionId;
  conversionProgress: number; // 0..100 toward owner's state religion when mismatched
  happiness: number; // 0..100 local citizen happiness (scales city revenue!)
  lastFestivalTurn?: number;
  buildings: CityBuildings;
  garrison: ArmyComposition; // Şehir içi savunma garnizonu (kale içinde gösterilir)
  fieldArmy: ArmyComposition; // Şehirdeki mobil saha ordusu (haritada ayrı birlik rozetiyle gösterilir)
  routes: CityRoute[];
  upgradedThisTurn: boolean;
  attackedThisTurn: boolean;
  nukedTurn?: number; // Turn when city was hit by a nuclear strike (for fallout map overlay)
}

export interface OverseasExpedition {
  id: string;
  ownerNationId: string;
  fromCityId: string;
  targetCityId: string;
  units: ArmyComposition;
  totalTurns: number;
  turnsRemaining: number;
  launchedTurn: number;
  distanceKm: number;
  isReinforcement: boolean;
}

export type MercenaryContractId =
  | 'border_raiders'
  | 'armored_legion'
  | 'amphibious_corsairs'
  | 'black_guard';

export interface MercenaryContract {
  id: MercenaryContractId;
  name: string;
  subtitle: string;
  cost: number;
  units: Partial<ArmyComposition>;
  coastalOnly?: boolean;
  requiredTech?: TechId;
  minBarracksFallback?: number;
}

export type DiplomaticStatus = 'war' | 'truce' | 'neutral' | 'allied';

export interface DiplomaticRelation {
  status: DiplomaticStatus;
  score: number; // -100 to +100
  truceUntilTurn: number;
  tradePact: boolean;
  lastGiftTurn: number;
}

export type FlagPattern =
  | 'tr'
  | 'us'
  | 'gb'
  | 'jp'
  | 'cn'
  | 'kr'
  | 'gr'
  | 'br'
  | 'ca'
  | 'au'
  | 'nz'
  | 'in'
  | 'sa'
  | 'il'
  | 'ch'
  | 'az'
  | 'pk'
  | 'za'
  | 'eu_cross'
  | 'nordic'
  | 'h3'
  | 'v3'
  | 'h2'
  | 'v2'
  | 'h3_star'
  | 'h3_crescent'
  | 'canton_star'
  | 'tri_left';

export interface FlagSpec {
  pattern: FlagPattern;
  colors: string[]; // Primary palette colors [c0, c1, c2, optional emblem]
}

export interface CountryBuff {
  name: string;
  summary: string;
  attackBonusPct?: number;
  defenseBonusPct?: number;
  navalAttackPct?: number;
  wallDefensePct?: number;
  taxBonusPct?: number;
  tradeBonusPct?: number;
  portBonusPct?: number;
  scienceBonusPct?: number;
  manpowerRegenPct?: number;
  buildCostDiscountPct?: number;
  unitCostDiscountPct?: number;
  giftBonusFlat?: number;
  stabilityBonusPerTurn?: number;
}

export interface UniqueBuildingDef {
  name: string;
  shortEffect: string;
  baseCost: number;
  goldPerLevel: number;
  sciencePerLevel: number;
  stabilityPerLevel: number;
  manpowerCapPerLevel: number;
  attackBonusPctPerLevel: number;
  defenseBonusPctPerLevel: number;
}

export type TechBranch =
  | 'military'
  | 'naval'
  | 'air_space'
  | 'industry'
  | 'society_faith'
  | 'nuclear';

export type TechLane = 'root' | 'upper' | 'lower' | 'capstone';

export type TechId =
  // Branch 1: Military & Armored Doctrine (6)
  | 'modern_infantry'
  | 'main_battle_tanks'
  | 'autonomous_drones'
  | 'precision_missiles'
  | 'fortress_garrison_automation'
  | 'future_soldier_systems'
  // Branch 2: Naval & Overseas Expeditions (6)
  | 'blue_water_navy'
  | 'amphibious_corps'
  | 'fast_sea_transport'
  | 'coastal_artillery'
  | 'maritime_hegemony'
  | 'carrier_strike_groups'
  // Branch 3: Air Power, Radar & Space (6)
  | 'air_defense_grid'
  | 'jet_propulsion'
  | 'stealth_aviation'
  | 'satellite_recon'
  | 'orbital_radar'
  | 'hypersonic_shield'
  // Branch 4: Steel, Heavy Industry & AI (6)
  | 'bessemer_steel'
  | 'mass_production'
  | 'smart_logistics'
  | 'industrial_robotics'
  | 'ai_automation'
  | 'quantum_computing'
  // Branch 5: Society, Faith, Mercenaries & Diplomacy (6)
  | 'cultural_festivals'
  | 'cleric_academies'
  | 'global_tourism'
  | 'mercenary_guilds'
  | 'cyber_warfare'
  | 'grand_coalition'
  // Branch 6: Nuclear & Fusion Energy (7)
  | 'uranium_enrichment'
  | 'nuclear_reactors'
  | 'tactical_nukes'
  | 'thermonuclear_deterrence'
  | 'civil_nuclear_grid'
  | 'radiation_bunkers'
  | 'fusion_power';

export interface TechNode {
  id: TechId;
  branch: TechBranch;
  tier: 1 | 2 | 3 | 4 | 5;
  lane: TechLane;
  name: string;
  cost: number; // Research points required to complete (advances turn-by-turn!)
  baseTurns: number; // Nominal turn duration shown as reference
  requires?: TechId;
  requiresAny?: TechId[]; // Allows converging capstone to unlock from either branch fork
  unlocksLabel?: string; // Explicit badge for newly unlocked units or special mechanics
  shortEffect: string;
}

export interface ActiveResearchItem {
  techId: TechId;
  progress: number;
  totalCost: number;
  startedTurn: number;
}

export interface Nation {
  id: string; // e.g. '792' (Turkey ISO)
  iso: string;
  name: string;
  shortName: string;
  region: string;
  religion: ReligionId;
  color: string;
  flag: FlagSpec;
  capitalCityId: string;
  gold: number;
  steel: number; // Strategic steel resource for heavy units, aircraft & unit level upgrades
  science: number; // Accumulated scientific capacity
  taxRate: number; // 10..40 (%)
  stability: number; // 0..100
  isPlayer: boolean;
  isMajorPower: boolean;
  eliminated: boolean;
  aiPersonality: 'expansionist' | 'mercantile' | 'defensive' | 'diplomatic';
  description: string;
  buff: CountryBuff;
  uniqueBuilding: UniqueBuildingDef;
  unitLevels: Record<UnitType, number>; // Lv 1..10 independent unit upgrade levels
  unlockedTechs: TechId[];
  activeResearch: ActiveResearchItem[]; // HOI4 turn-based research slots
  nukes: number; // Ready nuclear warheads
  nuclearProgress: number; // 0..99 enrichment progress toward next warhead
}

export interface BattleReport {
  id: string;
  turn: number;
  fromCityId: string;
  fromCityName: string;
  targetCityId: string;
  targetCityName: string;
  attackerNationId: string;
  attackerNationName: string;
  defenderNationId: string;
  defenderNationName: string;
  isNaval: boolean;
  isBorderAssault: boolean;
  isEnemyOffensive?: boolean;
  attackerSent: ArmyComposition;
  defenderInitial: ArmyComposition;
  attackerLosses: ArmyComposition;
  defenderLosses: ArmyComposition;
  attackerSurviving: ArmyComposition;
  defenderSurviving: ArmyComposition;
  attackPower: number;
  defensePower: number;
  wallLevel: number;
  wallBonusPct: number;
  artilleryBreachPct: number;
  conquered: boolean;
  nationEliminatedName?: string;
  phaseLog?: string[];
}

export interface NuclearStrikeReport {
  id: string;
  turn: number;
  attackerNationId: string;
  attackerNationName: string;
  defenderNationId: string;
  defenderNationName: string;
  targetCityId: string;
  targetCityName: string;
  unitsDestroyed: number;
  unitsRemaining: number;
  wallsDestroyed: number;
  factoriesDamaged: number;
  stabilityDrop: number;
  isThermonuclear: boolean;
}

export interface DiplomaticProposal {
  id: string;
  fromNationId: string;
  type: 'peace' | 'trade' | 'alliance' | 'gift';
  goldOffered: number;
  turn: number;
  message: string;
}

export interface ChronicleEntry {
  id: string;
  turn: number;
  year: number;
  kind: 'combat' | 'diplomacy' | 'economy' | 'tech' | 'nuclear' | 'system';
  text: string;
}

export interface MapAnimation {
  id: string;
  fromCityId: string;
  toCityId: string;
  color: string;
  isNaval: boolean;
  isNuclear?: boolean;
  conquered: boolean;
  createdAt: number;
}

export interface BudgetBreakdown {
  taxIncome: number;
  civFactoryIncome: number;
  bazaarIncome: number;
  exchangeIncome: number;
  portIncome: number;
  tourismIncome: number;
  uniqueBuildingIncome: number;
  bankBonusIncome: number;
  tradePactIncome: number;
  armyUpkeep: number;
  unrestPenalty: number;
  netIncome: number;
  steelPerTurn: number;
  sciencePerTurn: number;
  researchLabScience: number;
  researchSpeedPerSlot: number;
  stabilityDelta: number;
  avgHappiness: number;
  totalCivFactories: number;
  totalMilFactories: number;
  totalSteelMills: number;
  totalAirports: number;
  totalResearchLabs: number;
  totalReactors: number;
  nuclearProgressPerTurn: number;
}

export type IntelLevel = 'full' | 'range' | 'hidden';

export interface CityIntelEntry {
  level: 'full' | 'range';
  expiresTurn: number;
  source: 'spy' | 'recon';
}

export interface CityIntelView {
  level: IntelLevel;
  sourceLabel: string;
  exactUnits?: number;
  exactGarrison?: number;
  exactFieldArmy?: number;
  minUnits?: number;
  maxUnits?: number;
  expiresTurn?: number;
}

export interface GameState {
  screen: ScreenState;
  turn: number;
  maxTurns: number | null; // null = Sınırsız sefer
  difficulty: DifficultyLevel;
  actionsUsedThisTurn: number;
  mercenariesHiredThisTurn: number;
  startYear: number;
  playerNationId: string;
  victoryTargetCities: number;
  victoryReason?: 'conquest' | 'turn_limit_win' | 'turn_limit_loss' | 'eliminated' | null;
  nations: Record<string, Nation>;
  cities: Record<string, City>;
  expeditions: OverseasExpedition[];
  relations: Record<string, DiplomaticRelation>;
  intel: Record<string, CityIntelEntry>;
  chronicle: ChronicleEntry[];
  pendingProposals: DiplomaticProposal[];
  lastBattleReport: BattleReport | null;
  enemyTurnAttacks: BattleReport[];
  lastNuclearReport: NuclearStrikeReport | null;
  victory: boolean | null;
  endlessMode: boolean;
  stats: {
    citiesConquered: number;
    battlesWon: number;
    battlesLost: number;
    buildingsConstructed: number;
    treatiesSigned: number;
    giftsSent: number;
    techsResearched: number;
    spyMissionsRun: number;
    nukesLaunched: number;
    citiesConverted?: number;
    citiesPurchased?: number;
    alliesCalled?: number;
    expeditionsLaunched?: number;
    mercenariesHired?: number;
  };
}

export interface UnitDefinition {
  type: UnitType;
  name: string;
  role: string;
  requiredBarracks: number;
  requiredAirport?: number;
  requiredPort?: number;
  requiredTech?: TechId;
  isMercenary?: boolean;
  navalAttackBonusPct?: number;
  cost: number;
  steelCost: number;
  manpowerCost: number;
  attack: number;
  defense: number;
  upkeep: number;
  wallBreachBonus: number;
}

export interface BuildingDefinition {
  type: BuildingType;
  name: string;
  category:
    | 'industrial'
    | 'research'
    | 'nuclear'
    | 'military'
    | 'aviation'
    | 'trade'
    | 'defense'
    | 'maritime'
    | 'unique';
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
  shortEffect: string;
  levelDetails: string[];
  coastalOnly?: boolean;
  requiredTech?: TechId;
}
