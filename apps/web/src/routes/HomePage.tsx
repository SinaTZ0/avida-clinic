import React, { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowUpLeft,
  MessageCircle,
  PhoneCall,
} from 'lucide-react';
import {
  CAMPAIGN_CONFIG,
  CLINIC_INFO,
  DENTAL_SERVICES,
  LABKHANDYAR_CHIPS,
  TRUST_PILLARS,
} from '../data/clinic';
import { useCampaignStore } from '../data/campaignStore';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { formatFa } from '../components/AnimatedCounter';
import { PatientTestimonialsShowcase } from '../components/PatientTestimonialsShowcase';
import { TestimonialsMarquee } from '../components/TestimonialsMarquee';

const toFaIndex = (n: number) =>
  new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2, useGrouping: false }).format(n);

const TICKER_ITEMS = [
  'ایمپلنت دیجیتال',
  'لمینیت سرامیکی',
  'اصلاح طرح لبخند',
  'درمان ریشه تخصصی',
  'مشاوره شفاف و بی‌شتاب',
  'پیگیری پس از درمان',
];

const HERO_REEL_COL_A = [
  { src: '/images/reception-lounge-828.webp', alt: 'فضای پذیرش کلینیک دندانپزشکی آویدا' },
  { src: '/images/bf/marble-tooth.jpg', alt: 'دقت و زیبایی در درمان‌های تخصصی آویدا' },
  { src: '/images/hero-treatment-room-828.webp', alt: 'اتاق درمان تخصصی کلینیک آویدا' },
];

const HERO_REEL_COL_B = [
  { src: '/images/bf/dentist-specialist.jpg', alt: 'متخصص دندانپزشکی کلینیک آویدا' },
  { src: '/images/smile-after-768.webp', alt: 'نتیجه طبیعی اصلاح طرح لبخند در آویدا' },
  { src: '/images/reception-lounge-828.webp', alt: 'محیط آرام و مدرن کلینیک آویدا' },
];

const SHOWCASE_SERVICES_META: Record<string, { category: string; image: string }> = {
  implant: { category: 'کاشت تخصصی', image: '/images/bf/marble-tooth.jpg' },
  veneer: { category: 'طراحی لبخند', image: '/images/smile-after-768.webp' },
  'root-canal': { category: 'حفظ دندان طبیعی', image: '/images/bf/dentist-specialist.jpg' },
};

const APPROACH_PRINCIPLES = [
  {
    index: '۰۱',
    label: 'پیش از درمان',
    title: 'تشخیص دقیق و طرح درمان شفاف',
    desc: 'معاینه بدون عجله، بررسی تصویربرداری و توضیح کامل گزینه‌ها و هزینه‌ها پیش از هر تصمیم.',
  },
  {
    index: '۰۲',
    label: 'حین درمان',
    title: 'اجرای آرام، دقیق و کم‌تهاجمی',
    desc: 'درمان با بی‌حسی کامل، متریال معتبر و رعایت سخت‌گیرانه استانداردهای استریلیزاسیون.',
  },
  {
    index: '۰۳',
    label: 'پس از درمان',
    title: 'پیگیری مستمر و همراهی واقعی',
    desc: 'ارتباط ما پس از جلسه درمان قطع نمی‌شود؛ بررسی روند بهبود بخشی از تعهد درمانی ماست.',
  },
];

