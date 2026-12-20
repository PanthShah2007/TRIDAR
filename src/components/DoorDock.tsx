import React from 'react';
import { Lock, Moon, Sun } from 'lucide-react';

export interface DoorMeta {
  num: number;
  short: string;
  title: string;
}

export const DOORS: DoorMeta[] = [
  { num: 1, short: 'Start', title: 'Overview & Common Questions' },
  { num: 2, short: 'Fly & 3D', title: 'Flight, Quad-X Lab & Real Video' },
  { num: 3, short: 'Parts & Wire', title: 'Hardware, Variants & Wiring' },
  { num: 4, short: 'Fusion Lab', title: '1-Clock Sync, Fusion & Flight Tests' },
  { num: 5, short: 'Budget', title: '₹2.5L Budget, Curves & Market' },
  { num: 6, short: '3D Rig', title: '3D Drone Rig & Mechanism Lab' },
  { num: 7, short: 'CAD', title: 'TRIDAR Drone CAD Drawings & Blueprints' },
  { num: 8, short: 'Team', title: 'Team, Advisors & Contact' },
];

interface DoorDockProps {
  currentDoor: number;
  dark: boolean;
  onSelectDoor: (num: number) => void;
  onToggleTheme: () => void;
  onLockDoor: () => void;
}

export const DoorDock: React.FC<DoorDockProps> = ({
  currentDoor,
  dark,
  onSelectDoor,
  onToggleTheme,
  onLockDoor,
}) => {
  return (
    <nav
      aria-label="Door navigation dock"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex max-w-[96vw] items-center gap-1 overflow-x-auto rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-1.5 backdrop-blur-xl shadow-2xl shadow-slate-950/20"
    >
      {DOORS.map((door) => {
        const active = door.num === currentDoor;
        return (
          <button
            key={door.num}
            type="button"
            onClick={() => onSelectDoor(door.num)}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-[#ff5c1b] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className={`font-mono-data text-[10.5px] ${active ? 'text-white/85' : 'text-slate-400 dark:text-slate-500'}`}>
              0{door.num}
            </span>
            <span className="hidden sm:inline">{door.short}</span>
          </button>
        );
      })}

      <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700 shrink-0" aria-hidden="true" />

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
      >
        {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      </button>

      <button
        type="button"
        onClick={onLockDoor}
        aria-label="Close hangar entrance door"
        title="Replay entrance door"
        className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
      >
        <Lock className="h-3.5 w-3.5" />
      </button>
    </nav>
  );
};
