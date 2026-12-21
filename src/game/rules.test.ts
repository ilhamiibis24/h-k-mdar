import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLIANCE_MIN_SCORE,
  BORDER_RECON_COST,
  DIFFICULTY_CONFIG,
  GIFT_COOLDOWN_TURNS,
  GIFT_COST,
  GIFT_RELATION_BOOST,
  SPY_MISSION_COST,
  TRADE_PACT_MIN_SCORE,
  boostCityHappiness,
  calculateNationBudget,
  callAllyToWar,
  canDispatchToCity,
  canHireMercenaryContract,
  canLaunchNuclearStrike,
  canRecruitUnit,
  canUpgradeBuilding,
  canUpgradeUnitLevel,
  cancelResearchTech,
  createInitialGameState,
  declareWar,
  dismissMercenaries,
  endTurn,
  executeDispatch,
  getBuildingUpgradeCost,
  getCallAllyChance,
  getCityFieldArmyCount,
  getCityGarrisonCount,
  getCityHappinessMultiplier,
  getCityIncomeDetails,
  getCityIntel,
  getCityPurchaseOffer,
  getCityTotalUnits,
  getMaxActionsPerTurn,
  getNationFactoryCounts,
  getNeighborNationIds,
  getOverseasExpeditionInfo,
  getRelation,
  getRemainingActions,
  getUnitRecruitCost,
  hireMercenaryContract,
  launchBorderRecon,
  launchNuclearStrike,
  launchOverseasExpedition,
  previewCombatOdds,
  proposeAlliance,
  proposeBuyCity,
  proposePeaceTreaty,
  proposeTradePact,
  recallOverseasExpedition,
  recruitUnits,
  sendClericToCity,
  sendDiplomaticGift,
  sendSpyToCity,
  setNationTaxRate,
  startResearchTech,
  totalUnits,
  transferCityTroops,
  upgradeCityBuilding,
  upgradeUnitLevel,
} from './rules';
import {
  BAZAAR_INCOME_BY_LV,
  BUILDING_DEFINITIONS,
  CIV_FACTORY_INCOME_BY_LV,
  MAX_MERCENARIES_PER_TURN,
  RESEARCH_LAB_POINTS_BY_LV,
  WALL_DEFENSE_PCT_BY_LV,
} from './worldData';
import { TECH_BRANCH_ORDER, TECH_NODES, canStartResearch, getMaxResearchSlots } from './techTree';
import { getProvinceGeometry } from './provinceGeometry';

test('global HOI4 world map divides ALL major & regional countries into real multi-province borders with 100% connectivity', () => {
  const state = createInitialGameState('792', 'playing');
  const nationIds = Object.keys(state.nations);
  const cityIds = Object.keys(state.cities);

  assert.equal(state.startYear, 2025, 'Campaign should start in modern era 2025');
  assert.ok(nationIds.length >= 100, `Expected 100+ nations, got ${nationIds.length}`);
  assert.ok(cityIds.length >= 1100, `Expected 1100+ world provinces, got ${cityIds.length}`);

  // Türkiye has all 81 official provinces
  const turkeyCities = Object.values(state.cities).filter((c) => c.ownerId === '792');
  assert.equal(turkeyCities.length, 81, 'Türkiye must have all 81 official provinces');
  assert.equal(state.nations['792'].capitalCityId, 'tr_ankara');

  // Major world countries ALSO have rich multi-province borders matching Türkiye's depth
  const provGeo = getProvinceGeometry(state.cities);
  assert.ok(
    provGeo.multiCityIsos.size >= 85,
    `Expected 85+ multi-province countries worldwide, got ${provGeo.multiCityIsos.size}`
  );
  for (const [iso, minProvs] of [
    ['792', 81], // Türkiye
    ['840', 30], // ABD
    ['643', 24], // Rusya
    ['156', 24], // Çin
    ['356', 18], // Hindistan
    ['076', 16], // Brezilya
    ['276', 14], // Almanya
    ['250', 14], // Fransa
    ['380', 12], // İtalya
    ['724', 12], // İspanya
    ['392', 12], // Japonya
    ['818', 10], // Mısır
    ['566', 10], // Nijerya
  ] as const) {
    const count = provGeo.byCountryIso[iso]?.length ?? 0;
    assert.ok(
      count >= minProvs,
      `Country ISO ${iso} should have >= ${minProvs} clipped provinces, got ${count}`
    );
  }

  // Verify every route is bidirectional
  for (const city of Object.values(state.cities)) {
    for (const route of city.routes) {
      const target = state.cities[route.targetId];
      assert.ok(target, `Target city ${route.targetId} must exist`);
      const reverse = target.routes.find((r) => r.targetId === city.id);
      assert.ok(reverse, `Route ${city.id} <-> ${target.id} must be bidirectional`);
      assert.equal(reverse?.type, route.type);
    }
  }

  // BFS connectivity check across entire globe
  const visited = new Set<string>(['tr_ankara']);
  const queue = ['tr_ankara'];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const r of state.cities[cur].routes) {
      if (!visited.has(r.targetId)) {
        visited.add(r.targetId);
        queue.push(r.targetId);
      }
    }
  }
  assert.equal(visited.size, cityIds.length, 'Every province on Earth must be reachable');
});

