import React from 'react';

export const LuxuryBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060807]"
    >
      {/* 1. Deep Seaweed Ambient Radial Depth */}
      <div className="resflow-atmosphere absolute inset-0" />

      {/* 2. Subtle Architectural Grid (masked softly toward edges) */}
      <div
        className="resflow-grid absolute inset-0 opacity-75"
        style={{
          WebkitMaskImage:
            'radial-gradient(75% 65% at 50% 22%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)',
          maskImage:
            'radial-gradient(75% 65% at 50% 22%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)',
        }}
      />

      {/* 3. Subtle Concentric Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(85% 85% at 50% 40%, transparent 45%, rgba(4, 6, 5, 0.78) 100%)',
        }}
      />
    </div>
  );
};
