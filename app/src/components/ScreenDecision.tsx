import React, { useState, useEffect } from 'react';
import {
  DecisionConfig,
  UserProfile,
} from '../data/gameData';
import { AiTutor } from './AiTutor';
import { useUyum } from '../model/useUyum';
import { DERIN_ANLATIM, kaydet } from '../model/uyum';

interface ScreenDecisionProps {
  decision: DecisionConfig;
  profile: UserProfile;
  selectedOption: 'A' | 'B' | null;
  onSelectOption: (choice: 'A' | 'B') => void;
  onContinue: () => void;
  continueLabel?: string;
  oncekiZayif?: number;
}

export const ScreenDecision: React.FC<ScreenDecisionProps> = ({
  decision,
  profile,
  selectedOption,
  onSelectOption,
  onContinue,
  continueLabel = 'Devam et',
  oncekiZayif = 0,
}) => {
  // v2: davranıştan zorlanma olasılığı (model) → uyum
  const u = useUyum({
    decisionId: decision.id,
    karar_no: Number(decision.id.slice(1)),
    seviye: profile.level ?? 1,
    onceki_zayif: oncekiZayif,
    aktif: selectedOption === null,
  });
  const sec = (c: 'A' | 'B', neden?: 'sure_doldu') => {
    if (selectedOption === null) kaydet(u.ozellikler(), neden ?? c);
    onSelectOption(c);
  };
  const derin = DERIN_ANLATIM[decision.id];
  const isExperienced = profile.level === 2; // Deneyimliyim -> 60s countdown
  const [timeLeft, setTimeLeft] = useState(60);
  const [timerExpired, setTimerExpired] = useState(false);

  // Timer logic for experienced level (level 2)
  useEffect(() => {
    if (!isExperienced || selectedOption !== null) return;

    setTimeLeft(60);
    setTimerExpired(false);

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimerExpired(true);
          // Automatic action: B is applied ("kriz beklemez")
          sec('B', 'sure_doldu');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [decision.id, isExperienced, selectedOption, onSelectOption]);

  const optA = decision.options.A;
  const optB = decision.options.B;
  const outcome = selectedOption ? decision.outcomes[selectedOption] : null;

  return (
    <div className="w-full flex-1 flex flex-col justify-between py-2 gap-5 pb-20">
      <div className="flex flex-col gap-5">
        {/* Top Progress & Timer Ribbon */}
        <section className="flex items-center justify-between bg-[#131a33] rounded-xl px-4 py-3 ghost-border">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f77f00] animate-ping"></span>
            <div className="flex flex-col">
              <span className="font-mono text-[10px] sm:text-[11px] text-[#ffb784] tracking-wider uppercase">
                KRİZ DÖNGÜSÜ
              </span>
              <span
                data-testid="decision-title"
                className="font-editorial text-sm sm:text-base font-bold text-[#dbe1ff]"
              >
                {decision.stepNumber}
              </span>
            </div>
          </div>

          {/* 60s countdown badge for experienced level */}
          {isExperienced ? (
            <div
              data-testid="timer"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                timeLeft <= 10
                  ? 'bg-[#93000a]/25 border-[#ffb4ab]/40 text-[#ffb4ab] danger-glow'
                  : 'bg-[#f77f00]/15 border-[#f77f00]/40 text-[#f77f00] lantern-glow animate-urgent'
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px] text-[#ffb784]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                timer
              </span>
              <span className="font-mono text-xs sm:text-sm font-bold tracking-tight text-[#f9bc47]">
                {timeLeft < 10 ? `0${timeLeft}` : timeLeft} sn
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 bg-[#171e37] px-2.5 py-1 rounded text-[#dec1af] font-mono text-[11px]">
              <span className="material-symbols-outlined text-[14px] text-[#f9bc47]">schedule</span>
              <span>Süresiz</span>
            </div>
          )}
        </section>

        {/* v2 · Primer uyumu: modelin bu ekrandaki olasılığı */}
        <section
          data-cy="uyum-panel"
          className="flex items-center justify-between gap-2 bg-[#0a122a] rounded-lg px-3 py-2 border border-[#58d6f1]/20 font-mono text-[11px] text-[#dec1af]"
        >
          <span className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[14px] text-[#58d6f1]">model_training</span>
            Primer uyumu{u.model ? ` · model v${u.model.config.version} (${u.model.source === 'huggingface' ? 'HF' : 'yerel'})` : u.hata ? ' · model yok, v1 kuralları' : ' · model yükleniyor'}
          </span>
          <span className="flex items-center gap-2">
            <span>p=<b data-cy="p" className="text-[#dbe1ff]">{u.p === null ? '–' : u.p.toFixed(6)}</b></span>
            <span
              data-cy="uyum"
              className={`px-1.5 py-0.5 rounded ${u.uyum ? 'bg-[#58d6f1]/20 text-[#58d6f1] border border-[#58d6f1]/40' : 'bg-[#171e37] text-[#a68c7b]'}`}
            >
              {u.uyum ? 'açık' : 'kapalı'}
            </span>
          </span>
        </section>

        {/* Expired timeout alert banner */}
        {timerExpired && (
          <div className="p-3 bg-[#93000a]/25 border border-[#ffb4ab]/30 rounded-lg text-xs text-[#ffdad6] flex items-center gap-2">
            <span className="material-symbols-outlined text-sm text-[#ffb4ab]">warning</span>
            <span>Süre doldu! Kriz beklemez: B seçeneği otomatik olarak uygulandı.</span>
          </div>
        )}

        {/* Narrative / Context Card */}
        <article className="bg-[#171e37] rounded-xl p-4 sm:p-5 ghost-border relative overflow-hidden shadow-md">
          <div className="flex items-center justify-between mb-2.5">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#f77f00]/10 border border-[#f77f00]/20">
              <span className="material-symbols-outlined text-[13px] text-[#ffb784]">warning</span>
              <span className="font-mono text-[10px] text-[#ffb784] font-semibold">{decision.headerTag}</span>
            </div>
            <span className="font-mono text-[11px] text-[#dec1af]/70">{decision.incidentTime}</span>
          </div>

          <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#dbe1ff] mb-2 leading-snug">
            {decision.scenarioHeadline}
          </h2>
          <p className="font-editorial text-sm sm:text-base text-[#dec1af] italic mb-3 leading-relaxed">
            {decision.scenarioSubtext}
          </p>

          <div className="border-t border-[#574335]/30 pt-2.5 flex items-center justify-between text-xs">
            <span className="text-[#dec1af] flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px] text-[#f9bc47]">local_hospital</span>
              {decision.contextTag}
            </span>
            <span className="font-mono text-[10px] sm:text-[11px] text-[#ffb4ab] bg-[#93000a]/20 px-2 py-0.5 rounded border border-[#ffb4ab]/30">
              {decision.slaTag}
            </span>
          </div>
        </article>

        {/* v2 · Derin anlatım: model zorlanma sezdiğinde (cevabı söylemez) */}
        {u.uyum && selectedOption === null && (
          <article
            data-cy="derin-anlatim"
            className="bg-[#0f2a33] rounded-xl p-4 border border-[#58d6f1]/40 animate-in fade-in duration-300"
          >
            <div className="flex items-center gap-1.5 mb-1.5 font-mono text-[10px] text-[#58d6f1] uppercase tracking-wider font-semibold">
              <span className="material-symbols-outlined text-[14px]">auto_stories</span>
              Derin anlatım · Primer biraz yavaşlıyor
            </div>
            <h3 className="font-editorial text-base font-bold text-[#dbe1ff] mb-1">{derin.baslik}</h3>
            <p className="text-xs sm:text-sm text-[#dec1af] leading-relaxed">{derin.metin}</p>
          </article>
        )}

        {/* Decision Options A and B */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[11px] text-[#dec1af] tracking-wider uppercase font-semibold">
              Önerilen Aksiyon
            </span>
            <span className="font-mono text-[11px] text-[#f9bc47]">
              {selectedOption ? 'Seçildi' : 'Dokunarak Seç'}
            </span>
          </div>

          {/* Option A */}
          <div
            data-testid="option-a"
            onClick={() => sec('A')}
            onPointerEnter={() => u.hover('A')}
            tabIndex={0}
            role="button"
            className={`cursor-pointer group relative rounded-xl p-4 transition-all duration-150 active:scale-[0.99] flex flex-col gap-2 ${
              selectedOption === 'A'
                ? 'bg-[#212942] border-2 border-[#f9bc47] lantern-glow shadow-md'
                : 'bg-[#171e37] ghost-border hover:border-[#f9bc47]/40'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm ${
                    selectedOption === 'A'
                      ? 'bg-[#f9bc47]/25 text-[#f9bc47] border border-[#f9bc47]'
                      : 'bg-[#2c344d] text-[#dec1af] border border-[#574335]/40 group-hover:text-[#f9bc47]'
                  }`}
                >
                  A
                </span>
                <div>
                  <h3 className="font-editorial text-base sm:text-lg font-bold text-[#dbe1ff] group-hover:text-[#f9bc47] transition-colors">
                    {optA.title}
                  </h3>
                  <span className="font-mono text-[10px] sm:text-[11px] text-[#58d6f1] font-semibold">
                    {optA.subtitle}
                  </span>
                </div>
              </div>

              {/* Check indicator */}
              <div
                className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                  selectedOption === 'A'
                    ? 'bg-[#f9bc47] text-[#050d25]'
                    : 'bg-[#212942] border border-[#574335]/50 text-transparent'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] font-bold">check</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#dec1af] pl-11 leading-relaxed">
              {optA.description}
            </p>

            <div className="pl-11 pt-1 flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[10px] text-[#f9bc47] bg-[#171e37] px-2 py-0.5 rounded border border-[#f9bc47]/30">
                {optA.timeEstimate}
              </span>
              <span className="font-mono text-[10px] text-[#dec1af]">
                {optA.risk}
              </span>
            </div>
          </div>

          {/* Option B */}
          <div
            data-testid="option-b"
            onClick={() => sec('B')}
            onPointerEnter={() => u.hover('B')}
            tabIndex={0}
            role="button"
            className={`cursor-pointer group relative rounded-xl p-4 transition-all duration-150 active:scale-[0.99] flex flex-col gap-2 ${
              selectedOption === 'B'
                ? 'bg-[#212942] border-2 border-[#ffb784] lantern-glow shadow-md'
                : 'bg-[#171e37] ghost-border hover:border-[#ffb784]/40'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm ${
                    selectedOption === 'B'
                      ? 'bg-[#f77f00]/25 text-[#ffb784] border border-[#f77f00]'
                      : 'bg-[#2c344d] text-[#dec1af] border border-[#574335]/40 group-hover:text-[#ffb784]'
                  }`}
                >
                  B
                </span>
                <div>
                  <h3 className="font-editorial text-base sm:text-lg font-bold text-[#dbe1ff] group-hover:text-[#ffb784] transition-colors">
                    {optB.title}
                  </h3>
                  <span className="font-mono text-[10px] sm:text-[11px] text-[#ffb784] font-semibold">
                    {optB.subtitle}
                  </span>
                </div>
              </div>

              {/* Check indicator */}
              <div
                className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                  selectedOption === 'B'
                    ? 'bg-[#ffb784] text-[#050d25]'
                    : 'bg-[#212942] border border-[#574335]/50 text-transparent'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] font-bold">check</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#dec1af] pl-11 leading-relaxed">
              {optB.description}
            </p>

            <div className="pl-11 pt-1 flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[10px] text-[#ffb4ab] bg-[#212942] px-2 py-0.5 rounded border border-[#ffb4ab]/30">
                {optB.timeEstimate}
              </span>
              <span className="font-mono text-[10px] text-[#dec1af]">
                {optB.risk}
              </span>
            </div>
          </div>
        </section>

        {/* OUTCOME PANELS: "Ne oldu?" and "Neden oldu?" (Available after selection or timer expiration) */}
        {outcome && (
          <section className="flex flex-col gap-3 animate-in fade-in duration-300">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#58d6f1]">analytics</span>
                <span className="font-mono text-[11px] text-[#58d6f1] tracking-wider uppercase font-semibold">
                  Teşhis & Telemetri
                </span>
              </div>
              <span
                className={`font-mono text-[10px] px-2 py-0.5 rounded font-bold ${
                  outcome.statusVariant === 'success'
                    ? 'bg-[#58d6f1]/20 text-[#58d6f1] border border-[#58d6f1]/40'
                    : outcome.statusVariant === 'warn'
                    ? 'bg-[#f9bc47]/20 text-[#f9bc47] border border-[#f9bc47]/40'
                    : 'bg-[#93000a]/25 text-[#ffb4ab] border border-[#ffb4ab]/40'
                }`}
              >
                {outcome.statusTag}
              </span>
            </div>

            {/* Panel 1: "Ne oldu?" */}
            <div
              data-testid="outcome-what"
              className="bg-[#131a33] rounded-xl border border-[#58d6f1]/30 overflow-hidden shadow-sm"
            >
              <div className="flex items-center gap-2.5 p-3.5 bg-[#171e37] border-b border-[#58d6f1]/20">
                <span
                  className={`w-2 h-2 rounded-full ${
                    outcome.statusVariant === 'success'
                      ? 'bg-[#58d6f1]'
                      : outcome.statusVariant === 'warn'
                      ? 'bg-[#f9bc47]'
                      : 'bg-[#ffb4ab]'
                  }`}
                ></span>
                <h4 className="font-editorial text-sm font-bold text-[#dbe1ff]">
                  Ne oldu? (Teknik Durum Özeti)
                </h4>
              </div>
              <div className="p-3.5 bg-[#050d25] font-mono text-xs text-[#dec1af] flex flex-col gap-2.5">
                <p className="leading-relaxed text-[#dbe1ff]">
                  {outcome.whatHappened}
                </p>
                <div className="bg-[#0a122a] p-2.5 rounded border border-[#574335]/40 text-[#58d6f1] text-[11px]">
                  {outcome.terminalLogs.map((log, i) => (
                    <div key={i} className="leading-5">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Panel 2: "Neden oldu?" */}
            <div
              data-testid="outcome-why"
              className="bg-[#131a33] rounded-xl border border-[#f9bc47]/30 overflow-hidden shadow-sm"
            >
              <div className="flex items-center gap-2.5 p-3.5 bg-[#171e37] border-b border-[#f9bc47]/20">
                <span className="w-2 h-2 rounded-full bg-[#f9bc47]"></span>
                <h4 className="font-editorial text-sm font-bold text-[#dbe1ff]">
                  Neden oldu? (Kök Neden Analizi)
                </h4>
              </div>
              <div className="p-3.5 bg-[#050d25] text-xs sm:text-sm text-[#dec1af] flex flex-col gap-2">
                <p className="leading-relaxed text-[#dbe1ff]">
                  {outcome.whyHappened}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* AI Tutor Card */}
        <AiTutor decision={decision} level={profile.level} role={profile.role} uyum={u.uyum && selectedOption === null} onUserMessage={u.tutorMesaj} />
      </div>

      {/* Continue CTA Button - Active ONLY when decision has been made */}
      <footer className="pt-4 pb-4">
        <button
          data-testid="continue-button"
          disabled={!selectedOption}
          onClick={onContinue}
          className={`w-full h-14 rounded-xl flex items-center justify-center gap-2 font-editorial font-bold text-base sm:text-lg transition-all duration-150 ${
            selectedOption
              ? 'bg-gradient-to-r from-[#f77f00] to-[#bc870c] text-[#050d25] lantern-glow active:scale-95 hover:brightness-110 cursor-pointer shadow-lg'
              : 'bg-[#171e37] text-[#a68c7b] cursor-not-allowed opacity-50 border border-[#574335]/30'
          }`}
          type="button"
        >
          <span>{continueLabel}</span>
          <span className="material-symbols-outlined text-xl">arrow_forward</span>
        </button>
      </footer>
    </div>
  );
};
