import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export const BeforeAfterSlider: React.FC = () => {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setPosition(Math.min(95, Math.max(5, Math.round(pct))));
  };

  return (
    <div
      ref={containerRef}
      dir="ltr"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) {
          updateFromClientX(e.clientX);
        }
      }}
      className="relative cursor-ew-resize select-none overflow-hidden rounded-xl border border-[#A8C8B4]/14 bg-[#060807] touch-pan-y"
    >
      <div className="relative aspect-[16/10] w-full">
        {/* After image (bottom layer - right side) */}
        <img
          src="/images/smile-after-1536.webp"
          alt="لبخند پس از درمان لمینیت آویدا"
          draggable={false}
          className="pointer-events-none h-full w-full object-cover"
          loading="lazy"
        />

        {/* Before image (clipped top layer - left side from 0% to position%) */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src="/images/smile-before-1536.webp"
            alt="لبخند پیش از درمان"
            draggable={false}
            className="pointer-events-none h-full w-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Labels */}
        <span
          dir="rtl"
          className="pointer-events-none absolute top-3 left-3 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md"
        >
          قبل از درمان
        </span>
        <span
          dir="rtl"
          className="pointer-events-none absolute top-3 right-3 rounded-full bg-[#4CB75A]/90 px-2.5 py-1 text-xs font-bold text-[#061009]"
        >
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

        {/* Keyboard-accessible LTR range input */}
        <input
          type="range"
          dir="ltr"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="مقایسه قبل و بعد از درمان لبخند"
          className="sr-only"
        />
      </div>
    </div>
  );
};
