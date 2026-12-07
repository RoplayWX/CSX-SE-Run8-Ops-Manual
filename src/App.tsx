import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { DispatchAndGlossary } from './components/DispatchAndGlossary';
import { Ec1Form } from './components/Ec1Form';
import { RadioProcedures } from './components/RadioProcedures';
import { SignalGlossary } from './components/SignalGlossary';
import { SpeedLimitsModal } from './components/SpeedLimitsModal';
import { TrainSymbols } from './components/TrainSymbols';
import { resolveThemePreference, ThemeMode } from './utils/opsLogic';

type SectionId = 'signals' | 'symbols' | 'radio' | 'dispatch' | 'ec1';

const THEME_STORAGE_KEY = 'csx_se_theme_v1';

function getInitialSection(): SectionId {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'signals' || hash === 'symbols' || hash === 'radio' || hash === 'dispatch' || hash === 'ec1') {
    return hash;
  }
  return 'signals';
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    return resolveThemePreference(saved, systemDark);
  } catch {
    return 'light';
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>(getInitialSection);
  const [preselectedSignal, setPreselectedSignal] = useState<string | undefined>(undefined);
  const [preselectedTrainSymbol, setPreselectedTrainSymbol] = useState<string | undefined>(undefined);
  const [speedModalOpen, setSpeedModalOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const themeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (themeTimerRef.current) window.clearTimeout(themeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveSection(getInitialSection());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectSection = (section: SectionId) => {
    setActiveSection(section);
    window.history.replaceState(null, '', `#${section}`);
  };

  const toggleTheme = () => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    if (themeTimerRef.current) window.clearTimeout(themeTimerRef.current);
    themeTimerRef.current = window.setTimeout(() => {
      root.classList.remove('theme-switching');
    }, 260);
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleUseSignalInRadio = (signalName: string) => {
    setPreselectedSignal(signalName);
    selectSection('radio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseSymbolInRadio = (trainSymbol: string) => {
    setPreselectedTrainSymbol(trainSymbol);
    selectSection('radio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: Array<{ id: SectionId; label: string; mobileLabel: string }> = [
    { id: 'signals', label: 'Signal Glossary', mobileLabel: 'Signals' },
    { id: 'symbols', label: 'Train Symbols', mobileLabel: 'Symbols' },
    { id: 'radio', label: 'Radio Call-Ins', mobileLabel: 'Radio' },
    { id: 'dispatch', label: 'Track & Dispatch', mobileLabel: 'Dispatch' },
    { id: 'ec1', label: 'Form EC-1', mobileLabel: 'EC-1' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
            {/* Zone 1: Single-line Wordmark */}
            <button
              type="button"
              onClick={() => selectSection('signals')}
              className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 hover:text-blue-900 dark:hover:text-sky-400 transition-colors active:scale-[0.98]"
            >
              CSX SE Ops Manual
            </button>

            {/* Zone 2: 4 Single-Line Text Nav Links */}
            <nav aria-label="Primary sections" className="hidden md:flex items-center gap-6">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectSection(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-blue-900 dark:text-sky-400'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="desktop-nav-underline"
                        className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-900 dark:bg-sky-400 rounded-full"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Theme Toggle + Primary Action */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-pressed={theme === 'dark'}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-transform active:scale-95 shrink-0"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={theme}
                    initial={{ opacity: 0, rotate: -45, scale: 0.75 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 45, scale: 0.75 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="block"
                  >
                    {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </motion.span>
                </AnimatePresence>
              </button>
              <button
                type="button"
                onClick={() => setSpeedModalOpen(true)}
                className="px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-medium text-white bg-blue-900 dark:bg-blue-700 rounded-lg hover:bg-blue-800 dark:hover:bg-blue-600 transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                Speed Limits
              </button>
            </div>
          </div>

          {/* Mobile Navigation Strip (5-column grid, zero clipping on 390px) */}
          <nav
            aria-label="Mobile sections"
            className="md:hidden border-t border-slate-100 dark:border-slate-800 px-2.5 py-1.5 grid grid-cols-5 gap-1 bg-white dark:bg-slate-900"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1.5 px-1 text-[11px] font-medium rounded-md text-center whitespace-nowrap truncate active:scale-95 ${
                    isActive
                      ? 'bg-blue-900 dark:bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {item.mobileLabel}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
            >
              {activeSection === 'signals' && (
                <SignalGlossary onUseSignalInRadio={handleUseSignalInRadio} />
              )}
              {activeSection === 'symbols' && (
                <TrainSymbols onUseSymbolInRadio={handleUseSymbolInRadio} />
              )}
              {activeSection === 'radio' && (
                <RadioProcedures
                  key={`${preselectedSignal ?? ''}-${preselectedTrainSymbol ?? ''}`}
                  initialSignalName={preselectedSignal}
                  initialTrainSymbol={preselectedTrainSymbol}
                />
              )}
              {activeSection === 'dispatch' && <DispatchAndGlossary />}
              {activeSection === 'ec1' && <Ec1Form />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Run8 CSX Southeast Subdivision Operations Reference · Not an official railroad reference</span>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="/assets/aistudio/CSX_Signal_Rules_2_5049bafb.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 dark:hover:text-slate-200 underline"
              >
                Signal Rules PDF
              </a>
              <a
                href="https://railroadfan.com/wiki/index.php/CSX_Train_Symbols"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 dark:hover:text-slate-200 underline"
              >
                Train Symbols Wiki
              </a>
              <a
                href="/assets/aistudio/Run8_EC1_Form_ff113efe.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 dark:hover:text-slate-200 underline"
              >
                Form EC-1 PDF
              </a>
            </div>
          </div>
        </footer>

        <SpeedLimitsModal open={speedModalOpen} onClose={() => setSpeedModalOpen(false)} />
      </div>
    </MotionConfig>
  );
}
