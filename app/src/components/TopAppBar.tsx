import React from 'react';

interface TopAppBarProps {
  onReset?: () => void;
  onOpenCompendium?: () => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({ onReset, onOpenCompendium }) => {
  return (
    <header className="w-full bg-[#0a122a] border-b border-[#574335]/30 sticky top-0 z-40 shadow-sm backdrop-blur-md">
      <div className="flex justify-between items-center w-full px-5 max-w-2xl mx-auto h-14">
        <button
          onClick={onReset}
          className="flex items-center gap-2 hover:text-[#f9bc47] hover:bg-[#212942] transition-colors duration-150 p-1.5 rounded-lg active:scale-95 text-left"
          type="button"
          title="Ana Sayfaya Dön"
        >
          <span className="material-symbols-outlined text-[#ffb784] text-[22px]">menu_book</span>
          <span className="font-editorial text-lg font-bold text-[#ffb784] tracking-wide">SE Primer</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenCompendium}
            aria-label="Bilgi ve İpuçları"
            className="flex items-center justify-center p-2 rounded-lg text-[#ffb784] hover:text-[#f9bc47] hover:bg-[#212942] transition-colors duration-150 active:scale-95"
            type="button"
            title="Ders Özeti ve Notlar"
          >
            <span className="material-symbols-outlined text-[20px]">lightbulb</span>
          </button>
        </div>
      </div>
    </header>
  );
};
