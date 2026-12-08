import React, { useEffect } from 'react';
import { useLocation } from '@tanstack/react-router';
import { ArrowDown, CheckCircle2, PhoneCall, Gift } from 'lucide-react';
import {
  BLACK_FRIDAY_STEPS,
  CAMPAIGN_CONFIG,
  CLINIC_INFO,
} from '../data/clinic';
import { captureUrlTrackingSource, useCampaignStore } from '../data/campaignStore';
import { CountdownCard } from '../components/CountdownCard';
import { LeadForm } from '../components/LeadForm';
import { DiscountVisualizerCard, formatFa } from '../components/AnimatedCounter';

function formatIsoDateFa(isoStr?: string, fallback = ''): string {
  if (!isoStr) return fallback;
  try {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return fallback;
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(d);
  } catch {
    return fallback;
  }
}

export const BlackFridayPage: React.FC = () => {
  const location = useLocation();
  const { state, remainingCapacity, isCapacityFull, maxDiscount, updateState } =
    useCampaignStore();

  // Resolve requested campaign from /campaign/:slug, /c/:slug, or ?utm_campaign=...
  const matchedCampaign = React.useMemo(() => {
    const pathMatch = location.pathname.match(/^\/(?:campaign|c)\/([^/?#]+)/i);
    const slugFromPath = pathMatch?.[1] ? decodeURIComponent(pathMatch[1]).trim() : '';
    const searchParams = new URLSearchParams(location.search || '');
    const utmCmp = (searchParams.get('utm_campaign') || searchParams.get('campaign') || '').trim();
    const targetKey = slugFromPath || utmCmp;

    if (targetKey) {
      const exact = (state.campaigns || []).find(
        (c) =>
          c.slug.toLowerCase() === targetKey.toLowerCase() ||
          c.id.toLowerCase() === targetKey.toLowerCase()
      );
      if (exact) return exact;
    }
    if (location.pathname === '/black-friday') {
      return (
        (state.campaigns || []).find((c) => c.id === 'bf-1405') ||
        (state.campaigns || [])[0] ||
        null
      );
    }
    return (
      (state.campaigns || []).find((c) => c.status === 'فعال') ||
      (state.campaigns || [])[0] ||
      null
    );
  }, [location.pathname, location.search, state.campaigns]);

  useEffect(() => {
    captureUrlTrackingSource();
    try {
      const k = `avida:pageview:${matchedCampaign?.slug || 'main'}`;
      if (!sessionStorage.getItem(k)) {
        sessionStorage.setItem(k, '1');
        updateState((prev) => ({ ...prev, pageViews: prev.pageViews + 1 }));
        fetch('/api/campaign/pageview', { method: 'POST' }).catch(() => {});
      }
    } catch {
      // ignore
    }
  }, [matchedCampaign?.slug]);

  const isBfCampaign =
    !matchedCampaign || matchedCampaign.slug.toLowerCase().includes('black-friday');

  const displayMaxDiscount = matchedCampaign?.maxDiscount || maxDiscount;
  const displayTotalCap = matchedCampaign?.totalCapacity || state.totalCapacity;
  const displayRemaining = Math.min(remainingCapacity, displayTotalCap);
  const startFa = formatIsoDateFa(matchedCampaign?.startDate, '۱ آذر ۱۴۰۵');
  const endFa = formatIsoDateFa(matchedCampaign?.endDate, CAMPAIGN_CONFIG.endDateLabelFa);

  const capacityBadge = isCapacityFull
    ? 'ظرفیت ویژه کمپین تکمیل شده است'
    : `ظرفیت باقی‌مانده: ${formatFa(displayRemaining)} از ${formatFa(displayTotalCap)} نفر`;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-5">
      {/* Studio-lit Campaign Hero */}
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
                <span>تا {formatFa(displayMaxDiscount)}٪ تخفیف ویژه</span>
              </span>
              <span className="rounded-full border border-[#F2EFE9]/45 bg-black/50 px-3.5 py-1 text-xs font-bold text-[#F2EFE9]">
                {capacityBadge}
              </span>
            </div>

            {isBfCampaign ? (
              <h1 className="mt-5 text-3xl font-bold leading-[1.3] text-[#F2EFE9] sm:text-5xl">
                جشنواره بلک فرایدی
                <br />
                <span className="text-[#F2EFE9]">و روز مادر کلینیک آویدا</span>
              </h1>
            ) : (
              <h1 className="mt-5 text-3xl font-bold leading-[1.35] text-[#F2EFE9] sm:text-4xl">
                {matchedCampaign?.name}
                <br />
                <span className="mt-1 inline-block text-2xl text-[#F2EFE9] sm:text-3xl">
                  کلینیک دندانپزشکی آویدا گرگان
                </span>
              </h1>
            )}

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#8D9B93] sm:text-base">
              {matchedCampaign?.description && !isBfCampaign
                ? `${matchedCampaign.description} — ثبت درخواست در سایت به معنای رزرو قطعی نیست و انتخاب درمان و رزرو نهایی پس از تماس مشاور و معاینه حضوری انجام می‌شود.`
                : `شرایط ویژه پرداخت نقدی و اقساطی برای خدمات منتخب ایمپلنت و لمینیت در کلینیک دندانپزشکی آویدا (${CLINIC_INFO.city}). ثبت درخواست در سایت به معنای رزرو قطعی نیست و انتخاب درمان و رزرو نهایی پس از تماس مشاور، معاینه حضوری و تأیید کلینیک انجام می‌شود.`}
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
                className="luxury-glass-subtle inline-flex items-center rounded-full px-6 py-3.5 text-sm font-medium text-[#F2EFE9] transition hover:border-[#F2EFE9]/50"
              >
                جدول تخفیفات نقدی و اقساطی
              </a>
            </div>

            <div className="mt-6 flex flex-wrap gap-4 text-xs text-[#8D9B93]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F2EFE9]" />
                شروع طرح: {isBfCampaign ? CAMPAIGN_CONFIG.dateLabelFa : startFa}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F2EFE9]" />
                پایان مهلت: {endFa}
              </span>
            </div>
          </div>

          <div className="bf-impact-band lg:col-span-6">
            <CountdownCard
              ctaHref="#campaign-lead-form"
              ctaLabel="ثبت درخواست مشاوره در مهلت طرح"
            />
          </div>
        </div>
      </section>

      {/* Interactive Discount Cards */}
      <section className="mt-14">
        <div className="mb-6">
          <span className="text-xs font-semibold text-[#F2EFE9]">پیشنهادهای ویژه کلینیک آویدا</span>
          <h2 className="mt-1 text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
            {isBfCampaign
              ? 'درصد تخفیف‌های نقدی و اقساطی بلک فرایدی و روز مادر'
              : `تخفیف‌های نقدی و اقساطی — ${matchedCampaign?.name || 'طرح ویژه آویدا'}`}
          </h2>
          <p className="mt-1.5 text-sm text-[#8D9B93]/85">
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
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#F2EFE9]/20 pb-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold text-[#F2EFE9]">— فهرست رسمی تخفیفات جشنواره</span>
            <h2 id="bf-discounts-title" className="mt-1 text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
              جدول تخفیفات نقدی و اقساطی
            </h2>
          </div>
          <p className="max-w-xs border-r-2 border-[#F2EFE9] pr-3 text-xs leading-relaxed text-[#8D9B93]/85">
            تخفیف‌های زیر ویژهٔ متقاضیان تأییدشده در بازهٔ ۱ تا ۱۲ آذر ۱۴۰۵ و تا تکمیل ظرفیت کل{' '}
            {formatFa(state.totalCapacity)} نفر است.
          </p>
        </div>

        <div className="luxury-glass overflow-x-auto rounded-3xl p-4 sm:p-6">
          <table className="w-full min-w-[560px] border-collapse text-right">
            <thead>
              <tr className="border-b border-white/15 text-xs text-[#8D9B93]">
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
                        <span className="text-lg font-bold text-[#F2EFE9] sm:text-xl">
                          {offer.title}
                        </span>
                        {offer.featured && (
                          <span className="rounded-md bg-[#C81E32] px-2.5 py-0.5 text-xs font-bold text-white">
                            {formatFa(cashPct)}٪ تخفیف ویژه
                          </span>
                        )}
                      </div>
                      {offer.basePriceToman && offer.basePriceToman > 0 ? (
                        <div className="mt-1 text-xs text-[#8D9B93]/75">
                          تعرفه پایه:{' '}
                          <span className="line-through">
                            {formatFa(offer.basePriceToman)} تومان
                          </span>{' '}
                          ← نقدی:{' '}
                          <strong className="text-[#F2EFE9]">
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
                      <span className="text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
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
          <span className="text-xs font-semibold text-[#F2EFE9]">روند ثبت درخواست و تأیید ظرفیت</span>
          <h2 id="bf-terms-title" className="mt-1 text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
            نحوه بهره‌مندی از ظرفیت ۵۱ نفری جشنواره
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#8D9B93]">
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
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F2EFE9]/35 bg-[#F2EFE9]/15 text-xs font-bold text-[#F2EFE9]">
                  {s.step}
                </span>
                <div>
                  <div className="text-sm font-bold text-[#F2EFE9]">{s.title}</div>
                  <div className="mt-0.5 text-xs leading-relaxed text-[#8D9B93]/85">{s.desc}</div>
                </div>
              </li>
            ))}
          </ol>

          <div className="luxury-glass-subtle mt-5 space-y-2.5 rounded-2xl p-4 text-sm">
            <div className="text-xs font-semibold text-[#F2EFE9]">
              تماس مستقیم با کلینیک دندانپزشکی آویدا:
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={CLINIC_INFO.landlineHref}
                dir="ltr"
                className="inline-flex items-center gap-2 font-bold text-[#F2EFE9] hover:text-[#F2EFE9]"
              >
                <PhoneCall className="h-4 w-4 text-[#4CB75A]" />
                <span>{CLINIC_INFO.landlineDisplay}</span>
              </a>
              <span className="text-white/25">|</span>
              <a
                href={CLINIC_INFO.mobileHref}
                dir="ltr"
                className="inline-flex items-center gap-2 font-bold text-[#F2EFE9] hover:text-[#F2EFE9]"
              >
                <PhoneCall className="h-4 w-4 text-[#F2EFE9]" />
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
