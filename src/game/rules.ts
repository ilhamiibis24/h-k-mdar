import {
  ActiveResearchItem,
  ArmyComposition,
  BattleReport,
  BudgetBreakdown,
  BuildingType,
  ChronicleEntry,
  City,
  CityIntelEntry,
  CityIntelView,
  DifficultyLevel,
  DiplomaticProposal,
  DiplomaticRelation,
  GameState,
  MercenaryContract,
  MercenaryContractId,
  Nation,
  NuclearStrikeReport,
  OverseasExpedition,
  TechId,
  UnitType,
} from './types';
import {
  AIRPORT_HAPPINESS_BY_LV,
  AIRPORT_TOURISM_BY_LV,
  BARRACKS_COMBAT_BONUS_BY_LV,
  BARRACKS_MANPOWER_BY_LV,
  BAZAAR_INCOME_BY_LV,
  BANK_MULTIPLIER_PCT_BY_LV,
  BUILDING_DEFINITIONS,
  CIV_FACTORY_INCOME_BY_LV,
  EXCHANGE_ROUTE_INCOME_BY_LV,
  MAX_MERCENARIES_PER_TURN,
  MAX_UNIT_LEVEL,
  MERCENARY_CONTRACTS,
  MIL_FACTORY_MANPOWER_BY_LV,
  PORT_INCOME_BY_LV,
  PORT_NAVAL_ATK_PCT_BY_LV,
  REACTOR_ENRICHMENT_BY_LV,
  RELIGION_META,
  RESEARCH_LAB_POINTS_BY_LV,
  STEEL_MILL_OUTPUT_BY_LV,
  UNIT_DEFINITIONS,
  UNIT_LEVEL_MULT_BY_LV,
  UNIT_ORDER,
  WALL_DEFENSE_PCT_BY_LV,
  cloneInitialWorld,
} from './worldData';
import { haversineKm } from './mapGeometry';
import {
  TECH_BY_ID,
  TECH_NODES,
  canStartResearch,
  getMaxResearchSlots,
  getTechModifiers,
} from './techTree';

export const GIFT_COST = 220;
export const GIFT_RELATION_BOOST = 9;
export const GIFT_COOLDOWN_TURNS = 3;
export const TRADE_PACT_MIN_SCORE = 30;
export const ALLIANCE_MIN_SCORE = 65;
export const CLERIC_BASE_COST = 70;
export const FESTIVAL_COST = 65;
export const FESTIVAL_COOLDOWN_TURNS = 2;
export const TRUCE_DURATION_TURNS = 5;
export const VICTORY_CITY_TARGET = 25;
export const SPY_MISSION_COST = 55;
export const SPY_DURATION_TURNS = 4;
export const BORDER_RECON_COST = 95;
export const BORDER_RECON_DURATION_TURNS = 3;
export const TAX_RATES = [10, 15, 20, 25, 30, 35, 40] as const;

export interface DifficultySpec {
  id: DifficultyLevel;
  label: string;
  shortDesc: string;
  aiIncomeMult: number;
  aiCombatMult: number;
  aiAggressionTurn: number;
  aiWinChanceThreshold: number;
  aiMaxAttacksPerTurn: number;
  aiRecruitBudgetReserve: number;
  aiBuildAttempts: number;
  playerBuildCostMult: number;
  playerStartGoldMult: number;
  baseActionsPerTurn: number;
}

export const DIFFICULTY_CONFIG: Record<DifficultyLevel, DifficultySpec> = {
  easy: {
    id: 'easy',
    label: 'Kolay',
    shortDesc: 'Rahat ekonomi · Pasif YZ · 5 hareket/tur',
    aiIncomeMult: 0.85,
    aiCombatMult: 0.9,
    aiAggressionTurn: 8,
    aiWinChanceThreshold: 64,
    aiMaxAttacksPerTurn: 1,
    aiRecruitBudgetReserve: 90,
    aiBuildAttempts: 1,
    playerBuildCostMult: 0.92,
    playerStartGoldMult: 1.0,
    baseActionsPerTurn: 5,
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    shortDesc: 'Dengeli zorluk · Aktif YZ · 4 hareket/tur',
    aiIncomeMult: 1.08,
    aiCombatMult: 1.04,
    aiAggressionTurn: 4,
    aiWinChanceThreshold: 54,
    aiMaxAttacksPerTurn: 2,
    aiRecruitBudgetReserve: 55,
    aiBuildAttempts: 2,
    playerBuildCostMult: 1.12,
    playerStartGoldMult: 0.82,
    baseActionsPerTurn: 4,
  },
  hard: {
    id: 'hard',
    label: 'Zor',
    shortDesc: 'Saldırgan YZ · Yüksek maliyet · 3 hareket/tur',
    aiIncomeMult: 1.32,
    aiCombatMult: 1.16,
    aiAggressionTurn: 2,
    aiWinChanceThreshold: 48,
    aiMaxAttacksPerTurn: 2,
    aiRecruitBudgetReserve: 35,
    aiBuildAttempts: 2,
    playerBuildCostMult: 1.28,
    playerStartGoldMult: 0.72,
    baseActionsPerTurn: 3,
  },
  legendary: {
    id: 'legendary',
    label: 'Efsanevi',
    shortDesc: 'Acımasız YZ · Sert ekonomi · 3 hareket/tur',
    aiIncomeMult: 1.55,
    aiCombatMult: 1.28,
    aiAggressionTurn: 2,
    aiWinChanceThreshold: 44,
    aiMaxAttacksPerTurn: 3,
    aiRecruitBudgetReserve: 25,
    aiBuildAttempts: 3,
    playerBuildCostMult: 1.45,
    playerStartGoldMult: 0.62,
    baseActionsPerTurn: 3,
  },
};

export const TURN_LIMIT_OPTIONS: Array<{ value: number | null; label: string; desc: string }> = [
  { value: 50, label: '50 Tur', desc: 'Hızlı Sefer' },
  { value: 100, label: '100 Tur', desc: 'Standart' },
  { value: 200, label: '200 Tur', desc: 'Uzun Savaş' },
  { value: null, label: 'Sınırsız', desc: 'Fetih Odaklı' },
];

export function getMaxActionsPerTurn(
  state: GameState,
  nationId: string = state.playerNationId
): number {
  const spec = DIFFICULTY_CONFIG[state.difficulty ?? 'normal'];
  const nation = state.nations[nationId];
  const techBonus = nation ? getTechModifiers(nation.unlockedTechs).extraActionsPerTurn : 0;
  return spec.baseActionsPerTurn + techBonus;
}

export function getRemainingActions(state: GameState): number {
  return Math.max(0, getMaxActionsPerTurn(state) - (state.actionsUsedThisTurn ?? 0));
}

function getUniqueProgressiveFactor(level: number): number {
  if (level <= 0) return 0;
  return level + Math.max(0, level - 2) * 0.45;
}

export function getBuildingProgressiveSummary(
  type: BuildingType,
  level: number,
  nation?: Nation
): string {
  const lv = Math.max(0, level);
  switch (type) {
    case 'research_lab':
      return `+${RESEARCH_LAB_POINTS_BY_LV[lv] ?? 0} Ar-Ge/tur`;
    case 'steel_mill':
      return `+${STEEL_MILL_OUTPUT_BY_LV[lv] ?? 0} çelik/tur`;
    case 'civ_factory':
      return `+${CIV_FACTORY_INCOME_BY_LV[lv] ?? 0} altın/tur`;
    case 'mil_factory':
      return `+${MIL_FACTORY_MANPOWER_BY_LV[lv] ?? 0} insan gücü · +%${Math.round(lv * 1.8)} ordu`;
    case 'barracks':
      return `+%${BARRACKS_COMBAT_BONUS_BY_LV[lv] ?? 0} saldırı · +${BARRACKS_MANPOWER_BY_LV[lv] ?? 0} insan gücü`;
    case 'airport':
      return `+${AIRPORT_TOURISM_BY_LV[lv] ?? 0} turizm · +${AIRPORT_HAPPINESS_BY_LV[lv] ?? 0} mutluluk${lv >= 1 ? ' · Uçak açık' : ''}`;
    case 'walls':
      return `+%${WALL_DEFENSE_PCT_BY_LV[lv] ?? 0} kale savunması`;
    case 'bazaar':
      return `+${BAZAAR_INCOME_BY_LV[lv] ?? 0} altın/tur · +${Math.min(25, lv * 2)} mutluluk`;
    case 'exchange':
      return `+${EXCHANGE_ROUTE_INCOME_BY_LV[lv] ?? 0}/hat ticaret`;
    case 'port':
      return `+${PORT_INCOME_BY_LV[lv] ?? 0} altın · +%${PORT_NAVAL_ATK_PCT_BY_LV[lv] ?? 0} deniz`;
    case 'bank':
      return `+%${BANK_MULTIPLIER_PCT_BY_LV[lv] ?? 0} şehir geliri`;
    case 'reactor':
      return `+%${REACTOR_ENRICHMENT_BY_LV[lv] ?? 0} zenginleştirme/tur`;
    case 'unique': {
      const f = getUniqueProgressiveFactor(lv);
      const g = Math.round(f * (nation?.uniqueBuilding.goldPerLevel ?? 16));
      const atk = Math.round(f * (nation?.uniqueBuilding.attackBonusPctPerLevel ?? 0));
      const def = Math.round(f * (nation?.uniqueBuilding.defenseBonusPctPerLevel ?? 0));
      const sci = Math.round(f * (nation?.uniqueBuilding.sciencePerLevel ?? 0));
      const parts: string[] = [];
      if (g > 0) parts.push(`+${g} altın`);
      if (atk > 0) parts.push(`+%${atk} sld`);
      if (def > 0) parts.push(`+%${def} svn`);
      if (sci > 0) parts.push(`+${sci} Ar-Ge`);
      return parts.length > 0 ? parts.join(' · ') : 'Kurulmadı';
    }
    default:
      return '';
  }
}

export function getRelationKey(a: string, b: string): string {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}

export function getRelation(state: GameState, a: string, b: string): DiplomaticRelation {
  const key = getRelationKey(a, b);
  return (
    state.relations[key] ?? {
      status: 'neutral',
      score: 0,
      truceUntilTurn: 0,
      tradePact: false,
      lastGiftTurn: -10,
    }
  );
}

export function totalUnits(army?: ArmyComposition | null): number {
  if (!army) return 0;
  return (
    (army.infantry ?? 0) +
    (army.cavalry ?? 0) +
    (army.artillery ?? 0) +
    (army.elite ?? 0) +
    (army.aircraft ?? 0) +
    (army.marines ?? 0) +
    (army.stealth_bomber ?? 0) +
    (army.mercenary ?? 0)
  );
}

