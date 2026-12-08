import React from 'react';

export const LuxuryBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050907]"
    >
      {/* 1. Lush Emerald & Forest-Green Ambient Radial Depth */}
      <div className="resflow-atmosphere absolute inset-0" />

      {/* 2. Living Breathing Emerald Crown Aura */}
      <div
        className="animate-aura-pulse absolute -top-32 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(46, 168, 92, 0.28) 0%, rgba(16, 78, 44, 0.16) 45%, transparent 74%)',
        }}
      />

      {/* 3. Secondary Soft Jade Ambient Glow (Lower Right) */}
      <div
        className="absolute -bottom-40 right-[-10%] h-[460px] w-[620px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle at center, rgba(38, 152, 84, 0.18) 0%, transparent 70%)',
        }}
      />

      {/* 4. Emerald-Lit Architectural Grid (masked softly toward edges) */}
      <div
        className="resflow-grid absolute inset-0 opacity-90"
        style={{
          WebkitMaskImage:
            'radial-gradient(80% 70% at 50% 24%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.42) 56%, transparent 100%)',
          maskImage:
            'radial-gradient(80% 70% at 50% 24%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.42) 56%, transparent 100%)',
        }}
      />

      {/* 5. Soft Outer Edge Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(88% 88% at 50% 40%, transparent 48%, rgba(3, 7, 5, 0.72) 100%)',
        }}
      />
    </div>
  );
};
