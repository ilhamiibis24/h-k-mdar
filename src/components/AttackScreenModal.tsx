import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  Compass,
  Eye,
  Shield,
  Swords,
  X,
} from 'lucide-react';
import { ArmyComposition, GameState } from '../game/types';
import {
  BARRACKS_COMBAT_BONUS_BY_LV,
  UNIT_DEFINITIONS,
  UNIT_ORDER,
  WALL_DEFENSE_PCT_BY_LV,
} from '../game/worldData';
import {
  canDispatchToCity,
  cloneArmy,
  emptyArmy,
  getCityCombinedArmy,
  getCityFieldArmyCount,
  getCityGarrisonCount,
  getCityIntel,
  getCityTotalUnits,
  getMaxActionsPerTurn,
  getRemainingActions,
  getSpyMissionCost,
  previewCombatOdds,
  totalUnits,
} from '../game/rules';
import { CountryFlag } from './CountryFlag';
import { FortressMarker } from './FortressMarker';
import { GarrisonStrip, UNIT_VISUAL_META, UnitEmblem } from './UnitVisuals';

interface AttackScreenModalProps {
  state: GameState;
  fromCityId: string;
  targetCityId: string;
  onExecuteAttack: (
    fromCityId: string,
    targetCityId: string,
    army: ArmyComposition,
    autoDeclareWar: boolean
  ) => void;
  onSendSpy: (targetCityId: string) => void;
  onClose: () => void;
}