export function emptyArmy(): ArmyComposition {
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

export function cloneArmy(army?: ArmyComposition | null): ArmyComposition {
  return {
    infantry: army?.infantry ?? 0,
    cavalry: army?.cavalry ?? 0,
    artillery: army?.artillery ?? 0,
    elite: army?.elite ?? 0,
    aircraft: army?.aircraft ?? 0,
    marines: army?.marines ?? 0,
    stealth_bomber: army?.stealth_bomber ?? 0,
    mercenary: army?.mercenary ?? 0,
  };
}

export function addArmies(a?: ArmyComposition | null, b?: ArmyComposition | null): ArmyComposition {
  return {
    infantry: (a?.infantry ?? 0) + (b?.infantry ?? 0),
    cavalry: (a?.cavalry ?? 0) + (b?.cavalry ?? 0),
    artillery: (a?.artillery ?? 0) + (b?.artillery ?? 0),
    elite: (a?.elite ?? 0) + (b?.elite ?? 0),
    aircraft: (a?.aircraft ?? 0) + (b?.aircraft ?? 0),
    marines: (a?.marines ?? 0) + (b?.marines ?? 0),
    stealth_bomber: (a?.stealth_bomber ?? 0) + (b?.stealth_bomber ?? 0),
    mercenary: (a?.mercenary ?? 0) + (b?.mercenary ?? 0),
  };
}

export function getCityGarrisonCount(city: City): number {
  return totalUnits(city.garrison);
}

export function getCityFieldArmyCount(city: City): number {
  return totalUnits(city.fieldArmy);
}

export function getCityCombinedArmy(city: City): ArmyComposition {
  return addArmies(city.garrison, city.fieldArmy);
}

export function getCityTotalUnits(city: City): number {
  return totalUnits(city.garrison) + totalUnits(city.fieldArmy);
}

export function getUnitLevelMultiplier(nation: Nation | undefined, unitType: UnitType): number {
  const lv = Math.max(1, Math.min(MAX_UNIT_LEVEL, nation?.unitLevels?.[unitType] ?? 1));
  return UNIT_LEVEL_MULT_BY_LV[lv] ?? 1.0;
}

export function getArmyPower(
  army: ArmyComposition,
  mode: 'attack' | 'defense',
  nation?: Nation
): number {
  let sum = 0;
  for (const unitType of UNIT_ORDER) {
    const def = UNIT_DEFINITIONS[unitType];
    const lvMult = getUnitLevelMultiplier(nation, unitType);
    sum += (army[unitType] ?? 0) * (mode === 'attack' ? def.attack : def.defense) * lvMult;
  }
  return sum;
}

export function getNationCities(state: GameState, nationId: string): City[] {
  const result: City[] = [];
  for (const c of Object.values(state.cities)) {
    if (c.ownerId === nationId) result.push(c);
  }
  return result;
}

export function getNationTotalArmy(state: GameState, nationId: string): number {
  let sum = 0;
  for (const c of Object.values(state.cities)) {
    if (c.ownerId === nationId) sum += getCityTotalUnits(c);
  }
  for (const exp of state.expeditions ?? []) {
    if (exp.ownerNationId === nationId) sum += totalUnits(exp.units);
  }
  return sum;
}

/**
 * Transfers troops between a city's static defensive Garrison and mobile Field Army.
 * If `unitType` is omitted, transfers ALL troops in the requested direction (or leaves 1 infantry when moving to field if desired).
 */
export function transferCityTroops(
  state: GameState,
  cityId: string,
  direction: 'to_garrison' | 'to_field',
  unitType?: UnitType,
  amount?: number
): GameState {
  const city = state.cities[cityId];
  if (!city) return state;

  const nextGarrison = cloneArmy(city.garrison);
  const nextField = cloneArmy(city.fieldArmy);
  const typesToMove: UnitType[] = unitType ? [unitType] : UNIT_ORDER;
  let movedTotal = 0;

  for (const u of typesToMove) {
    if (direction === 'to_garrison') {
      const avail = nextField[u] ?? 0;
      const qty = amount !== undefined ? Math.max(0, Math.min(avail, Math.floor(amount))) : avail;
      if (qty > 0) {
        nextField[u] = avail - qty;
        nextGarrison[u] = (nextGarrison[u] ?? 0) + qty;
        movedTotal += qty;
      }
    } else {
      const avail = nextGarrison[u] ?? 0;
      const qty = amount !== undefined ? Math.max(0, Math.min(avail, Math.floor(amount))) : avail;
      if (qty > 0) {
        nextGarrison[u] = avail - qty;
        nextField[u] = (nextField[u] ?? 0) + qty;
        movedTotal += qty;
      }
    }
  }

  if (movedTotal === 0) return state;

  return {
    ...state,
    cities: {
      ...state.cities,
      [cityId]: {
        ...city,
        garrison: nextGarrison,
        fieldArmy: nextField,
      },
    },
  };
}

export function getNeighborNationIds(state: GameState, nationId: string): Set<string> {
  const neighbors = new Set<string>();
  for (const city of Object.values(state.cities)) {
    if (city.ownerId !== nationId) continue;
    for (const r of city.routes) {
      const target = state.cities[r.targetId];
      if (target && target.ownerId !== nationId && target.ownerId !== 'neutral') {
        neighbors.add(target.ownerId);
      }
    }
  }
  return neighbors;
}

function computeEstimatedRange(cityId: string, exact: number): { min: number; max: number } {
  if (exact <= 0) return { min: 0, max: 1 };
  let hash = 0;
  for (let i = 0; i < cityId.length; i++) {
    hash = (hash * 31 + cityId.charCodeAt(i)) | 0;
  }
  const spread = Math.max(1, Math.min(3, Math.ceil(exact * 0.3)));
  const bias = (Math.abs(hash) % 3) - 1; // -1, 0, +1
  const min = Math.max(1, exact - spread + (bias < 0 ? 0 : 0));
  const max = Math.max(min + 1, exact + spread + (bias > 0 ? 1 : 0));
  return { min, max };
}

/**
 * Computes intelligence visibility level for a city from the perspective of `viewerNationId`.
 * 4 distinct ways to uncover enemy garrison counts:
 *  1. Passive Border / Naval Recon (adjacent provinces give range; Barracks Lv.3 / Port Lv.3 gives exact)
 *  2. Targeted Spy Mission (`sendSpyToCity` - 55 gold, 4 turns exact + neighbor estimates)
 *  3. National Border Recon Sweep (`launchBorderRecon` - 95 gold, 3 turns exact on all border/coastal cities)
 *  4. Diplomacy & Technology (Trade Pact / Embassies tech = range; Alliance / Global Council tech = full)
 */
export function getCityIntel(
  state: GameState,
  cityId: string,
  viewerNationId: string = state.playerNationId
): CityIntelView {
  const city = state.cities[cityId];
  if (!city) {
    return { level: 'hidden', sourceLabel: 'Bilinmiyor' };
  }
  const exactGarrison = totalUnits(city.garrison);
  const exactFieldArmy = totalUnits(city.fieldArmy);
  const exact = exactGarrison + exactFieldArmy;

  // 1. Own territory — always full visibility
  if (city.ownerId === viewerNationId) {
    return {
      level: 'full',
      sourceLabel: 'Senin Şehrin',
      exactUnits: exact,
      exactGarrison,
      exactFieldArmy,
    };
  }

  const viewerNation = state.nations[viewerNationId];
  const viewerMods = viewerNation
    ? getTechModifiers(viewerNation.unlockedTechs)
    : getTechModifiers([]);
  const rel =
    city.ownerId !== 'neutral'
      ? getRelation(state, viewerNationId, city.ownerId)
      : null;

  // 2. Allied nation — full military sharing
  if (rel?.status === 'allied') {
    return {
      level: 'full',
      sourceLabel: 'Müttefik Paylaşımı',
      exactUnits: exact,
      exactGarrison,
      exactFieldArmy,
    };
  }

  // 3. Active Spy or Recon operation on this city
  const activeIntel = state.intel?.[cityId];
  if (activeIntel && activeIntel.expiresTurn >= state.turn && activeIntel.level === 'full') {
    return {
      level: 'full',
      sourceLabel: activeIntel.source === 'spy' ? 'Casus Raporu' : 'Keşif Birliği',
      exactUnits: exact,
      exactGarrison,
      exactFieldArmy,
      expiresTurn: activeIntel.expiresTurn,
    };
  }

  // 4. Orbital Radar tech reveals all coastal & major world cities globally!
  if (viewerMods.globalOrbitalRadar && (city.isCoastal || city.isMajor || city.isCapital)) {
    return {
      level: 'full',
      sourceLabel: 'Yörünge Radar Ağı (Teknoloji)',
      exactUnits: exact,
      exactGarrison,
      exactFieldArmy,
    };
  }

  // 5. Direct Border / Sea Adjacency Recon from viewer's neighboring cities
  let hasLandBorderAdj = false;
  let hasSeaPortAdj = false;
  let hasHighBarracksRecon = false;
  let hasHighPortRecon = false;

  for (const r of city.routes) {
    const nb = state.cities[r.targetId];
    if (!nb || nb.ownerId !== viewerNationId) continue;
    if (r.type === 'land') {
      hasLandBorderAdj = true;
      if (nb.buildings.barracks >= 3) hasHighBarracksRecon = true;
    } else if (r.type === 'sea') {
      if (nb.buildings.port >= 2) hasSeaPortAdj = true;
      if (nb.buildings.port >= 3) hasHighPortRecon = true;
    }
  }

  const hasSatelliteRecon = Boolean(viewerNation?.unlockedTechs.includes('satellite_recon'));

  if (hasHighBarracksRecon) {
    return {
      level: 'full',
      sourceLabel: 'Sınır Gözetleme (Kışla Sv.3)',
      exactUnits: exact,
      exactGarrison,
      exactFieldArmy,
    };
  }
  if (hasHighPortRecon) {
    return {
      level: 'full',
      sourceLabel: 'Donanma Keşfi (Liman Sv.3)',
      exactUnits: exact,
      exactGarrison,
      exactFieldArmy,
    };
  }
  if (hasSatelliteRecon && (hasLandBorderAdj || hasSeaPortAdj)) {
    return {
      level: 'full',
      sourceLabel: 'Uydu Keşif Ağı (Teknoloji)',
      exactUnits: exact,
      exactGarrison,
      exactFieldArmy,
    };
  }

  // Approximate ('range') intelligence sources
  const est = computeEstimatedRange(city.id, exact);

  if (activeIntel && activeIntel.expiresTurn >= state.turn && activeIntel.level === 'range') {
    return {
      level: 'range',
      sourceLabel: 'Bölge Casus Ağı',
      minUnits: est.min,
      maxUnits: est.max,
      expiresTurn: activeIntel.expiresTurn,
    };
  }
  if (hasLandBorderAdj) {
    return {
      level: 'range',
      sourceLabel: 'Sınır Gözetleme (Tahmini)',
      minUnits: est.min,
      maxUnits: est.max,
    };
  }
  if (hasSeaPortAdj) {
    return {
      level: 'range',
      sourceLabel: 'Deniz Gözcülüğü (Liman Sv.2)',
      minUnits: est.min,
      maxUnits: est.max,
    };
  }
  if (rel?.tradePact) {
    return {
      level: 'range',
      sourceLabel: 'Ticaret Elçileri (Tahmini)',
      minUnits: est.min,
      maxUnits: est.max,
    };
  }
  if (hasSatelliteRecon && city.ownerId !== 'neutral') {
    const neighborNations = getNeighborNationIds(state, viewerNationId);
    if (neighborNations.has(city.ownerId)) {
      return {
        level: 'range',
        sourceLabel: 'Uydu Keşif Ağı (Tahmini)',
        minUnits: est.min,
        maxUnits: est.max,
      };
    }
  }

  return { level: 'hidden', sourceLabel: 'İstihbarat Yok' };
}

export function getSpyMissionCost(nation?: Nation): number {
  if (!nation) return SPY_MISSION_COST;
  const mods = getTechModifiers(nation.unlockedTechs);
  return Math.max(20, Math.round(SPY_MISSION_COST * (1 - mods.spyCostDiscountPct / 100)));
}

export function getBorderReconCost(nation?: Nation): number {
  if (!nation) return BORDER_RECON_COST;
  const mods = getTechModifiers(nation.unlockedTechs);
  return Math.max(35, Math.round(BORDER_RECON_COST * (1 - mods.spyCostDiscountPct / 100)));
}

export function sendSpyToCity(
  state: GameState,
  nationId: string,
  targetCityId: string
): GameState {
  const nation = state.nations[nationId];
  const target = state.cities[targetCityId];
  if (!nation || !target || target.ownerId === nationId) return state;
  const cost = getSpyMissionCost(nation);
  if (nation.gold < cost) return state;

  const expiresTurn = state.turn + SPY_DURATION_TURNS;
  const nextIntel: Record<string, CityIntelEntry> = {
    ...(state.intel ?? {}),
    [targetCityId]: {
      level: 'full',
      expiresTurn,
      source: 'spy',
    },
  };

  // Spy network also gathers approximate troop estimates on immediately adjacent enemy cities
  for (const r of target.routes) {
    const nb = state.cities[r.targetId];
    if (!nb || nb.ownerId === nationId) continue;
    const prev = nextIntel[nb.id];
    if (!prev || prev.level !== 'full' || prev.expiresTurn < state.turn) {
      nextIntel[nb.id] = {
        level: 'range',
        expiresTurn: state.turn + 2,
        source: 'spy',
      };
    }
  }

  const targetOwner = state.nations[target.ownerId];
  return {
    ...state,
    nations: {
      ...state.nations,
      [nationId]: {
        ...nation,
        gold: nation.gold - cost,
      },
    },
    intel: nextIntel,
    chronicle:
      nationId === state.playerNationId
        ? addChronicle(
            state.chronicle,
            state.turn,
            state.startYear,
            'system',
            `${target.name} (${targetOwner?.name ?? 'Bağımsız'}) şehrine casus sızdırıldı — garnizon ${SPY_DURATION_TURNS} tur boyunca açığa çıktı.`
          )
        : state.chronicle,
    stats:
      nationId === state.playerNationId
        ? { ...state.stats, spyMissionsRun: (state.stats.spyMissionsRun ?? 0) + 1 }
        : state.stats,
  };
}

export function launchBorderRecon(
  state: GameState,
  nationId: string,
  targetNationId: string
): GameState {
  const nation = state.nations[nationId];
  const targetNation = state.nations[targetNationId];
  if (!nation || !targetNation || targetNation.eliminated || nationId === targetNationId) {
    return state;
  }
  const reconCost = getBorderReconCost(nation);
  if (nation.gold < reconCost) return state;

  const expiresTurn = state.turn + BORDER_RECON_DURATION_TURNS;
  const nextIntel: Record<string, CityIntelEntry> = { ...(state.intel ?? {}) };
  let revealedCount = 0;

  for (const city of Object.values(state.cities)) {
    if (city.ownerId !== targetNationId) continue;
    if (city.isBorderCity || city.isCoastal || city.isCapital) {
      nextIntel[city.id] = {
        level: 'full',
        expiresTurn,
        source: 'recon',
      };
      revealedCount += 1;
    } else {
      const prev = nextIntel[city.id];
      if (!prev || prev.level !== 'full' || prev.expiresTurn < state.turn) {
        nextIntel[city.id] = {
          level: 'range',
          expiresTurn: state.turn + 2,
          source: 'recon',
        };
      }
    }
  }

  return {
    ...state,
    nations: {
      ...state.nations,
      [nationId]: {
        ...nation,
        gold: nation.gold - reconCost,
      },
    },
    intel: nextIntel,
    chronicle:
      nationId === state.playerNationId
        ? addChronicle(
            state.chronicle,
            state.turn,
            state.startYear,
            'system',
            `${targetNation.name} sınır hattında keşif harekâtı tamamlandı (${revealedCount} sınır/kıyı şehri ${BORDER_RECON_DURATION_TURNS} tur açığa çıktı).`
          )
        : state.chronicle,
    stats:
      nationId === state.playerNationId
        ? { ...state.stats, spyMissionsRun: (state.stats.spyMissionsRun ?? 0) + 1 }
        : state.stats,
  };
}

export function getNationFactoryCounts(
  state: GameState,
  nationId: string,
  preFilteredCities?: City[]
): {
  civFactories: number;
  milFactories: number;
  steelMills: number;
  airports: number;
  reactors: number;
  researchLabs: number;
} {
  const owned = preFilteredCities ?? getNationCities(state, nationId);
  let civFactories = 0;
  let milFactories = 0;
  let steelMills = 0;
  let airports = 0;
  let reactors = 0;
  let researchLabs = 0;
  for (const c of owned) {
    civFactories += c.buildings.civ_factory ?? 0;
    milFactories += c.buildings.mil_factory ?? 0;
    steelMills += c.buildings.steel_mill ?? 0;
    airports += c.buildings.airport ?? 0;
    reactors += c.buildings.reactor ?? 0;
    researchLabs += c.buildings.research_lab ?? 0;
  }
  return { civFactories, milFactories, steelMills, airports, reactors, researchLabs };
}

export function getNationMaxUnitUnlockLevels(
  state: GameState,
  nationId: string
): { maxBarracks: number; maxAirport: number; maxPort: number } {
  let maxBarracks = 0;
  let maxAirport = 0;
  let maxPort = 0;
  for (const c of Object.values(state.cities)) {
    if (c.ownerId !== nationId) continue;
    if ((c.buildings.barracks ?? 0) > maxBarracks) maxBarracks = c.buildings.barracks ?? 0;
    if ((c.buildings.airport ?? 0) > maxAirport) maxAirport = c.buildings.airport ?? 0;
    if ((c.buildings.port ?? 0) > maxPort) maxPort = c.buildings.port ?? 0;
  }
  return { maxBarracks, maxAirport, maxPort };
}

export function getUnitUpgradeCost(
  unitType: UnitType,
  currentLevel: number,
  nation?: Nation
): { goldCost: number; steelCost: number } {
  const def = UNIT_DEFINITIONS[unitType];
  const techMods = nation ? getTechModifiers(nation.unlockedTechs) : getTechModifiers([]);
  const discount = Math.min(35, techMods.unitUpgradeDiscountPct);
  const baseGold = Math.round(def.cost * 1.65);
  const baseSteel = Math.max(8, def.steelCost * 2 + 6);
  const goldCost = Math.max(
    45,
    Math.round(baseGold * Math.pow(1.42, currentLevel - 1) * (1 - discount / 100))
  );
  const steelCost = Math.max(
    6,
    Math.round(baseSteel * Math.pow(1.38, currentLevel - 1) * (1 - discount / 100))
  );
  return { goldCost, steelCost };
}

export function canUpgradeUnitLevel(
  state: GameState,
  nationId: string,
  unitType: UnitType
): {
  allowed: boolean;
  reason?: string;
  currentLevel: number;
  goldCost: number;
  steelCost: number;
  unlockedByBuilding: boolean;
} {
  const nation = state.nations[nationId];
  const def = UNIT_DEFINITIONS[unitType];
  const currentLevel = nation?.unitLevels?.[unitType] ?? 1;
  const { goldCost, steelCost } = getUnitUpgradeCost(unitType, currentLevel, nation);

  if (!nation) {
    return {
      allowed: false,
      reason: 'Ülke bulunamadı',
      currentLevel,
      goldCost,
      steelCost,
      unlockedByBuilding: false,
    };
  }

  if (def.requiredTech && !nation.unlockedTechs.includes(def.requiredTech)) {
    return {
      allowed: false,
      reason: `Önce "${TECH_BY_ID[def.requiredTech].name}" teknolojisini araştır`,
      currentLevel,
      goldCost,
      steelCost,
      unlockedByBuilding: false,
    };
  }

  const { maxBarracks, maxAirport, maxPort } = getNationMaxUnitUnlockLevels(state, nationId);
  if (def.requiredAirport && maxAirport < def.requiredAirport) {
    return {
      allowed: false,
      reason: `Önce herhangi bir şehirde Havalimanı Sv. ${def.requiredAirport} kurmalısın`,
      currentLevel,
      goldCost,
      steelCost,
      unlockedByBuilding: false,
    };
  }
  if (def.requiredPort && maxPort < def.requiredPort) {
    return {
      allowed: false,
      reason: `Önce herhangi bir kıyı şehrinde Liman Sv. ${def.requiredPort} kurmalısın`,
      currentLevel,
      goldCost,
      steelCost,
      unlockedByBuilding: false,
    };
  }
  if (def.requiredBarracks > 0 && maxBarracks < def.requiredBarracks) {
    return {
      allowed: false,
      reason: `Önce Kışla Sv. ${def.requiredBarracks} ile bu birliği açmalısın`,
      currentLevel,
      goldCost,
      steelCost,
      unlockedByBuilding: false,
    };
  }
  if (currentLevel >= MAX_UNIT_LEVEL) {
    return {
      allowed: false,
      reason: `Azami birlik seviyesine ulaşıldı (Sv. ${MAX_UNIT_LEVEL})`,
      currentLevel,
      goldCost,
      steelCost,
      unlockedByBuilding: true,
    };
  }
  if (nation.gold < goldCost) {
    return {
      allowed: false,
      reason: `Yetersiz altın (${goldCost} gerekli)`,
      currentLevel,
      goldCost,
      steelCost,
      unlockedByBuilding: true,
    };
  }
  if ((nation.steel ?? 0) < steelCost) {
    return {
      allowed: false,
      reason: `Yetersiz çelik (${steelCost} çelik gerekli — Çelik Fabrikası kur)`,
      currentLevel,
      goldCost,
      steelCost,
      unlockedByBuilding: true,
    };
  }
  return {
    allowed: true,
    currentLevel,
    goldCost,
    steelCost,
    unlockedByBuilding: true,
  };
}

export function upgradeUnitLevel(
  state: GameState,
  nationId: string,
  unitType: UnitType
): GameState {
  const check = canUpgradeUnitLevel(state, nationId, unitType);
  if (!check.allowed) return state;

  const nation = state.nations[nationId];
  const nextLv = check.currentLevel + 1;
  const def = UNIT_DEFINITIONS[unitType];

  return {
    ...state,
    nations: {
      ...state.nations,
      [nationId]: {
        ...nation,
        gold: nation.gold - check.goldCost,
        steel: (nation.steel ?? 0) - check.steelCost,
        unitLevels: {
          ...nation.unitLevels,
          [unitType]: nextLv,
        },
      },
    },
    chronicle:
      nationId === state.playerNationId
        ? addChronicle(
            state.chronicle,
            state.turn,
            state.startYear,
            'tech',
            `${def.name} modernizasyonu tamamlandı → Sv. ${nextLv} (güç ×${UNIT_LEVEL_MULT_BY_LV[nextLv].toFixed(2)}).`
          )
        : state.chronicle,
  };
}

export function getCityHappinessMultiplier(happiness: number): number {
  const clamped = Math.max(0, Math.min(100, happiness ?? 70));
  // 0 happiness -> 0.45x, 50 -> 0.875x, 70 -> 1.045x, 100 -> 1.30x
  return 0.45 + (clamped / 100) * 0.85;
}

export function getCityHappinessTarget(state: GameState, city: City): {
  target: number;
  religiousUnrest: boolean;
  factors: Array<{ label: string; delta: number }>;
} {
  const nation = state.nations[city.ownerId];
  if (!nation) return { target: 70, religiousUnrest: false, factors: [] };

  const techMods = getTechModifiers(nation.unlockedTechs);
  const factors: Array<{ label: string; delta: number }> = [];
  let target = 66;

  // 1. Tax rate impact
  const taxDelta =
    nation.taxRate <= 10
      ? 14
      : nation.taxRate === 15
        ? 7
        : nation.taxRate === 20
          ? 0
          : nation.taxRate === 25
            ? -7
            : nation.taxRate === 30
              ? -14
              : nation.taxRate === 35
                ? -22
                : -30;
  if (taxDelta !== 0) factors.push({ label: `Vergi Oranı (%${nation.taxRate})`, delta: taxDelta });
  target += taxDelta;

  // 2. Religious mismatch unrest!
  const religiousUnrest = city.religion !== nation.religion;
  if (religiousUnrest) {
    const penalty = nation.unlockedTechs.includes('cleric_academies') ? -13 : -22;
    factors.push({
      label: `Dinî Huzursuzluk (${RELIGION_META[city.religion].shortName})`,
      delta: penalty,
    });
    target += penalty;
  } else {
    factors.push({ label: `İnanç Birliği (${RELIGION_META[city.religion].shortName})`, delta: 5 });
    target += 5;
  }

  // 3. Prosperity & Aviation buildings
  const bazaarBonus = Math.min(25, (city.buildings.bazaar ?? 0) * 2);
  if (bazaarBonus > 0) {
    factors.push({ label: `Ticaret Refahı (Sv.${city.buildings.bazaar})`, delta: bazaarBonus });
    target += bazaarBonus;
  }
  const airportLv = Math.min(AIRPORT_HAPPINESS_BY_LV.length - 1, city.buildings.airport ?? 0);
  const airportBonus = AIRPORT_HAPPINESS_BY_LV[airportLv] ?? 0;
  if (airportBonus > 0) {
    factors.push({ label: `Havalimanı & Turizm (Sv.${airportLv})`, delta: airportBonus });
    target += airportBonus;
  }
  const civBonus = Math.min(12, Math.floor((city.buildings.civ_factory ?? 0) * 1.5));
  if (civBonus > 0) {
    factors.push({ label: `İstihdam (Sivil Fabrika)`, delta: civBonus });
    target += civBonus;
  }

  // 4. Tech happiness bonus
  if (techMods.happinessBonus > 0) {
    factors.push({ label: 'Toplum & Refah Teknolojileri', delta: techMods.happinessBonus });
    target += techMods.happinessBonus;
  }

  // 5. Garrison & stationed army order
  const stationedCount = getCityTotalUnits(city);
  if (stationedCount >= 2) {
    factors.push({ label: 'Şehir Güvenliği (Garnizon)', delta: 4 });
    target += 4;
  } else if (stationedCount === 0) {
    factors.push({ label: 'Savunmasız Şehir Kaygısı', delta: -4 });
    target -= 4;
  }

  // 6. Nuclear fallout
  if (city.nukedTurn && state.turn - city.nukedTurn <= 6) {
    factors.push({ label: 'Nükleer Serpinti', delta: -20 });
    target -= 20;
  }

  return {
    target: Math.max(10, Math.min(100, Math.round(target))),
    religiousUnrest,
    factors,
  };
}

export function getClericCost(nation?: Nation): number {
  if (!nation) return CLERIC_BASE_COST;
  const mods = getTechModifiers(nation.unlockedTechs);
  return Math.max(30, Math.round(CLERIC_BASE_COST * (1 - mods.clericCostDiscountPct / 100)));
}

export function sendClericToCity(
  state: GameState,
  cityId: string
): { state: GameState; converted: boolean } {
  const city = state.cities[cityId];
  if (!city) return { state, converted: false };
  const nation = state.nations[city.ownerId];
  if (!nation || city.religion === nation.religion) return { state, converted: false };

  const cost = getClericCost(nation);
  if (nation.gold < cost) return { state, converted: false };

  const mods = getTechModifiers(nation.unlockedTechs);
  const progressGain = Math.round(42 * (1 + mods.conversionSpeedPct / 100));
  const nextProgress = (city.conversionProgress ?? 0) + progressGain;
  const converted = nextProgress >= 100;

  const updatedCity: City = converted
    ? {
        ...city,
        religion: nation.religion,
        conversionProgress: 0,
        happiness: Math.min(100, (city.happiness ?? 60) + 16),
      }
    : {
        ...city,
        conversionProgress: nextProgress,
        happiness: Math.min(100, (city.happiness ?? 60) + 4),
      };

  const relName = RELIGION_META[nation.religion].name;
  const nextChronicle =
    city.ownerId === state.playerNationId
      ? addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          'economy',
          converted
            ? `Din adamları ${city.name} şehrini ${relName} inancına kazandırdı — dinî huzursuzluk sona erdi!`
            : `${city.name} şehrine din adamı gönderildi (dönüştürme ilerlemesi %${nextProgress}).`
        )
      : state.chronicle;

  return {
    converted,
    state: {
      ...state,
      nations: {
        ...state.nations,
        [nation.id]: {
          ...nation,
          gold: nation.gold - cost,
        },
      },
      cities: {
        ...state.cities,
        [cityId]: updatedCity,
      },
      chronicle: nextChronicle,
      stats:
        city.ownerId === state.playerNationId && converted
          ? { ...state.stats, citiesConverted: (state.stats.citiesConverted ?? 0) + 1 }
          : state.stats,
    },
  };
}

export function boostCityHappiness(state: GameState, cityId: string): GameState {
  const city = state.cities[cityId];
  if (!city) return state;
  const nation = state.nations[city.ownerId];
  if (!nation || nation.gold < FESTIVAL_COST) return state;
  if (city.lastFestivalTurn !== undefined && state.turn - city.lastFestivalTurn < FESTIVAL_COOLDOWN_TURNS) {
    return state;
  }

  const updatedCity: City = {
    ...city,
    happiness: Math.min(100, (city.happiness ?? 70) + 18),
    lastFestivalTurn: state.turn,
  };

  return {
    ...state,
    nations: {
      ...state.nations,
      [nation.id]: {
        ...nation,
        gold: nation.gold - FESTIVAL_COST,
      },
    },
    cities: {
      ...state.cities,
      [cityId]: updatedCity,
    },
    chronicle:
      city.ownerId === state.playerNationId
        ? addChronicle(
            state.chronicle,
            state.turn,
            state.startYear,
            'economy',
            `${city.name} şehrinde refah yatırımı & halk şenliği düzenlendi (Mutluluk %${updatedCity.happiness}).`
          )
        : state.chronicle,
  };
}

export function getBuildingUpgradeCost(
  type: BuildingType,
  currentLevel: number,
  nation?: Nation,
  civFactories = 0,
  difficulty: DifficultyLevel = 'normal'
): number {
  const def = BUILDING_DEFINITIONS[type];
  const baseCost =
    type === 'unique' && nation ? nation.uniqueBuilding.baseCost : def.baseCost;
  const diffMult =
    nation?.isPlayer ? DIFFICULTY_CONFIG[difficulty ?? 'normal'].playerBuildCostMult : 1.0;
  const raw = baseCost * Math.pow(def.costMultiplier, currentLevel) * diffMult;
  if (!nation) return Math.round(raw);
  const techMods = getTechModifiers(nation.unlockedTechs);
  const civDiscount = Math.min(24, Math.floor(civFactories * 1.4));
  const discountPct = Math.min(
    42,
    (nation.buff.buildCostDiscountPct ?? 0) + techMods.buildCostDiscountPct + civDiscount
  );
  return Math.max(35, Math.round(raw * (1 - discountPct / 100)));
}

export function getUnitRecruitCost(
  unitType: UnitType,
  nation?: Nation,
  milFactories = 0
): number {
  const def = UNIT_DEFINITIONS[unitType];
  if (!nation) return def.cost;
  const milDiscount = Math.min(26, Math.floor(milFactories * 1.4));
  const discountPct = Math.min(40, (nation.buff.unitCostDiscountPct ?? 0) + milDiscount);
  return Math.max(20, Math.round(def.cost * (1 - discountPct / 100)));
}

export function canUpgradeBuilding(
  state: GameState,
  city: City,
  type: BuildingType
): { allowed: boolean; reason?: string; cost: number } {
  const def = BUILDING_DEFINITIONS[type];
  const currentLevel = city.buildings[type] ?? 0;
  const nation = state.nations[city.ownerId];
  const factories = nation
    ? getNationFactoryCounts(state, nation.id)
    : { civFactories: 0, milFactories: 0, steelMills: 0, airports: 0, reactors: 0, researchLabs: 0 };
  const cost = getBuildingUpgradeCost(
    type,
    currentLevel,
    nation,
    factories.civFactories,
    state.difficulty
  );

  if (!nation) {
    return { allowed: false, reason: 'Şehir bir ülkeye ait değil', cost };
  }
  if (def.requiredTech && !nation.unlockedTechs.includes(def.requiredTech)) {
    return {
      allowed: false,
      reason: `Önce "${TECH_BY_ID[def.requiredTech].name}" teknolojisi gerekli`,
      cost,
    };
  }
  if (def.coastalOnly && !city.isCoastal) {
    return { allowed: false, reason: 'Sadece kıyı şehirlerinde kurulabilir', cost };
  }
  if (currentLevel >= def.maxLevel) {
    return { allowed: false, reason: `Azami seviyeye ulaşıldı (Sv. ${def.maxLevel})`, cost };
  }
  if (nation.gold < cost) {
    return { allowed: false, reason: `Yetersiz hazine (${cost} altın gerekli)`, cost };
  }
  return { allowed: true, cost };
}