test('HOI4 Civilian & Military Factories boost industrial income, research speed, cost discounts, and attack power', () => {
  let state = createInitialGameState('792', 'playing');
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': { ...state.nations['792'], gold: 3000 },
    },
  };

  const beforeFactories = getNationFactoryCounts(state, '792');
  const budgetBefore = calculateNationBudget(state, '792');
  const buildCostBefore = getBuildingUpgradeCost(
    'bazaar',
    0,
    state.nations['792'],
    beforeFactories.civFactories
  );

  // Build 2 Civilian Factories
  state = upgradeCityBuilding(state, 'tr_istanbul', 'civ_factory');
  state = upgradeCityBuilding(state, 'tr_ankara', 'civ_factory');

  const afterCiv = getNationFactoryCounts(state, '792');
  assert.equal(afterCiv.civFactories, beforeFactories.civFactories + 2);
  const budgetAfterCiv = calculateNationBudget(state, '792');
  assert.ok(budgetAfterCiv.civFactoryIncome > budgetBefore.civFactoryIncome);
  assert.ok(budgetAfterCiv.researchSpeedPerSlot >= budgetBefore.researchSpeedPerSlot);

  const buildCostAfter = getBuildingUpgradeCost(
    'bazaar',
    0,
    state.nations['792'],
    afterCiv.civFactories
  );
  assert.ok(
    buildCostAfter <= buildCostBefore,
    'Civilian Factories should reduce national construction cost'
  );

  // Build 2 Military Factories and check unit recruitment discount + attack bonus
  const unitCostBefore = getUnitRecruitCost(
    'infantry',
    state.nations['792'],
    afterCiv.milFactories
  );
  const edirneForeign = state.cities.tr_edirne.routes.find(
    (r) => r.type === 'land' && state.cities[r.targetId].ownerId !== '792'
  );
  assert.ok(edirneForeign);
  const oddsBefore = previewCombatOdds(state, 'tr_edirne', edirneForeign.targetId, {
    infantry: 6,
    cavalry: 2,
    artillery: 0,
    elite: 0,
    aircraft: 0,
  });

  state = upgradeCityBuilding(state, 'tr_istanbul', 'mil_factory');
  state = upgradeCityBuilding(state, 'tr_ankara', 'mil_factory');

  const afterMil = getNationFactoryCounts(state, '792');
  assert.equal(afterMil.milFactories, afterCiv.milFactories + 2);
  const unitCostAfter = getUnitRecruitCost(
    'infantry',
    state.nations['792'],
    afterMil.milFactories
  );
  assert.ok(unitCostAfter <= unitCostBefore, 'Military Factories should reduce unit recruit cost');

  const oddsAfter = previewCombatOdds(state, 'tr_edirne', edirneForeign.targetId, {
    infantry: 6,
    cavalry: 2,
    artillery: 0,
    elite: 0,
    aircraft: 0,
  });
  assert.ok(
    oddsAfter.attackPower > oddsBefore.attackPower,
    'Military Factories should increase national attack power'
  );
});

test('HOI4 turn-based research slots enforce slot limits, advance each turn, complete automatically, and support cancellation', () => {
  let state = createInitialGameState('792', 'playing');
  assert.equal(getMaxResearchSlots(state.nations['792']), 2);
  assert.equal(canStartResearch(state.nations['792'], 'main_battle_tanks').allowed, false);
  assert.equal(canStartResearch(state.nations['792'], 'modern_infantry').allowed, true);

  // Start 2 concurrent researches (fills both slots)
  state = startResearchTech(state, '792', 'modern_infantry');
  state = startResearchTech(state, '792', 'bessemer_steel');
  assert.equal(state.nations['792'].activeResearch.length, 2);

  // 3rd research blocked while both slots are busy
  assert.equal(canStartResearch(state.nations['792'], 'air_defense_grid').allowed, false);

  // Cancel 1 slot -> frees slot cleanly
  state = cancelResearchTech(state, '792', 'bessemer_steel');
  assert.equal(state.nations['792'].activeResearch.length, 1);
  assert.equal(canStartResearch(state.nations['792'], 'uranium_enrichment').allowed, true);
  state = startResearchTech(state, '792', 'uranium_enrichment');

  // Advance turns until modern_infantry completes automatically
  for (let i = 0; i < 12; i++) {
    state = endTurn(state);
    if (state.nations['792'].unlockedTechs.includes('modern_infantry')) break;
  }

  assert.ok(
    state.nations['792'].unlockedTechs.includes('modern_infantry'),
    'modern_infantry should complete automatically across turns'
  );
  assert.ok(state.stats.techsResearched >= 1);
  assert.equal(
    state.nations['792'].activeResearch.some((r) => r.techId === 'modern_infantry'),
    false
  );
});

test('Nuclear program locks reactors until tech, synthesizes warheads from enrichment, and executes devastating nuclear strikes', () => {
  // Non-nuclear nation (Türkiye) cannot build reactor initially
  let trState = createInitialGameState('792', 'playing');
  assert.equal(canUpgradeBuilding(trState, trState.cities.tr_ankara, 'reactor').allowed, false);
  assert.equal(canLaunchNuclearStrike(trState, '792', 'gr_athens').allowed, false);

  // Unlock nuclear_reactors & tactical_nukes, build reactor, synthesize warhead across turns
  trState = {
    ...trState,
    nations: {
      ...trState.nations,
      '792': {
        ...trState.nations['792'],
        gold: 3000,
        unlockedTechs: ['uranium_enrichment', 'nuclear_reactors', 'tactical_nukes'],
        nuclearProgress: 90,
      },
    },
  };
  assert.equal(canUpgradeBuilding(trState, trState.cities.tr_ankara, 'reactor').allowed, true);
  trState = upgradeCityBuilding(trState, 'tr_ankara', 'reactor');
  assert.equal(trState.cities.tr_ankara.buildings.reactor, 1);

  trState = endTurn(trState);
  assert.ok(
    trState.nations['792'].nukes >= 1,
    'Reactor enrichment >= 100 should synthesize +1 nuclear warhead'
  );

  // Starting nuclear power (USA '840') starts ready with nuclear arsenal
  let usState = createInitialGameState('840', 'playing');
  assert.ok(usState.nations['840'].nukes >= 1, 'USA should begin with ready nuclear warheads');
  assert.equal(canLaunchNuclearStrike(usState, '840', 'ru_moscow').allowed, true);

  const moscowBefore = usState.cities.ru_moscow;
  const unitsBefore = totalUnits(moscowBefore.garrison);
  const nukesBefore = usState.nations['840'].nukes;
  const ruStabBefore = usState.nations['643'].stability;

  const strikeRes = launchNuclearStrike(usState, '840', 'ru_moscow');
  assert.ok(strikeRes.report, 'Nuclear strike must produce a NuclearStrikeReport');
  assert.equal(strikeRes.state.nations['840'].nukes, nukesBefore - 1);
  assert.ok(
    totalUnits(strikeRes.state.cities.ru_moscow.garrison) < unitsBefore,
    'Nuclear strike must decimate target garrison'
  );
  assert.equal(strikeRes.state.cities.ru_moscow.buildings.walls, 0, 'Walls should be flattened');
  assert.equal(strikeRes.state.cities.ru_moscow.nukedTurn, usState.turn);
  assert.ok(strikeRes.state.nations['643'].stability < ruStabBefore);
  assert.equal(strikeRes.state.stats.nukesLaunched, 1);
});

