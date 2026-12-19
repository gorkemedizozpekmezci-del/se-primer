import React, { useState } from 'react';
import { csvIndir, veriModu } from '../model/uyum';
import {
  UserGoal,
  getEndingDetails,
  DECISIONS,
} from '../data/gameData';

interface ScreenEndingProps {
  k1Choice: 'A' | 'B';
  k2Choice: 'A' | 'B';
  k3Choice: 'A' | 'B';
  goal: UserGoal | null;
  onReplay: () => void;
}

export const ScreenEnding: React.FC<ScreenEndingProps> = ({
  k1Choice,
  k2Choice,
  k3Choice,
  goal,
  onReplay,
}) => {
  const [copied, setCopied] = useState(false);
  const ending = getEndingDetails(k3Choice, k1Choice, k2Choice, goal);

  const k1Config = DECISIONS.K1;
  const k2Config = DECISIONS.K2;
  const k3Config = DECISIONS.K3;

  const handleShare = () => {
    const summaryText = `SE Primer Kriz Simülasyonu Sonucu:
${ending.endingTitle}
Restorasyon Saati: ${ending.time}
Karar 1 (Mimari): ${k1Choice === 'A' ? 'Rollback (Geri Dönüş)' : 'Hotfix (Canlıda Yama)'}
Karar 2 (Test): ${k2Choice === 'A' ? 'Kısa Test Koşuldu' : 'Hemen Yayına Alındı'}
Karar 3 (KVKK): ${k3Choice === 'A' ? 'Maskelendi' : 'Ham Paylaşıldı'}`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between py-2 gap-5 pb-20">
      <div className="flex flex-col gap-6">
        {/* Victory or Breach Badge & Header */}
        <section className="text-center mt-2 flex flex-col items-center">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#212942] luminescent-border mb-3 ${
              ending.isSuccess ? 'triumph-glow' : 'danger-glow'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                ending.isSuccess ? 'bg-[#f9bc47]/20 text-[#f9bc47]' : 'bg-[#93000a]/30 text-[#ffb4ab]'
              }`}
            >
              <span
                className="material-symbols-outlined text-sm"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {ending.isSuccess ? 'verified' : 'crisis_alert'}
              </span>
            </div>
            <span
              className={`font-mono text-[11px] tracking-widest uppercase font-bold ${
                ending.isSuccess ? 'text-[#f9bc47]' : 'text-[#ffb4ab]'
              }`}
            >
              {ending.isSuccess ? 'İyi Son • Senaryo Çözümü' : 'Kötü Son • Kritik İhlal'}
            </span>
          </div>

          {/* ending-title: Must reflect whether good or bad ending */}
          <h1
            data-testid="ending-title"
            className={`font-editorial text-2xl sm:text-3xl font-bold tracking-tight max-w-lg mb-2 leading-tight ${
              ending.isSuccess ? 'text-[#ffb784]' : 'text-[#ffb4ab]'
            }`}
          >
            {ending.endingTitle}
          </h1>

          <p className="text-xs sm:text-sm text-[#dec1af] max-w-md mx-auto leading-relaxed">
            {ending.isSuccess
              ? 'Kriz kontrol altına alındı, hasta randevu akışı kesintisiz devam ediyor.'
              : 'Sistem ayağa kalktı ancak hasta kimlik ve randevu verileri kontrolsüzce paylaşıldığı için KVKK ihlali gerçekleşti.'}
          </p>

          {/* Atmospheric Metrics bar */}
          <div className="mt-3.5 flex items-center gap-2.5 px-3 py-1.5 bg-[#131a33] rounded-lg border border-[#574335]/30 text-[11px] font-mono flex-wrap justify-center">
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  ending.isSuccess ? 'bg-[#58d6f1] animate-pulse' : 'bg-[#ffb4ab]'
                }`}
              ></span>
              <span className="text-[#58d6f1]">SLO: {ending.isSuccess ? '%99.98' : '%98.20'}</span>
            </div>
            <span className="text-[#574335]">•</span>
            <span className="text-[#f9bc47]">
              {ending.isSuccess ? '0 Sızıntı Kaydı' : '312 PII İhlali'}
            </span>
            <span className="text-[#574335]">•</span>
            <span className="text-[#dec1af]">
              Canlıya Dönüş: {ending.time}
            </span>
          </div>
        </section>

        {/* Decisions Summary: Vertical Timeline */}
        <section
          data-testid="ending-timeline"
          className="bg-[#171e37] rounded-xl p-4 sm:p-5 luminescent-border shadow-md"
        >
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#574335]/30">
            <span className="font-editorial text-sm sm:text-base font-bold text-[#dbe1ff] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#f9bc47]">alt_route</span>
              Kriz Zaman Çizelgesi & Karar İncelemesi
            </span>
            <span className="font-mono text-[10px] text-[#58d6f1] bg-[#58d6f1]/15 px-2 py-0.5 rounded font-bold">
              Restorasyon: {ending.time}
            </span>
          </div>

          {/* Timeline Nodes */}
          <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-[#574335]/40">
            {/* Timeline Node 1: Mimari */}
            <div className="relative group">
              <div
                className={`absolute -left-[1.85rem] top-0.5 w-6 h-6 rounded-full bg-[#212942] border flex items-center justify-center ${
                  k1Choice === 'A' ? 'border-[#58d6f1] text-[#58d6f1]' : 'border-[#f9bc47] text-[#f9bc47]'
                }`}
              >
                <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {k1Choice === 'A' ? 'check' : 'build'}
                </span>
              </div>
              <div className="bg-[#131a33] p-3 rounded-lg border border-[#574335]/30">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[11px] text-[#f9bc47] font-bold">
                    1. MİMARİ: {k1Config.options[k1Choice].title}
                  </span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                      k1Choice === 'A'
                        ? 'text-[#58d6f1] bg-[#58d6f1]/10'
                        : 'text-[#ffb784] bg-[#ffb784]/10'
                    }`}
                  >
                    {k1Choice === 'A' ? 'ROLLBACK' : 'HOTFIX'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#dbe1ff]">
                  {k1Choice === 'A'
                    ? 'Güvenli geri dönüş (Rollback) ve şema doğrulaması ile pod kilitlenmesi sonlandırıldı.'
                    : 'Canlıda yama ile müdahale edildi; restorasyon süresi 08:40+ bandına uzadı.'}
                </p>
                <p className="text-[11px] text-[#dec1af]/70 mt-1 flex items-center gap-1 font-mono">
                  <span className="material-symbols-outlined text-[13px] text-[#58d6f1]">terminal</span>
                  {k1Choice === 'A' ? 'pg_schema_validator: 0 anomaly' : 'thread deadlock resolved after delay'}
                </p>
              </div>
            </div>

            {/* Timeline Node 2: Test */}
            <div className="relative group">
              <div
                className={`absolute -left-[1.85rem] top-0.5 w-6 h-6 rounded-full bg-[#212942] border flex items-center justify-center ${
                  k2Choice === 'A' ? 'border-[#58d6f1] text-[#58d6f1]' : 'border-[#ffb784] text-[#ffb784]'
                }`}
              >
                <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {k2Choice === 'A' ? 'task_alt' : 'speed'}
                </span>
              </div>
              <div className="bg-[#131a33] p-3 rounded-lg border border-[#574335]/30">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[11px] text-[#f9bc47] font-bold">
                    2. TEST: {k2Config.options[k2Choice].title}
                  </span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                      k2Choice === 'A'
                        ? 'text-[#58d6f1] bg-[#58d6f1]/10'
                        : 'text-[#f9bc47] bg-[#f9bc47]/10'
                    }`}
                  >
                    {k2Choice === 'A' ? 'TESTED' : 'FAST-TRACK'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#dbe1ff]">
                  {k2Choice === 'A'
                    ? 'Health-check ve sentetik smoke testleri 42ms yanıt süresiyle onaylandı.'
                    : 'Testler atlanıp doğrudan trafik yönlendirildi; aralıklı önbellek uyumsuzluğu yaşandı.'}
                </p>
                <p className="text-[11px] text-[#dec1af]/70 mt-1 flex items-center gap-1 font-mono">
                  <span className="material-symbols-outlined text-[13px] text-[#58d6f1]">task_alt</span>
                  GET /api/v2/appointments: {k2Choice === 'A' ? '200 OK (latency: 42ms)' : '200 OK (cache misses)'}
                </p>
              </div>
            </div>

            {/* Timeline Node 3: KVKK */}
            <div className="relative group">
              <div
                className={`absolute -left-[1.85rem] top-0.5 w-6 h-6 rounded-full bg-[#212942] border flex items-center justify-center ${
                  k3Choice === 'A' ? 'border-[#58d6f1] text-[#58d6f1]' : 'border-[#ffb4ab] text-[#ffb4ab]'
                }`}
              >
                <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {k3Choice === 'A' ? 'shield' : 'gpp_bad'}
                </span>
              </div>
              <div className="bg-[#131a33] p-3 rounded-lg border border-[#574335]/30">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[11px] text-[#f9bc47] font-bold">
                    3. GÜVENLİK: {k3Config.options[k3Choice].title}
                  </span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                      k3Choice === 'A'
                        ? 'text-[#58d6f1] bg-[#58d6f1]/10 font-bold'
                        : 'text-[#ffb4ab] bg-[#93000a]/20 font-bold'
                    }`}
                  >
                    {k3Choice === 'A' ? 'VERIFIED' : 'BREACH'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#dbe1ff]">
                  {k3Choice === 'A'
                    ? 'Loglar regex ile filtrelendi, hasta verisi korunarak resmi denetim kaydı oluşturuldu.'
                    : 'Ham loglar ortak kanala aktarıldı, hasta kimlikleri ifşa oldu ve yasal yaptırım riski doğdu.'}
                </p>
                <p className="text-[11px] text-[#dec1af]/70 mt-1 flex items-center gap-1 font-mono">
                  <span className="material-symbols-outlined text-[13px] text-[#58d6f1]">shield</span>
                  {k3Choice === 'A'
                    ? 'Audit-trail: SHA-256 hash imzalı, PII maskeleme %100 etkin.'
                    : 'Incident report: KVKK Madde 12 ihlal bildirimi hazırlanıyor.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Post-Mortem Lesson Card (Hedef'e göre vurgulanan ders) */}
        <section className="bg-[#171e37] rounded-xl p-4 sm:p-5 luminescent-border lantern-glow relative overflow-hidden shadow-md">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-[#f77f00]/15 text-[#ffb784] shrink-0 border border-[#f77f00]/30">
              <span className="material-symbols-outlined text-[#ffb784] text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                lightbulb
              </span>
            </div>
            <div>
              <h2 className="font-editorial text-base sm:text-lg font-bold text-[#ffb784] mb-1">
                Bu oyundan çıkan ders
              </h2>
              <p className="text-xs sm:text-sm text-[#dbe1ff] leading-relaxed italic font-serif">
                {ending.lessonText}
              </p>
              <div className="mt-3 pt-2.5 border-t border-[#574335]/30 flex flex-wrap gap-2 text-[10px] font-mono text-[#dec1af]">
                {ending.lessonTags.map((tag, idx) => (
                  <span key={idx} className="bg-[#212942] px-2 py-0.5 rounded border border-[#574335]/40 text-[#f9bc47]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <section className="space-y-3 pt-2">
          {/* Primary Action: Replay Scenario */}
          <button
            data-testid="replay-button"
            onClick={onReplay}
            className="w-full h-14 bg-gradient-to-r from-[#f77f00] to-[#bc870c] hover:brightness-110 active:scale-[0.98] text-[#050d25] font-editorial font-bold text-base sm:text-lg rounded-xl flex items-center justify-center gap-2 shadow-lg lantern-glow transition-all duration-150 cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-[#050d25]">refresh</span>
            <span>Yeniden oyna</span>
          </button>

          {/* v2 · Veri toplama modu (?veri=1): toplanan kararları CSV olarak indir (sunucuya gönderilmez) */}
          {veriModu() && (
            <button
              data-cy="veri-indir"
              onClick={() => csvIndir()}
              className="w-full h-11 rounded-xl border border-[#58d6f1]/40 text-[#58d6f1] font-mono text-sm flex items-center justify-center gap-2 cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Veriyi indir (oturumlar-gercek.csv)
            </button>
          )}

          {/* Secondary Buttons: Share and Next Chapter info */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleShare}
              className="h-12 bg-[#171e37] hover:bg-[#212942] active:scale-[0.98] text-[#dbe1ff] font-mono text-xs rounded-lg luminescent-border flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-[#58d6f1] text-base">
                {copied ? 'check' : 'share'}
              </span>
              <span>{copied ? 'Kopyalandı!' : 'Özeti Paylaş'}</span>
            </button>

            <button
              onClick={onReplay}
              className="h-12 bg-[#171e37] hover:bg-[#212942] active:scale-[0.98] text-[#dbe1ff] font-mono text-xs rounded-lg luminescent-border border-l-[3px] border-l-[#f9bc47] flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer"
              type="button"
            >
              <span>Yeni Tur</span>
              <span className="material-symbols-outlined text-[#f9bc47] text-base">arrow_forward</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
