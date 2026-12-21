import React, { useMemo, useState } from 'react';
import {
  Clock,
  Landmark,
  Maximize2,
  Power,
  Radiation,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { DifficultyLevel, GameState, Nation } from '../game/types';
import { DIFFICULTY_CONFIG, TURN_LIMIT_OPTIONS } from '../game/rules';
import { CountryFlag } from './CountryFlag';

const DIFFICULTY_ORDER: DifficultyLevel[] = ['easy', 'normal', 'hard', 'legendary'];

interface TitleScreenProps {
  state: GameState;
  selectedNationId: string;
  selectedDifficulty: DifficultyLevel;
  selectedMaxTurns: number | null;
  hasSavedGame: boolean;
  isDesktop?: boolean;
  onSelectNation: (nationId: string) => void;
  onSelectDifficulty: (difficulty: DifficultyLevel) => void;
  onSelectMaxTurns: (maxTurns: number | null) => void;
  onStartNewGame: () => void;
  onContinueSaved: () => void;
  onToggleFullscreen?: () => void;
  onQuitDesktop?: () => void;
}

const REGION_LABELS: Record<string, string> = {
  anatolia: 'Anadolu & Doğu Akdeniz',
  europe: 'Avrupa',
  middle_east: 'Ortadoğu',
  asia: 'Asya',
  africa: 'Afrika',
  americas: 'Amerika',
  oceania: 'Okyanusya',
};

export const TitleScreen: React.FC<TitleScreenProps> = ({
  state,
  selectedNationId,
  selectedDifficulty,
  selectedMaxTurns,
  hasSavedGame,
  isDesktop = false,
  onSelectNation,
  onSelectDifficulty,
  onSelectMaxTurns,
  onStartNewGame,
  onContinueSaved,
  onToggleFullscreen,
  onQuitDesktop,
}) => {
  const [query, setQuery] = useState('');
  const activeDiff = DIFFICULTY_CONFIG[selectedDifficulty];

  const allNations = useMemo(() => Object.values(state.nations), [state.nations]);
  const totalCities = useMemo(() => Object.keys(state.cities).length, [state.cities]);

  const cityCountByNation = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of Object.values(state.cities)) {
      counts[c.ownerId] = (counts[c.ownerId] ?? 0) + 1;
    }
    return counts;
  }, [state.cities]);

  const filteredNations = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    const sorted = [...allNations].sort((a: Nation, b: Nation) => {
      if (a.id === '792') return -1;
      if (b.id === '792') return 1;
      if (a.isMajorPower !== b.isMajorPower) return a.isMajorPower ? -1 : 1;
      const diff = (cityCountByNation[b.id] ?? 0) - (cityCountByNation[a.id] ?? 0);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name, 'tr');
    });
    if (!q) return sorted;
    return sorted.filter(
      (n) =>
        n.name.toLocaleLowerCase('tr-TR').includes(q) ||
        (REGION_LABELS[n.region] ?? n.region).toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [allNations, cityCountByNation, query]);

  const chosen = state.nations[selectedNationId] ?? state.nations['792'] ?? allNations[0];
  const chosenCities = cityCountByNation[chosen.id] ?? 1;
  const chosenRegionLabel = REGION_LABELS[chosen.region] ?? chosen.region;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between">
      {/* Calm Left Negative-Space Scrim over live 50m world map */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(9, 17, 27, 0.97) 0%, rgba(9, 17, 27, 0.9) 41%, rgba(9, 17, 27, 0.34) 68%, rgba(9, 17, 27, 0.1) 100%)',
        }}
      />

      {/* Main Asymmetric Left Panel */}
      <div className="relative z-10 flex-1 flex items-center px-6 md:px-14 py-4 overflow-y-auto">
        <div className="pointer-events-auto w-full max-w-[500px] flex flex-col gap-3.5">
          {/* Bespoke Inline SVG Imperial Crest + Display Lockup */}
          <svg
            viewBox="0 0 380 82"
            className="w-full max-w-[310px] h-auto"
            role="img"
            aria-label="Hükümdar — Dünya Haritası Strateji Oyunu"
          >
            <g transform="translate(36, 41)">
              <circle r="30" fill="#132334" stroke="#d4a853" strokeWidth="1.8" />
              <circle
                r="23"
                fill="none"
                stroke="#d4a853"
                strokeOpacity="0.4"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <polygon points="0,-23 4,-6 0,-10 -4,-6" fill="#f6d279" />
              <polygon points="0,23 4,6 0,10 -4,6" fill="#94a3b8" />
              <polygon points="23,0 6,4 10,0 6,-4" fill="#d4a853" />
              <polygon points="-23,0 -6,4 -10,0 -6,-4" fill="#d4a853" />
              <path
                d="M -10 4 L -12 -6 L -5 -1 L 0 -9 L 5 -1 L 12 -6 L 10 4 Z"
                fill="#d4a853"
                stroke="#0d1824"
                strokeWidth="1.2"
              />
            </g>
            <text
              x="82"
              y="47"
              fill="#f6efe1"
              fontFamily="Cinzel, Georgia, serif"
              fontSize="35"
              fontWeight="800"
              letterSpacing="3.5"
            >
              HÜKÜMDAR
            </text>
            <line
              x1="83"
              y1="56"
              x2="352"
              y2="56"
              stroke="#d4a853"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            <text
              x="83"
              y="72"
              fill="#b8c4d0"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="11"
              fontWeight="500"
              letterSpacing="1.6"
            >
              GERÇEK DÜNYA HARİTASI · 2025 STRATEJİ
            </text>
          </svg>

          {/* World Nation Selector with Flags & Search */}
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#e6decb]">
                Yöneteceğin Ülkeyi Seç
              </h2>
              <span className="font-mono-num text-xs text-[#9bb0c4]">
                {allNations.length} Ülke · {totalCities} Şehir
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#7f95ab] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ülke veya bölge ara (örn. Türkiye, Şili, Almanya)..."
                aria-label="Ülke ara"
                className="w-full pl-8 pr-3 py-1.5 rounded-md bg-[#0f1d2b] border border-[#2d4359] focus:border-[#d4a853] focus:outline-none text-xs text-[#f3ede0] placeholder:text-[#6f859b]"
              />
            </div>

            <div
              role="radiogroup"
              aria-label="Başlangıç ülkesi seçimi"
              className="grid grid-cols-2 gap-1.5 max-h-[152px] overflow-y-auto war-scroll pr-1"
            >
              {filteredNations.map((nation) => {
                const active = nation.id === selectedNationId;
                const cCount = cityCountByNation[nation.id] ?? 1;
                return (
                  <button
                    key={nation.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelectNation(nation.id)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-left border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1a3046] border-[#d4a853] text-[#f8f3e6]'
                        : 'bg-[#101e2d]/90 border-[#283c50] text-[#b8c6d4] hover:border-[#4c6782] hover:text-[#f3ede0]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <CountryFlag flag={nation.flag} size={18} />
                      <span className="text-xs font-semibold truncate">{nation.name}</span>
                    </span>
                    <span className="font-mono-num text-[10px] text-[#8fa3b7] shrink-0">
                      {cCount}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Country Dossier: Unique Buff & Unique Building */}
            <div className="p-2.5 rounded-md bg-[#112030]/95 border border-[#2c4258] flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CountryFlag flag={chosen.flag} size={20} />
                  <span className="font-display font-bold text-sm text-[#f6efe1]">
                    {chosen.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {chosen.nukes > 0 && (
                    <span
                      className="flex items-center gap-1 font-mono-num text-[11px] font-bold text-[#fbbf24]"
                      title="Nükleer Güç"
                    >
                      <Radiation className="w-3.5 h-3.5 text-[#f59e0b]" />
                      {chosen.nukes}
                    </span>
                  )}
                  <span className="font-mono-num text-xs text-[#e5be6b]">
                    {chosenCities} Şehir · {chosenRegionLabel}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1 border-t border-[#22364a]">
                <div className="flex items-start gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#f6d279] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#fde68a]">{chosen.buff.name}</div>
                    <div className="text-[#9bb0c4] leading-snug">{chosen.buff.summary}</div>
                  </div>
                </div>
                <div className="flex items-start gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-[#7dd3fc] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#bae6fd]">{chosen.uniqueBuilding.name}</div>
                    <div className="text-[#9bb0c4] leading-snug">
                      {chosen.uniqueBuilding.shortEffect}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Campaign Settings: AI Difficulty (Mandatory) & Campaign Turn Limit */}
          <div className="p-3 rounded-md bg-[#0f1d2c]/95 border border-[#2c4258] flex flex-col gap-2.5">
            {/* AI Difficulty */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[#e6decb]">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#f59e0b]" />
                  <span>Yapay Zeka Zorluğu</span>
                </span>
                <span className="text-[11px] text-[#9bb0c4] truncate">{activeDiff.shortDesc}</span>
              </div>
              <div
                role="radiogroup"
                aria-label="Yapay zeka zorluk ayarı"
                className="grid grid-cols-4 gap-1.5"
              >
                {DIFFICULTY_ORDER.map((diffId) => {
                  const spec = DIFFICULTY_CONFIG[diffId];
                  const active = selectedDifficulty === diffId;
                  return (
                    <button
                      key={diffId}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-difficulty={diffId}
                      onClick={() => onSelectDifficulty(diffId)}
                      className={`py-1.5 px-2 rounded text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? diffId === 'legendary'
                            ? 'bg-[#3b191e] border-[#f87171] text-[#fecaca]'
                            : diffId === 'hard'
                              ? 'bg-[#332215] border-[#f59e0b] text-[#fde68a]'
                              : 'bg-[#1c334a] border-[#d4a853] text-[#fde68a]'
                          : 'bg-[#0b1622] border-[#24384c] text-[#9bb0c4] hover:text-[#f3ede0] hover:border-[#415e78]'
                      }`}
                    >
                      {spec.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Campaign Turn Limit */}
            <div className="flex flex-col gap-1.5 pt-2 border-t border-[#213548]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[#e6decb]">
                  <Clock className="w-3.5 h-3.5 text-[#38bdf8]" />
                  <span>Oyun Tur Sınırı</span>
                </span>
                <span className="text-[11px] text-[#9bb0c4]">
                  {selectedMaxTurns
                    ? `${selectedMaxTurns}. tur sonunda puan lideri kazanır`
                    : 'Süre sınırı yok · Tam fetih'}
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label="Oyun tur sınırı seçimi"
                className="grid grid-cols-4 gap-1.5"
              >
                {TURN_LIMIT_OPTIONS.map((opt) => {
                  const active = selectedMaxTurns === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-turn-limit={String(opt.value ?? 'unlimited')}
                      onClick={() => onSelectMaxTurns(opt.value)}
                      className={`py-1.5 px-2 rounded text-xs font-mono-num font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#163046] border-[#38bdf8] text-[#e0f2fe]'
                          : 'bg-[#0b1622] border-[#24384c] text-[#9bb0c4] hover:text-[#f3ede0] hover:border-[#415e78]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onStartNewGame}
              className="px-7 py-3 rounded-lg bg-[#d4a853] hover:bg-[#e2b966] active:scale-[0.98] text-[#0e1824] font-bold text-sm tracking-wide transition-all cursor-pointer shadow-lg whitespace-nowrap shrink-0"
            >
              Seferi Başlat
            </button>

            {hasSavedGame && (
              <button
                type="button"
                onClick={onContinueSaved}
                className="px-5 py-3 rounded-lg bg-[#162738] hover:bg-[#1f364d] border border-[#d4a853]/45 text-[#f3ede0] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Kayıtlı Oyuna Devam Et
              </button>
            )}

            {isDesktop && onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label="Tam Ekran Aç veya Kapat"
                title="Tam Ekran (F11)"
                className="px-3.5 py-3 rounded-lg bg-[#112030] hover:bg-[#1a3046] border border-[#2d4359] text-[#cbd5e1] hover:text-[#f6efe1] text-sm transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Tam Ekran</span>
              </button>
            )}

            {isDesktop && onQuitDesktop && (
              <button
                type="button"
                onClick={onQuitDesktop}
                aria-label="Masaüstü Uygulamasından Çık"
                className="px-3.5 py-3 rounded-lg bg-[#27171b] hover:bg-[#3a2026] border border-[#7f1d1d]/60 text-[#fca5a5] text-sm font-semibold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Power className="w-4 h-4" />
                <span>Çıkış</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Single Flat Borderless Control-Hint Line */}
      <div className="relative z-10 px-6 md:px-14 pb-4">
        <p className="text-xs text-[#8fa3b7] tracking-wide">
          Şehre Tıkla: Yönet &amp; Sınır Saldırısı · Tekerlek: 16× Net Yakınlaştırma · Space: Tur Bitir · M: Ses · Esc: Duraklat{isDesktop ? ' · F11: Tam Ekran' : ''}
        </p>
      </div>
    </div>
  );
};
