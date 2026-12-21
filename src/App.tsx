import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Handshake,
  Landmark,
  ScrollText,
  Ship,
  Swords,
} from 'lucide-react';
import {
  ArmyComposition,
  BattleReport,
  BuildingType,
  DifficultyLevel,
  GameState,
  MapAnimation,
  MercenaryContractId,
  TechId,
  UnitType,
} from './game/types';
import {
  boostCityHappiness,
  breakAlliance,
  calculateNationBudget,
  callAllyToWar,
  cancelResearchTech,
  createInitialGameState,
  declareWar,
  dismissMercenaries,
  endTurn,
  executeDispatch,
  getCityIntel,
  hireMercenaryContract,
  launchBorderRecon,
  launchNuclearStrike,
  launchOverseasExpedition,
  proposeAlliance,
  proposeBuyCity,
  proposePeaceTreaty,
  proposeTradePact,
  recallOverseasExpedition,
  recruitUnits,
  respondToProposal,
  sendClericToCity,
  sendDiplomaticGift,
  sendSpyToCity,
  setNationTaxRate,
  startResearchTech,
  transferCityTroops,
  upgradeCityBuilding,
  upgradeUnitLevel,
} from './game/rules';
import { getMaxResearchSlots } from './game/techTree';
import { warAudio } from './game/audio';
import { WorldMap } from './components/WorldMap';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { CityDrawer } from './components/CityDrawer';
import { AttackScreenModal } from './components/AttackScreenModal';
import { DiplomacyModal } from './components/DiplomacyModal';
import { TechTreeModal } from './components/TechTreeModal';
import { TaxPopover } from './components/TaxPopover';
import { GuideModal } from './components/GuideModal';
import { MercenaryModal } from './components/MercenaryModal';
import { ExpeditionsModal } from './components/ExpeditionsModal';
import {
  BattleReportModal,
  GameOverModal,
  NuclearStrikeModal,
  PauseModal,
} from './components/Modals';
import { DesktopOnlyGuard } from './components/DesktopOnlyGuard';

const SAVE_STORAGE_KEY = 'hukumdar_save_v7';

