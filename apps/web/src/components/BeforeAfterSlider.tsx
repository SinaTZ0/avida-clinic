import React, { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export const BeforeAfterSlider: React.FC = () => {
  const [position, setPosition] = useState(52);

  return (
    <div className="relative select-none overflow-hidden rounded-2xl border border-white/10 bg-[#0A0F0C]">
      <div className="relative aspect-[16/10] w-full">
        {/* After image (bottom layer) */}
        <img
          src="/images/smile-after-1536.webp"
          alt="لبخند پس از درمان لمینیت آویدا"
          className="h-full w-full object-cover"
          loading="lazy"
        />

        {/* Before image (clipped top layer) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src="/images/smile-before-1536.webp"
            alt="لبخند پیش از درمان"
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md border border-white/10">
          قبل از درمان
        </span>
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#4CB75A]/90 px-2.5 py-1 text-[11px] font-bold text-[#061009]">
          پس از لمینیت
        </span>

        {/* Divider line & handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 shadow-[0_0_12px_rgba(0,0,0,0.8)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#0B110D]/90 text-white shadow-lg backdrop-blur-md">
            <MoveHorizontal className="h-4 w-4 text-[#4CB75A]" />
          </div>
        </div>

        {/* Accessible range input */}
        <input
          type="range"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="مقایسه قبل و بعد از درمان لبخند"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
};
