import React, { useState, useEffect, useMemo } from 'react';
import {
  Anchor,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpCircle,
  Building2,
  Castle,
  Cog,
  Coins,
  Crown,
  Eye,
  Factory,
  FlaskConical,
  Hammer,
  Handshake,
  HelpCircle,
  Landmark,
  Lock,
  Navigation,
  Plane,
  Radar,
  Radiation,
  Shield,
  Ship,
  Smile,
  Sparkles,
  Store,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { ArmyComposition, BuildingType, City, GameState, UnitType } from '../game/types';
import {
  BUILDING_DEFINITIONS,
  BUILDING_ORDER,
  MAX_UNIT_LEVEL,
  RECRUITABLE_UNIT_ORDER,
  RELIGION_META,
  UNIT_DEFINITIONS,
  UNIT_LEVEL_MULT_BY_LV,
  UNIT_ORDER,
  WALL_DEFENSE_PCT_BY_LV,
} from '../game/worldData';
import {
  BORDER_RECON_DURATION_TURNS,
  FESTIVAL_COOLDOWN_TURNS,
  FESTIVAL_COST,
  SPY_DURATION_TURNS,
  canDispatchToCity,
  canLaunchNuclearStrike,
  canRecruitUnit,
  canUpgradeBuilding,
  canUpgradeUnitLevel,
  cloneArmy,
  emptyArmy,
  getBorderReconCost,
  getBuildingProgressiveSummary,
  getCityCombinedArmy,
  getCityFieldArmyCount,
  getCityGarrisonCount,
  getCityHappinessMultiplier,
  getCityHappinessTarget,
  getCityIncomeDetails,
  getCityIntel,
  getCityPurchaseOffer,
  getClericCost,
  getMaxActionsPerTurn,
  getMaxActiveExpeditions,
  getNationFactoryCounts,
  getRelation,
  getRemainingActions,
  getSpyMissionCost,
  getUnitLevelMultiplier,
  getUnitRecruitCost,
  totalUnits,
} from '../game/rules';
import { TECH_BY_ID } from '../game/techTree';
import { CountryFlag } from './CountryFlag';
import { GarrisonStrip, UNIT_VISUAL_META, UnitEmblem } from './UnitVisuals';

type TrayTab = 'buildings' | 'recruit' | 'expedition';
type BuildingCategory = 'all' | 'industry' | 'military' | 'economy';

const BUILDING_CATEGORY_MAP: Record<BuildingType, BuildingCategory> = {
  research_lab: 'industry',
  steel_mill: 'industry',
  civ_factory: 'industry',
  mil_factory: 'industry',
  reactor: 'industry',
  barracks: 'military',
  walls: 'military',
  airport: 'military',
  port: 'economy',
  bazaar: 'economy',
  exchange: 'economy',
  bank: 'economy',
  unique: 'economy',
};

interface CityDrawerProps {
  state: GameState;
  city: City;
  preselectedTargetId?: string | null;
  onClearPreselectedTarget?: () => void;
  onClose: () => void;
  onUpgradeBuilding: (cityId: string, buildingType: BuildingType) => void;
  onRecruitUnit: (
    cityId: string,
    unitType: UnitType,
    amount: number,
    targetPool: 'field' | 'garrison'
  ) => void;
  onTransferTroops: (cityId: string, direction: 'to_garrison' | 'to_field') => void;
  onUpgradeUnitLevel: (unitType: UnitType) => void;
  onSendCleric: (cityId: string) => void;
  onBoostHappiness: (cityId: string) => void;
  onProposeBuyCity: (cityId: string) => void;
  onDispatch: (
    fromCityId: string,
    targetCityId: string,
    army: ArmyComposition,
    autoDeclareWar: boolean
  ) => void;
  onOpenAttackPlanner: (fromCityId: string, targetCityId: string) => void;
  onOpenMercenaries: (cityId: string) => void;
  onOpenExpeditions: (fromCityId?: string | null, targetCityId?: string | null) => void;
  onSendSpy: (targetCityId: string) => void;
  onLaunchRecon: (targetNationId: string) => void;
  onLaunchNuclearStrike: (targetCityId: string) => void;
  onOpenTechTree: () => void;
  onOpenDiplomacy: (nationId?: string) => void;
  onSelectCity: (cityId: string, targetToPrepare?: string | null) => void;
  onHoverTarget: (cityId: string | null) => void;
}

export const CityDrawer: React.FC<CityDrawerProps> = ({
  state,
  city,
  preselectedTargetId,
  onClearPreselectedTarget,
  onClose,
  onUpgradeBuilding,
  onRecruitUnit,
  onTransferTroops,
  onUpgradeUnitLevel,
  onSendCleric,
  onBoostHappiness,
  onProposeBuyCity,
  onDispatch,
  onOpenAttackPlanner,
  onOpenMercenaries,
  onOpenExpeditions,
  onSendSpy,
  onLaunchRecon,
  onLaunchNuclearStrike,
  onOpenTechTree,
  onOpenDiplomacy,
  onSelectCity,
  onHoverTarget,
}) => {
  const isPlayerCity = city.ownerId === state.playerNationId;
  const playerNation = state.nations[state.playerNationId];
  const owner = city.ownerId === 'neutral' ? null : state.nations[city.ownerId];

  const [activeTray, setActiveTray] = useState<TrayTab | null>(null);
  const [buildingCategory, setBuildingCategory] = useState<BuildingCategory>('all');
  const [recruitPool, setRecruitPool] = useState<'field' | 'garrison'>('field');
  const [reinforceTargetId, setReinforceTargetId] = useState<string | null>(null);
  const [reinforceArmy, setReinforceArmy] = useState<ArmyComposition>(emptyArmy());
  const [confirmNuke, setConfirmNuke] = useState(false);

  const combinedArmy = useMemo(() => getCityCombinedArmy(city), [city]);
  const garrisonCount = getCityGarrisonCount(city);
  const fieldArmyCount = getCityFieldArmyCount(city);

  useEffect(() => {
    setConfirmNuke(false);
    setReinforceTargetId(null);
    setReinforceArmy(emptyArmy());
    if (!isPlayerCity) {
      setActiveTray(null);
    }
  }, [city.id, isPlayerCity]);

  // Open expedition tray if preselectedTargetId is provided
  useEffect(() => {
    if (
      isPlayerCity &&
      preselectedTargetId &&
      city.routes.some((r) => r.targetId === preselectedTargetId)
    ) {
      setActiveTray('expedition');
      onHoverTarget(preselectedTargetId);
      onClearPreselectedTarget?.();
    }
  }, [city.id, city.routes, preselectedTargetId, isPlayerCity, onHoverTarget, onClearPreselectedTarget]);

  // Clamp reinforce army to current available combined army
  useEffect(() => {
    setReinforceArmy((prev) => {
      const next = emptyArmy();
      for (const u of UNIT_ORDER) {
        next[u] = Math.min(prev[u] ?? 0, combinedArmy[u] ?? 0);
      }
      return next;
    });
  }, [combinedArmy]);

  const income = useMemo(() => getCityIncomeDetails(state, city), [state, city]);
  const cityIntel = useMemo(() => getCityIntel(state, city.id), [state, city.id]);
  const playerFactories = useMemo(
    () => getNationFactoryCounts(state, state.playerNationId),
    [state]
  );

  const adjacentPlayerCities = useMemo(() => {
    if (isPlayerCity) return [];
    return city.routes
      .map((r) => ({ route: r, city: state.cities[r.targetId] }))
      .filter(
        (item): item is { route: City['routes'][number]; city: City } =>
          Boolean(item.city && item.city.ownerId === state.playerNationId)
      );
  }, [city, isPlayerCity, state.cities, state.playerNationId]);

  const relWithOwner =
    owner && !isPlayerCity ? getRelation(state, state.playerNationId, owner.id) : null;

  const statusText =
    !owner
      ? 'Bağımsız Şehir'
      : isPlayerCity
        ? 'Senin Şehrin'
        : relWithOwner?.status === 'war'
          ? 'Savaşta'
          : relWithOwner?.status === 'allied'
            ? 'Müttefik'
            : relWithOwner?.status === 'truce'
              ? `Ateşkes (Tur ${relWithOwner.truceUntilTurn})`
              : 'Nötr';

  const getBuildingIcon = (type: BuildingType) => {
    switch (type) {
      case 'research_lab':
        return <FlaskConical className="w-4 h-4 text-[#38bdf8]" />;
      case 'steel_mill':
        return <Hammer className="w-4 h-4 text-[#94a3b8]" />;
      case 'civ_factory':
        return <Factory className="w-4 h-4 text-[#e5be6b]" />;
      case 'mil_factory':
        return <Cog className="w-4 h-4 text-[#f87171]" />;
      case 'airport':
        return <Plane className="w-4 h-4 text-[#38bdf8]" />;
      case 'reactor':
        return <Radiation className="w-4 h-4 text-[#f59e0b]" />;
      case 'unique':
        return <Landmark className="w-4 h-4 text-[#38bdf8]" />;
      case 'barracks':
        return <Swords className="w-4 h-4 text-[#e5be6b]" />;
      case 'walls':
        return <Shield className="w-4 h-4 text-[#93c5fd]" />;
      case 'port':
        return <Anchor className="w-4 h-4 text-[#60a5fa]" />;
      case 'bazaar':
      case 'exchange':
        return <Store className="w-4 h-4 text-[#6ee7b7]" />;
      case 'bank':
        return <Coins className="w-4 h-4 text-[#fcd34d]" />;
    }
  };

  const sortedRoutes = useMemo(() => {
    return [...city.routes].sort((a, b) => {
      const ca = state.cities[a.targetId];
      const cb = state.cities[b.targetId];
      const aForeign = ca && ca.ownerId !== city.ownerId ? 1 : 0;
      const bForeign = cb && cb.ownerId !== city.ownerId ? 1 : 0;
      if (aForeign !== bForeign) return bForeign - aForeign;
      if (a.type !== b.type) return a.type === 'land' ? -1 : 1;
      return 0;
    });
  }, [city.routes, city.ownerId, state.cities]);

  const filteredBuildings = useMemo(() => {
    if (buildingCategory === 'all') return BUILDING_ORDER;
    return BUILDING_ORDER.filter((b) => BUILDING_CATEGORY_MAP[b] === buildingCategory);
  }, [buildingCategory]);

  const spyCost = getSpyMissionCost(playerNation);
  const reconCost = getBorderReconCost(playerNation);
  const canAffordSpy = (playerNation?.gold ?? 0) >= spyCost;
  const canAffordRecon = (playerNation?.gold ?? 0) >= reconCost;
  const nukeCheck = !isPlayerCity
    ? canLaunchNuclearStrike(state, state.playerNationId, city.id)
    : null;
  const isNukedRecently = Boolean(city.nukedTurn && state.turn - city.nukedTurn <= 3);

  const cityReligionMeta = RELIGION_META[city.religion ?? 'traditional'];
  const hasReligiousUnrest = Boolean(
    isPlayerCity && city.religion && playerNation && city.religion !== playerNation.religion
  );
  const clericCost = getClericCost(playerNation);
  const canAffordCleric = (playerNation?.gold ?? 0) >= clericCost;
  const cityHappiness = city.happiness ?? 72;
  const happinessInfo = useMemo(
    () => (isPlayerCity ? getCityHappinessTarget(state, city) : null),
    [state, city, isPlayerCity]
  );
  const happinessMult = getCityHappinessMultiplier(cityHappiness);
  const festivalCooldownLeft = Math.max(
    0,
    FESTIVAL_COOLDOWN_TURNS - (state.turn - (city.lastFestivalTurn ?? -10))
  );
  const canRunFestival =
    isPlayerCity && (playerNation?.gold ?? 0) >= FESTIVAL_COST && festivalCooldownLeft === 0;
  const purchaseOffer = useMemo(
    () => (!isPlayerCity ? getCityPurchaseOffer(state, state.playerNationId, city.id) : null),
    [state, city.id, isPlayerCity]
  );

  const remainingActions = getRemainingActions(state);
  const maxActions = getMaxActionsPerTurn(state);
  const activePlayerExpeditions = (state.expeditions ?? []).filter(
    (e) => e.ownerNationId === state.playerNationId
  );
  const maxExpeditions = getMaxActiveExpeditions(state, state.playerNationId);

  const toggleTray = (next: TrayTab) => {
    setActiveTray((curr) => {
      const target = curr === next ? null : next;
      if (target !== 'expedition') onHoverTarget(null);
      return target;
    });
  };

  const openFriendlyReinforce = (targetId: string) => {
    setReinforceTargetId(targetId);
    onHoverTarget(targetId);
    // Default to sending field army (keeps garrison inside walls)
    const defaultSend =
      fieldArmyCount > 0 ? cloneArmy(city.fieldArmy) : emptyArmy();
    if (totalUnits(defaultSend) === 0 && garrisonCount > 1) {
      defaultSend.infantry = Math.max(0, city.garrison.infantry - 1);
    }
    setReinforceArmy(defaultSend);
  };

  const wallDefensePct =
    WALL_DEFENSE_PCT_BY_LV[Math.min(WALL_DEFENSE_PCT_BY_LV.length - 1, city.buildings.walls)] ?? 0;

  return (
    <>
      {/* ── LEFT CITY HQ PANEL (Menus moved off right edge for total map clarity) ── */}
      <aside
        data-testid="city-left-panel"
        aria-label={`${city.name} şehir komuta merkezi`}
        className="pointer-events-auto fixed left-3 top-[66px] bottom-[84px] z-20 w-[calc(100vw-24px)] sm:w-[334px] flex flex-col bg-[#101e2d]/98 border border-[#d4a853]/40 rounded-lg shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 px-3.5 py-2.5 bg-[#152638] border-b border-[#2b4056]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {owner && <CountryFlag flag={owner.flag} size={20} />}
              <h2 className="font-display font-bold text-base text-[#f6efe1] truncate">
                {city.name}
              </h2>
              {city.isCapital && (
                <Crown className="w-3.5 h-3.5 text-[#f6d279] shrink-0" aria-label="Başkent" />
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#9bb0c4]">
              <span>{owner ? owner.name : 'Bağımsız'}</span>
              <span aria-hidden="true">·</span>
              <span>{statusText}</span>
              {city.isBorderCity && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#fca5a5] font-semibold">Sınır</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{city.isCoastal ? 'Kıyı' : 'İç Bölge'}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Şehir panelini kapat"
            className="w-7 h-7 flex items-center justify-center rounded-md text-[#9bb0c4] hover:text-[#f3ede0] hover:bg-[#1f354c] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Column Tactical Summary Strip */}
        <div className="grid grid-cols-3 divide-x divide-[#24384c] bg-[#0e1b29] border-b border-[#24384c] text-center py-2">
          <div>
            <div className="text-[10.5px] text-[#8fa3b7] flex items-center justify-center gap-1">
              <Castle className="w-3 h-3 text-[#93c5fd]" />
              <span>Garnizon</span>
            </div>
            <div className="font-mono-num text-sm font-bold text-[#f6efe1]" data-testid="city-garrison-total">
              {cityIntel.level === 'full'
                ? garrisonCount
                : cityIntel.level === 'range'
                  ? `~${cityIntel.minUnits}-${cityIntel.maxUnits}`
                  : '?'}
            </div>
          </div>
          <div>
            <div className="text-[10.5px] text-[#8fa3b7] flex items-center justify-center gap-1">
              <Swords className="w-3 h-3 text-[#fde68a]" />
              <span>Saha Ordusu</span>
            </div>
            <div className="font-mono-num text-sm font-bold text-[#fde68a]" data-testid="city-field-total">
              {cityIntel.level === 'full'
                ? fieldArmyCount
                : cityIntel.level === 'range'
                  ? '~'
                  : '?'}
            </div>
          </div>
          <div>
            <div className="text-[10.5px] text-[#8fa3b7]">
              {isPlayerCity ? 'Altın / Bilim' : 'Sur / Nüfus'}
            </div>
            <div className="font-mono-num text-sm font-bold text-[#6ee7b7]">
              {isPlayerCity
                ? `+${income.total} / +${income.science}`
                : cityIntel.level === 'full'
                  ? `Sv.${city.buildings.walls}`
                  : city.population}
            </div>
          </div>
        </div>

        {/* Scrollable Left HQ Body */}
        <div className="flex-1 overflow-y-auto war-scroll p-3 flex flex-col gap-2.5">
          {isPlayerCity ? (
            <>
              {/* Separate Garrison vs Mobile Field Army Split Cards */}
              <div className="p-2.5 rounded-md bg-[#0d1926] border border-[#28405a] flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#bfdbfe] whitespace-nowrap">
                      <Castle className="w-3.5 h-3.5 text-[#60a5fa] shrink-0" />
                      <span>Kale Garnizonu ({garrisonCount})</span>
                    </div>
                    <div className="font-mono-num text-[10px] text-[#93c5fd] mt-0.5">
                      Sur Sv.{city.buildings.walls} (+%{wallDefensePct} savunma)
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={garrisonCount === 0}
                    onClick={() => onTransferTroops(city.id, 'to_field')}
                    data-testid="transfer-to-field-btn"
                    title="Kale içindeki garnizonun yarısını mobil saha ordusuna aktarır"
                    className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                      garrisonCount > 0
                        ? 'bg-[#1a324a] hover:bg-[#234361] border border-[#60a5fa]/50 text-[#e0f2fe] cursor-pointer'
                        : 'bg-[#12202e] border border-[#223548] text-[#5e7388] cursor-not-allowed'
                    }`}
                  >
                    <span>Sahaya Çıkar</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <GarrisonStrip garrison={city.garrison} compact hideEmpty />
              </div>

              <div className="p-2.5 rounded-md bg-[#121e2b] border border-[#d4a853]/35 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#fde68a]">
                    <Swords className="w-3.5 h-3.5 text-[#d4a853]" />
                    <span>Saha Ordusu ({fieldArmyCount})</span>
                  </div>
                  <button
                    type="button"
                    disabled={fieldArmyCount === 0}
                    onClick={() => onTransferTroops(city.id, 'to_garrison')}
                    data-testid="transfer-to-garrison-btn"
                    title="Mobil saha ordusunun yarısını kale surları içine garnizon olarak alır"
                    className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                      fieldArmyCount > 0
                        ? 'bg-[#2a2214] hover:bg-[#3a2f1c] border border-[#d4a853]/50 text-[#fde68a] cursor-pointer'
                        : 'bg-[#12202e] border border-[#223548] text-[#5e7388] cursor-not-allowed'
                    }`}
                  >
                    <ArrowLeftRight className="w-3 h-3" />
                    <span>Garnizona Al</span>
                  </button>
                </div>
                <GarrisonStrip garrison={city.fieldArmy} compact hideEmpty />
              </div>

              {/* Local Happiness & Religion Control */}
              <div className="p-2.5 rounded-md bg-[#0c1723] border border-[#22364a] flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div
                    className="flex items-center gap-1.5 min-w-0"
                    title={
                      happinessInfo
                        ? `Hedef Mutluluk: %${happinessInfo.target} (${happinessInfo.factors.join(' · ')})`
                        : undefined
                    }
                  >
                    <Smile
                      className={`w-3.5 h-3.5 shrink-0 ${
                        cityHappiness >= 70
                          ? 'text-[#6ee7b7]'
                          : cityHappiness >= 45
                            ? 'text-[#fcd34d]'
                            : 'text-[#f87171]'
                      }`}
                    />
                    <span className="text-[#a8bacb]">Mutluluk</span>
                    <span
                      data-testid="city-happiness"
                      className={`font-mono-num font-bold ${
                        cityHappiness >= 70
                          ? 'text-[#6ee7b7]'
                          : cityHappiness >= 45
                            ? 'text-[#fcd34d]'
                            : 'text-[#f87171]'
                      }`}
                    >
                      %{cityHappiness}
                    </span>
                    <span className="font-mono-num text-[10px] text-[#8fa3b7]">
                      (×{happinessMult.toFixed(2)})
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!canRunFestival}
                    onClick={() => onBoostHappiness(city.id)}
                    data-testid="boost-happiness-btn"
                    title="Yerel halkın mutluluğunu +16 artırır, şehir vergi & ticaret gelirini yükseltir"
                    className={`px-2 py-0.5 rounded text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      canRunFestival
                        ? 'bg-[#17352c] hover:bg-[#1f483c] border border-[#34d399]/50 text-[#a7f3d0] cursor-pointer'
                        : 'bg-[#142231] border border-[#24384c] text-[#647a90] cursor-not-allowed'
                    }`}
                  >
                    {festivalCooldownLeft > 0
                      ? `Şenlik (${festivalCooldownLeft}T)`
                      : `Şenlik (${FESTIVAL_COST}A)`}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span style={{ color: cityReligionMeta.color }} className="font-bold">
                      {cityReligionMeta.symbol}
                    </span>
                    <span className="text-[#cbd5e1] font-semibold truncate">
                      {cityReligionMeta.name}
                    </span>
                    {hasReligiousUnrest ? (
                      <span
                        data-testid="religious-unrest-badge"
                        className="text-[10px] font-bold text-[#fca5a5]"
                      >
                        · Huzursuz!
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#6ee7b7]">· Uyumlu</span>
                    )}
                  </div>

                  {hasReligiousUnrest && (
                    <button
                      type="button"
                      disabled={!canAffordCleric}
                      onClick={() => onSendCleric(city.id)}
                      data-testid="send-cleric-btn"
                      title={`Din adamı göndererek şehri ${RELIGION_META[playerNation.religion].name} inancına yaklaştırır`}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        canAffordCleric
                          ? 'bg-[#2c1f13] hover:bg-[#3e2b18] border border-[#f59e0b]/60 text-[#fde68a] cursor-pointer'
                          : 'bg-[#142231] border border-[#24384c] text-[#647a90] cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-3 h-3 text-[#fbbf24]" />
                      <span>Din Adamı ({clericCost}A)</span>
                    </button>
                  )}
                </div>

                {hasReligiousUnrest && (city.conversionProgress ?? 0) > 0 && (
                  <div className="flex items-center gap-2 text-[10px] text-[#fde68a] font-mono-num">
                    <span>Dönüşüm: %{city.conversionProgress}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-[#09131d] overflow-hidden">
                      <div
                        className="h-full bg-[#f59e0b] transition-all duration-200"
                        style={{ width: `${Math.min(100, city.conversionProgress ?? 0)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 2×2 Clear Command Deck Launchers (Opens Wide Bottom-Center Tray) */}
              <div className="flex flex-col gap-1.5 pt-0.5">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8fa3b7] px-0.5">
                  Şehir Komuta Panelleri
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="open-buildings-tray-btn"
                    onClick={() => toggleTray('buildings')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-md border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      activeTray === 'buildings'
                        ? 'bg-[#243d57] border-[#d4a853] text-[#fde68a]'
                        : 'bg-[#152638] hover:bg-[#1c334a] border-[#2c435a] text-[#e6decb]'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#d4a853]" />
                    <span>Binalar</span>
                  </button>

                  <button
                    type="button"
                    data-testid="open-recruit-tray-btn"
                    onClick={() => toggleTray('recruit')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-md border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      activeTray === 'recruit'
                        ? 'bg-[#243d57] border-[#38bdf8] text-[#bae6fd]'
                        : 'bg-[#152638] hover:bg-[#1c334a] border-[#2c435a] text-[#e6decb]'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>Asker &amp; Seviye</span>
                  </button>

                  <button
                    type="button"
                    data-testid="open-expedition-tray-btn"
                    onClick={() => toggleTray('expedition')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-md border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      activeTray === 'expedition'
                        ? 'bg-[#2e1e26] border-[#f87171] text-[#fca5a5]'
                        : 'bg-[#152638] hover:bg-[#1c334a] border-[#2c435a] text-[#e6decb]'
                    }`}
                  >
                    <Swords className="w-3.5 h-3.5 text-[#f87171]" />
                    <span>Sefer &amp; Cephe</span>
                  </button>

                  <button
                    type="button"
                    data-testid="open-city-mercenary-btn"
                    onClick={() => onOpenMercenaries(city.id)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-md border bg-[#221c14] hover:bg-[#31281b] border-[#d4a853]/50 text-[#fde68a] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Coins className="w-3.5 h-3.5 text-[#f59e0b]" />
                    <span>Paralı Asker</span>
                  </button>
                </div>

                {city.isCoastal && (
                  <button
                    type="button"
                    data-testid="open-city-overseas-btn"
                    onClick={() => onOpenExpeditions(city.id, null)}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-[#10293d] hover:bg-[#173954] border border-[#06b6d4]/55 text-[#cffafe] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Ship className="w-3.5 h-3.5 text-[#22d3ee]" />
                    <span>
                      Deniz Aşırı Sefer Planla (Liman Sv.{city.buildings.port})
                    </span>
                  </button>
                )}
              </div>

              {/* Compact City Income & Production Breakdown */}
              <div className="p-2.5 rounded-md bg-[#0e1a27] border border-[#223548] text-[11px] font-mono-num text-[#a8bacb] flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="whitespace-nowrap">Vergi / Sanayi / Turizm</span>
                  <span className="text-[#6ee7b7] font-semibold whitespace-nowrap">
                    +{income.tax} / +{income.civFactory} / +{income.tourism}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="whitespace-nowrap">Çelik / Ar-Ge Bilim</span>
                  <span className="text-[#7dd3fc] font-semibold whitespace-nowrap">
                    +{income.steel} Çelik · +{income.science} Bilim
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="whitespace-nowrap">Şehir İnsan Gücü</span>
                  <span className="text-[#f6efe1] font-semibold whitespace-nowrap">
                    {city.manpower} / {city.maxManpower}
                  </span>
                </div>
              </div>
            </>
          ) : (
            /* ── FOREIGN / NEUTRAL CITY INTEL & ACTIONS ── */
            <>
              {owner && (
                <div className="p-2.5 rounded bg-[#132436] border border-[#253a4f] text-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#fde68a] truncate">{owner.buff.name}</span>
                    <span
                      className="text-[10.5px] font-semibold shrink-0"
                      style={{ color: cityReligionMeta.color }}
                    >
                      {cityReligionMeta.symbol} {cityReligionMeta.name}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#9bb0c4]">{owner.buff.summary}</div>
                </div>
              )}

              {/* Intelligence Status & Separate Garrison / Field Army Breakdown */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[#7dd3fc] flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>İstihbarat: {cityIntel.sourceLabel}</span>
                  </h3>
                  {cityIntel.expiresTurn && (
                    <span className="font-mono-num text-[10px] text-[#7dd3fc]">
                      Tur {cityIntel.expiresTurn}&apos;e kadar
                    </span>
                  )}
                </div>

                {cityIntel.level === 'full' ? (
                  <div className="flex flex-col gap-1.5">
                    <div className="p-2 rounded bg-[#0d1a28] border border-[#253c54]">
                      <div className="text-[10.5px] font-bold text-[#93c5fd] mb-1">
                        Kale Garnizonu ({garrisonCount}) · Sur Sv.{city.buildings.walls} (+%{wallDefensePct})
                      </div>
                      <GarrisonStrip garrison={city.garrison} compact hideEmpty />
                    </div>
                    <div className="p-2 rounded bg-[#121e2b] border border-[#d4a853]/30">
                      <div className="text-[10.5px] font-bold text-[#fde68a] mb-1">
                        Saha Ordusu ({fieldArmyCount})
                      </div>
                      <GarrisonStrip garrison={city.fieldArmy} compact hideEmpty />
                    </div>
                  </div>
                ) : cityIntel.level === 'range' ? (
                  <div className="p-2.5 rounded-md bg-[#142435] border border-[#d4a853]/35 text-xs flex flex-col gap-1">
                    <div className="font-semibold text-[#fde68a] font-mono-num">
                      Tahmini Toplam Kuvvet: ~{cityIntel.minUnits}–{cityIntel.maxUnits} Birlik
                    </div>
                    <p className="text-[11px] text-[#9bb0c4] leading-snug">
                      Garnizon ve saha ordusunu net görmek için casus gönder, sınırda Üs Sv.3 kur veya Yörünge Radarı araştır.
                    </p>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-md bg-[#111f2e] border border-[#2c435a] text-xs flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 font-semibold text-[#cbd5e1]">
                      <HelpCircle className="w-4 h-4 text-[#94a3b8]" />
                      <span>Asker Sayısı Gizli (?)</span>
                    </div>
                    <p className="text-[11px] text-[#8fa3b7] leading-snug">
                      Casus göndererek, sınır keşfi başlatarak veya Yörünge Radarı ile açığa çıkarabilirsin.
                    </p>
                  </div>
                )}
              </div>

              {isNukedRecently && (
                <div className="p-2 rounded bg-[#2b1a0c] border border-[#f59e0b]/60 text-[11px] flex items-center gap-2 text-[#fde68a]">
                  <Radiation className="w-4 h-4 text-[#fbbf24] shrink-0" />
                  <span>Nükleer Serpinti (Tur {city.nukedTurn}) — Tahkimat ağır hasarlı.</span>
                </div>
              )}

              {/* Active Intelligence Actions */}
              <div className="p-2.5 rounded-md bg-[#0e1c2b] border border-[#38bdf8]/35 flex flex-col gap-1.5">
                <button
                  type="button"
                  disabled={!canAffordSpy}
                  onClick={() => onSendSpy(city.id)}
                  aria-label={`${city.name} şehrine casus gönder (${spyCost} altın)`}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-semibold transition-colors ${
                    canAffordSpy
                      ? 'bg-[#17354d] hover:bg-[#1f4766] border border-[#38bdf8]/55 text-[#e0f2fe] cursor-pointer'
                      : 'bg-[#142231] border border-[#24384c] text-[#647a90] cursor-not-allowed'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>Casus ({SPY_DURATION_TURNS}T Kesin)</span>
                  </span>
                  <span className="font-mono-num text-[#fde68a]">{spyCost}A</span>
                </button>

                {owner && (
                  <button
                    type="button"
                    disabled={!canAffordRecon}
                    onClick={() => onLaunchRecon(owner.id)}
                    aria-label={`${owner.name} sınır keşfi başlat (${reconCost} altın)`}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-semibold transition-colors ${
                      canAffordRecon
                        ? 'bg-[#162d42] hover:bg-[#1e3d59] border border-[#d4a853]/45 text-[#f3ede0] cursor-pointer'
                        : 'bg-[#142231] border border-[#24384c] text-[#647a90] cursor-not-allowed'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Radar className="w-3.5 h-3.5 text-[#d4a853] shrink-0" />
                      <span className="truncate">{owner.name} Sınır Keşfi ({BORDER_RECON_DURATION_TURNS}T)</span>
                    </span>
                    <span className="font-mono-num text-[#fde68a] shrink-0">{reconCost}A</span>
                  </button>
                )}
              </div>

              {/* Overseas Amphibious Expedition Shortcut for Coastal Foreign Cities */}
              {city.isCoastal && (
                <button
                  type="button"
                  data-testid="foreign-overseas-attack-btn"
                  onClick={() => onOpenExpeditions(null, city.id)}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-[#10293d] hover:bg-[#173954] border border-[#06b6d4]/60 text-[#cffafe] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Ship className="w-4 h-4 text-[#22d3ee]" />
                  <span>Deniz Aşırı Çıkarma Planla</span>
                </button>
              )}

              {/* Adjacent Player Cities Direct Assault */}
              {adjacentPlayerCities.length > 0 && (
                <div className="flex flex-col gap-1.5 border-t border-[#24384c] pt-2.5">
                  <div className="text-[11px] font-bold text-[#fca5a5]">
                    Komşu Şehirlerinden Taarruz
                  </div>
                  {adjacentPlayerCities.map(({ route, city: adj }) => (
                    <button
                      key={adj.id}
                      type="button"
                      onClick={() => onOpenAttackPlanner(adj.id, city.id)}
                      className="flex items-center justify-between px-2.5 py-2 rounded-md bg-[#231920] hover:bg-[#31212b] border border-[#ef4444]/45 text-xs text-[#f3ede0] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        {route.type === 'sea' && <Anchor className="w-3.5 h-3.5 text-[#60a5fa] shrink-0" />}
                        <span className="truncate">
                          {adj.name} (Saha {getCityFieldArmyCount(adj)} / Garn {getCityGarrisonCount(adj)})
                        </span>
                      </span>
                      <span className="flex items-center gap-1 text-[#fca5a5] font-semibold shrink-0 ml-1">
                        Taarruz <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Nuclear Strike Card */}
              <div className="p-2.5 rounded-md bg-[#1d1711] border border-[#f59e0b]/45 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#fde68a] flex items-center gap-1.5">
                    <Radiation className="w-3.5 h-3.5 text-[#f59e0b]" />
                    <span>Nükleer Kuvvetler</span>
                  </span>
                  <span className="font-mono-num text-[11px] font-bold text-[#fbbf24]">
                    {playerNation.nukes} Başlık
                  </span>
                </div>
                {nukeCheck?.allowed ? (
                  confirmNuke ? (
                    <div className="flex flex-col gap-1.5">
                      <p className="text-[11px] text-[#fca5a5] leading-snug">
                        <strong>{city.name}</strong> hedefine 1 Nükleer Başlık fırlatılacak!
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmNuke(false);
                            onLaunchNuclearStrike(city.id);
                          }}
                          className="flex-1 py-1.5 px-2 rounded bg-[#b91c1c] hover:bg-[#dc2626] text-white text-xs font-bold cursor-pointer"
                        >
                          Fırlatmayı Onayla
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmNuke(false)}
                          className="py-1.5 px-2.5 rounded bg-[#233244] hover:bg-[#2d4057] text-[#d5e0ea] text-xs font-semibold cursor-pointer"
                        >
                          Vazgeç
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmNuke(true)}
                      aria-label={`${city.name} şehrine nükleer saldırı başlat`}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0d1824] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Radiation className="w-3.5 h-3.5" />
                      <span>Nükleer Saldırı (1 Başlık)</span>
                    </button>
                  )
                ) : (
                  <div className="flex items-center justify-between gap-2 text-[10.5px] text-[#b8c6d4]">
                    <span className="leading-snug">{nukeCheck?.reason}</span>
                    <button
                      type="button"
                      onClick={onOpenTechTree}
                      className="px-2 py-1 rounded bg-[#272219] hover:bg-[#362e20] border border-[#f59e0b]/45 text-[#fde68a] font-semibold shrink-0 cursor-pointer"
                    >
                      Ar-Ge
                    </button>
                  </div>
                )}
              </div>

              {/* Buy Foreign City with Gold */}
              {owner && purchaseOffer && (
                <div className="p-2.5 rounded-md bg-[#122620] border border-[#34d399]/40 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#a7f3d0] flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 text-[#34d399]" />
                      <span>Altınla Satın Al</span>
                    </span>
                    {purchaseOffer.price > 0 && (
                      <span className="font-mono-num text-[11px] font-bold text-[#fde68a]">
                        {purchaseOffer.price}A · %{purchaseOffer.acceptanceChance}
                      </span>
                    )}
                  </div>
                  {purchaseOffer.allowed ? (
                    <button
                      type="button"
                      data-testid="buy-city-btn"
                      onClick={() => onProposeBuyCity(city.id)}
                      className="w-full py-1.5 px-2.5 rounded bg-[#10b981] hover:bg-[#34d399] text-[#081a14] text-xs font-bold transition-colors cursor-pointer"
                    >
                      Teklif Gönder ({purchaseOffer.price}A · %{purchaseOffer.acceptanceChance})
                    </button>
                  ) : (
                    <div className="text-[10.5px] text-[#9bb0c4] leading-snug">
                      {purchaseOffer.reason}
                    </div>
                  )}
                </div>
              )}

              {owner && (
                <button
                  type="button"
                  onClick={() => onOpenDiplomacy(owner.id)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-[#182c40] hover:bg-[#213b54] border border-[#d4a853]/50 text-[#f3ede0] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Handshake className="w-3.5 h-3.5 text-[#d4a853]" />
                  <span>{owner.name} Diplomasisi</span>
                </button>
              )}
            </>
          )}
        </div>
      </aside>

      {/* ── WIDE BOTTOM-CENTER COMMAND DECK (Multi-Column, Zero Right-Edge Clutter) ── */}
      {isPlayerCity && activeTray !== null && (
        <section
          data-testid="city-bottom-tray"
          aria-label={`${city.name} geniş yönetim masası`}
          className="pointer-events-auto fixed bottom-[66px] left-[356px] right-[68px] z-20 max-h-[348px] flex flex-col bg-[#101e2d]/98 border border-[#d4a853]/45 rounded-lg shadow-2xl overflow-hidden"
        >
          {/* Tray Header Bar with Quick Mode Switcher */}
          <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[#152638] border-b border-[#2b4056]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display font-bold text-sm text-[#f6efe1] whitespace-nowrap">
                {city.name}
              </span>
              <span aria-hidden="true" className="text-[#4a6278]">
                ·
              </span>
              <div role="tablist" aria-label="Geniş şehir yönetim sekmeleri" className="flex items-center gap-1">
                {(
                  [
                    { id: 'buildings', label: 'Binalar', icon: Building2 },
                    { id: 'recruit', label: 'Asker & Seviye', icon: Users },
                    { id: 'expedition', label: 'Sefer & Cephe', icon: Swords },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = activeTray === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveTray(id);
                        if (id !== 'expedition') onHoverTarget(null);
                      }}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#223b54] text-[#fde68a] border border-[#d4a853]/50'
                          : 'text-[#9bb0c4] hover:text-[#f6efe1] hover:bg-[#1a2f44] border border-transparent'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {activeTray === 'buildings' && (
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'all', label: 'Tümü' },
                      { id: 'industry', label: 'Sanayi & Ar-Ge' },
                      { id: 'military', label: 'Askerî & Hava' },
                      { id: 'economy', label: 'Ticaret & Liman' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setBuildingCategory(cat.id)}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        buildingCategory === cat.id
                          ? 'bg-[#d4a853] text-[#0d1824]'
                          : 'bg-[#0e1b29] text-[#9bb0c4] hover:text-[#f6efe1]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}

              {activeTray === 'recruit' && (
                <div className="flex items-center gap-2 text-xs">
                  <div className="flex items-center bg-[#0c1723] p-0.5 rounded border border-[#283e54]">
                    <button
                      type="button"
                      onClick={() => setRecruitPool('field')}
                      data-testid="recruit-pool-field"
                      className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        recruitPool === 'field'
                          ? 'bg-[#d4a853] text-[#0d1824]'
                          : 'text-[#9bb0c4] hover:text-[#f6efe1]'
                      }`}
                    >
                      Saha Ordusuna Bas
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecruitPool('garrison')}
                      data-testid="recruit-pool-garrison"
                      className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        recruitPool === 'garrison'
                          ? 'bg-[#38bdf8] text-[#081522]'
                          : 'text-[#9bb0c4] hover:text-[#f6efe1]'
                      }`}
                    >
                      Kale Garnizonuna Bas
                    </button>
                  </div>
                  <span className="font-mono-num text-[11px] text-[#cbd5e1] whitespace-nowrap">
                    İnsan: <strong>{city.manpower}/{city.maxManpower}</strong> · Çelik: <strong>{Math.round(playerNation.steel ?? 0)}</strong>
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveTray(null);
                  onHoverTarget(null);
                }}
                aria-label="Alt yönetim masasını kapat"
                className="w-7 h-7 flex items-center justify-center rounded-md text-[#9bb0c4] hover:text-[#f3ede0] hover:bg-[#1f354c] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Wide Tray Content Body */}
          <div className="flex-1 overflow-y-auto war-scroll p-3">
            {/* TRAY 1: WIDE MULTI-COLUMN BUILDINGS */}
            {activeTray === 'buildings' && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {filteredBuildings.map((bType) => {
                  const def = BUILDING_DEFINITIONS[bType];
                  const level = city.buildings[bType] ?? 0;
                  const check = canUpgradeBuilding(state, city, bType);
                  const isMax = level >= def.maxLevel;
                  const unavailableCoastal = def.coastalOnly && !city.isCoastal;
                  const missingTechId =
                    def.requiredTech && !playerNation.unlockedTechs.includes(def.requiredTech)
                      ? def.requiredTech
                      : null;
                  const isUnique = bType === 'unique' && owner;
                  const isResearchLab = bType === 'research_lab';
                  const isReactor = bType === 'reactor';

                  const displayName = isUnique ? owner.uniqueBuilding.name : def.name;
                  const currentBuff = getBuildingProgressiveSummary(bType, level, owner ?? undefined);
                  const nextBuff = !isMax
                    ? getBuildingProgressiveSummary(bType, level + 1, owner ?? undefined)
                    : null;

                  return (
                    <div
                      key={bType}
                      data-building-card={bType}
                      className={`p-2.5 rounded-md border flex flex-col justify-between gap-2 ${
                        isResearchLab
                          ? 'bg-[#102536] border-[#38bdf8]/45'
                          : isReactor
                            ? 'bg-[#1c1a15] border-[#f59e0b]/45'
                            : isUnique
                              ? 'bg-[#12263a] border-[#38bdf8]/45'
                              : 'bg-[#142435] border-[#253a4f]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <div className="mt-0.5 shrink-0">{getBuildingIcon(bType)}</div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-[#f6efe1]">{displayName}</span>
                              <span className="font-mono-num text-[11px] font-bold text-[#d4a853]">
                                Sv.{level}/{def.maxLevel}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#9bb0c4] leading-snug mt-0.5">
                              {unavailableCoastal
                                ? 'İç bölge — kıyı şehri gerekir.'
                                : missingTechId
                                  ? `Gereksinim: ${TECH_BY_ID[missingTechId].name}`
                                  : def.shortEffect}
                            </p>
                          </div>
                        </div>

                        {missingTechId ? (
                          <button
                            type="button"
                            onClick={onOpenTechTree}
                            className="px-2 py-1 rounded text-[10.5px] font-bold bg-[#242117] hover:bg-[#332d1e] border border-[#f59e0b]/50 text-[#fde68a] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Ar-Ge
                          </button>
                        ) : !unavailableCoastal ? (
                          <button
                            type="button"
                            disabled={!check.allowed}
                            onClick={() => onUpgradeBuilding(city.id, bType)}
                            aria-label={`${displayName} yükselt (${check.cost} altın)`}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                              isMax
                                ? 'bg-[#1a2d40] text-[#6ee7b7] cursor-default'
                                : check.allowed
                                  ? isReactor
                                    ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0d1824] cursor-pointer'
                                    : isResearchLab
                                      ? 'bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#091521] cursor-pointer'
                                      : 'bg-[#d4a853] hover:bg-[#e3ba68] text-[#0d1824] cursor-pointer'
                                  : 'bg-[#1a2b3d] text-[#6d8296] cursor-not-allowed'
                            }`}
                          >
                            {isMax ? 'Azami' : `${check.cost}A`}
                          </button>
                        ) : null}
                      </div>

                      {!unavailableCoastal && !missingTechId && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono-num border-t border-[#203347] pt-1.5">
                          {level > 0 && <span className="text-[#a8bacb]">Şimdi: {currentBuff}</span>}
                          {nextBuff && (
                            <span className="text-[#6ee7b7] font-semibold">
                              {level > 0 ? '→ ' : ''}Sv.{level + 1}: {nextBuff}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TRAY 2: WIDE 7-CLASS RECRUITMENT + UNIT LEVEL MODERNIZATION */}
            {activeTray === 'recruit' && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {RECRUITABLE_UNIT_ORDER.map((uType) => {
                  const def = UNIT_DEFINITIONS[uType];
                  const meta = UNIT_VISUAL_META[uType];
                  const unitCost = getUnitRecruitCost(
                    uType,
                    owner ?? undefined,
                    playerFactories.milFactories
                  );
                  const unitLv = playerNation.unitLevels?.[uType] ?? 1;
                  const lvMult = getUnitLevelMultiplier(playerNation, uType);
                  const effAtk = Math.round(def.attack * lvMult);
                  const effDef = Math.round(def.defense * lvMult);
                  const check1 = canRecruitUnit(state, city, uType, 1);
                  const check3 = canRecruitUnit(state, city, uType, 3);
                  const upgCheck = canUpgradeUnitLevel(state, state.playerNationId, uType);
                  const nextLvMult =
                    unitLv < MAX_UNIT_LEVEL ? UNIT_LEVEL_MULT_BY_LV[unitLv + 1] : null;
                  const missingTech =
                    def.requiredTech && !playerNation.unlockedTechs.includes(def.requiredTech)
                      ? def.requiredTech
                      : null;

                  const poolCount =
                    recruitPool === 'field'
                      ? city.fieldArmy[uType] ?? 0
                      : city.garrison[uType] ?? 0;

                  return (
                    <div
                      key={uType}
                      data-recruit-card={uType}
                      className="p-2.5 rounded-md bg-[#142435] border border-[#263d54] flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <UnitEmblem type={uType} size={22} className="shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-[#f6efe1] truncate">
                                {def.name}
                              </span>
                              <span className="font-mono-num text-[10px] font-bold text-[#38bdf8]">
                                Sv.{unitLv}
                              </span>
                            </div>
                            <div className="text-[10px] text-[#9bb0c4] truncate">{meta.bestFor}</div>
                          </div>
                        </div>
                        <span className="font-mono-num text-[11px] font-bold text-[#fde68a] shrink-0">
                          {poolCount} ad.
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10.5px] font-mono-num text-[#cbd5e1] bg-[#0e1b29] px-2 py-1 rounded">
                        <span>
                          Sld <strong className="text-[#fca5a5]">{effAtk}</strong> · Svn{' '}
                          <strong className="text-[#93c5fd]">{effDef}</strong>
                        </span>
                        <span className="text-[#fde68a]">
                          {unitCost}A{def.steelCost > 0 ? ` · ${def.steelCost}Ç` : ''}
                        </span>
                      </div>

                      {/* Recruit Actions */}
                      <div className="flex items-center gap-1.5">
                        {missingTech ? (
                          <button
                            type="button"
                            onClick={onOpenTechTree}
                            className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-[#242117] hover:bg-[#332d1e] border border-[#f59e0b]/50 text-[#fde68a] text-[11px] font-bold cursor-pointer"
                          >
                            <Lock className="w-3 h-3" />
                            <span className="truncate">Ar-Ge: {TECH_BY_ID[missingTech].name}</span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={!check1.allowed}
                              onClick={() => onRecruitUnit(city.id, uType, 1, recruitPool)}
                              title={check1.reason}
                              className={`flex-1 py-1.5 px-2 rounded text-[11px] font-bold transition-colors whitespace-nowrap ${
                                check1.allowed
                                  ? 'bg-[#d4a853] hover:bg-[#e3ba68] text-[#0d1824] cursor-pointer'
                                  : 'bg-[#1a2b3d] text-[#6d8296] cursor-not-allowed'
                              }`}
                            >
                              {check1.allowed ? '+1 Bas' : check1.reason ?? 'Kilitli'}
                            </button>
                            <button
                              type="button"
                              disabled={!check3.allowed}
                              onClick={() => onRecruitUnit(city.id, uType, 3, recruitPool)}
                              className={`px-2.5 py-1.5 rounded text-[11px] font-bold transition-colors whitespace-nowrap ${
                                check3.allowed
                                  ? 'bg-[#213a52] hover:bg-[#2c4d6c] border border-[#d4a853]/50 text-[#fde68a] cursor-pointer'
                                  : 'bg-[#152434] text-[#5e7388] cursor-not-allowed'
                              }`}
                            >
                              +3
                            </button>
                          </>
                        )}
                      </div>

                      {/* Independent Unit Level Modernization Row */}
                      <button
                        type="button"
                        disabled={!upgCheck.allowed}
                        onClick={() => onUpgradeUnitLevel(uType)}
                        title={
                          upgCheck.allowed && nextLvMult
                            ? `Tüm ${def.name} birliklerini Sv.${unitLv + 1} (×${nextLvMult.toFixed(2)} güç) yapar`
                            : upgCheck.reason
                        }
                        className={`w-full flex items-center justify-between px-2 py-1 rounded text-[10.5px] font-semibold transition-colors ${
                          unitLv >= MAX_UNIT_LEVEL
                            ? 'bg-[#142d27] text-[#6ee7b7] cursor-default'
                            : upgCheck.allowed
                              ? 'bg-[#132b40] hover:bg-[#1a3c59] border border-[#38bdf8]/45 text-[#bae6fd] cursor-pointer'
                              : 'bg-[#0f1c2a] border border-[#1f3245] text-[#647a90] cursor-not-allowed'
                        }`}
                      >
                        <span className="flex items-center gap-1">
                          <ArrowUpCircle className="w-3 h-3" />
                          <span>
                            {unitLv >= MAX_UNIT_LEVEL ? 'Azami Seviye' : `Modernize Sv.${unitLv + 1}`}
                          </span>
                        </span>
                        {unitLv < MAX_UNIT_LEVEL && (
                          <span className="font-mono-num">
                            {upgCheck.goldCost}A · {upgCheck.steelCost}Ç
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TRAY 3: FRONTIER & OVERSEAS EXPEDITIONS */}
            {activeTray === 'expedition' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                {/* Direct Adjacent Land & Sea Targets (7 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#f6efe1]">
                      Doğrudan Komşu Rotalar (1 Tur)
                    </span>
                    <span className="font-mono-num text-[11px] text-[#7dd3fc]">
                      Tur Hareketi: {remainingActions}/{maxActions}
                    </span>
                  </div>

                  {sortedRoutes.length === 0 ? (
                    <div className="p-3 rounded bg-[#0e1b29] text-xs text-[#8fa3b7]">
                      Komşu rota bulunamadı.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {sortedRoutes.map((route) => {
                        const dest = state.cities[route.targetId];
                        if (!dest) return null;
                        const isFriendly = dest.ownerId === state.playerNationId;
                        const destOwner =
                          dest.ownerId === 'neutral' ? null : state.nations[dest.ownerId];
                        const destIntel = getCityIntel(state, dest.id);
                        const routeCheck = canDispatchToCity(state, city.id, dest.id);

                        return (
                          <div
                            key={dest.id}
                            onMouseEnter={() => onHoverTarget(dest.id)}
                            onMouseLeave={() => onHoverTarget(null)}
                            className={`p-2.5 rounded-md border flex flex-col justify-between gap-2 ${
                              isFriendly
                                ? 'bg-[#122634] border-[#29465e]'
                                : 'bg-[#211820] border-[#ef4444]/40'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  {destOwner && <CountryFlag flag={destOwner.flag} size={15} />}
                                  <span className="text-xs font-bold text-[#f6efe1] truncate">
                                    {dest.name}
                                  </span>
                                </div>
                                <div className="text-[10.5px] text-[#9bb0c4] flex items-center gap-1.5 mt-0.5">
                                  {route.type === 'sea' ? (
                                    <span className="text-[#60a5fa] flex items-center gap-0.5">
                                      <Anchor className="w-3 h-3" /> Deniz
                                    </span>
                                  ) : (
                                    <span>Kara Sınırı</span>
                                  )}
                                  <span>·</span>
                                  <span className="font-mono-num">
                                    {destIntel.level === 'full'
                                      ? `Garn ${getCityGarrisonCount(dest)} / Saha ${getCityFieldArmyCount(dest)}`
                                      : destIntel.level === 'range'
                                        ? `~${destIntel.minUnits}-${destIntel.maxUnits}`
                                        : '?'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {isFriendly ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={!routeCheck.allowed || (fieldArmyCount === 0 && garrisonCount === 0)}
                                  onClick={() => openFriendlyReinforce(dest.id)}
                                  className={`flex-1 py-1 px-2 rounded text-[11px] font-bold transition-colors ${
                                    routeCheck.allowed && (fieldArmyCount > 0 || garrisonCount > 0)
                                      ? 'bg-[#1b3b54] hover:bg-[#234d6d] text-[#e0f2fe] cursor-pointer'
                                      : 'bg-[#142230] text-[#5e7388] cursor-not-allowed'
                                  }`}
                                >
                                  Takviye Gönder
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onSelectCity(dest.id)}
                                  className="px-2 py-1 rounded bg-[#0e1b29] hover:bg-[#192f44] text-[10.5px] text-[#9bb0c4] cursor-pointer"
                                >
                                  Seç
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onOpenAttackPlanner(city.id, dest.id)}
                                className="w-full py-1.5 px-2.5 rounded bg-[#b91c1c] hover:bg-[#dc2626] text-white text-[11px] font-bold transition-colors cursor-pointer flex items-center justify-center gap-1"
                              >
                                <Swords className="w-3 h-3" />
                                <span>Taarruz Ekranını Aç</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Right Column (5 cols): Quick Friendly Reinforce Panel OR Overseas Naval Expedition Card */}
                <div className="lg:col-span-5 flex flex-col gap-2.5">
                  {reinforceTargetId && state.cities[reinforceTargetId] ? (
                    <div className="p-3 rounded-md bg-[#112436] border border-[#38bdf8]/50 flex flex-col gap-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#bae6fd]">
                          {state.cities[reinforceTargetId].name} Takviye Sevki
                        </span>
                        <button
                          type="button"
                          onClick={() => setReinforceTargetId(null)}
                          className="text-[11px] text-[#9bb0c4] hover:text-white cursor-pointer"
                        >
                          Vazgeç
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {UNIT_ORDER.filter((u) => (combinedArmy[u] ?? 0) > 0).map((u) => {
                          const maxAvail = combinedArmy[u] ?? 0;
                          const val = reinforceArmy[u] ?? 0;
                          return (
                            <div
                              key={u}
                              className="flex items-center justify-between px-2 py-1 rounded bg-[#0c1723] border border-[#23384d] text-[11px]"
                            >
                              <span className="flex items-center gap-1 truncate">
                                <UnitEmblem type={u} size={14} />
                                <span className="truncate text-[#e2e8f0]">
                                  {UNIT_VISUAL_META[u].shortName}
                                </span>
                              </span>
                              <div className="flex items-center gap-1 font-mono-num">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReinforceArmy((p) => ({
                                      ...p,
                                      [u]: Math.max(0, (p[u] ?? 0) - 1),
                                    }))
                                  }
                                  className="w-5 h-5 rounded bg-[#1a2e42] text-white cursor-pointer"
                                >
                                  -
                                </button>
                                <span className="w-5 text-center font-bold text-[#fde68a]">{val}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReinforceArmy((p) => ({
                                      ...p,
                                      [u]: Math.min(maxAvail, (p[u] ?? 0) + 1),
                                    }))
                                  }
                                  className="w-5 h-5 rounded bg-[#1a2e42] text-white cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        disabled={totalUnits(reinforceArmy) === 0 || remainingActions <= 0}
                        onClick={() => {
                          onDispatch(city.id, reinforceTargetId, reinforceArmy, false);
                          setReinforceTargetId(null);
                          setReinforceArmy(emptyArmy());
                        }}
                        className={`w-full py-1.5 rounded text-xs font-bold transition-colors ${
                          totalUnits(reinforceArmy) > 0 && remainingActions > 0
                            ? 'bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#081522] cursor-pointer'
                            : 'bg-[#1a2b3d] text-[#647a90] cursor-not-allowed'
                        }`}
                      >
                        {totalUnits(reinforceArmy)} Birliği Sevk Et (1 Hareket)
                      </button>
                    </div>
                  ) : (
                    <div className="p-3 rounded-md bg-[#0e2233] border border-[#06b6d4]/45 flex flex-col justify-between gap-2.5 h-full">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#cffafe] flex items-center gap-1.5">
                            <Ship className="w-4 h-4 text-[#22d3ee]" />
                            <span>Deniz Aşırı Seferler (Çok Turlu)</span>
                          </span>
                          <span className="font-mono-num text-[11px] font-bold text-[#67e8f9]">
                            {activePlayerExpeditions.length}/{maxExpeditions} Filo
                          </span>
                        </div>
                        <p className="text-[11px] text-[#9bb0c4] leading-relaxed">
                          Liman Sv.1+ bulunan kıyı şehirlerinden dünyanın herhangi bir kıyı şehrine mesafeye bağlı (1–6 tur) deniz aşırı donanma ve amfibi çıkarma seferi başlatabilirsin.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenExpeditions(city.isCoastal ? city.id : null, null)}
                        className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-[#0891b2] hover:bg-[#06b6d4] text-[#051821] text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>
                          {city.isCoastal
                            ? `${city.name} Limanından Deniz Aşırı Sefer Aç`
                            : 'Deniz Aşırı Seferler Masasını Aç'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
};
