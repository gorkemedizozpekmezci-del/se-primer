import React from 'react';
import { UserRole, ROLES } from '../data/gameData';

interface ScreenKrizProps {
  role: UserRole | null;
  onBegin: () => void;
}

export const ScreenKriz: React.FC<ScreenKrizProps> = ({ role, onBegin }) => {
  const currentRole = ROLES.find((r) => r.id === role) || ROLES[0];

  return (
    <div className="w-full flex-1 flex flex-col justify-between py-2">
      <div className="flex flex-col gap-5">
        {/* Incident Alert Top Ribbon */}
        <div className="flex items-center justify-between bg-[#131a33] rounded-xl px-4 py-3 ghost-border">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f77f00] animate-ping"></span>
            <div className="flex flex-col">
              <span className="font-mono text-[11px] text-[#ffb784] tracking-wider uppercase">KRİZ DÖNGÜSÜ</span>
              <span className="font-editorial text-sm sm:text-base font-bold text-[#dbe1ff]">Acil Durum Bildirimi</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-[#93000a]/25 border border-[#ffb4ab]/30 px-3 py-1.5 rounded-lg text-[#ffb4ab]">
            <span className="material-symbols-outlined text-[18px]">emergency</span>
            <span className="font-mono text-[11px] font-bold tracking-tight">KOD KIRMIZI</span>
          </div>
        </div>

        {/* Story Card */}
        <article className="bg-[#171e37] rounded-xl p-5 sm:p-6 ghost-border relative overflow-hidden shadow-lg">
          {/* Amber ambient background glow */}
          <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#f77f00]/15 rounded-full blur-2xl pointer-events-none"></div>

          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#f77f00]/15 border border-[#f77f00]/30">
              <span className="material-symbols-outlined text-[15px] text-[#ffb784]">warning</span>
              <span className="font-mono text-[11px] text-[#ffb784] font-semibold">INCIDENT #4092</span>
            </div>
            <span className="font-mono text-[11px] text-[#dec1af]/80">08:00 TSİ · Canlı Ortam</span>
          </div>

          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#dbe1ff] mb-3 leading-snug">
            Randevu sistemi çöktü. Nöbetçi sensin.
          </h1>

          {/* Crisis text containing base and role-specific sentence */}
          <div
            data-testid="crisis-text"
            className="p-4 rounded-lg bg-[#050d25]/70 border border-[#574335]/40 text-[#dbe1ff] space-y-3"
          >
            <p className="font-editorial text-lg sm:text-xl text-[#f9bc47] italic leading-relaxed">
              "08:00, randevu sistemi çöktü. Nöbetçi sensin. Dün gece yeni sürüm çıktı, 300 hasta bekliyor."
            </p>
            <div className="pt-2 border-t border-[#574335]/30 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[#58d6f1] text-lg shrink-0 mt-0.5">
                psychology_alt
              </span>
              <p className="font-mono text-xs sm:text-sm text-[#58d6f1] leading-relaxed">
                <span className="font-bold text-[#f9bc47] uppercase tracking-wider block text-[10px] mb-0.5">
                  [{currentRole.label.toUpperCase()} RAPORU]
                </span>
                {currentRole.crisisSuffix}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#574335]/30 flex items-center justify-between text-xs text-[#dec1af]">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#f9bc47]">local_hospital</span>
              Merkezi Sağlık Gateway
            </span>
            <span className="font-mono text-[11px] text-[#ffb4ab] bg-[#93000a]/20 px-2.5 py-1 rounded border border-[#ffb4ab]/30 font-semibold">
              SLA İhlali Riski: Yüksek
            </span>
          </div>
        </article>

        {/* Ambient Prompt */}
        <div className="p-3.5 rounded-lg bg-[#131a33] ghost-border flex items-center gap-3 text-xs text-[#dec1af]">
          <span className="material-symbols-outlined text-[#f9bc47] text-lg shrink-0">info</span>
          <span>
            Kriz masasında ilk mimari kararını vermek üzeresin. Sakin kal ve telemetri verilerini dikkatle tart.
          </span>
        </div>
      </div>

      {/* Begin CTA */}
      <footer className="pt-4 pb-6">
        <button
          data-testid="begin-button"
          onClick={onBegin}
          className="w-full h-14 bg-gradient-to-r from-[#f77f00] to-[#bc870c] rounded-xl flex items-center justify-center gap-2 text-[#050d25] font-editorial font-bold text-lg lantern-glow active:scale-95 transition-all duration-150 hover:brightness-110 cursor-pointer shadow-lg"
          type="button"
        >
          <span>Başla</span>
          <span className="material-symbols-outlined text-xl">arrow_forward</span>
        </button>
      </footer>
    </div>
  );
};
