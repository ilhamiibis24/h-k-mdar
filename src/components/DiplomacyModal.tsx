import React, { useMemo, useState } from 'react';
import { Gift, Handshake, Radar, Radiation, Search, ShieldAlert, Swords, X } from 'lucide-react';
import { GameState } from '../game/types';
import {
  ALLIANCE_MIN_SCORE,
  GIFT_COOLDOWN_TURNS,
  GIFT_COST,
  GIFT_RELATION_BOOST,
  TRADE_PACT_MIN_SCORE,
  getBorderReconCost,
  getCallAllyChance,
  getNationCities,
  getNationTotalArmy,
  getNeighborNationIds,
  getPeaceAcceptanceChance,
  getRelation,
} from '../game/rules';
import { RELIGION_META } from '../game/worldData';
import { getTechModifiers } from '../game/techTree';
import { CountryFlag } from './CountryFlag';

type DiplomacyFilter = 'neighbors' | 'majors' | 'all';

interface DiplomacyModalProps {
  state: GameState;
  focusNationId?: string | null;
  onClose: () => void;
  onSendGift: (targetId: string) => void;
  onLaunchRecon: (targetId: string) => void;
  onDeclareWar: (targetId: string) => void;
  onProposePeace: (targetId: string, tributeGold: number) => void;
  onProposeTrade: (targetId: string) => void;
  onProposeAlliance: (targetId: string) => void;
  onBreakAlliance: (targetId: string) => void;
  onCallAllyToWar: (allyId: string, enemyId: string) => void;
  onRespondProposal: (proposalId: string, accept: boolean) => void;
}

