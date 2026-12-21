import React from 'react';
import {
  AlertTriangle,
  Award,
  Maximize2,
  Power,
  Radiation,
  RotateCcw,
  Shield,
  Swords,
  X,
} from 'lucide-react';
import { BattleReport, GameState, Nation, NuclearStrikeReport } from '../game/types';
import { TECH_NODES } from '../game/techTree';
import { UNIT_DEFINITIONS, UNIT_ORDER } from '../game/worldData';
import {
  calculateNationStrategicScore,
  getNationCities,
  totalUnits,
} from '../game/rules';
import { CountryFlag } from './CountryFlag';

interface BattleReportModalProps {
  report: BattleReport;
  nations: Record<string, Nation>;
  queueRemaining?: number;
  onClose: () => void;
}

export const BattleReportModal: React.FC<BattleReportModalProps> = ({
  report,
  nations,
  queueRemaining = 0,
  onClose,
}) => {
  const atkNation = nations[report.attackerNationId];
  const defNation = nations[report.defenderNationId];

  const battleModeLabel = report.isNaval
    ? 'Deniz Çıkarması'
    : report.isBorderAssault
      ? 'Sınır Taarruzu'
      : 'Kara Taarruzu';

  const isEnemyOff = Boolean(report.isEnemyOffensive);
  const playerWon = isEnemyOff ? !report.conquered : report.conquered;
  const atkSharePct = Math.max(
    10,
    Math.min(
      90,
      Math.round(
        (report.attackPower / Math.max(1, report.attackPower + report.defensePower)) * 100
      )
    )
  );

  const headline = isEnemyOff
    ? report.conquered
      ? `DÜŞMAN SALDIRISI: ${report.targetCityName} Düştü!`
      : `DÜŞMAN SALDIRISI PÜSKÜRTÜLDÜ: ${report.targetCityName}`
    : report.conquered
      ? `${report.targetCityName} Fethedildi!`
      : `${report.targetCityName} Savunması Dayandı`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Savaş Raporu"
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070f18]/80"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[540px] bg-[#101e2d] border rounded-lg shadow-2xl overflow-hidden ${
          isEnemyOff && report.conquered
            ? 'border-[#ef4444]/75'
            : 'border-[#d4a853]/55'
        }`}
      >
        <div
          className={`flex items-center justify-between px-5 py-4 border-b border-[#2b4056] ${
            playerWon ? 'bg-[#153127]' : 'bg-[#33181c]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {isEnemyOff && report.conquered ? (
              <AlertTriangle className="w-5 h-5 text-[#f87171] shrink-0" />
            ) : playerWon ? (
              <Swords className="w-5 h-5 text-[#6ee7b7] shrink-0" />
            ) : (
              <Shield className="w-5 h-5 text-[#f87171] shrink-0" />
            )}
            <div>
              <h2 className="font-display text-base font-bold text-[#f6efe1]">{headline}</h2>
              <p className="text-xs text-[#b8c6d4]">
                {report.fromCityName} → {report.targetCityName} · {battleModeLabel}
                {isEnemyOff ? ' · Rakip Taarruzu' : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Savaş raporunu kapat"
            className="w-8 h-8 flex items-center justify-center rounded text-[#b8c6d4] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* Power Comparison with Flags + Tug-of-War Dominance Bar */}
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded bg-[#142435] border border-[#253a4f]">
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#9bb0c4]">
                  {atkNation && <CountryFlag flag={atkNation.flag} size={15} />}
                  <span className="truncate">{report.attackerNationName} (Saldıran)</span>
                </div>
                <div className="font-mono-num text-xl font-bold text-[#f6d279] mt-0.5">
                  {report.attackPower}
                </div>
                <div className="text-[11px] text-[#9bb0c4] font-mono-num mt-0.5">
                  Kayıp: {totalUnits(report.attackerLosses)} / {totalUnits(report.attackerSent)}
                </div>
              </div>
              <div className="p-3 rounded bg-[#142435] border border-[#253a4f]">
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#9bb0c4]">
                  {defNation && <CountryFlag flag={defNation.flag} size={15} />}
                  <span className="truncate">{report.defenderNationName} (Savunan)</span>
                </div>
                <div className="font-mono-num text-xl font-bold text-[#93c5fd] mt-0.5">
                  {report.defensePower}
                </div>
                <div className="text-[11px] text-[#9bb0c4] font-mono-num mt-0.5">
                  Kayıp: {totalUnits(report.defenderLosses)} / {totalUnits(report.defenderInitial)}
                </div>
              </div>
            </div>

            <div className="w-full h-2.5 rounded-full bg-[#1a2b3d] overflow-hidden flex border border-[#2d445c]">
              <div
                className="h-full bg-gradient-to-r from-[#b91c1c] to-[#f59e0b]"
                style={{ width: `${atkSharePct}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-[#2563eb] to-[#38bdf8]"
                style={{ width: `${100 - atkSharePct}%` }}
              />
            </div>
          </div>

          {/* 3-Phase Tactical Combat Log */}
          {report.phaseLog && report.phaseLog.length > 0 && (
            <div className="p-3 rounded-md bg-[#0c1723] border border-[#22364a] flex flex-col gap-1.5 text-[11.5px] text-[#c5d3e0]">
              {report.phaseLog.map((line, i) => (
                <div key={i} className="leading-snug">
                  {line}
                </div>
              ))}
            </div>
          )}

          {/* Unit Loss Breakdown */}
          <div className="border-t border-[#24384c] pt-3 flex flex-col gap-1.5 text-xs">
            <div className="grid grid-cols-3 text-[11px] text-[#8fa3b7] pb-1">
              <span>Birlik Sınıfı</span>
              <span className="text-right">Taarruz Kaybı</span>
              <span className="text-right">Savunma Kaybı</span>
            </div>
            {UNIT_ORDER.map((u) => {
              if (report.attackerSent[u] === 0 && report.defenderInitial[u] === 0) return null;
              return (
                <div key={u} className="grid grid-cols-3 font-mono-num text-[#e6decb]">
                  <span className="font-sans">{UNIT_DEFINITIONS[u].name.split(' ')[0]}</span>
                  <span className="text-right text-[#fca5a5]">
                    -{report.attackerLosses[u]} ({report.attackerSurviving[u]} kaldı)
                  </span>
                  <span className="text-right text-[#93c5fd]">
                    -{report.defenderLosses[u]} ({report.defenderSurviving[u]} kaldı)
                  </span>
                </div>
              );
            })}
          </div>

          {report.nationEliminatedName && (
            <div className="p-2.5 rounded bg-[#271b16] border border-[#d4a853]/50 text-xs text-[#fde68a] font-semibold text-center">
              {report.nationEliminatedName} tüm şehirlerini kaybederek yıkıldı!
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-md bg-[#d4a853] hover:bg-[#e3ba68] text-[#0d1824] font-bold text-sm cursor-pointer"
          >
            {queueRemaining > 0 ? `Sonraki Saldırı Raporu (${queueRemaining} kaldı)` : 'Tamam'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface NuclearStrikeModalProps {
  report: NuclearStrikeReport;
  nations: Record<string, Nation>;
  onClose: () => void;
}

export const NuclearStrikeModal: React.FC<NuclearStrikeModalProps> = ({
  report,
  nations,
  onClose,
}) => {
  const atkNation = nations[report.attackerNationId];
  const defNation = nations[report.defenderNationId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Nükleer Saldırı Raporu"
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070b12]/85"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[490px] bg-[#14171f] border border-[#f59e0b]/70 rounded-lg shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-[#2e1b10] border-b border-[#f59e0b]/45">
          <div className="flex items-center gap-2.5">
            <Radiation className="w-6 h-6 text-[#fbbf24] shrink-0" />
            <div>
              <h2 className="font-display text-base font-bold text-[#fef3c7]">
                {report.isThermonuclear ? 'Termonükleer Saldırı' : 'Nükleer Saldırı'}:{' '}
                {report.targetCityName}
              </h2>
              <p className="text-xs text-[#fcd34d]/90">
                Tur {report.turn} · Radyasyon serpintisi bölgeyi sardı
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Nükleer raporu kapat"
            className="w-8 h-8 flex items-center justify-center rounded text-[#fcd34d] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded bg-[#1b2230] border border-[#324056] text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-[#f6efe1]">
              {atkNation && <CountryFlag flag={atkNation.flag} size={16} />}
              {report.attackerNationName}
            </span>
            <span className="text-[#f59e0b] font-bold">→</span>
            <span className="flex items-center gap-1.5 font-semibold text-[#fca5a5]">
              {defNation && <CountryFlag flag={defNation.flag} size={16} />}
              {report.defenderNationName} ({report.targetCityName})
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="p-3 rounded bg-[#1e1a1a] border border-[#ef4444]/40">
              <div className="text-[11px] text-[#fca5a5]">İmha Edilen Garnizon</div>
              <div className="font-mono-num text-xl font-bold text-[#f87171] mt-0.5">
                -{report.unitsDestroyed} Birlik
              </div>
              <div className="text-[11px] text-[#9bb0c4] font-mono-num">
                Kalan: {report.unitsRemaining} birlik
              </div>
            </div>
            <div className="p-3 rounded bg-[#1f1c16] border border-[#f59e0b]/40">
              <div className="text-[11px] text-[#fcd34d]">Altyapı &amp; Tahkimat Yıkımı</div>
              <div className="font-mono-num text-base font-bold text-[#fde68a] mt-1">
                {report.wallsDestroyed} Sur · {report.factoriesDamaged} Fabrika
              </div>
              <div className="text-[11px] text-[#fca5a5] font-mono-num mt-0.5">
                Savunan İstikrar: -{report.stabilityDrop}%
              </div>
            </div>
          </div>

          <p className="text-xs text-[#b8c6d4] leading-relaxed">
            {report.targetCityName} üzerindeki tahkimatlar çöktü ve savunma hattı büyük ölçüde yok edildi.
            Küresel güçler bu saldırıya diplomatik tepki (-18 ilişki) gösterdi.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0d1824] font-bold text-sm cursor-pointer"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
};

interface PauseModalProps {
  turn: number;
  nationName: string;
  isDesktop?: boolean;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onToggleFullscreen?: () => void;
  onQuitDesktop?: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  turn,
  nationName,
  isDesktop = false,
  onResume,
  onRestart,
  onReturnTitle,
  onToggleFullscreen,
  onQuitDesktop,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Oyun Duraklatıldı"
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070f18]/80"
    >
      <div className="w-full max-w-[380px] bg-[#101e2d] border border-[#d4a853]/50 rounded-lg shadow-2xl p-6 flex flex-col gap-5 text-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#f6efe1]">Oyun Duraklatıldı</h2>
          <p className="text-xs text-[#9bb0c4] mt-1">
            {nationName} · Tur {turn} · İlerleme otomatik kaydedildi
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-2.5 rounded-md bg-[#d4a853] hover:bg-[#e3ba68] text-[#0d1824] font-bold text-sm cursor-pointer"
          >
            Devam Et
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2.5 rounded-md bg-[#172b3e] hover:bg-[#203a53] border border-[#2f4760] text-[#f3ede0] font-semibold text-sm cursor-pointer"
          >
            Yeni Sefer Başlat
          </button>
          {isDesktop && onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="w-full py-2.5 rounded-md bg-[#132537] hover:bg-[#1c344d] border border-[#2b4056] text-[#dbe5ef] font-semibold text-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <Maximize2 className="w-4 h-4" />
              <span>Tam Ekran Aç / Kapat (F11)</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full py-2.5 rounded-md bg-transparent hover:bg-[#172a3d] text-[#9bb0c4] hover:text-[#f3ede0] font-semibold text-sm cursor-pointer"
          >
            Ana Menüye Dön
          </button>
          {isDesktop && onQuitDesktop && (
            <button
              type="button"
              onClick={onQuitDesktop}
              className="w-full py-2.5 rounded-md bg-[#2a171c] hover:bg-[#3d2128] border border-[#7f1d1d]/60 text-[#fca5a5] font-semibold text-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <Power className="w-4 h-4" />
              <span>Masaüstüne Çık</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  state: GameState;
  onRestart: () => void;
  onContinueEndless: () => void;
  onReturnTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  state,
  onRestart,
  onContinueEndless,
  onReturnTitle,
}) => {
  const won = state.victory === true;
  const ownedCount = getNationCities(state, state.playerNationId).length;
  const totalCities = Object.keys(state.cities).length;
  const player = state.nations[state.playerNationId];
  const playerScore = calculateNationStrategicScore(state, state.playerNationId);

  const summaryMessage =
    state.victoryReason === 'turn_limit_win'
      ? `${state.maxTurns} turluk sefer sona erdi! ${player?.name} ${playerScore} stratejik puanla dünya lideri oldu.`
      : state.victoryReason === 'turn_limit_loss'
        ? `${state.maxTurns} turluk sefer sona erdi. ${playerScore} puanla liderlik rakip devlete geçti.`
        : won
          ? `${player?.name}, ${state.turn}. turda dünya siyasetine hakim oldu.`
          : `Tüm şehirler kaybedildi. Sefer ${state.turn}. turda sona erdi.`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={won ? 'Zafer' : 'Yenilgi'}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070f18]/85"
    >
      <div className="w-full max-w-[460px] bg-[#101e2d] border border-[#d4a853]/55 rounded-lg shadow-2xl p-6 flex flex-col gap-5 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2.5">
            {player && <CountryFlag flag={player.flag} size={28} />}
            <Award className={`w-9 h-9 ${won ? 'text-[#f6d279]' : 'text-[#f87171]'}`} />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#f6efe1]">
            {won
              ? state.victoryReason === 'turn_limit_win'
                ? 'Puan Liderliğiyle Zafer!'
                : 'Büyük Zafer!'
              : state.victoryReason === 'turn_limit_loss'
                ? 'Tur Sınırı Doldu'
                : 'İmparatorluk Düştü'}
          </h2>
          <p className="text-xs text-[#a8b9c9]">{summaryMessage}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="p-2.5 rounded bg-[#142435] border border-[#253a4f]">
            <div className="text-[10.5px] text-[#8fa3b7]">Şehir</div>
            <div className="font-mono-num text-base font-bold text-[#f6d279]">
              {ownedCount}/{totalCities}
            </div>
          </div>
          <div className="p-2.5 rounded bg-[#142435] border border-[#253a4f]">
            <div className="text-[10.5px] text-[#8fa3b7]">Zafer</div>
            <div className="font-mono-num text-base font-bold text-[#6ee7b7]">
              {state.stats.battlesWon}
            </div>
          </div>
          <div className="p-2.5 rounded bg-[#142435] border border-[#253a4f]">
            <div className="text-[10.5px] text-[#8fa3b7]">Teknoloji</div>
            <div className="font-mono-num text-base font-bold text-[#7dd3fc]">
              {state.stats.techsResearched}/{TECH_NODES.length}
            </div>
          </div>
          <div className="p-2.5 rounded bg-[#142435] border border-[#253a4f]">
            <div className="text-[10.5px] text-[#8fa3b7]">
              {state.stats.nukesLaunched > 0 ? 'Nükleer' : 'Diplomasi'}
            </div>
            <div className="font-mono-num text-base font-bold text-[#fbbf24]">
              {state.stats.nukesLaunched > 0
                ? state.stats.nukesLaunched
                : state.stats.treatiesSigned + state.stats.giftsSent}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {won && ownedCount < totalCities && (
            <button
              type="button"
              onClick={onContinueEndless}
              className="w-full py-2.5 rounded-md bg-[#173028] hover:bg-[#1f4237] border border-[#34d399]/50 text-[#a7f3d0] font-bold text-sm cursor-pointer"
            >
              Tüm Dünyayı Fethetmeye Devam Et
            </button>
          )}
          <button
            type="button"
            data-start="true"
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#d4a853] hover:bg-[#e3ba68] text-[#0d1824] font-bold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Tekrar Oyna</span>
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full py-2 rounded-md text-[#9bb0c4] hover:text-[#f3ede0] text-xs font-semibold cursor-pointer"
          >
            Ana Menü
          </button>
        </div>
      </div>
    </div>
  );
};
