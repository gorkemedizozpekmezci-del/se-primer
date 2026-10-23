import React from 'react';

interface BottomNavBarProps {
  activeTab: 'scenarios' | 'terminal' | 'compendium';
  onTabChange: (tab: 'scenarios' | 'terminal' | 'compendium') => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 border-t border-[#574335]/30 bg-[#131a33]/95 backdrop-blur-md shadow-lg">
      <div className="flex justify-around items-center px-4 py-2 max-w-2xl mx-auto">
        <button
          onClick={() => onTabChange('scenarios')}
          className={`flex flex-col items-center justify-center px-3 py-1 text-xs rounded-xl transition-all duration-150 active:scale-95 ${
            activeTab === 'scenarios'
              ? 'text-[#ffb784] bg-[#ffb784]/15 font-semibold'
              : 'text-[#dec1af]/70 hover:text-[#ffb784] hover:bg-[#171e37]'
          }`}
          type="button"
        >
          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            auto_stories
          </span>
          <span className="mt-0.5">Scenarios</span>
        </button>

        <button
          onClick={() => onTabChange('terminal')}
          className={`flex flex-col items-center justify-center px-3 py-1 text-xs rounded-xl transition-all duration-150 active:scale-95 ${
            activeTab === 'terminal'
              ? 'text-[#58d6f1] bg-[#58d6f1]/15 font-semibold'
              : 'text-[#dec1af]/70 hover:text-[#58d6f1] hover:bg-[#171e37]'
          }`}
          type="button"
        >
          <span className="material-symbols-outlined text-[20px]">terminal</span>
          <span className="mt-0.5">Terminal</span>
        </button>

        <button
          onClick={() => onTabChange('compendium')}
          className={`flex flex-col items-center justify-center px-3 py-1 text-xs rounded-xl transition-all duration-150 active:scale-95 ${
            activeTab === 'compendium'
              ? 'text-[#f9bc47] bg-[#f9bc47]/15 font-semibold'
              : 'text-[#dec1af]/70 hover:text-[#f9bc47] hover:bg-[#171e37]'
          }`}
          type="button"
        >
          <span className="material-symbols-outlined text-[20px]">history_edu</span>
          <span className="mt-0.5">Compendium</span>
        </button>
      </div>
    </nav>
  );
};