export const DiplomacyModal: React.FC<DiplomacyModalProps> = ({
  state,
  focusNationId,
  onClose,
  onSendGift,
  onLaunchRecon,
  onDeclareWar,
  onProposePeace,
  onProposeTrade,
  onProposeAlliance,
  onBreakAlliance,
  onCallAllyToWar,
  onRespondProposal,
}) => {
  const player = state.nations[state.playerNationId];
  const techMods = useMemo(() => getTechModifiers(player.unlockedTechs), [player.unlockedTechs]);
  const reconCost = getBorderReconCost(player);
  const giftBoostBase =
    GIFT_RELATION_BOOST + (player.buff.giftBonusFlat ?? 0) + techMods.giftRelationFlat;

  const [peaceTribute, setPeaceTribute] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<DiplomacyFilter>(focusNationId ? 'all' : 'neighbors');
  const [query, setQuery] = useState('');

  const neighborIds = useMemo(
    () => getNeighborNationIds(state, state.playerNationId),
    [state]
  );

  // Active enemy nations that the player is currently at war with (for Call Ally to War!)
  const activeWarEnemies = useMemo(() => {
    return Object.values(state.nations).filter((n) => {
      if (n.eliminated || n.id === state.playerNationId) return false;
      return getRelation(state, state.playerNationId, n.id).status === 'war';
    });
  }, [state]);

  // Precompute city & army counts once for O(cities) performance across 125+ nations
  const nationStats = useMemo(() => {
    const citiesCount: Record<string, number> = {};
    const armyCount: Record<string, number> = {};
    for (const c of Object.values(state.cities)) {
      citiesCount[c.ownerId] = (citiesCount[c.ownerId] ?? 0) + 1;
      armyCount[c.ownerId] =
        (armyCount[c.ownerId] ?? 0) +
        c.garrison.infantry +
        c.garrison.cavalry +
        c.garrison.artillery +
        c.garrison.elite +
        (c.garrison.aircraft ?? 0);
    }
    return { citiesCount, armyCount };
  }, [state.cities]);

  const displayedNations = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return Object.values(state.nations)
      .filter((n) => {
        if (n.id === state.playerNationId) return false;
        if (q) {
          return (
            n.name.toLocaleLowerCase('tr-TR').includes(q) ||
            n.region.toLocaleLowerCase('tr-TR').includes(q)
          );
        }
        if (n.id === focusNationId) return true;
        if (filter === 'neighbors') {
          const rel = getRelation(state, state.playerNationId, n.id);
          return (
            neighborIds.has(n.id) ||
            rel.status === 'war' ||
            rel.status === 'allied' ||
            rel.tradePact ||
            rel.score !== 0
          );
        }
        if (filter === 'majors') return n.isMajorPower;
        return true;
      })
      .sort((a, b) => {
        if (a.id === focusNationId) return -1;
        if (b.id === focusNationId) return 1;
        if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
        const relA = getRelation(state, state.playerNationId, a.id);
        const relB = getRelation(state, state.playerNationId, b.id);
        if (relA.status === 'war' && relB.status !== 'war') return -1;
        if (relB.status === 'war' && relA.status !== 'war') return 1;
        if (relA.status === 'allied' && relB.status !== 'allied') return -1;
        if (relB.status === 'allied' && relA.status !== 'allied') return 1;
        const nbA = neighborIds.has(a.id) ? 1 : 0;
        const nbB = neighborIds.has(b.id) ? 1 : 0;
        if (nbA !== nbB) return nbB - nbA;
        return (nationStats.citiesCount[b.id] ?? 0) - (nationStats.citiesCount[a.id] ?? 0);
      });
  }, [state, focusNationId, filter, query, neighborIds, nationStats]);

  // Helper kept for fallback compatibility
  void getNationCities;
  void getNationTotalArmy;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Diplomasi Masası"
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070f18]/75"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[860px] max-h-[86vh] flex flex-col bg-[#101e2d] border border-[#d4a853]/45 rounded-lg shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#152638] border-b border-[#2b4056]">
          <div className="flex items-center gap-3">
            <CountryFlag flag={player.flag} size={24} />
            <div>
              <h2 className="font-display text-lg font-bold text-[#f6efe1]">
                Diplomasi Masası
              </h2>
              <p className="text-xs text-[#9bb0c4] mt-0.5">
                Hediye, ticaret (tahmini istihbarat), ittifak (tam istihbarat), sınır keşfi veya barış antlaşması yürüt.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Diplomasi masasını kapat"
            className="w-9 h-9 flex items-center justify-center rounded-md text-[#9bb0c4] hover:text-[#f3ede0] hover:bg-[#1f354c] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 bg-[#0e1b29] border-b border-[#24384c]">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'neighbors', label: 'Komşular & İlişkiler' },
                { id: 'majors', label: 'Büyük Güçler' },
                { id: 'all', label: `Tüm Ülkeler (${Object.keys(state.nations).length - 1})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  filter === item.id && !query
                    ? 'bg-[#1e354d] text-[#fde68a]'
                    : 'text-[#8fa3b7] hover:text-[#f3ede0] hover:bg-[#142536]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-[240px]">
            <Search className="w-3.5 h-3.5 text-[#7f95ab] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ülke ara..."
              aria-label="Diplomaside ülke ara"
              className="w-full pl-8 pr-3 py-1.5 rounded bg-[#142435] border border-[#2c4258] focus:border-[#d4a853] focus:outline-none text-xs text-[#f3ede0] placeholder:text-[#6f859b]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto war-scroll p-5 flex flex-col gap-4">
          {/* Incoming AI Diplomatic Proposals */}
          {state.pendingProposals.length > 0 && (
            <div className="flex flex-col gap-2.5 p-3.5 rounded-md bg-[#182b3e] border border-[#d4a853]/50">
              <div className="text-xs font-bold text-[#f6d279]">
                Gelen Elçi Teklifleri ({state.pendingProposals.length})
              </div>
              {state.pendingProposals.map((prop) => {
                const sender = state.nations[prop.fromNationId];
                return (
                  <div
                    key={prop.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#2b4258] first:border-0 first:pt-0"
                  >
                    <div className="flex items-center gap-2.5">
                      {sender && <CountryFlag flag={sender.flag} size={18} />}
                      <span className="text-xs text-[#f3ede0]">{prop.message}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRespondProposal(prop.id, true)}
                        className="px-3.5 py-1.5 rounded bg-[#10b981] hover:bg-[#34d399] text-[#091822] text-xs font-bold cursor-pointer"
                      >
                        Kabul Et
                      </button>
                      <button
                        type="button"
                        onClick={() => onRespondProposal(prop.id, false)}
                        className="px-3.5 py-1.5 rounded bg-[#23384e] hover:bg-[#2e4863] text-[#d5e0ea] text-xs font-semibold cursor-pointer"
                      >
                        Reddet
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* World Nations Diplomatic List */}
          <div className="flex flex-col gap-3">
            {displayedNations.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#8fa3b7]">
                Aramanızla eşleşen ülke bulunamadı.
              </div>
            ) : (
              displayedNations.map((nation) => {
                const rel = getRelation(state, state.playerNationId, nation.id);
                const citiesCount = nationStats.citiesCount[nation.id] ?? 0;
                const armyCount = nationStats.armyCount[nation.id] ?? 0;
                const isNeighbor = neighborIds.has(nation.id);
                const giftCooldownRemaining = Math.max(
                  0,
                  GIFT_COOLDOWN_TURNS - (state.turn - rel.lastGiftTurn)
                );
                const canGift =
                  !nation.eliminated && player.gold >= GIFT_COST && giftCooldownRemaining === 0;
                const tribute = peaceTribute[nation.id] ?? 0;
                const peaceChance =
                  rel.status === 'war'
                    ? getPeaceAcceptanceChance(state, state.playerNationId, nation.id, tribute)
                    : 0;

                const statusLabel = nation.eliminated
                  ? 'Yıkıldı'
                  : rel.status === 'war'
                    ? 'Savaşta'
                    : rel.status === 'allied'
                      ? 'Müttefik'
                      : rel.status === 'truce'
                        ? `Barış Ateşkesi (Tur ${rel.truceUntilTurn})`
                        : 'Nötr';

                const statusTone = nation.eliminated
                  ? 'text-[#64748b]'
                  : rel.status === 'war'
                    ? 'text-[#f87171]'
                    : rel.status === 'allied'
                      ? 'text-[#6ee7b7]'
                      : rel.status === 'truce'
                        ? 'text-[#93c5fd]'
                        : 'text-[#cbd5e1]';

                return (
                  <div
                    key={nation.id}
                    className={`p-3.5 rounded-md border flex flex-col gap-2.5 ${
                      nation.id === focusNationId
                        ? 'bg-[#182d42] border-[#d4a853]'
                        : 'bg-[#142435] border-[#253a4f]'
                    } ${nation.eliminated ? 'opacity-55' : ''}`}
                  >
                    {/* Top Row: Flag, Identity, Religion, Stats, Relation Score */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CountryFlag flag={nation.flag} size={20} />
                        <span className="font-semibold text-sm text-[#f6efe1]">{nation.name}</span>
                        <span
                          className="text-[11px] font-semibold"
                          style={{ color: RELIGION_META[nation.religion ?? 'traditional'].color }}
                          title={
                            nation.religion === player.religion
                              ? 'Aynı din (+2 hediye bonusu, +8% müttefik çağrı şansı)'
                              : 'Farklı din (-2 hediye etkisi)'
                          }
                        >
                          {RELIGION_META[nation.religion ?? 'traditional'].symbol}{' '}
                          {RELIGION_META[nation.religion ?? 'traditional'].shortName}
                        </span>
                        {isNeighbor && !nation.eliminated && (
                          <span className="text-[11px] font-semibold text-[#fca5a5]">
                            · Sınır Komşusu
                          </span>
                        )}
                        <span aria-hidden="true" className="text-[#4a6278]">
                          ·
                        </span>
                        <span className={`text-xs font-semibold ${statusTone}`}>{statusLabel}</span>
                        {rel.tradePact && !nation.eliminated && (
                          <>
                            <span aria-hidden="true" className="text-[#4a6278]">
                              ·
                            </span>
                            <span className="text-xs text-[#e5be6b]">Ticaret Anlaşması</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-xs text-[#a8b9c9] font-mono-num">
                        {nation.nukes > 0 && !nation.eliminated && (
                          <span
                            className="flex items-center gap-1 text-[#fbbf24] font-bold"
                            title="Nükleer Güç"
                          >
                            <Radiation className="w-3.5 h-3.5 text-[#f59e0b]" />
                            {nation.nukes}
                          </span>
                        )}
                        <span>{citiesCount} Şehir</span>
                        <span>{armyCount} Birlik</span>
                        <span
                          className={`font-bold ${
                            rel.score >= 30
                              ? 'text-[#6ee7b7]'
                              : rel.score <= -20
                                ? 'text-[#f87171]'
                                : 'text-[#f3ede0]'
                          }`}
                        >
                          İlişki: {rel.score > 0 ? `+${rel.score}` : rel.score}
                        </span>
                      </div>
                    </div>

                    {/* Nation Buff Context */}
                    <div className="text-[11px] text-[#8fa3b7]">
                      {nation.buff.name}: {nation.buff.summary}
                    </div>

                    {/* Relation Progress Bar */}
                    {!nation.eliminated && (
                      <div className="w-full h-1.5 rounded-full bg-[#0d1824] overflow-hidden">
                        <div
                          className="h-full transition-all duration-200"
                          style={{
                            width: `${Math.max(4, Math.min(100, (rel.score + 100) / 2))}%`,
                            backgroundColor:
                              rel.score >= 30
                                ? '#34d399'
                                : rel.score <= -20
                                  ? '#ef4444'
                                  : '#d4a853',
                          }}
                        />
                      </div>
                    )}

                    {/* Diplomatic Actions Row */}
                    {!nation.eliminated && (
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          disabled={!canGift}
                          onClick={() => onSendGift(nation.id)}
                          aria-label={`${nation.name} ülkesine hediye gönder`}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                            canGift
                              ? 'bg-[#d4a853] hover:bg-[#e3ba68] text-[#0d1824] cursor-pointer'
                              : 'bg-[#1b2d40] text-[#6d8296] cursor-not-allowed'
                          }`}
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>
                            {giftCooldownRemaining > 0
                              ? `Hediye (${giftCooldownRemaining} tur bekle)`
                              : `Hediye Gönder (${GIFT_COST}A · +${Math.max(
                                  3,
                                  giftBoostBase + (nation.religion === player.religion ? 2 : -2)
                                )})`}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={player.gold < reconCost}
                          onClick={() => onLaunchRecon(nation.id)}
                          aria-label={`${nation.name} sınır keşfi başlat`}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
                            player.gold >= reconCost
                              ? 'bg-[#152d42] hover:bg-[#1e3e5a] border-[#38bdf8]/50 text-[#bae6fd] cursor-pointer'
                              : 'bg-[#142332] border-[#24384c] text-[#6d8296] cursor-not-allowed'
                          }`}
                        >
                          <Radar className="w-3.5 h-3.5 text-[#38bdf8]" />
                          <span>Sınır Keşfi ({reconCost} Altın)</span>
                        </button>

                        {rel.status !== 'war' && !rel.tradePact && (
                          <button
                            type="button"
                            disabled={rel.score < TRADE_PACT_MIN_SCORE}
                            onClick={() => onProposeTrade(nation.id)}
                            aria-label={`${nation.name} ile ticaret anlaşması`}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
                              rel.score >= TRADE_PACT_MIN_SCORE
                                ? 'bg-[#183047] hover:bg-[#224260] border-[#6ee7b7]/50 text-[#d1fae5] cursor-pointer'
                                : 'bg-[#142332] border-[#24384c] text-[#6d8296] cursor-not-allowed'
                            }`}
                          >
                            <Handshake className="w-3.5 h-3.5" />
                            <span>
                              Ticaret Anlaşması{' '}
                              {rel.score < TRADE_PACT_MIN_SCORE
                                ? `(+${TRADE_PACT_MIN_SCORE} gerekli)`
                                : ''}
                            </span>
                          </button>
                        )}

                        {rel.status !== 'war' && rel.status !== 'allied' && (
                          <button
                            type="button"
                            disabled={rel.score < ALLIANCE_MIN_SCORE}
                            onClick={() => onProposeAlliance(nation.id)}
                            aria-label={`${nation.name} ile ittifak kur`}
                            className={`px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
                              rel.score >= ALLIANCE_MIN_SCORE
                                ? 'bg-[#143933] hover:bg-[#1a4b43] border-[#34d399]/60 text-[#a7f3d0] cursor-pointer'
                                : 'bg-[#142332] border-[#24384c] text-[#6d8296] cursor-not-allowed'
                            }`}
                          >
                            İttifak Kur{' '}
                            {rel.score < ALLIANCE_MIN_SCORE ? `(+${ALLIANCE_MIN_SCORE} gerekli)` : ''}
                          </button>
                        )}

                        {rel.status === 'allied' && (
                          <button
                            type="button"
                            onClick={() => onBreakAlliance(nation.id)}
                            className="px-3 py-1.5 rounded text-xs font-semibold bg-[#2b2029] hover:bg-[#3d2935] border border-[#f87171]/40 text-[#fca5a5] cursor-pointer"
                          >
                            İttifakı Boz
                          </button>
                        )}

                        {/* Call Ally / Close Friend to Active War */}
                        {activeWarEnemies.length > 0 &&
                          (rel.status === 'allied' || rel.score >= 55) &&
                          rel.status !== 'war' && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {activeWarEnemies.map((enemy) => {
                                const callCheck = getCallAllyChance(
                                  state,
                                  state.playerNationId,
                                  nation.id,
                                  enemy.id
                                );
                                if (!callCheck.allowed) return null;
                                return (
                                  <button
                                    key={`call-${nation.id}-${enemy.id}`}
                                    type="button"
                                    data-call-ally={`${nation.id}-${enemy.id}`}
                                    onClick={() => onCallAllyToWar(nation.id, enemy.id)}
                                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#2a1b12] hover:bg-[#3e2718] border border-[#f59e0b]/60 text-[#fde68a] text-xs font-bold cursor-pointer"
                                  >
                                    <Swords className="w-3.5 h-3.5 text-[#fbbf24]" />
                                    <span>
                                      {enemy.shortName} Savaşına Çağır (%{callCheck.chance})
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                        {rel.status === 'war' ? (
                          <div className="flex flex-wrap items-center gap-1.5 ml-auto">
                            <select
                              aria-label={`${nation.name} barış tazminatı`}
                              value={tribute}
                              onChange={(e) =>
                                setPeaceTribute((prev) => ({
                                  ...prev,
                                  [nation.id]: Number(e.target.value),
                                }))
                              }
                              className="px-2 py-1.5 rounded bg-[#0e1b29] border border-[#344d66] text-xs text-[#f3ede0] font-mono-num"
                            >
                              <option value={0}>Tazminat: 0</option>
                              <option value={100}>+100 Altın</option>
                              <option value={200}>+200 Altın</option>
                            </select>
                            <button
                              type="button"
                              disabled={player.gold < tribute}
                              onClick={() => onProposePeace(nation.id, tribute)}
                              aria-label={`${nation.name} ile barış teklif et`}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-colors ${
                                player.gold >= tribute
                                  ? 'bg-[#3b82f6] hover:bg-[#60a5fa] text-white cursor-pointer'
                                  : 'bg-[#1b2d40] text-[#6d8296] cursor-not-allowed'
                              }`}
                            >
                              <ShieldAlert className="w-3.5 h-3.5" />
                              <span>Barış Teklif Et (%{peaceChance})</span>
                            </button>
                          </div>
                        ) : rel.status === 'neutral' ? (
                          <button
                            type="button"
                            onClick={() => onDeclareWar(nation.id)}
                            aria-label={`${nation.name} ülkesine savaş ilan et`}
                            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#991b1b] hover:bg-[#b91c1c] text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Swords className="w-3.5 h-3.5" />
                            <span>Savaş İlan Et</span>
                          </button>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
