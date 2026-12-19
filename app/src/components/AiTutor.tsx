import React, { useState, useEffect } from 'react';
import { UserLevel, UserRole, DecisionConfig, ROLES, LEVELS } from '../data/gameData';

interface AiTutorProps {
  decision: DecisionConfig;
  level: UserLevel | null;
  role: UserRole | null;
  /** v2: model zorlanma sezdi → tutor istenmeden yönlendirici soruyla açılır */
  uyum?: boolean;
  onUserMessage?: () => void;
}

export const AiTutor: React.FC<AiTutorProps> = ({ decision, level, role, uyum = false, onUserMessage }) => {
  const [inputVal, setInputVal] = useState('');
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hintOpen, setHintOpen] = useState(level === 0);

  // Automatically open hint for Level 0 ("Yeni başladım") on decision change
  useEffect(() => {
    if (level === 0) {
      setHintOpen(true);
    } else {
      setHintOpen(false);
    }
    setReply(null);
    setInputVal('');
  }, [decision.id, level]);

  const handleSend = async () => {
    if (!inputVal.trim() || loading) return;
    const userThought = inputVal.trim();
    onUserMessage?.();
    setLoading(true);

    const currentRole = ROLES.find((r) => r.id === role)?.label || 'Yazılım Mühendisi';
    const currentLevel = LEVELS.find((l) => l.id === level)?.label || 'Orta';

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          thought: userThought,
          decisionTitle: decision.title,
          situation: `${decision.scenarioHeadline} ${decision.scenarioSubtext}`,
          role: currentRole,
          level: currentLevel,
        }),
      });

      if (!res.ok) {
        throw new Error('Server returned ' + res.status);
      }

      const data = await res.json();
      if (data.reply) {
        setReply(data.reply);
      } else {
        // Fallback to decision's fixed question
        setReply(decision.fallbackTutorPrompt);
      }
    } catch {
      // Offline or error fallback: provide the decision-specific fixed Socratic hint question
      setReply(decision.fallbackTutorPrompt);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <section className="bg-[#212942] rounded-xl p-4 sm:p-5 ghost-border lantern-glow flex flex-col gap-3.5 mt-2">
      {/* AI Tutor Avatar & Socratic Thought Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-[#f77f00]/20 border border-[#f77f00] flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[#ffb784] text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            psychology
          </span>
        </div>

        <div className="bg-[#131a33] p-3.5 rounded-2xl rounded-tl-sm border border-[#574335]/40 flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-[11px] text-[#ffb784] font-bold">AI Danışman · Prof. Turing</span>
            <span className="font-mono text-[11px] text-[#dec1af]/70">Sokratik Rehber</span>
          </div>

          <p className="text-xs sm:text-sm text-[#dbe1ff] leading-relaxed">
            "{decision.fallbackTutorPrompt}"
          </p>

          {/* v2 · Uyum: model zorlanma sezdiğinde istenmeden gelen yönlendirici soru */}
          {uyum && !reply && (
            <div
              data-cy="uyum-soru"
              className="mt-2.5 pt-2.5 border-t border-[#58d6f1]/30 text-xs sm:text-sm text-[#58d6f1] leading-relaxed"
            >
              <div className="flex items-center gap-1 text-[#58d6f1] text-[10px] uppercase font-bold mb-1 font-mono">
                <span className="material-symbols-outlined text-[12px]">waving_hand</span> Primer seni bekliyor
              </div>
              Acele yok. Seçmeden önce şunu düşün: {decision.fallbackTutorPrompt}
            </div>
          )}

          {/* AI Reply Bubble if answered */}
          {reply && (
            <div
              data-testid="tutor-reply"
              className="mt-2.5 pt-2.5 border-t border-[#574335]/30 text-xs sm:text-sm text-[#58d6f1] font-mono leading-relaxed bg-[#0a122a]/60 p-2 rounded"
            >
              <div className="flex items-center gap-1 text-[#f9bc47] text-[10px] uppercase font-bold mb-1">
                <span className="material-symbols-outlined text-[12px]">chat</span> Danışman Notu
              </div>
              {reply}
            </div>
          )}
        </div>
      </div>

      {/* User Input & Action Buttons */}
      <div className="flex flex-col gap-2 pt-1">
        <div className="relative flex items-center">
          <input
            data-testid="tutor-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            placeholder="Düşünceni yaz…"
            className="w-full bg-[#050d25] border border-[#574335]/50 focus:border-[#f9bc47] focus:ring-1 focus:ring-[#f9bc47] text-[#dbe1ff] placeholder-[#dec1af]/50 rounded-lg px-3.5 py-2.5 font-mono text-xs sm:text-sm pr-24 transition-colors"
          />
          <button
            data-testid="tutor-send"
            type="button"
            onClick={handleSend}
            disabled={loading || !inputVal.trim()}
            className={`absolute right-1.5 px-3 py-1.5 rounded-md font-mono text-xs font-semibold transition-all duration-150 active:scale-95 flex items-center gap-1 ${
              loading || !inputVal.trim()
                ? 'bg-[#171e37] text-[#a68c7b] opacity-60 cursor-not-allowed'
                : 'bg-[#f77f00] hover:bg-[#f9bc47] text-[#050d25] cursor-pointer'
            }`}
          >
            <span>{loading ? '...' : 'Gönder'}</span>
            <span className="material-symbols-outlined text-[15px]">send</span>
          </button>
        </div>

        {/* İpucu İste & Telemetry Link */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <button
            data-testid="tutor-hint"
            type="button"
            onClick={() => setHintOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-[#f9bc47] hover:text-[#ffb784] hover:bg-[#171e37] px-3 py-1.5 rounded-lg border border-[#f9bc47]/40 transition-colors font-mono text-xs active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">lightbulb</span>
            <span>{hintOpen ? 'İpucunu gizle' : 'İpucu iste'}</span>
          </button>

          <span className="font-mono text-[11px] text-[#dec1af]/70 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-[#58d6f1]">terminal</span>
            {decision.telemetryHint}
          </span>
        </div>

        {/* Revealed Hint Box */}
        {hintOpen && (
          <div className="bg-[#050d25] border-l-2 border-[#f9bc47] p-3 rounded-r-lg mt-1 text-xs text-[#dec1af] leading-relaxed animate-in fade-in duration-200">
            💡 <span className="text-[#f9bc47] font-semibold">İpucu:</span> {decision.detailedHint}
          </div>
        )}
      </div>
    </section>
  );
};
