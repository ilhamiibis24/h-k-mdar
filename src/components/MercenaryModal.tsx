import React, { useMemo, useState } from 'react';
import { Coins, Flame, ShieldAlert, Swords, Trash2, Users, X } from 'lucide-react';
import { GameState, MercenaryContractId } from '../game/types';
import {
  MAX_MERCENARIES_PER_TURN,
  MERCENARY_CONTRACTS,
  UNIT_DEFINITIONS,
  UNIT_ORDER,
} from '../game/worldData';
import {
  canHireMercenaryContract,
  getCityFieldArmyCount,
  getCityGarrisonCount,
  getNationCities,
  totalUnits,
} from '../game/rules';
import { getTechModifiers } from '../game/techTree';
import { UNIT_VISUAL_META, UnitEmblem } from './UnitVisuals';

interface MercenaryModalProps {
  state: GameState;
  initialCityId?: string | null;
  onHireContract: (cityId: string, contractId: MercenaryContractId) => void;
  onDismissMercenaries: (cityId: string) => void;
  onClose: () => void;
}

export const MercenaryModal: React.FC<MercenaryModalProps> = ({
  state,
  initialCityId,
  onHireContract,
  onDismissMercenaries,
  onClose,
}) => {
  const playerNation = state.nations[state.playerNationId];
  const ownedCities = useMemo(
    () =>
      getNationCities(state, state.playerNationId).sort((a, b) => {
        if (a.isCapital !== b.isCapital) return a.isCapital ? -1 : 1;
        if (a.isBorderCity !== b.isBorderCity) return a.isBorderCity ? -1 : 1;
        return b.population - a.population;
      }),
    [state]
  );

  const defaultCityId = useMemo(() => {
    if (initialCityId && state.cities[initialCityId]?.ownerId === state.playerNationId) {
      return initialCityId;
    }
    return playerNation?.capitalCityId ?? ownedCities[0]?.id ?? '';
  }, [initialCityId, state.cities, state.playerNationId, playerNation, ownedCities]);

  const [targetCityId, setTargetCityId] = useState<string>(defaultCityId);
  const selectedCity = state.cities[targetCityId] ?? ownedCities[0];
  const techMods = getTechModifiers(playerNation?.unlockedTechs ?? []);
  const hiredThisTurn = state.mercenariesHiredThisTurn ?? 0;
  const remainingHires = Math.max(0, MAX_MERCENARIES_PER_TURN - hiredThisTurn);

  const cityMercCount = selectedCity
    ? (selectedCity.fieldArmy?.mercenary ?? 0) + (selectedCity.garrison?.mercenary ?? 0)
    : 0;
  const effectiveMercUpkeep = Math.max(
    2,
    Math.round(
      UNIT_DEFINITIONS.mercenary.upkeep * (1 - techMods.mercenaryCostDiscountPct / 100)
    )
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Paralı Asker Pazarı"
      data-testid="mercenary-modal"
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060d16]/82"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[820px] max-h-[88vh] flex flex-col bg-[#0e1b29] border border-[#fb923c]/50 rounded-xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-gradient-to-r from-[#24160e] via-[#152436] to-[#112030] border-b border-[#2e4359]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#341f12] border border-[#fb923c]/55 flex items-center justify-center shrink-0">
              <Swords className="w-5 h-5 text-[#fb923c]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#f6efe1] truncate">
                PARALI ASKER PAZARI
              </h2>
              <p className="text-xs text-[#a8bacb]">
                İnsan gücü veya çelik harcamadan anında saha ordusu kirala · Yüksek bakım giderine dikkat et
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#142435] border border-[#d4a853]/40 text-xs font-mono-num">
              <Coins className="w-3.5 h-3.5 text-[#f6d279]" />
              <span className="font-bold text-[#fde68a]">
                {Math.round(playerNation?.gold ?? 0).toLocaleString('tr-TR')} Altın
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Paralı asker pazarını kapat"
              className="w-8 h-8 flex items-center justify-center rounded-md text-[#9bb0c4] hover:text-white hover:bg-[#1e3348] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Target City Selector & Turn Quota Bar */}
        <div className="px-5 py-3 bg-[#112030] border-b border-[#24384c] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <label htmlFor="merc-target-city" className="text-xs font-semibold text-[#cbd5e1] whitespace-nowrap">
              Konuşlandırılacak Şehir:
            </label>
            <select
              id="merc-target-city"
              value={selectedCity?.id ?? ''}
              onChange={(e) => setTargetCityId(e.target.value)}
              className="px-2.5 py-1.5 rounded bg-[#0c1723] border border-[#324a62] text-xs font-semibold text-[#f6efe1] focus:outline-none focus:border-[#fb923c]"
            >
              {ownedCities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.isCapital ? '(Başkent)' : c.isBorderCity ? '(Sınır)' : ''}{' '}
                  {c.isCoastal && c.buildings.port > 0 ? `· Liman Sv.${c.buildings.port}` : ''} ·
                  Saha: {getCityFieldArmyCount(c)} / Garnizon: {getCityGarrisonCount(c)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono-num">
            <span className="text-[#9bb0c4]">
              Tur Limiti:{' '}
              <strong className={remainingHires > 0 ? 'text-[#6ee7b7]' : 'text-[#f87171]'}>
                {remainingHires}/{MAX_MERCENARIES_PER_TURN}
              </strong>
            </span>
            <span className="text-[#4a6278]">·</span>
            <span className="text-[#fb923c]">
              Paralı Bakım: <strong>{effectiveMercUpkeep}A/tur</strong>
            </span>
          </div>
        </div>

        {/* Tech Discount Notice */}
        {techMods.mercenaryCostDiscountPct > 0 && (
          <div className="mx-5 mt-3 px-3 py-2 rounded-md bg-[#162b24] border border-[#34d399]/45 text-xs text-[#a7f3d0] flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#34d399] shrink-0" />
            <span>
              <strong>Paralı Asker Loncaları</strong> aktif: Sözleşme maliyeti ve bakım gideri{' '}
              <strong>-%{techMods.mercenaryCostDiscountPct}</strong>, paralı asker savaş gücü{' '}
              <strong>+%{techMods.mercenaryPowerPct}</strong>!
            </span>
          </div>
        )}

        {/* 2x2 Mercenary Contracts Grid */}
        <div className="flex-1 overflow-y-auto war-scroll p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {MERCENARY_CONTRACTS.map((contract) => {
            const check = selectedCity
              ? canHireMercenaryContract(state, selectedCity.id, contract.id)
              : { allowed: false, cost: contract.cost, reason: 'Şehir seç' };
            const totalContractUnits = totalUnits({
              infantry: contract.units.infantry ?? 0,
              cavalry: contract.units.cavalry ?? 0,
              artillery: contract.units.artillery ?? 0,
              elite: contract.units.elite ?? 0,
              aircraft: contract.units.aircraft ?? 0,
              marines: contract.units.marines ?? 0,
              stealth_bomber: contract.units.stealth_bomber ?? 0,
              mercenary: contract.units.mercenary ?? 0,
            });

            return (
              <div
                key={contract.id}
                data-mercenary-contract={contract.id}
                className={`p-4 rounded-lg border flex flex-col justify-between gap-3 ${
                  check.allowed
                    ? 'bg-[#142333] border-[#fb923c]/40'
                    : 'bg-[#101c28] border-[#24384c] opacity-80'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#f6efe1]">
                        {contract.name}
                      </h3>
                      <p className="text-[11px] text-[#9bb0c4] mt-0.5 leading-snug">
                        {contract.subtitle}
                      </p>
                    </div>
                    <span className="font-mono-num text-xs font-extrabold text-[#fde68a] bg-[#2a1d11] border border-[#d4a853]/40 px-2 py-0.5 rounded shrink-0">
                      {check.cost} Altın
                    </span>
                  </div>

                  {/* Included Units */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {UNIT_ORDER.map((u) => {
                      const qty = contract.units[u] ?? 0;
                      if (qty <= 0) return null;
                      const meta = UNIT_VISUAL_META[u];
                      return (
                        <div
                          key={u}
                          className={`flex items-center gap-1 px-2 py-1 rounded border text-[11px] ${meta.bgClass} ${meta.borderClass}`}
                        >
                          <UnitEmblem type={u} size={13} />
                          <span className="font-mono-num font-bold text-[#f6efe1]">×{qty}</span>
                          <span className="text-[#cbd5e1]">{meta.shortName}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#223548] flex items-center justify-between gap-2">
                  {check.allowed ? (
                    <span className="text-[11px] text-[#a7f3d0] flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      Anında Saha Ordusuna (+{totalContractUnits})
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#fca5a5] flex items-center gap-1 leading-tight">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      {check.reason}
                    </span>
                  )}

                  <button
                    type="button"
                    data-testid={`hire-merc-${contract.id}`}
                    disabled={!check.allowed || !selectedCity}
                    onClick={() => selectedCity && onHireContract(selectedCity.id, contract.id)}
                    className={`px-3.5 py-1.5 rounded text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      check.allowed
                        ? 'bg-[#ea580c] hover:bg-[#f97316] text-white cursor-pointer'
                        : 'bg-[#1b2c3d] text-[#647a90] cursor-not-allowed'
                    }`}
                  >
                    Kirala
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer: Peacetime Dismissal Control */}
        <div className="px-5 py-3 bg-[#112030] border-t border-[#24384c] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#9bb0c4]">
            {selectedCity ? (
              <>
                <strong>{selectedCity.name}</strong> şehrinde{' '}
                <span className="font-mono-num font-bold text-[#fb923c]">{cityMercCount}</span>{' '}
                paralı asker mevcut (bakım: {cityMercCount * effectiveMercUpkeep} altın/tur).
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {selectedCity && cityMercCount > 0 && (
              <button
                type="button"
                data-testid="dismiss-mercs-btn"
                onClick={() => onDismissMercenaries(selectedCity.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#2c171b] hover:bg-[#3f2026] border border-[#ef4444]/45 text-xs font-semibold text-[#fecaca] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Bu Şehirdeki Paralıları Terhis Et</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-[#182c40] hover:bg-[#23405c] text-xs font-semibold text-[#f3ede0] cursor-pointer"
            >
              Kapat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
