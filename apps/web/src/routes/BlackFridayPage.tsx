import React, { useEffect } from 'react';
import { ArrowDown, CheckCircle2, PhoneCall, Gift, Sparkles } from 'lucide-react';
import {
  BLACK_FRIDAY_STEPS,
  CAMPAIGN_CONFIG,
  CLINIC_INFO,
} from '../data/clinic';
import { useCampaignStore } from '../data/campaignStore';
import { CountdownCard } from '../components/CountdownCard';
import { LeadForm } from '../components/LeadForm';
import { DiscountVisualizerCard, formatFa } from '../components/AnimatedCounter';

export const BlackFridayPage: React.FC = () => {
  const { state, confirmedCount, remainingCapacity, isCapacityFull, maxDiscount, updateState } =
    useCampaignStore();

  useEffect(() => {
    try {
      const k = 'avida:bf-pageview-counted';
      if (!sessionStorage.getItem(k)) {
        sessionStorage.setItem(k, '1');
        updateState((prev) => ({ ...prev, pageViews: prev.pageViews + 1 }));
        fetch('/api/campaign/pageview', { method: 'POST' }).catch(() => {});
      }
    } catch {
      // ignore
    }
  }, []);

  const capacityBadge = isCapacityFull
    ? 'ظرفیت ویژه جشنواره تکمیل شده است'
    : confirmedCount > 0
    ? `ظرفیت باقی‌مانده: ${formatFa(remainingCapacity)} از ${formatFa(state.totalCapacity)} نفر`
    : `ظرفیت کل جشنواره: ${formatFa(state.totalCapacity)} نفر`;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-5">
      {/* Studio-lit Black Friday Hero */}
      <section className="bf-studio-bg relative overflow-hidden rounded-[2.2rem] p-6 sm:p-10 lg:p-12">
        <img
          src="/images/bf/red-ribbon.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -top-5 left-8 hidden w-60 opacity-85 drop-shadow-2xl lg:block"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C81E32] px-3.5 py-1 text-xs font-bold text-white shadow">
                <Gift className="h-3.5 w-3.5" />
                <span>تا {formatFa(maxDiscount)}٪ تخفیف ویژه</span>
              </span>
              <span className="rounded-full border border-[#EAD8B0]/45 bg-black/50 px-3.5 py-1 text-xs font-bold text-[#EAD8B0]">
                {capacityBadge}
              </span>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('replay-balloons'))}
                className="inline-flex items-center gap-1 rounded-full border border-[#EAD8B0]/35 bg-black/40 px-3 py-1 text-xs font-medium text-[#EAD8B0] transition hover:bg-black/60"
              >
                <Sparkles className="h-3 w-3" />
                <span>جشن بادکنک‌ها</span>
              </button>
            </div>

            <h1 className="mt-5 text-3xl font-bold leading-[1.3] text-[#F5F0E6] sm:text-5xl">
              جشنواره بلک فرایدی
              <br />
              <span className="text-[#EAD8B0]">و روز مادر کلینیک آویدا</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#D8CCBF] sm:text-base">
              شرایط ویژه پرداخت نقدی و اقساطی برای خدمات منتخب ایمپلنت و لمینیت در کلینیک دندانپزشکی
              آویدا ({CLINIC_INFO.city}). ثبت درخواست در سایت به معنای رزرو قطعی نیست و انتخاب درمان
              و رزرو نهایی پس از تماس مشاور، معاینه حضوری و تأیید کلینیک انجام می‌شود.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#campaign-lead-form"
                className="btn-champagne inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold"
              >
                <span>
                  {isCapacityFull ? 'ظرفیت تکمیل شده است' : 'ثبت درخواست مشاوره رایگان'}
                </span>
                <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href="#bf-discounts-title"
                className="luxury-glass-subtle inline-flex items-center rounded-full px-6 py-3.5 text-sm font-medium text-[#F5F0E6] transition hover:border-[#EAD8B0]/50"
              >
                جدول تخفیفات نقدی و اقساطی
              </a>
            </div>

            <div className="mt-6 flex flex-wrap gap-4 text-xs text-[#D8CCBF]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#EAD8B0]" />
                بازه جشنواره: {CAMPAIGN_CONFIG.dateLabelFa}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#EAD8B0]" />
                پایان: {CAMPAIGN_CONFIG.endDateLabelFa}
              </span>
            </div>
          </div>

          <div className="bf-impact-band lg:col-span-6">
            <CountdownCard
              ctaHref="#campaign-lead-form"
              ctaLabel="ثبت درخواست مشاوره در مهلت جشنواره"
            />
          </div>
        </div>
      </section>

      {/* Interactive Discount Cards */}
      <section className="mt-14">
        <div className="mb-6">
          <span className="text-xs font-semibold text-[#EAD8B0]">پیشنهادهای جشنواره آویدا</span>
          <h2 className="mt-1 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
            درصد تخفیف‌های نقدی و اقساطی بلک فرایدی و روز مادر
          </h2>
          <p className="mt-1.5 text-sm text-[#D8CCBF]/85">
            روی حالت نقدی یا اقساطی هر کارت بزنید تا درصد کسر تخفیف از تعرفه درمان را مشاهده کنید.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {state.discounts.map((offer) => (
            <DiscountVisualizerCard
              key={offer.id}
              title={offer.title}
              subtitle={offer.subtitle}
              cashPercent={offer.cashPercent}
              installmentPercent={offer.installmentPercent}
              basePriceToman={offer.basePriceToman}
              featured={offer.featured}
            />
          ))}
        </div>
      </section>

      {/* Bold High-Impact Discount Table */}
      <section aria-labelledby="bf-discounts-title" className="mt-16">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#EAD8B0]/20 pb-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold text-[#EAD8B0]">— فهرست رسمی تخفیفات جشنواره</span>
            <h2 id="bf-discounts-title" className="mt-1 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
              جدول تخفیفات نقدی و اقساطی
            </h2>
          </div>
          <p className="max-w-xs border-r-2 border-[#EAD8B0] pr-3 text-xs leading-relaxed text-[#D8CCBF]/85">
            تخفیف‌های زیر ویژهٔ متقاضیان تأییدشده در بازهٔ ۱ تا ۱۲ آذر ۱۴۰۵ و تا تکمیل ظرفیت کل{' '}
            {formatFa(state.totalCapacity)} نفر است.
          </p>
        </div>

        <div className="luxury-glass overflow-x-auto rounded-3xl p-4 sm:p-6">
          <table className="w-full min-w-[560px] border-collapse text-right">
            <thead>
              <tr className="border-b border-white/15 text-xs text-[#D8CCBF]">
                <th className="py-4 pr-4 font-semibold">نام درمان</th>
                <th className="py-4 text-center font-semibold">درصد تخفیف پرداخت نقدی</th>
                <th className="py-4 pl-4 text-center font-semibold">درصد تخفیف پرداخت اقساطی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {state.discounts.map((offer) => {
                const cashPct = Number(offer.cashPercent) > 0 ? Number(offer.cashPercent) : 20;
                const instPct =
                  Number(offer.installmentPercent) > 0 ? Number(offer.installmentPercent) : 10;

                return (
                  <tr key={offer.id} className="transition hover:bg-white/[0.03]">
                    <td className="py-6 pr-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-lg font-bold text-[#F5F0E6] sm:text-xl">
                          {offer.title}
                        </span>
                        {offer.featured && (
                          <span className="rounded-md bg-[#C81E32] px-2.5 py-0.5 text-xs font-bold text-white">
                            {formatFa(cashPct)}٪ تخفیف ویژه
                          </span>
                        )}
                      </div>
                      {offer.basePriceToman && offer.basePriceToman > 0 ? (
                        <div className="mt-1 text-xs text-[#D8CCBF]/75">
                          تعرفه پایه:{' '}
                          <span className="line-through">
                            {formatFa(offer.basePriceToman)} تومان
                          </span>{' '}
                          ← نقدی:{' '}
                          <strong className="text-[#EAD8B0]">
                            {formatFa(
                              Math.round((offer.basePriceToman * (100 - cashPct)) / 100)
                            )}{' '}
                            تومان
                          </strong>
                        </div>
                      ) : null}
                    </td>
                    <td className="py-6 text-center">
                      <span className="text-4xl font-bold text-[#EAB308] drop-shadow-[0_0_18px_rgba(234,179,8,0.35)] sm:text-5xl">
                        {formatFa(cashPct)}٪
                      </span>
                    </td>
                    <td className="py-6 pl-4 text-center">
                      <span className="text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
                        {formatFa(instPct)}٪
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Consultation Process & Lead Form */}
      <section
        id="consultation"
        aria-labelledby="bf-terms-title"
        className="mt-16 grid gap-8 lg:grid-cols-12 lg:items-start"
      >
        <div className="lg:col-span-6">
          <span className="text-xs font-semibold text-[#EAD8B0]">روند ثبت درخواست و تأیید ظرفیت</span>
          <h2 id="bf-terms-title" className="mt-1 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
            نحوه بهره‌مندی از ظرفیت ۵۱ نفری جشنواره
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#D8CCBF]">
            در اطلاع‌رسانی جشنواره، ظرفیت ۵۱ نفر برای مراجعانی در نظر گرفته شده است که نوبت خود را
            نهایی می‌کنند. ثبت شماره در فرم مقابل گام نخست جهت دریافت مشاوره رایگان است و رزرو قطعی
            پس از تماس کارشناسان، معاینه حضوری و تأیید کلینیک انجام می‌شود.
          </p>

          <ol className="mt-6 space-y-3">
            {BLACK_FRIDAY_STEPS.map((s) => (
              <li
                key={s.step}
                className="luxury-glass-subtle flex items-start gap-3.5 rounded-2xl p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 text-xs font-bold text-[#EAD8B0]">
                  {s.step}
                </span>
                <div>
                  <div className="text-sm font-bold text-[#F5F0E6]">{s.title}</div>
                  <div className="mt-0.5 text-xs leading-relaxed text-[#D8CCBF]/85">{s.desc}</div>
                </div>
              </li>
            ))}
          </ol>

          <div className="luxury-glass-subtle mt-5 space-y-2.5 rounded-2xl p-4 text-sm">
            <div className="text-xs font-semibold text-[#EAD8B0]">
              تماس مستقیم با کلینیک دندانپزشکی آویدا ({CLINIC_INFO.city}):
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={CLINIC_INFO.landlineHref}
                dir="ltr"
                className="inline-flex items-center gap-2 font-bold text-[#F5F0E6] hover:text-[#EAD8B0]"
              >
                <PhoneCall className="h-4 w-4 text-[#4CB75A]" />
                <span>{CLINIC_INFO.landlineDisplay}</span>
              </a>
              <span className="text-white/25">|</span>
              <a
                href={CLINIC_INFO.mobileHref}
                dir="ltr"
                className="inline-flex items-center gap-2 font-bold text-[#F5F0E6] hover:text-[#EAD8B0]"
              >
                <PhoneCall className="h-4 w-4 text-[#EAD8B0]" />
                <span>{CLINIC_INFO.mobileDisplay}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <LeadForm />
        </div>
      </section>
    </main>
  );
};