export function getCityIncomeDetails(
  state: GameState,
  city: City,
  nationAtWar = false
): {
  tax: number;
  civFactory: number;
  bazaar: number;
  exchange: number;
  port: number;
  tourism: number;
  unique: number;
  bankBonus: number;
  happinessMult: number;
  steel: number;
  researchLabScience: number;
  science: number;
  total: number;
} {
  const nation = state.nations[city.ownerId];
  if (!nation) {
    return {
      tax: 0,
      civFactory: 0,
      bazaar: 0,
      exchange: 0,
      port: 0,
      tourism: 0,
      unique: 0,
      bankBonus: 0,
      happinessMult: 1,
      steel: 0,
      researchLabScience: 0,
      science: 0,
      total: 0,
    };
  }

  const techMods = getTechModifiers(nation.unlockedTechs);
  const taxMult = 1 + ((nation.buff.taxBonusPct ?? 0) + techMods.taxIncomePct) / 100;
  const factoryMult = 1 + techMods.factoryOutputPct / 100;
  const tradeMult = 1 + ((nation.buff.tradeBonusPct ?? 0) + techMods.tradeIncomePct) / 100;
  const portMult = 1 + ((nation.buff.portBonusPct ?? 0) + techMods.portIncomePct) / 100;
  const tourismMult =
    (1 + techMods.tourismIncomePct / 100) * (nationAtWar ? 0.55 : 1.0);
  const steelMult = 1 + techMods.steelOutputPct / 100;
  const sciMult = 1 + (nation.buff.scienceBonusPct ?? 0) / 100;

  const taxWeight = city.isCapital ? 0.85 : city.isMajor ? 0.45 : 0.14;
  const tax = Math.max(
    2,
    Math.round(city.population * (nation.taxRate / 10) * taxWeight * taxMult)
  );

  // Progressive Civilian Factory output (Lv. 0-12)
  const civLv = Math.min(CIV_FACTORY_INCOME_BY_LV.length - 1, city.buildings.civ_factory ?? 0);
  const civFactory = Math.round((CIV_FACTORY_INCOME_BY_LV[civLv] ?? 0) * factoryMult);

  // Restrained early-game, strong late-game Ticaret & Lojistik Merkezi (Lv. 0-12)
  const bazLv = Math.min(BAZAAR_INCOME_BY_LV.length - 1, city.buildings.bazaar ?? 0);
  const bazaar = Math.round((BAZAAR_INCOME_BY_LV[bazLv] ?? 0) * tradeMult);

  // Progressive Küresel Borsa (Lv. 0-10)
  const exLv = Math.min(EXCHANGE_ROUTE_INCOME_BY_LV.length - 1, city.buildings.exchange ?? 0);
  const exchangePerRoute = EXCHANGE_ROUTE_INCOME_BY_LV[exLv] ?? 0;
  let peacefulConnections = 0;
  if (exchangePerRoute > 0) {
    for (const route of city.routes) {
      const neighbor = state.cities[route.targetId];
      if (!neighbor) continue;
      if (neighbor.ownerId === city.ownerId) {
        peacefulConnections += 0.45;
      } else if (neighbor.ownerId === 'neutral') {
        peacefulConnections += 0.7;
      } else {
        const rel = getRelation(state, city.ownerId, neighbor.ownerId);
        if (rel.status === 'allied') peacefulConnections += 1.45;
        else if (rel.status !== 'war') peacefulConnections += rel.tradePact ? 1.3 : 0.9;
      }
    }
  }
  const exchange = Math.round(exchangePerRoute * peacefulConnections * tradeMult);

  // Progressive Liman (Lv. 0-10)
  const portLv = Math.min(PORT_INCOME_BY_LV.length - 1, city.buildings.port ?? 0);
  const port = Math.round((PORT_INCOME_BY_LV[portLv] ?? 0) * portMult);

  // Progressive Havalimanı Turizm Geliri (Lv. 0-10)
  const airLv = Math.min(AIRPORT_TOURISM_BY_LV.length - 1, city.buildings.airport ?? 0);
  const tourism = Math.round((AIRPORT_TOURISM_BY_LV[airLv] ?? 0) * tourismMult);

  // Progressive Ulusal Özel Yapı (Lv. 0-10)
  const uniqueFactor = getUniqueProgressiveFactor(city.buildings.unique ?? 0);
  const unique = Math.round(uniqueFactor * nation.uniqueBuilding.goldPerLevel * 0.75);

  // Progressive Finans Merkezi (% multiplier over city revenue, Lv. 0-10)
  const baseSum = tax + civFactory + bazaar + exchange + port + tourism + unique;
  const bankLv = Math.min(BANK_MULTIPLIER_PCT_BY_LV.length - 1, city.buildings.bank ?? 0);
  const bankBonus = Math.round(baseSum * ((BANK_MULTIPLIER_PCT_BY_LV[bankLv] ?? 0) / 100));

  // Local citizen happiness directly scales total city gold revenue!
  const happinessMult = getCityHappinessMultiplier(city.happiness ?? 70);
  const total = Math.max(1, Math.round((baseSum + bankBonus) * happinessMult));

  // Steel Mill production (Lv. 0-12)
  const steelLv = Math.min(STEEL_MILL_OUTPUT_BY_LV.length - 1, city.buildings.steel_mill ?? 0);
  const steel = Math.round((STEEL_MILL_OUTPUT_BY_LV[steelLv] ?? 0) * steelMult);

  // City Research Facility (Araştırma Tesisi, Lv. 0-12)
  const labLv = Math.min(RESEARCH_LAB_POINTS_BY_LV.length - 1, city.buildings.research_lab ?? 0);
  const researchLabScience = Math.round((RESEARCH_LAB_POINTS_BY_LV[labLv] ?? 0) * sciMult);

  const otherScienceRaw =
    (city.isCapital ? 3 : 0) +
    (city.buildings.bank ?? 0) * 1 +
    (city.buildings.reactor ?? 0) * 3 +
    Math.round(uniqueFactor * nation.uniqueBuilding.sciencePerLevel);
  const otherScience = otherScienceRaw > 0 ? Math.round(otherScienceRaw * sciMult) : 0;
  const science = researchLabScience + otherScience;

  return {
    tax,
    civFactory,
    bazaar,
    exchange,
    port,
    tourism,
    unique,
    bankBonus,
    happinessMult,
    steel,
    researchLabScience,
    science,
    total,
  };
}

export function calculateNationBudget(
  state: GameState,
  nationId: string,
  preFilteredCities?: City[]
): BudgetBreakdown {
  const nation = state.nations[nationId];
  if (!nation || nation.eliminated) {
    return {
      taxIncome: 0,
      civFactoryIncome: 0,
      bazaarIncome: 0,
      exchangeIncome: 0,
      portIncome: 0,
      tourismIncome: 0,
      uniqueBuildingIncome: 0,
      bankBonusIncome: 0,
      tradePactIncome: 0,
      armyUpkeep: 0,
      unrestPenalty: 0,
      netIncome: 0,
      steelPerTurn: 0,
      sciencePerTurn: 0,
      researchLabScience: 0,
      researchSpeedPerSlot: 0,
      stabilityDelta: 0,
      avgHappiness: 70,
      totalCivFactories: 0,
      totalMilFactories: 0,
      totalSteelMills: 0,
      totalAirports: 0,
      totalReactors: 0,
      totalResearchLabs: 0,
      nuclearProgressPerTurn: 0,
    };
  }

  let activeTradePacts = 0;
  let activeWars = 0;
  for (const [key, rel] of Object.entries(state.relations)) {
    const [a, b] = key.split('::');
    if (a !== nationId && b !== nationId) continue;
    const otherId = a === nationId ? b : a;
    if (state.nations[otherId]?.eliminated) continue;
    if (rel.tradePact && rel.status !== 'war') activeTradePacts += 1;
    if (rel.status === 'war') activeWars += 1;
  }

  const techMods = getTechModifiers(nation.unlockedTechs);
  const diffSpec = DIFFICULTY_CONFIG[state.difficulty ?? 'normal'];
  const ownedCities = preFilteredCities ?? getNationCities(state, nationId);
  let taxIncome = 0;
  let civFactoryIncome = 0;
  let bazaarIncome = 0;
  let exchangeIncome = 0;
  let portIncome = 0;
  let tourismIncome = 0;
  let uniqueBuildingIncome = 0;
  let bankBonusIncome = 0;
  let cityHappinessScaledTotal = 0;
  let steelPerTurn = 0;
  let rawArmyUpkeep = 0;
  let bazaarStabilitySupport = 0;
  let uniqueStabilitySupport = 0;
  let sciencePerTurn = 3;
  let researchLabScience = 0;
  let totalCivFactories = 0;
  let totalMilFactories = 0;
  let totalSteelMills = 0;
  let totalAirports = 0;
  let totalReactors = 0;
  let totalResearchLabs = 0;
  let rawNuclearEnrichment = 0;
  let happinessSum = 0;

  for (const city of ownedCities) {
    const inc = getCityIncomeDetails(state, city, activeWars > 0);
    taxIncome += inc.tax;
    civFactoryIncome += inc.civFactory;
    bazaarIncome += inc.bazaar;
    exchangeIncome += inc.exchange;
    portIncome += inc.port;
    tourismIncome += inc.tourism;
    uniqueBuildingIncome += inc.unique;
    bankBonusIncome += inc.bankBonus;
    cityHappinessScaledTotal += inc.total;
    steelPerTurn += inc.steel;
    sciencePerTurn += inc.science;
    researchLabScience += inc.researchLabScience;
    bazaarStabilitySupport += city.buildings.bazaar ?? 0;
    uniqueStabilitySupport +=
      (city.buildings.unique ?? 0) * nation.uniqueBuilding.stabilityPerLevel;
    totalCivFactories += city.buildings.civ_factory ?? 0;
    totalMilFactories += city.buildings.mil_factory ?? 0;
    totalSteelMills += city.buildings.steel_mill ?? 0;
    totalAirports += city.buildings.airport ?? 0;
    const rLv = Math.min(REACTOR_ENRICHMENT_BY_LV.length - 1, city.buildings.reactor ?? 0);
    totalReactors += rLv;
    rawNuclearEnrichment += REACTOR_ENRICHMENT_BY_LV[rLv] ?? 0;
    totalResearchLabs += city.buildings.research_lab ?? 0;
    happinessSum += city.happiness ?? 70;

    const mercUpkeepFactor = 1 - techMods.mercenaryCostDiscountPct / 100;
    for (const unitType of UNIT_ORDER) {
      const count = (city.garrison[unitType] ?? 0) + (city.fieldArmy?.[unitType] ?? 0);
      if (count <= 0) continue;
      const perUnit =
        unitType === 'mercenary'
          ? UNIT_DEFINITIONS[unitType].upkeep * mercUpkeepFactor
          : UNIT_DEFINITIONS[unitType].upkeep;
      rawArmyUpkeep += count * perUnit;
    }
  }

  // Active overseas expeditions also consume upkeep while at sea
  const mercUpkeepFactorExp = 1 - techMods.mercenaryCostDiscountPct / 100;
  for (const exp of state.expeditions ?? []) {
    if (exp.ownerNationId !== nationId) continue;
    for (const unitType of UNIT_ORDER) {
      const count = exp.units[unitType] ?? 0;
      if (count <= 0) continue;
      const perUnit =
        unitType === 'mercenary'
          ? UNIT_DEFINITIONS[unitType].upkeep * mercUpkeepFactorExp
          : UNIT_DEFINITIONS[unitType].upkeep;
      rawArmyUpkeep += count * perUnit;
    }
  }

  const avgHappiness =
    ownedCities.length > 0 ? Math.round(happinessSum / ownedCities.length) : 70;
  const armyUpkeep = Math.round(rawArmyUpkeep * (1 - techMods.upkeepDiscountPct / 100));

  const tradePactIncome = Math.round(
    activeTradePacts * 28 * (1 + techMods.tradePactPct / 100)
  );

  const rawGross = cityHappinessScaledTotal + tradePactIncome;

  const aiIncomeFactor = nation.isPlayer ? 1.0 : diffSpec.aiIncomeMult;
  const grossIncome = Math.round(
    rawGross * aiIncomeFactor * (1 + techMods.grossIncomePct / 100)
  );

  const unrestPenalty =
    nation.stability < 30
      ? Math.round(grossIncome * 0.3)
      : nation.stability < 50
        ? Math.round(grossIncome * 0.12)
        : 0;

  let taxStabilityEffect = 0;
  if (nation.taxRate <= 10) taxStabilityEffect = 5;
  else if (nation.taxRate === 15) taxStabilityEffect = 2;
  else if (nation.taxRate === 20) taxStabilityEffect = 0;
  else if (nation.taxRate === 25) taxStabilityEffect = -3;
  else if (nation.taxRate === 30) taxStabilityEffect = -6;
  else if (nation.taxRate === 35) taxStabilityEffect = -9;
  else taxStabilityEffect = -13;

  const warWeariness = Math.max(-10, activeWars * -2);
  const prosperityOffset = Math.min(
    6,
    Math.floor(bazaarStabilitySupport / 2) + Math.min(3, uniqueStabilitySupport)
  );
  const buffTechStability =
    (nation.buff.stabilityBonusPerTurn ?? 0) + techMods.stabilityPerTurn;
  const stabilityDelta =
    taxStabilityEffect + prosperityOffset + warWeariness + buffTechStability;

  const netIncome = grossIncome - armyUpkeep - unrestPenalty;

  const nonLabScience = Math.max(0, sciencePerTurn - researchLabScience);
  const rawSpeed =
    14 +
    Math.round(researchLabScience * 0.95) +
    Math.round(nonLabScience * 0.45) +
    Math.min(24, Math.round(totalCivFactories * 1.1));
  const researchSpeedPerSlot = Math.round(
    rawSpeed * (1 + (techMods.researchSpeedPct + (nation.buff.scienceBonusPct ?? 0)) / 100)
  );

  const nuclearProgressPerTurn = Math.round(
    rawNuclearEnrichment * (1 + techMods.nuclearProductionBonusPct / 100)
  );

  return {
    taxIncome,
    civFactoryIncome,
    bazaarIncome,
    exchangeIncome,
    portIncome,
    tourismIncome,
    uniqueBuildingIncome,
    bankBonusIncome,
    tradePactIncome,
    armyUpkeep,
    unrestPenalty,
    netIncome,
    steelPerTurn,
    sciencePerTurn,
    researchLabScience,
    researchSpeedPerSlot,
    stabilityDelta,
    avgHappiness,
    totalCivFactories,
    totalMilFactories,
    totalSteelMills,
    totalAirports,
    totalReactors,
    totalResearchLabs,
    nuclearProgressPerTurn,
  };
}

export function createInitialGameState(
  playerNationId = '792',
  screen: GameState['screen'] = 'title',
  options?: {
    difficulty?: DifficultyLevel;
    maxTurns?: number | null;
  }
): GameState {
  const difficulty: DifficultyLevel = options?.difficulty ?? 'normal';
  const maxTurns: number | null =
    options?.maxTurns !== undefined ? options.maxTurns : 100;
  const diffSpec = DIFFICULTY_CONFIG[difficulty];

  const { nations, cities } = cloneInitialWorld(playerNationId);
  const resolvedPlayerId = nations[playerNationId] ? playerNationId : '792';
  if (nations[resolvedPlayerId]) {
    nations[resolvedPlayerId].isPlayer = true;
    nations[resolvedPlayerId].gold = Math.max(
      140,
      Math.round(nations[resolvedPlayerId].gold * diffSpec.playerStartGoldMult)
    );
    nations[resolvedPlayerId].science = Math.max(nations[resolvedPlayerId].science, 40);
  }

  const relations: Record<string, DiplomaticRelation> = {};
  const seedRel = (
    a: string,
    b: string,
    score: number,
    status: DiplomaticRelation['status'] = 'neutral',
    tradePact = false
  ) => {
    if (!nations[a] || !nations[b]) return;
    relations[getRelationKey(a, b)] = {
      status,
      score,
      truceUntilTurn: 0,
      tradePact: tradePact || score >= 25 || status === 'allied',
      lastGiftTurn: -10,
    };
  };

  // Curated geopolitical starting diplomacy
  seedRel('792', '031', 62, 'allied', true); // Türkiye - Azerbaycan
  seedRel('792', '276', 22, 'neutral', false); // Türkiye - Almanya
  seedRel('792', '380', 18, 'neutral', false); // Türkiye - İtalya
  seedRel('792', '300', -18, 'neutral', false); // Türkiye - Yunanistan
  seedRel('792', '760', -16, 'neutral', false); // Türkiye - Suriye
  seedRel('792', '051', -14, 'neutral', false); // Türkiye - Ermenistan
  seedRel('792', '643', -6, 'neutral', false); // Türkiye - Rusya
  seedRel('792', '804', 20, 'neutral', false); // Türkiye - Ukrayna
  seedRel('840', '826', 55, 'allied', true); // ABD - Birleşik Krallık
  seedRel('840', '124', 60, 'allied', true); // ABD - Kanada
  seedRel('250', '276', 32, 'neutral', true); // Fransa - Almanya
  seedRel('156', '643', 28, 'neutral', true); // Çin - Rusya
  seedRel('356', '586', -28, 'neutral', false); // Hindistan - Pakistan
  seedRel('392', '410', 22, 'neutral', false); // Japonya - G. Kore
  seedRel('076', '032', 20, 'neutral', false); // Brezilya - Arjantin
  seedRel('818', '682', 24, 'neutral', false); // Mısır - S. Arabistan
  seedRel('364', '682', -18, 'neutral', false); // İran - S. Arabistan

  const playerNation = nations[resolvedPlayerId];
  const startYear = 2025;
  const allCitiesList = Object.values(cities);
  const startingPlayerCityCount = allCitiesList.filter((c) => c.ownerId === playerNation.id).length;
  const dynamicVictoryTarget = Math.min(
    allCitiesList.length,
    Math.max(VICTORY_CITY_TARGET, startingPlayerCityCount + VICTORY_CITY_TARGET)
  );

  return {
    screen,
    turn: 1,
    maxTurns,
    difficulty,
    actionsUsedThisTurn: 0,
    mercenariesHiredThisTurn: 0,
    startYear,
    playerNationId: playerNation.id,
    victoryTargetCities: dynamicVictoryTarget,
    nations,
    cities,
    expeditions: [],
    relations,
    intel: {},
    chronicle: [
      {
        id: 'init-1',
        turn: 1,
        year: startYear,
        kind: 'system',
        text: `${playerNation.name} komuta merkezi kuruldu (${startingPlayerCityCount} bölge · ${diffSpec.label} · ${maxTurns ? `${maxTurns} tur` : 'Sınırsız'}).`,
      },
    ],
    pendingProposals: [],
    lastBattleReport: null,
    enemyTurnAttacks: [],
    lastNuclearReport: null,
    victory: null,
    victoryReason: null,
    endlessMode: false,
    stats: {
      citiesConquered: 0,
      battlesWon: 0,
      battlesLost: 0,
      buildingsConstructed: 0,
      treatiesSigned: 0,
      giftsSent: 0,
      techsResearched: 0,
      spyMissionsRun: 0,
      nukesLaunched: 0,
      citiesConverted: 0,
      citiesPurchased: 0,
      alliesCalled: 0,
      expeditionsLaunched: 0,
      mercenariesHired: 0,
    },
  };
}

function addChronicle(
  chronicle: ChronicleEntry[],
  turn: number,
  startYear: number,
  kind: ChronicleEntry['kind'],
  text: string
): ChronicleEntry[] {
  const entry: ChronicleEntry = {
    id: `ev-${turn}-${chronicle.length}-${Math.random().toString(36).slice(2, 6)}`,
    turn,
    year: startYear + turn - 1,
    kind,
    text,
  };
  return [entry, ...chronicle].slice(0, 40);
}

export function upgradeCityBuilding(
  state: GameState,
  cityId: string,
  buildingType: BuildingType
): GameState {
  const city = state.cities[cityId];
  if (!city) return state;
  const check = canUpgradeBuilding(state, city, buildingType);
  if (!check.allowed) return state;

  const nation = state.nations[city.ownerId];
  const prevLevel = city.buildings[buildingType] ?? 0;
  const nextLevel = prevLevel + 1;
  const updatedBuildings = {
    ...city.buildings,
    [buildingType]: nextLevel,
  };

  const bLv = Math.min(BARRACKS_MANPOWER_BY_LV.length - 1, updatedBuildings.barracks ?? 0);
  const mLv = Math.min(MIL_FACTORY_MANPOWER_BY_LV.length - 1, updatedBuildings.mil_factory ?? 0);
  const nextMaxManpower =
    city.population +
    (BARRACKS_MANPOWER_BY_LV[bLv] ?? 0) +
    (MIL_FACTORY_MANPOWER_BY_LV[mLv] ?? 0) +
    Math.round(
      getUniqueProgressiveFactor(updatedBuildings.unique ?? 0) *
        nation.uniqueBuilding.manpowerCapPerLevel
    );
  const manpowerGain = Math.max(0, nextMaxManpower - city.maxManpower);

  const updatedCity: City = {
    ...city,
    buildings: updatedBuildings,
    maxManpower: nextMaxManpower,
    manpower: Math.min(nextMaxManpower, city.manpower + manpowerGain),
    upgradedThisTurn: true,
  };

  const buildingLabel =
    buildingType === 'unique'
      ? nation.uniqueBuilding.name
      : BUILDING_DEFINITIONS[buildingType].name;

  const nextChronicle =
    city.ownerId === state.playerNationId
      ? addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          buildingType === 'reactor'
            ? 'nuclear'
            : buildingType === 'research_lab'
              ? 'tech'
              : 'economy',
          `${city.name} bölgesinde ${buildingLabel} Sv. ${nextLevel} kuruldu.`
        )
      : state.chronicle;

  return {
    ...state,
    nations: {
      ...state.nations,
      [nation.id]: {
        ...nation,
        gold: nation.gold - check.cost,
      },
    },
    cities: {
      ...state.cities,
      [cityId]: updatedCity,
    },
    chronicle: nextChronicle,
    stats:
      city.ownerId === state.playerNationId
        ? { ...state.stats, buildingsConstructed: state.stats.buildingsConstructed + 1 }
        : state.stats,
  };
}

