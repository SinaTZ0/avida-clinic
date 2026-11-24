import React, { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { X, ArrowLeft, Flame, Gift } from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../data/clinic';
import { useCampaignStore } from '../data/campaignStore';

const DISMISS_KEY = 'avida.bf.modal.v2.dismissed';

const toPersianDigits = (n: number, pad = 2) =>
  new Intl.NumberFormat('fa-IR', {
    minimumIntegerDigits: pad,
    useGrouping: false,
  }).format(n);

export const BlackFridayModal: React.FC = () => {
  const { state, confirmedCount, remainingCapacity, isCapacityFull } = useCampaignStore();
  const [open, setOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const endMs = new Date(state.endIso || CAMPAIGN_CONFIG.endDateIso).getTime();
  const remainingSec = Math.max(0, Math.floor((endMs - nowMs) / 1000));

  useEffect(() => {
    const onManualOpen = () => setOpen(true);
    window.addEventListener('open-bf-modal', onManualOpen);
    return () => window.removeEventListener('open-bf-modal', onManualOpen);
  }, []);

  useEffect(() => {
    try {
      if (
        sessionStorage.getItem(DISMISS_KEY) ||
        localStorage.getItem('avida:bf-lead-completed')
      ) {
        return;
      }
    } catch {
      // ignore
    }
    if (!state.isActive || remainingSec <= 0) return;

    const timer = window.setTimeout(() => setOpen(true), 700);
    return () => window.clearTimeout(timer);
  }, [state.isActive]);

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  if (!open || !state.isActive || remainingSec <= 0) return null;

  const days = Math.floor(remainingSec / 86400);
  const hours = Math.floor((remainingSec % 86400) / 3600);
  const minutes = Math.floor((remainingSec % 3600) / 60);
  const seconds = remainingSec % 60;

  const capacityText = isCapacityFull
    ? 'ظرفیت ویژه جشنواره تکمیل شد'
    : confirmedCount > 0
    ? `ظرفیت باقی‌مانده: ${toPersianDigits(remainingCapacity, 1)} از ${toPersianDigits(state.totalCapacity, 1)} نفر`
    : `ظرفیت کل جشنواره: ${toPersianDigits(state.totalCapacity, 1)} نفر`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bf-modal-title"
        className="animate-modal-in luxury-glass relative w-full max-w-xl overflow-hidden rounded-[2rem] text-[#F5F0E6]"
      >
        <div className="relative h-44 w-full overflow-hidden sm:h-48">
          <img
            src="/images/bf/gift-implant-hero.jpg"
            alt="جشنواره بلک فرایدی کلینیک دندانپزشکی آویدا گرگان"
            className="h-full w-full object-cover object-left"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#161814] via-[#161814]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#161814]/90 via-[#161814]/40 to-transparent"
          />

          <button
            type="button"
            onClick={handleClose}
            aria-label="بستن پنجره"
            className="absolute top-4 left-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/85 backdrop-blur-md transition hover:bg-black/75 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute inset-y-0 right-6 flex flex-col justify-end pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C81E32] px-3 py-1 text-xs font-bold text-white shadow-lg">
                <Gift className="h-3.5 w-3.5" />
                BLACK FRIDAY · آویدا
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#EAD8B0]/35 bg-black/50 px-3 py-1 text-xs font-medium text-[#EAD8B0] backdrop-blur-md">
                <Flame className="h-3.5 w-3.5 text-[#EAD8B0]" />
                {capacityText}
              </span>
            </div>
            <h2
              id="bf-modal-title"
              className="mt-2.5 text-xl font-bold text-[#F5F0E6] sm:text-2xl"
            >
              تخفیف‌های ویژه بلک فرایدی و روز مادر
            </h2>
          </div>
        </div>

        <div className="p-6 pt-3 sm:p-7 sm:pt-4">
          <p className="text-xs leading-relaxed text-[#D8CCBF]">
            از <strong className="text-[#EAD8B0]">{CAMPAIGN_CONFIG.dateLabelFa}</strong> — شرایط ویژه
            پرداخت نقدی و اقساطی خدمات منتخب ایمپلنت و لمینیت در کلینیک دندانپزشکی آویدا گرگان:
          </p>

          <div className="mt-3.5 space-y-2">
            {state.discounts.map((offer) => (
              <div
                key={offer.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAD8B0]/18 bg-black/35 px-4 py-2.5"
              >
                <span className="text-xs font-bold text-[#F5F0E6]">{offer.title}</span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full border border-[#C81E32]/45 bg-[#C81E32]/20 px-2.5 py-0.5 font-bold text-[#FCA5A5]">
                    نقدی {toPersianDigits(offer.cashPercent, 1)}٪
                  </span>
                  <span className="rounded-full border border-[#EAD8B0]/25 bg-[#EAD8B0]/10 px-2.5 py-0.5 font-medium text-[#EAD8B0]">
                    اقساطی {toPersianDigits(offer.installmentPercent, 1)}٪
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2" dir="ltr">
            {[
              { v: days, l: 'روز' },
              { v: hours, l: 'ساعت' },
              { v: minutes, l: 'دقیقه' },
              { v: seconds, l: 'ثانیه' },
            ].map((u) => (
              <div
                key={u.l}
                className="rounded-xl border border-[#EAD8B0]/20 bg-black/40 py-2 text-center"
              >
                <div className="tabular-nums text-lg font-bold text-[#EAD8B0]">
                  {toPersianDigits(u.v)}
                </div>
                <div className="text-xs text-[#D8CCBF]/75">{u.l}</div>
              </div>
            ))}
          </div>

          <p className="mt-3 text-xs text-[#D8CCBF]/80">
            ثبت فرم در سایت به معنای رزرو قطعی نوبت یا ظرفیت نیست؛ رزرو نهایی پس از تماس مشاور و
            تأیید کلینیک انجام می‌شود.
          </p>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <Link
              to="/black-friday"
              hash="campaign-lead-form"
              onClick={handleClose}
              className="btn-champagne flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold"
            >
              <span>مشاهده شرایط و ثبت درخواست مشاوره</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-xs font-medium text-[#D8CCBF] transition hover:bg-white/10 hover:text-white"
            >
              ادامه بازدید از سایت
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
