import React, { useEffect, useState } from 'react';
import { Monitor } from 'lucide-react';

const MIN_DESKTOP_WIDTH = 700;

export const DesktopOnlyGuard: React.FC = () => {
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window === 'undefined' ? 1440 : window.innerWidth
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isElectronDesktop = Boolean(
    typeof window !== 'undefined' && window.hukumdarDesktop?.isDesktop
  );

  if (isElectronDesktop || viewportWidth >= MIN_DESKTOP_WIDTH) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Masaüstü Bilgisayar Gerekli"
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#09131f] text-[#f3ede0]"
    >
      <div className="w-full max-w-[360px] rounded-xl bg-[#101e2d] border border-[#d4a853]/50 shadow-2xl p-6 flex flex-col items-center text-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#16293d] border border-[#d4a853]/55 flex items-center justify-center">
          <Monitor className="w-7 h-7 text-[#f6d279]" />
        </div>

        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-xl font-bold tracking-wide text-[#f6efe1]">
            MASAÜSTÜ BİLGİSAYAR GEREKLİ
          </h1>
          <p className="text-xs leading-relaxed text-[#b8c6d4]">
            Hükümdar; 156 ülke, 1.343 şehir sınırı, detaylı HOI4 harita yönetimi ve fare kontrolleri
            için yalnızca masaüstü bilgisayar ve Windows (.exe) uygulamasında oynanacak şekilde
            tasarlandı.
          </p>
        </div>

        <div className="w-full rounded-lg bg-[#0c1724] border border-[#24394e] px-3.5 py-2.5 text-[11px] text-[#9bb0c4] flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span>Mevcut Ekran Genişliği</span>
            <span className="font-mono-num font-bold text-[#fca5a5]">{viewportWidth}px</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Gerekli Minimum Genişlik</span>
            <span className="font-mono-num font-bold text-[#6ee7b7]">{MIN_DESKTOP_WIDTH}px+</span>
          </div>
        </div>

        <p className="text-[11px] text-[#7f95ab]">
          Lütfen oyunu bir Windows PC veya geniş ekran masaüstü tarayıcıdan açın.
        </p>
      </div>
    </div>
  );
};
