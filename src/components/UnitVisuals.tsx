import React from 'react';
import { ArmyComposition, UnitType } from '../game/types';
import { UNIT_ORDER } from '../game/worldData';

export interface UnitVisualMeta {
  shortName: string;
  title: string;
  accent: string;
  bgClass: string;
  borderClass: string;
  tacticalSummary: string;
  bestFor: string;
}

export const UNIT_VISUAL_META: Record<UnitType, UnitVisualMeta> = {
  infantry: {
    shortName: 'Mekanize',
    title: 'Mekanize Piyade Tümeni',
    accent: '#93c5fd',
    bgClass: 'bg-[#13263a]',
    borderClass: 'border-[#3b82f6]/40',
    tacticalSummary: 'Zırhlı personel taşıyıcılı, ucuz ve dayanıklı cephe tümeni.',
    bestFor: 'Şehir savunması & geniş cephe hattı',
  },
  cavalry: {
    shortName: 'Tank',
    title: 'Zırhlı Tank Tümeni',
    accent: '#fbbf24',
    bgClass: 'bg-[#252116]',
    borderClass: 'border-[#f59e0b]/45',
    tacticalSummary: 'Yüksek zırh ve blitzkrieg taarruz gücüyle sınırı yarar.',
    bestFor: 'Sınır yarma & hızlı şehir fethi',
  },
  artillery: {
    shortName: 'Füze/Topçu',
    title: 'Füze & Topçu Bataryası',
    accent: '#f87171',
    bgClass: 'bg-[#29191d]',
    borderClass: 'border-[#ef4444]/45',
    tacticalSummary: 'Her batarya düşman tahkimat ve sur bonusunu %25 kırar.',
    bestFor: 'Ağır tahkimatlı başkent & kale kuşatması',
  },
  elite: {
    shortName: 'SİHA/Özel',
    title: 'SİHA & Özel Kuvvetler',
    accent: '#c4b5fd',
    bgClass: 'bg-[#1f1b33]',
    borderClass: 'border-[#8b5cf6]/50',
    tacticalSummary: 'İnsansız hava destekli, hem hücumda hem savunmada en güçlü birlik.',
    bestFor: 'Stratejik nokta harekâtı & kesin zafer',
  },
  aircraft: {
    shortName: 'Uçak',
    title: 'Savaş Uçağı Filosu',
    accent: '#38bdf8',
    bgClass: 'bg-[#102838]',
    borderClass: 'border-[#38bdf8]/50',
    tacticalSummary: 'Havalimanından kalkan hava üstünlük filosu; surları %30 kırar ve yıkıcı darbe vurur.',
    bestFor: 'Hava üstünlüğü, kale kırma & derin taarruz',
  },
  marines: {
    shortName: 'Amfibi',
    title: 'Amfibi Deniz Komandosu',
    accent: '#2dd4bf',
    bgClass: 'bg-[#0e2a2c]',
    borderClass: 'border-[#2dd4bf]/50',
    tacticalSummary: 'Deniz aşırı çıkarma harekâtlarında +%45 taarruz bonusu kazanır (Teknoloji + Liman).',
    bestFor: 'Deniz aşırı seferler & kıyı şehir fethi',
  },
  stealth_bomber: {
    shortName: 'Hayalet',
    title: 'Hayalet Bombardıman Filosu',
    accent: '#e879f9',
    bgClass: 'bg-[#281633]',
    borderClass: 'border-[#e879f9]/50',
    tacticalSummary: 'Radar görünmez stratejik bombardıman filosu; surları %55 parçalar (Teknoloji + Havalimanı Sv.2).',
    bestFor: 'Ağır tahkimat imhası & derin stratejik darbe',
  },
  mercenary: {
    shortName: 'Paralı',
    title: 'Paralı Asker Alayı',
    accent: '#fb923c',
    bgClass: 'bg-[#2c1b12]',
    borderClass: 'border-[#fb923c]/50',
    tacticalSummary: 'İnsan gücü veya çelik harcamadan altınla anında kiralanır; yüksek bakım gideri taşır.',
    bestFor: 'Acil cephe takviyesi & hızlı baskın',
  },
};

