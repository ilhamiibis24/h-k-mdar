import React from 'react';
import { BookOpen, Eye, Factory, MapPin, Ship, X } from 'lucide-react';
import { UNIT_ORDER } from '../game/worldData';
import { BORDER_RECON_COST, SPY_MISSION_COST } from '../game/rules';
import { UNIT_VISUAL_META, UnitEmblem } from './UnitVisuals';

interface GuideModalProps {
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ onClose }) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Hızlı Oyun Rehberi"
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070f18]/80"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[900px] max-h-[86vh] flex flex-col bg-[#101e2d] border border-[#d4a853]/45 rounded-lg shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-[#152638] border-b border-[#2b4056]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#d4a853]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#f6efe1]">
                Hükümdar 2025 — Komuta Rehberi
              </h2>
              <p className="text-xs text-[#9bb0c4]">
                Garnizon / Saha Ordusu ayrımı, çok turlu deniz aşırı seferler, 37 dallı teknoloji ve paralı askerler
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Rehberi kapat"
            className="w-9 h-9 flex items-center justify-center rounded-md text-[#9bb0c4] hover:text-[#f3ede0] hover:bg-[#1f354c] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto war-scroll p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: Separate Garrison vs Field Army & New Layout */}
          <div className="p-4 rounded-md bg-[#142435] border border-[#273d54] flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#fde68a]">
              <MapPin className="w-4 h-4 text-[#d4a853]" />
              <span>1. Kale Garnizonu ve Saha Ordusu Ayrımı</span>
            </div>
            <p className="text-xs text-[#c5d2df] leading-relaxed">
              Haritada her şehirde <strong>Kale Simgesi</strong> sur içindeki <em>Garnizonu</em>, yanındaki <strong>⚔ Altın Rozet</strong> ise mobil <em>Saha Ordusunu</em> gösterir.
            </p>
            <ul className="text-xs text-[#9bb0c4] flex flex-col gap-1.5 mt-0.5">
              <li>• <strong className="text-[#93c5fd]">Kale Garnizonu:</strong> Şehir surlarından tam savunma bonusu alır; sol panelden <em>Sahaya Çıkar</em> ile mobil orduya aktarılabilir.</li>
              <li>• <strong className="text-[#fde68a]">Saha Ordusu:</strong> Taarruz ve seferlerde ilk hareket eden kuvvettir; yeni basılan askerler seçimine göre doğrudan Sahaya veya Garnizona gider.</li>
              <li>• <strong className="text-[#6ee7b7]">Din &amp; Mutluluk:</strong> Farklı dinden şehirde huzursuzluk doğar; Din Adamı ve Refah/Şenlik ile geliri ve düzeni koru.</li>
            </ul>
          </div>

          {/* Card 2: 8 Unit Classes & Mercenaries */}
          <div className="p-4 rounded-md bg-[#142435] border border-[#273d54] flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#fde68a]">
              <Factory className="w-4 h-4 text-[#e5be6b]" />
              <span>2. 8 Birlik Sınıfı &amp; Paralı Asker Pazarı</span>
            </div>
            <p className="text-xs text-[#c5d2df] leading-relaxed">
              Alt komuta çubuğundaki <strong>Paralı Asker</strong> pazarından acil savaş kuvveti kiralayabilir (yüksek bakım, anında saha ordusu), Ar-Ge ile <strong>Deniz Piyadesi</strong> ve <strong>Hayalet Bombardıman</strong> açabilirsin.
            </p>
            <div className="flex flex-col gap-1 mt-0.5">
              {UNIT_ORDER.map((u) => {
                const meta = UNIT_VISUAL_META[u];
                const reqLabel =
                  u === 'mercenary'
                    ? 'Paralı Pazar'
                    : u === 'stealth_bomber'
                      ? 'Hava Sv.3 + Ar-Ge'
                      : u === 'marines'
                        ? 'Liman Sv.2 + Ar-Ge'
                        : u === 'aircraft'
                          ? 'Hava Sv.1'
                          : u === 'elite'
                            ? 'Üs Sv.4'
                            : u === 'artillery'
                              ? 'Üs Sv.3'
                              : u === 'cavalry'
                                ? 'Üs Sv.2'
                                : 'Üs Sv.1';
                return (
                  <div
                    key={u}
                    className="flex items-center gap-2 text-xs px-2 py-1 rounded bg-[#0f1c2a] border border-[#22364a]"
                  >
                    <UnitEmblem type={u} size={15} className="shrink-0" />
                    <span className="font-bold text-[#f6efe1]">{meta.shortName}</span>
                    <span className="text-[10px] text-[#d4a853] whitespace-nowrap">{reqLabel}</span>
                    <span className="text-[10.5px] text-[#9bb0c4] truncate ml-auto">{meta.bestFor}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card 3: Multi-Turn Overseas Naval Expeditions & 37-Node Branching Tech Tree */}
          <div className="p-4 rounded-md bg-[#142435] border border-[#06b6d4]/45 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#cffafe]">
              <Ship className="w-4 h-4 text-[#22d3ee]" />
              <span>3. Çok Turlu Deniz Aşırı Seferler &amp; 37 Teknoloji</span>
            </div>
            <ul className="text-xs text-[#9bb0c4] flex flex-col gap-1.5 mt-0.5 leading-relaxed">
              <li>
                • <strong className="text-[#67e8f9]">Deniz Aşırı Donanma:</strong> Liman Sv.1+ kıyı şehirlerinden dünyanın herhangi bir kıyı şehrine mesafeye bağlı (1–6 tur) çıkarma veya takviye filosu yolla. Filolar haritada canlı ilerler ve istenirse geri çağrılabilir.
              </li>
              <li>
                • <strong className="text-[#fde68a]">6 Dal / 37 Dallı Teknoloji:</strong> Her disiplin üst ve alt kollara ayrılır. Deniz Piyadesi, Hayalet Bombardıman, Oto-Garnizon, Yörünge Radarı, Paralı Asker Loncaları ve Uçak Gemisi Grupları açabilirsin.
              </li>
              <li>
                • <strong className="text-[#fca5a5]">Müttefik Çağrısı &amp; Şehir Satın Alma:</strong> Diplomaside yüksek ilişkiyle müttefikleri savaşa çağırabilir veya barışçıl şehir satın alma teklifi yapabilirsin.
              </li>
            </ul>
          </div>

          {/* Card 4: 4 Ways to See Enemy Troops */}
          <div className="p-4 rounded-md bg-[#142435] border border-[#38bdf8]/40 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#7dd3fc]">
              <Eye className="w-4 h-4 text-[#38bdf8]" />
              <span>4. Düşman Garnizonu &amp; İstihbarat</span>
            </div>
            <p className="text-xs text-[#c5d2df] leading-relaxed">
              Uzak düşman şehirlerinde kuvvetler <strong>?</strong> olarak gizlidir. Açığa çıkarmak için 4 yol vardır:
            </p>
            <ul className="text-xs text-[#9bb0c4] flex flex-col gap-1.5 mt-0.5">
              <li>
                <strong className="text-[#f3ede0]">1) Sınır &amp; Liman Gözcülüğü:</strong> Komşuluk tahmin (~) verir; sınırda Üs Sv.3 veya Liman Sv.3 kesin garnizon ve saha sayısını açar.
              </li>
              <li>
                <strong className="text-[#f3ede0]">2) Casus ({SPY_MISSION_COST}A) &amp; Sınır Keşfi ({BORDER_RECON_COST}A):</strong> Siber Harp teknolojisiyle %40 ucuzlar.
              </li>
              <li>
                <strong className="text-[#f3ede0]">3) Uydu &amp; Yörünge Radarı:</strong> Hava/Uzay alt yolundaki Yörünge Radarı tüm dünya kıyı ve büyük şehirlerini açığa çıkarır.
              </li>
              <li>
                <strong className="text-[#f3ede0]">4) Diplomasi:</strong> Ticaret anlaşması tahmin (~), İttifak tam istihbarat verir.
              </li>
            </ul>
          </div>
        </div>

        <div className="px-5 py-3 bg-[#0e1b29] border-t border-[#24384c] flex items-center justify-between">
          <span className="text-[11px] text-[#8fa3b7]">
            Kısayollar: Boşluk = Turu Bitir · Esc = Paneli Kapat · Çift Tık = Haritaya Yaklaş
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md bg-[#d4a853] hover:bg-[#e3ba68] text-[#0d1824] font-bold text-xs cursor-pointer"
          >
            Anladım, Haritaya Dön
          </button>
        </div>
      </div>
    </div>
  );
};
