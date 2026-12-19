import React from 'react';

interface DoorTransitionProps {
  active: boolean;
  doorNumber: number;
  doorTitle: string;
}

export const DoorTransition: React.FC<DoorTransitionProps> = ({
  active,
  doorNumber,
  doorTitle,
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-45 flex flex-col transition-opacity duration-150 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`flex h-1/2 w-full items-end justify-center border-b border-[#ff5c1b]/60 bg-[#05070a] pb-4 transition-transform duration-[380ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          active ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <span className="font-mono-data text-xs tracking-[0.28em] text-[#ff5c1b] uppercase">
          Opening door 0{doorNumber}
        </span>
      </div>
      <div
        className={`flex h-1/2 w-full items-start justify-center border-t border-slate-800 bg-[#05070a] pt-4 transition-transform duration-[380ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          active ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <span className="font-display text-xl sm:text-3xl font-bold tracking-tight text-white">
          {doorTitle}
        </span>
      </div>
    </div>
  );
};