export function startResearchTech(
  state: GameState,
  nationId: string,
  techId: TechId
): GameState {
  const nation = state.nations[nationId];
  if (!nation || nation.eliminated) return state;

  const check = canStartResearch(nation, techId);
  if (!check.allowed) return state;

  const item: ActiveResearchItem = {
    techId,
    progress: 0,
    totalCost: check.node.cost,
    startedTurn: state.turn,
  };

  const nextChronicle =
    nationId === state.playerNationId
      ? addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          'tech',
          `Araştırma başlatıldı: ${check.node.name} (tur bazlı Ar-Ge yuvasına eklendi).`
        )
      : state.chronicle;

  return {
    ...state,
    nations: {
      ...state.nations,
      [nationId]: {
        ...nation,
        activeResearch: [...(nation.activeResearch ?? []), item],
      },
    },
    chronicle: nextChronicle,
  };
}

export function cancelResearchTech(
  state: GameState,
  nationId: string,
  techId: TechId
): GameState {
  const nation = state.nations[nationId];
  if (!nation) return state;
  return {
    ...state,
    nations: {
      ...state.nations,
      [nationId]: {
        ...nation,
        activeResearch: (nation.activeResearch ?? []).filter((r) => r.techId !== techId),
      },
    },
  };
}

// Legacy alias kept for compatibility
export const researchTech = startResearchTech;

export function canLaunchNuclearStrike(
  state: GameState,
  attackerId: string,
  targetCityId: string
): { allowed: boolean; reason?: string } {
  const attacker = state.nations[attackerId];
  const target = state.cities[targetCityId];
  if (!attacker || !target) return { allowed: false, reason: 'Geçersiz hedef' };
  if (target.ownerId === attackerId) {
    return { allowed: false, reason: 'Kendi şehrine nükleer saldırı yapılamaz' };
  }
  if (!attacker.unlockedTechs.includes('tactical_nukes')) {
    return { allowed: false, reason: '"Taktik Nükleer Başlık" teknolojisi gerekli' };
  }
  if ((attacker.nukes ?? 0) < 1) {
    return { allowed: false, reason: 'Hazır Nükleer Başlık yok (Nükleer Reaktör kur)' };
  }
  if (target.ownerId !== 'neutral') {
    const rel = getRelation(state, attackerId, target.ownerId);
    if (rel.status === 'allied') {
      return { allowed: false, reason: 'Müttefik ülkeye nükleer saldırı yapılamaz' };
    }
  }
  return { allowed: true };
}

export function launchNuclearStrike(
  state: GameState,
  attackerId: string,
  targetCityId: string
): { state: GameState; report: NuclearStrikeReport | null } {
  const check = canLaunchNuclearStrike(state, attackerId, targetCityId);
  if (!check.allowed) return { state, report: null };

  let working = state;
  const target = working.cities[targetCityId];
  const attacker = working.nations[attackerId];
  const defenderId = target.ownerId;
  const defender = defenderId !== 'neutral' ? working.nations[defenderId] : null;

  if (defender && getRelation(working, attackerId, defenderId).status !== 'war') {
    working = declareWar(working, attackerId, defenderId);
  }

  const isThermonuclear = attacker.unlockedTechs.includes('thermonuclear_deterrence');
  const defMods = defender ? getTechModifiers(defender.unlockedTechs) : getTechModifiers([]);

  // Destruction fraction: 75% base, 88% thermonuclear, mitigated slightly by Air Defense Grid & walls
  const rawBlast = isThermonuclear ? 0.88 : 0.75;
  const mitigation =
    (defMods.nuclearDamageReductionPct / 100) * 0.7 + target.buildings.walls * 0.03;
  const effectiveBlast = Math.max(0.45, Math.min(0.92, rawBlast - mitigation));

  const initialTotal = getCityTotalUnits(target);
  const garrisonRes = applyCasualties(target.garrison, effectiveBlast);
  const fieldRes = applyCasualties(target.fieldArmy ?? emptyArmy(), effectiveBlast);
  const remainingTotal = totalUnits(garrisonRes.surviving) + totalUnits(fieldRes.surviving);
  const unitsDestroyed = Math.max(0, initialTotal - remainingTotal);

  const wallsDestroyed = target.buildings.walls;
  let factoriesDamaged = 0;
  const nextCiv = Math.max(0, (target.buildings.civ_factory ?? 0) - 1);
  if (nextCiv < (target.buildings.civ_factory ?? 0)) factoriesDamaged += 1;
  const nextMil = Math.max(0, (target.buildings.mil_factory ?? 0) - 1);
  if (nextMil < (target.buildings.mil_factory ?? 0)) factoriesDamaged += 1;

  const updatedTarget: City = {
    ...target,
    garrison: garrisonRes.surviving,
    fieldArmy: fieldRes.surviving,
    buildings: {
      ...target.buildings,
      walls: 0,
      civ_factory: nextCiv,
      mil_factory: nextMil,
    },
    manpower: Math.max(0, Math.floor(target.manpower * 0.35)),
    happiness: Math.max(15, (target.happiness ?? 70) - 25),
    nukedTurn: working.turn,
  };

  const stabilityDrop = isThermonuclear ? 22 : 16;
  const updatedNations: Record<string, Nation> = {
    ...working.nations,
    [attackerId]: {
      ...working.nations[attackerId],
      nukes: Math.max(0, (working.nations[attackerId].nukes ?? 0) - 1),
    },
  };
  if (defender) {
    updatedNations[defenderId] = {
      ...working.nations[defenderId],
      stability: Math.max(10, working.nations[defenderId].stability - stabilityDrop),
    };
  }

  // Global diplomatic fallout: major powers strongly condemn nuclear strikes
  const updatedRelations: Record<string, DiplomaticRelation> = { ...working.relations };
  for (const n of Object.values(updatedNations)) {
    if (n.id === attackerId || n.eliminated || !n.isMajorPower) continue;
    const rel = getRelation(working, attackerId, n.id);
    if (rel.status === 'allied') continue;
    const key = getRelationKey(attackerId, n.id);
    updatedRelations[key] = {
      ...rel,
      score: Math.max(-100, rel.score - 18),
    };
  }

  const report: NuclearStrikeReport = {
    id: `nuke-${working.turn}-${targetCityId}`,
    turn: working.turn,
    attackerNationId: attackerId,
    attackerNationName: attacker.name,
    defenderNationId: defenderId,
    defenderNationName: defender?.name ?? 'Bağımsız',
    targetCityId,
    targetCityName: target.name,
    unitsDestroyed,
    unitsRemaining: remainingTotal,
    wallsDestroyed,
    factoriesDamaged,
    stabilityDrop,
    isThermonuclear,
  };

  const involvePlayer =
    attackerId === working.playerNationId || defenderId === working.playerNationId;

  const nextChronicle = addChronicle(
    working.chronicle,
    working.turn,
    working.startYear,
    'nuclear',
    `NÜKLEER SALDIRI: ${attacker.name}, ${target.name} (${defender?.name ?? 'Bağımsız'}) şehrine ${
      isThermonuclear ? 'termonükleer' : 'taktik nükleer'
    } başlık fırlattı! ${unitsDestroyed} birlik imha edildi.`
  );

  return {
    state: {
      ...working,
      nations: updatedNations,
      cities: {
        ...working.cities,
        [targetCityId]: updatedTarget,
      },
      relations: updatedRelations,
      lastNuclearReport: involvePlayer ? report : working.lastNuclearReport,
      chronicle: nextChronicle,
      stats:
        attackerId === working.playerNationId
          ? { ...working.stats, nukesLaunched: (working.stats.nukesLaunched ?? 0) + 1 }
          : working.stats,
    },
    report,
  };
}

export function canRecruitUnit(
  state: GameState,
  city: City,
  unitType: UnitType,
  amount = 1
): { allowed: boolean; reason?: string; goldCost: number; steelCost: number; manpowerCost: number } {
  const def = UNIT_DEFINITIONS[unitType];
  const nation = state.nations[city.ownerId];
  const factories = nation
    ? getNationFactoryCounts(state, nation.id)
    : { civFactories: 0, milFactories: 0, steelMills: 0, airports: 0, reactors: 0, researchLabs: 0 };
  const unitCost = getUnitRecruitCost(unitType, nation, factories.milFactories);
  const goldCost = unitCost * amount;
  const steelCost = (def.steelCost ?? 0) * amount;
  const manpowerCost = def.manpowerCost * amount;

  if (!nation) {
    return { allowed: false, reason: 'Şehir kontrol dışı', goldCost, steelCost, manpowerCost };
  }
  if (def.isMercenary) {
    return {
      allowed: false,
      reason: 'Paralı askerler Paralı Asker Pazarı üzerinden kiralanır',
      goldCost,
      steelCost,
      manpowerCost,
    };
  }
  if (def.requiredTech && !nation.unlockedTechs.includes(def.requiredTech)) {
    return {
      allowed: false,
      reason: `"${TECH_BY_ID[def.requiredTech].name}" teknolojisi gerekli`,
      goldCost,
      steelCost,
      manpowerCost,
    };
  }
  if (def.requiredAirport && (city.buildings.airport ?? 0) < def.requiredAirport) {
    return {
      allowed: false,
      reason: `Havalimanı Sv. ${def.requiredAirport} gerekli`,
      goldCost,
      steelCost,
      manpowerCost,
    };
  }
  if (def.requiredPort && (city.buildings.port ?? 0) < def.requiredPort) {
    return {
      allowed: false,
      reason: `Liman Sv. ${def.requiredPort} gerekli (Kıyı şehri)`,
      goldCost,
      steelCost,
      manpowerCost,
    };
  }
  if (def.requiredBarracks > 0 && city.buildings.barracks < def.requiredBarracks) {
    return {
      allowed: false,
      reason: `Kışla Sv. ${def.requiredBarracks} gerekli`,
      goldCost,
      steelCost,
      manpowerCost,
    };
  }
  if (nation.gold < goldCost) {
    return { allowed: false, reason: `Yetersiz altın (${goldCost})`, goldCost, steelCost, manpowerCost };
  }
  if (steelCost > 0 && (nation.steel ?? 0) < steelCost) {
    return {
      allowed: false,
      reason: `Yetersiz çelik (${steelCost} çelik gerekli)`,
      goldCost,
      steelCost,
      manpowerCost,
    };
  }
  if (city.manpower < manpowerCost) {
    return {
      allowed: false,
      reason: `Yetersiz insan gücü (${manpowerCost})`,
      goldCost,
      steelCost,
      manpowerCost,
    };
  }
  return { allowed: true, goldCost, steelCost, manpowerCost };
}

export function recruitUnits(
  state: GameState,
  cityId: string,
  unitType: UnitType,
  amount = 1,
  targetPool: 'field' | 'garrison' = 'field'
): GameState {
  const city = state.cities[cityId];
  if (!city || amount <= 0) return state;
  const check = canRecruitUnit(state, city, unitType, amount);
  if (!check.allowed) return state;

  const nation = state.nations[city.ownerId];
  const nextGarrison = cloneArmy(city.garrison);
  const nextField = cloneArmy(city.fieldArmy);
  if (targetPool === 'garrison') {
    nextGarrison[unitType] = (nextGarrison[unitType] ?? 0) + amount;
  } else {
    nextField[unitType] = (nextField[unitType] ?? 0) + amount;
  }

  const updatedCity: City = {
    ...city,
    manpower: city.manpower - check.manpowerCost,
    garrison: nextGarrison,
    fieldArmy: nextField,
  };

  return {
    ...state,
    nations: {
      ...state.nations,
      [nation.id]: {
        ...nation,
        gold: nation.gold - check.goldCost,
        steel: Math.max(0, (nation.steel ?? 0) - check.steelCost),
      },
    },
    cities: {
      ...state.cities,
      [cityId]: updatedCity,
    },
  };
}

export function setNationTaxRate(state: GameState, nationId: string, taxRate: number): GameState {
  const nation = state.nations[nationId];
  if (!nation) return state;
  const clamped = Math.max(10, Math.min(40, Math.round(taxRate / 5) * 5));
  return {
    ...state,
    nations: {
      ...state.nations,
      [nationId]: {
        ...nation,
        taxRate: clamped,
      },
    },
  };
}

export function canDispatchToCity(
  state: GameState,
  fromCityId: string,
  toCityId: string
): {
  allowed: boolean;
  isNaval: boolean;
  isBorderCrossing: boolean;
  isFriendly: boolean;
  needsWarDeclaration: boolean;
  reason?: string;
} {
  const fromCity = state.cities[fromCityId];
  const toCity = state.cities[toCityId];
  if (!fromCity || !toCity) {
    return {
      allowed: false,
      isNaval: false,
      isBorderCrossing: false,
      isFriendly: false,
      needsWarDeclaration: false,
      reason: 'Geçersiz şehir',
    };
  }
  const route = fromCity.routes.find((r) => r.targetId === toCityId);
  if (!route) {
    return {
      allowed: false,
      isNaval: false,
      isBorderCrossing: false,
      isFriendly: false,
      needsWarDeclaration: false,
      reason: 'Doğrudan kara veya deniz bağlantısı yok',
    };
  }
  const isNaval = route.type === 'sea';
  const isFriendly = fromCity.ownerId === toCity.ownerId;
  const isBorderCrossing = !isFriendly && !isNaval;

  if (isNaval && fromCity.buildings.port < 1) {
    return {
      allowed: false,
      isNaval: true,
      isBorderCrossing: false,
      isFriendly,
      needsWarDeclaration: false,
      reason: 'Deniz seferi için bu şehirde en az Liman Sv. 1 gerekli',
    };
  }
  if (getCityTotalUnits(fromCity) <= 0) {
    return {
      allowed: false,
      isNaval,
      isBorderCrossing,
      isFriendly,
      needsWarDeclaration: false,
      reason: 'Şehirde sevk edilecek asker yok',
    };
  }

  // Per-turn movement limit for player operations
  if (fromCity.ownerId === state.playerNationId) {
    const maxActions = getMaxActionsPerTurn(state);
    const used = state.actionsUsedThisTurn ?? 0;
    if (used >= maxActions) {
      return {
        allowed: false,
        isNaval,
        isBorderCrossing,
        isFriendly,
        needsWarDeclaration: false,
        reason: `Bu turdaki hareket sınırı doldu (${used}/${maxActions}). Yeni tura geç.`,
      };
    }
  }

  if (isFriendly) {
    return {
      allowed: true,
      isNaval,
      isBorderCrossing: false,
      isFriendly: true,
      needsWarDeclaration: false,
    };
  }

  if (toCity.ownerId === 'neutral') {
    return {
      allowed: true,
      isNaval,
      isBorderCrossing,
      isFriendly: false,
      needsWarDeclaration: false,
    };
  }

  const rel = getRelation(state, fromCity.ownerId, toCity.ownerId);
  if (rel.status === 'truce' && state.turn < rel.truceUntilTurn) {
    return {
      allowed: false,
      isNaval,
      isBorderCrossing,
      isFriendly: false,
      needsWarDeclaration: false,
      reason: `Barış ateşkesi Tur ${rel.truceUntilTurn} bitimine kadar geçerli`,
    };
  }
  if (rel.status === 'allied') {
    return {
      allowed: false,
      isNaval,
      isBorderCrossing,
      isFriendly: false,
      needsWarDeclaration: false,
      reason: 'Müttefik ülkeye saldırılamaz (önce ittifakı bozmalısın)',
    };
  }

  return {
    allowed: true,
    isNaval,
    isBorderCrossing,
    isFriendly: false,
    needsWarDeclaration: rel.status !== 'war',
  };
}

export function previewCombatOdds(
  state: GameState,
  fromCityId: string,
  targetCityId: string,
  sentArmy: ArmyComposition,
  forceNaval?: boolean
): {
  attackPower: number;
  defensePower: number;
  wallBonusPct: number;
  artilleryBreachPct: number;
  winChancePct: number;
} {
  const fromCity = state.cities[fromCityId];
  const targetCity = state.cities[targetCityId];
  if (!fromCity || !targetCity) {
    return {
      attackPower: 0,
      defensePower: 0,
      wallBonusPct: 0,
      artilleryBreachPct: 0,
      winChancePct: 0,
    };
  }

  const route = fromCity.routes.find((r) => r.targetId === targetCityId);
  const isNaval = forceNaval ?? route?.type === 'sea';
  const attackerNation = state.nations[fromCity.ownerId];
  const defenderNation = state.nations[targetCity.ownerId];
  const diffSpec = DIFFICULTY_CONFIG[state.difficulty ?? 'normal'];

  const atkTech = attackerNation
    ? getTechModifiers(attackerNation.unlockedTechs)
    : getTechModifiers([]);
  const defTech = defenderNation
    ? getTechModifiers(defenderNation.unlockedTechs)
    : getTechModifiers([]);

  // Unit-specific tech & unit-level attack bonuses (all 8 unit types!)
  const marinesNavalMult = isNaval
    ? 1 + (UNIT_DEFINITIONS.marines.navalAttackBonusPct ?? 45) / 100
    : 1;
  const baseAttack =
    (sentArmy.infantry ?? 0) *
      UNIT_DEFINITIONS.infantry.attack *
      getUnitLevelMultiplier(attackerNation, 'infantry') +
    (sentArmy.cavalry ?? 0) *
      UNIT_DEFINITIONS.cavalry.attack *
      getUnitLevelMultiplier(attackerNation, 'cavalry') *
      (1 + atkTech.cavalryElitePct / 100) +
    (sentArmy.artillery ?? 0) *
      UNIT_DEFINITIONS.artillery.attack *
      getUnitLevelMultiplier(attackerNation, 'artillery') *
      (1 + atkTech.artilleryAttackPct / 100) +
    (sentArmy.elite ?? 0) *
      UNIT_DEFINITIONS.elite.attack *
      getUnitLevelMultiplier(attackerNation, 'elite') *
      (1 + atkTech.cavalryElitePct / 100) +
    (sentArmy.aircraft ?? 0) *
      UNIT_DEFINITIONS.aircraft.attack *
      getUnitLevelMultiplier(attackerNation, 'aircraft') *
      (1 + atkTech.airAttackPct / 100) +
    (sentArmy.marines ?? 0) *
      UNIT_DEFINITIONS.marines.attack *
      getUnitLevelMultiplier(attackerNation, 'marines') *
      marinesNavalMult +
    (sentArmy.stealth_bomber ?? 0) *
      UNIT_DEFINITIONS.stealth_bomber.attack *
      getUnitLevelMultiplier(attackerNation, 'stealth_bomber') *
      (1 + atkTech.airAttackPct / 100) +
    (sentArmy.mercenary ?? 0) *
      UNIT_DEFINITIONS.mercenary.attack *
      getUnitLevelMultiplier(attackerNation, 'mercenary') *
      (1 + atkTech.mercenaryPowerPct / 100);

  const atkFactories = attackerNation
    ? getNationFactoryCounts(state, attackerNation.id)
    : { civFactories: 0, milFactories: 0, steelMills: 0, airports: 0, reactors: 0, researchLabs: 0 };
  const milFactoryAtkBonus = Math.min(45, Math.round(atkFactories.milFactories * 1.8));
  const barracksLv = Math.min(
    BARRACKS_COMBAT_BONUS_BY_LV.length - 1,
    fromCity.buildings.barracks ?? 0
  );
  const barracksAtkBonus = BARRACKS_COMBAT_BONUS_BY_LV[barracksLv] ?? 0;

  const atkUniqueFactor = getUniqueProgressiveFactor(fromCity.buildings.unique ?? 0);
  const nationAtkMult =
    1 +
    ((attackerNation?.buff.attackBonusPct ?? 0) +
      atkTech.attackPct +
      milFactoryAtkBonus +
      barracksAtkBonus +
      (attackerNation
        ? atkUniqueFactor * attackerNation.uniqueBuilding.attackBonusPctPerLevel
        : 0)) /
      100;

  const portLv = Math.min(PORT_NAVAL_ATK_PCT_BY_LV.length - 1, fromCity.buildings.port ?? 0);
  const navalBonus = isNaval
    ? 1 +
      ((PORT_NAVAL_ATK_PCT_BY_LV[portLv] ?? 0) +
        (attackerNation?.buff.navalAttackPct ?? 0) +
        atkTech.navalAttackPct) /
        100
    : 1;

  const attackerMorale = attackerNation
    ? attackerNation.stability >= 75
      ? 1.08
      : attackerNation.stability < 35
        ? 0.85
        : 1.0
    : 1.0;

  const aiAtkMult = attackerNation && !attackerNation.isPlayer ? diffSpec.aiCombatMult : 1.0;

  const attackPower = Math.round(
    baseAttack * nationAtkMult * navalBonus * attackerMorale * aiAtkMult
  );

  // Progressive Walls (Lv. 0-12 up to +600%) & Artillery / Air / Stealth Bomber breach
  const sentTotal = Math.max(1, totalUnits(sentArmy));
  const wallLv = Math.min(WALL_DEFENSE_PCT_BY_LV.length - 1, targetCity.buildings.walls ?? 0);
  const wallMultiplier =
    1 + ((defenderNation?.buff.wallDefensePct ?? 0) + defTech.wallDefensePct) / 100;
  const rawWallBonus = ((WALL_DEFENSE_PCT_BY_LV[wallLv] ?? 0) / 100) * wallMultiplier;

  const artilleryShare =
    ((sentArmy.artillery ?? 0) * UNIT_DEFINITIONS.artillery.wallBreachBonus +
      (sentArmy.elite ?? 0) * UNIT_DEFINITIONS.elite.wallBreachBonus +
      (sentArmy.cavalry ?? 0) * UNIT_DEFINITIONS.cavalry.wallBreachBonus +
      (sentArmy.aircraft ?? 0) * UNIT_DEFINITIONS.aircraft.wallBreachBonus +
      (sentArmy.marines ?? 0) * UNIT_DEFINITIONS.marines.wallBreachBonus +
      (sentArmy.stealth_bomber ?? 0) * UNIT_DEFINITIONS.stealth_bomber.wallBreachBonus) /
    sentTotal;
  const breachFraction =
    wallLv > 0
      ? Math.min(
          0.85,
          artilleryShare * 1.4 * (1 + atkTech.wallBreachBonusPct / 100)
        )
      : 0;
  const effectiveWallBonus = rawWallBonus * (1 - breachFraction);

  const defenderMorale = defenderNation
    ? defenderNation.stability >= 75
      ? 1.05
      : defenderNation.stability < 35
        ? 0.85
        : 1.0
    : 1.0;

  const defUniqueFactor = getUniqueProgressiveFactor(targetCity.buildings.unique ?? 0);
  const nationDefMult =
    1 +
    ((defenderNation?.buff.defenseBonusPct ?? 0) +
      defTech.globalDefensePct +
      (targetCity.isCoastal ? defTech.coastalDefensePct : 0) +
      (defenderNation
        ? defUniqueFactor * defenderNation.uniqueBuilding.defenseBonusPctPerLevel
        : 0)) /
      100;

  const aiDefMult = defenderNation && !defenderNation.isPlayer ? diffSpec.aiCombatMult : 1.0;
  // Garrison benefits 100% from castle walls + Garrison Defense tech; Field Army gets 45% wall cover
  const garrisonPower = getArmyPower(targetCity.garrison, 'defense', defenderNation);
  const fieldPower = getArmyPower(targetCity.fieldArmy ?? emptyArmy(), 'defense', defenderNation);
  const fortifiedDefense =
    garrisonPower * (1 + effectiveWallBonus + defTech.garrisonDefensePct / 100) +
    fieldPower * (1 + effectiveWallBonus * 0.45);
  const baseDefense = Math.max(14, fortifiedDefense);
  const defensePower = Math.round(baseDefense * nationDefMult * defenderMorale * aiDefMult);

  const ratio = attackPower / Math.max(1, attackPower + defensePower);
  const winChancePct = Math.max(5, Math.min(95, Math.round(ratio * 100)));

  return {
    attackPower,
    defensePower,
    wallBonusPct: Math.round(rawWallBonus * 100),
    artilleryBreachPct: Math.round(breachFraction * 100),
    winChancePct,
  };
}

