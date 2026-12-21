import React, { useState } from 'react';
import {
  Anchor,
  Check,
  Clock,
  Factory,
  FlaskConical,
  GitBranch,
  Lock,
  Plane,
  Radiation,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { BudgetBreakdown, GameState, TechBranch, TechId, TechNode } from '../game/types';
import {
  TECH_BRANCH_META,
  TECH_BRANCH_ORDER,
  TECH_BY_ID,
  TECH_NODES,
  canStartResearch,
  getMaxResearchSlots,
  isTechPrereqMet,
} from '../game/techTree';
import { CountryFlag } from './CountryFlag';

interface TechTreeModalProps {
  state: GameState;
  budget: BudgetBreakdown;
  onStartResearch: (techId: TechId) => void;
  onCancelResearch: (techId: TechId) => void;
  onClose: () => void;
}

const SHORT_BRANCH_LABEL: Record<TechBranch, string> = {
  military: 'Kara Harbi',
  naval: 'Deniz & Sefer',
  air_space: 'Hava & Uzay',
  industry: 'Sanayi & YZ',
  society_faith: 'Toplum & Paralı',
  nuclear: 'Nükleer',
};

export const TechTreeModal: React.FC<TechTreeModalProps> = ({
  state,
  budget,
  onStartResearch,
  onCancelResearch,
  onClose,
}) => {
  const [selectedBranch, setSelectedBranch] = useState<TechBranch | 'all'>('all');
  const player = state.nations[state.playerNationId];
  const activeResearch = player.activeResearch ?? [];
  const maxSlots = getMaxResearchSlots(player);
  const speed = Math.max(1, budget.researchSpeedPerSlot);

  const getBranchIcon = (branch: TechBranch, className = 'w-4 h-4') => {
    switch (branch) {
      case 'military':
        return <Swords className={`${className} text-[#f87171]`} />;
      case 'naval':
        return <Anchor className={`${className} text-[#22d3ee]`} />;
      case 'air_space':
        return <Plane className={`${className} text-[#38bdf8]`} />;
      case 'industry':
        return <Factory className={`${className} text-[#d4a853]`} />;
      case 'society_faith':
        return <Sparkles className={`${className} text-[#c084fc]`} />;
      case 'nuclear':
        return <Radiation className={`${className} text-[#f59e0b]`} />;
    }
  };

  const visibleBranches =
    selectedBranch === 'all' ? TECH_BRANCH_ORDER : [selectedBranch];

  const renderTechCard = (node: TechNode, accent: string, isCapstone = false) => {
    const unlocked = player.unlockedTechs.includes(node.id);
    const activeItem = activeResearch.find((r) => r.techId === node.id);
    const check = canStartResearch(player, node.id);
    const prereqMet = isTechPrereqMet(player, node);
    const estTurns = Math.max(1, Math.ceil(node.cost / speed));
    const activePct = activeItem
      ? Math.min(100, Math.round((activeItem.progress / Math.max(1, activeItem.totalCost)) * 100))
      : 0;
    const activeTurnsLeft = activeItem
      ? Math.max(1, Math.ceil((activeItem.totalCost - activeItem.progress) / speed))
      : estTurns;

    return (
      <div
        key={node.id}
        data-tech-node={node.id}
        className={`p-2.5 rounded-md border flex flex-col justify-between gap-2 transition-colors h-full ${
          unlocked
            ? 'bg-[#132d27] border-[#34d399]/65'
            : activeItem
              ? 'bg-[#142d46] border-[#38bdf8]'
              : check.allowed
                ? isCapstone
                  ? 'bg-[#221e14] border-[#f59e0b]/75'
                  : 'bg-[#172c42] border-[#d4a853]/65'
                : 'bg-[#0d1a27] border-[#223548]'
        }`}
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] font-mono-num font-bold text-[#8fa3b7]">
              {isCapstone ? `Zirve · K${node.tier}` : `Kademe ${node.tier}`}
            </span>
            {unlocked ? (
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-[#6ee7b7]">
                <Check className="w-3 h-3" /> Açık
              </span>
            ) : activeItem ? (
              <span className="font-mono-num text-[10px] font-bold text-[#7dd3fc]">
                %{activePct} · ~{activeTurnsLeft}T
              </span>
            ) : !prereqMet ? (
              <span className="flex items-center gap-0.5 text-[10px] text-[#7e93a8]">
                <Lock className="w-3 h-3" /> Kilitli
              </span>
            ) : (
              <span className="font-mono-num text-[10px] font-bold text-[#fde68a]">
                ~{estTurns} Tur
              </span>
            )}
          </div>

          <div className="text-xs font-bold text-[#f6efe1] leading-snug">{node.name}</div>

          {node.unlocksLabel && (
            <div
              className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0c1a28] border leading-tight w-fit"
              style={{ borderColor: `${accent}66`, color: '#fde68a' }}
            >
              ★ {node.unlocksLabel}
            </div>
          )}

          <p className="text-[10.5px] leading-snug text-[#a8bacb]">{node.shortEffect}</p>

          {node.requiresAny && node.requiresAny.length > 0 && !unlocked && (
            <div className="text-[9.5px] text-[#8fa3b7] leading-tight">
              Koşul (Veya): {node.requiresAny.map((id) => TECH_BY_ID[id].name).join(' / ')}
            </div>
          )}
        </div>

        {activeItem ? (
          <div className="flex flex-col gap-1.5">
            <div className="w-full h-1.5 rounded-full bg-[#0a1520] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.max(8, activePct)}%`, backgroundColor: accent }}
              />
            </div>
            <button
              type="button"
              onClick={() => onCancelResearch(node.id)}
              className="w-full py-1 px-2 rounded text-[10.5px] font-semibold bg-[#291b22] hover:bg-[#3a2530] border border-[#f87171]/40 text-[#fca5a5] cursor-pointer"
            >
              İptal Et
            </button>
          </div>
        ) : !unlocked ? (
          <button
            type="button"
            disabled={!check.allowed}
            onClick={() => onStartResearch(node.id)}
            aria-label={`${node.name} araştırmasını başlat (~${estTurns} tur)`}
            className={`w-full py-1.5 px-2 rounded text-[11px] font-bold transition-colors ${
              check.allowed
                ? isCapstone
                  ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0d1824] cursor-pointer'
                  : 'bg-[#d4a853] hover:bg-[#e3ba68] text-[#0d1824] cursor-pointer'
                : 'bg-[#172839] text-[#6d8296] cursor-not-allowed'
            }`}
          >
            {!prereqMet
              ? 'Ön Koşul Gerekli'
              : check.allowed
                ? `Başlat (~${estTurns}T)`
                : `Yuvalar Dolu`}
          </button>
        ) : null}
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Modern Ar-Ge ve Dallı Teknoloji Ağacı"
      data-testid="tech-tree-modal"
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center p-3 md:p-4 bg-[#070f18]/82"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1320px] max-h-[90vh] flex flex-col bg-[#101e2d] border border-[#d4a853]/45 rounded-lg shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#152638] border-b border-[#2b4056]">
          <div className="flex items-center gap-3">
            <CountryFlag flag={player.flag} size={26} />
            <div>
              <h2 className="font-display text-lg font-bold text-[#f6efe1] flex items-center gap-2">
                <span>Dallı Teknoloji Ağacı</span>
                <span className="font-mono-num text-xs font-semibold text-[#7dd3fc]">
                  (6 Disiplin · {TECH_NODES.length} Teknoloji)
                </span>
              </h2>
              <p className="text-xs text-[#9bb0c4]">
                Her dal üst/alt doktrin yollarına ayrılır; yeni birlik sınıfları (Deniz Piyadesi, Hayalet Bombardıman) ve özel sistemler açar.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-[#0d1824] border border-[#2b4056] text-xs">
              <FlaskConical className="w-4 h-4 text-[#38bdf8]" />
              <span className="font-mono-num font-bold text-[#f6efe1]">+{speed}/Tur</span>
              <span aria-hidden="true" className="text-[#4a6278]">
                ·
              </span>
              <span className="font-mono-num text-[#7dd3fc]">
                {player.unlockedTechs.length}/{TECH_NODES.length}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1d180f] border border-[#f59e0b]/45 text-xs">
              <Radiation className="w-4 h-4 text-[#f59e0b]" />
              <span className="font-mono-num font-bold text-[#fde68a]">
                {player.nukes} Başlık
              </span>
              {budget.totalReactors > 0 && (
                <span className="font-mono-num text-[#fbbf24]">
                  (%{Math.round(player.nuclearProgress)} · +{budget.nuclearProgressPerTurn}/T)
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Teknoloji ağacını kapat"
              className="w-9 h-9 flex items-center justify-center rounded-md text-[#9bb0c4] hover:text-[#f3ede0] hover:bg-[#1f354c] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Active Research Slots */}
        <div className="px-5 py-2.5 bg-[#0d1926] border-b border-[#24384c]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {Array.from({ length: maxSlots }).map((_, slotIdx) => {
              const item = activeResearch[slotIdx];
              if (!item) {
                return (
                  <div
                    key={`empty-${slotIdx}`}
                    className="px-3 py-2 rounded-md border border-dashed border-[#38bdf8]/40 bg-[#102132] flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#7dd3fc]">
                        Yuva {slotIdx + 1} · Boş
                      </div>
                      <div className="text-[10.5px] text-[#8fa3b7]">Aşağıdan araştırma seç</div>
                    </div>
                    <FlaskConical className="w-4 h-4 text-[#38bdf8]/50 shrink-0" />
                  </div>
                );
              }

              const node = TECH_BY_ID[item.techId];
              const meta = TECH_BRANCH_META[node.branch];
              const pct = Math.min(100, Math.round((item.progress / Math.max(1, item.totalCost)) * 100));
              const turnsLeft = Math.max(1, Math.ceil((item.totalCost - item.progress) / speed));

              return (
                <div
                  key={item.techId}
                  className="px-3 py-2 rounded-md border border-[#38bdf8]/60 bg-[#142a40] flex flex-col gap-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#f6efe1] truncate">{node.name}</div>
                      <div className="flex items-center gap-1 text-[10px] font-mono-num text-[#7dd3fc]">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>~{turnsLeft}T · %{pct}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCancelResearch(item.techId)}
                      aria-label={`${node.name} araştırmasını iptal et`}
                      className="px-1.5 py-0.5 rounded bg-[#2a1d24] hover:bg-[#3d2630] border border-[#f87171]/40 text-[10px] font-semibold text-[#fca5a5] cursor-pointer shrink-0"
                    >
                      İptal
                    </button>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#0a1520] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{ width: `${Math.max(6, pct)}%`, backgroundColor: meta.accent }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Discipline Filter Tabs */}
        <div
          role="tablist"
          aria-label="Teknoloji dalları"
          className="flex items-center gap-1.5 px-5 py-2.5 bg-[#0b1622] border-b border-[#24384c] overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedBranch === 'all'}
            onClick={() => setSelectedBranch('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              selectedBranch === 'all'
                ? 'bg-[#d4a853] text-[#0d1824]'
                : 'bg-[#142435] text-[#a8bacb] hover:text-[#f6efe1] border border-[#24394e]'
            }`}
          >
            Tüm Dallar ({TECH_NODES.length})
          </button>

          {TECH_BRANCH_ORDER.map((branch) => {
            const nodes = TECH_NODES.filter((n) => n.branch === branch);
            const unlockedCount = nodes.filter((n) => player.unlockedTechs.includes(n.id)).length;
            const active = selectedBranch === branch;
            return (
              <button
                key={branch}
                type="button"
                role="tab"
                aria-selected={active}
                data-tech-tab={branch}
                onClick={() => setSelectedBranch(branch)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#1f364e] text-[#fde68a] border border-[#d4a853]'
                    : 'bg-[#132232] text-[#a8bacb] hover:text-[#f6efe1] border border-[#24394e]'
                }`}
              >
                {getBranchIcon(branch, 'w-3.5 h-3.5')}
                <span>{SHORT_BRANCH_LABEL[branch]}</span>
                <span className="font-mono-num text-[10.5px] opacity-80">
                  {unlockedCount}/{nodes.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* True-Branching Horizontal Tree Body */}
        <div className="flex-1 overflow-y-auto war-scroll p-4 md:p-5 flex flex-col gap-4">
          {visibleBranches.map((branch) => {
            const meta = TECH_BRANCH_META[branch];
            const nodes = TECH_NODES.filter((n) => n.branch === branch);
            const rootNode = nodes.find((n) => n.lane === 'root');
            const upperNodes = nodes
              .filter((n) => n.lane === 'upper')
              .sort((a, b) => a.tier - b.tier);
            const lowerNodes = nodes
              .filter((n) => n.lane === 'lower')
              .sort((a, b) => a.tier - b.tier);
            const capstoneNode = nodes.find((n) => n.lane === 'capstone');
            const unlockedCount = nodes.filter((n) => player.unlockedTechs.includes(n.id)).length;

            return (
              <div
                key={branch}
                data-tech-branch={branch}
                className={`p-4 rounded-lg border flex flex-col gap-3 ${
                  branch === 'nuclear'
                    ? 'bg-[#171d29] border-[#f59e0b]/35'
                    : 'bg-[#132333] border-[#24394e]'
                }`}
              >
                {/* Branch Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getBranchIcon(branch)}
                    <h3 className="font-display text-sm font-bold text-[#f6efe1]">
                      {meta.name}
                    </h3>
                    <span aria-hidden="true" className="text-[#4a6278] hidden md:inline">
                      ·
                    </span>
                    <span className="text-xs text-[#9bb0c4] hidden md:inline">{meta.subtitle}</span>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#8fa3b7] shrink-0">
                    {unlockedCount}/{nodes.length} Keşif
                  </span>
                </div>

                {/* Branching Diagram: Root → (Upper Fork + Lower Fork) → Converging OR Capstone */}
                <div className="grid grid-cols-1 lg:grid-cols-[205px_1fr_220px] gap-3 items-stretch">
                  {/* Column 1: Root Node */}
                  <div className="flex flex-col justify-center">
                    {rootNode && renderTechCard(rootNode, meta.accent, false)}
                  </div>

                  {/* Column 2: Twin Diverging Fork Lanes */}
                  <div className="flex flex-col gap-2.5 justify-center">
                    {/* Upper Fork */}
                    <div className="p-2.5 rounded-md bg-[#0d1926]/80 border border-[#23384d] flex flex-col gap-2">
                      <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#93c5fd]">
                        <GitBranch className="w-3 h-3" style={{ color: meta.accent }} />
                        <span>Üst Yol: {meta.upperLabel}</span>
                      </div>
                      <div
                        className={`grid gap-2 ${
                          upperNodes.length >= 3
                            ? 'grid-cols-1 md:grid-cols-3'
                            : 'grid-cols-1 md:grid-cols-2'
                        }`}
                      >
                        {upperNodes.map((n) => renderTechCard(n, meta.accent, false))}
                      </div>
                    </div>

                    {/* Lower Fork */}
                    <div className="p-2.5 rounded-md bg-[#0d1926]/80 border border-[#23384d] flex flex-col gap-2">
                      <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#fde68a]">
                        <GitBranch className="w-3 h-3" style={{ color: meta.accent }} />
                        <span>Alt Yol: {meta.lowerLabel}</span>
                      </div>
                      <div
                        className={`grid gap-2 ${
                          lowerNodes.length >= 3
                            ? 'grid-cols-1 md:grid-cols-3'
                            : 'grid-cols-1 md:grid-cols-2'
                        }`}
                      >
                        {lowerNodes.map((n) => renderTechCard(n, meta.accent, false))}
                      </div>
                    </div>
                  </div>

                  {/* Column 3: Converging OR Capstone */}
                  <div className="flex flex-col justify-center">
                    {capstoneNode && renderTechCard(capstoneNode, meta.accent, true)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
