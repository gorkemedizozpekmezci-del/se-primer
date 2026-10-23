import React from 'react';

interface CompendiumModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CompendiumModal: React.FC<CompendiumModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-xl bg-[#171e37] ghost-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#131a33] border-b border-[#574335]/30">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#f9bc47]">history_edu</span>
            <h3 className="font-editorial text-base font-bold text-[#ffb784]">
              Compendium · Yazılım Kriz El Kitabı
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-[#dec1af] hover:text-white p-1 rounded transition-colors text-sm font-mono"
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto text-xs sm:text-sm text-[#dec1af] space-y-4">
          <article className="p-3.5 rounded-lg bg-[#212942] border border-[#574335]/40">
            <h4 className="font-editorial text-sm font-bold text-[#f9bc47] mb-1">
              1. Rollback vs Hotfix Prensibi
            </h4>
            <p className="leading-relaxed">
              Kriz anında canlıda kod düzenlemek (hotfix) yerine bilinen son kararlı sürüme dönmek (rollback), MTTR (Mean Time to Recovery) süresini en aza indirir. Veritabanı şema değişiklikleri geriye dönük uyumlu (expand and contract) olmalıdır.
            </p>
          </article>

          <article className="p-3.5 rounded-lg bg-[#212942] border border-[#574335]/40">
            <h4 className="font-editorial text-sm font-bold text-[#58d6f1] mb-1">
              2. Smoke Test & Health Gates
            </h4>
            <p className="leading-relaxed">
              Trafiği doğrudan açmak gizli önbellek ve yetkilendirme hatalarını canlıda tetikler. 2 dakikalık bir sentetik test paketi, sistemin hasta randevularını kaydettiğini teyit eder.
            </p>
          </article>

          <article className="p-3.5 rounded-lg bg-[#212942] border border-[#574335]/40">
            <h4 className="font-editorial text-sm font-bold text-[#ffb4ab] mb-1">
              3. KVKK / GDPR Madde 12 Sorumluluğu
            </h4>
            <p className="leading-relaxed">
              Hata teşhisi yapılırken loglarda T.C. Kimlik Numarası, ad-soyad gibi PII (Kişisel Veri) unsurları asla filtrelenmeden geniş ekiplerle veya harici araçlarla paylaşılamaz. Veri güvenliği her türlü aciliyetin üstündedir.
            </p>
          </article>
        </div>

        <div className="p-4 bg-[#131a33] border-t border-[#574335]/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#f77f00] text-[#050d25] font-mono text-xs font-bold rounded-lg hover:bg-[#f9bc47] transition-colors"
            type="button"
          >
            Anladım, Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