function applyCasualties(
  army: ArmyComposition,
  lossFraction: number
): {
  losses: ArmyComposition;
  surviving: ArmyComposition;
} {
  const losses = emptyArmy();
  const surviving = emptyArmy();
  const clamped = Math.max(0, Math.min(1, lossFraction));

  for (const u of UNIT_ORDER) {
    const count = army[u] ?? 0;
    if (count <= 0) continue;
    const lost = Math.min(count, Math.round(count * clamped));
    losses[u] = lost;
    surviving[u] = count - lost;
  }
  return { losses, surviving };
}

/**
 * Pulls requested troops from `fieldArmy` first and only draws from castle `garrison`
 * if the committed amount exceeds the available field army.
 */
function drawTroopsFromCity(
  city: City,
  requested: ArmyComposition
): {
  actualSent: ArmyComposition;
  remainingGarrison: ArmyComposition;
  remainingField: ArmyComposition;
} {
  const remGarrison = cloneArmy(city.garrison);
  const remField = cloneArmy(city.fieldArmy);
  const actualSent = emptyArmy();

  for (const u of UNIT_ORDER) {
    const want = Math.max(0, Math.floor(requested[u] ?? 0));
    if (want <= 0) continue;
    const fromField = Math.min(remField[u] ?? 0, want);
    remField[u] = (remField[u] ?? 0) - fromField;
    const stillNeed = want - fromField;
    const fromGarrison = Math.min(remGarrison[u] ?? 0, stillNeed);
    remGarrison[u] = (remGarrison[u] ?? 0) - fromGarrison;
    actualSent[u] = fromField + fromGarrison;
  }

  return { actualSent, remainingGarrison: remGarrison, remainingField: remField };
}

/**
 * Splits conquering survivors into an initial castle Garrison (up to 2 defenders)
 * and mobile Field Army (remaining troops ready to advance).
 */
function splitConquestOccupation(surviving: ArmyComposition): {
  garrison: ArmyComposition;
  fieldArmy: ArmyComposition;
} {
  const garrison = emptyArmy();
  const fieldArmy = cloneArmy(surviving);
  let placed = 0;
  const priority: UnitType[] = ['infantry', 'marines', 'mercenary', 'elite', 'cavalry', 'artillery'];
  for (const u of priority) {
    while ((fieldArmy[u] ?? 0) > 0 && placed < 2) {
      fieldArmy[u] = (fieldArmy[u] ?? 0) - 1;
      garrison[u] = (garrison[u] ?? 0) + 1;
      placed += 1;
    }
  }
  return { garrison, fieldArmy };
}

function refreshBorderFlags(
  cities: Record<string, City>,
  affectedIds: string[]
): void {
  const toCheck = new Set<string>(affectedIds);
  for (const id of affectedIds) {
    const c = cities[id];
    if (!c) continue;
    for (const r of c.routes) {
      toCheck.add(r.targetId);
    }
  }
  for (const id of toCheck) {
    const c = cities[id];
    if (!c) continue;
    const isBorder = c.routes.some((r) => {
      const nb = cities[r.targetId];
      return Boolean(nb && nb.ownerId !== c.ownerId);
    });
    if (c.isBorderCity !== isBorder) {
      cities[id] = { ...c, isBorderCity: isBorder };
    }
  }
}

export function executeDispatch(
  state: GameState,
  fromCityId: string,
  targetCityId: string,
  sent: ArmyComposition,
  autoDeclareWar = false,
  deterministicVariance = 0
): { state: GameState; report: BattleReport | null } {
  const check = canDispatchToCity(state, fromCityId, targetCityId);
  if (!check.allowed) return { state, report: null };

  const fromCity = state.cities[fromCityId];
  const targetCity = state.cities[targetCityId];

  const { actualSent, remainingGarrison, remainingField } = drawTroopsFromCity(fromCity, sent);
  if (totalUnits(actualSent) <= 0) return { state, report: null };

  const isPlayerActor = fromCity.ownerId === state.playerNationId;
  const nextActionsUsed = isPlayerActor
    ? (state.actionsUsedThisTurn ?? 0) + 1
    : (state.actionsUsedThisTurn ?? 0);

  // Friendly reinforcement transfer -> arrives into target city's mobile Field Army
  if (check.isFriendly) {
    const updatedState: GameState = {
      ...state,
      actionsUsedThisTurn: nextActionsUsed,
      cities: {
        ...state.cities,
        [fromCityId]: {
          ...fromCity,
          garrison: remainingGarrison,
          fieldArmy: remainingField,
        },
        [targetCityId]: {
          ...targetCity,
          fieldArmy: addArmies(targetCity.fieldArmy, actualSent),
        },
      },
      chronicle: isPlayerActor
        ? addChronicle(
            state.chronicle,
            state.turn,
            state.startYear,
            'combat',
            `${fromCity.name} → ${targetCity.name} hattına ${totalUnits(actualSent)} birlik takviye sevk edildi.`
          )
        : state.chronicle,
    };
    return { state: updatedState, report: null };
  }

  let workingState = state;
  if (check.needsWarDeclaration) {
    if (!autoDeclareWar) return { state, report: null };
    workingState = declareWar(workingState, fromCity.ownerId, targetCity.ownerId);
  }

  const odds = previewCombatOdds(workingState, fromCityId, targetCityId, actualSent);
  const effectiveAttack = Math.round(odds.attackPower * (1 + deterministicVariance));
  const effectiveDefense = odds.defensePower;
  const conquered = effectiveAttack >= effectiveDefense;

  const defenderInitial = getCityCombinedArmy(targetCity);
  let attackerLossFrac: number;
  let defenderLossFrac: number;

  if (conquered) {
    const powerRatio = effectiveDefense / Math.max(1, effectiveAttack);
    attackerLossFrac = Math.min(0.75, Math.max(0.12, powerRatio * 0.62));
    defenderLossFrac = 1.0;
  } else {
    const powerRatio = effectiveAttack / Math.max(1, effectiveDefense);
    attackerLossFrac = Math.min(0.88, Math.max(0.35, 0.72 - powerRatio * 0.2));
    defenderLossFrac = Math.min(0.78, Math.max(0.15, powerRatio * 0.58));
  }

  const atkOutcome = applyCasualties(actualSent, attackerLossFrac);
  const defGarrisonOutcome = applyCasualties(targetCity.garrison, defenderLossFrac);
  const defFieldOutcome = applyCasualties(targetCity.fieldArmy ?? emptyArmy(), defenderLossFrac);
  const defOutcome = {
    losses: addArmies(defGarrisonOutcome.losses, defFieldOutcome.losses),
    surviving: addArmies(defGarrisonOutcome.surviving, defFieldOutcome.surviving),
  };

  if (conquered && totalUnits(atkOutcome.surviving) === 0) {
    for (const u of UNIT_ORDER) {
      if ((actualSent[u] ?? 0) > 0) {
        atkOutcome.surviving[u] = 1;
        atkOutcome.losses[u] = Math.max(0, (actualSent[u] ?? 0) - 1);
        break;
      }
    }
  }

  const attackerNation = workingState.nations[fromCity.ownerId];
  const defenderNation =
    targetCity.ownerId === 'neutral' ? null : workingState.nations[targetCity.ownerId];

  const occupiedSplit = conquered ? splitConquestOccupation(atkOutcome.surviving) : null;

  const updatedCities: Record<string, City> = {
    ...workingState.cities,
    [fromCityId]: {
      ...fromCity,
      garrison: remainingGarrison,
      fieldArmy: conquered ? remainingField : addArmies(remainingField, atkOutcome.surviving),
      attackedThisTurn: true,
    },
    [targetCityId]: conquered
      ? {
          ...targetCity,
          ownerId: fromCity.ownerId,
          isCapital: false,
          garrison: occupiedSplit!.garrison,
          fieldArmy: occupiedSplit!.fieldArmy,
          buildings: {
            ...targetCity.buildings,
            walls: Math.max(0, targetCity.buildings.walls - 1),
          },
          manpower: Math.max(2, Math.floor(targetCity.manpower * 0.5)),
          // Native city religion persists after conquest -> causes religious unrest until converted!
          conversionProgress: 0,
          happiness: Math.max(25, (targetCity.happiness ?? 70) - 18),
        }
      : {
          ...targetCity,
          garrison: defGarrisonOutcome.surviving,
          fieldArmy: defFieldOutcome.surviving,
        },
  };

  if (conquered) {
    refreshBorderFlags(updatedCities, [fromCityId, targetCityId]);
  }

  let updatedNations = { ...workingState.nations };
  let nationEliminatedName: string | undefined;

  if (conquered && defenderNation) {
    const remainingDefCities = Object.values(updatedCities).filter(
      (c) => c.ownerId === defenderNation.id
    );
    if (remainingDefCities.length === 0) {
      updatedNations[defenderNation.id] = {
        ...defenderNation,
        eliminated: true,
      };
      nationEliminatedName = defenderNation.name;
    } else if (targetCity.isCapital) {
      const newCap = remainingDefCities[0];
      updatedCities[newCap.id] = { ...newCap, isCapital: true };
      updatedNations[defenderNation.id] = {
        ...defenderNation,
        capitalCityId: newCap.id,
      };
    }
  }

  if (conquered && attackerNation) {
    updatedNations[attackerNation.id] = {
      ...updatedNations[attackerNation.id],
      gold: updatedNations[attackerNation.id].gold + 85,
    };
  }

  const isEnemyOffensive = targetCity.ownerId === workingState.playerNationId;
  const phaseLog: string[] = [
    check.isNaval
      ? `1. Safha (Amfibi Çıkarma): ${attackerNation?.name ?? 'Ordu'} deniz filosu ${fromCity.name} limanından ${targetCity.name} kıyılarına ${totalUnits(actualSent)} birlik indirdi.`
      : `1. Safha (Cephe Taarruzu): ${attackerNation?.name ?? 'Ordu'} birlikleri ${fromCity.name} hattından ${targetCity.name} sınırını ${totalUnits(actualSent)} birlikle yardı.`,
    targetCity.buildings.walls > 0
      ? `2. Safha (Kale Kuşatması): Sur Sv. ${targetCity.buildings.walls} (+%${odds.wallBonusPct}) direncine karşı füze/topçu ateşi %${odds.artilleryBreachPct} gedik açtı (Güç ${effectiveAttack} vs ${effectiveDefense}).`
      : `2. Safha (Meydan Muharebesi): Açık cephede ${effectiveAttack} taarruz gücüne karşı ${effectiveDefense} savunma gücü çarpıştı.`,
    conquered
      ? `3. Safha (Fetih): ${targetCity.name} düştü! ${totalUnits(atkOutcome.surviving)} sağ birlik şehre yerleşti${isEnemyOffensive ? ' — acil karşı taarruz önerilir.' : ' (+85 altın ganimet).'}`
      : `3. Safha (Savunma Zaferi): ${targetCity.name} garnizonu hattı tuttu; saldıran kuvvet ${totalUnits(atkOutcome.losses)} kayıpla geri çekildi.`,
  ];

  const report: BattleReport = {
    id: `btl-${workingState.turn}-${fromCityId}-${targetCityId}-${Math.random().toString(36).slice(2, 6)}`,
    turn: workingState.turn,
    fromCityId,
    fromCityName: fromCity.name,
    targetCityId,
    targetCityName: targetCity.name,
    attackerNationId: fromCity.ownerId,
    attackerNationName: attackerNation?.name ?? 'Bilinmeyen',
    defenderNationId: targetCity.ownerId,
    defenderNationName: defenderNation?.name ?? 'Bağımsız Garnizon',
    isNaval: check.isNaval,
    isBorderAssault: check.isBorderCrossing,
    isEnemyOffensive,
    phaseLog,
    attackerSent: actualSent,
    defenderInitial,
    attackerLosses: atkOutcome.losses,
    defenderLosses: defOutcome.losses,
    attackerSurviving: atkOutcome.surviving,
    defenderSurviving: defOutcome.surviving,
    attackPower: effectiveAttack,
    defensePower: effectiveDefense,
    wallLevel: targetCity.buildings.walls,
    wallBonusPct: odds.wallBonusPct,
    artilleryBreachPct: odds.artilleryBreachPct,
    conquered,
    nationEliminatedName,
  };

  const isPlayerInvolved =
    fromCity.ownerId === workingState.playerNationId ||
    targetCity.ownerId === workingState.playerNationId;

  let nextChronicle = workingState.chronicle;
  if (isPlayerInvolved || nationEliminatedName) {
    nextChronicle = addChronicle(
      nextChronicle,
      workingState.turn,
      workingState.startYear,
      'combat',
      isEnemyOffensive
        ? conquered
          ? `DÜŞMAN SALDIRISI: ${attackerNation.name}, ${targetCity.name} şehrimizi ele geçirdi!`
          : `SAVUNMA ZAFERİ: ${targetCity.name} garnizonumuz ${attackerNation.name} saldırısını püskürttü!`
        : conquered
          ? `${attackerNation.name} ordusu ${targetCity.name} şehrini fethetti! (+85 altın ganimet)`
          : `${targetCity.name} savunması ${attackerNation.name} taarruzunu püskürttü.`
    );
    if (nationEliminatedName) {
      nextChronicle = addChronicle(
        nextChronicle,
        workingState.turn,
        workingState.startYear,
        'combat',
        `${nationEliminatedName} tarih sahnesinden silindi!`
      );
    }
  }

  const nextStats = { ...workingState.stats };
  if (fromCity.ownerId === workingState.playerNationId) {
    if (conquered) {
      nextStats.citiesConquered += 1;
      nextStats.battlesWon += 1;
    } else {
      nextStats.battlesLost += 1;
    }
  } else if (targetCity.ownerId === workingState.playerNationId) {
    if (conquered) nextStats.battlesLost += 1;
    else nextStats.battlesWon += 1;
  }

  let nextState: GameState = {
    ...workingState,
    actionsUsedThisTurn: nextActionsUsed,
    nations: updatedNations,
    cities: updatedCities,
    chronicle: nextChronicle,
    lastBattleReport: isPlayerInvolved ? report : workingState.lastBattleReport,
    enemyTurnAttacks: isEnemyOffensive
      ? [...(workingState.enemyTurnAttacks ?? []), report]
      : workingState.enemyTurnAttacks ?? [],
    stats: nextStats,
  };

  nextState = evaluateVictoryDefeat(nextState);
  return { state: nextState, report };
}

// ============================================================================
// Mercenary System (Paralı Asker Sistemi)
// ============================================================================

export function getMercenaryContractCost(
  contract: MercenaryContract,
  nation?: Nation
): number {
  const mods = nation ? getTechModifiers(nation.unlockedTechs) : getTechModifiers([]);
  const discount = Math.min(40, mods.mercenaryCostDiscountPct);
  return Math.max(60, Math.round(contract.cost * (1 - discount / 100)));
}

export function canHireMercenaryContract(
  state: GameState,
  cityId: string,
  contractId: MercenaryContractId
): { allowed: boolean; cost: number; reason?: string } {
  const contract = MERCENARY_CONTRACTS.find((c) => c.id === contractId);
  const city = state.cities[cityId];
  if (!contract || !city) {
    return { allowed: false, cost: 0, reason: 'Geçersiz şehir veya sözleşme' };
  }
  const nation = state.nations[city.ownerId];
  if (!nation) {
    return { allowed: false, cost: 0, reason: 'Ülke bulunamadı' };
  }
  const cost = getMercenaryContractCost(contract, nation);

  if (
    nation.id === state.playerNationId &&
    (state.mercenariesHiredThisTurn ?? 0) >= MAX_MERCENARIES_PER_TURN
  ) {
    return {
      allowed: false,
      cost,
      reason: `Bu turdaki paralı asker limiti doldu (${MAX_MERCENARIES_PER_TURN}/${MAX_MERCENARIES_PER_TURN})`,
    };
  }
  if (contract.coastalOnly && (!city.isCoastal || (city.buildings.port ?? 0) < 1)) {
    return {
      allowed: false,
      cost,
      reason: 'Kıyı şehri ve en az Liman Sv. 1 gerekli',
    };
  }
  if (contract.requiredTech && !nation.unlockedTechs.includes(contract.requiredTech)) {
    const fallbackOk =
      contract.minBarracksFallback !== undefined &&
      city.buildings.barracks >= contract.minBarracksFallback;
    if (!fallbackOk) {
      return {
        allowed: false,
        cost,
        reason: `"${TECH_BY_ID[contract.requiredTech].name}" teknolojisi veya Kışla Sv. ${contract.minBarracksFallback ?? 3} gerekli`,
      };
    }
  }
  if (nation.gold < cost) {
    return { allowed: false, cost, reason: `Yetersiz altın (${cost} altın gerekli)` };
  }
  return { allowed: true, cost };
}

export function hireMercenaryContract(
  state: GameState,
  cityId: string,
  contractId: MercenaryContractId
): GameState {
  const check = canHireMercenaryContract(state, cityId, contractId);
  if (!check.allowed) return state;

  const contract = MERCENARY_CONTRACTS.find((c) => c.id === contractId)!;
  const city = state.cities[cityId];
  const nation = state.nations[city.ownerId];

  const nextField = cloneArmy(city.fieldArmy);
  let addedTotal = 0;
  for (const u of UNIT_ORDER) {
    const qty = contract.units[u] ?? 0;
    if (qty > 0) {
      nextField[u] = (nextField[u] ?? 0) + qty;
      addedTotal += qty;
    }
  }

  const isPlayer = nation.id === state.playerNationId;
  return {
    ...state,
    mercenariesHiredThisTurn: isPlayer
      ? (state.mercenariesHiredThisTurn ?? 0) + 1
      : (state.mercenariesHiredThisTurn ?? 0),
    nations: {
      ...state.nations,
      [nation.id]: {
        ...nation,
        gold: nation.gold - check.cost,
      },
    },
    cities: {
      ...state.cities,
      [cityId]: {
        ...city,
        fieldArmy: nextField,
      },
    },
    chronicle: isPlayer
      ? addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          'combat',
          `${contract.name} (${addedTotal} birlik) ${city.name} saha ordusuna katıldı (-${check.cost} altın).`
        )
      : state.chronicle,
    stats: isPlayer
      ? { ...state.stats, mercenariesHired: (state.stats.mercenariesHired ?? 0) + addedTotal }
      : state.stats,
  };
}