test('Fog of War hides distant enemy troops and supports all 4 intelligence discovery paths + satellite_recon + expiry', () => {
  let state = createInitialGameState('792', 'playing');

  // Own city is always full visibility (reports exactGarrison, exactFieldArmy, and combined exactUnits)
  const ownIntel = getCityIntel(state, 'tr_ankara');
  assert.equal(ownIntel.level, 'full');
  assert.equal(ownIntel.exactUnits, getCityTotalUnits(state.cities.tr_ankara));
  assert.equal(ownIntel.exactGarrison, getCityGarrisonCount(state.cities.tr_ankara));
  assert.equal(ownIntel.exactFieldArmy, getCityFieldArmyCount(state.cities.tr_ankara));

  // Distant foreign city (Paris) starts hidden ('?')
  assert.equal(getCityIntel(state, 'fr_paris').level, 'hidden');

  // Path 1: Adjacent land border province gives 'range' estimate automatically
  const edirneForeignNeighbor = state.cities.tr_edirne.routes.find(
    (r) => r.type === 'land' && state.cities[r.targetId].ownerId !== '792'
  );
  assert.ok(edirneForeignNeighbor);
  assert.equal(getCityIntel(state, edirneForeignNeighbor.targetId).level, 'range');

  // Upgrading Edirne Barracks to Lv. 3 unlocks exact ('full') border recon
  state = {
    ...state,
    cities: {
      ...state.cities,
      tr_edirne: {
        ...state.cities.tr_edirne,
        buildings: { ...state.cities.tr_edirne.buildings, barracks: 3 },
      },
    },
  };
  assert.equal(getCityIntel(state, edirneForeignNeighbor.targetId).level, 'full');

  // Path 2: Targeted Spy Mission on distant Paris reveals exact count
  const goldBeforeSpy = state.nations['792'].gold;
  state = sendSpyToCity(state, '792', 'fr_paris');
  assert.equal(state.nations['792'].gold, goldBeforeSpy - SPY_MISSION_COST);
  assert.equal(getCityIntel(state, 'fr_paris').level, 'full');

  // Path 3: National Border Recon reveals target nation's border/coastal/capital cities
  const goldBeforeRecon = state.nations['792'].gold;
  state = launchBorderRecon(state, '792', '300');
  assert.equal(state.nations['792'].gold, goldBeforeRecon - BORDER_RECON_COST);
  assert.equal(getCityIntel(state, 'gr_athens').level, 'full');

  // Path 4: Trade Pact (+30 required) gives 'range', Alliance (+65 required) gives 'full'
  assert.equal(getCityIntel(state, 'de_berlin').level, 'hidden');
  state = {
    ...state,
    relations: {
      ...state.relations,
      '276::792': {
        status: 'neutral',
        score: TRADE_PACT_MIN_SCORE,
        truceUntilTurn: 0,
        tradePact: false,
        lastGiftTurn: -10,
      },
    },
  };
  state = proposeTradePact(state, '792', '276').state;
  assert.equal(getCityIntel(state, 'de_berlin').level, 'range');

  state = {
    ...state,
    relations: {
      ...state.relations,
      '276::792': {
        ...state.relations['276::792'],
        score: ALLIANCE_MIN_SCORE,
      },
    },
  };
  state = proposeAlliance(state, '792', '276').state;
  assert.equal(getCityIntel(state, 'de_berlin').level, 'full');

  // Timed spy report expires cleanly after duration turns
  for (let i = 0; i < 5; i++) {
    state = endTurn(state);
  }
  assert.equal(getCityIntel(state, 'fr_paris').level, 'hidden');
});

test('province-by-province border assault conquers ONLY target province and naval routes require Port Lv. 1', () => {
  let state = createInitialGameState('792', 'playing');
  const trNeighbors = getNeighborNationIds(state, '792');
  for (const expectedIso of ['300', '100', '268', '364', '368', '760']) {
    assert.ok(trNeighbors.has(expectedIso), `Türkiye must border nation ISO ${expectedIso}`);
  }

  // Remove port on tr_izmir temporarily -> cannot dispatch via sea to gr_athens
  state = {
    ...state,
    cities: {
      ...state.cities,
      tr_izmir: {
        ...state.cities.tr_izmir,
        buildings: { ...state.cities.tr_izmir.buildings, port: 0 },
      },
    },
  };
  const seaBlocked = canDispatchToCity(state, 'tr_izmir', 'gr_athens');
  assert.equal(seaBlocked.allowed, false);
  assert.equal(seaBlocked.isNaval, true);

  // Assault a single border province from Edirne
  const landTarget = state.cities.tr_edirne.routes.find(
    (r) => r.type === 'land' && state.cities[r.targetId].ownerId !== '792'
  );
  assert.ok(landTarget);
  const defenderNationId = state.cities[landTarget.targetId].ownerId;
  const defenderCitiesBefore = Object.values(state.cities).filter(
    (c) => c.ownerId === defenderNationId
  ).length;

  state = {
    ...state,
    cities: {
      ...state.cities,
      tr_edirne: {
        ...state.cities.tr_edirne,
        garrison: { infantry: 9, cavalry: 3, artillery: 1, elite: 0, aircraft: 0 },
      },
    },
  };

  const res = executeDispatch(
    state,
    'tr_edirne',
    landTarget.targetId,
    { infantry: 8, cavalry: 3, artillery: 1, elite: 0, aircraft: 0 },
    true,
    0
  );
  assert.ok(res.report);
  assert.equal(res.report.conquered, true);
  assert.equal(res.state.cities[landTarget.targetId].ownerId, '792');

  const defenderCitiesAfter = Object.values(res.state.cities).filter(
    (c) => c.ownerId === defenderNationId
  ).length;
  assert.equal(defenderCitiesAfter, defenderCitiesBefore - 1);
});