export const AttackScreenModal: React.FC<AttackScreenModalProps> = ({
  state,
  fromCityId,
  targetCityId,
  onExecuteAttack,
  onSendSpy,
  onClose,
}) => {
  const fromCity = state.cities[fromCityId];
  const targetCity = state.cities[targetCityId];

  // Default strike force draws from mobile Field Army first (leaving castle Garrison intact!)
  const [army, setArmy] = useState<ArmyComposition>(() => {
    if (!fromCity) return emptyArmy();
    if (getCityFieldArmyCount(fromCity) > 0) {
      return cloneArmy(fromCity.fieldArmy);
    }
    const comb = getCityCombinedArmy(fromCity);
    return {
      ...comb,
      infantry: comb.infantry > 1 ? comb.infantry - 1 : comb.infantry,
    };
  });

  // Clamp if city troops change while modal is open
  useEffect(() => {
    if (!fromCity) return;
    const maxAvail = getCityCombinedArmy(fromCity);
    setArmy((prev) => ({
      infantry: Math.min(prev.infantry ?? 0, maxAvail.infantry ?? 0),
      cavalry: Math.min(prev.cavalry ?? 0, maxAvail.cavalry ?? 0),
      artillery: Math.min(prev.artillery ?? 0, maxAvail.artillery ?? 0),
      elite: Math.min(prev.elite ?? 0, maxAvail.elite ?? 0),
      aircraft: Math.min(prev.aircraft ?? 0, maxAvail.aircraft ?? 0),
      marines: Math.min(prev.marines ?? 0, maxAvail.marines ?? 0),
      stealth_bomber: Math.min(prev.stealth_bomber ?? 0, maxAvail.stealth_bomber ?? 0),
      mercenary: Math.min(prev.mercenary ?? 0, maxAvail.mercenary ?? 0),
    }));
  }, [fromCity]);

  if (!fromCity || !targetCity) return null;

  const attackerNation = state.nations[fromCity.ownerId];
  const defenderNation =
    targetCity.ownerId === 'neutral' ? null : state.nations[targetCity.ownerId];
  const routeCheck = canDispatchToCity(state, fromCityId, targetCityId);
  const targetIntel = getCityIntel(state, targetCityId);
  const remainingActions = getRemainingActions(state);
  const maxActions = getMaxActionsPerTurn(state);
  const sentTotal = totalUnits(army);

  const spyCost = getSpyMissionCost(attackerNation);
  const canAffordSpy = (attackerNation?.gold ?? 0) >= spyCost;

  const combatPreview =
    sentTotal > 0 && targetIntel.level !== 'hidden'
      ? previewCombatOdds(state, fromCityId, targetCityId, army)
      : null;

  const barracksBonus =
    BARRACKS_COMBAT_BONUS_BY_LV[
      Math.min(BARRACKS_COMBAT_BONUS_BY_LV.length - 1, fromCity.buildings.barracks ?? 0)
    ] ?? 0;
  const targetWallPct =
    WALL_DEFENSE_PCT_BY_LV[
      Math.min(WALL_DEFENSE_PCT_BY_LV.length - 1, targetCity.buildings.walls ?? 0)
    ] ?? 0;

  const defenderBadgeText =
    targetIntel.level === 'full'
      ? String(targetIntel.exactUnits ?? 0)
      : targetIntel.level === 'range'
        ? `~${targetIntel.minUnits}-${targetIntel.maxUnits}`
        : '?';

  const atkSharePct = combatPreview
    ? Math.max(
        10,
        Math.min(
          90,
          Math.round(
            (combatPreview.attackPower /
              Math.max(1, combatPreview.attackPower + combatPreview.defensePower)) *
              100
          )
        )
      )
    : 50;

  const canLaunch = routeCheck.allowed && sentTotal > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Taarruz Harekât Planı"
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060d16]/82"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[780px] max-h-[90vh] flex flex-col bg-[#0d1926] border border-[#d4a853]/55 rounded-xl shadow-2xl overflow-hidden"
      >
        {/* Top Command Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-gradient-to-r from-[#231518] via-[#152436] to-[#112030] border-b border-[#2e4359]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#3a191d] border border-[#f87171]/55 flex items-center justify-center shrink-0">
              {routeCheck.isNaval ? (
                <Anchor className="w-5 h-5 text-[#7dd3fc]" />
              ) : (
                <Swords className="w-5 h-5 text-[#f87171]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base sm:text-lg font-bold text-[#f6efe1] tracking-wide truncate">
                  {routeCheck.isNaval ? 'AMFİBİ ÇIKARMA HAREKÂTI' : 'SINIR TAARRUZ HAREKÂT PLANI'}
                </h2>
              </div>
              <p className="text-xs text-[#a8bacb] truncate">
                {fromCity.name} ({attackerNation?.name}) → {targetCity.name} (
                {defenderNation?.name ?? 'Bağımsız'})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono-num font-bold ${
                remainingActions > 0
                  ? 'bg-[#13283d] border-[#38bdf8]/45 text-[#bae6fd]'
                  : 'bg-[#2e171b] border-[#f87171]/60 text-[#fca5a5]'
              }`}
              title="Kalan tur hareket puanı"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>
                Hareket: {remainingActions}/{maxActions}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Taarruz planını kapat"
              className="w-8 h-8 flex items-center justify-center rounded-md text-[#9bb0c4] hover:text-white hover:bg-[#1e3348] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Split Tactical Theater Board */}
        <div className="flex-1 overflow-y-auto war-scroll p-5 flex flex-col gap-4">
          {/* War Declaration / Blocker Notice */}
          {!routeCheck.allowed ? (
            <div className="px-3.5 py-2.5 rounded-md bg-[#2c161a] border border-[#ef4444]/60 text-xs text-[#fecaca] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#f87171] shrink-0" />
              <span>{routeCheck.reason}</span>
            </div>
          ) : routeCheck.needsWarDeclaration && defenderNation ? (
            <div className="px-3.5 py-2.5 rounded-md bg-[#2a1f12] border border-[#f59e0b]/55 text-xs text-[#fde68a] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#fbbf24] shrink-0" />
              <span>
                <strong>{defenderNation.name}</strong> ile şu an savaşta değilsin. Taarruzu başlatmak otomatik olarak <strong>Savaş İlanı</strong> doğurur!
              </span>
            </div>
          ) : null}

          {/* Two-Wing Tactical Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* LEFT WING: ATTACKER STRIKE FORCE */}
            <div className="p-4 rounded-lg bg-[#112030] border border-[#2c435a] flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#23374b]">
                <div className="flex items-center gap-2 min-w-0">
                  {attackerNation && <CountryFlag flag={attackerNation.flag} size={22} />}
                  <div className="min-w-0">
                    <div className="text-[10.5px] uppercase tracking-wider text-[#f87171] font-bold">
                      Taarruz Kuvveti
                    </div>
                    <div className="font-display text-sm font-bold text-[#f6efe1] truncate">
                      {fromCity.name} (Saha {getCityFieldArmyCount(fromCity)} · Garnizon{' '}
                      {getCityGarrisonCount(fromCity)})
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setArmy(cloneArmy(fromCity.fieldArmy))}
                    className="px-2 py-1 rounded bg-[#162f47] hover:bg-[#1e405e] text-[11px] font-semibold text-[#7dd3fc] cursor-pointer"
                  >
                    Saha
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const comb = getCityCombinedArmy(fromCity);
                      setArmy({
                        infantry: Math.ceil((comb.infantry ?? 0) / 2),
                        cavalry: Math.ceil((comb.cavalry ?? 0) / 2),
                        artillery: Math.ceil((comb.artillery ?? 0) / 2),
                        elite: Math.ceil((comb.elite ?? 0) / 2),
                        aircraft: Math.ceil((comb.aircraft ?? 0) / 2),
                        marines: Math.ceil((comb.marines ?? 0) / 2),
                        stealth_bomber: Math.ceil((comb.stealth_bomber ?? 0) / 2),
                        mercenary: Math.ceil((comb.mercenary ?? 0) / 2),
                      });
                    }}
                    className="px-2 py-1 rounded bg-[#1a2f45] hover:bg-[#23405c] text-[11px] font-semibold text-[#d5e0ea] cursor-pointer"
                  >
                    %50
                  </button>
                  <button
                    type="button"
                    onClick={() => setArmy(getCityCombinedArmy(fromCity))}
                    className="px-2 py-1 rounded bg-[#1a2f45] hover:bg-[#23405c] text-[11px] font-semibold text-[#fde68a] cursor-pointer"
                  >
                    Tümü
                  </button>
                </div>
              </div>

              {/* Staging Bonuses */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#9bb0c4] font-mono-num">
                <span>Kışla Sv.{fromCity.buildings.barracks}</span>
                {barracksBonus > 0 && (
                  <span className="text-[#6ee7b7]">(+%{barracksBonus} saldırı)</span>
                )}
                {routeCheck.isNaval && (
                  <span className="text-[#7dd3fc]">· Liman Sv.{fromCity.buildings.port}</span>
                )}
              </div>

              {/* Division Allocators (All 8 Unit Types) */}
              <div className="flex flex-col gap-1.5 max-h-[280px] overflow-y-auto war-scroll pr-1">
                {UNIT_ORDER.map((uType) => {
                  const comb = getCityCombinedArmy(fromCity);
                  const avail = comb[uType] ?? 0;
                  const val = army[uType] ?? 0;
                  const meta = UNIT_VISUAL_META[uType];
                  return (
                    <div
                      key={uType}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border ${
                        avail > 0
                          ? 'bg-[#0d1824] border-[#24394f]'
                          : 'bg-[#0b1520]/60 border-[#1b2c3d] opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <UnitEmblem type={uType} size={17} className="shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#f6efe1] truncate">
                            {meta.shortName}{' '}
                            <span className="font-mono-num text-[10px] text-[#7dd3fc]">
                              Sv.{attackerNation?.unitLevels?.[uType] ?? 1}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#8fa3b7] font-mono-num">
                            Hazır: {avail} (Saha {fromCity.fieldArmy?.[uType] ?? 0}) · Sld{' '}
                            {UNIT_DEFINITIONS[uType].attack}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={val <= 0}
                          aria-label={`${UNIT_DEFINITIONS[uType].name} azalt`}
                          onClick={() =>
                            setArmy((p) => ({ ...p, [uType]: Math.max(0, (p[uType] ?? 0) - 1) }))
                          }
                          className="w-7 h-7 rounded bg-[#182c40] hover:bg-[#23405c] disabled:opacity-40 font-bold text-[#f3ede0] cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-7 text-center font-mono-num text-sm font-bold text-[#fde68a]">
                          {val}
                        </span>
                        <button
                          type="button"
                          disabled={val >= avail}
                          aria-label={`${UNIT_DEFINITIONS[uType].name} artır`}
                          onClick={() =>
                            setArmy((p) => ({ ...p, [uType]: Math.min(avail, (p[uType] ?? 0) + 1) }))
                          }
                          className="w-7 h-7 rounded bg-[#182c40] hover:bg-[#23405c] disabled:opacity-40 font-bold text-[#f3ede0] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-auto pt-2 border-t border-[#23374b] flex items-center justify-between text-xs">
                <span className="text-[#9bb0c4]">Sevk Edilen Toplam</span>
                <span className="font-mono-num font-bold text-[#fde68a]">
                  {sentTotal} / {getCityTotalUnits(fromCity)} Birlik
                </span>
              </div>
            </div>

            {/* RIGHT WING: DEFENDER CITADEL & RECON */}
            <div className="p-4 rounded-lg bg-[#112030] border border-[#2c435a] flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#23374b]">
                <div className="flex items-center gap-2 min-w-0">
                  {defenderNation && <CountryFlag flag={defenderNation.flag} size={22} />}
                  <div className="min-w-0">
                    <div className="text-[10.5px] uppercase tracking-wider text-[#93c5fd] font-bold">
                      Hedef Tahkimat
                    </div>
                    <div className="font-display text-sm font-bold text-[#f6efe1] truncate">
                      {targetCity.name} ({defenderNation?.shortName ?? 'Bağımsız'})
                    </div>
                  </div>
                </div>
                <span className="text-[10.5px] font-semibold text-[#7dd3fc] shrink-0">
                  {targetIntel.sourceLabel}
                </span>
              </div>

              {/* Large Evolving Castle Preview */}
              <div className="flex items-center gap-4 p-3 rounded-md bg-[#0b1622] border border-[#22364a]">
                <div className="shrink-0 flex items-center justify-center">
                  <FortressMarker
                    wallLevel={targetIntel.level === 'full' ? targetCity.buildings.walls : 1}
                    fillColor={defenderNation?.color ?? '#475569'}
                    borderColor="#93c5fd"
                    badgeText={defenderBadgeText}
                    isHidden={targetIntel.level === 'hidden'}
                    isRange={targetIntel.level === 'range'}
                    large
                  />
                </div>
                <div className="flex flex-col gap-1 min-w-0 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#f6efe1]">
                    <Shield className="w-3.5 h-3.5 text-[#d4a853]" />
                    <span>
                      {targetIntel.level === 'full'
                        ? `Kale & Sur Sv. ${targetCity.buildings.walls}/12`
                        : targetIntel.level === 'range'
                          ? targetCity.buildings.walls > 0
                            ? 'Surlu Kale (Tahmini)'
                            : 'Açık Şehir'
                          : 'Tahkimat Bilinmiyor'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#9bb0c4] font-mono-num">
                    {targetIntel.level === 'full'
                      ? `Kale Savunma Bonusu: +%${targetWallPct}`
                      : 'Kesin sur seviyesi için casus gönder.'}
                  </div>
                  <div className="text-[11px] text-[#a8bacb]">
                    {targetCity.isCoastal ? 'Kıyı Şehri' : 'İç Bölge'} · Nüfus {targetCity.population}
                  </div>
                </div>
              </div>

              {/* Intel-Aware Defender Garrison + Field Army */}
              {targetIntel.level === 'full' ? (
                <div className="flex flex-col gap-2">
                  <div>
                    <div className="text-[10.5px] font-semibold text-[#93c5fd] mb-1">
                      Kale Garnizonu ({getCityGarrisonCount(targetCity)})
                    </div>
                    <GarrisonStrip garrison={targetCity.garrison} compact hideEmpty />
                  </div>
                  <div>
                    <div className="text-[10.5px] font-semibold text-[#fde68a] mb-1">
                      Saha Ordusu ({getCityFieldArmyCount(targetCity)})
                    </div>
                    <GarrisonStrip garrison={targetCity.fieldArmy} compact hideEmpty />
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-md bg-[#0e1c2b] border border-[#38bdf8]/40 flex flex-col gap-2 text-xs">
                  <div className="font-semibold text-[#e0f2fe]">
                    {targetIntel.level === 'range'
                      ? `Tahmini Garnizon: ~${targetIntel.minUnits}–${targetIntel.maxUnits} Birlik`
                      : 'Düşman Garnizonu Gizli (?)'}
                  </div>
                  <p className="text-[11px] text-[#9bb0c4] leading-snug">
                    Saldırmadan önce casus sızdırarak düşmanın kesin birlik dağılımını ve kale seviyesini öğrenebilirsin.
                  </p>
                  <button
                    type="button"
                    disabled={!canAffordSpy}
                    onClick={() => onSendSpy(targetCity.id)}
                    className={`py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      canAffordSpy
                        ? 'bg-[#17354d] hover:bg-[#1f4766] border border-[#38bdf8]/55 text-[#e0f2fe] cursor-pointer'
                        : 'bg-[#142231] border border-[#24384c] text-[#647a90] cursor-not-allowed'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>Hemen Casus Gönder ({spyCost} Altın)</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Center Tactical Frontline Dominance Meter */}
          <div className="p-4 rounded-lg bg-[#0b1520] border border-[#d4a853]/35 flex flex-col gap-2.5">
            {combatPreview ? (
              <>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#fca5a5]">TAARRUZ GÜCÜ</span>
                    <span className="font-mono-num text-base font-extrabold text-[#fde68a]">
                      {combatPreview.attackPower}
                    </span>
                  </div>
                  <div
                    className={`font-mono-num text-sm font-extrabold px-2.5 py-0.5 rounded ${
                      combatPreview.winChancePct >= 60
                        ? 'bg-[#123329] text-[#6ee7b7]'
                        : combatPreview.winChancePct >= 45
                          ? 'bg-[#332712] text-[#fcd34d]'
                          : 'bg-[#35171b] text-[#fca5a5]'
                    }`}
                  >
                    {targetIntel.level === 'range' ? '~' : ''}%{combatPreview.winChancePct} Fetih Şansı
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-base font-extrabold text-[#93c5fd]">
                      {combatPreview.defensePower}
                    </span>
                    <span className="font-bold text-[#93c5fd]">SAVUNMA GÜCÜ</span>
                  </div>
                </div>

                {/* Tug-of-War Dominance Bar */}
                <div className="w-full h-3 rounded-full bg-[#1a2b3d] overflow-hidden flex border border-[#2d445c]">
                  <div
                    className="h-full bg-gradient-to-r from-[#b91c1c] to-[#f59e0b] transition-all duration-200"
                    style={{ width: `${atkSharePct}%` }}
                  />
                  <div
                    className="h-full bg-gradient-to-r from-[#2563eb] to-[#38bdf8] transition-all duration-200"
                    style={{ width: `${100 - atkSharePct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9bb0c4]">
                  <span>
                    Kale Savunması: +%{combatPreview.wallBonusPct}
                    {combatPreview.artilleryBreachPct > 0
                      ? ` · Füze/Topçu Gedik: -%${combatPreview.artilleryBreachPct}`
                      : ''}
                  </span>
                  <span>Fetih ganimeti: +85 altın · Hareket bedeli: -1 Hareket</span>
                </div>
              </>
            ) : (
              <div className="text-center text-xs text-[#9bb0c4] py-1">
                {sentTotal <= 0
                  ? 'Taarruz gücünü hesaplamak için en az 1 birlik seç.'
                  : 'Düşman gücü sis altında (?) — kör taarruz başlatabilir veya yukarıdan casus gönderebilirsin.'}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-[#122131] border-t border-[#2a4056] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-md bg-[#182c40] hover:bg-[#223d58] text-xs font-semibold text-[#cbd5e1] cursor-pointer"
          >
            İptal
          </button>

          <button
            type="button"
            data-testid="execute-attack-btn"
            disabled={!canLaunch}
            onClick={() => {
              onExecuteAttack(fromCityId, targetCityId, army, routeCheck.needsWarDeclaration);
              onClose();
            }}
            className={`px-6 py-2.5 rounded-md font-bold text-sm tracking-wide flex items-center gap-2 transition-all ${
              canLaunch
                ? 'bg-[#c83e37] hover:bg-[#dc4b44] active:scale-[0.99] text-white shadow-lg cursor-pointer'
                : 'bg-[#1a2b3d] text-[#6d8296] cursor-not-allowed'
            }`}
          >
            <Swords className="w-4 h-4" />
            <span>
              {routeCheck.needsWarDeclaration
                ? `Savaş İlan Et ve Taarruzu Başlat (${sentTotal} Birlik · -1 Hareket)`
                : routeCheck.isNaval
                  ? `Deniz Çıkarmasını Başlat (${sentTotal} Birlik · -1 Hareket)`
                  : `Taarruzu Başlat (${sentTotal} Birlik · -1 Hareket)`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
