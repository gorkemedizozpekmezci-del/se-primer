import React from 'react';
import { UserLevel, UserRole, UserGoal, UserProfile, LEVELS, ROLES, GOALS } from '../data/gameData';

interface ScreenGirisProps {
  profile: UserProfile;
  onChangeProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onStart: () => void;
}

export const ScreenGiris: React.FC<ScreenGirisProps> = ({ profile, onChangeProfile, onStart }) => {
  const isComplete = profile.level !== null && profile.role !== null && profile.goal !== null;

  const handleSelectLevel = (lvl: UserLevel) => {
    onChangeProfile((prev) => ({ ...prev, level: lvl }));
  };

  const handleSelectRole = (r: UserRole) => {
    onChangeProfile((prev) => ({ ...prev, role: r }));
  };

  const handleSelectGoal = (g: UserGoal) => {
    onChangeProfile((prev) => ({ ...prev, goal: g }));
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between">
      <div>
        {/* Lantern & Chapter Crest Hero Section */}
        <section className="mt-2 mb-6 text-center flex flex-col items-center">
          <div className="relative mb-3">
            <div className="w-14 h-14 rounded-full bg-[#212942] ghost-border flex items-center justify-center amber-halo">
              <span className="material-symbols-outlined text-[#f9bc47] text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                local_fire_department
              </span>
            </div>
            <span className="absolute -bottom-1 -right-1 bg-[#050d25] p-1 rounded-full border border-[#f9bc47]/30">
              <span className="material-symbols-outlined text-[#ffb784] text-sm">history_edu</span>
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f77f00]/15 border border-[#f77f00]/30 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f77f00] animate-pulse"></span>
            <span className="font-mono text-[11px] text-[#ffb784] tracking-wider uppercase">Giriş Parşömeni</span>
          </div>

          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#dbe1ff] mb-2 max-w-lg leading-tight">
            SE Primer: Yazılım Mühendisliği, Oynanan Bir Kitap
          </h1>
          <p className="text-sm sm:text-base text-[#dec1af] italic max-w-md">
            “Her seçim bir durum geçişi. Her son bir kabul kriteri.”
          </p>
        </section>

        {/* Personalization Question Cards */}
        <section aria-label="Kişiselleştirme Formu" className="flex flex-col gap-4 mb-8">
          {/* Soru 1: Seviye */}
          <article className="bg-[#171e37] ghost-border rounded-xl p-4 transition-all hover:border-[#f9bc47]/40 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-[#f9bc47] bg-[#f9bc47]/10 px-2 py-0.5 rounded font-bold">01</span>
                <h2 className="font-editorial text-lg font-bold text-[#dbe1ff]">Seviye</h2>
              </div>
              <span className="font-mono text-[11px] text-[#a68c7b] uppercase tracking-wider">DENEYİM DERECESİ</span>
            </div>
            <div aria-label="Seviye seçimi" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup">
              {LEVELS.map((lvl) => {
                const isSelected = profile.level === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    data-testid={`profile-level-${lvl.id}`}
                    aria-checked={isSelected}
                    onClick={() => handleSelectLevel(lvl.id as UserLevel)}
                    className={`group relative flex items-center justify-center py-2.5 px-3 rounded-lg text-xs sm:text-sm transition-all duration-150 active:scale-98 text-center ${
                      isSelected
                        ? 'bg-[#212942] ghost-border-active text-[#f9bc47] font-semibold lantern-glow'
                        : 'bg-[#131a33] ghost-border text-[#dec1af] hover:text-[#dbe1ff] hover:bg-[#212942]'
                    }`}
                    type="button"
                  >
                    {isSelected && (
                      <span className="material-symbols-outlined text-sm mr-1 text-[#f9bc47]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        check_circle
                      </span>
                    )}
                    {lvl.label}
                  </button>
                );
              })}
            </div>
          </article>

          {/* Soru 2: Rol */}
          <article className="bg-[#171e37] ghost-border rounded-xl p-4 transition-all hover:border-[#f9bc47]/40 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-[#f9bc47] bg-[#f9bc47]/10 px-2 py-0.5 rounded font-bold">02</span>
                <h2 className="font-editorial text-lg font-bold text-[#dbe1ff]">Rol</h2>
              </div>
              <span className="font-mono text-[11px] text-[#a68c7b] uppercase tracking-wider">UZMANLIK ALANI</span>
            </div>
            <div aria-label="Rol seçimi" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup">
              {ROLES.map((r) => {
                const isSelected = profile.role === r.id;
                return (
                  <button
                    key={r.id}
                    data-testid={`profile-role-${r.id}`}
                    aria-checked={isSelected}
                    onClick={() => handleSelectRole(r.id as UserRole)}
                    className={`group relative flex items-center justify-center py-2.5 px-3 rounded-lg text-xs sm:text-sm transition-all duration-150 active:scale-98 text-center ${
                      isSelected
                        ? 'bg-[#212942] ghost-border-active text-[#f9bc47] font-semibold lantern-glow'
                        : 'bg-[#131a33] ghost-border text-[#dec1af] hover:text-[#dbe1ff] hover:bg-[#212942]'
                    }`}
                    type="button"
                  >
                    {isSelected && (
                      <span className="material-symbols-outlined text-sm mr-1 text-[#f9bc47]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        check_circle
                      </span>
                    )}
                    {r.label}
                  </button>
                );
              })}
            </div>
          </article>

          {/* Soru 3: Hedef */}
          <article className="bg-[#171e37] ghost-border rounded-xl p-4 transition-all hover:border-[#f9bc47]/40 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-[#f9bc47] bg-[#f9bc47]/10 px-2 py-0.5 rounded font-bold">03</span>
                <h2 className="font-editorial text-lg font-bold text-[#dbe1ff]">Hedef</h2>
              </div>
              <span className="font-mono text-[11px] text-[#a68c7b] uppercase tracking-wider">ÖNCELİKLİ KAZANIM</span>
            </div>
            <div aria-label="Hedef seçimi" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup">
              {GOALS.map((g) => {
                const isSelected = profile.goal === g.id;
                return (
                  <button
                    key={g.id}
                    data-testid={`profile-goal-${g.id}`}
                    aria-checked={isSelected}
                    onClick={() => handleSelectGoal(g.id as UserGoal)}
                    className={`group relative flex items-center justify-center py-2.5 px-3 rounded-lg text-xs sm:text-sm transition-all duration-150 active:scale-98 text-center ${
                      isSelected
                        ? 'bg-[#212942] ghost-border-active text-[#f9bc47] font-semibold lantern-glow'
                        : 'bg-[#131a33] ghost-border text-[#dec1af] hover:text-[#dbe1ff] hover:bg-[#212942]'
                    }`}
                    type="button"
                  >
                    {isSelected && (
                      <span className="material-symbols-outlined text-sm mr-1 text-[#f9bc47]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        check_circle
                      </span>
                    )}
                    {g.label}
                  </button>
                );
              })}
            </div>
          </article>
        </section>
      </div>

      {/* Bottom CTA Action */}
      <footer className="pt-2 pb-6">
        <button
          data-testid="start-button"
          disabled={!isComplete}
          onClick={onStart}
          className={`w-full h-14 rounded-xl flex items-center justify-center gap-2 font-editorial font-bold text-lg transition-all duration-150 ${
            isComplete
              ? 'bg-gradient-to-r from-[#f77f00] to-[#bc870c] text-[#050d25] lantern-glow active:scale-95 hover:brightness-110 cursor-pointer shadow-lg'
              : 'bg-[#171e37] text-[#a68c7b] cursor-not-allowed opacity-50 border border-[#574335]/30'
          }`}
          type="button"
        >
          <span>Başla</span>
          <span className="material-symbols-outlined text-xl">arrow_forward</span>
        </button>
        <div className="mt-3 text-center">
          <p className="font-mono text-[11px] text-[#a68c7b]">
            TERMINAL // OTURUM BAŞLATMAYA HAZIR • V2.4.0-ACADEMIA
          </p>
        </div>
      </footer>
    </div>
  );
};
