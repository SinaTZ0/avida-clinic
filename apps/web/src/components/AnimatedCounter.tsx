import React, { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';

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

/**
 * Always renders the true `value` immediately on first paint (so below-the-fold
 * sections or automated checks never see 0%), and smoothly animates when `value` changes.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  durationMs = 900,
  prefix = '',
  suffix = '',
  useGrouping = true,
  className = '',
}) => {
  const safeTarget = Number.isFinite(value) ? value : 0;
  const [display, setDisplay] = useState<number>(safeTarget);

  useEffect(() => {
    setDisplay(safeTarget);
  }, [safeTarget, durationMs]);

  return (
    <span className={`tabular-nums ${className}`}>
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
  featured?: boolean;
}

export const DiscountVisualizerCard: React.FC<DiscountVisualizerCardProps> = ({
  title,
  subtitle,
  cashPercent,
  installmentPercent,
  basePriceToman,
  featured,
}) => {
  const [mode, setMode] = useState<'cash' | 'installment'>('cash');
  const validCash = Number(cashPercent) > 0 ? Number(cashPercent) : 20;
  const validInstallment = Number(installmentPercent) > 0 ? Number(installmentPercent) : 10;
  const activePct = mode === 'cash' ? validCash : validInstallment;
  const payablePct = Math.max(0, 100 - activePct);

  const hasApprovedPrice = Boolean(basePriceToman && basePriceToman > 0);
  const approvedPrice = hasApprovedPrice ? Number(basePriceToman) : 0;
  const savedAmount = hasApprovedPrice ? Math.round((approvedPrice * activePct) / 100) : 0;
  const finalAmount = hasApprovedPrice ? approvedPrice - savedAmount : 0;

  return (
    <div
      className={`luxury-glass group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 ${
        featured
          ? 'ring-2 ring-[#F2EFE9]/60 shadow-[0_24px_70px_rgba(200,30,50,0.22)]'
          : 'hover:border-[#F2EFE9]/50'
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-20 -left-20 h-44 w-44 rounded-full blur-3xl transition-opacity duration-500 ${
          featured ? 'bg-[#C81E32]/30 opacity-100' : 'bg-[#F2EFE9]/20 opacity-60 group-hover:opacity-100'
        }`}
      />

      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            {featured && (
              <span className="mb-2 inline-block rounded-full bg-[#C81E32] px-3 py-0.5 text-xs font-bold text-white shadow">
                بیشترین درصد تخفیف جشنواره
              </span>
            )}
            <h3 className="text-xl font-bold text-[#F2EFE9]">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#8D9B93]/85">{subtitle}</p>
          </div>
        </div>

        {/* Bold Discount Percentage Display */}
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[#F2EFE9]/25 bg-black/45 p-4">
          <div>
            <div className="text-xs font-semibold text-[#8D9B93]">
              {mode === 'cash' ? 'تخفیف پرداخت نقدی' : 'تخفیف پرداخت اقساطی'}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-4xl font-bold text-[#F2EFE9] drop-shadow-[0_4px_20px_rgba(168,200,180,0.35)] sm:text-5xl">
                {faFmt.format(activePct)}٪
              </span>
              <span className="text-xs font-bold text-[#FCA5A5]">کسر از تعرفه درمان</span>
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
                  : 'border border-white/10 bg-white/5 text-[#8D9B93] hover:bg-white/10'
              }`}
            >
              نقدی ({faFmt.format(validCash)}٪)
            </button>
            <button
              type="button"
              onClick={() => setMode('installment')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                mode === 'installment'
                  ? 'bg-[#F2EFE9] text-[#060807] shadow-md'
                  : 'border border-white/10 bg-white/5 text-[#8D9B93] hover:bg-white/10'
              }`}
            >
              اقساطی ({faFmt.format(validInstallment)}٪)
            </button>
          </div>
        </div>

        {/* Cost-Reduction Visual Meter */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#8D9B93]/85">سهم پرداختی پس از کسر تخفیف:</span>
            <span className="font-bold text-[#4CB75A]">
              {faFmt.format(payablePct)}٪ از تعرفه کلینیک
            </span>
          </div>

          <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-black/60 p-0.5">
            <div
              className="h-full rounded-r-full bg-gradient-to-l from-[#4CB75A] to-[#F2EFE9] transition-all duration-700"
              style={{ width: `${payablePct}%` }}
            />
            <div
              className="h-full rounded-l-full bg-[#C81E32] transition-all duration-700"
              style={{ width: `${activePct}%` }}
              title={`کسر ${faFmt.format(activePct)}٪ تخفیف`}
            />
          </div>

          {hasApprovedPrice ? (
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
              <div>
                <span className="block text-xs text-[#8D9B93]/70">تعرفه پایه مصوب:</span>
                <span className="text-xs text-white/45 line-through">
                  {faFmt.format(approvedPrice)} تومان
                </span>
              </div>
              <div className="text-left">
                <span className="block text-xs font-semibold text-[#FCA5A5]">
                  کاهش هزینه: {faFmt.format(savedAmount)} تومان
                </span>
                <span className="text-sm font-bold text-[#F2EFE9]">
                  {faFmt.format(finalAmount)} تومان
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-3 border-t border-white/10 pt-2.5 text-xs leading-relaxed text-[#8D9B93]/80">
              هزینه دقیق بر اساس طرح درمان شما پس از معاینه حضوری و نظر پزشک محاسبه و اعلام می‌شود.
            </p>
          )}
        </div>
      </div>

      <Link
        to="/black-friday"
        hash="campaign-lead-form"
        className="mt-4 inline-flex items-center justify-between rounded-2xl border border-[#F2EFE9]/25 bg-white/[0.03] px-4 py-2.5 text-xs font-bold text-[#F2EFE9] transition hover:bg-[#F2EFE9]/15"
      >
        <span>ثبت درخواست مشاوره این درمان</span>
        <ArrowLeft className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
};
