import React, { useEffect, useRef, useState } from 'react';

const faFmt = new Intl.NumberFormat('fa-IR');

export function formatFa(n: number, useGrouping = true): string {
  return new Intl.NumberFormat('fa-IR', { useGrouping }).format(Math.round(n));
}

interface AnimatedCounterProps {
  value: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  useGrouping?: boolean;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  durationMs = 1500,
  prefix = '',
  suffix = '',
  useGrouping = true,
  className = '',
}) => {
  const [display, setDisplay] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let raf = 0;
    const t0 = performance.now();

    const tick = (now: number) => {
      const elapsed = now - t0;
      const p = Math.min(1, elapsed / durationMs);
      // Cubic ease-out for dramatic count-up
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(eased * value));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, value, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatFa(display, useGrouping)}
      {suffix}
    </span>
  );
};

interface DiscountVisualizerCardProps {
  title: string;
  subtitle: string;
  cashPercent: number;
  installmentPercent: number;
  basePriceToman?: number | null;
  samplePriceToman: number;
  featured?: boolean;
}

export const DiscountVisualizerCard: React.FC<DiscountVisualizerCardProps> = ({
  title,
  subtitle,
  cashPercent,
  installmentPercent,
  basePriceToman,
  samplePriceToman,
  featured,
}) => {
  const [mode, setMode] = useState<'cash' | 'installment'>('cash');
  const activePct = mode === 'cash' ? cashPercent : installmentPercent;
  const refPrice = basePriceToman && basePriceToman > 0 ? basePriceToman : samplePriceToman;
  const savedAmount = Math.round((refPrice * activePct) / 100);
  const finalAmount = refPrice - savedAmount;

  return (
    <div
      className={`luxury-glass group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1.5 ${
        featured
          ? 'ring-2 ring-[#EAD8B0]/60 shadow-[0_24px_70px_rgba(200,30,50,0.22)]'
          : 'hover:border-[#EAD8B0]/50'
      }`}
    >
      {/* Top ambient glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-20 -left-20 h-44 w-44 rounded-full blur-3xl transition-opacity duration-500 ${
          featured ? 'bg-[#C81E32]/30 opacity-100' : 'bg-[#EAD8B0]/20 opacity-60 group-hover:opacity-100'
        }`}
      />

      <div>
        {/* Header & Cash/Installment Switcher */}
        <div className="flex items-start justify-between gap-2">
          <div>
            {featured && (
              <span className="mb-2 inline-block rounded-full bg-[#C81E32] px-3 py-0.5 text-[11px] font-bold text-white shadow">
                بیشترین تخفیف جشنواره
              </span>
            )}
            <h3 className="text-xl font-bold text-[#F5F0E6]">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#D8CCBF]/80">{subtitle}</p>
          </div>
        </div>

        {/* Giant Bold Count-Up Percentage right in front of user's eyes */}
        <div className="mt-5 flex items-baseline justify-between rounded-2xl border border-[#EAD8B0]/25 bg-black/45 p-4">
          <div>
            <div className="text-xs font-semibold text-[#D8CCBF]">
              {mode === 'cash' ? 'تخفیف پرداخت نقدی' : 'تخفیف پرداخت اقساطی'}
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-5xl font-black tracking-tight text-[#EAD8B0] drop-shadow-[0_4px_20px_rgba(234,216,176,0.35)] sm:text-6xl">
                <AnimatedCounter value={activePct} suffix="٪" durationMs={1600} />
              </span>
              <span className="text-xs font-bold text-[#FCA5A5]">کاهش مستقیم هزینه</span>
            </div>
          </div>

          {/* Toggle Pills */}
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setMode('cash')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                mode === 'cash'
                  ? 'bg-[#C81E32] text-white shadow-md'
                  : 'border border-white/10 bg-white/5 text-[#D8CCBF] hover:bg-white/10'
              }`}
            >
              نقدی ({faFmt.format(cashPercent)}٪)
            </button>
            <button
              type="button"
              onClick={() => setMode('installment')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                mode === 'installment'
                  ? 'bg-[#EAD8B0] text-[#141712] shadow-md'
                  : 'border border-white/10 bg-white/5 text-[#D8CCBF] hover:bg-white/10'
              }`}
            >
              اقساطی ({faFmt.format(installmentPercent)}٪)
            </button>
          </div>
        </div>

        {/* Visual Animated Cost-Reduction Bar */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#D8CCBF]/80">سهم پرداختی شما پس از کسر تخفیف:</span>
            <span className="font-bold text-[#4CB75A]">
              <AnimatedCounter value={100 - activePct} suffix="٪" durationMs={1400} /> از تعرفه
            </span>
          </div>

          {/* Animated Meter Bar */}
          <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-black/60 p-0.5">
            <div
              className="h-full rounded-r-full bg-gradient-to-l from-[#4CB75A] to-[#EAD8B0] transition-all duration-1000"
              style={{ width: `${100 - activePct}%` }}
            />
            <div
              className="h-full animate-pulse rounded-l-full bg-[#C81E32] transition-all duration-1000"
              style={{ width: `${activePct}%` }}
              title={`حذف ${faFmt.format(activePct)}٪ از هزینه`}
            />
          </div>

          {/* Real-Time Price Drop Simulation */}
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
            <div>
              <span className="block text-[10px] text-[#D8CCBF]/65">
                {basePriceToman ? 'تعرفه پایه هر واحد:' : 'مثال تعرفه نمونه:'}
              </span>
              <span className="text-xs text-white/45 line-through">
                {faFmt.format(refPrice)} تومان
              </span>
            </div>
            <div className="text-left">
              <span className="block text-[10px] font-semibold text-[#FCA5A5]">
                سود شما: <AnimatedCounter value={savedAmount} durationMs={1600} /> تومان
              </span>
              <span className="text-sm font-black text-[#EAD8B0]">
                <AnimatedCounter value={finalAmount} durationMs={1600} /> تومان
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
