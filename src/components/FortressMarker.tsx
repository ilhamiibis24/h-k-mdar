import React from 'react';

interface FortressMarkerProps {
  wallLevel: number;
  fillColor: string;
  borderColor: string;
  badgeText: string;
  isHidden?: boolean;
  isRange?: boolean;
  isSelected?: boolean;
  compact?: boolean;
  large?: boolean;
}

/**
 * Evolving architectural Castle / Fortress SVG emblem for cities on the World Map & Attack Planner.
 * Visually evolves across 5 fortification tiers as `wallLevel` increases (0 -> 1-2 -> 3-4 -> 5-6 -> 7-8):
 * - Tier 0 (Lv. 0): Field Outpost / Low Camp Fort
 * - Tier 1 (Lv. 1-2): Stone Keep with Battlements (Merlons)
 * - Tier 2 (Lv. 3-4): Twin-Turret Castle with Gatehouse Arch
 * - Tier 3 (Lv. 5-6): Grand Bastion Citadel with Gilded Parapets & Side Towers
 * - Tier 4 (Lv. 7-8): Imperial Armored Fortress with Triple Spires & Golden Shield Crest
 */
export const FortressMarker: React.FC<FortressMarkerProps> = ({
  wallLevel,
  fillColor,
  borderColor,
  badgeText,
  isHidden = false,
  isRange = false,
  isSelected = false,
  compact = false,
  large = false,
}) => {
  const tier =
    wallLevel >= 7 ? 4 : wallLevel >= 5 ? 3 : wallLevel >= 3 ? 2 : wallLevel >= 1 ? 1 : 0;

  const isWide = isRange || badgeText.length >= 4;
  const width = large ? 76 : compact ? (isWide ? 36 : 26) : isWide ? 42 : 30;
  const height = large ? 66 : compact ? 24 : 28;

  const bodyFill = isHidden ? '#152433' : isRange ? '#1e2c3d' : fillColor;
  const trimStroke = isSelected
    ? '#f6d279'
    : tier >= 3
      ? '#f6d279'
      : tier >= 1
        ? '#e5be6b'
        : borderColor;
  const towerHighlight = tier >= 3 ? '#f6d279' : tier >= 1 ? '#d4a853' : '#94a3b8';

  const fontSize = large
    ? 17
    : isRange
      ? 8.5
      : badgeText.length >= 3
        ? 9.5
        : 11;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 44 38"
      className="block overflow-visible select-none"
      aria-hidden="true"
    >
      {/* Subtle grounding drop shadow */}
      <ellipse cx="22" cy="35" rx={tier >= 3 ? 19 : tier >= 2 ? 16 : 13} ry="2.6" fill="rgba(4,9,15,0.68)" />

      {/* TIER 0: Outpost / Camp (Lv. 0) */}
      {tier === 0 && (
        <g>
          <path
            d="M 8 15 L 14 15 L 14 12 L 30 12 L 30 15 L 36 15 L 36 33 L 8 33 Z"
            fill={bodyFill}
            stroke={borderColor}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <line x1="11" y1="33" x2="33" y2="33" stroke="rgba(0,0,0,0.45)" strokeWidth="1.5" />
        </g>
      )}

      {/* TIER 1: Stone Keep with Battlements (Lv. 1-2) */}
      {tier === 1 && (
        <g>
          <path
            d="M 7 11 L 12 11 L 12 14 L 16 14 L 16 11 L 28 11 L 28 14 L 32 14 L 32 11 L 37 11 L 37 33 L 7 33 Z"
            fill={bodyFill}
            stroke={trimStroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Subtle masonry parapet band */}
          <line x1="8" y1="16.5" x2="36" y2="16.5" stroke="#0d1824" strokeOpacity="0.45" strokeWidth="1.3" />
          <path d="M 19 33 L 19 29 A 3 3 0 0 1 25 29 L 25 33 Z" fill="#0c1723" fillOpacity="0.55" />
        </g>
      )}

      {/* TIER 2: Twin-Turret Castle (Lv. 3-4) */}
      {tier === 2 && (
        <g>
          {/* Left & Right Corner Turrets */}
          <path
            d="M 5 8 L 9 8 L 9 11 L 12 11 L 12 8 L 15 8 L 15 14 L 29 14 L 29 8 L 32 8 L 32 11 L 35 11 L 35 8 L 39 8 L 39 33 L 5 33 Z"
            fill={bodyFill}
            stroke={trimStroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Central Keep Merlons */}
          <rect x="17" y="10.5" width="3" height="3.5" fill={towerHighlight} />
          <rect x="24" y="10.5" width="3" height="3.5" fill={towerHighlight} />
          {/* Tower Arrow Slits */}
          <line x1="10" y1="15" x2="10" y2="19" stroke="#0b1521" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="34" y1="15" x2="34" y2="19" stroke="#0b1521" strokeWidth="1.5" strokeLinecap="round" />
          {/* Gatehouse Arch */}
          <path d="M 18.5 33 L 18.5 29.5 A 3.5 3.5 0 0 1 25.5 29.5 L 25.5 33 Z" fill="#0a1420" fillOpacity="0.65" />
        </g>
      )}

      {/* TIER 3: Grand Bastion Citadel with Gilded Battlements (Lv. 5-6) */}
      {tier === 3 && (
        <g>
          {/* Outer Sloped Bastion Base */}
          <path
            d="M 3 11 L 7 11 L 7 14 L 10 14 L 10 9 L 14 9 L 14 6 L 17 6 L 17 9 L 27 9 L 27 6 L 30 6 L 30 9 L 34 9 L 34 14 L 37 14 L 37 11 L 41 11 L 41 31 L 39 34 L 5 34 L 3 31 Z"
            fill={bodyFill}
            stroke="#f6d279"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Twin Turret Caps */}
          <polygon points="10,9 15.5,3 21,9" fill="#d4a853" stroke="#0d1824" strokeWidth="0.9" />
          <polygon points="23,9 28.5,3 34,9" fill="#d4a853" stroke="#0d1824" strokeWidth="0.9" />
          {/* Armored Trim Line */}
          <line x1="5" y1="15.5" x2="39" y2="15.5" stroke="#f6d279" strokeOpacity="0.6" strokeWidth="1.2" />
          <path d="M 18 34 L 18 30 A 4 4 0 0 1 26 30 L 26 34 Z" fill="#09131e" fillOpacity="0.72" />
        </g>
      )}

      {/* TIER 4: Imperial Armored Citadel with Triple Spires & Golden Crest (Lv. 7-8) */}
      {tier === 4 && (
        <g>
          {/* Outer Star-Fortress Wings */}
          <path
            d="M 2 13 L 6 10 L 10 13 L 10 8 L 15 8 L 15 6 L 29 6 L 29 8 L 34 8 L 34 13 L 38 10 L 42 13 L 41 31 L 37 35 L 7 35 L 3 31 Z"
            fill={bodyFill}
            stroke="#fde68a"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Triple Imperial Spires */}
          <polygon points="10,8 13,2 16,8" fill="#f6d279" stroke="#0b1521" strokeWidth="0.9" />
          <polygon points="18,6 22,0 26,6" fill="#fef08a" stroke="#0b1521" strokeWidth="1" />
          <polygon points="28,8 31,2 34,8" fill="#f6d279" stroke="#0b1521" strokeWidth="0.9" />
          {/* Golden Fortification Belt */}
          <line x1="4" y1="15" x2="40" y2="15" stroke="#fde68a" strokeOpacity="0.75" strokeWidth="1.4" />
          <line x1="6" y1="31.5" x2="38" y2="31.5" stroke="#d4a853" strokeOpacity="0.65" strokeWidth="1.2" />
          <path d="M 18 35 L 18 30.5 A 4 4 0 0 1 26 30.5 L 26 35 Z" fill="#08111b" fillOpacity="0.8" />
        </g>
      )}

      {/* Dark Backing Pill Behind Garrison Number for Razor-Sharp Legibility */}
      <rect
        x={isWide ? 7 : 10}
        y="16.5"
        width={isWide ? 30 : 24}
        height="13.5"
        rx="3.5"
        fill="rgba(7, 14, 22, 0.72)"
      />

      {/* Garrison Count / Estimate / Hidden '?' */}
      <text
        x="22"
        y="26.5"
        textAnchor="middle"
        fill={isHidden ? '#cbd5e1' : isRange ? '#fef3c7' : '#ffffff'}
        fontFamily="JetBrains Mono, ui-monospace, monospace"
        fontSize={fontSize}
        fontWeight="800"
        style={{
          paintOrder: 'stroke',
          stroke: 'rgba(6, 12, 19, 0.9)',
          strokeWidth: '1.6px',
        }}
      >
        {badgeText}
      </text>
    </svg>
  );
};