test('diplomacy, taxation, recruitment, and swift endTurn work across 500+ global provinces', () => {
  let state = createInitialGameState('792', 'playing');
  const baseBudget = calculateNationBudget(state, '792');

  // Tax rate sensitivity
  assert.ok(
    calculateNationBudget(setNationTaxRate(state, '792', 35), '792').taxIncome >
      baseBudget.taxIncome
  );

  // Recruit modern infantry (defaults to mobile fieldArmy; also supports garrison pool)
  assert.equal(canRecruitUnit(state, state.cities.tr_konya, 'infantry', 1).allowed, true);
  const infFieldBefore = state.cities.tr_konya.fieldArmy.infantry;
  state = recruitUnits(state, 'tr_konya', 'infantry', 1);
  assert.equal(state.cities.tr_konya.fieldArmy.infantry, infFieldBefore + 1);

  // Diplomacy gift (harder: cost 220, different religion -2) & war/peace
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': { ...state.nations['792'], gold: 1000 },
    },
  };
  const relBefore = getRelation(state, '792', '276');
  const goldBeforeGift = state.nations['792'].gold;
  state = sendDiplomaticGift(state, '792', '276');
  // Türkiye (islam) -> Germany (christian_protestant): GIFT_RELATION_BOOST - 2
  assert.equal(getRelation(state, '792', '276').score, relBefore.score + GIFT_RELATION_BOOST - 2);
  assert.equal(state.nations['792'].gold, goldBeforeGift - GIFT_COST);

  state = declareWar(state, '792', '300');
  assert.equal(getRelation(state, '792', '300').status, 'war');
  const peaceRes = proposePeaceTreaty(state, '792', '300', 100, true);
  assert.equal(peaceRes.accepted, true);
  state = peaceRes.state;
  assert.equal(getRelation(state, '792', '300').status, 'truce');

  // Fast endTurn across 1100+ global provinces
  const budget = calculateNationBudget(state, '792');
  const goldBefore = state.nations['792'].gold;
  const t0 = performance.now();
  state = endTurn(state);
  const elapsedMs = performance.now() - t0;

  assert.equal(state.turn, 2);
  assert.equal(state.nations['792'].gold, goldBefore + budget.netIncome);
  assert.ok(
    elapsedMs < 1200,
    `endTurn across 1100+ world provinces should remain snappy, took ${elapsedMs.toFixed(1)}ms`
  );
});

test('Chile and global nations have multi-province cities with realistic organic borders', () => {
  const state = createInitialGameState('792', 'playing');
  const provGeo = getProvinceGeometry(state.cities);

  for (const [iso, minCount] of [
    ['152', 5], // Şili
    ['604', 4], // Peru
    ['170', 4], // Kolombiya
    ['364', 5], // İran
    ['682', 4], // Suudi Arabistan
    ['586', 4], // Pakistan
    ['032', 5], // Arjantin
  ] as const) {
    const provs = provGeo.byCountryIso[iso] ?? [];
    assert.ok(
      provs.length >= minCount,
      `Country ISO ${iso} should have >= ${minCount} provinces, got ${provs.length}`
    );
  }

  // Organic province borders should have rich subdivided line segments (more vertices than simple Voronoi)
  const ankara = provGeo.byCityId['tr_ankara'];
  assert.ok(ankara && ankara.cellPathD.length > 80, 'Organic province path should contain subdivided geometry');
  const segmentCount = (ankara.cellPathD.match(/L/g) ?? []).length;
  assert.ok(
    segmentCount >= 12,
    `Organic province border should have >= 12 subdivided segments, got ${segmentCount}`
  );
});

test('per-turn movement/action limit constrains player dispatches and resets on endTurn', () => {
  let state = createInitialGameState('792', 'playing', { difficulty: 'normal' });
  const maxActions = getMaxActionsPerTurn(state);
  assert.equal(maxActions, DIFFICULTY_CONFIG.normal.baseActionsPerTurn);
  assert.equal(getRemainingActions(state), maxActions);

  // Stock Ankara with enough troops to execute friendly transfers up to the limit
  state = {
    ...state,
    cities: {
      ...state.cities,
      tr_ankara: {
        ...state.cities.tr_ankara,
        garrison: { infantry: 12, cavalry: 0, artillery: 0, elite: 0, aircraft: 0 },
      },
    },
  };
  const friendlyNeighbor = state.cities.tr_ankara.routes.find(
    (r) => state.cities[r.targetId].ownerId === '792'
  );
  assert.ok(friendlyNeighbor);

  for (let i = 0; i < maxActions; i++) {
    assert.equal(canDispatchToCity(state, 'tr_ankara', friendlyNeighbor.targetId).allowed, true);
    state = executeDispatch(
      state,
      'tr_ankara',
      friendlyNeighbor.targetId,
      { infantry: 1, cavalry: 0, artillery: 0, elite: 0, aircraft: 0 },
      false,
      0
    ).state;
    assert.equal(getRemainingActions(state), maxActions - (i + 1));
  }

  // Further dispatches must be blocked when 0 actions remain
  const blocked = canDispatchToCity(state, 'tr_ankara', friendlyNeighbor.targetId);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.reason?.toLowerCase().includes('hareket'));

  // endTurn resets movement points to full
  state = endTurn(state);
  assert.equal(state.actionsUsedThisTurn, 0);
  assert.equal(getRemainingActions(state), maxActions);
});