export const UnitEmblem: React.FC<{
  type: UnitType;
  size?: number;
  className?: string;
}> = ({ type, size = 18, className = '' }) => {
  const color = UNIT_VISUAL_META[type].accent;

  if (type === 'infantry') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect
          x="3.5"
          y="5.5"
          width="17"
          height="13"
          rx="2"
          stroke={color}
          strokeWidth="1.75"
          fill={color}
          fillOpacity="0.16"
        />
        <path
          d="M5 7L19 17M19 7L5 17"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="4.2"
          ry="2.6"
          stroke={color}
          strokeWidth="1.6"
          fill="#0d1824"
        />
      </svg>
    );
  }

  if (type === 'cavalry') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect
          x="3.5"
          y="13"
          width="17"
          height="5"
          rx="2.5"
          stroke={color}
          strokeWidth="1.8"
          fill={color}
          fillOpacity="0.18"
        />
        <path
          d="M7 13L8.8 9H14.5L16.5 13"
          stroke={color}
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M14.5 10.5H21"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="7.5" cy="15.5" r="0.9" fill={color} />
        <circle cx="12" cy="15.5" r="0.9" fill={color} />
        <circle cx="16.5" cy="15.5" r="0.9" fill={color} />
      </svg>
    );
  }

  if (type === 'artillery') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M5 14L17 6.8L19.2 10.4L8.2 17"
          stroke={color}
          strokeWidth="1.8"
          fill={color}
          fillOpacity="0.2"
          strokeLinejoin="round"
        />
        <circle
          cx="10.5"
          cy="16.8"
          r="3"
          stroke={color}
          strokeWidth="1.8"
          fill="#0d1824"
        />
        <circle cx="10.5" cy="16.8" r="0.9" fill={color} />
        <path
          d="M19.6 5.8L21.5 4.8M20.4 8.8L22.2 8.4"
          stroke={color}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === 'aircraft') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M12 2.5L14.2 8.5L21 13.2L20.5 15.2L14 13.2L13.6 18.2L16.5 20V21.5L12 20.2L7.5 21.5V20L10.4 18.2L10 13.2L3.5 15.2L3 13.2L9.8 8.5L12 2.5Z"
          stroke={color}
          strokeWidth="1.5"
          fill={color}
          fillOpacity="0.24"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === 'marines') {
    // Amphibious Marine Anchor & Wave Crest
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <circle cx="12" cy="5.5" r="2.1" stroke={color} strokeWidth="1.7" />
        <path
          d="M12 7.6V19.5M8 10.5H16M5.5 15.2C6.8 18.3 9.2 19.8 12 19.8C14.8 19.8 17.2 18.3 18.5 15.2"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M4.5 16L6 14.3L7.5 16.5M19.5 16L18 14.3L16.5 16.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'stealth_bomber') {
    // B-2 Flying-Wing Stealth Bomber Silhouette
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M12 4.5L22 14L17.2 16.5L14.5 14.6L12 16.8L9.5 14.6L6.8 16.5L2 14L12 4.5Z"
          stroke={color}
          strokeWidth="1.65"
          fill={color}
          fillOpacity="0.25"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="10.5" r="1.2" fill={color} />
      </svg>
    );
  }

  if (type === 'mercenary') {
    // Crossed Swords Mercenary Crest
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M5 19L18.5 5.5M19 19L5.5 5.5"
          stroke={color}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M4.2 15.2L8.8 19.8M19.8 15.2L15.2 19.8"
          stroke={color}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="2.2" fill="#0d1824" stroke={color} strokeWidth="1.5" />
      </svg>
    );
  }

  // Drone / Special Forces delta wing emblem
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 3.5L20.5 14.5L14.5 14.5L12 20L9.5 14.5L3.5 14.5L12 3.5Z"
        stroke={color}
        strokeWidth="1.75"
        fill={color}
        fillOpacity="0.22"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11.5" r="1.7" fill={color} />
    </svg>
  );
};

export const GarrisonStrip: React.FC<{
  garrison: ArmyComposition;
  compact?: boolean;
  hideEmpty?: boolean;
}> = ({ garrison, compact = false, hideEmpty = false }) => {
  const unitsToShow = hideEmpty
    ? UNIT_ORDER.filter((u) => (garrison[u] ?? 0) > 0)
    : UNIT_ORDER;

  if (hideEmpty && unitsToShow.length === 0) {
    return (
      <div className="text-[11px] text-[#7a90a6] italic py-1 px-2 rounded bg-[#0d1722] border border-[#1d2f42]">
        Konuşlu birlik yok
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-1">
      {unitsToShow.map((u) => {
        const count = garrison[u] ?? 0;
        const meta = UNIT_VISUAL_META[u];
        return (
          <div
            key={u}
            className={`flex flex-col items-center justify-center rounded border ${
              compact ? 'py-1 px-0.5' : 'py-1.5 px-1'
            } ${
              count > 0
                ? `${meta.bgClass} ${meta.borderClass}`
                : 'bg-[#0e1925] border-[#1f3144] opacity-45'
            }`}
            title={`${meta.title}: ${meta.tacticalSummary}`}
          >
            <div className="flex items-center gap-0.5">
              <UnitEmblem type={u} size={compact ? 11 : 13} />
              <span className="font-mono-num text-[11px] font-bold text-[#f6efe1]">{count}</span>
            </div>
            <span className="text-[9px] text-[#9bb0c4] mt-0.5 leading-none truncate max-w-full">
              {meta.shortName}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const UnitStatBar: React.FC<{
  label: string;
  value: number;
  max: number;
  color: string;
}> = ({ label, value, max, color }) => {
  const pct = Math.max(8, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className="flex items-center gap-2 text-[11px]">
      <span className="w-14 text-[#8fa3b7] shrink-0">{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-[#0d1824] overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-6 text-right font-mono-num font-bold text-[#f3ede0] shrink-0">
        {value}
      </span>
    </div>
  );
};