function parseSavedState(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as GameState;
    const sampleCity = parsed?.cities ? Object.values(parsed.cities)[0] : null;
    if (
      parsed &&
      typeof parsed.turn === 'number' &&
      typeof parsed.difficulty === 'string' &&
      typeof parsed.actionsUsedThisTurn === 'number' &&
      Array.isArray(parsed.expeditions) &&
      typeof parsed.mercenariesHiredThisTurn === 'number' &&
      parsed.nations &&
      parsed.cities &&
      sampleCity &&
      typeof sampleCity.fieldArmy === 'object' &&
      parsed.nations[parsed.playerNationId] &&
      typeof parsed.nations[parsed.playerNationId].steel === 'number' &&
      typeof parsed.nations[parsed.playerNationId].unitLevels === 'object' &&
      Array.isArray(parsed.nations[parsed.playerNationId].unlockedTechs) &&
      Array.isArray(parsed.nations[parsed.playerNationId].activeResearch) &&
      typeof parsed.intel === 'object'
    ) {
      return {
        ...parsed,
        screen: 'playing',
        lastBattleReport: null,
        enemyTurnAttacks: [],
        lastNuclearReport: null,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function loadSavedState(): GameState | null {
  try {
    return parseSavedState(window.localStorage.getItem(SAVE_STORAGE_KEY));
  } catch {
    return null;
  }
}

function saveGameState(state: GameState) {
  try {
    if (state.screen === 'playing' || state.screen === 'paused') {
      const serialized = JSON.stringify(state);
      window.localStorage.setItem(SAVE_STORAGE_KEY, serialized);
      window.hukumdarDesktop?.writeSave(serialized).catch(() => {});
    }
  } catch {
    // Ignore storage quota issues
  }
}

export default function App() {
  const isDesktop = Boolean(
    typeof window !== 'undefined' && window.hukumdarDesktop?.isDesktop
  );

  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [titleNationId, setTitleNationId] = useState('792');
  const [titleDifficulty, setTitleDifficulty] = useState<DifficultyLevel>('normal');
  const [titleMaxTurns, setTitleMaxTurns] = useState<number | null>(100);
  const [hasSavedGame, setHasSavedGame] = useState<boolean>(() => Boolean(loadSavedState()));

  // Hydrate Windows AppData backup save when localStorage is empty
  useEffect(() => {
    if (!window.hukumdarDesktop?.readSave) return;
    if (loadSavedState()) return;
    window.hukumdarDesktop
      .readSave()
      .then((raw) => {
        if (!raw) return;
        const parsed = parseSavedState(raw);
        if (parsed) {
          window.localStorage.setItem(SAVE_STORAGE_KEY, raw);
          setHasSavedGame(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    window.hukumdarDesktop?.toggleFullscreen().catch(() => {});
  }, []);

  const handleQuitDesktop = useCallback(() => {
    window.hukumdarDesktop?.quitApp().catch(() => {});
  }, []);

  const [state, setState] = useState<GameState>(() =>
    createInitialGameState('792', autostart ? 'playing' : 'title', {
      difficulty: 'normal',
      maxTurns: 100,
    })
  );

  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [preselectedTargetId, setPreselectedTargetId] = useState<string | null>(null);
  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);
  const [attackPlan, setAttackPlan] = useState<{
    fromCityId: string;
    targetCityId: string;
  } | null>(null);
  const [enemyAttackQueue, setEnemyAttackQueue] = useState<BattleReport[]>([]);
  const [taxOpen, setTaxOpen] = useState(false);
  const [techOpen, setTechOpen] = useState(false);
  const [diplomacyOpen, setDiplomacyOpen] = useState(false);
  const [diplomacyFocusId, setDiplomacyFocusId] = useState<string | null>(null);
  const [mercenaryModalCityId, setMercenaryModalCityId] = useState<string | null | undefined>(
    undefined
  );
  const [expeditionsModal, setExpeditionsModal] = useState<{
    fromCityId?: string | null;
    targetCityId?: string | null;
  } | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [chronicleExpanded, setChronicleExpanded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [animations, setAnimations] = useState<MapAnimation[]>([]);

  const mercenaryOpen = mercenaryModalCityId !== undefined;
  const expeditionsOpen = expeditionsModal !== null;

  const closeAllOverlays = useCallback(() => {
    setTaxOpen(false);
    setTechOpen(false);
    setDiplomacyOpen(false);
    setMercenaryModalCityId(undefined);
    setExpeditionsModal(null);
    setGuideOpen(false);
  }, []);

  // Mirror screen state to document.body.dataset.state immediately
  useEffect(() => {
    document.body.dataset.state = state.screen;
  }, [state.screen]);

  // Persist playing campaign in localStorage
  useEffect(() => {
    if (state.screen === 'playing') {
      saveGameState(state);
      setHasSavedGame(true);
    }
  }, [state]);

  // Trigger Victory/Defeat sound once on gameover transition
  useEffect(() => {
    if (state.screen === 'gameover') {
      if (state.victory) warAudio.playVictory();
      else warAudio.playDefeat();
    }
  }, [state.screen, state.victory]);

  const budget = useMemo(
    () => calculateNationBudget(state, state.playerNationId),
    [state]
  );

  const startNewCampaign = useCallback(
    (
      nationId = titleNationId,
      difficulty = titleDifficulty,
      maxTurns = titleMaxTurns
    ) => {
      (document.activeElement as HTMLElement | null)?.blur?.();
      document.body.dataset.state = 'playing';
      warAudio.playTurnEnd();
      const fresh = createInitialGameState(nationId, 'playing', {
        difficulty,
        maxTurns,
      });
      setState(fresh);
      setSelectedCityId(fresh.nations[nationId]?.capitalCityId ?? null);
      setPreselectedTargetId(null);
      setHoveredTargetId(null);
      setAttackPlan(null);
      setEnemyAttackQueue([]);
      closeAllOverlays();
      setDiplomacyFocusId(null);
      saveGameState(fresh);
      setHasSavedGame(true);
    },
    [titleNationId, titleDifficulty, titleMaxTurns, closeAllOverlays]
  );

  const continueSavedCampaign = useCallback(() => {
    const saved = loadSavedState();
    if (!saved) {
      startNewCampaign();
      return;
    }
    (document.activeElement as HTMLElement | null)?.blur?.();
    document.body.dataset.state = 'playing';
    warAudio.playSelect();
    setState(saved);
    setSelectedCityId(null);
    setPreselectedTargetId(null);
    setAttackPlan(null);
    setEnemyAttackQueue([]);
    closeAllOverlays();
  }, [startNewCampaign, closeAllOverlays]);

  const handleEndTurn = useCallback(() => {
    setTaxOpen(false);
    setAttackPlan(null);
    setState((prev) => {
      const next = endTurn(prev);
      const attacks = next.enemyTurnAttacks ?? [];
      if (attacks.length > 0) {
        warAudio.playBattle(!attacks[0].conquered);
        setEnemyAttackQueue(attacks);
        const createdAnims: MapAnimation[] = attacks.map((atk, idx) => ({
          id: `ai-atk-${Date.now()}-${idx}`,
          fromCityId: atk.fromCityId,
          toCityId: atk.targetCityId,
          color: next.nations[atk.attackerNationId]?.color ?? '#ef4444',
          isNaval: atk.isNaval,
          conquered: atk.conquered,
          createdAt: Date.now(),
        }));
        setAnimations((curr) => [...curr, ...createdAnims]);
        window.setTimeout(() => {
          const ids = new Set(createdAnims.map((a) => a.id));
          setAnimations((curr) => curr.filter((a) => !ids.has(a.id)));
        }, 1800);
      } else {
        warAudio.playTurnEnd();
      }
      return {
        ...next,
        lastBattleReport: attacks.length > 0 ? null : next.lastBattleReport,
      };
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      warAudio.setMuted(next);
      return next;
    });
  }, []);

  const handlePauseToggle = useCallback(() => {
    setState((prev) => {
      if (prev.screen === 'playing') {
        document.body.dataset.state = 'paused';
        return { ...prev, screen: 'paused' };
      }
      if (prev.screen === 'paused') {
        document.body.dataset.state = 'playing';
        return { ...prev, screen: 'playing' };
      }
      return prev;
    });
  }, []);

  // Unified Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'SELECT' || targetTag === 'TEXTAREA') {
        return;
      }

      if (state.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startNewCampaign();
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (attackPlan) {
          setAttackPlan(null);
        } else if (enemyAttackQueue.length > 0) {
          setEnemyAttackQueue((q) => q.slice(1));
        } else if (state.lastNuclearReport) {
          setState((p) => ({ ...p, lastNuclearReport: null }));
        } else if (state.lastBattleReport) {
          setState((p) => ({ ...p, lastBattleReport: null }));
        } else if (guideOpen) {
          setGuideOpen(false);
        } else if (expeditionsOpen) {
          setExpeditionsModal(null);
        } else if (mercenaryOpen) {
          setMercenaryModalCityId(undefined);
        } else if (techOpen) {
          setTechOpen(false);
        } else if (diplomacyOpen) {
          setDiplomacyOpen(false);
        } else if (taxOpen) {
          setTaxOpen(false);
        } else if (selectedCityId) {
          setSelectedCityId(null);
          setPreselectedTargetId(null);
          setHoveredTargetId(null);
        } else {
          handlePauseToggle();
        }
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        if (state.screen === 'playing' || state.screen === 'paused') {
          e.preventDefault();
          handlePauseToggle();
        }
        return;
      }

      if (
        e.key === ' ' &&
        state.screen === 'playing' &&
        !attackPlan &&
        enemyAttackQueue.length === 0 &&
        !diplomacyOpen &&
        !techOpen &&
        !mercenaryOpen &&
        !expeditionsOpen &&
        !taxOpen &&
        !guideOpen &&
        !state.lastBattleReport &&
        !state.lastNuclearReport
      ) {
        e.preventDefault();
        handleEndTurn();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    state.screen,
    state.lastBattleReport,
    state.lastNuclearReport,
    attackPlan,
    enemyAttackQueue.length,
    diplomacyOpen,
    techOpen,
    mercenaryOpen,
    expeditionsOpen,
    taxOpen,
    guideOpen,
    selectedCityId,
    startNewCampaign,
    handleToggleMute,
    handlePauseToggle,
    handleEndTurn,
  ]);

  const handleSelectCity = useCallback((cityId: string | null, targetToPrepare?: string | null) => {
    if (cityId) {
      warAudio.playSelect();
      setTaxOpen(false);
    }
    setSelectedCityId(cityId);
    setPreselectedTargetId(targetToPrepare ?? null);
    setHoveredTargetId(targetToPrepare ?? null);
  }, []);

  const handleOpenAttackPlanner = useCallback((fromCityId: string, targetCityId: string) => {
    warAudio.playSelect();
    setTaxOpen(false);
    setAttackPlan({ fromCityId, targetCityId });
  }, []);

  const handleQuickTargetCity = useCallback(
    (targetCityId: string) => {
      warAudio.playSelect();
      if (selectedCityId) {
        setAttackPlan({ fromCityId: selectedCityId, targetCityId });
      } else {
        setPreselectedTargetId(targetCityId);
        setHoveredTargetId(targetCityId);
      }
    },
    [selectedCityId]
  );

  const handleClearPreselectedTarget = useCallback(() => {
    setPreselectedTargetId(null);
  }, []);

  const handleUpgradeBuilding = useCallback((cityId: string, buildingType: BuildingType) => {
    warAudio.playBuild();
    setState((prev) => upgradeCityBuilding(prev, cityId, buildingType));
  }, []);

  const handleRecruitUnit = useCallback(
    (cityId: string, unitType: UnitType, amount: number, targetPool: 'field' | 'garrison') => {
      warAudio.playRecruit();
      setState((prev) => recruitUnits(prev, cityId, unitType, amount, targetPool));
    },
    []
  );

  const handleTransferTroops = useCallback(
    (cityId: string, direction: 'to_garrison' | 'to_field') => {
      warAudio.playSelect();
      setState((prev) => transferCityTroops(prev, cityId, direction));
    },
    []
  );

  const handleHireMercenary = useCallback((cityId: string, contractId: MercenaryContractId) => {
    warAudio.playRecruit();
    setState((prev) => hireMercenaryContract(prev, cityId, contractId));
  }, []);

  const handleDismissMercenaries = useCallback((cityId: string) => {
    warAudio.playCoin();
    setState((prev) => dismissMercenaries(prev, cityId));
  }, []);

  const handleLaunchExpedition = useCallback(
    (
      fromCityId: string,
      targetCityId: string,
      army: ArmyComposition,
      autoDeclareWar: boolean
    ) => {
      warAudio.playRecruit();
      setState((prev) => {
        const res = launchOverseasExpedition(
          prev,
          fromCityId,
          targetCityId,
          army,
          autoDeclareWar
        );
        return res.state;
      });
    },
    []
  );

  const handleRecallExpedition = useCallback((expeditionId: string) => {
    warAudio.playSelect();
    setState((prev) => recallOverseasExpedition(prev, expeditionId));
  }, []);

  const handleUpgradeUnitLevel = useCallback((unitType: UnitType) => {
    warAudio.playBuild();
    setState((prev) => upgradeUnitLevel(prev, prev.playerNationId, unitType));
  }, []);

  const handleSendCleric = useCallback((cityId: string) => {
    warAudio.playDiplomacy();
    setState((prev) => sendClericToCity(prev, cityId).state);
  }, []);

  const handleBoostHappiness = useCallback((cityId: string) => {
    warAudio.playCoin();
    setState((prev) => boostCityHappiness(prev, cityId));
  }, []);

  const handleProposeBuyCity = useCallback((cityId: string) => {
    warAudio.playCoin();
    setState((prev) => proposeBuyCity(prev, prev.playerNationId, cityId).state);
  }, []);

  const handleStartResearch = useCallback((techId: TechId) => {
    warAudio.playDiplomacy();
    setState((prev) => startResearchTech(prev, prev.playerNationId, techId));
  }, []);

  const handleCancelResearch = useCallback((techId: TechId) => {
    warAudio.playSelect();
    setState((prev) => cancelResearchTech(prev, prev.playerNationId, techId));
  }, []);

  const handleSendSpy = useCallback((targetCityId: string) => {
    warAudio.playSelect();
    setState((prev) => sendSpyToCity(prev, prev.playerNationId, targetCityId));
  }, []);

  const handleLaunchRecon = useCallback((targetNationId: string) => {
    warAudio.playDiplomacy();
    setState((prev) => launchBorderRecon(prev, prev.playerNationId, targetNationId));
  }, []);

  const handleLaunchNuclearStrike = useCallback((targetCityId: string) => {
    setState((prev) => {
      const res = launchNuclearStrike(prev, prev.playerNationId, targetCityId);
      if (!res.report) return prev;
      warAudio.playBattle(false);

      const playerCapId = prev.nations[prev.playerNationId]?.capitalCityId ?? targetCityId;
      const animId = `nuke-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const anim: MapAnimation = {
        id: animId,
        fromCityId: playerCapId,
        toCityId: targetCityId,
        color: '#f59e0b',
        isNaval: false,
        isNuclear: true,
        conquered: false,
        createdAt: Date.now(),
      };
      setAnimations((curr) => [...curr, anim]);
      window.setTimeout(() => {
        setAnimations((curr) => curr.filter((a) => a.id !== animId));
      }, 1800);

      return res.state;
    });
  }, []);

  const handleDispatch = useCallback(
    (
      fromCityId: string,
      targetCityId: string,
      army: ArmyComposition,
      autoDeclareWar: boolean
    ) => {
      setState((prev) => {
        const res = executeDispatch(prev, fromCityId, targetCityId, army, autoDeclareWar, 0);
        const fromCity = prev.cities[fromCityId];
        const nationColor = prev.nations[fromCity?.ownerId ?? '']?.color ?? '#d4a853';

        if (res.report) {
          warAudio.playBattle(res.report.conquered);
        } else {
          warAudio.playRecruit();
        }

        const animId = `anim-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
        const anim: MapAnimation = {
          id: animId,
          fromCityId,
          toCityId: targetCityId,
          color: nationColor,
          isNaval: Boolean(res.report?.isNaval),
          conquered: Boolean(res.report?.conquered ?? true),
          createdAt: Date.now(),
        };
        setAnimations((curr) => [...curr, anim]);
        window.setTimeout(() => {
          setAnimations((curr) => curr.filter((a) => a.id !== animId));
        }, 1200);

        return res.state;
      });
    },
    []
  );

  const handleChangeTaxRate = useCallback((rate: number) => {
    warAudio.playCoin();
    setState((prev) => setNationTaxRate(prev, prev.playerNationId, rate));
  }, []);

  const handleSendGift = useCallback((targetId: string) => {
    warAudio.playDiplomacy();
    setState((prev) => sendDiplomaticGift(prev, prev.playerNationId, targetId));
  }, []);

  const handleDeclareWar = useCallback((targetId: string) => {
    warAudio.playBattle(false);
    setState((prev) => declareWar(prev, prev.playerNationId, targetId));
  }, []);

  const handleProposePeace = useCallback((targetId: string, tributeGold: number) => {
    warAudio.playDiplomacy();
    setState((prev) => proposePeaceTreaty(prev, prev.playerNationId, targetId, tributeGold).state);
  }, []);

  const handleProposeTrade = useCallback((targetId: string) => {
    warAudio.playCoin();
    setState((prev) => proposeTradePact(prev, prev.playerNationId, targetId).state);
  }, []);

  const handleProposeAlliance = useCallback((targetId: string) => {
    warAudio.playDiplomacy();
    setState((prev) => proposeAlliance(prev, prev.playerNationId, targetId).state);
  }, []);

  const handleBreakAlliance = useCallback((targetId: string) => {
    warAudio.playSelect();
    setState((prev) => breakAlliance(prev, prev.playerNationId, targetId));
  }, []);

  const handleCallAllyToWar = useCallback((allyId: string, enemyId: string) => {
    warAudio.playDiplomacy();
    setState((prev) => callAllyToWar(prev, prev.playerNationId, allyId, enemyId).state);
  }, []);

  const handleRespondProposal = useCallback((proposalId: string, accept: boolean) => {
    warAudio.playDiplomacy();
    setState((prev) => respondToProposal(prev, proposalId, accept));
  }, []);

  const selectedCity = selectedCityId ? state.cities[selectedCityId] : null;
  const playerNation = state.nations[state.playerNationId];

  const activeResearchCount = (playerNation?.activeResearch ?? []).length;
  const maxResearchSlots = playerNation ? getMaxResearchSlots(playerNation) : 2;
  const freeResearchSlots = Math.max(0, maxResearchSlots - activeResearchCount);
  const activePlayerExpeditionsCount = (state.expeditions ?? []).filter(
    (e) => e.ownerNationId === state.playerNationId
  ).length;

  const contextualHint = useMemo(() => {
    if (!selectedCity) {
      return 'Şehir seç · Kale = Garnizon, ⚔ Rozet = Saha Ordusu · Alt çubuktan Sefer, Paralı Asker & Ar-Ge aç.';
    }
    if (selectedCity.ownerId === state.playerNationId) {
      return selectedCity.isCoastal
        ? 'Sol panelden Binalar, Asker & Seviye veya Deniz Aşırı Sefer aç; Garnizon ↔ Saha aktar.'
        : 'Sol panelden Binalar, Asker & Seviye veya Cephe Seferi aç; Garnizon ↔ Saha aktar.';
    }
    const intel = getCityIntel(state, selectedCity.id);
    if (intel.level === 'hidden') {
      return 'Düşman kuvveti gizli (?) — Casus Gönder, Sınır Keşfi yap veya Yörünge Radarı araştır.';
    }
    if (intel.level === 'range') {
      return 'Tahmini kuvvet görülüyor — kesin garnizon/saha ayrımı için Casus Gönder.';
    }
    return 'Kesin istihbarat açık — komşu şehirden taarruz veya kıyıya deniz aşırı çıkarma planla.';
  }, [selectedCity, state]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0a1622]">
      <DesktopOnlyGuard />

      {/* Full-Viewport Interactive High-Resolution 50m World Map */}
      <WorldMap
        state={state}
        selectedCityId={selectedCityId}
        hoveredTargetId={hoveredTargetId}
        animations={animations}
        onSelectCity={(cid) => handleSelectCity(cid)}
        onQuickTargetCity={handleQuickTargetCity}
        onOpenExpeditions={() => {
          warAudio.playSelect();
          closeAllOverlays();
          setExpeditionsModal({});
        }}
        focusNationId={state.screen === 'title' ? titleNationId : state.playerNationId}
      />

      {/* Title Screen Overlay */}
      {state.screen === 'title' && (
        <TitleScreen
          state={state}
          selectedNationId={titleNationId}
          selectedDifficulty={titleDifficulty}
          selectedMaxTurns={titleMaxTurns}
          hasSavedGame={hasSavedGame}
          isDesktop={isDesktop}
          onSelectNation={(id) => {
            warAudio.playSelect();
            setTitleNationId(id);
          }}
          onSelectDifficulty={(d) => {
            warAudio.playSelect();
            setTitleDifficulty(d);
          }}
          onSelectMaxTurns={(t) => {
            warAudio.playSelect();
            setTitleMaxTurns(t);
          }}
          onStartNewGame={() =>
            startNewCampaign(titleNationId, titleDifficulty, titleMaxTurns)
          }
          onContinueSaved={continueSavedCampaign}
          onToggleFullscreen={handleToggleFullscreen}
          onQuitDesktop={handleQuitDesktop}
        />
      )}

      {/* Active Playing HUD */}
      {state.screen !== 'title' && (
        <>
          <TopHud
            state={state}
            budget={budget}
            muted={muted}
            taxOpen={taxOpen}
            techOpen={techOpen}
            guideOpen={guideOpen}
            onToggleTax={() => {
              warAudio.playSelect();
              const next = !taxOpen;
              closeAllOverlays();
              setTaxOpen(next);
            }}
            onToggleTech={() => {
              warAudio.playSelect();
              const next = !techOpen;
              closeAllOverlays();
              setTechOpen(next);
            }}
            onToggleGuide={() => {
              warAudio.playSelect();
              const next = !guideOpen;
              closeAllOverlays();
              setGuideOpen(next);
            }}
            onToggleMute={handleToggleMute}
            onPause={handlePauseToggle}
            onEndTurn={handleEndTurn}
          />

          {/* Compact Bottom-Left Chronicle & Hint Bar (Flush under Left City HQ Panel, Zero Overlap) */}
          {state.screen === 'playing' && (
            <div className="pointer-events-auto fixed left-3 bottom-3 z-20 w-[calc(100vw-88px)] sm:w-[334px] bg-[#0e1b29]/95 border border-[#d4a853]/30 rounded-lg shadow-lg overflow-hidden">
              <div className="px-3 py-1 bg-[#122234] border-b border-[#223549] text-[10.5px] text-[#b8cadc] truncate">
                {contextualHint}
              </div>
              <button
                type="button"
                onClick={() => setChronicleExpanded((e) => !e)}
                aria-expanded={chronicleExpanded}
                className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-[#e6decb] hover:bg-[#152638] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 font-semibold truncate">
                  <ScrollText className="w-3.5 h-3.5 text-[#d4a853] shrink-0" />
                  <span className="truncate">
                    {state.chronicle[0]?.text ?? 'Sefer kaydı hazır.'}
                  </span>
                </span>
                {chronicleExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#9bb0c4] shrink-0 ml-2" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5 text-[#9bb0c4] shrink-0 ml-2" />
                )}
              </button>

              {chronicleExpanded && (
                <div className="max-h-44 overflow-y-auto war-scroll border-t border-[#24384c] px-3 py-2 flex flex-col gap-1.5">
                  {state.chronicle.slice(0, 14).map((entry) => (
                    <div key={entry.id} className="text-[11px] leading-snug text-[#b8c6d4]">
                      <span className="font-mono-num text-[#d4a853] mr-1.5">
                        [{entry.year}]
                      </span>
                      <span>{entry.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Bottom-Center Global Command Dock (Centered in open map canvas, never overlaps Chronicle or Zoom Controls) */}
          {state.screen === 'playing' && (
            <div className="pointer-events-none fixed bottom-3 left-[356px] right-[68px] z-25 flex justify-center">
              <nav
                data-testid="bottom-command-bar"
                aria-label="Ana strateji komuta çubuğu"
                className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0e1b29]/95 border border-[#d4a853]/40 shadow-2xl overflow-x-auto max-w-full"
              >
              <button
                type="button"
                data-testid="cmd-tech-btn"
                aria-expanded={techOpen}
                onClick={() => {
                  warAudio.playSelect();
                  const next = !techOpen;
                  closeAllOverlays();
                  setTechOpen(next);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  techOpen
                    ? 'bg-[#223952] border-[#38bdf8] text-[#bae6fd]'
                    : freeResearchSlots > 0
                      ? 'bg-[#14283c] border-[#38bdf8]/60 text-[#e0f2fe] hover:border-[#38bdf8]'
                      : 'bg-[#152638] border-[#2b4056] text-[#e6decb] hover:border-[#38bdf8]/60'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5 text-[#38bdf8]" />
                <span>Ar-Ge</span>
                {freeResearchSlots > 0 && (
                  <span className="font-mono-num text-[10.5px] text-[#7dd3fc]">
                    ({freeResearchSlots})
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="cmd-diplomacy-btn"
                aria-expanded={diplomacyOpen}
                onClick={() => {
                  warAudio.playSelect();
                  const next = !diplomacyOpen;
                  closeAllOverlays();
                  setDiplomacyFocusId(null);
                  setDiplomacyOpen(next);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  diplomacyOpen
                    ? 'bg-[#223952] border-[#d4a853] text-[#fde68a]'
                    : 'bg-[#152638] border-[#2b4056] text-[#e6decb] hover:border-[#d4a853]/60'
                }`}
              >
                <Handshake className="w-3.5 h-3.5 text-[#d4a853]" />
                <span>Diplomasi</span>
                {state.pendingProposals.length > 0 && (
                  <span className="font-mono-num text-[10.5px] text-[#fde68a]">
                    ({state.pendingProposals.length})
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="cmd-mercenary-btn"
                aria-expanded={mercenaryOpen}
                onClick={() => {
                  warAudio.playSelect();
                  const next = !mercenaryOpen;
                  closeAllOverlays();
                  setMercenaryModalCityId(next ? selectedCityId : undefined);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  mercenaryOpen
                    ? 'bg-[#2e2414] border-[#f59e0b] text-[#fde68a]'
                    : 'bg-[#152638] border-[#2b4056] text-[#e6decb] hover:border-[#f59e0b]/60'
                }`}
              >
                <Swords className="w-3.5 h-3.5 text-[#f59e0b]" />
                <span>Paralı Asker</span>
              </button>

              <button
                type="button"
                data-testid="cmd-expeditions-btn"
                aria-expanded={expeditionsOpen}
                onClick={() => {
                  warAudio.playSelect();
                  const next = !expeditionsOpen;
                  closeAllOverlays();
                  setExpeditionsModal(
                    next
                      ? {
                          fromCityId:
                            selectedCity &&
                            selectedCity.ownerId === state.playerNationId &&
                            selectedCity.isCoastal
                              ? selectedCity.id
                              : null,
                        }
                      : null
                  );
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  expeditionsOpen
                    ? 'bg-[#123045] border-[#22d3ee] text-[#cffafe]'
                    : 'bg-[#152638] border-[#2b4056] text-[#e6decb] hover:border-[#22d3ee]/60'
                }`}
              >
                <Ship className="w-3.5 h-3.5 text-[#22d3ee]" />
                <span>Deniz Seferleri</span>
                {activePlayerExpeditionsCount > 0 && (
                  <span className="font-mono-num text-[10.5px] text-[#67e8f9]">
                    ({activePlayerExpeditionsCount})
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="cmd-tax-btn"
                aria-expanded={taxOpen}
                onClick={() => {
                  warAudio.playSelect();
                  const next = !taxOpen;
                  closeAllOverlays();
                  setTaxOpen(next);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  taxOpen
                    ? 'bg-[#223952] border-[#d4a853] text-[#fde68a]'
                    : 'bg-[#152638] border-[#2b4056] text-[#e6decb] hover:border-[#d4a853]/60'
                }`}
              >
                <Landmark className="w-3.5 h-3.5 text-[#6ee7b7]" />
                <span>Vergi</span>
                <span className="font-mono-num text-[10.5px] text-[#9bb0c4]">
                  %{playerNation.taxRate}
                </span>
              </button>
              </nav>
            </div>
          )}

          {/* City Left HQ Panel + Wide Bottom-Center Command Deck */}
          {state.screen === 'playing' && selectedCity && (
            <CityDrawer
              state={state}
              city={selectedCity}
              preselectedTargetId={preselectedTargetId}
              onClearPreselectedTarget={handleClearPreselectedTarget}
              onClose={() => {
                setSelectedCityId(null);
                setPreselectedTargetId(null);
                setHoveredTargetId(null);
              }}
              onUpgradeBuilding={handleUpgradeBuilding}
              onRecruitUnit={handleRecruitUnit}
              onTransferTroops={handleTransferTroops}
              onUpgradeUnitLevel={handleUpgradeUnitLevel}
              onSendCleric={handleSendCleric}
              onBoostHappiness={handleBoostHappiness}
              onProposeBuyCity={handleProposeBuyCity}
              onDispatch={handleDispatch}
              onOpenAttackPlanner={handleOpenAttackPlanner}
              onOpenMercenaries={(cid) => {
                warAudio.playSelect();
                closeAllOverlays();
                setMercenaryModalCityId(cid);
              }}
              onOpenExpeditions={(fromId, targetId) => {
                warAudio.playSelect();
                closeAllOverlays();
                setExpeditionsModal({ fromCityId: fromId, targetCityId: targetId });
              }}
              onSendSpy={handleSendSpy}
              onLaunchRecon={handleLaunchRecon}
              onLaunchNuclearStrike={handleLaunchNuclearStrike}
              onOpenTechTree={() => {
                closeAllOverlays();
                setTechOpen(true);
              }}
              onOpenDiplomacy={(nationId) => {
                closeAllOverlays();
                setDiplomacyFocusId(nationId ?? null);
                setDiplomacyOpen(true);
              }}
              onSelectCity={(cid, targetToPrepare) => handleSelectCity(cid, targetToPrepare)}
              onHoverTarget={setHoveredTargetId}
            />
          )}

          {/* Tactical Attack Screen Modal */}
          {state.screen === 'playing' && attackPlan && (
            <AttackScreenModal
              state={state}
              fromCityId={attackPlan.fromCityId}
              targetCityId={attackPlan.targetCityId}
              onExecuteAttack={handleDispatch}
              onSendSpy={handleSendSpy}
              onClose={() => setAttackPlan(null)}
            />
          )}

          {/* Mercenary Market Modal */}
          {state.screen === 'playing' && mercenaryOpen && (
            <MercenaryModal
              state={state}
              initialCityId={mercenaryModalCityId}
              onHireContract={handleHireMercenary}
              onDismissMercenaries={handleDismissMercenaries}
              onClose={() => setMercenaryModalCityId(undefined)}
            />
          )}

          {/* Multi-Turn Overseas Naval Expeditions Modal */}
          {state.screen === 'playing' && expeditionsOpen && (
            <ExpeditionsModal
              state={state}
              initialFromCityId={expeditionsModal?.fromCityId}
              initialTargetCityId={expeditionsModal?.targetCityId}
              onLaunchExpedition={handleLaunchExpedition}
              onRecallExpedition={handleRecallExpedition}
              onClose={() => setExpeditionsModal(null)}
            />
          )}

          {/* National Taxation & Budget Popover */}
          {state.screen === 'playing' && taxOpen && (
            <TaxPopover
              state={state}
              budget={budget}
              onChangeTaxRate={handleChangeTaxRate}
              onClose={() => setTaxOpen(false)}
            />
          )}

          {/* 6-Discipline, 37-Node Branching Technology Tree Modal */}
          {state.screen === 'playing' && techOpen && (
            <TechTreeModal
              state={state}
              budget={budget}
              onStartResearch={handleStartResearch}
              onCancelResearch={handleCancelResearch}
              onClose={() => setTechOpen(false)}
            />
          )}

          {/* Diplomacy Table Modal */}
          {state.screen === 'playing' && diplomacyOpen && (
            <DiplomacyModal
              state={state}
              focusNationId={diplomacyFocusId}
              onClose={() => setDiplomacyOpen(false)}
              onSendGift={handleSendGift}
              onLaunchRecon={handleLaunchRecon}
              onDeclareWar={handleDeclareWar}
              onProposePeace={handleProposePeace}
              onProposeTrade={handleProposeTrade}
              onProposeAlliance={handleProposeAlliance}
              onBreakAlliance={handleBreakAlliance}
              onCallAllyToWar={handleCallAllyToWar}
              onRespondProposal={handleRespondProposal}
            />
          )}

          {/* Quick Visual Guide Modal */}
          {state.screen === 'playing' && guideOpen && (
            <GuideModal onClose={() => setGuideOpen(false)} />
          )}

          {/* Incoming Enemy Turn Offensive Reports Queue */}
          {state.screen === 'playing' && enemyAttackQueue.length > 0 && (
            <BattleReportModal
              report={enemyAttackQueue[0]}
              nations={state.nations}
              queueRemaining={enemyAttackQueue.length - 1}
              onClose={() => setEnemyAttackQueue((q) => q.slice(1))}
            />
          )}

          {/* Player Battle Report Modal */}
          {state.screen === 'playing' &&
            enemyAttackQueue.length === 0 &&
            state.lastBattleReport && (
              <BattleReportModal
                report={state.lastBattleReport}
                nations={state.nations}
                onClose={() => setState((prev) => ({ ...prev, lastBattleReport: null }))}
              />
            )}

          {/* Nuclear Strike Report Modal */}
          {state.screen === 'playing' && state.lastNuclearReport && (
            <NuclearStrikeModal
              report={state.lastNuclearReport}
              nations={state.nations}
              onClose={() => setState((prev) => ({ ...prev, lastNuclearReport: null }))}
            />
          )}

          {/* Pause Modal */}
          {state.screen === 'paused' && (
            <PauseModal
              turn={state.turn}
              nationName={playerNation?.name ?? 'Türkiye'}
              isDesktop={isDesktop}
              onResume={handlePauseToggle}
              onRestart={() =>
                startNewCampaign(state.playerNationId, state.difficulty, state.maxTurns)
              }
              onToggleFullscreen={handleToggleFullscreen}
              onQuitDesktop={handleQuitDesktop}
              onReturnTitle={() => {
                document.body.dataset.state = 'title';
                setState((prev) => ({ ...prev, screen: 'title' }));
                setSelectedCityId(null);
                setPreselectedTargetId(null);
                setAttackPlan(null);
                setEnemyAttackQueue([]);
                closeAllOverlays();
              }}
            />
          )}

          {/* Victory / Defeat Modal */}
          {state.screen === 'gameover' && (
            <GameOverModal
              state={state}
              onRestart={() =>
                startNewCampaign(state.playerNationId, state.difficulty, state.maxTurns)
              }
              onContinueEndless={() => {
                document.body.dataset.state = 'playing';
                setState((prev) => ({
                  ...prev,
                  screen: 'playing',
                  victory: null,
                  victoryReason: null,
                  endlessMode: true,
                }));
              }}
              onReturnTitle={() => {
                document.body.dataset.state = 'title';
                setState((prev) => ({ ...prev, screen: 'title' }));
              }}
            />
          )}
        </>
      )}
    </main>
  );
}