test('city Research Facilities (research_lab) boost science and Lv.1-8 buildings provide progressive non-linear buffs', () => {
  let state = createInitialGameState('792', 'playing');
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': { ...state.nations['792'], gold: 5000 },
    },
  };

  assert.equal(BUILDING_DEFINITIONS.research_lab.maxLevel, 12);
  assert.equal(BUILDING_DEFINITIONS.walls.maxLevel, 12);
  assert.equal(BUILDING_DEFINITIONS.civ_factory.maxLevel, 12);
  assert.equal(BUILDING_DEFINITIONS.steel_mill.maxLevel, 12);
  assert.equal(BUILDING_DEFINITIONS.airport.maxLevel, 10);

  // Nerfed early Bazaar Lv.2 income (< 25 gold/turn instead of 50!)
  assert.ok(
    BAZAAR_INCOME_BY_LV[2] <= 22,
    `Bazaar Lv.2 income must be nerfed (<= 22), got ${BAZAAR_INCOME_BY_LV[2]}`
  );

  // Verify progressive non-linear marginal gains up to Lv. 12
  assert.ok(
    WALL_DEFENSE_PCT_BY_LV[12] - WALL_DEFENSE_PCT_BY_LV[11] >
      WALL_DEFENSE_PCT_BY_LV[1] - WALL_DEFENSE_PCT_BY_LV[0],
    'Lv.12 walls should give a larger marginal defense jump than Lv.1'
  );
  assert.ok(
    RESEARCH_LAB_POINTS_BY_LV[12] - RESEARCH_LAB_POINTS_BY_LV[11] >
      RESEARCH_LAB_POINTS_BY_LV[1] - RESEARCH_LAB_POINTS_BY_LV[0],
    'Lv.12 research lab should give a larger marginal science jump than Lv.1'
  );
  assert.ok(
    CIV_FACTORY_INCOME_BY_LV[12] - CIV_FACTORY_INCOME_BY_LV[11] >
      CIV_FACTORY_INCOME_BY_LV[1] - CIV_FACTORY_INCOME_BY_LV[0],
    'Lv.12 civ factory should give a larger marginal income jump than Lv.1'
  );

  // Upgrading research_lab directly boosts national research points & speed
  const budgetBefore = calculateNationBudget(state, '792');
  state = upgradeCityBuilding(state, 'tr_ankara', 'research_lab');
  state = upgradeCityBuilding(state, 'tr_istanbul', 'research_lab');
  const budgetAfter = calculateNationBudget(state, '792');

  assert.ok(
    budgetAfter.researchLabScience > budgetBefore.researchLabScience,
    'Upgrading research_lab must increase national researchLabScience'
  );
  assert.ok(
    budgetAfter.researchSpeedPerSlot > budgetBefore.researchSpeedPerSlot,
    'Upgrading research_lab must accelerate national research speed per slot'
  );
});

test('AI difficulty scales costs/combat and hostile AI actively attacks player border cities during endTurn', () => {
  const easyState = createInitialGameState('792', 'playing', { difficulty: 'easy' });
  const hardState = createInitialGameState('792', 'playing', { difficulty: 'hard' });
  const legendState = createInitialGameState('792', 'playing', { difficulty: 'legendary' });

  assert.ok(easyState.nations['792'].gold > hardState.nations['792'].gold);
  assert.ok(
    DIFFICULTY_CONFIG.legendary.playerBuildCostMult > DIFFICULTY_CONFIG.easy.playerBuildCostMult
  );
  assert.ok(DIFFICULTY_CONFIG.hard.aiCombatMult > DIFFICULTY_CONFIG.easy.aiCombatMult);

  const easyCost = getBuildingUpgradeCost('research_lab', 1, easyState.nations['792'], 3, 'easy');
  const hardCost = getBuildingUpgradeCost('research_lab', 1, hardState.nations['792'], 3, 'hard');
  assert.ok(hardCost > easyCost, 'Hard difficulty must make player buildings more expensive');

  // Stage an active war on a border province where enemy AI has overwhelming forces vs weak player garrison
  let combatState = createInitialGameState('792', 'playing', { difficulty: 'hard' });
  const enemyRoute = combatState.cities.tr_edirne.routes.find(
    (r) => r.type === 'land' && combatState.cities[r.targetId].ownerId !== '792'
  );
  assert.ok(enemyRoute);
  const enemyCityId = enemyRoute.targetId;
  const enemyNationId = combatState.cities[enemyCityId].ownerId;

  combatState = declareWar(combatState, enemyNationId, '792');
  combatState = {
    ...combatState,
    turn: 5,
    cities: {
      ...combatState.cities,
      tr_edirne: {
        ...combatState.cities.tr_edirne,
        garrison: { infantry: 1, cavalry: 0, artillery: 0, elite: 0, aircraft: 0 },
        buildings: { ...combatState.cities.tr_edirne.buildings, walls: 0 },
      },
      [enemyCityId]: {
        ...combatState.cities[enemyCityId],
        garrison: { infantry: 18, cavalry: 6, artillery: 3, elite: 2, aircraft: 0 },
      },
    },
  };

  combatState = endTurn(combatState);
  assert.ok(
    combatState.enemyTurnAttacks.length >= 1,
    'Warring AI with overwhelming force on player border should actively attack the player'
  );
  const attackReport = combatState.enemyTurnAttacks.find((r) => r.targetCityId === 'tr_edirne');
  assert.ok(attackReport, 'Enemy offensive report targeting tr_edirne should be queued');
  assert.equal(attackReport.isEnemyOffensive, true);
  assert.ok((attackReport.phaseLog?.length ?? 0) >= 3, 'Battle report should include 3-phase tactical log');
});

