import React from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

interface HeaderProps {
  currentDoor: number;
  dark: boolean;
  onToggleTheme: () => void;
  onSelectDoor: (num: number) => void;
}

const NAV_ITEMS = [
  { num: 1, label: 'Home' },
  { num: 2, label: 'Mission' },
  { num: 3, label: 'Technology' },
  { num: 4, label: 'Engineering' },
  { num: 5, label: 'Software' },
  { num: 6, label: 'Development' },
  { num: 7, label: 'Resources' },
];

export const Header: React.FC<HeaderProps> = ({
  currentDoor,
  dark,
  onToggleTheme,
  onSelectDoor,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const go = (num: number) => {
    setMenuOpen(false);
    onSelectDoor(num);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-[#05080f]/82 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-6 lg:px-8">
        {/* Zone 1: Clean single-element wordmark */}
        <button
          type="button"
          onClick={() => go(1)}
          className="font-display text-lg font-extrabold tracking-[0.06em] text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          TRIDAR
        </button>

        {/* Zone 2: Exact single-line primary navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-[13px] font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentDoor === item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => go(item.num)}
                aria-current={active ? 'page' : undefined}
                className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'border-sky-600 dark:border-sky-400 text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Upper theme toggle + Team CTA + mobile drawer trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={dark ? 'Light theme' : 'Dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 dark:border-white/[0.14] bg-slate-100/80 dark:bg-white/[0.05] text-slate-700 dark:text-sky-300 hover:bg-slate-200 dark:hover:bg-white/[0.12] transition-colors cursor-pointer"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => go(8)}
            className={`rounded-lg px-4 py-2 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentDoor === 8
                ? 'bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950'
                : 'bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-950'
            }`}
          >
            Team
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-white/15 p-2 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive tablet/mobile drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-slate-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#080d18]/95 backdrop-blur-xl px-5 py-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentDoor === item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => go(item.num)}
                className={`rounded-md px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="font-mono-data text-[11px] opacity-65 mr-1.5">
                  {String(item.num).padStart(2, '0')}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
