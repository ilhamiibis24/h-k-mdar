import React from 'react';
import {
  Coins,
  Compass,
  Factory,
  FlaskConical,
  Hammer,
  HelpCircle,
  Pause,
  Radiation,
  ShieldAlert,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BudgetBreakdown, GameState } from '../game/types';
import {
  DIFFICULTY_CONFIG,
  getMaxActionsPerTurn,
  getNationCities,
  getNationTotalArmy,
  getRemainingActions,
} from '../game/rules';
import { getMaxResearchSlots } from '../game/techTree';
import { CountryFlag } from './CountryFlag';

interface TopHudProps {
  state: GameState;
  budget: BudgetBreakdown;
  muted: boolean;
  taxOpen: boolean;
  techOpen: boolean;
  guideOpen: boolean;
  onToggleTax: () => void;
  onToggleTech: () => void;
  onToggleGuide: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onEndTurn: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  state,
  budget,
  muted,
  taxOpen,
  techOpen,
  guideOpen,
  onToggleTax,
  onToggleTech,
  onToggleGuide,
  onToggleMute,
  onPause,
  onEndTurn,
}) => {
  const player = state.nations[state.playerNationId];
  const ownedCities = getNationCities(state, state.playerNationId);
  const totalArmy = getNationTotalArmy(state, state.playerNationId);
  const year = state.startYear + state.turn - 1;
  const totalWorldCities = Object.keys(state.cities).length;
  const goalCount = state.endlessMode ? totalWorldCities : state.victoryTargetCities;

  const activeResearch = player.activeResearch ?? [];
  const maxSlots = getMaxResearchSlots(player);
  const speed = Math.max(1, budget.researchSpeedPerSlot);

  const minTurnsLeft =
    activeResearch.length > 0
      ? Math.min(
          ...activeResearch.map((r) => Math.max(1, Math.ceil((r.totalCost - r.progress) / speed)))
        )
      : null;

  const stabilityColor =
    player.stability >= 75
      ? 'text-[#6ee7b7]'
      : player.stability >= 45
        ? 'text-[#fcd34d]'
        : 'text-[#f87171]';

  const hasNuclearCapability =
    player.nukes > 0 ||
    budget.totalReactors > 0 ||
    player.unlockedTechs.includes('tactical_nukes');

  const remainingActions = getRemainingActions(state);
  const maxActions = getMaxActionsPerTurn(state);
  const diffLabel = DIFFICULTY_CONFIG[state.difficulty ?? 'normal'].label;

  return (
    <div className="pointer-events-none fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-2 px-3 md:px-4 h-[56px] bg-[#0e1b29]/95 border-b border-[#d4a853]/35 shadow-md">
      {/* Left Cluster: Flag, Nation Identity, Turn/Limit & Difficulty */}
      <div className="pointer-events-auto flex items-center gap-2 min-w-0 shrink-0">
        <div
          className="flex items-center gap-2"
          title={`${player.buff.name}: ${player.buff.summary}`}
        >
          <CountryFlag flag={player.flag} size={22} />
          <span className="font-display font-bold text-sm md:text-base tracking-wide text-[#f6efe1] whitespace-nowrap">
            {player.name}
          </span>
        </div>

        <span aria-hidden="true" className="text-[#4a6278] hidden sm:inline">
          ·
        </span>

        <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#a8bacb] whitespace-nowrap">
          <span className="font-mono-num font-semibold text-[#f3ede0]" data-testid="hud-turn">
            Tur {state.turn}
            {state.maxTurns !== null && !state.endlessMode ? `/${state.maxTurns}` : ''}
          </span>
          <span aria-hidden="true">/</span>
          <span className="font-mono-num">{year}</span>
          <span aria-hidden="true" className="text-[#4a6278]">
            ·
          </span>
          <span className="font-mono-num text-[#e6c373]" title="Fetih hedefi">
            {ownedCities.length}/{goalCount}
          </span>
          <span aria-hidden="true" className="text-[#4a6278] hidden xl:inline">
            ·
          </span>
          <span
            data-testid="hud-difficulty"
            className={`hidden xl:inline font-semibold ${
              state.difficulty === 'legendary'
                ? 'text-[#fca5a5]'
                : state.difficulty === 'hard'
                  ? 'text-[#fbbf24]'
                  : 'text-[#9bb0c4]'
            }`}
          >
            {diffLabel}
          </span>
        </div>
      </div>

      {/* Center Strategic Resource Ribbon */}
      <div className="pointer-events-auto flex items-center gap-1.5 xl:gap-2 min-w-0">
        {/* Per-Turn Movement / Action Limit */}
        <div
          data-testid="hud-actions"
          title={`Bu turda kalan hareket / sefer hakkı: ${remainingActions}/${maxActions}`}
          aria-label={`Kalan tur hareketi ${remainingActions} / ${maxActions}`}
          className={`flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-mono-num font-bold whitespace-nowrap shrink-0 ${
            remainingActions > 0
              ? 'bg-[#122638] border-[#38bdf8]/40 text-[#bae6fd]'
              : 'bg-[#2b171b] border-[#f87171]/55 text-[#fca5a5]'
          }`}
        >
          <Compass className="w-3.5 h-3.5 shrink-0" />
          <span>
            {remainingActions}/{maxActions}
          </span>
        </div>

        {/* Treasury & Net Income */}
        <button
          type="button"
          onClick={onToggleTax}
          aria-expanded={taxOpen}
          aria-label={`Hazine ${Math.round(player.gold)} altın, tur geliri ${budget.netIncome >= 0 ? '+' : ''}${Math.round(budget.netIncome)}`}
          className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            taxOpen
              ? 'bg-[#1e344b] text-[#fde68a]'
              : 'hover:bg-[#172a3d] text-[#f3ede0]'
          }`}
        >
          <Coins className="w-3.5 h-3.5 text-[#d4a853] shrink-0" />
          <span className="font-mono-num text-xs font-bold text-[#f6efe1]">
            {Math.round(player.gold)}
          </span>
          <span
            className={`font-mono-num text-[11px] font-semibold ${
              budget.netIncome >= 0 ? 'text-[#6ee7b7]' : 'text-[#f87171]'
            }`}
          >
            {budget.netIncome >= 0 ? `+${Math.round(budget.netIncome)}` : Math.round(budget.netIncome)}
          </span>
        </button>

        {/* Steel Reserve */}
        <button
          type="button"
          onClick={onToggleTax}
          data-testid="hud-steel"
          title={`Çelik Stoğu: ${Math.round(player.steel ?? 0)} (+${budget.steelPerTurn}/tur)`}
          aria-label={`Çelik ${Math.round(player.steel ?? 0)}, tur üretimi artı ${budget.steelPerTurn}`}
          className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-[#172a3d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Hammer className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" />
          <span className="font-mono-num text-xs font-bold text-[#e2e8f0]">
            {Math.round(player.steel ?? 0)}
          </span>
          <span className="font-mono-num text-[11px] font-semibold text-[#7dd3fc]">
            +{budget.steelPerTurn}
          </span>
        </button>

        {/* Industrial Capacity */}
        <button
          type="button"
          onClick={onToggleTax}
          title={`Sivil Fabrika: ${budget.totalCivFactories} · Askerî Fabrika: ${budget.totalMilFactories} · Çelik: ${budget.totalSteelMills} · Havalimanı: ${budget.totalAirports}`}
          aria-label={`Fabrikalar: ${budget.totalCivFactories} Sivil, ${budget.totalMilFactories} Askerî`}
          className="hidden lg:flex items-center gap-1 px-1.5 py-1 rounded-md hover:bg-[#172a3d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Factory className="w-3.5 h-3.5 text-[#e5be6b] shrink-0" />
          <span className="font-mono-num text-xs font-bold text-[#f6efe1]">
            {budget.totalCivFactories}S
          </span>
          <span aria-hidden="true" className="text-[#4a6278]">
            /
          </span>
          <span className="font-mono-num text-xs font-bold text-[#fca5a5]">
            {budget.totalMilFactories}A
          </span>
        </button>

        {/* Research Progress */}
        <button
          type="button"
          onClick={onToggleTech}
          aria-expanded={techOpen}
          title={`Araştırma Yuvaları: ${activeResearch.length}/${maxSlots} · Hız: +${budget.researchSpeedPerSlot}/tur`}
          aria-label={`Araştırma yuvaları ${activeResearch.length} / ${maxSlots}, hız tur başına ${budget.researchSpeedPerSlot}`}
          className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            techOpen
              ? 'bg-[#1e344b] text-[#bae6fd]'
              : 'hover:bg-[#172a3d] text-[#f3ede0]'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
          <span className="font-mono-num text-xs font-bold text-[#f6efe1]">
            {activeResearch.length}/{maxSlots}
          </span>
          <span className="font-mono-num text-[11px] font-semibold text-[#7dd3fc]">
            {minTurnsLeft !== null ? `~${minTurnsLeft}T` : `+${budget.researchSpeedPerSlot}`}
          </span>
        </button>

        {/* Nuclear Arsenal */}
        <button
          type="button"
          onClick={onToggleTech}
          title={
            hasNuclearCapability
              ? `Nükleer Başlık: ${player.nukes} · Reaktör: ${budget.totalReactors} · Zenginleştirme: %${Math.round(player.nuclearProgress)}`
              : 'Nükleer Kuvvetler Programı henüz açılmadı'
          }
          aria-label={`Nükleer başlık ${player.nukes}, zenginleştirme yüzde ${Math.round(player.nuclearProgress)}`}
          className={`flex items-center gap-1 px-1.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            player.nukes > 0
              ? 'bg-[#291f10] hover:bg-[#362814] text-[#fde68a]'
              : 'hover:bg-[#172a3d] text-[#9bb0c4]'
          }`}
        >
          <Radiation
            className={`w-3.5 h-3.5 shrink-0 ${
              player.nukes > 0
                ? 'text-[#f59e0b]'
                : budget.totalReactors > 0
                  ? 'text-[#fbbf24]'
                  : 'text-[#6d8296]'
            }`}
          />
          <span className="font-mono-num text-xs font-bold text-[#f6efe1]">{player.nukes}</span>
        </button>

        {/* Total Army & Stability */}
        <div
          className="hidden md:flex items-center gap-1 px-1 text-xs whitespace-nowrap shrink-0"
          aria-label={`Toplam ordu ${totalArmy} birlik`}
          title="Toplam Ulusal Ordu (Kale Garnizonları + Saha Orduları + Denizdeki Filolar)"
        >
          <Swords className="w-3.5 h-3.5 text-[#9bb0c4]" />
          <span className="font-mono-num text-xs font-bold text-[#f3ede0]">{totalArmy}</span>
        </div>

        <button
          type="button"
          onClick={onToggleTax}
          aria-label={`Halk istikrarı yüzde ${Math.round(player.stability)}, vergi yüzde ${player.taxRate}`}
          className="hidden xl:flex items-center gap-1 px-1.5 py-1 rounded-md hover:bg-[#172a3d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ShieldAlert className={`w-3.5 h-3.5 ${stabilityColor}`} />
          <span className={`font-mono-num text-xs font-semibold ${stabilityColor}`}>
            %{Math.round(player.stability)}
          </span>
        </button>
      </div>

      {/* Right Utility Controls & Primary End Turn CTA (No Menu Pileup!) */}
      <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleGuide}
          aria-expanded={guideOpen}
          aria-label="Oyun rehberini aç"
          title="Komuta Rehberi"
          className={`w-9 h-9 flex items-center justify-center rounded-md border transition-colors cursor-pointer shrink-0 ${
            guideOpen
              ? 'bg-[#223952] border-[#d4a853] text-[#fde68a]'
              : 'bg-[#152638] hover:bg-[#1e354d] border-[#2e4459] text-[#b8c6d4] hover:text-[#f3ede0]'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          type="button"
          tabIndex={-1}
          aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
          title="Ses [M]"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          className="w-9 h-9 flex items-center justify-center rounded-md bg-[#152638] hover:bg-[#1e354d] border border-[#2e4459] text-[#b8c6d4] hover:text-[#f3ede0] transition-colors cursor-pointer shrink-0"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          tabIndex={-1}
          aria-label="Oyunu duraklat"
          title="Duraklat [Esc]"
          onClick={(e) => {
            e.currentTarget.blur();
            onPause();
          }}
          className="w-9 h-9 flex items-center justify-center rounded-md bg-[#152638] hover:bg-[#1e354d] border border-[#2e4459] text-[#b8c6d4] hover:text-[#f3ede0] transition-colors cursor-pointer shrink-0"
        >
          <Pause className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onEndTurn}
          className="px-4 py-2 rounded-md bg-[#d4a853] hover:bg-[#e3ba68] active:scale-[0.98] text-[#0d1824] font-bold text-xs md:text-sm tracking-wide transition-all cursor-pointer shadow whitespace-nowrap shrink-0"
        >
          Turu Bitir
        </button>
      </div>
    </div>
  );
};