test('campaign turn limit ends the game with strategic score evaluation when turn exceeds maxTurns', () => {
  let state = createInitialGameState('792', 'playing', { difficulty: 'normal', maxTurns: 3 });
  assert.equal(state.maxTurns, 3);
  assert.equal(state.screen, 'playing');

  state = endTurn(state); // turn 2
  assert.equal(state.screen, 'playing');
  state = endTurn(state); // turn 3
  assert.equal(state.screen, 'playing');
  state = endTurn(state); // turn 4 > 3 -> gameover
  assert.equal(state.screen, 'gameover');
  assert.ok(
    state.victoryReason === 'turn_limit_win' || state.victoryReason === 'turn_limit_loss',
    `Expected turn_limit_win or turn_limit_loss, got ${state.victoryReason}`
  );
});

test('real-world religion system causes unrest on different-faith conquest and Cleric converts city to remove unrest', () => {
  let state = createInitialGameState('792', 'playing');
  assert.equal(state.nations['792'].religion, 'islam');
  assert.equal(state.nations['300'].religion, 'christianity_orthodox');
  assert.equal(state.nations['250'].religion, 'christianity_catholic');
  assert.equal(state.nations['356'].religion, 'hinduism');

  // Give Türkiye ownership of Athens (which keeps its Orthodox religion!)
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': { ...state.nations['792'], gold: 1000 },
    },
    cities: {
      ...state.cities,
      gr_athens: {
        ...state.cities.gr_athens,
        ownerId: '792',
        religion: 'christianity_orthodox',
        conversionProgress: 0,
        happiness: 45,
      },
    },
  };

  // Send clerics until Athens converts to Islam
  state = sendClericToCity(state, 'gr_athens').state;
  assert.ok(state.cities.gr_athens.conversionProgress > 0);
  state = sendClericToCity(state, 'gr_athens').state;
  state = sendClericToCity(state, 'gr_athens').state;
  assert.equal(state.cities.gr_athens.religion, 'islam');
  assert.equal(state.cities.gr_athens.conversionProgress, 0);
  assert.ok((state.stats.citiesConverted ?? 0) >= 1);
});

test('local city happiness scales city revenue and festival boost raises happiness & income', () => {
  let state = createInitialGameState('792', 'playing');
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': { ...state.nations['792'], gold: 500 },
    },
    cities: {
      ...state.cities,
      tr_ankara: { ...state.cities.tr_ankara, happiness: 35, lastFestivalTurn: -10 },
    },
  };

  const lowInc = getCityIncomeDetails(state, state.cities.tr_ankara);
  assert.ok(getCityHappinessMultiplier(35) < 0.8);

  state = boostCityHappiness(state, 'tr_ankara');
  assert.ok(state.cities.tr_ankara.happiness > 35);
  const highInc = getCityIncomeDetails(state, state.cities.tr_ankara);
  assert.ok(highInc.total > lowInc.total, 'Higher city happiness must directly increase city revenue');
});

test('steel mills, airports, aircraft recruitment, and barracks-gated unit levels work end-to-end', () => {
  let state = createInitialGameState('792', 'playing');
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': { ...state.nations['792'], gold: 4000, steel: 150 },
    },
  };

  // Ensure steel_mill increases steelPerTurn
  const steelBefore = calculateNationBudget(state, '792').steelPerTurn;
  state = upgradeCityBuilding(state, 'tr_ankara', 'steel_mill');
  const steelAfter = calculateNationBudget(state, '792').steelPerTurn;
  assert.ok(steelAfter > steelBefore, 'Steel mill must boost steelPerTurn');

  // Remove airports across Türkiye temporarily -> aircraft recruit AND aircraft level upgrade MUST be locked!
  const noAirportCities = { ...state.cities };
  for (const c of Object.values(noAirportCities)) {
    if (c.ownerId === '792') {
      noAirportCities[c.id] = {
        ...c,
        buildings: { ...c.buildings, airport: 0, barracks: Math.min(1, c.buildings.barracks) },
      };
    }
  }
  state = { ...state, cities: noAirportCities };

  // Locked before building unlock: cannot upgrade cavalry (requires barracks Lv.2) or aircraft (requires airport Lv.1)
  assert.equal(canUpgradeUnitLevel(state, '792', 'cavalry').allowed, false);
  assert.equal(canUpgradeUnitLevel(state, '792', 'cavalry').unlockedByBuilding, false);
  assert.equal(canUpgradeUnitLevel(state, '792', 'aircraft').allowed, false);
  assert.equal(canRecruitUnit(state, state.cities.tr_ankara, 'aircraft', 1).allowed, false);

  // Build Airport Lv.1 in Ankara -> generates tourism, unlocks aircraft recruitment AND aircraft unit level upgrade!
  const tourismBefore = getCityIncomeDetails(state, state.cities.tr_ankara).tourism;
  state = upgradeCityBuilding(state, 'tr_ankara', 'airport');
  const tourismAfter = getCityIncomeDetails(state, state.cities.tr_ankara).tourism;
  assert.ok(tourismAfter > tourismBefore, 'Airport must generate tourism income');

  assert.equal(canRecruitUnit(state, state.cities.tr_ankara, 'aircraft', 1).allowed, true);
  const steelPreRecruit = state.nations['792'].steel;
  state = recruitUnits(state, 'tr_ankara', 'aircraft', 1);
  assert.equal(state.cities.tr_ankara.fieldArmy.aircraft, 1);
  assert.ok(state.nations['792'].steel < steelPreRecruit, 'Recruiting aircraft must consume steel');

  // Upgrade infantry unit level -> strictly raises attack power in combat preview
  const targetRoute = state.cities.tr_edirne.routes.find(
    (r) => r.type === 'land' && state.cities[r.targetId].ownerId !== '792'
  );
  assert.ok(targetRoute);
  const atkBefore = previewCombatOdds(state, 'tr_edirne', targetRoute.targetId, {
    infantry: 5,
    cavalry: 0,
    artillery: 0,
    elite: 0,
    aircraft: 1,
  }).attackPower;

  assert.equal(canUpgradeUnitLevel(state, '792', 'infantry').allowed, true);
  state = upgradeUnitLevel(state, '792', 'infantry');
  assert.equal(state.nations['792'].unitLevels.infantry, 2);

  const atkAfter = previewCombatOdds(state, 'tr_edirne', targetRoute.targetId, {
    infantry: 5,
    cavalry: 0,
    artillery: 0,
    elite: 0,
    aircraft: 1,
  }).attackPower;
  assert.ok(atkAfter > atkBefore, 'Upgrading unit level must increase combat attack power');
});

