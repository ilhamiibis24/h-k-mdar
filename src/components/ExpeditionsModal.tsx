import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  Compass,
  Navigation,
  RotateCcw,
  Search,
  Ship,
  Swords,
  X,
} from 'lucide-react';
import { ArmyComposition, City, GameState } from '../game/types';
import { UNIT_DEFINITIONS, UNIT_ORDER } from '../game/worldData';
import {
  cloneArmy,
  emptyArmy,
  getCityCombinedArmy,
  getCityIntel,
  getMaxActionsPerTurn,
  getMaxActiveExpeditions,
  getNationCities,
  getOverseasExpeditionInfo,
  getRemainingActions,
  previewCombatOdds,
  totalUnits,
} from '../game/rules';
import { CountryFlag } from './CountryFlag';
import { UNIT_VISUAL_META, UnitEmblem } from './UnitVisuals';

interface ExpeditionsModalProps {
  state: GameState;
  initialFromCityId?: string | null;
  initialTargetCityId?: string | null;
  onLaunchExpedition: (
    fromCityId: string,
    targetCityId: string,
    army: ArmyComposition,
    autoDeclareWar: boolean
  ) => void;
  onRecallExpedition: (expeditionId: string) => void;
  onClose: () => void;
}

export const ExpeditionsModal: React.FC<ExpeditionsModalProps> = ({
  state,
  initialFromCityId,
  initialTargetCityId,
  onLaunchExpedition,
  onRecallExpedition,
  onClose,
}) => {
  const playerNation = state.nations[state.playerNationId];

  // Player's coastal cities with Port Lv. 1+
  const eligiblePorts = useMemo(() => {
    return getNationCities(state, state.playerNationId)
      .filter((c) => c.isCoastal && (c.buildings.port ?? 0) >= 1)
      .sort((a, b) => totalUnits(b.fieldArmy) - totalUnits(a.fieldArmy));
  }, [state]);

  const defaultFromId = useMemo(() => {
    if (
      initialFromCityId &&
      eligiblePorts.some((c) => c.id === initialFromCityId)
    ) {
      return initialFromCityId;
    }
    return eligiblePorts[0]?.id ?? '';
  }, [initialFromCityId, eligiblePorts]);

  const [fromCityId, setFromCityId] = useState<string>(defaultFromId);
  const [searchQuery, setSearchQuery] = useState('');
  const [targetFilter, setTargetFilter] = useState<'foreign' | 'friendly'>('foreign');

  const coastalDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return Object.values(state.cities)
      .filter((c) => {
        if (!c.isCoastal || c.id === fromCityId) return false;
        const isOwn = c.ownerId === state.playerNationId;
        if (targetFilter === 'foreign' && isOwn) return false;
        if (targetFilter === 'friendly' && !isOwn) return false;
        if (!q) return true;
        const ownerName = state.nations[c.ownerId]?.name.toLowerCase() ?? '';
        return c.name.toLowerCase().includes(q) || ownerName.includes(q);
      })
      .sort((a, b) => {
        if (a.isCapital !== b.isCapital) return a.isCapital ? -1 : 1;
        if (a.isMajor !== b.isMajor) return a.isMajor ? -1 : 1;
        return b.population - a.population;
      })
      .slice(0, 60);
  }, [state.cities, state.nations, state.playerNationId, fromCityId, searchQuery, targetFilter]);

  const [targetCityId, setTargetCityId] = useState<string>(() => {
    if (initialTargetCityId && state.cities[initialTargetCityId]?.isCoastal) {
      return initialTargetCityId;
    }
    return coastalDestinations[0]?.id ?? '';
  });

  const fromCity: City | undefined = state.cities[fromCityId];
  const targetCity: City | undefined = state.cities[targetCityId];

  const [army, setArmy] = useState<ArmyComposition>(() => {
    if (!fromCity) return emptyArmy();
    const fieldCount = totalUnits(fromCity.fieldArmy);
    if (fieldCount > 0) return cloneArmy(fromCity.fieldArmy);
    const comb = getCityCombinedArmy(fromCity);
    return { ...comb, infantry: Math.max(0, comb.infantry - 1) };
  });

  const handleSelectPort = (nextId: string) => {
    setFromCityId(nextId);
    const nextCity = state.cities[nextId];
    if (!nextCity) {
      setArmy(emptyArmy());
      return;
    }
    const fieldCount = totalUnits(nextCity.fieldArmy);
    if (fieldCount > 0) {
      setArmy(cloneArmy(nextCity.fieldArmy));
    } else {
      const comb = getCityCombinedArmy(nextCity);
      setArmy({ ...comb, infantry: Math.max(0, comb.infantry - 1) });
    }
  };

  const combinedAvailable = fromCity ? getCityCombinedArmy(fromCity) : emptyArmy();
  const sentTotal = totalUnits(army);

  const info =
    fromCity && targetCity
      ? getOverseasExpeditionInfo(state, fromCity.id, targetCity.id)
      : null;

  const targetIntel = targetCity ? getCityIntel(state, targetCity.id) : null;
  const odds =
    fromCity &&
    targetCity &&
    info &&
    !info.isReinforcement &&
    sentTotal > 0 &&
    targetIntel &&
    targetIntel.level !== 'hidden'
      ? previewCombatOdds(state, fromCity.id, targetCity.id, army, true)
      : null;

  const playerExpeditions = (state.expeditions ?? []).filter(
    (e) => e.ownerNationId === state.playerNationId
  );
  const maxSlots = getMaxActiveExpeditions(state, state.playerNationId);
  const remainingActions = getRemainingActions(state);
  const maxActions = getMaxActionsPerTurn(state);

  const canLaunch = Boolean(info?.allowed && sentTotal > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Deniz Aşırı Sefer Komutanlığı"
      data-testid="expeditions-modal"
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060d16]/82"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[920px] max-h-[90vh] flex flex-col bg-[#0d1a28] border border-[#38bdf8]/50 rounded-xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-gradient-to-r from-[#0e263b] via-[#132436] to-[#101e2d] border-b border-[#2c435a]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#0d2e47] border border-[#38bdf8]/60 flex items-center justify-center shrink-0">
              <Ship className="w-5 h-5 text-[#38bdf8]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#f6efe1] truncate">
                DENİZ AŞIRI SEFER KOMUTANLIĞI
              </h2>
              <p className="text-xs text-[#9bb0c4]">
                Liman Sv. 1+ kıyı şehirlerinden dünyanın herhangi bir kıyı şehrine tur bazlı donanma seferi başlat
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#13283d] border border-[#38bdf8]/40 text-xs font-mono-num text-[#bae6fd]">
              <Anchor className="w-3.5 h-3.5" />
              <span>
                Aktif Filo: {playerExpeditions.length}/{maxSlots}
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#13283d] border border-[#d4a853]/40 text-xs font-mono-num text-[#fde68a]">
              <Compass className="w-3.5 h-3.5" />
              <span>
                Hareket: {remainingActions}/{maxActions}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Deniz aşırı sefer panelini kapat"
              className="w-8 h-8 flex items-center justify-center rounded-md text-[#9bb0c4] hover:text-white hover:bg-[#1e3348] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto war-scroll p-5 flex flex-col gap-5">
          {/* SECTION 1: Active Fleets at Sea */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#7dd3fc]">
                Seferdeki Donanma Filoları ({playerExpeditions.length}/{maxSlots})
              </h3>
              <span className="text-[11px] text-[#8fa3b7]">
                Her tur kalan süre azalır · Süre 0 olunca amfibi çıkarma veya takviye gerçekleşir
              </span>
            </div>

            {playerExpeditions.length === 0 ? (
              <div className="px-4 py-3 rounded-lg bg-[#101e2d] border border-[#223548] text-xs text-[#8fa3b7]">
                Şu an açık denizde seyir hâlinde filon yok. Aşağıdan yeni bir deniz aşırı sefer planlayabilirsin.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {playerExpeditions.map((exp) => {
                  const origin = state.cities[exp.fromCityId];
                  const dest = state.cities[exp.targetCityId];
                  const destOwner = dest ? state.nations[dest.ownerId] : null;
                  const pct = Math.max(
                    10,
                    Math.round(((exp.totalTurns - exp.turnsRemaining) / Math.max(1, exp.totalTurns)) * 100)
                  );
                  return (
                    <div
                      key={exp.id}
                      data-active-expedition={exp.id}
                      className="p-3 rounded-lg bg-[#112438] border border-[#38bdf8]/45 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 text-xs font-bold text-[#f6efe1]">
                          <Ship className="w-4 h-4 text-[#38bdf8] shrink-0" />
                          <span className="truncate">
                            {origin?.name ?? '?'} → {dest?.name ?? '?'}
                          </span>
                          {destOwner && <CountryFlag flag={destOwner.flag} size={13} />}
                        </div>
                        <span className="font-mono-num text-xs font-extrabold text-[#fde68a] shrink-0">
                          {exp.turnsRemaining} Tur Kaldı
                        </span>
                      </div>

                      <div className="w-full h-1.5 rounded-full bg-[#091521] overflow-hidden">
                        <div
                          className="h-full bg-[#38bdf8] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#9bb0c4]">
                        <span className="font-mono-num">
                          {totalUnits(exp.units)} Birlik · {exp.distanceKm.toLocaleString('tr-TR')} km ·{' '}
                          {exp.isReinforcement ? 'Takviye' : 'Amfibi Taarruz'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRecallExpedition(exp.id)}
                          className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#2b1a1f] hover:bg-[#3d232a] border border-[#f87171]/40 text-[#fecaca] font-semibold cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Geri Çağır</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECTION 2: Plan New Overseas Naval Expedition */}
          <div className="p-4 rounded-xl bg-[#101f2f] border border-[#294058] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#223548] pb-2.5">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#f6d279]" />
                <h3 className="font-display text-sm font-bold text-[#f6efe1]">
                  Yeni Deniz Aşırı Sefer Planla
                </h3>
              </div>
              <span className="text-[11px] text-[#9bb0c4]">
                İpucu: <strong className="text-[#2dd4bf]">Amfibi Deniz Komandosu</strong> deniz çıkarmasında +%45 güç kazanır!
              </span>
            </div>

            {eligiblePorts.length === 0 ? (
              <div className="p-3 rounded-md bg-[#2a1c12] border border-[#f59e0b]/45 text-xs text-[#fde68a] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Deniz aşırı sefer başlatmak için en az bir kıyı şehrinde <strong>Liman Sv. 1</strong> kurmalısın.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left Column: Origin Port & Destination Coastal City */}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="exp-origin-port" className="text-xs font-semibold text-[#cbd5e1]">
                      1. Çıkış Limanı (Kendi Kıyı Şehrin)
                    </label>
                    <select
                      id="exp-origin-port"
                      value={fromCityId}
                      onChange={(e) => handleSelectPort(e.target.value)}
                      className="px-2.5 py-2 rounded bg-[#0c1723] border border-[#324a62] text-xs font-semibold text-[#f6efe1]"
                    >
                      {eligiblePorts.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} (Liman Sv.{c.buildings.port}) · Saha: {totalUnits(c.fieldArmy)} · Garnizon:{' '}
                          {totalUnits(c.garrison)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#cbd5e1]">
                        2. Hedef Kıyı Şehri
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setTargetFilter('foreign')}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                            targetFilter === 'foreign'
                              ? 'bg-[#351b21] text-[#fecaca] border border-[#ef4444]/50'
                              : 'bg-[#142333] text-[#8fa3b7]'
                          }`}
                        >
                          Yabancı Kıyılar
                        </button>
                        <button
                          type="button"
                          onClick={() => setTargetFilter('friendly')}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                            targetFilter === 'friendly'
                              ? 'bg-[#12303c] text-[#7dd3fc] border border-[#38bdf8]/50'
                              : 'bg-[#142333] text-[#8fa3b7]'
                          }`}
                        >
                          Kendi Limanların
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#7a90a6] absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Şehir veya ülke ara (örn. Atina, Napoli, Lizbon, Tokyo)..."
                        className="w-full pl-8 pr-3 py-1.5 rounded bg-[#0c1723] border border-[#324a62] text-xs text-[#f6efe1] placeholder:text-[#647a90] focus:outline-none focus:border-[#38bdf8]"
                      />
                    </div>

                    <div className="max-h-[168px] overflow-y-auto war-scroll rounded-md bg-[#0b1520] border border-[#223548] divide-y divide-[#182737]">
                      {coastalDestinations.map((dest) => {
                        const destOwner = state.nations[dest.ownerId];
                        const destInfo = fromCity
                          ? getOverseasExpeditionInfo(state, fromCity.id, dest.id)
                          : null;
                        const active = targetCityId === dest.id;
                        return (
                          <button
                            key={dest.id}
                            type="button"
                            data-expedition-target={dest.id}
                            onClick={() => setTargetCityId(dest.id)}
                            className={`w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#19334d] text-[#fde68a]'
                                : 'hover:bg-[#132436] text-[#d5e0ea]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {destOwner && <CountryFlag flag={destOwner.flag} size={14} />}
                              <span className="font-semibold truncate">{dest.name}</span>
                              <span className="text-[10.5px] text-[#8fa3b7] truncate">
                                ({destOwner?.shortName ?? 'Bağımsız'})
                              </span>
                            </div>
                            {destInfo && (
                              <span className="font-mono-num text-[11px] text-[#7dd3fc] whitespace-nowrap shrink-0">
                                {destInfo.totalTurns} Tur · {destInfo.supplyCost}A
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Column: Embarked Troops & Voyage Summary */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#cbd5e1]">
                      3. Filoya Bindirilecek Birlikler
                    </span>
                    {fromCity && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setArmy(cloneArmy(fromCity.fieldArmy))}
                          className="px-2 py-0.5 rounded bg-[#162d42] hover:bg-[#1f3e59] text-[10.5px] font-semibold text-[#7dd3fc] cursor-pointer"
                        >
                          Saha Ordusu
                        </button>
                        <button
                          type="button"
                          onClick={() => setArmy(getCityCombinedArmy(fromCity))}
                          className="px-2 py-0.5 rounded bg-[#162d42] hover:bg-[#1f3e59] text-[10.5px] font-semibold text-[#fde68a] cursor-pointer"
                        >
                          Tümü
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 max-h-[195px] overflow-y-auto war-scroll pr-1">
                    {UNIT_ORDER.map((u) => {
                      const avail = combinedAvailable[u] ?? 0;
                      const val = army[u] ?? 0;
                      const meta = UNIT_VISUAL_META[u];
                      return (
                        <div
                          key={u}
                          className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded border ${
                            avail > 0
                              ? 'bg-[#0c1723] border-[#253a4f]'
                              : 'bg-[#0a131d] border-[#182737] opacity-45'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <UnitEmblem type={u} size={14} className="shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-[#f6efe1] truncate">
                                {meta.shortName}
                              </div>
                              <div className="font-mono-num text-[9.5px] text-[#8fa3b7]">
                                Hazır: {avail}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={val <= 0}
                              onClick={() =>
                                setArmy((p) => ({ ...p, [u]: Math.max(0, (p[u] ?? 0) - 1) }))
                              }
                              className="w-5 h-5 rounded bg-[#182c40] hover:bg-[#23405c] disabled:opacity-35 text-xs font-bold text-[#f3ede0] cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-5 text-center font-mono-num text-xs font-bold text-[#fde68a]">
                              {val}
                            </span>
                            <button
                              type="button"
                              disabled={val >= avail}
                              onClick={() =>
                                setArmy((p) => ({ ...p, [u]: Math.min(avail, (p[u] ?? 0) + 1) }))
                              }
                              className="w-5 h-5 rounded bg-[#182c40] hover:bg-[#23405c] disabled:opacity-35 text-xs font-bold text-[#f3ede0] cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Voyage Telemetry & Launch CTA */}
                  {info && targetCity && (
                    <div className="mt-auto p-3 rounded-lg bg-[#0b1520] border border-[#38bdf8]/35 flex flex-col gap-2">
                      <div className="grid grid-cols-3 gap-2 text-center font-mono-num">
                        <div>
                          <div className="text-[10px] text-[#8fa3b7]">Mesafe</div>
                          <div className="text-xs font-bold text-[#f6efe1]">
                            {info.distanceKm.toLocaleString('tr-TR')} km
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#8fa3b7]">Seyir Süresi</div>
                          <div className="text-xs font-extrabold text-[#38bdf8]">
                            {info.totalTurns} Tur
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#8fa3b7]">İkmal Bedeli</div>
                          <div className="text-xs font-bold text-[#fde68a]">
                            {info.supplyCost} Altın
                          </div>
                        </div>
                      </div>

                      {odds && (
                        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#1e3144] font-mono-num">
                          <span className="text-[#fca5a5]">Taarruz: {odds.attackPower}</span>
                          <span className="font-bold text-[#6ee7b7]">
                            %{odds.winChancePct} Amfibi Şans
                          </span>
                          <span className="text-[#93c5fd]">Savunma: {odds.defensePower}</span>
                        </div>
                      )}

                      {!info.allowed && info.reason && (
                        <div className="text-[11px] text-[#fca5a5]">{info.reason}</div>
                      )}

                      {info.allowed && info.needsWarDeclaration && (
                        <div className="text-[11px] text-[#fde68a]">
                          Not: {state.nations[targetCity.ownerId]?.name} ülkesine otomatik savaş ilan edilir.
                        </div>
                      )}

                      <button
                        type="button"
                        data-testid="launch-expedition-btn"
                        disabled={!canLaunch}
                        onClick={() => {
                          if (!fromCity || !targetCity || !info) return;
                          onLaunchExpedition(fromCity.id, targetCity.id, army, info.needsWarDeclaration);
                          onClose();
                        }}
                        className={`w-full py-2 px-4 rounded-md text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                          canLaunch
                            ? 'bg-[#0284c7] hover:bg-[#0ea5e9] text-white cursor-pointer'
                            : 'bg-[#1a2b3d] text-[#6d8296] cursor-not-allowed'
                        }`}
                      >
                        {info.isReinforcement ? (
                          <Ship className="w-4 h-4" />
                        ) : (
                          <Swords className="w-4 h-4" />
                        )}
                        <span>
                          {info.isReinforcement
                            ? `Takviye Filosunu Gönder (${sentTotal} Birlik · ${info.totalTurns} Tur)`
                            : `Deniz Aşırı Seferi Başlat (${sentTotal} Birlik · ${info.totalTurns} Tur · ${info.supplyCost}A)`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer note */}
        <div className="px-5 py-2.5 bg-[#101e2d] border-t border-[#24384c] flex items-center justify-between text-[11px] text-[#8fa3b7]">
          <span>
            Ar-Ge hızlandırması: <strong>Hızlı Deniz Nakliyesi</strong>, <strong>Akıllı Lojistik</strong> ve{' '}
            <strong>Uçak Gemisi Filoları</strong> sefer süresini kısaltır ve filo kapasitesini artırır.
          </span>
          <span className="font-mono-num text-[#fde68a] font-semibold shrink-0 ml-2">
            Hazine: {Math.round(playerNation?.gold ?? 0).toLocaleString('tr-TR')} Altın
          </span>
        </div>
      </div>
    </div>
  );
};