export function dismissMercenaries(
  state: GameState,
  cityId: string,
  amount?: number
): GameState {
  const city = state.cities[cityId];
  if (!city) return state;
  const availField = city.fieldArmy?.mercenary ?? 0;
  const availGarrison = city.garrison?.mercenary ?? 0;
  const totalMercs = availField + availGarrison;
  if (totalMercs <= 0) return state;

  const toDismiss =
    amount !== undefined ? Math.max(0, Math.min(totalMercs, Math.floor(amount))) : totalMercs;
  if (toDismiss <= 0) return state;

  const fromField = Math.min(availField, toDismiss);
  const fromGarrison = Math.min(availGarrison, toDismiss - fromField);

  const nextField = cloneArmy(city.fieldArmy);
  const nextGarrison = cloneArmy(city.garrison);
  nextField.mercenary = availField - fromField;
  nextGarrison.mercenary = availGarrison - fromGarrison;

  return {
    ...state,
    cities: {
      ...state.cities,
      [cityId]: {
        ...city,
        fieldArmy: nextField,
        garrison: nextGarrison,
      },
    },
    chronicle:
      city.ownerId === state.playerNationId
        ? addChronicle(
            state.chronicle,
            state.turn,
            state.startYear,
            'economy',
            `${city.name} şehrindeki ${toDismiss} paralı asker terhis edildi (bakım gideri azaltıldı).`
          )
        : state.chronicle,
  };
}

// ============================================================================
// Multi-Turn Overseas Naval Expeditions (Tur Bazlı Deniz Aşırı Seferler)
// ============================================================================

export function getMaxActiveExpeditions(state: GameState, nationId: string): number {
  const nation = state.nations[nationId];
  const mods = nation ? getTechModifiers(nation.unlockedTechs) : getTechModifiers([]);
  return 2 + mods.extraExpeditionSlots;
}

export function getOverseasExpeditionInfo(
  state: GameState,
  fromCityId: string,
  targetCityId: string
): {
  allowed: boolean;
  distanceKm: number;
  totalTurns: number;
  supplyCost: number;
  isReinforcement: boolean;
  needsWarDeclaration: boolean;
  reason?: string;
} {
  const fromCity = state.cities[fromCityId];
  const targetCity = state.cities[targetCityId];
  if (!fromCity || !targetCity || fromCityId === targetCityId) {
    return {
      allowed: false,
      distanceKm: 0,
      totalTurns: 0,
      supplyCost: 0,
      isReinforcement: false,
      needsWarDeclaration: false,
      reason: 'Geçersiz çıkış veya hedef şehir',
    };
  }

  const nation = state.nations[fromCity.ownerId];
  const mods = nation ? getTechModifiers(nation.unlockedTechs) : getTechModifiers([]);
  const distanceKm = Math.round(haversineKm(fromCity.lon, fromCity.lat, targetCity.lon, targetCity.lat));
  const baseTurns =
    distanceKm < 1200 ? 2 : distanceKm < 3500 ? 3 : distanceKm < 7000 ? 4 : distanceKm < 11500 ? 5 : 6;
  const totalTurns = Math.max(1, baseTurns - mods.expeditionTurnReduction);
  const rawCost = 25 + 12 * totalTurns;
  const supplyCost = Math.max(
    15,
    Math.round(rawCost * (1 - mods.expeditionCostDiscountPct / 100))
  );
  const isReinforcement = fromCity.ownerId === targetCity.ownerId;

  if (!fromCity.isCoastal || (fromCity.buildings.port ?? 0) < 1) {
    return {
      allowed: false,
      distanceKm,
      totalTurns,
      supplyCost,
      isReinforcement,
      needsWarDeclaration: false,
      reason: 'Deniz aşırı sefer için kıyı şehri ve en az Liman Sv. 1 gerekli',
    };
  }
  if (!targetCity.isCoastal) {
    return {
      allowed: false,
      distanceKm,
      totalTurns,
      supplyCost,
      isReinforcement,
      needsWarDeclaration: false,
      reason: 'Hedef şehir deniz kıyısında olmalıdır',
    };
  }
  if (getCityTotalUnits(fromCity) <= 0) {
    return {
      allowed: false,
      distanceKm,
      totalTurns,
      supplyCost,
      isReinforcement,
      needsWarDeclaration: false,
      reason: 'Çıkış şehrinde sevk edilecek birlik yok',
    };
  }

  const activeForNation = (state.expeditions ?? []).filter(
    (e) => e.ownerNationId === fromCity.ownerId
  ).length;
  const maxSlots = getMaxActiveExpeditions(state, fromCity.ownerId);
  if (activeForNation >= maxSlots) {
    return {
      allowed: false,
      distanceKm,
      totalTurns,
      supplyCost,
      isReinforcement,
      needsWarDeclaration: false,
      reason: `Aktif deniz seferi limiti dolu (${activeForNation}/${maxSlots})`,
    };
  }

  if (fromCity.ownerId === state.playerNationId) {
    const maxActions = getMaxActionsPerTurn(state);
    const used = state.actionsUsedThisTurn ?? 0;
    if (used >= maxActions) {
      return {
        allowed: false,
        distanceKm,
        totalTurns,
        supplyCost,
        isReinforcement,
        needsWarDeclaration: false,
        reason: `Bu turdaki hareket sınırı doldu (${used}/${maxActions})`,
      };
    }
  }

  if (!nation || nation.gold < supplyCost) {
    return {
      allowed: false,
      distanceKm,
      totalTurns,
      supplyCost,
      isReinforcement,
      needsWarDeclaration: false,
      reason: `Yetersiz ikmal altını (${supplyCost} altın gerekli)`,
    };
  }

  if (!isReinforcement && targetCity.ownerId !== 'neutral') {
    const rel = getRelation(state, fromCity.ownerId, targetCity.ownerId);
    if (rel.status === 'allied') {
      return {
        allowed: false,
        distanceKm,
        totalTurns,
        supplyCost,
        isReinforcement: false,
        needsWarDeclaration: false,
        reason: 'Müttefik ülkeye amfibi sefer başlatılamaz',
      };
    }
    if (rel.status === 'truce' && state.turn < rel.truceUntilTurn) {
      return {
        allowed: false,
        distanceKm,
        totalTurns,
        supplyCost,
        isReinforcement: false,
        needsWarDeclaration: false,
        reason: `Ateşkes Tur ${rel.truceUntilTurn} bitimine kadar geçerli`,
      };
    }
    return {
      allowed: true,
      distanceKm,
      totalTurns,
      supplyCost,
      isReinforcement: false,
      needsWarDeclaration: rel.status !== 'war',
    };
  }

  return {
    allowed: true,
    distanceKm,
    totalTurns,
    supplyCost,
    isReinforcement,
    needsWarDeclaration: false,
  };
}

export function launchOverseasExpedition(
  state: GameState,
  fromCityId: string,
  targetCityId: string,
  sent: ArmyComposition,
  autoDeclareWar = true
): { state: GameState; expedition: OverseasExpedition | null } {
  const info = getOverseasExpeditionInfo(state, fromCityId, targetCityId);
  if (!info.allowed) return { state, expedition: null };

  const fromCity = state.cities[fromCityId];
  const targetCity = state.cities[targetCityId];
  const { actualSent, remainingGarrison, remainingField } = drawTroopsFromCity(fromCity, sent);
  if (totalUnits(actualSent) <= 0) return { state, expedition: null };

  let working = state;
  if (info.needsWarDeclaration) {
    if (!autoDeclareWar) return { state, expedition: null };
    working = declareWar(working, fromCity.ownerId, targetCity.ownerId);
  }

  const nation = working.nations[fromCity.ownerId];
  const isPlayer = fromCity.ownerId === working.playerNationId;
  const expedition: OverseasExpedition = {
    id: `exp-${working.turn}-${fromCityId}-${targetCityId}-${Math.random().toString(36).slice(2, 6)}`,
    ownerNationId: fromCity.ownerId,
    fromCityId,
    targetCityId,
    units: actualSent,
    totalTurns: info.totalTurns,
    turnsRemaining: info.totalTurns,
    launchedTurn: working.turn,
    distanceKm: info.distanceKm,
    isReinforcement: info.isReinforcement,
  };

  const nextState: GameState = {
    ...working,
    actionsUsedThisTurn: isPlayer
      ? (working.actionsUsedThisTurn ?? 0) + 1
      : (working.actionsUsedThisTurn ?? 0),
    nations: {
      ...working.nations,
      [nation.id]: {
        ...nation,
        gold: nation.gold - info.supplyCost,
      },
    },
    cities: {
      ...working.cities,
      [fromCityId]: {
        ...fromCity,
        garrison: remainingGarrison,
        fieldArmy: remainingField,
      },
    },
    expeditions: [...(working.expeditions ?? []), expedition],
    chronicle: isPlayer
      ? addChronicle(
          working.chronicle,
          working.turn,
          working.startYear,
          'combat',
          `DENİZ AŞIRI SEFER: ${fromCity.name} → ${targetCity.name} (${info.distanceKm.toLocaleString('tr-TR')} km · ${info.totalTurns} tur · ${totalUnits(actualSent)} birlik) yola çıktı!`
        )
      : working.chronicle,
    stats: isPlayer
      ? {
          ...working.stats,
          expeditionsLaunched: (working.stats.expeditionsLaunched ?? 0) + 1,
        }
      : working.stats,
  };

  return { state: nextState, expedition };
}

export function recallOverseasExpedition(state: GameState, expeditionId: string): GameState {
  const exp = (state.expeditions ?? []).find((e) => e.id === expeditionId);
  if (!exp) return state;

  const nation = state.nations[exp.ownerNationId];
  const homeCity =
    state.cities[exp.fromCityId]?.ownerId === exp.ownerNationId
      ? state.cities[exp.fromCityId]
      : nation && state.cities[nation.capitalCityId]?.ownerId === exp.ownerNationId
        ? state.cities[nation.capitalCityId]
        : getNationCities(state, exp.ownerNationId)[0];

  const nextExpeditions = (state.expeditions ?? []).filter((e) => e.id !== expeditionId);
  if (!homeCity) {
    return { ...state, expeditions: nextExpeditions };
  }

  return {
    ...state,
    expeditions: nextExpeditions,
    cities: {
      ...state.cities,
      [homeCity.id]: {
        ...homeCity,
        fieldArmy: addArmies(homeCity.fieldArmy, exp.units),
      },
    },
    chronicle:
      exp.ownerNationId === state.playerNationId
        ? addChronicle(
            state.chronicle,
            state.turn,
            state.startYear,
            'combat',
            `Deniz filosu geri çağrıldı: ${totalUnits(exp.units)} birlik ${homeCity.name} limanına döndü.`
          )
        : state.chronicle,
  };
}

function resolveExpeditionLanding(
  state: GameState,
  exp: OverseasExpedition
): GameState {
  const targetCity = state.cities[exp.targetCityId];
  const attackerNation = state.nations[exp.ownerNationId];
  if (!targetCity || !attackerNation || attackerNation.eliminated) return state;

  // Friendly reinforcement arrival
  if (targetCity.ownerId === exp.ownerNationId) {
    return {
      ...state,
      cities: {
        ...state.cities,
        [targetCity.id]: {
          ...targetCity,
          fieldArmy: addArmies(targetCity.fieldArmy, exp.units),
        },
      },
      chronicle:
        exp.ownerNationId === state.playerNationId
          ? addChronicle(
              state.chronicle,
              state.turn,
              state.startYear,
              'combat',
              `Deniz takviye filosu ${targetCity.name} limanına ulaştı (+${totalUnits(exp.units)} birlik).`
            )
          : state.chronicle,
    };
  }

  // Diplomatic check before hostile landing (if truce/allied formed mid-voyage, bounce home)
  if (targetCity.ownerId !== 'neutral') {
    const rel = getRelation(state, exp.ownerNationId, targetCity.ownerId);
    if (rel.status === 'allied' || (rel.status === 'truce' && state.turn < rel.truceUntilTurn)) {
      const homeCity =
        state.cities[exp.fromCityId]?.ownerId === exp.ownerNationId
          ? state.cities[exp.fromCityId]
          : getNationCities(state, exp.ownerNationId)[0];
      if (!homeCity) return state;
      return {
        ...state,
        cities: {
          ...state.cities,
          [homeCity.id]: {
            ...homeCity,
            fieldArmy: addArmies(homeCity.fieldArmy, exp.units),
          },
        },
      };
    }
  }

  let workingState = state;
  if (
    targetCity.ownerId !== 'neutral' &&
    getRelation(workingState, exp.ownerNationId, targetCity.ownerId).status !== 'war'
  ) {
    workingState = declareWar(workingState, exp.ownerNationId, targetCity.ownerId);
  }

  const fromCity = workingState.cities[exp.fromCityId] ?? workingState.cities[attackerNation.capitalCityId];
  const odds = previewCombatOdds(
    workingState,
    fromCity?.id ?? targetCity.id,
    targetCity.id,
    exp.units,
    true
  );
  const effectiveAttack = odds.attackPower;
  const effectiveDefense = odds.defensePower;
  const conquered = effectiveAttack >= effectiveDefense;

  const defenderInitial = getCityCombinedArmy(targetCity);
  let attackerLossFrac: number;
  let defenderLossFrac: number;
  if (conquered) {
    const powerRatio = effectiveDefense / Math.max(1, effectiveAttack);
    attackerLossFrac = Math.min(0.75, Math.max(0.14, powerRatio * 0.62));
    defenderLossFrac = 1.0;
  } else {
    const powerRatio = effectiveAttack / Math.max(1, effectiveDefense);
    attackerLossFrac = Math.min(0.9, Math.max(0.4, 0.75 - powerRatio * 0.2));
    defenderLossFrac = Math.min(0.75, Math.max(0.15, powerRatio * 0.56));
  }

  const atkOutcome = applyCasualties(exp.units, attackerLossFrac);
  const defGarrisonOutcome = applyCasualties(targetCity.garrison, defenderLossFrac);
  const defFieldOutcome = applyCasualties(targetCity.fieldArmy ?? emptyArmy(), defenderLossFrac);
  const defOutcome = {
    losses: addArmies(defGarrisonOutcome.losses, defFieldOutcome.losses),
    surviving: addArmies(defGarrisonOutcome.surviving, defFieldOutcome.surviving),
  };

  if (conquered && totalUnits(atkOutcome.surviving) === 0) {
    for (const u of UNIT_ORDER) {
      if ((exp.units[u] ?? 0) > 0) {
        atkOutcome.surviving[u] = 1;
        atkOutcome.losses[u] = Math.max(0, (exp.units[u] ?? 0) - 1);
        break;
      }
    }
  }

  const defenderNation =
    targetCity.ownerId === 'neutral' ? null : workingState.nations[targetCity.ownerId];
  const occupiedSplit = conquered ? splitConquestOccupation(atkOutcome.surviving) : null;

  const updatedCities: Record<string, City> = {
    ...workingState.cities,
    [targetCity.id]: conquered
      ? {
          ...targetCity,
          ownerId: exp.ownerNationId,
          isCapital: false,
          garrison: occupiedSplit!.garrison,
          fieldArmy: occupiedSplit!.fieldArmy,
          buildings: {
            ...targetCity.buildings,
            walls: Math.max(0, targetCity.buildings.walls - 1),
          },
          manpower: Math.max(2, Math.floor(targetCity.manpower * 0.5)),
          conversionProgress: 0,
          happiness: Math.max(25, (targetCity.happiness ?? 70) - 18),
        }
      : {
          ...targetCity,
          garrison: defGarrisonOutcome.surviving,
          fieldArmy: defFieldOutcome.surviving,
        },
  };

  // Surviving defeated expedition returns to home port if owned
  if (!conquered && totalUnits(atkOutcome.surviving) > 0) {
    const returnCity =
      updatedCities[exp.fromCityId]?.ownerId === exp.ownerNationId
        ? updatedCities[exp.fromCityId]
        : null;
    if (returnCity) {
      updatedCities[returnCity.id] = {
        ...returnCity,
        fieldArmy: addArmies(returnCity.fieldArmy, atkOutcome.surviving),
      };
    }
  }

  if (conquered) {
    refreshBorderFlags(updatedCities, [targetCity.id]);
  }

  const updatedNations = { ...workingState.nations };
  let nationEliminatedName: string | undefined;
  if (conquered && defenderNation) {
    const rem = Object.values(updatedCities).filter((c) => c.ownerId === defenderNation.id);
    if (rem.length === 0) {
      updatedNations[defenderNation.id] = { ...defenderNation, eliminated: true };
      nationEliminatedName = defenderNation.name;
    } else if (targetCity.isCapital) {
      const newCap = rem[0];
      updatedCities[newCap.id] = { ...newCap, isCapital: true };
      updatedNations[defenderNation.id] = { ...defenderNation, capitalCityId: newCap.id };
    }
  }
  if (conquered) {
    updatedNations[attackerNation.id] = {
      ...updatedNations[attackerNation.id],
      gold: updatedNations[attackerNation.id].gold + 95,
    };
  }

  const isEnemyOffensive = targetCity.ownerId === workingState.playerNationId;
  const report: BattleReport = {
    id: `btl-exp-${workingState.turn}-${targetCity.id}-${Math.random().toString(36).slice(2, 6)}`,
    turn: workingState.turn,
    fromCityId: exp.fromCityId,
    fromCityName: fromCity?.name ?? 'Deniz Filosu',
    targetCityId: targetCity.id,
    targetCityName: targetCity.name,
    attackerNationId: exp.ownerNationId,
    attackerNationName: attackerNation.name,
    defenderNationId: targetCity.ownerId,
    defenderNationName: defenderNation?.name ?? 'Bağımsız Garnizon',
    isNaval: true,
    isBorderAssault: false,
    isEnemyOffensive,
    phaseLog: [
      `1. Safha (Deniz Aşırı Çıkarma): ${attackerNation.name} filosu ${exp.totalTurns} turluk (${exp.distanceKm.toLocaleString('tr-TR')} km) seferin ardından ${targetCity.name} kıyılarına ${totalUnits(exp.units)} birlik indirdi.`,
      `2. Safha (Kıyı Muharebesi): Taarruz ${effectiveAttack} vs Savunma ${effectiveDefense} (Sur +%${odds.wallBonusPct}, Gedik %${odds.artilleryBreachPct}).`,
      conquered
        ? `3. Safha (Amfibi Fetih): ${targetCity.name} ele geçirildi! (+95 altın sefer ganimeti)`
        : `3. Safha (Çıkarma Püskürtüldü): ${targetCity.name} kıyı savunması çıkarmayı durdurdu.`,
    ],
    attackerSent: exp.units,
    defenderInitial,
    attackerLosses: atkOutcome.losses,
    defenderLosses: defOutcome.losses,
    attackerSurviving: atkOutcome.surviving,
    defenderSurviving: defOutcome.surviving,
    attackPower: effectiveAttack,
    defensePower: effectiveDefense,
    wallLevel: targetCity.buildings.walls,
    wallBonusPct: odds.wallBonusPct,
    artilleryBreachPct: odds.artilleryBreachPct,
    conquered,
    nationEliminatedName,
  };

  const isPlayerInvolved =
    exp.ownerNationId === workingState.playerNationId ||
    targetCity.ownerId === workingState.playerNationId;

  const nextStats = { ...workingState.stats };
  if (exp.ownerNationId === workingState.playerNationId) {
    if (conquered) {
      nextStats.citiesConquered += 1;
      nextStats.battlesWon += 1;
    } else {
      nextStats.battlesLost += 1;
    }
  } else if (targetCity.ownerId === workingState.playerNationId) {
    if (conquered) nextStats.battlesLost += 1;
    else nextStats.battlesWon += 1;
  }

  return evaluateVictoryDefeat({
    ...workingState,
    nations: updatedNations,
    cities: updatedCities,
    lastBattleReport: isPlayerInvolved ? report : workingState.lastBattleReport,
    enemyTurnAttacks: isEnemyOffensive
      ? [...(workingState.enemyTurnAttacks ?? []), report]
      : workingState.enemyTurnAttacks ?? [],
    chronicle: isPlayerInvolved
      ? addChronicle(
          workingState.chronicle,
          workingState.turn,
          workingState.startYear,
          'combat',
          conquered
            ? `DENİZ AŞIRI FETİH: ${attackerNation.name} filosu ${targetCity.name} kıyı şehrini ele geçirdi!`
            : `DENİZ AŞIRI ÇIKARMA: ${targetCity.name} savunması ${attackerNation.name} filosunu püskürttü.`
        )
      : workingState.chronicle,
    stats: nextStats,
  });
}

export function declareWar(state: GameState, actorId: string, targetId: string): GameState {
  if (actorId === targetId || targetId === 'neutral') return state;
  const key = getRelationKey(actorId, targetId);
  const current = getRelation(state, actorId, targetId);
  if (current.status === 'war') return state;
  if (current.status === 'truce' && state.turn < current.truceUntilTurn) return state;

  const actor = state.nations[actorId];
  const target = state.nations[targetId];
  if (!actor || !target || actor.eliminated || target.eliminated) return state;

  const nextRel: DiplomaticRelation = {
    status: 'war',
    score: Math.max(-100, Math.min(-45, current.score - 45)),
    truceUntilTurn: 0,
    tradePact: false,
    lastGiftTurn: current.lastGiftTurn,
  };

  const involvePlayer =
    actorId === state.playerNationId || targetId === state.playerNationId;

  return {
    ...state,
    relations: {
      ...state.relations,
      [key]: nextRel,
    },
    chronicle: involvePlayer
      ? addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          'diplomacy',
          `${actor.name}, ${target.name} ülkesine savaş ilan etti!`
        )
      : state.chronicle,
  };
}

// ============================================================================
// City Purchase with Gold (Şehir Satın Alma)
// ============================================================================

