/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  AppState,
  UserProfile,
  DECISIONS,
} from './data/gameData';
import { TopAppBar } from './components/TopAppBar';
import { BottomNavBar } from './components/BottomNavBar';
import { ScreenGiris } from './components/ScreenGiris';
import { ScreenKriz } from './components/ScreenKriz';
import { ScreenDecision } from './components/ScreenDecision';
import { ScreenEnding } from './components/ScreenEnding';
import { TerminalModal } from './components/TerminalModal';
import { CompendiumModal } from './components/CompendiumModal';
import { PariteSayfasi } from './components/PariteSayfasi';
import { yeniOturum } from './model/uyum';

export default function App() {
  // v2: diferansiyel test sayfası (?parite) — Python oracle ile aynı girdiler
  if (new URLSearchParams(window.location.search).has('parite')) return <PariteSayfasi />;
  return <Oyun />;
}

function Oyun() {
  const [currentState, setCurrentState] = useState<AppState>('GIRIS');
  const [profile, setProfile] = useState<UserProfile>({
    level: null,
    role: null,
    goal: null,
  });

  // Choices stored for each decision
  const [k1Choice, setK1Choice] = useState<'A' | 'B' | null>(null);
  const [k2Choice, setK2Choice] = useState<'A' | 'B' | null>(null);
  const [k3Choice, setK3Choice] = useState<'A' | 'B' | null>(null);

  // Bottom navigation modal states
  const [activeTab, setActiveTab] = useState<'scenarios' | 'terminal' | 'compendium'>('scenarios');
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [compendiumOpen, setCompendiumOpen] = useState(false);

  // Handle Tab navigation
  const handleTabChange = (tab: 'scenarios' | 'terminal' | 'compendium') => {
    setActiveTab(tab);
    if (tab === 'terminal') {
      setTerminalOpen(true);
    } else if (tab === 'compendium') {
      setCompendiumOpen(true);
    }
  };

  // Replay / Reset game flow
  const handleReplay = () => {
    setK1Choice(null);
    setK2Choice(null);
    setK3Choice(null);
    setCurrentState('GIRIS');
    setActiveTab('scenarios');
  };

  return (
    <div className="bg-[#0a122a] text-[#dbe1ff] min-h-screen flex flex-col items-center selection:bg-[#f77f00] selection:text-[#050d25] relative">
      {/* Ambient Atmospheric Top Backlight */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-80 bg-gradient-to-b from-[#f77f00]/10 via-[#050d25]/0 to-transparent pointer-events-none -z-10 blur-2xl"></div>

      {/* Persistent Top App Bar */}
      <TopAppBar
        onReset={handleReplay}
        onOpenCompendium={() => setCompendiumOpen(true)}
      />

      {/* Main Responsive Canvas */}
      <main className="w-full max-w-2xl px-4 sm:px-5 pt-3 pb-24 flex-1 flex flex-col">
        {/* STATE: GIRIS */}
        {currentState === 'GIRIS' && (
          <ScreenGiris
            profile={profile}
            onChangeProfile={setProfile}
            onStart={() => { yeniOturum(); setCurrentState('KRIZ'); }}
          />
        )}

        {/* STATE: KRIZ */}
        {currentState === 'KRIZ' && (
          <ScreenKriz
            role={profile.role}
            onBegin={() => setCurrentState('K1_MIMARI')}
          />
        )}

        {/* STATE: K1_MIMARI & K1_SONUC */}
        {(currentState === 'K1_MIMARI' || currentState === 'K1_SONUC') && (
          <ScreenDecision
            decision={DECISIONS.K1}
            profile={profile}
            selectedOption={k1Choice}
            onSelectOption={(choice) => {
              setK1Choice(choice);
              setCurrentState('K1_SONUC');
            }}
            onContinue={() => setCurrentState('K2_TEST')}
            continueLabel="Devam et (Karar 2: Test) →"
          />
        )}

        {/* STATE: K2_TEST & K2_SONUC */}
        {(currentState === 'K2_TEST' || currentState === 'K2_SONUC') && (
          <ScreenDecision
            decision={DECISIONS.K2}
            profile={profile}
            oncekiZayif={k1Choice === 'B' ? 1 : 0}
            selectedOption={k2Choice}
            onSelectOption={(choice) => {
              setK2Choice(choice);
              setCurrentState('K2_SONUC');
            }}
            onContinue={() => setCurrentState('K3_KVKK')}
            continueLabel="Devam et (Karar 3: KVKK) →"
          />
        )}

        {/* STATE: K3_KVKK */}
        {currentState === 'K3_KVKK' && (
          <ScreenDecision
            decision={DECISIONS.K3}
            profile={profile}
            oncekiZayif={(k1Choice === 'B' ? 1 : 0) + (k2Choice === 'B' ? 1 : 0)}
            selectedOption={k3Choice}
            onSelectOption={(choice) => {
              setK3Choice(choice);
            }}
            onContinue={() => {
              if (k3Choice === 'A') {
                setCurrentState('SON_A');
              } else {
                setCurrentState('SON_B');
              }
            }}
            continueLabel="Sonucu İncele →"
          />
        )}

        {/* STATE: SON_A or SON_B */}
        {(currentState === 'SON_A' || currentState === 'SON_B') && (
          <ScreenEnding
            k1Choice={k1Choice || 'A'}
            k2Choice={k2Choice || 'A'}
            k3Choice={currentState === 'SON_A' ? 'A' : 'B'}
            goal={profile.goal}
            onReplay={handleReplay}
          />
        )}
      </main>

      {/* Persistent Bottom Navigation Bar */}
      <BottomNavBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      {/* Terminal Simulator Modal */}
      <TerminalModal
        isOpen={terminalOpen}
        onClose={() => {
          setTerminalOpen(false);
          setActiveTab('scenarios');
        }}
      />

      {/* Compendium Guide Modal */}
      <CompendiumModal
        isOpen={compendiumOpen}
        onClose={() => {
          setCompendiumOpen(false);
          setActiveTab('scenarios');
        }}
      />
    </div>
  );
}