test('37-node 6-branch tech tree, foreign city purchase with gold, harder diplomacy, and calling allies to war work cleanly', () => {
  assert.equal(TECH_BRANCH_ORDER.length, 6);
  assert.equal(TECH_NODES.length, 37);

  let state = createInitialGameState('792', 'playing');
  assert.equal(GIFT_COOLDOWN_TURNS, 3);
  assert.equal(TRADE_PACT_MIN_SCORE, 30);
  assert.equal(ALLIANCE_MIN_SCORE, 65);

  // Foreign non-capital city purchase with gold
  const foreignNonCap = Object.values(state.cities).find(
    (c) => c.ownerId === '276' && !c.isCapital
  );
  assert.ok(foreignNonCap);
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': { ...state.nations['792'], gold: 5000 },
    },
    relations: {
      ...state.relations,
      '276::792': {
        status: 'allied',
        score: 80,
        truceUntilTurn: 0,
        tradePact: true,
        lastGiftTurn: -10,
      },
    },
  };
  const offer = getCityPurchaseOffer(state, '792', foreignNonCap.id);
  assert.equal(offer.allowed, true);
  assert.ok(offer.price >= 300);
  const buyRes = proposeBuyCity(state, '792', foreignNonCap.id, true);
  assert.equal(buyRes.accepted, true);
  state = buyRes.state;
  assert.equal(state.cities[foreignNonCap.id].ownerId, '792');
  assert.equal(state.stats.citiesPurchased, 1);

  // Calling an ally (Azerbaijan '031') into active war against Greece ('300')
  state = declareWar(state, '792', '300');
  const callCheck = getCallAllyChance(state, '792', '031', '300');
  assert.equal(callCheck.allowed, true);
  assert.ok(callCheck.chance >= 60, `Allied Azerbaijan should have high call-to-war chance, got ${callCheck.chance}`);

  const callRes = callAllyToWar(state, '792', '031', '300');
  assert.equal(callRes.accepted, true);
  state = callRes.state;
  assert.equal(getRelation(state, '031', '300').status, 'war');
  assert.equal(state.stats.alliesCalled, 1);
});

test('city Garrison and Field Army are tracked separately, transferable, and preserved during attacks', () => {
  let state = createInitialGameState('792', 'playing');
  const ankara = state.cities.tr_ankara;
  assert.ok(getCityGarrisonCount(ankara) >= 1, 'Capital starts with defensive Garrison');
  assert.ok(getCityFieldArmyCount(ankara) >= 1, 'Capital starts with mobile Field Army');

  const gBefore = getCityGarrisonCount(ankara);
  const fBefore = getCityFieldArmyCount(ankara);

  // Transfer 1 infantry from Field Army into Garrison
  state = transferCityTroops(state, 'tr_ankara', 'to_garrison', 'infantry', 1);
  assert.equal(getCityGarrisonCount(state.cities.tr_ankara), gBefore + 1);
  assert.equal(getCityFieldArmyCount(state.cities.tr_ankara), fBefore - 1);

  // Transfer 1 infantry back to Field Army
  state = transferCityTroops(state, 'tr_ankara', 'to_field', 'infantry', 1);
  assert.equal(getCityGarrisonCount(state.cities.tr_ankara), gBefore);
  assert.equal(getCityFieldArmyCount(state.cities.tr_ankara), fBefore);

  // Recruiting explicitly into garrison adds to garrison, default adds to fieldArmy
  state = {
    ...state,
    nations: { ...state.nations, '792': { ...state.nations['792'], gold: 1000 } },
  };
  state = recruitUnits(state, 'tr_ankara', 'infantry', 1, 'garrison');
  assert.equal(getCityGarrisonCount(state.cities.tr_ankara), gBefore + 1);
  assert.equal(getCityFieldArmyCount(state.cities.tr_ankara), fBefore);
});

test('mercenary system enforces contracts, per-turn cap, tech discounts, and dismissal', () => {
  let state = createInitialGameState('792', 'playing');
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': { ...state.nations['792'], gold: 3000 },
    },
  };

  // Standard barracks cannot recruit mercenaries directly
  assert.equal(canRecruitUnit(state, state.cities.tr_ankara, 'mercenary', 1).allowed, false);

  // Hire Border Raiders into Ankara fieldArmy
  const checkBase = canHireMercenaryContract(state, 'tr_ankara', 'border_raiders');
  assert.equal(checkBase.allowed, true);
  const mercsBefore = state.cities.tr_ankara.fieldArmy.mercenary ?? 0;
  state = hireMercenaryContract(state, 'tr_ankara', 'border_raiders');
  assert.equal((state.cities.tr_ankara.fieldArmy.mercenary ?? 0), mercsBefore + 3);
  assert.equal(state.mercenariesHiredThisTurn, 1);

  // Unlock mercenary_guilds -> lowers contract cost by 25%
  const discountedState: typeof state = {
    ...state,
    nations: {
      ...state.nations,
      '792': {
        ...state.nations['792'],
        unlockedTechs: [...state.nations['792'].unlockedTechs, 'mercenary_guilds'],
      },
    },
  };
  const checkDiscounted = canHireMercenaryContract(discountedState, 'tr_ankara', 'border_raiders');
  assert.ok(checkDiscounted.cost < checkBase.cost, 'mercenary_guilds must discount contract cost');

  // Hit per-turn cap (3 hires/turn)
  state = hireMercenaryContract(state, 'tr_ankara', 'armored_legion');
  state = hireMercenaryContract(state, 'tr_ankara', 'border_raiders');
  assert.equal(state.mercenariesHiredThisTurn, MAX_MERCENARIES_PER_TURN);
  assert.equal(canHireMercenaryContract(state, 'tr_ankara', 'border_raiders').allowed, false);

  // Dismiss mercenaries cuts upkeep
  const upkeepBefore = calculateNationBudget(state, '792').armyUpkeep;
  state = dismissMercenaries(state, 'tr_ankara');
  assert.equal(state.cities.tr_ankara.fieldArmy.mercenary ?? 0, 0);
  assert.ok(calculateNationBudget(state, '792').armyUpkeep < upkeepBefore);
});

