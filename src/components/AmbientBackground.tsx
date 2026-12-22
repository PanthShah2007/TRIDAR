import React from 'react';

interface AmbientBackgroundProps {
  dark: boolean;
}

/**
 * Architectural obsidian atmospheric backdrop — crisp static radial lighting
 * and ultra-faint hairline engineering grid for modern editorial depth.
 */
export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({ dark }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Base obsidian / alabaster tone */}
      <div
        className={`absolute inset-0 transition-colors duration-200 ${
          dark ? 'bg-[#05080f]' : 'bg-[#f8fafc]'
        }`}
      />

      {/* Restrained overhead studio spotlight */}
      <div
        className="absolute inset-x-0 top-0 h-[78vh]"
        style={{
          background: dark
            ? 'radial-gradient(ellipse 75% 55% at 50% -8%, rgba(56,189,248,0.14), rgba(14,165,233,0.04) 48%, transparent 78%)'
            : 'radial-gradient(ellipse 75% 50% at 50% -8%, rgba(14,165,233,0.09), transparent 72%)',
        }}
      />

      {/* Subtle architectural hairline drafting grid */}
      <div
        className="absolute inset-x-0 top-0 h-[82vh]"
        style={{
          backgroundImage: dark
            ? 'linear-gradient(to right, rgba(255,255,255,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.032) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(15,23,42,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.035) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 10%, black 15%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 50% 10%, black 15%, transparent 100%)',
        }}
      />
    </div>
  );
};
