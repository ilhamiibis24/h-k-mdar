import React from 'react';
import { FlagSpec } from '../game/types';

interface CountryFlagProps {
  flag: FlagSpec;
  title?: string;
  className?: string;
  size?: number;
  width?: number;
  height?: number;
}

export const CountryFlag: React.FC<CountryFlagProps> = ({
  flag,
  title,
  className = '',
  size,
  width,
  height,
}) => {
  const resolvedWidth = width ?? size ?? 22;
  const resolvedHeight = height ?? Math.round(resolvedWidth * (2 / 3));
  const c = flag.colors;
  const c0 = c[0] ?? '#334155';
  const c1 = c[1] ?? '#ffffff';
  const c2 = c[2] ?? '#ef4444';
  const c3 = c[3] ?? '#fcd34d';

  const renderPattern = () => {
    switch (flag.pattern) {
      case 'tr':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <circle cx="12" cy="10" r="5" fill={c1} />
            <circle cx="13.5" cy="10" r="4" fill={c0} />
            <polygon
              points="18.2,10 19.6,10.5 19.6,12 20.5,10.8 22,11.2 21.1,10 22,8.8 20.5,9.2 19.6,8 19.6,9.5"
              fill={c1}
            />
          </>
        );
      case 'us':
        return (
          <>
            <rect width="30" height="20" fill={c1} />
            {[0, 3.1, 6.2, 9.3, 12.4, 15.5, 18.5].map((y, i) => (
              <rect key={i} y={y} width="30" height="1.6" fill={c0} />
            ))}
            <rect width="13" height="10.8" fill={c2} />
            <circle cx="3.5" cy="3" r="0.8" fill={c1} />
            <circle cx="6.5" cy="3" r="0.8" fill={c1} />
            <circle cx="9.5" cy="3" r="0.8" fill={c1} />
            <circle cx="5" cy="5.5" r="0.8" fill={c1} />
            <circle cx="8" cy="5.5" r="0.8" fill={c1} />
            <circle cx="3.5" cy="8" r="0.8" fill={c1} />
            <circle cx="6.5" cy="8" r="0.8" fill={c1} />
            <circle cx="9.5" cy="8" r="0.8" fill={c1} />
          </>
        );
      case 'gb':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <path d="M0,0 L30,20 M30,0 L0,20" stroke={c1} strokeWidth="4" />
            <path d="M0,0 L30,20 M30,0 L0,20" stroke={c2} strokeWidth="1.8" />
            <path d="M15,0 V20 M0,10 H30" stroke={c1} strokeWidth="5.5" />
            <path d="M15,0 V20 M0,10 H30" stroke={c2} strokeWidth="3.2" />
          </>
        );
      case 'jp':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <circle cx="15" cy="10" r="5.2" fill={c1} />
          </>
        );
      case 'cn':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <circle cx="6.5" cy="6.2" r="2.3" fill={c1} />
            <circle cx="11.2" cy="3.5" r="0.8" fill={c1} />
            <circle cx="12.6" cy="5.5" r="0.8" fill={c1} />
            <circle cx="12.4" cy="8" r="0.8" fill={c1} />
            <circle cx="10.8" cy="9.8" r="0.8" fill={c1} />
          </>
        );
      case 'kr':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <circle cx="15" cy="10" r="4.6" fill={c2} />
            <path d="M10.4,10 A4.6,4.6 0 0,1 19.6,10 A2.3,2.3 0 0,1 15,10 A2.3,2.3 0 0,0 10.4,10 Z" fill={c1} />
            <path d="M5,4 L8,7 M22,4 L25,7 M5,16 L8,13 M22,16 L25,13" stroke="#111" strokeWidth="1.2" />
          </>
        );
      case 'gr':
        return (
          <>
            <rect width="30" height="20" fill={c1} />
            {[0, 4.4, 8.8, 13.2, 17.6].map((y, i) => (
              <rect key={i} y={y} width="30" height="2.2" fill={c0} />
            ))}
            <rect width="11" height="11" fill={c0} />
            <path d="M5.5,0 V11 M0,5.5 H11" stroke={c1} strokeWidth="2.2" />
          </>
        );
      case 'br':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <polygon points="15,2.5 27,10 15,17.5 3,10" fill={c1} />
            <circle cx="15" cy="10" r="4" fill={c2} />
            <path d="M11.2,9.5 Q15,8 18.8,10.5" fill="none" stroke="#fff" strokeWidth="0.9" />
          </>
        );
      case 'ca':
        return (
          <>
            <rect width="30" height="20" fill={c1} />
            <rect x="0" width="7.5" height="20" fill={c0} />
            <rect x="22.5" width="7.5" height="20" fill={c0} />
            <polygon points="15,4.5 16.5,8.5 19.5,8 17.5,11 18.5,13 15.6,12.5 15.6,15.5 14.4,15.5 14.4,12.5 11.5,13 12.5,11 10.5,8 13.5,8.5" fill={c0} />
          </>
        );
      case 'au':
      case 'nz':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <rect width="13" height="10" fill={c0} />
            <path d="M0,0 L13,10 M13,0 L0,10" stroke={c1} strokeWidth="1.6" />
            <path d="M6.5,0 V10 M0,5 H13" stroke={c1} strokeWidth="2.4" />
            <path d="M6.5,0 V10 M0,5 H13" stroke={c2} strokeWidth="1.3" />
            <circle cx="22" cy="6" r="1.2" fill={flag.pattern === 'nz' ? c2 : c1} />
            <circle cx="25" cy="10" r="1.1" fill={flag.pattern === 'nz' ? c2 : c1} />
            <circle cx="20" cy="12" r="1.1" fill={flag.pattern === 'nz' ? c2 : c1} />
            <circle cx="22.5" cy="16" r="1.3" fill={flag.pattern === 'nz' ? c2 : c1} />
          </>
        );
      case 'in':
        return (
          <>
            <rect width="30" height="6.7" fill={c0} />
            <rect y="6.7" width="30" height="6.6" fill={c1} />
            <rect y="13.3" width="30" height="6.7" fill={c2} />
            <circle cx="15" cy="10" r="2.3" fill="none" stroke={c3} strokeWidth="0.9" />
            <circle cx="15" cy="10" r="0.6" fill={c3} />
          </>
        );
      case 'sa':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <line x1="7" y1="8.5" x2="23" y2="8.5" stroke={c1} strokeWidth="1.6" strokeDasharray="3 1.5" />
            <line x1="8" y1="13" x2="22" y2="13" stroke={c1} strokeWidth="1.2" />
          </>
        );
      case 'il':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <rect y="2.5" width="30" height="2.4" fill={c1} />
            <rect y="15.1" width="30" height="2.4" fill={c1} />
            <polygon points="15,6.8 18,12.2 12,12.2" fill="none" stroke={c1} strokeWidth="0.9" />
            <polygon points="15,13.2 18,7.8 12,7.8" fill="none" stroke={c1} strokeWidth="0.9" />
          </>
        );
      case 'ch':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <rect x="13" y="4.5" width="4" height="11" fill={c1} />
            <rect x="9.5" y="8" width="11" height="4" fill={c1} />
          </>
        );
      case 'az':
        return (
          <>
            <rect width="30" height="6.7" fill={c0} />
            <rect y="6.7" width="30" height="6.6" fill={c1} />
            <rect y="13.3" width="30" height="6.7" fill={c2} />
            <circle cx="14.2" cy="10" r="2.2" fill={c3} />
            <circle cx="15" cy="10" r="1.7" fill={c1} />
            <circle cx="17.2" cy="10" r="0.9" fill={c3} />
          </>
        );
      case 'pk':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <rect width="7.5" height="20" fill={c1} />
            <circle cx="18.5" cy="10" r="4.3" fill={c1} />
            <circle cx="20" cy="9.3" r="3.6" fill={c0} />
            <circle cx="21.2" cy="8.5" r="1.1" fill={c1} />
          </>
        );
      case 'za':
        return (
          <>
            <rect width="30" height="10" fill={c2} />
            <rect y="10" width="30" height="10" fill={c3} />
            <path d="M0,0 L12,10 L0,20" fill="#111" />
            <path d="M0,2.5 L10,10 L0,17.5 M10,10 H30" fill="none" stroke="#fff" strokeWidth="5.2" />
            <path d="M0,2.5 L10,10 L0,17.5 M10,10 H30" fill="none" stroke={c0} strokeWidth="3.2" />
          </>
        );
      case 'nordic':
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            {c[2] && <path d="M10.5,0 V20 M0,10 H30" stroke={c[2]} strokeWidth="4.6" />}
            <path d="M10.5,0 V20 M0,10 H30" stroke={c1} strokeWidth="2.8" />
          </>
        );
      case 'eu_cross':
        return (
          <>
            <rect width="15" height="10" fill={c0} />
            <rect x="15" width="15" height="10" fill={c1} />
            <rect y="10" width="15" height="10" fill={c1} />
            <rect x="15" y="10" width="15" height="10" fill={c0} />
            <path d="M15,0 V20 M0,10 H30" stroke={c2} strokeWidth="3" />
          </>
        );
      case 'h3':
        return (
          <>
            <rect width="30" height="6.7" fill={c0} />
            <rect y="6.7" width="30" height="6.6" fill={c1} />
            <rect y="13.3" width="30" height="6.7" fill={c2} />
          </>
        );
      case 'h3_star':
        return (
          <>
            <rect width="30" height="6.7" fill={c0} />
            <rect y="6.7" width="30" height="6.6" fill={c1} />
            <rect y="13.3" width="30" height="6.7" fill={c2} />
            <circle cx="15" cy="10" r="1.9" fill={c3} />
          </>
        );
      case 'h3_crescent':
        return (
          <>
            <rect width="30" height="6.7" fill={c0} />
            <rect y="6.7" width="30" height="6.6" fill={c1} />
            <rect y="13.3" width="30" height="6.7" fill={c2} />
            <circle cx="14.5" cy="10" r="2.1" fill={c3} />
            <circle cx="15.4" cy="10" r="1.6" fill={c1} />
          </>
        );
      case 'v3':
        return (
          <>
            <rect width="10" height="20" fill={c0} />
            <rect x="10" width="10" height="20" fill={c1} />
            <rect x="20" width="10" height="20" fill={c2} />
          </>
        );
      case 'h2':
        return (
          <>
            <rect width="30" height="10" fill={c0} />
            <rect y="10" width="30" height="10" fill={c1} />
          </>
        );
      case 'v2':
        return (
          <>
            <rect width="15" height="20" fill={c0} />
            <rect x="15" width="15" height="20" fill={c1} />
          </>
        );
      case 'tri_left':
        return (
          <>
            <rect width="30" height="10" fill={c0} />
            <rect y="10" width="30" height="10" fill={c1} />
            <polygon points="0,0 13,10 0,20" fill={c2} />
          </>
        );
      case 'canton_star':
      default:
        return (
          <>
            <rect width="30" height="20" fill={c0} />
            <circle cx="15" cy="10" r="4" fill={c1} />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 30 20"
      width={resolvedWidth}
      height={resolvedHeight}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={`shrink-0 rounded-[2px] border border-white/25 shadow-xs ${className}`}
    >
      {renderPattern()}
    </svg>
  );
};
