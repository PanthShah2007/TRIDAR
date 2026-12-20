import React from 'react';

interface HeaderProps {
  currentDoor: number;
  onSelectDoor: (num: number) => void;
}

const NAV_DOORS = [
  { num: 1, label: 'Start' },
  { num: 2, label: 'Fly & 3D' },
  { num: 3, label: 'Parts & Wire' },
  { num: 4, label: 'Fusion Lab' },
  { num: 5, label: 'Budget' },
  { num: 6, label: '3D Rig' },
  { num: 7, label: 'CAD' },
];

export const Header: React.FC<HeaderProps> = ({ currentDoor, onSelectDoor }) => {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#f4f6fa]/85 dark:bg-[#05070a]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectDoor(1)}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          TRIDAR
        </button>

        <nav
          aria-label="Primary pages"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_DOORS.map((item) => {
            const active = currentDoor === item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => onSelectDoor(item.num)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'border-[#ff5c1b] text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => onSelectDoor(8)}
          className="rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-4 py-2 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Team &amp; Demo
        </button>
      </div>
    </header>
  );
};