test('multi-turn overseas naval expeditions scale duration with distance, advance across turns, land, and support recall', () => {
  let state = createInitialGameState('792', 'playing');
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': { ...state.nations['792'], gold: 3000 },
    },
    cities: {
      ...state.cities,
      tr_izmir: {
        ...state.cities.tr_izmir,
        buildings: { ...state.cities.tr_izmir.buildings, port: 2 },
        fieldArmy: { infantry: 10, cavalry: 3, artillery: 2, elite: 0, aircraft: 0, marines: 2 },
      },
    },
  };

  // Pick a distant coastal city (e.g. Tokyo or New York or Lisbon) vs closer coastal city (Athens)
  const nearTarget = state.cities.gr_athens;
  const farTarget = Object.values(state.cities).find(
    (c) => c.isCoastal && c.countryCode === '840'
  );
  assert.ok(nearTarget && nearTarget.isCoastal);
  assert.ok(farTarget && farTarget.isCoastal);

  const nearInfo = getOverseasExpeditionInfo(state, 'tr_izmir', nearTarget.id);
  const farInfo = getOverseasExpeditionInfo(state, 'tr_izmir', farTarget.id);
  assert.equal(nearInfo.allowed, true);
  assert.equal(farInfo.allowed, true);
  assert.ok(
    farInfo.totalTurns > nearInfo.totalTurns,
    `Distant coastal target (${farInfo.totalTurns}T) must take more turns than nearby target (${nearInfo.totalTurns}T)`
  );

  // Launch expedition to nearTarget, then recall it -> troops return safely
  const recallLaunch = launchOverseasExpedition(
    state,
    'tr_izmir',
    nearTarget.id,
    { infantry: 3, cavalry: 0, artillery: 0, elite: 0, aircraft: 0 },
    true
  );
  assert.ok(recallLaunch.expedition);
  assert.equal(recallLaunch.state.expeditions.length, 1);
  const recalled = recallOverseasExpedition(recallLaunch.state, recallLaunch.expedition.id);
  assert.equal(recalled.expeditions.length, 0);
  assert.equal(recalled.cities.tr_izmir.fieldArmy.infantry, 10);

  // Launch strong amphibious expedition to Athens and advance turns until landing!
  const strikeLaunch = launchOverseasExpedition(
    state,
    'tr_izmir',
    nearTarget.id,
    { infantry: 10, cavalry: 3, artillery: 2, elite: 0, aircraft: 0, marines: 2 },
    true
  );
  assert.ok(strikeLaunch.expedition);
  let sim = strikeLaunch.state;
  const duration = strikeLaunch.expedition.totalTurns;
  for (let t = 0; t < duration; t++) {
    sim = endTurn(sim);
  }
  assert.equal(sim.expeditions.length, 0, 'Expedition should complete after totalTurns');
  assert.equal(sim.cities.gr_athens.ownerId, '792', 'Strong amphibious fleet should conquer coastal target');
});

test('branching tech tree supports converging OR capstones and unlocks marines, stealth_bomber, orbital_radar, and auto-garrison', () => {
  let state = createInitialGameState('792', 'playing');
  // Marines locked before amphibious_corps, Stealth Bomber locked before stealth_aviation
  assert.equal(canRecruitUnit(state, state.cities.tr_izmir, 'marines', 1).allowed, false);
  assert.equal(canRecruitUnit(state, state.cities.tr_ankara, 'stealth_bomber', 1).allowed, false);

  // Capstone `future_soldier_systems` unlocks via EITHER `precision_missiles` OR `fortress_garrison_automation`
  assert.equal(canStartResearch(state.nations['792'], 'future_soldier_systems').allowed, false);
  state = {
    ...state,
    nations: {
      ...state.nations,
      '792': {
        ...state.nations['792'],
        gold: 3000,
        steel: 200,
        unlockedTechs: [
          'modern_infantry',
          'fortress_garrison_automation',
          'amphibious_corps',
          'stealth_aviation',
          'orbital_radar',
        ],
      },
    },
    cities: {
      ...state.cities,
      tr_izmir: {
        ...state.cities.tr_izmir,
        buildings: { ...state.cities.tr_izmir.buildings, port: 1 },
      },
      tr_ankara: {
        ...state.cities.tr_ankara,
        buildings: { ...state.cities.tr_ankara.buildings, airport: 2, walls: 2 },
      },
    },
  };

  assert.equal(
    canStartResearch(state.nations['792'], 'future_soldier_systems').allowed,
    true,
    'Converging capstone should unlock via lower fork prerequisite alone'
  );
  assert.equal(canRecruitUnit(state, state.cities.tr_izmir, 'marines', 1).allowed, true);
  assert.equal(canRecruitUnit(state, state.cities.tr_ankara, 'stealth_bomber', 1).allowed, true);

  // Orbital Radar reveals distant major/coastal city Paris globally
  assert.equal(getCityIntel(state, 'fr_paris').level, 'full');

  // Auto-garrison regen adds +1 infantry to walled city on even turn
  const ankaraGarBefore = state.cities.tr_ankara.garrison.infantry;
  state = endTurn(state); // turn 2 (even!)
  assert.ok(
    state.cities.tr_ankara.garrison.infantry >= ankaraGarBefore + 1,
    'fortress_garrison_automation should auto-regenerate garrison infantry in walled cities'
  );
});



