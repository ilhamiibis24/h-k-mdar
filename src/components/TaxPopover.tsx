import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { BudgetBreakdown, GameState } from '../game/types';
import { TAX_RATES } from '../game/rules';
import { CountryFlag } from './CountryFlag';

interface TaxPopoverProps {
  state: GameState;
  budget: BudgetBreakdown;
  onChangeTaxRate: (rate: number) => void;
  onClose: () => void;
}

export const TaxPopover: React.FC<TaxPopoverProps> = ({
  state,
  budget,
  onChangeTaxRate,
  onClose,
}) => {
  const player = state.nations[state.playerNationId];

  const taxTierNote =
    player.taxRate <= 15
      ? 'Halk memnuniyeti yükselir, şehir insan gücü hızla toparlanır.'
      : player.taxRate === 20
        ? 'Dengeli vergi politikası. Gelir ve toplumsal huzur uyumlu.'
        : player.taxRate <= 30
          ? 'Yüksek vergi hazineyi doldurur ancak halk memnuniyetini aşındırır.'
          : 'Ağır vergi yükü! İstikrar %30 altına düşerse vergi grevi ve gelir kaybı başlar.';

  return (
    <div
      role="dialog"
      aria-label="Hazine ve Ülke Vergilendirmesi"
      className="pointer-events-auto fixed left-1/2 -translate-x-1/2 top-[64px] z-30 w-[calc(100vw-24px)] max-w-[450px] bg-[#101e2d] border border-[#d4a853]/45 rounded-lg shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3 bg-[#152638] border-b border-[#2b4056]">
        <div className="flex items-center gap-2.5">
          <CountryFlag flag={player.flag} size={22} />
          <div>
            <h2 className="font-display text-sm font-bold text-[#f6efe1]">
              Hazine ve Ülke Vergilendirmesi
            </h2>
            <p className="text-[11px] text-[#9bb0c4]">
              Vergi oranı tüm şehirlerin gelirini ve halk istikrarını belirler.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Vergi panelini kapat"
          className="w-8 h-8 flex items-center justify-center rounded text-[#9bb0c4] hover:text-[#f3ede0] hover:bg-[#1f354c] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex flex-col gap-3.5">
        {/* Player Nation Buff Banner */}
        <div className="flex items-start gap-2 px-3 py-2 rounded bg-[#142537] border border-[#2a4056] text-[11px]">
          <Sparkles className="w-3.5 h-3.5 text-[#f6d279] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#fde68a]">{player.buff.name}:</span>{' '}
            <span className="text-[#a8bacb]">{player.buff.summary}</span>
          </div>
        </div>

        {/* Tax Rate Segmented Selector */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#e6decb]">Ülke Vergi Oranı</span>
            <span className="font-mono-num font-bold text-[#f6d279]">%{player.taxRate}</span>
          </div>

          <div
            role="radiogroup"
            aria-label="Vergi oranı seçimi"
            className="grid grid-cols-7 gap-1 bg-[#0c1723] p-1 rounded-md border border-[#24384c]"
          >
            {TAX_RATES.map((rate) => {
              const active = player.taxRate === rate;
              return (
                <button
                  key={rate}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeTaxRate(rate)}
                  className={`py-2 rounded text-xs font-mono-num font-bold transition-colors cursor-pointer ${
                    active
                      ? rate >= 30
                        ? 'bg-[#c83e37] text-white'
                        : 'bg-[#d4a853] text-[#0d1824]'
                      : 'text-[#9bb0c4] hover:text-[#f3ede0] hover:bg-[#172a3d]'
                  }`}
                >
                  %{rate}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-[#a8b9c9] leading-relaxed">{taxTierNote}</p>
        </div>

        {/* Itemized Budget Breakdown */}
        <div className="flex flex-col gap-1.5 text-xs border-t border-[#24384c] pt-3">
          <div className="flex justify-between text-[#c8d5e2]">
            <span>Şehir Vergi Gelirleri</span>
            <span className="font-mono-num text-[#6ee7b7]">+{budget.taxIncome}</span>
          </div>
          <div className="flex justify-between text-[#c8d5e2]">
            <span>Sivil Fabrikalar ({budget.totalCivFactories} adet)</span>
            <span className="font-mono-num text-[#6ee7b7]">+{budget.civFactoryIncome}</span>
          </div>
          <div className="flex justify-between text-[#c8d5e2]">
            <span>Ticaret Merkezi Gelirleri</span>
            <span className="font-mono-num text-[#6ee7b7]">+{budget.bazaarIncome}</span>
          </div>
          <div className="flex justify-between text-[#c8d5e2]">
            <span>Borsa &amp; Lojistik</span>
            <span className="font-mono-num text-[#6ee7b7]">+{budget.exchangeIncome}</span>
          </div>
          <div className="flex justify-between text-[#c8d5e2]">
            <span>Liman Deniz Ticareti</span>
            <span className="font-mono-num text-[#6ee7b7]">+{budget.portIncome}</span>
          </div>
          <div className="flex justify-between text-[#c8d5e2]">
            <span>{player.uniqueBuilding.name}</span>
            <span className="font-mono-num text-[#6ee7b7]">+{budget.uniqueBuildingIncome}</span>
          </div>
          <div className="flex justify-between text-[#c8d5e2]">
            <span>Merkez Bankası Çarpanı</span>
            <span className="font-mono-num text-[#6ee7b7]">+{budget.bankBonusIncome}</span>
          </div>
          <div className="flex justify-between text-[#c8d5e2]">
            <span>Havalimanı Turizm Geliri ({budget.totalAirports} Sv.)</span>
            <span className="font-mono-num text-[#6ee7b7]">+{budget.tourismIncome}</span>
          </div>
          <div className="flex justify-between text-[#c8d5e2]">
            <span>Diplomatik Ticaret Anlaşmaları</span>
            <span className="font-mono-num text-[#6ee7b7]">+{budget.tradePactIncome}</span>
          </div>
          <div className="flex justify-between text-[#c8d5e2]">
            <span>Ordu, Paralı Asker &amp; Filo Bakımı</span>
            <span className="font-mono-num text-[#f87171]">-{budget.armyUpkeep}</span>
          </div>
          {budget.unrestPenalty > 0 && (
            <div className="flex justify-between text-[#fca5a5]">
              <span>Huzursuzluk / Vergi Grevi Kesintisi</span>
              <span className="font-mono-num">-{budget.unrestPenalty}</span>
            </div>
          )}

          <div className="flex justify-between items-baseline pt-2 mt-1 border-t border-[#2b4056] font-bold text-sm">
            <span className="text-[#f6efe1]">Net Tur Geliri</span>
            <span
              className={`font-mono-num ${
                budget.netIncome >= 0 ? 'text-[#6ee7b7]' : 'text-[#f87171]'
              }`}
            >
              {budget.netIncome >= 0 ? `+${budget.netIncome}` : budget.netIncome} Altın
            </span>
          </div>

          <div className="flex justify-between items-baseline text-xs">
            <span className="text-[#9bb0c4]">
              Çelik Üretimi ({budget.totalSteelMills} Çelik Fab. Sv.)
            </span>
            <span className="font-mono-num font-bold text-[#cbd5e1]">
              +{budget.steelPerTurn} Çelik/tur
            </span>
          </div>

          <div className="flex justify-between items-baseline text-xs">
            <span className="text-[#9bb0c4]">
              Araştırma Tesisleri ({budget.totalResearchLabs} Sv.)
            </span>
            <span className="font-mono-num font-bold text-[#38bdf8]">
              +{budget.researchLabScience} Ar-Ge/tur
            </span>
          </div>

          <div className="flex justify-between items-baseline text-xs">
            <span className="text-[#9bb0c4]">Ar-Ge Hızı (Yuva Başına)</span>
            <span className="font-mono-num font-bold text-[#7dd3fc]">
              +{budget.researchSpeedPerSlot} Puan/tur
            </span>
          </div>

          <div className="flex justify-between items-baseline text-xs">
            <span className="text-[#9bb0c4]">Sanayi &amp; Havacılık</span>
            <span className="font-mono-num font-bold text-[#fde68a]">
              {budget.totalCivFactories}S · {budget.totalMilFactories}A · {budget.totalSteelMills}Ç · {budget.totalAirports}H
            </span>
          </div>

          <div className="flex justify-between items-baseline text-xs">
            <span className="text-[#9bb0c4]">Ort. Şehir Mutluluğu / İstikrar</span>
            <span
              className={`font-mono-num font-bold ${
                budget.stabilityDelta > 0
                  ? 'text-[#6ee7b7]'
                  : budget.stabilityDelta < 0
                    ? 'text-[#f87171]'
                    : 'text-[#cbd5e1]'
              }`}
            >
              %{budget.avgHappiness} / %{Math.round(player.stability)} ({budget.stabilityDelta >= 0 ? `+${budget.stabilityDelta}` : budget.stabilityDelta}/tur)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
