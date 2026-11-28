import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface LuxurySelectOption {
  value: string;
  label: string;
}

interface LuxurySelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: LuxurySelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const LuxurySelect: React.FC<LuxurySelectProps> = ({
  id,
  value,
  onChange,
  options,
  placeholder = 'انتخاب کنید...',
  ariaLabel,
  className = '',
  size = 'sm',
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const pyClass = size === 'md' ? 'px-4 py-3 text-sm rounded-2xl' : 'px-3.5 py-2.5 text-xs rounded-xl';

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 border text-right font-medium transition-all focus:outline-none ${pyClass} ${
          open
            ? 'border-[#EAD8B0] bg-[#161916] text-[#F5F0E6] shadow-[0_0_20px_rgba(234,216,176,0.18)]'
            : 'border-white/15 bg-[#111411]/90 text-[#F5F0E6] hover:border-[#EAD8B0]/45'
        }`}
      >
        <span className={`truncate ${selectedOption ? 'text-[#F5F0E6]' : 'text-white/40'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#EAD8B0] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="animate-modal-in luxury-select-menu absolute right-0 left-0 z-50 mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-[#EAD8B0]/35 bg-[#151815]/98 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-right text-xs transition ${
                    isSelected
                      ? 'border border-[#EAD8B0]/40 bg-gradient-to-l from-[#EAD8B0]/25 to-[#D8BE8A]/10 font-bold text-[#EAD8B0]'
                      : 'text-[#E5DEC9] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#4CB75A]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