export const HomePage: React.FC = () => {
  const { state, remainingCapacity, isCapacityFull, maxDiscount } =
    useCampaignStore();
  const [activeChip, setActiveChip] = useState(LABKHANDYAR_CHIPS[0]);
  const [payMode, setPayMode] = useState<'cash' | 'installment'>('cash');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname.startsWith('admin.')) {
      const hasSession = Boolean(localStorage.getItem('avida.admin.session.v1'));
      window.location.replace(hasSession ? '/admin/campaign' : '/auth');
    }
  }, []);

  const capacityText = isCapacityFull
    ? 'ظرفیت جشنواره تکمیل شده است'
    : `ظرفیت باقی‌مانده: ${formatFa(remainingCapacity)} از ${formatFa(state.totalCapacity)} نفر`;

  return (
    <main className="w-full">
      {/* 1. SPLIT OBSIDIAN & DEEP SEAWEED HERO */}
      <section className="relative -mt-16 flex min-h-[92vh] flex-col justify-between overflow-hidden border-b border-[#A8C8B4]/12 pt-16 sm:-mt-20 sm:pt-20">
        <div className="relative grid flex-1 lg:grid-cols-2">
          {/* RIGHT HALF (RTL first column): Faded treatment-room backdrop + headline & CTAs */}
          <div className="relative flex flex-col justify-center overflow-hidden px-5 py-16 sm:px-8 lg:py-24 lg:pr-14 lg:pl-10 xl:pr-24 xl:pl-14">
            {/* Seamless treatment room photography faded into obsidian & deep seaweed */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <img
                src="/images/hero-treatment-room-1672.webp"
                alt=""
                className="h-full w-full object-cover object-center opacity-45 saturate-[0.65] contrast-[1.08]"
              />
              {/* Soft fade toward the left split seam so there is no hard edge */}
              <div className="absolute inset-0 bg-gradient-to-l from-[#060807]/58 via-[#060807]/76 to-[#060807]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060807] via-transparent to-[#060807]/80" />
            </div>

            <div className="relative z-10 mx-auto w-full max-w-xl animate-fade-up lg:mx-0">
              {/* Minimal Status Pill */}
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#A8C8B4]/18 bg-[#0B1611]/80 px-4 py-1.5 text-xs text-[#8D9B93] backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#4CB75A] shadow-[0_0_8px_#4CB75A]" />
                <span>پذیرش مشاوره حضوری و آنلاین · {CLINIC_INFO.city}</span>
              </div>

              {/* Editorial Display Heading */}
              <h1 className="mt-7 text-4xl font-bold leading-[1.2] tracking-tight text-[#F2EFE9] sm:text-5xl xl:text-[4rem]">
                کلینیک دندانپزشکی{' '}
                <span className="text-[#4CB75A]">آویـدا</span>
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#8D9B93] sm:text-lg">
                ارائه خدمات تخصصی ایمپلنت، لمینیت، زیبایی و درمان‌های عمومی در گرگان — با تمرکز بر
                مشاوره شفاف، تصمیم‌گیری آگاهانه و همراهی پس از درمان.
              </p>

              {/* Primary & Secondary Minimal Pill CTAs */}
              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/black-friday"
                  hash="campaign-lead-form"
                  className="btn-bone inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
                >
                  <span>{isCapacityFull ? 'مشاهده جزئیات جشنواره' : 'درخواست مشاوره رایگان'}</span>
                  <ArrowUpLeft className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-labkhandyar'))}
                  className="btn-ghost inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
                >
                  <MessageCircle className="h-4 w-4 text-[#4CB75A]" />
                  <span>گفتگو با لبخندیار</span>
                </button>
              </div>

              {/* Quiet Meta Strip */}
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#606E66]">
                <span>ایمپلنت دیجیتال</span>
                <span aria-hidden="true">·</span>
                <span>لمینیت و طرح لبخند</span>
                <span aria-hidden="true">·</span>
                <span>درمان ریشه و عمومی</span>
                <span aria-hidden="true">·</span>
                <a
                  href={CLINIC_INFO.landlineHref}
                  dir="ltr"
                  className="tabular-nums text-[#8D9B93] transition hover:text-[#F2EFE9]"
                >
                  {CLINIC_INFO.landlineDisplay}
                </a>
              </div>

              {/* Compact Mobile Slogan & Editorial Strip */}
              <div className="mt-10 border-t border-[#A8C8B4]/12 pt-6 lg:hidden">
                <div className="text-center">
                  <span className="editorial-eyebrow">( آویدا · گرگان )</span>
                  <p className="mt-1.5 text-lg font-bold tracking-tight text-[#F2EFE9]">
                    لبخند طبیعی، درمان شفاف
                  </p>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {[HERO_REEL_COL_A[0], HERO_REEL_COL_B[0], HERO_REEL_COL_B[1]].map((item) => (
                    <div
                      key={item.src}
                      className="aspect-[4/5] overflow-hidden rounded-sm border border-[#A8C8B4]/12 bg-[#0B1611]"
                    >
                      <img
                        src={item.src}
                        alt={item.alt}
                        className="h-full w-full object-cover opacity-75 saturate-[0.75] contrast-[1.05]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* LEFT HALF (RTL second column): Upward-moving staggered editorial reels + centered SLOGAN */}
          <div className="hero-reel-shell relative hidden min-h-[580px] items-center justify-center overflow-hidden bg-[#060807] lg:flex">
            {/* Subtle deep seaweed radial depth behind the moving reels */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(62%_50%_at_50%_50%,rgba(16,42,30,0.42),transparent_72%)]"
            />

            {/* Two staggered upward-scrolling photo columns with soft top/bottom mask */}
            <div
              aria-hidden="true"
              className="hero-reel-mask pointer-events-none absolute inset-0 grid grid-cols-2 gap-6 px-8 xl:gap-8 xl:px-14"
            >
              {/* Column 1 */}
              <div className="overflow-hidden">
                <div
                  className="hero-reel-track flex flex-col"
                  style={{ '--reel-dur': '34s' } as React.CSSProperties}
                >
                  {[0, 1].map((dup) => (
                    <div key={dup} className="flex flex-col gap-6 pb-6 xl:gap-8 xl:pb-8">
                      {HERO_REEL_COL_A.map((item, idx) => (
                        <div
                          key={`${dup}-a-${idx}`}
                          className="relative aspect-[4/5] overflow-hidden rounded-sm border border-[#A8C8B4]/12 bg-[#0B1611]"
                        >
                          <img
                            src={item.src}
                            alt=""
                            loading="eager"
                            className="h-full w-full object-cover opacity-52 saturate-[0.7] contrast-[1.06]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#060807]/70 via-[#060807]/15 to-[#060807]/45" />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 2 (staggered vertically & slightly different speed) */}
              <div className="overflow-hidden pt-20">
                <div
                  className="hero-reel-track flex flex-col"
                  style={{ '--reel-dur': '42s' } as React.CSSProperties}
                >
                  {[0, 1].map((dup) => (
                    <div key={dup} className="flex flex-col gap-6 pb-6 xl:gap-8 xl:pb-8">
                      {HERO_REEL_COL_B.map((item, idx) => (
                        <div
                          key={`${dup}-b-${idx}`}
                          className="relative aspect-[4/5] overflow-hidden rounded-sm border border-[#A8C8B4]/12 bg-[#0B1611]"
                        >
                          <img
                            src={item.src}
                            alt=""
                            loading="eager"
                            className="h-full w-full object-cover opacity-52 saturate-[0.7] contrast-[1.06]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#060807]/70 via-[#060807]/15 to-[#060807]/45" />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Centered Editorial SLOGAN */}
            <div className="pointer-events-none relative z-10 flex flex-col items-center px-10 py-10 text-center bg-[radial-gradient(closest-side,rgba(6,8,7,0.92)_0%,rgba(6,8,7,0.68)_58%,transparent_100%)]">
              <span className="editorial-eyebrow">( آویدا · گرگان )</span>
              <p className="mt-2.5 text-2xl font-bold leading-snug tracking-tight text-[#F2EFE9] xl:text-3xl">
                لبخند طبیعی، درمان شفاف
              </p>
              <span
                aria-hidden="true"
                className="mt-4 h-px w-12 bg-gradient-to-r from-transparent via-[#4CB75A]/75 to-transparent"
              />
            </div>
          </div>

          {/* Subtle center-bottom SCROLL cue on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex"
          >
            <span className="text-[10px] font-semibold tracking-[0.28em] text-[#606E66]">
              SCROLL
            </span>
            <span className="h-6 w-px bg-gradient-to-b from-[#A8C8B4]/40 to-transparent" />
          </div>
        </div>

        {/* Bottom Hairline Trust Ledger (no glass box) */}
        <div className="relative z-10 border-t border-[#A8C8B4]/12 bg-[#060807]/85 backdrop-blur-sm">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-y divide-[#A8C8B4]/10 sm:grid-cols-4 sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
            {TRUST_PILLARS.map((pillar) => (
              <div key={pillar.title} className="px-5 py-5 sm:px-6">
                <div className="text-xs font-bold text-[#F2EFE9]">{pillar.title}</div>
                <div className="mt-1 text-xs text-[#8D9B93]">{pillar.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL APPROACH SPLIT + FULL-BLEED ARCHITECTURAL TICKER */}
      <section className="relative overflow-hidden border-b border-[#A8C8B4]/12 bg-[radial-gradient(ellipse_at_top_left,rgba(20,42,32,0.34),transparent_60%)]">
        <div className="mx-auto grid max-w-6xl lg:grid-cols-12">
          {/* Right 7 Columns (RTL): Editorial Manifesto */}
          <div className="flex flex-col justify-between px-5 py-16 sm:px-6 lg:col-span-7 lg:border-l lg:border-[#A8C8B4]/12 lg:py-24 lg:pl-12">
            <div>
              <span className="editorial-eyebrow">( رویکرد درمانی آویـدا )</span>
              <h2 className="mt-5 text-3xl font-bold leading-[1.32] tracking-tight text-[#F2EFE9] sm:text-4xl lg:text-[2.75rem]">
                دندانپزشکی بدون شتاب.
                <span className="mt-1.5 block text-[#6D7D74]">
                  با تمرکز بر وضوح، آرامش و ماندگاری.
                </span>
              </h2>
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-[#8D9B93] sm:text-base">
                پیش از هر اقدامی، تصویربرداری دقیق و طرح درمان روشن در اختیار شما قرار می‌گیرد تا
                بدون ابهام و با اطمینان کامل تصمیم بگیرید.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#A8C8B4]/12 pt-6">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#F2EFE9] transition-colors hover:text-[#4CB75A]"
              >
                <span>آشنایی با رویکرد و تیم آویـدا</span>
                <ArrowUpLeft className="h-3.5 w-3.5" />
              </Link>
              <span className="text-[11px] text-[#606E66]">
                مشاوره شفاف · استریلیزاسیون استاندارد · {CLINIC_INFO.city}
              </span>
            </div>
          </div>

          {/* Left 5 Columns (RTL): 3-Step Ruled Clinical Protocol */}
          <div className="border-t border-[#A8C8B4]/12 bg-[#08100C]/55 px-5 py-12 sm:px-6 lg:col-span-5 lg:border-t-0 lg:py-16 lg:pr-10">
            <div className="divide-y divide-[#A8C8B4]/12">
              {APPROACH_PRINCIPLES.map((item) => (
                <div
                  key={item.index}
                  className="group py-6 first:pt-2 last:pb-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="tabular-nums text-[#4CB75A]">{item.index}</span>
                    <span className="text-[#606E66]">{item.label}</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[#F2EFE9] transition-colors group-hover:text-white sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#8D9B93]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Full-bleed infinite subtle ticker strip */}
        <div
          dir="ltr"
          className="overflow-hidden border-t border-[#A8C8B4]/12 bg-[#09120E]/60 py-4"
        >
          <div
            className="flex w-max will-change-transform"
            style={{ animation: 'marqueeGlide 32s linear infinite' }}
          >
            {[0, 1].map((half) => (
              <div
                key={half}
                aria-hidden={half === 1}
                className="flex shrink-0 items-center gap-8 pr-8 text-xs font-semibold tracking-widest text-[#606E66]"
              >
                {[...TICKER_ITEMS, ...TICKER_ITEMS].map((label, i) => (
                  <span
                    key={`${half}-${label}-${i}`}
                    dir="rtl"
                    className="inline-flex shrink-0 items-center gap-8 whitespace-nowrap"
                  >
                    <span className="text-sm font-bold text-[#8D9B93]/80">{label}</span>
                    <span aria-hidden="true" className="text-[#4CB75A]/45">
                      /
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED EVENT OFFER + 3-COLUMN SPECIALIZED SERVICES SHOWCASE */}
      <section className="border-b border-[#A8C8B4]/12 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          {/* Editorial Section Header */}
          <div className="mb-10 grid items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="editorial-eyebrow">( ۰۱ · خدمات تخصصی )</span>
              <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[#F2EFE9] sm:text-4xl">
                ایمپلنت، زیبایی و درمان‌های تخصصی
              </h2>
            </div>
            <div className="flex flex-col items-start justify-between gap-4 lg:col-span-5 lg:items-end">
              <p className="max-w-md text-xs leading-relaxed text-[#8D9B93] sm:text-sm lg:text-left">
                خدمات منتخب جشنواره فصلی و درمان‌های تخصصی آویدا در گرگان — با مشاوره شفاف، طرح درمان
                دقیق و همراهی پس از درمان.
              </p>
              <Link
                to="/services"
                className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium"
              >
                <span>مشاهده همه خدمات</span>
                <ArrowUpLeft className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Unified Hairline-Divided Showcase Container */}
          <div className="overflow-hidden rounded-2xl border border-[#A8C8B4]/14 bg-[#070C09]">
            {/* 01 — FEATURED EVENT OFFER SPOTLIGHT */}
            <Link
              to="/black-friday"
              className="group relative grid border-b border-[#A8C8B4]/12 transition-colors duration-300 hover:bg-[#0A130E] lg:grid-cols-12"
            >
              {/* Atmospheric Editorial Photo Side (RTL Right) */}
              <div className="relative min-h-[250px] overflow-hidden sm:min-h-[300px] lg:col-span-6 lg:min-h-[370px]">
                <img
                  src="/images/reception-lounge-1672.webp"
                  alt="جشنواره فصلی کلینیک دندانپزشکی آویدا"
                  className="h-full w-full object-cover object-center opacity-80 saturate-[0.35] contrast-[1.08] transition duration-700 group-hover:scale-[1.03] group-hover:saturate-[0.65]"
                  loading="lazy"
                />
                {/* Seamless fade into the dark content surface */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070C09] via-[#070C09]/25 to-transparent lg:bg-gradient-to-l lg:from-transparent lg:via-[#070C09]/35 lg:to-[#070C09]"
                />
                {/* Featured Badge */}
                <div className="absolute right-5 top-5 inline-flex items-center gap-2 rounded-full border border-[#A8C8B4]/20 bg-[#060807]/75 px-3.5 py-1.5 text-[11px] font-semibold text-[#F2EFE9] backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4CB75A] shadow-[0_0_8px_#4CB75A]" />
                  <span>پیشنهاد ویژه · {CAMPAIGN_CONFIG.dateLabelFa}</span>
                </div>
              </div>

              {/* Event Offer Content Side (RTL Left) */}
              <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-6 top-5 tabular-nums text-5xl font-bold tracking-tight text-[#F2EFE9]/[0.07] sm:text-6xl"
                >
                  {toFaIndex(1)}
                </span>

                <div>
                  <div className="text-[11px] font-semibold tracking-wider text-[#606E66]">
                    جشنواره فصلی آویـدا · {capacityText}
                  </div>
                  <h3 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-[#F2EFE9] transition-colors group-hover:text-white sm:text-3xl lg:text-[2rem]">
                    تا {formatFa(maxDiscount)}٪ تسهیلات خدمات منتخب
                  </h3>
                  <p className="mt-3.5 max-w-lg text-xs leading-relaxed text-[#8D9B93] sm:text-sm">
                    فرصت محدود برای بهره‌مندی از تخفیف پرداخت نقدی و اقساطی در درمان‌های ایمپلنت و
                    لمینیت — با مشاوره تخصصی، ارزیابی دقیق و رزرو شفاف در کلینیک آویدا گرگان.
                  </p>

                  {/* Compact Offer Pills */}
                  <div className="mt-6 flex flex-wrap gap-2">
                    {state.discounts.map((offer) => (
                      <span
                        key={offer.id}
                        className="rounded-full border border-[#A8C8B4]/16 bg-[#0B1611]/90 px-3 py-1 text-[11px] font-medium text-[#A8B8AE]"
                      >
                        {offer.title} · {formatFa(offer.cashPercent)}٪
                      </span>
                    ))}
                    <span className="rounded-full border border-[#A8C8B4]/16 bg-[#0B1611]/90 px-3 py-1 text-[11px] font-medium text-[#A8B8AE]">
                      پرداخت نقدی و اقساطی
                    </span>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#A8C8B4]/12 pt-5">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#F2EFE9] transition-colors group-hover:text-[#4CB75A]">
                    <span>مشاهده جزئیات جشنواره</span>
                    <ArrowUpLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="text-[11px] text-[#606E66]">رزرو آنلاین مشاوره</span>
                </div>
              </div>
            </Link>

            {/* 02–04 — 3 CORE SERVICES IN HAIRLINE-DIVIDED BAND */}
            <div className="grid divide-y divide-[#A8C8B4]/12 md:grid-cols-3 md:divide-x md:divide-x-reverse md:divide-y-0">
              {DENTAL_SERVICES.slice(0, 3).map((service, idx) => {
                const meta = SHOWCASE_SERVICES_META[service.id] ?? {
                  category: 'درمان تخصصی',
                  image: service.image,
                };
                return (
                  <Link
                    key={service.id}
                    to="/services/$serviceId"
                    params={{ serviceId: service.id }}
                    className="group flex flex-col bg-[#070C09] transition-colors duration-300 hover:bg-[#0B1510]"
                  >
                    {/* Top Photo Fading Into Dark Surface */}
                    <div className="relative h-52 overflow-hidden sm:h-56">
                      <img
                        src={meta.image}
                        alt={service.title}
                        className="h-full w-full object-cover object-center opacity-80 saturate-[0.72] transition duration-700 group-hover:scale-105 group-hover:opacity-95 group-hover:saturate-100"
                        loading="lazy"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070C09] via-[#070C09]/30 to-transparent"
                      />
                      <span className="absolute right-4 top-4 rounded-full border border-[#A8C8B4]/18 bg-[#060807]/72 px-3 py-1 text-[11px] font-medium text-[#E5E7E6] backdrop-blur-md">
                        {meta.category}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute left-4 top-3.5 tabular-nums text-2xl font-bold text-[#F2EFE9]/45 drop-shadow-[0_2px_10px_rgba(6,8,7,0.9)] transition-colors group-hover:text-[#F2EFE9]/70"
                      >
                        {toFaIndex(idx + 2)}
                      </span>
                    </div>

                    {/* Text & Bottom Action Row */}
                    <div className="flex flex-1 flex-col justify-between px-6 pb-6 pt-2">
                      <div>
                        <div className="text-[11px] font-medium text-[#606E66]">
                          {service.discountTag
                            ? `شامل ${service.discountTag} جشنواره`
                            : 'درمان تخصصی کلینیک آویدا'}
                        </div>
                        <h3 className="mt-1.5 text-xl font-bold text-[#F2EFE9] transition-colors group-hover:text-white">
                          {service.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#8D9B93]">
                          {service.shortDesc}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#A8C8B4]/12 pt-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8D9B93] transition-colors group-hover:text-[#F2EFE9]">
                          <span>مشاهده جزئیات</span>
                          <ArrowUpLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                        <span className="text-[11px] text-[#606E66]">کلینیک آویـدا</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. ASYMMETRIC SPLIT: BEFORE/AFTER SMILE + LABKHANDYAR GUIDE */}
      <section className="border-b border-[#A8C8B4]/12">
        <div className="mx-auto grid max-w-6xl lg:grid-cols-12">
          {/* Right 7 Columns: Smile Transformation */}
          <div className="px-5 py-16 sm:px-6 lg:col-span-7 lg:border-l lg:border-[#A8C8B4]/12 lg:py-20 lg:pl-10">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="editorial-eyebrow">( ۰۲ · اصلاح طرح لبخند )</span>
                <h2 className="mt-2 text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
                  لمینیت و بازسازی طبیعی لبخند
                </h2>
              </div>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8D9B93] transition hover:text-[#F2EFE9]"
              >
                <span>مشاهده گالری</span>
                <ArrowUpLeft className="h-3.5 w-3.5" />
              </Link>
            </div>

            <BeforeAfterSlider />

            <p className="mt-4 text-xs text-[#8D9B93]">
              اسلایدر را بکشید تا تغییر طبیعی لبخند پیش و پس از درمان را مشاهده کنید.
            </p>
          </div>

          {/* Left 5 Columns: Labkhandyar Smart Guide */}
          <div className="flex flex-col justify-between border-t border-[#A8C8B4]/12 bg-[#09120E]/45 px-5 py-16 sm:px-6 lg:col-span-5 lg:border-t-0 lg:py-20 lg:pr-10">
            <div>
              <span className="editorial-eyebrow">( ۰۳ · راهنمای هوشمند )</span>
              <div className="mt-3 flex items-center gap-3.5">
                <div className="relative">
                  <img
                    src="/images/labkhandyar-avatar-320.webp"
                    alt="لبخندیار، دستیار هوشمند آویدا"
                    className="h-14 w-14 rounded-full border border-[#A8C8B4]/20 object-cover"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#09120E] bg-[#4CB75A]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#F2EFE9]">لبخندیار آویدا</h2>
                  <p className="text-xs text-[#8D9B93]">پاسخگویی سریع درباره خدمات و تعرفه‌ها</p>
                </div>
              </div>

              {/* Topic Selector Pills */}
              <div className="mt-6 flex flex-wrap gap-2">
                {LABKHANDYAR_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setActiveChip(chip)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      activeChip.id === chip.id
                        ? 'bg-[#F2EFE9] text-[#060807]'
                        : 'border border-[#A8C8B4]/16 text-[#8D9B93] hover:border-[#F2EFE9]/40 hover:text-[#F2EFE9]'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Quiet Seaweed Reply Panel */}
              <div className="mt-5 border-r-2 border-[#4CB75A]/60 bg-[#0D1A14]/70 py-4 pr-4 pl-3">
                <div className="text-xs font-semibold text-[#F2EFE9]">{activeChip.label}</div>
                <p className="mt-2 text-xs leading-relaxed text-[#8D9B93]">{activeChip.reply}</p>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-labkhandyar'))}
                className="btn-bone flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs font-bold"
              >
                <MessageCircle className="h-4 w-4" />
                <span>شروع گفتگو و ثبت شماره مشاوره</span>
              </button>

              <div className="flex items-center justify-between border-t border-[#A8C8B4]/12 pt-4 text-xs text-[#8D9B93]">
                <a
                  href={CLINIC_INFO.landlineHref}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 tabular-nums transition hover:text-[#F2EFE9]"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
                  <span>{CLINIC_INFO.landlineDisplay}</span>
                </a>
                <a
                  href={CLINIC_INFO.mobileHref}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 tabular-nums transition hover:text-[#F2EFE9]"
                >
                  <span>{CLINIC_INFO.mobileDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CALM EDITORIAL FESTIVAL LEDGER (Links to /black-friday) */}
      <section className="border-b border-[#A8C8B4]/12 bg-[#09120E]/55 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4CB75A]" />
                <span className="editorial-eyebrow">
                  ( ۰۴ · جشنواره فصلی · {CAMPAIGN_CONFIG.dateLabelFa} )
                </span>
              </div>
              <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[#F2EFE9] sm:text-4xl">
                تا {formatFa(maxDiscount)}٪ تسهیلات خدمات منتخب
              </h2>
              <p className="mt-2 text-xs text-[#8D9B93]">{capacityText}</p>
            </div>

            {/* Cash / Installment Minimal Toggle */}
            <div className="inline-flex rounded-full border border-[#A8C8B4]/18 bg-[#060807] p-1">
              <button
                type="button"
                onClick={() => setPayMode('cash')}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  payMode === 'cash'
                    ? 'bg-[#F2EFE9] text-[#060807]'
                    : 'text-[#8D9B93] hover:text-[#F2EFE9]'
                }`}
              >
                پرداخت نقدی
              </button>
              <button
                type="button"
                onClick={() => setPayMode('installment')}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  payMode === 'installment'
                    ? 'bg-[#F2EFE9] text-[#060807]'
                    : 'text-[#8D9B93] hover:text-[#F2EFE9]'
                }`}
              >
                پرداخت اقساطی
              </button>
            </div>
          </div>

          <div className="mt-10 divide-y divide-[#A8C8B4]/12 border-y border-[#A8C8B4]/12">
            {state.discounts.map((offer, idx) => {
              const pct = payMode === 'cash' ? offer.cashPercent : offer.installmentPercent;
              return (
                <div
                  key={offer.id}
                  className="grid items-center gap-4 py-5 sm:grid-cols-12"
                >
                  <div className="flex items-center gap-4 sm:col-span-5">
                    <span className="tabular-nums text-xs text-[#606E66]">
                      {toFaIndex(idx + 1)}
                    </span>
                    <div>
                      <div className="text-base font-bold text-[#F2EFE9]">{offer.title}</div>
                      <div className="text-xs text-[#8D9B93]">{offer.subtitle}</div>
                    </div>
                  </div>

                  <div className="text-xs text-[#8D9B93] sm:col-span-4">
                    {payMode === 'cash' ? 'تخفیف پرداخت نقدی' : 'تخفیف پرداخت اقساطی'}
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:col-span-3 sm:justify-end">
                    <span className="tabular-nums text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
                      {formatFa(pct)}٪
                    </span>
                    <Link
                      to="/black-friday"
                      hash="campaign-lead-form"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#8D9B93] transition hover:text-[#F2EFE9]"
                    >
                      <span>شرایط کامل</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#606E66]">
              ثبت درخواست در سایت گام اول است؛ رزرو نهایی پس از تماس کارشناس و معاینه حضوری انجام می‌شود.
            </p>
            <Link
              to="/black-friday"
              className="btn-bone inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold"
            >
              <span>صفحه ویژه جشنواره و ثبت درخواست</span>
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. PATIENT TESTIMONIALS INTERACTIVE SHOWCASE */}
      <PatientTestimonialsShowcase />

      {/* 7. CARE JOURNEY EDITORIAL STRIP */}
      <TestimonialsMarquee />
    </main>
  );
};
