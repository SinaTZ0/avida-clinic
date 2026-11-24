import React, { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Clock, ArrowLeft, Flame, Sparkles } from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../data/clinic';
import { useCampaignStore } from '../data/campaignStore';

const toPersianDigits = (n: number, pad = 2) =>
  new Intl.NumberFormat('fa-IR', {
    minimumIntegerDigits: pad,
    useGrouping: false,
  }).format(n);

interface CountdownCardProps {
  compact?: boolean;
  ctaHref?: string;
  ctaLabel?: string;
}

export const CountdownCard: React.FC<CountdownCardProps> = ({
  compact = false,
  ctaHref = '/black-friday',
  ctaLabel = 'مشاهده شرایط و ثبت درخواست مشاوره',
}) => {
  const { state, confirmedCount, remainingCapacity, isCapacityFull } = useCampaignStore();
  const endMs = new Date(state.endIso || CAMPAIGN_CONFIG.endDateIso).getTime();
  const startMs = new Date(state.startIso || CAMPAIGN_CONFIG.startDateIso).getTime();

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const remainingSec = Math.max(0, Math.floor((endMs - nowMs) / 1000));
  const isExpired = !state.isActive || remainingSec === 0;

  const days = Math.floor(remainingSec / 86400);
  const hours = Math.floor((remainingSec % 86400) / 3600);
  const minutes = Math.floor((remainingSec % 3600) / 60);
  const seconds = remainingSec % 60;

  const totalDuration = Math.max(1, endMs - startMs);
  const elapsed = Math.min(totalDuration, Math.max(0, nowMs - startMs));
  const progressPct = Math.round((elapsed / totalDuration) * 100);

  const units = [
    { value: days, label: 'روز', accent: false },
    { value: hours, label: 'ساعت', accent: false },
    { value: minutes, label: 'دقیقه', accent: false },
    { value: seconds, label: 'ثانیه', accent: true },
  ];

  const capacityBadge = isCapacityFull
    ? 'ظرفیت ویژه جشنواره تکمیل شده است'
    : confirmedCount > 0
    ? `ظرفیت باقی‌مانده: ${toPersianDigits(remainingCapacity, 1)} از ${toPersianDigits(state.totalCapacity, 1)} نفر`
    : `ظرفیت کل جشنواره: ${toPersianDigits(state.totalCapacity, 1)} نفر`;

  return (
    <div
      className={`luxury-glass relative overflow-hidden rounded-3xl ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      }`}
    >
      <img
        src="/images/bf/gift-box.png"
        alt=""
        aria-hidden="true"
        className="animate-float-gentle pointer-events-none absolute -top-3 -left-3 h-20 w-20 object-contain opacity-90 drop-shadow-2xl sm:h-24 sm:w-24"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-3 pl-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#C81E32]/50 bg-[#C81E32]/20 px-3 py-1">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EF4444] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#EF4444]" />
          </span>
          <span className="text-xs font-bold tracking-wider text-[#FCA5A5] uppercase">
            BLACK FRIDAY · LIVE
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD8B0]/25 bg-black/35 px-3 py-1 text-xs text-[#EAD8B0]">
          <Flame className="h-3.5 w-3.5 text-[#EAD8B0]" />
          <span>{capacityBadge}</span>
        </div>
      </div>

      <div className="relative mt-5 flex flex-col gap-1">
        <h3 className={`font-bold text-[#F5F0E6] ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>
          زمان باقی‌مانده تا پایان جشنواره
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#D8CCBF]/85">
          <Clock className="h-3.5 w-3.5 text-[#EAD8B0]" />
          <span>مهلت ثبت درخواست مشاوره: {CAMPAIGN_CONFIG.endDateLabelFa}</span>
        </p>
      </div>

      {isExpired ? (
        <div className="relative mt-6 rounded-2xl border border-white/10 bg-black/30 p-5 text-center text-sm font-medium text-[#D8CCBF]">
          مهلت ثبت درخواست در جشنواره به پایان رسیده است.
        </div>
      ) : (
        <div className="relative mt-6 grid grid-cols-4 gap-2.5 sm:gap-3" dir="ltr">
          {units.map((u) => (
            <div
              key={u.label}
              className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border px-2 py-3.5 sm:py-4 ${
                u.accent
                  ? 'border-[#C81E32]/50 bg-gradient-to-b from-[#2A1215]/90 to-[#140A0C]/90 shadow-[inset_0_1px_0_rgba(252,165,165,0.25)]'
                  : 'border-[#EAD8B0]/22 bg-gradient-to-b from-[#1C1E1A]/90 to-[#10120F]/90 shadow-[inset_0_1px_0_rgba(234,216,176,0.2)]'
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-black/55"
              />
              <span
                className={`relative tabular-nums font-bold ${
                  compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
                } ${u.accent ? 'text-[#FCA5A5]' : 'text-[#EAD8B0]'}`}
              >
                {toPersianDigits(u.value)}
              </span>
              <span className="relative mt-1.5 text-xs font-medium text-[#D8CCBF]/80">
                {u.label}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="relative mt-5">
        <div className="flex items-center justify-between text-xs text-[#D8CCBF]/85">
          <span>بازه جشنواره: {CAMPAIGN_CONFIG.dateLabelFa}</span>
          <span className="tabular-nums text-[#EAD8B0]">
            {toPersianDigits(progressPct, 1)}٪ از زمان جشنواره سپری شده
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/45">
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#C81E32] via-[#D8BE8A] to-[#EAD8B0] transition-all duration-700"
            style={{ width: `${Math.max(10, progressPct)}%` }}
          />
        </div>
      </div>

      {ctaHref && (
        <div className="relative mt-6 flex items-center gap-2.5">
          {ctaHref.startsWith('#') ? (
            <a
              href={ctaHref}
              className="btn-champagne flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold"
            >
              <span>{isCapacityFull ? 'ظرفیت تکمیل شده است' : ctaLabel}</span>
              <ArrowLeft className="h-4 w-4" />
            </a>
          ) : (
            <Link
              to={ctaHref}
              hash="campaign-lead-form"
              className="btn-champagne flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold"
            >
              <span>{isCapacityFull ? 'مشاهده جزئیات جشنواره' : ctaLabel}</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('replay-balloons'))}
            title="نمایش بادکنک‌های بلک فرایدی"
            aria-label="نمایش بادکنک‌های بلک فرایدی"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAD8B0]/25 bg-black/35 text-[#EAD8B0] transition hover:border-[#EAD8B0]/60 hover:bg-black/55"
          >
            <Sparkles className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