export function getCityPurchaseOffer(
  state: GameState,
  buyerId: string,
  cityId: string
): {
  allowed: boolean;
  price: number;
  acceptanceChance: number;
  reason?: string;
} {
  const buyer = state.nations[buyerId];
  const city = state.cities[cityId];
  if (!buyer || !city) {
    return { allowed: false, price: 0, acceptanceChance: 0, reason: 'Geçersiz şehir' };
  }
  if (city.ownerId === buyerId) {
    return { allowed: false, price: 0, acceptanceChance: 0, reason: 'Bu şehir zaten sana ait' };
  }
  if (city.isCapital) {
    return {
      allowed: false,
      price: 0,
      acceptanceChance: 0,
      reason: 'Bir ülkenin başkenti altınla satın alınamaz',
    };
  }
  const seller = state.nations[city.ownerId];
  if (!seller || seller.eliminated) {
    return { allowed: false, price: 0, acceptanceChance: 0, reason: 'Bağımsız şehir satın alınamaz' };
  }
  const sellerCities = getNationCities(state, seller.id);
  if (sellerCities.length <= 1) {
    return {
      allowed: false,
      price: 0,
      acceptanceChance: 0,
      reason: 'Ülkenin son şehri satın alınamaz',
    };
  }

  const rel = getRelation(state, buyerId, seller.id);
  if (rel.status === 'war') {
    return {
      allowed: false,
      price: 0,
      acceptanceChance: 0,
      reason: 'Savaş hâlindeki ülkeden şehir satın alınamaz',
    };
  }

  const totalBuildingLv = Object.values(city.buildings).reduce((sum, lv) => sum + (lv ?? 0), 0);
  const basePrice =
    420 +
    Math.round(city.population * 12) +
    totalBuildingLv * 75 +
    (city.isCoastal ? 110 : 0) +
    (city.isMajor ? 180 : 0);

  const buyerTech = getTechModifiers(buyer.unlockedTechs);
  const relationFactor = rel.status === 'allied' ? 0.85 : rel.score >= 30 ? 0.92 : rel.score < 0 ? 1.25 : 1.0;
  const techDiscount = Math.max(0.65, 1 - buyerTech.cityPurchaseDiscountPct / 100);
  const price = Math.max(300, Math.round((basePrice * relationFactor * techDiscount) / 10) * 10);

  let acceptanceChance = 32 + Math.round(rel.score * 0.72);
  if (rel.status === 'allied') acceptanceChance += 18;
  if (rel.tradePact) acceptanceChance += 8;
  if (buyer.religion === seller.religion) acceptanceChance += 5;
  if (seller.gold < 200) acceptanceChance += 12; // cash-strapped seller more eager
  if (city.isMajor) acceptanceChance -= 12;
  acceptanceChance = Math.max(5, Math.min(96, acceptanceChance));

  if (buyer.gold < price) {
    return {
      allowed: false,
      price,
      acceptanceChance,
      reason: `Yetersiz altın (${price} altın gerekli)`,
    };
  }
  if (rel.score < -10) {
    return {
      allowed: false,
      price,
      acceptanceChance,
      reason: 'Satış görüşmesi için ilişki en az -10 olmalı',
    };
  }

  return { allowed: true, price, acceptanceChance };
}

export function proposeBuyCity(
  state: GameState,
  buyerId: string,
  cityId: string,
  forceAccept = false
): { state: GameState; accepted: boolean; price: number; chance: number } {
  const offer = getCityPurchaseOffer(state, buyerId, cityId);
  if (!offer.allowed) {
    return { state, accepted: false, price: offer.price, chance: offer.acceptanceChance };
  }

  const buyer = state.nations[buyerId];
  const city = state.cities[cityId];
  const seller = state.nations[city.ownerId];
  const accepted = forceAccept || offer.acceptanceChance >= 55;

  if (!accepted) {
    return {
      accepted: false,
      price: offer.price,
      chance: offer.acceptanceChance,
      state: {
        ...state,
        chronicle: addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          'diplomacy',
          `${seller.name}, ${city.name} için sunulan ${offer.price} altınlık satın alma teklifini reddetti (Kabul şansı %${offer.acceptanceChance}).`
        ),
      },
    };
  }

  const updatedCities: Record<string, City> = {
    ...state.cities,
    [cityId]: {
      ...city,
      ownerId: buyerId,
      isCapital: false,
      garrison: {
        infantry: 2,
        cavalry: 0,
        artillery: 0,
        elite: 0,
        aircraft: 0,
        marines: 0,
        stealth_bomber: 0,
        mercenary: 0,
      },
      fieldArmy: emptyArmy(),
      conversionProgress: 0,
      happiness: Math.max(45, (city.happiness ?? 70) - 8),
    },
  };
  refreshBorderFlags(updatedCities, [cityId]);

  const key = getRelationKey(buyerId, seller.id);
  const currentRel = getRelation(state, buyerId, seller.id);

  let nextState: GameState = {
    ...state,
    nations: {
      ...state.nations,
      [buyerId]: { ...buyer, gold: buyer.gold - offer.price },
      [seller.id]: { ...seller, gold: seller.gold + offer.price },
    },
    cities: updatedCities,
    relations: {
      ...state.relations,
      [key]: { ...currentRel, score: Math.min(100, currentRel.score + 4) },
    },
    chronicle: addChronicle(
      state.chronicle,
      state.turn,
      state.startYear,
      'diplomacy',
      `${buyer.name}, ${seller.name} ülkesinden ${city.name} şehrini ${offer.price} altın karşılığında barışçıl yolla satın aldı!`
    ),
    stats:
      buyerId === state.playerNationId
        ? { ...state.stats, citiesPurchased: (state.stats.citiesPurchased ?? 0) + 1 }
        : state.stats,
  };

  nextState = evaluateVictoryDefeat(nextState);
  return { state: nextState, accepted: true, price: offer.price, chance: offer.acceptanceChance };
}

export function sendDiplomaticGift(state: GameState, fromId: string, toId: string): GameState {
  const fromNation = state.nations[fromId];
  const toNation = state.nations[toId];
  if (!fromNation || !toNation || fromNation.gold < GIFT_COST || toNation.eliminated) {
    return state;
  }

  const key = getRelationKey(fromId, toId);
  const current = getRelation(state, fromId, toId);
  if (state.turn - current.lastGiftTurn < GIFT_COOLDOWN_TURNS) {
    return state;
  }

  const techMods = getTechModifiers(fromNation.unlockedTechs);
  const faithModifier = fromNation.religion === toNation.religion ? 2 : -2;
  const boost = Math.max(
    3,
    GIFT_RELATION_BOOST +
      (fromNation.buff.giftBonusFlat ?? 0) +
      techMods.giftRelationFlat +
      faithModifier
  );

  const nextScore = Math.min(100, current.score + boost);
  const nextRel: DiplomaticRelation = {
    ...current,
    score: nextScore,
    lastGiftTurn: state.turn,
  };

  return {
    ...state,
    nations: {
      ...state.nations,
      [fromId]: { ...fromNation, gold: fromNation.gold - GIFT_COST },
      [toId]: { ...toNation, gold: toNation.gold + GIFT_COST },
    },
    relations: {
      ...state.relations,
      [key]: nextRel,
    },
    chronicle:
      fromId === state.playerNationId || toId === state.playerNationId
        ? addChronicle(
            state.chronicle,
            state.turn,
            state.startYear,
            'diplomacy',
            `${fromNation.name}, ${toNation.name} ülkesine ${GIFT_COST} altın hediye gönderdi (İlişki +${boost}).`
          )
        : state.chronicle,
    stats:
      fromId === state.playerNationId
        ? { ...state.stats, giftsSent: state.stats.giftsSent + 1 }
        : state.stats,
  };
}

export function getPeaceAcceptanceChance(
  state: GameState,
  proposerId: string,
  targetId: string,
  tributeGold = 0
): number {
  const rel = getRelation(state, proposerId, targetId);
  if (rel.status !== 'war') return 0;

  const proposer = state.nations[proposerId];
  const techMods = proposer
    ? getTechModifiers(proposer.unlockedTechs)
    : getTechModifiers([]);

  const proposerArmy = Math.max(1, getNationTotalArmy(state, proposerId));
  const targetArmy = Math.max(1, getNationTotalArmy(state, targetId));
  const strengthRatio = proposerArmy / targetArmy;

  let chance = 35 + techMods.peaceChanceFlat;
  if (strengthRatio >= 1.3) chance += 35;
  else if (strengthRatio >= 0.95) chance += 18;
  else if (strengthRatio < 0.65) chance -= 15;

  chance += Math.round((rel.score + 60) * 0.25);
  chance += Math.round(tributeGold / 5);

  return Math.max(10, Math.min(98, chance));
}

export function proposePeaceTreaty(
  state: GameState,
  proposerId: string,
  targetId: string,
  tributeGold = 0,
  forceAccept = false
): { state: GameState; accepted: boolean } {
  const rel = getRelation(state, proposerId, targetId);
  const proposer = state.nations[proposerId];
  const target = state.nations[targetId];
  if (!proposer || !target || rel.status !== 'war' || proposer.gold < tributeGold) {
    return { state, accepted: false };
  }

  const chance = getPeaceAcceptanceChance(state, proposerId, targetId, tributeGold);
  const accepted = forceAccept || chance >= 50;

  if (!accepted) {
    return {
      state: {
        ...state,
        chronicle: addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          'diplomacy',
          `${target.name}, ${proposer.name} barış teklifini reddetti (kabul şansı %${chance}).`
        ),
      },
      accepted: false,
    };
  }

  const key = getRelationKey(proposerId, targetId);
  const nextRel: DiplomaticRelation = {
    ...rel,
    status: 'truce',
    truceUntilTurn: state.turn + TRUCE_DURATION_TURNS,
    score: Math.min(20, rel.score + 25),
  };

  return {
    accepted: true,
    state: {
      ...state,
      nations: {
        ...state.nations,
        [proposerId]: { ...proposer, gold: proposer.gold - tributeGold },
        [targetId]: { ...target, gold: target.gold + tributeGold },
      },
      relations: {
        ...state.relations,
        [key]: nextRel,
      },
      chronicle: addChronicle(
        state.chronicle,
        state.turn,
        state.startYear,
        'diplomacy',
        `${proposer.name} ve ${target.name} arasında ${TRUCE_DURATION_TURNS} turluk Barış Antlaşması imzalandı.`
      ),
      stats:
        proposerId === state.playerNationId || targetId === state.playerNationId
          ? { ...state.stats, treatiesSigned: state.stats.treatiesSigned + 1 }
          : state.stats,
    },
  };
}

export function proposeTradePact(
  state: GameState,
  proposerId: string,
  targetId: string
): { state: GameState; accepted: boolean } {
  const rel = getRelation(state, proposerId, targetId);
  const proposer = state.nations[proposerId];
  const target = state.nations[targetId];
  if (!proposer || !target || rel.status === 'war' || rel.tradePact) {
    return { state, accepted: false };
  }

  if (rel.score < TRADE_PACT_MIN_SCORE) {
    return {
      accepted: false,
      state: {
        ...state,
        chronicle: addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          'diplomacy',
          `${target.name} ticaret anlaşması için en az +${TRADE_PACT_MIN_SCORE} ilişki bekliyor.`
        ),
      },
    };
  }

  const key = getRelationKey(proposerId, targetId);
  return {
    accepted: true,
    state: {
      ...state,
      relations: {
        ...state.relations,
        [key]: {
          ...rel,
          tradePact: true,
          score: Math.min(100, rel.score + 8),
        },
      },
      chronicle: addChronicle(
        state.chronicle,
        state.turn,
        state.startYear,
        'diplomacy',
        `${proposer.name} ile ${target.name} arasında Ticaret Anlaşması yürürlüğe girdi (+26 altın/tur).`
      ),
      stats:
        proposerId === state.playerNationId
          ? { ...state.stats, treatiesSigned: state.stats.treatiesSigned + 1 }
          : state.stats,
    },
  };
}

export function proposeAlliance(
  state: GameState,
  proposerId: string,
  targetId: string
): { state: GameState; accepted: boolean } {
  const rel = getRelation(state, proposerId, targetId);
  const proposer = state.nations[proposerId];
  const target = state.nations[targetId];
  if (!proposer || !target || rel.status === 'war' || rel.status === 'allied') {
    return { state, accepted: false };
  }

  if (rel.score < ALLIANCE_MIN_SCORE) {
    return {
      accepted: false,
      state: {
        ...state,
        chronicle: addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          'diplomacy',
          `${target.name} ittifak için en az +${ALLIANCE_MIN_SCORE} ilişki şartı koşuyor.`
        ),
      },
    };
  }

  const key = getRelationKey(proposerId, targetId);
  return {
    accepted: true,
    state: {
      ...state,
      relations: {
        ...state.relations,
        [key]: {
          ...rel,
          status: 'allied',
          tradePact: true,
          score: Math.min(100, rel.score + 10),
        },
      },
      chronicle: addChronicle(
        state.chronicle,
        state.turn,
        state.startYear,
        'diplomacy',
        `${proposer.name} ve ${target.name} stratejik İttifak kurdu!`
      ),
      stats:
        proposerId === state.playerNationId
          ? { ...state.stats, treatiesSigned: state.stats.treatiesSigned + 1 }
          : state.stats,
    },
  };
}

export function breakAlliance(state: GameState, actorId: string, targetId: string): GameState {
  const rel = getRelation(state, actorId, targetId);
  if (rel.status !== 'allied') return state;
  const key = getRelationKey(actorId, targetId);
  const actor = state.nations[actorId];
  const target = state.nations[targetId];

  return {
    ...state,
    relations: {
      ...state.relations,
      [key]: {
        ...rel,
        status: 'neutral',
        score: Math.max(-100, rel.score - 30),
      },
    },
    chronicle: addChronicle(
      state.chronicle,
      state.turn,
      state.startYear,
      'diplomacy',
      `${actor?.name}, ${target?.name} ile olan ittifakı feshetti.`
    ),
  };
}

// ============================================================================
// Call Allies to War (İlişki Düzeyine Göre Müttefiki Savaşa Çağırma)
// ============================================================================

export function getCallAllyChance(
  state: GameState,
  callerId: string,
  allyId: string,
  enemyId: string
): { allowed: boolean; chance: number; reason?: string } {
  const caller = state.nations[callerId];
  const ally = state.nations[allyId];
  const enemy = state.nations[enemyId];
  if (!caller || !ally || !enemy || ally.eliminated || enemy.eliminated) {
    return { allowed: false, chance: 0, reason: 'Geçersiz taraf' };
  }
  if (allyId === callerId || allyId === enemyId) {
    return { allowed: false, chance: 0, reason: 'Aynı ülke çağrılamaz' };
  }

  const callerEnemyRel = getRelation(state, callerId, enemyId);
  if (callerEnemyRel.status !== 'war') {
    return { allowed: false, chance: 0, reason: 'Hedef ülkeyle aktif savaşta değilsin' };
  }

  const callerAllyRel = getRelation(state, callerId, allyId);
  if (callerAllyRel.status !== 'allied' && callerAllyRel.score < 55) {
    return {
      allowed: false,
      chance: 0,
      reason: 'Savaşa çağırmak için Müttefik veya en az +55 ilişki gerekli',
    };
  }

  const allyEnemyRel = getRelation(state, allyId, enemyId);
  if (allyEnemyRel.status === 'war') {
    return { allowed: false, chance: 0, reason: `${ally.name} zaten bu düşmanla savaşta` };
  }
  if (allyEnemyRel.status === 'allied') {
    return { allowed: false, chance: 0, reason: `${ally.name}, ${enemy.name} ile müttefik` };
  }

  const callerTech = getTechModifiers(caller.unlockedTechs);
  let chance =
    18 +
    Math.round(callerAllyRel.score * 0.72) +
    (callerAllyRel.status === 'allied' ? 16 : 0) +
    (caller.religion === ally.religion ? 8 : 0) +
    callerTech.allyCallBonusFlat;

  // If ally likes the enemy, less willing to attack them
  if (allyEnemyRel.score > 15) chance -= Math.round(allyEnemyRel.score * 0.5);
  if (allyEnemyRel.score < -15) chance += Math.round(Math.abs(allyEnemyRel.score) * 0.35);

  return {
    allowed: true,
    chance: Math.max(8, Math.min(98, chance)),
  };
}

export function callAllyToWar(
  state: GameState,
  callerId: string,
  allyId: string,
  enemyId: string,
  forceAccept = false
): { state: GameState; accepted: boolean; chance: number } {
  const check = getCallAllyChance(state, callerId, allyId, enemyId);
  if (!check.allowed) {
    return { state, accepted: false, chance: check.chance };
  }

  const caller = state.nations[callerId];
  const ally = state.nations[allyId];
  const enemy = state.nations[enemyId];
  const accepted = forceAccept || check.chance >= 55;

  if (!accepted) {
    return {
      accepted: false,
      chance: check.chance,
      state: {
        ...state,
        chronicle: addChronicle(
          state.chronicle,
          state.turn,
          state.startYear,
          'diplomacy',
          `${ally.name}, ${enemy.name} cephesine katılma çağrımızı reddetti (Katılım şansı %${check.chance} — ilişkiyi artırın).`
        ),
      },
    };
  }

  let nextState = declareWar(state, allyId, enemyId);
  nextState = {
    ...nextState,
    chronicle: addChronicle(
      nextState.chronicle,
      nextState.turn,
      nextState.startYear,
      'diplomacy',
      `MÜTTEFİK CEPHEYE KATILDI: ${ally.name}, ${caller.name} çağrısıyla ${enemy.name} ülkesine savaş ilan etti!`
    ),
    stats:
      callerId === state.playerNationId
        ? { ...nextState.stats, alliesCalled: (nextState.stats.alliesCalled ?? 0) + 1 }
        : nextState.stats,
  };

  return { state: nextState, accepted: true, chance: check.chance };
}

export function respondToProposal(
  state: GameState,
  proposalId: string,
  accept: boolean
): GameState {
  const proposal = state.pendingProposals.find((p) => p.id === proposalId);
  if (!proposal) return state;

  const nextState: GameState = {
    ...state,
    pendingProposals: state.pendingProposals.filter((p) => p.id !== proposalId),
  };

  if (!accept) {
    const sender = state.nations[proposal.fromNationId];
    return {
      ...nextState,
      chronicle: addChronicle(
        nextState.chronicle,
        nextState.turn,
        nextState.startYear,
        'diplomacy',
        `${sender?.name} elçisinin teklifi reddedildi.`
      ),
    };
  }

  if (proposal.type === 'peace') {
    const res = proposePeaceTreaty(
      nextState,
      proposal.fromNationId,
      nextState.playerNationId,
      proposal.goldOffered,
      true
    );
    return res.state;
  }
  if (proposal.type === 'trade') {
    const key = getRelationKey(proposal.fromNationId, nextState.playerNationId);
    const rel = getRelation(nextState, proposal.fromNationId, nextState.playerNationId);
    return {
      ...nextState,
      relations: {
        ...nextState.relations,
        [key]: { ...rel, tradePact: true, score: Math.min(100, rel.score + 12) },
      },
      chronicle: addChronicle(
        nextState.chronicle,
        nextState.turn,
        nextState.startYear,
        'diplomacy',
        `${nextState.nations[proposal.fromNationId]?.name} ile Ticaret Anlaşması kabul edildi.`
      ),
      stats: { ...nextState.stats, treatiesSigned: nextState.stats.treatiesSigned + 1 },
    };
  }
  if (proposal.type === 'alliance') {
    const key = getRelationKey(proposal.fromNationId, nextState.playerNationId);
    const rel = getRelation(nextState, proposal.fromNationId, nextState.playerNationId);
    return {
      ...nextState,
      relations: {
        ...nextState.relations,
        [key]: {
          ...rel,
          status: 'allied',
          tradePact: true,
          score: Math.min(100, rel.score + 15),
        },
      },
      chronicle: addChronicle(
        nextState.chronicle,
        nextState.turn,
        nextState.startYear,
        'diplomacy',
        `${nextState.nations[proposal.fromNationId]?.name} ile İttifak imzalandı!`
      ),
      stats: { ...nextState.stats, treatiesSigned: nextState.stats.treatiesSigned + 1 },
    };
  }

  return nextState;
}

export function calculateNationStrategicScore(state: GameState, nationId: string): number {
  const nation = state.nations[nationId];
  if (!nation || nation.eliminated) return 0;
  const owned = getNationCities(state, nationId);
  let army = 0;
  let bLevels = 0;
  for (const c of owned) {
    army += getCityTotalUnits(c);
    bLevels +=
      (c.buildings.research_lab ?? 0) +
      (c.buildings.steel_mill ?? 0) +
      (c.buildings.civ_factory ?? 0) +
      (c.buildings.mil_factory ?? 0) +
      (c.buildings.airport ?? 0) +
      (c.buildings.barracks ?? 0) +
      (c.buildings.walls ?? 0) +
      (c.buildings.bazaar ?? 0) +
      (c.buildings.port ?? 0) +
      (c.buildings.exchange ?? 0) +
      (c.buildings.bank ?? 0) +
      (c.buildings.unique ?? 0) +
      (c.buildings.reactor ?? 0);
  }
  return owned.length * 25 + army * 2 + nation.unlockedTechs.length * 30 + bLevels * 4;
}

export function evaluateVictoryDefeat(state: GameState): GameState {
  if (state.victory !== null) return state;
  const playerCities = getNationCities(state, state.playerNationId);
  if (playerCities.length === 0) {
    return {
      ...state,
      victory: false,
      victoryReason: 'eliminated',
      screen: 'gameover',
    };
  }

  const totalCities = Object.keys(state.cities).length;
  const target = state.endlessMode ? totalCities : state.victoryTargetCities;
  if (playerCities.length >= target) {
    return {
      ...state,
      victory: true,
      victoryReason: 'conquest',
      screen: 'gameover',
    };
  }

  // Campaign turn limit reached -> evaluate Strategic Score ranking
  if (state.maxTurns !== null && !state.endlessMode && state.turn > state.maxTurns) {
    const playerScore = calculateNationStrategicScore(state, state.playerNationId);
    let topScore = playerScore;
    for (const n of Object.values(state.nations)) {
      if (n.eliminated || n.id === state.playerNationId) continue;
      const sc = calculateNationStrategicScore(state, n.id);
      if (sc > topScore) topScore = sc;
    }
    const wonOnPoints = playerScore >= topScore;
    return {
      ...state,
      victory: wonOnPoints,
      victoryReason: wonOnPoints ? 'turn_limit_win' : 'turn_limit_loss',
      screen: 'gameover',
    };
  }

  return state;
}

