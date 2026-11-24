import React, { useEffect, useState } from 'react';

interface TypingTaglineProps {
  className?: string;
  showBrandPrefix?: boolean;
}

const FULL_TEXT = 'درمان آگاهانه، نتیجه روشن';

export const TypingTagline: React.FC<TypingTaglineProps> = ({
  className = '',
  showBrandPrefix = true,
}) => {
  const [charCount, setCharCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) {
      const pauseTimer = window.setTimeout(() => {
        setCharCount(0);
        setIsPaused(false);
      }, 3200);
      return () => window.clearTimeout(pauseTimer);
    }

    if (charCount < FULL_TEXT.length) {
      const typeTimer = window.setTimeout(() => {
        setCharCount((c) => c + 1);
      }, 85);
      return () => window.clearTimeout(typeTimer);
    } else {
      setIsPaused(true);
    }
  }, [charCount, isPaused]);

  const visible = FULL_TEXT.slice(0, charCount);

  // Segments of FULL_TEXT:
  // "درمان " (0..6)
  // "آگاهانه" (6..13) -> highlighted
  // "، نتیجه " (13..21)
  // "روشن" (21..25) -> highlighted
  const part1 = visible.slice(0, 6);
  const highlight1 = visible.slice(6, 13);
  const part2 = visible.slice(13, 21);
  const highlight2 = visible.slice(21, 25);

  return (
    <span
      className={`inline-flex flex-wrap items-center gap-1 ${className}`}
      aria-label="آویدا؛ درمان آگاهانه، نتیجه روشن"
    >
      {showBrandPrefix && <span className="text-[#F5F0E6]">آویدا؛</span>}
      <span>
        <span className="text-[#F5F0E6]">{part1}</span>
        {highlight1 && (
          <span className="rounded-md bg-[#4CB75A]/20 px-1.5 py-0.5 font-extrabold text-[#4CB75A] shadow-[0_0_16px_rgba(76,183,90,0.28)]">
            {highlight1}
          </span>
        )}
        <span className="text-[#F5F0E6]">{part2}</span>
        {highlight2 && (
          <span className="rounded-md bg-[#EAD8B0]/20 px-1.5 py-0.5 font-extrabold text-[#EAD8B0] shadow-[0_0_16px_rgba(234,216,176,0.3)]">
            {highlight2}
          </span>
        )}
        <span
          aria-hidden="true"
          className="mr-0.5 inline-block h-[1.05em] w-[2px] translate-y-0.5 animate-pulse bg-[#EAD8B0] align-middle"
        />
      </span>
    </span>
  );
};
