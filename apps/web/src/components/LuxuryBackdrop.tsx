import React from 'react';

export const LuxuryBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0D1712]"
    >
      {/* 1. Forest Marble Base */}
      <div className="avida-bg-marble absolute inset-0" />

      {/* 2. Warm Champagne/Marble Luminosity Edges (creates the warm bronze-stone glow on left & right) */}
      <div className="avida-bg-warm absolute inset-0" />

      {/* 3. Soft Warm Champagne Radial Glow */}
      <div className="avida-bg-glow absolute inset-0" />

      {/* 4. Depth & Vignette Overlay */}
      <div className="avida-bg-depth absolute inset-0" />

      {/* 5. Golden Light Line Accent */}
      <img
        src="/images/light-line-gold-1672.webp"
        alt=""
        decoding="async"
        className="absolute inset-x-0 top-0 w-full mix-blend-screen opacity-55"
      />

      {/* 6. Softly Blurred Botanical Foreground Leaves at Edges (matches the 2 screenshots) */}
      <img
        src="/images/leaves-foreground-left-512.webp"
        alt=""
        width={460}
        height={690}
        decoding="async"
        className=" absolute -top-[410px] -left-[85px] hidden w-[440px] max-w-none -rotate-[14deg] opacity-85 blur-[2.5px] brightness-90 saturate-90 lg:block"
      />
      <img
        src="/images/leaves-foreground-right-512.webp"
        alt=""
        width={460}
        height={690}
        decoding="async"
        className="absolute -top-[450px] -right-[95px] hidden w-[440px] max-w-none rotate-[16deg] opacity-85 blur-[2.5px] brightness-90 saturate-90 lg:block"
      />
      <img
        src="/images/leaves-foreground-right-512.webp"
        alt=""
        width={460}
        height={690}
        decoding="async"
        className="absolute top-[42%] -right-[80px] hidden w-[420px] max-w-none -rotate-[6deg] opacity-80 blur-[2.5px] brightness-90 saturate-90 md:block"
      />
      <img
        src="/images/leaves-foreground-left-512.webp"
        alt=""
        width={460}
        height={690}
        decoding="async"
        className="absolute -bottom-[310px] -left-[70px] hidden w-[440px] max-w-none rotate-[6deg] opacity-80 blur-[2.5px] brightness-90 saturate-90 md:block"
      />
    </div>
  );
};