function runAiNationTurn(state: GameState, nationId: string): GameState {
  let working = state;
  const nation = working.nations[nationId];
  if (!nation || nation.eliminated || nation.isPlayer) return working;
  const diff = DIFFICULTY_CONFIG[working.difficulty ?? 'normal'];

  // 1. Adjust tax rate intelligently
  if (nation.stability < 55 && nation.taxRate > 15) {
    working = setNationTaxRate(working, nationId, nation.taxRate - 5);
  } else if (nation.gold < 160 && nation.stability > 70 && nation.taxRate < 25) {
    working = setNationTaxRate(working, nationId, nation.taxRate + 5);
  }

  // 2. Queue turn-based research slots up to nation's max slots
  const maxSlots = getMaxResearchSlots(working.nations[nationId]);
  if ((working.nations[nationId].activeResearch?.length ?? 0) < maxSlots) {
    for (const node of TECH_NODES) {
      const check = canStartResearch(working.nations[nationId], node.id);
      if (check.allowed) {
        working = startResearchTech(working, nationId, node.id);
        break;
      }
    }
  }

  const ownedCities = getNationCities(working, nationId);
  if (ownedCities.length === 0) return working;

  // 3. Construct / upgrade prioritized buildings (including Steel Mills, Airports, Research Labs, Factories, Walls)
  const sortedCities = [...ownedCities].sort((a, b) => b.population - a.population);
  const priorities: BuildingType[] =
    nation.aiPersonality === 'mercantile'
      ? ['civ_factory', 'steel_mill', 'airport', 'research_lab', 'unique', 'bazaar', 'port', 'bank', 'mil_factory', 'barracks', 'walls']
      : nation.aiPersonality === 'defensive'
        ? ['walls', 'steel_mill', 'research_lab', 'civ_factory', 'mil_factory', 'airport', 'reactor', 'barracks', 'unique']
        : ['mil_factory', 'steel_mill', 'barracks', 'airport', 'research_lab', 'walls', 'reactor', 'civ_factory', 'unique', 'port'];

  let builtCount = 0;
  for (const focusCity of sortedCities.slice(0, 3)) {
    if (builtCount >= diff.aiBuildAttempts) break;
    if (working.nations[nationId].gold < 150) break;
    const freshFocus = working.cities[focusCity.id];
    if (!freshFocus) continue;
    for (const bType of priorities) {
      const check = canUpgradeBuilding(working, freshFocus, bType);
      if (check.allowed && working.nations[nationId].gold - check.cost >= diff.aiRecruitBudgetReserve) {
        working = upgradeCityBuilding(working, freshFocus.id, bType);
        builtCount += 1;
        break;
      }
    }
  }

  // 3.5 AI Unit Modernization (spend excess Gold + Steel to raise unit levels)
  if (working.turn % 2 === 0 && (working.nations[nationId].steel ?? 0) >= 40 && working.nations[nationId].gold >= 260) {
    for (const uType of ['infantry', 'cavalry', 'artillery', 'aircraft', 'elite'] as UnitType[]) {
      const uCheck = canUpgradeUnitLevel(working, nationId, uType);
      if (uCheck.allowed && working.nations[nationId].gold - uCheck.goldCost >= diff.aiRecruitBudgetReserve) {
        working = upgradeUnitLevel(working, nationId, uType);
        break;
      }
    }
  }

  // 4. Recruit troops aggressively on border & capital cities
  const recruitTargets = ownedCities
    .filter((c) => c.isBorderCity || c.isCapital)
    .sort((a, b) => (b.isBorderCity ? 1 : 0) - (a.isBorderCity ? 1 : 0))
    .slice(0, 4);
  for (const c of recruitTargets) {
    const freshCity = working.cities[c.id];
    const curNation = working.nations[nationId];
    if (!freshCity || curNation.gold < 75 || freshCity.manpower < 2) continue;

    const unitCandidates: UnitType[] = [
      'stealth_bomber',
      'aircraft',
      'marines',
      'elite',
      'artillery',
      'cavalry',
      'infantry',
    ];
    for (const uType of unitCandidates) {
      const recCheck = canRecruitUnit(working, freshCity, uType, 1);
      if (recCheck.allowed && curNation.gold - recCheck.goldCost >= diff.aiRecruitBudgetReserve) {
        working = recruitUnits(working, freshCity.id, uType, 1, 'field');
        break;
      }
    }
  }

  // 4.5 Reinforce frontline borders from interior cities so AI masses strike forces
  let transfersDone = 0;
  for (const c of ownedCities) {
    if (transfersDone >= 2) break;
    const freshCity = working.cities[c.id];
    if (!freshCity || freshCity.isBorderCity || getCityTotalUnits(freshCity) < 5) continue;
    const adjBorder = freshCity.routes
      .map((r) => working.cities[r.targetId])
      .find((nb) => nb && nb.ownerId === nationId && nb.isBorderCity);
    if (!adjBorder) continue;
    const combined = getCityCombinedArmy(freshCity);
    const sendReinforce: ArmyComposition = {
      infantry: Math.max(0, combined.infantry - 2),
      cavalry: combined.cavalry,
      artillery: combined.artillery,
      elite: combined.elite,
      aircraft: combined.aircraft,
      marines: combined.marines ?? 0,
      stealth_bomber: combined.stealth_bomber ?? 0,
      mercenary: combined.mercenary ?? 0,
    };
    if (totalUnits(sendReinforce) >= 2) {
      const res = executeDispatch(working, freshCity.id, adjBorder.id, sendReinforce, false, 0);
      working = res.state;
      transfersDone += 1;
    }
  }

  // 5. Active Multi-Attack AI Offense (actively attacks enemies AND player border/coastal cities!)
  let attacksLaunched = 0;
  const borderStrikers = ownedCities
    .filter((c) => c.isBorderCity || (c.isCoastal && c.buildings.port >= 1))
    .sort((a, b) => getCityTotalUnits(b) - getCityTotalUnits(a));

  for (const city of borderStrikers) {
    if (attacksLaunched >= diff.aiMaxAttacksPerTurn) break;
    const freshCity = working.cities[city.id];
    if (!freshCity || getCityTotalUnits(freshCity) < 4) continue;

    // Prioritize targets we are already at war with, then hostile/player targets
    const candidateTargets = freshCity.routes
      .map((r) => working.cities[r.targetId])
      .filter((t): t is City => Boolean(t && t.ownerId !== nationId))
      .sort((a, b) => {
        const relA = a.ownerId === 'neutral' ? null : getRelation(working, nationId, a.ownerId);
        const relB = b.ownerId === 'neutral' ? null : getRelation(working, nationId, b.ownerId);
        const warScoreA = relA?.status === 'war' ? 2 : a.ownerId === working.playerNationId ? 1 : 0;
        const warScoreB = relB?.status === 'war' ? 2 : b.ownerId === working.playerNationId ? 1 : 0;
        if (warScoreB !== warScoreA) return warScoreB - warScoreA;
        return getCityTotalUnits(a) - getCityTotalUnits(b);
      });

    for (const target of candidateTargets) {
      const disp = canDispatchToCity(working, freshCity.id, target.id);
      if (!disp.allowed) continue;

      const rel =
        target.ownerId === 'neutral'
          ? null
          : getRelation(working, nationId, target.ownerId);

      const isTargetAtWar = rel?.status === 'war';
      const isPlayerTarget = target.ownerId === working.playerNationId;
      const isHardOrHigher =
        working.difficulty === 'hard' || working.difficulty === 'legendary';

      const wantsNewWar =
        target.ownerId !== 'neutral' &&
        rel &&
        rel.status === 'neutral' &&
        working.turn >= diff.aiAggressionTurn &&
        (rel.score <= -10 ||
          (nation.aiPersonality === 'expansionist' && rel.score <= 5) ||
          (isHardOrHigher && isPlayerTarget && rel.score <= 15));

      if (target.ownerId !== 'neutral' && !isTargetAtWar && !wantsNewWar) continue;

      const keepBehind = isTargetAtWar ? 1 : 2;
      const combined = getCityCombinedArmy(freshCity);
      const sentArmy: ArmyComposition = {
        infantry: Math.max(0, combined.infantry - keepBehind),
        cavalry: combined.cavalry,
        artillery: combined.artillery,
        elite: combined.elite,
        aircraft: combined.aircraft,
        marines: combined.marines ?? 0,
        stealth_bomber: combined.stealth_bomber ?? 0,
        mercenary: combined.mercenary ?? 0,
      };
      if (totalUnits(sentArmy) < 3) continue;

      const odds = previewCombatOdds(working, freshCity.id, target.id, sentArmy);
      const requiredOdds = isTargetAtWar
        ? Math.max(40, diff.aiWinChanceThreshold - 8)
        : diff.aiWinChanceThreshold;

      if (odds.winChancePct >= requiredOdds) {
        const res = executeDispatch(working, freshCity.id, target.id, sentArmy, true, 0);
        working = res.state;
        attacksLaunched += 1;
        break;
      }
    }
  }

  // 6. Diplomatic proposals to the player
  const playerRel = getRelation(working, nationId, working.playerNationId);
  const alreadyHasProposal = working.pendingProposals.some(
    (p) => p.fromNationId === nationId
  );
  if (!alreadyHasProposal && working.pendingProposals.length < 2) {
    if (playerRel.status === 'war' && working.turn >= 3) {
      const myArmy = getNationTotalArmy(working, nationId);
      const playerArmy = getNationTotalArmy(working, working.playerNationId);
      if (myArmy < playerArmy * 0.78) {
        const tribute = Math.min(120, Math.floor(working.nations[nationId].gold * 0.3));
        const proposal: DiplomaticProposal = {
          id: `prop-${working.turn}-${nationId}`,
          fromNationId: nationId,
          type: 'peace',
          goldOffered: tribute,
          turn: working.turn,
          message:
            tribute > 0
              ? `${nation.name}, ${tribute} altın savaş tazminatı karşılığında 5 turluk barış teklif ediyor.`
              : `${nation.name}, kan dökülmesini durdurmak için 5 turluk barış antlaşması öneriyor.`,
        };
        working = {
          ...working,
          pendingProposals: [...working.pendingProposals, proposal],
        };
      }
    } else if (
      playerRel.status === 'neutral' &&
      !playerRel.tradePact &&
      playerRel.score >= TRADE_PACT_MIN_SCORE &&
      working.turn % 3 === 0
    ) {
      const proposal: DiplomaticProposal = {
        id: `prop-${working.turn}-${nationId}`,
        fromNationId: nationId,
        type: 'trade',
        goldOffered: 0,
        turn: working.turn,
        message: `${nation.name}, karşılıklı +26 altın/tur kazandıran Ticaret Anlaşması teklif ediyor.`,
      };
      working = {
        ...working,
        pendingProposals: [...working.pendingProposals, proposal],
      };
    }
  }

  return working;
}

export function endTurn(state: GameState): GameState {
  if (state.screen !== 'playing') return state;

  let working: GameState = {
    ...state,
    actionsUsedThisTurn: 0,
    mercenariesHiredThisTurn: 0,
    lastBattleReport: null,
    enemyTurnAttacks: [],
    lastNuclearReport: null,
  };

  // 1. Determine active AI nations to act this turn (fast & responsive across 140+ countries)
  const playerNeighbors = getNeighborNationIds(working, working.playerNationId);
  const atWarNations = new Set<string>();
  for (const [key, rel] of Object.entries(working.relations)) {
    if (rel.status === 'war') {
      const [a, b] = key.split('::');
      atWarNations.add(a);
      atWarNations.add(b);
    }
  }

  const allActiveAi = Object.values(working.nations).filter(
    (n) => !n.isPlayer && !n.eliminated
  );
  const priorityAiIds: string[] = [];
  const minorAiIds: string[] = [];

  for (const n of allActiveAi) {
    if (n.isMajorPower || playerNeighbors.has(n.id) || atWarNations.has(n.id)) {
      priorityAiIds.push(n.id);
    } else {
      minorAiIds.push(n.id);
    }
  }

  const batchSize = 16;
  const startIdx =
    minorAiIds.length > 0 ? ((working.turn - 1) * batchSize) % minorAiIds.length : 0;
  const minorSlice: string[] = [];
  for (let i = 0; i < Math.min(batchSize, minorAiIds.length); i++) {
    minorSlice.push(minorAiIds[(startIdx + i) % minorAiIds.length]);
  }

  for (const aiId of [...priorityAiIds, ...minorSlice]) {
    if (working.screen !== 'playing') break;
    working = runAiNationTurn(working, aiId);
  }

  if (working.screen !== 'playing') return working;

  // 2. Advance turn counter & settle economy, turn-based research, nuclear enrichment, stability & manpower
  const nextTurn = working.turn + 1;
  const updatedNations: Record<string, Nation> = { ...working.nations };
  const updatedCities: Record<string, City> = { ...working.cities };

  const citiesByOwner: Record<string, City[]> = {};
  for (const city of Object.values(updatedCities)) {
    if (!citiesByOwner[city.ownerId]) citiesByOwner[city.ownerId] = [];
    citiesByOwner[city.ownerId].push(city);
  }

  let playerBudget: BudgetBreakdown | null = null;
  let nextChronicle = working.chronicle;
  let playerTechsCompletedThisTurn = 0;

  for (const nation of Object.values(updatedNations)) {
    if (nation.eliminated) continue;
    const owned = citiesByOwner[nation.id] ?? [];
    const budget = calculateNationBudget(working, nation.id, owned);
    if (nation.id === working.playerNationId) {
      playerBudget = budget;
    }

    const nextGold = Math.max(0, nation.gold + budget.netIncome);
    const nextSteel = (nation.steel ?? 0) + budget.steelPerTurn;
    const nextScience = nation.science + budget.sciencePerTurn;
    const nextStability = Math.max(10, Math.min(100, nation.stability + budget.stabilityDelta));

    // Advance HOI4 Turn-Based Research Slots!
    let nextUnlocked = [...nation.unlockedTechs];
    const remainingResearch: ActiveResearchItem[] = [];
    for (const item of nation.activeResearch ?? []) {
      const nextProgress = item.progress + budget.researchSpeedPerSlot;
      if (nextProgress >= item.totalCost) {
        if (!nextUnlocked.includes(item.techId)) {
          nextUnlocked.push(item.techId);
          if (nation.id === working.playerNationId) {
            playerTechsCompletedThisTurn += 1;
            const node = TECH_BY_ID[item.techId];
            nextChronicle = addChronicle(
              nextChronicle,
              nextTurn,
              working.startYear,
              'tech',
              `Araştırma tamamlandı: ${node.name} — ${node.shortEffect}`
            );
          }
        }
      } else {
        remainingResearch.push({ ...item, progress: nextProgress });
      }
    }

    // Advance Nuclear Reactor Enrichment & Warhead Synthesis
    let nextNukes = nation.nukes ?? 0;
    let nextNuclearProgress = (nation.nuclearProgress ?? 0) + budget.nuclearProgressPerTurn;
    const canProduceWarheads = nextUnlocked.includes('tactical_nukes');
    if (canProduceWarheads && nextNuclearProgress >= 100) {
      const produced = Math.floor(nextNuclearProgress / 100);
      nextNukes += produced;
      nextNuclearProgress = nextNuclearProgress % 100;
      if (nation.id === working.playerNationId) {
        nextChronicle = addChronicle(
          nextChronicle,
          nextTurn,
          working.startYear,
          'nuclear',
          `+${produced} Nükleer Başlık üretildi! Mevcut nükleer stok: ${nextNukes} başlık.`
        );
      }
    } else if (!canProduceWarheads && nextNuclearProgress > 99) {
      nextNuclearProgress = 99;
    }

    updatedNations[nation.id] = {
      ...nation,
      gold: nextGold,
      steel: nextSteel,
      science: nextScience,
      stability: nextStability,
      unlockedTechs: nextUnlocked,
      activeResearch: remainingResearch,
      nukes: nextNukes,
      nuclearProgress: nextNuclearProgress,
    };

    const techMods = getTechModifiers(nation.unlockedTechs);
    const regenMult =
      1 + ((nation.buff.manpowerRegenPct ?? 0) + techMods.manpowerRegenPct) / 100;
    const growthFactor = nextStability >= 70 ? 1.0 : nextStability >= 40 ? 0.7 : 0.4;

    for (const city of owned) {
      const regen = Math.max(
        2,
        Math.round((4 + city.buildings.barracks * 2) * growthFactor * regenMult)
      );

      // Local happiness drifts smoothly toward its target each turn
      const hTarget = getCityHappinessTarget(working, city).target;
      const curH = city.happiness ?? 72;
      const nextHappiness = Math.max(
        10,
        Math.min(100, Math.round(curH + (hTarget - curH) * 0.32))
      );

      // Passive religious conversion drift once a cleric mission has begun
      let nextReligion = city.religion;
      let nextConversion = city.conversionProgress ?? 0;
      if (nextReligion !== nation.religion && nextConversion > 0) {
        const passiveGain = Math.round(12 * (1 + techMods.conversionSpeedPct / 100));
        nextConversion = Math.min(100, nextConversion + passiveGain);
        if (nextConversion >= 100) {
          nextReligion = nation.religion;
          nextConversion = 0;
          if (nation.id === working.playerNationId) {
            nextChronicle = addChronicle(
              nextChronicle,
              nextTurn,
              working.startYear,
              'system',
              `${city.name} şehri din adamlarımızın çalışmasıyla ${RELIGION_META[nation.religion].name} inancına geçti (huzursuzluk sona erdi).`
            );
          }
        }
      }

      // Auto-Garrison Regeneration special tech (fortress_garrison_automation): +1 free infantry every 2 turns in walled cities
      const nextGarrison = cloneArmy(city.garrison);
      if (
        techMods.autoGarrisonRegen &&
        (city.buildings.walls ?? 0) >= 1 &&
        nextTurn % 2 === 0 &&
        totalUnits(nextGarrison) < 10
      ) {
        nextGarrison.infantry += 1;
      }

      updatedCities[city.id] = {
        ...city,
        garrison: nextGarrison,
        manpower: Math.min(city.maxManpower, city.manpower + regen),
        happiness: nextHappiness,
        religion: nextReligion,
        conversionProgress: nextConversion,
        upgradedThisTurn: false,
        attackedThisTurn: false,
      };
    }
  }

  // 3. Expire finished truces & drift relations gently
  const updatedRelations: Record<string, DiplomaticRelation> = {};
  for (const [key, rel] of Object.entries(working.relations)) {
    let nextStatus = rel.status;
    let nextScore = rel.score;
    if (rel.status === 'truce' && nextTurn >= rel.truceUntilTurn) {
      nextStatus = 'neutral';
    }
    if (rel.status === 'allied') {
      nextScore = Math.min(100, nextScore + 1);
    } else if (rel.tradePact && rel.status !== 'war') {
      nextScore = Math.min(100, nextScore + 1);
    }
    updatedRelations[key] = {
      ...rel,
      status: nextStatus,
      score: nextScore,
    };
  }

  const activeProposals = working.pendingProposals.filter((p) => nextTurn - p.turn <= 2);

  const finalPlayerBudget =
    playerBudget ?? calculateNationBudget(working, working.playerNationId);
  if (updatedNations[working.playerNationId].stability < 30) {
    nextChronicle = addChronicle(
      nextChronicle,
      nextTurn,
      working.startYear,
      'economy',
      `Uyarı: Ağır vergiler halk huzursuzluğuna yol açtı! Gelirlerde %30 vergi grevi kesintisi yaşanıyor.`
    );
  } else {
    nextChronicle = addChronicle(
      nextChronicle,
      nextTurn,
      working.startYear,
      'economy',
      `Tur ${nextTurn} (${working.startYear + nextTurn - 1}): Hazine ${finalPlayerBudget.netIncome >= 0 ? '+' : ''}${finalPlayerBudget.netIncome} altın · +${finalPlayerBudget.steelPerTurn} çelik · Ar-Ge ${finalPlayerBudget.researchSpeedPerSlot}/yuva.`
    );
  }

  // Expire finished spy / recon intelligence reports
  const updatedIntel: Record<string, CityIntelEntry> = {};
  for (const [cid, entry] of Object.entries(working.intel ?? {})) {
    if (entry.expiresTurn >= nextTurn) {
      updatedIntel[cid] = entry;
    }
  }

  let nextState: GameState = {
    ...working,
    turn: nextTurn,
    nations: updatedNations,
    cities: updatedCities,
    relations: updatedRelations,
    intel: updatedIntel,
    pendingProposals: activeProposals,
    chronicle: nextChronicle,
    stats: {
      ...working.stats,
      techsResearched: working.stats.techsResearched + playerTechsCompletedThisTurn,
    },
  };

  // 4. Advance all active multi-turn Overseas Naval Expeditions & resolve arrivals!
  const stillAtSea: OverseasExpedition[] = [];
  const arrivedExpeditions: OverseasExpedition[] = [];
  for (const exp of nextState.expeditions ?? []) {
    const nextRemaining = exp.turnsRemaining - 1;
    if (nextRemaining <= 0) {
      arrivedExpeditions.push({ ...exp, turnsRemaining: 0 });
    } else {
      stillAtSea.push({ ...exp, turnsRemaining: nextRemaining });
    }
  }
  nextState = { ...nextState, expeditions: stillAtSea };
  for (const arrived of arrivedExpeditions) {
    if (nextState.screen !== 'playing') break;
    nextState = resolveExpeditionLanding(nextState, arrived);
  }

  return evaluateVictoryDefeat(nextState);
}

export { TECH_BY_ID };
