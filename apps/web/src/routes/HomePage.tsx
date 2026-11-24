import React, { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  MessageSquarePlus,
  MessageCircle,
  Gift,
  TrendingDown,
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
import { CountdownCard } from '../components/CountdownCard';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { DiscountVisualizerCard, formatFa } from '../components/AnimatedCounter';
import { TestimonialsMarquee } from '../components/TestimonialsMarquee';

export const HomePage: React.FC = () => {
  const { state, confirmedCount, remainingCapacity, isCapacityFull, maxDiscount } =
    useCampaignStore();
  const [activeChip, setActiveChip] = useState(LABKHANDYAR_CHIPS[0]);
  const [activeOfferIdx, setActiveOfferIdx] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname.startsWith('admin.')) {
      const hasSession = Boolean(localStorage.getItem('avida.admin.session.v1'));
      window.location.replace(hasSession ? '/admin/campaign' : '/auth');
    }
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveOfferIdx((i) => (i + 1) % state.discounts.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [state.discounts.length]);

  const currentHeroOffer = state.discounts[activeOfferIdx] ?? state.discounts[0];

  const capacityBadge = isCapacityFull
    ? 'ظرفیت ویژه جشنواره تکمیل شده است'
    : confirmedCount > 0
    ? `ظرفیت باقی‌مانده: ${formatFa(remainingCapacity)} از ${formatFa(state.totalCapacity)} نفر`
    : `ظرفیت کل جشنواره: ${formatFa(state.totalCapacity)} نفر`;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-5">
      {/* 1. LUXURY HERO SECTION */}
      <section className="animate-fade-up relative min-h-[500px] overflow-hidden rounded-[2.2rem] border border-[#EAD8B0]/25 shadow-[0_28px_80px_rgba(0,0,0,0.55)]">
        <img
          src="/images/hero-treatment-room-1672.webp"
          alt="اتاق درمان کلینیک دندانپزشکی آویدا گرگان"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 hover:scale-[1.02]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#0D1410]/95 via-[#0D1410]/72 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D1410]/90 via-transparent to-[#0D1410]/30"
        />

        <div className="relative z-10 flex min-h-[500px] flex-col justify-between p-6 sm:p-10 lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Right Editorial Column */}
            <div className="home-hero-copy lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#EAD8B0]/35 bg-black/50 px-3.5 py-1.5 text-xs font-semibold text-[#EAD8B0] backdrop-blur-md">
                <Gift className="h-3.5 w-3.5 text-[#C81E32]" />
                <span>جشنواره بلک فرایدی و روز مادر · {CAMPAIGN_CONFIG.dateLabelFa}</span>
                <span className="rounded-full bg-[#C81E32] px-2.5 py-0.5 text-xs font-bold text-white">
                  {capacityBadge}
                </span>
              </div>

              <h1 className="mt-5 text-3xl font-bold leading-[1.3] text-[#F5F0E6] sm:text-5xl">
                کلینیک دندانپزشکی <span className="text-[#4CB75A]">آویـدا</span> ({CLINIC_INFO.city})
              </h1>

              <p className="mt-2 text-base font-semibold text-[#EAD8B0]">
                {CLINIC_INFO.tagline}
              </p>

              {/* Bold Discount Callout in Hero */}
              <div className="mt-4 inline-flex flex-wrap items-center gap-4 rounded-2xl border border-[#EAD8B0]/30 bg-black/50 px-5 py-3 backdrop-blur-md">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xs font-bold text-[#D8CCBF]">تا</span>
                  <span className="text-4xl font-bold text-[#EAD8B0] drop-shadow-[0_0_20px_rgba(234,216,176,0.45)] sm:text-5xl">
                    {formatFa(maxDiscount)}٪
                  </span>
                </div>
                <div className="border-r border-[#EAD8B0]/25 pr-4">
                  <div className="text-sm font-bold text-white">تخفیف خدمات منتخب ایمپلنت و لمینیت</div>
                  <div className="text-xs text-[#D8CCBF]/85">شرایط پرداخت نقدی و اقساطی در بازه ۱ تا ۱۲ آذر</div>
                </div>
              </div>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#E5DEC9] sm:text-base">
                ارائه خدمات ایمپلنت، زیبایی و درمان‌های عمومی دندانپزشکی در گرگان با تمرکز بر مشاوره
                شفاف، تصمیم‌گیری آگاهانه و همراهی و پیگیری پس از درمان.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/black-friday"
                  hash="campaign-lead-form"
                  className="btn-champagne inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  <span>{isCapacityFull ? 'مشاهده جزئیات جشنواره' : 'ثبت درخواست مشاوره رایگان'}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-labkhandyar'))}
                  className="luxury-glass-subtle inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-[#F5F0E6] transition hover:border-[#EAD8B0]/50 hover:bg-white/10"
                >
                  <MessageCircle className="h-4 w-4 text-[#EAD8B0]" />
                  <span>از لبخندیار بپرسید</span>
                </button>
              </div>
            </div>

            {/* Left Floating Live-Cycling Offer Showcase Card */}
            <div className="home-hero-carousel-dock flex justify-end lg:col-span-5">
              <div className="animate-float-gentle luxury-glass w-full max-w-sm rounded-3xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/images/bf/bf-3d-badge.png"
                      alt="بلک فرایدی آویدا"
                      className="h-14 w-14 shrink-0 object-contain drop-shadow-xl"
                    />
                    <div>
                      <span className="inline-block rounded-full bg-[#C81E32] px-2.5 py-0.5 text-xs font-bold text-white">
                        پیشنهاد جشنواره بلک فرایدی
                      </span>
                      <div className="mt-1 text-base font-bold text-[#F5F0E6]">
                        {currentHeroOffer?.title}
                      </div>
                    </div>
                  </div>
                </div>

                {currentHeroOffer && (
                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-[#EAD8B0]/25 bg-black/45 p-3.5 text-center">
                    <div>
                      <div className="text-xs text-[#D8CCBF]/80">تخفیف نقدی</div>
                      <div className="mt-0.5 text-3xl font-bold text-[#EAD8B0]">
                        {formatFa(currentHeroOffer.cashPercent)}٪
                      </div>
                    </div>
                    <div className="border-r border-white/10">
                      <div className="text-xs text-[#D8CCBF]/80">تخفیف اقساطی</div>
                      <div className="mt-0.5 text-3xl font-bold text-[#FCA5A5]">
                        {formatFa(currentHeroOffer.installmentPercent)}٪
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex gap-1.5">
                    {state.discounts.map((d, idx) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setActiveOfferIdx(idx)}
                        aria-label={`نمایش پیشنهاد ${d.title}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === activeOfferIdx
                            ? 'w-7 bg-[#EAD8B0]'
                            : 'w-2 bg-white/25 hover:bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                  <Link
                    to="/black-friday"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#EAD8B0] hover:underline"
                  >
                    <span>مشاهده شرایط</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Luxury Glass 4-Column Trust Bar */}
          <div className="luxury-glass mt-10 grid grid-cols-2 gap-3 rounded-2xl p-4 sm:grid-cols-4 sm:gap-4">
            {TRUST_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="flex items-center justify-center gap-3 border-l border-[#EAD8B0]/15 px-2 last:border-l-0"
              >
                <img src={pillar.icon} alt="" className="h-7 w-7 shrink-0" />
                <div className="text-right">
                  <div className="text-xs font-bold text-[#F5F0E6]">{pillar.title}</div>
                  <div className="text-xs text-[#D8CCBF]/75">{pillar.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. DISCOUNT CARDS & PERCENTAGE VISUALIZER */}
      <section className="animate-fade-up-delay-1 mt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EAD8B0]">
              <TrendingDown className="h-4 w-4 text-[#C81E32]" />
              درصدهای تخفیف جشنواره بلک فرایدی و روز مادر
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
              شرایط تخفیف نقدی و اقساطی خدمات منتخب
            </h2>
          </div>
          <Link
            to="/black-friday"
            hash="campaign-lead-form"
            className="btn-champagne inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
          >
            <span>جدول کامل و ثبت درخواست مشاوره</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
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

      {/* 3. BLACK FRIDAY LUXURY GIFT & COUNTDOWN SHOWCASE */}
      <section className="mt-14">
        <div className="bf-studio-bg relative overflow-hidden rounded-[2.2rem] p-6 sm:p-10">
          <img
            src="/images/bf/red-ribbon.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 left-6 hidden w-56 opacity-80 drop-shadow-2xl lg:block"
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C81E32]/45 bg-[#C81E32]/20 px-3 py-1 text-xs font-bold text-[#FCA5A5]">
                <Gift className="h-3.5 w-3.5" />
                <span>AVIDA BLACK FRIDAY · ۱ تا ۱۲ آذر ۱۴۰۵</span>
              </div>

              <h2 className="mt-3 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
                شرایط ویژه جشنواره آویدا در گرگان
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D8CCBF]">
                این جشنواره با{' '}
                <strong className="text-[#EAD8B0]">{capacityBadge}</strong> برگزار می‌شود. ثبت
                درخواست مشاوره در سایت گام اول است و رزرو نهایی پس از تماس کارشناسان، معاینه حضوری و
                تأیید کلینیک انجام می‌شود.
              </p>

              <div className="relative mt-5 overflow-hidden rounded-2xl border border-[#EAD8B0]/25">
                <img
                  src="/images/bf/gift-implant-hero.jpg"
                  alt="هدیه بلک فرایدی ایمپلنت و لمینیت آویدا"
                  className="h-44 w-full object-cover object-left"
                  loading="lazy"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-l from-[#121410]/95 via-[#121410]/65 to-transparent"
                />
                <div className="absolute inset-y-0 right-5 flex flex-col justify-center">
                  <span className="text-xs font-semibold text-[#EAD8B0]">تخفیف‌های نقدی جشنواره</span>
                  <div className="mt-1 flex items-baseline gap-3 text-xl font-bold text-white sm:text-2xl">
                    <span>
                      لمینیت <span className="text-3xl text-[#EAD8B0]">۲۵٪</span>
                    </span>
                    <span>·</span>
                    <span>
                      ایمپلنت <span className="text-3xl text-[#EAD8B0]">۲۰٪</span>
                    </span>
                  </div>
                  <span className="mt-1 text-xs text-[#D8CCBF]">
                    همراه با شرایط پرداخت اقساطی (لمینیت ۱۵٪ و ایمپلنت ۱۰٪)
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <CountdownCard />
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMPACT 5-COLUMN SERVICES GRID */}
      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-[#EAD8B0]">خدمات کلینیک دندانپزشکی آویدا</span>
            <h2 className="mt-1 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
              ایمپلنت، زیبایی و درمان‌های عمومی
            </h2>
          </div>
          <Link
            to="/services"
            className="luxury-glass-subtle inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-[#EAD8B0] transition hover:border-[#EAD8B0]/50"
          >
            <span>مشاهده همه خدمات</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {DENTAL_SERVICES.map((service) => (
            <Link
              key={service.id}
              to="/services/$serviceId"
              params={{ serviceId: service.id }}
              className="luxury-glass-subtle group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-[#EAD8B0]/55"
            >
              <div className="relative h-28 w-full overflow-hidden bg-black/50">
                <img
                  src={service.image}
                  alt={service.title}
                  className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#141712] via-transparent to-transparent"
                />
                {service.discountTag && (
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#C81E32] px-2.5 py-0.5 text-xs font-bold text-white shadow-lg">
                    {service.discountTag}
                  </span>
                )}
              </div>

              <div className="relative -mt-5 mr-3.5 flex h-10 w-10 items-center justify-center rounded-full border border-[#EAD8B0]/30 bg-[#141712] p-2 shadow-lg">
                <img src={service.icon} alt="" className="h-5 w-5" />
              </div>

              <div className="flex flex-1 flex-col justify-between p-3.5 pt-2">
                <div>
                  <h3 className="text-sm font-bold text-[#F5F0E6]">{service.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#D8CCBF]/80">
                    {service.shortDesc}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#EAD8B0]">جزئیات خدمت</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#EAD8B0]/25 bg-white/[0.04] text-[#EAD8B0] transition group-hover:bg-[#EAD8B0] group-hover:text-[#141712]">
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. ASYMMETRIC BENTO ROW: BEFORE/AFTER SMILE + LABKHANDYAR */}
      <section className="mt-14 grid gap-5 lg:grid-cols-12">
        <div className="luxury-glass rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#EAD8B0]">خدمات زیبایی دندان</span>
              <h2 className="mt-0.5 text-xl font-bold text-[#F5F0E6]">لمینیت و اصلاح طرح لبخند</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#C81E32] px-3.5 py-1 text-sm font-bold text-white shadow">
                ۲۵٪ نقدی
              </span>
              <span className="rounded-full border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-3.5 py-1 text-sm font-bold text-[#EAD8B0]">
                ۱۵٪ اقساطی
              </span>
            </div>
          </div>

          <BeforeAfterSlider />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#D8CCBF]/80">
              اسلایدر را بکشید تا نمونه تغییر لبخند پیش و پس از درمان را مشاهده کنید.
            </p>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EAD8B0] hover:underline"
            >
              <span>مشاهده گالری کلینیک</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Labkhandyar Luxury Card */}
        <div className="luxury-glass flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
          <div>
            <h2 className="text-center text-lg font-bold text-[#F5F0E6] sm:text-xl">
              <span className="text-[#4CB75A]">لبخندیار</span> — راهنمای مشاوره آویدا
            </h2>

            <div className="mt-5 flex items-center gap-4">
              <img
                src="/images/labkhandyar-avatar-320.webp"
                alt="لبخندیار، دستیار هوشمند آویدا"
                className="animate-float-gentle h-24 w-24 shrink-0 rounded-full object-cover drop-shadow-[0_0_24px_rgba(76,183,90,0.4)]"
              />
              <div className="flex-1 space-y-2">
                <div className="rounded-2xl border border-white/12 bg-black/35 px-3.5 py-2.5 text-xs leading-relaxed text-[#F5F0E6]">
                  سلام! من لبخندیار هستم. چطور می‌تونم کمکتون کنم؟
                </div>
                <div className="rounded-2xl bg-[#2D6A3E]/85 px-3.5 py-2 text-xs font-medium text-white">
                  {activeChip.label}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {LABKHANDYAR_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setActiveChip(chip)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    activeChip.id === chip.id
                      ? 'border border-[#EAD8B0]/60 bg-[#EAD8B0]/20 text-[#EAD8B0]'
                      : 'border border-white/15 bg-black/30 text-[#D8CCBF] hover:bg-white/10'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <p className="mt-3 rounded-2xl border border-white/10 bg-black/35 p-3.5 text-xs leading-relaxed text-[#E5DEC9]">
              {activeChip.reply}
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-labkhandyar'))}
              className="btn-champagne flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>گفتگوی آنلاین و ثبت شماره برای مشاوره</span>
            </button>
            <div className="flex items-center justify-center gap-4 pt-1 text-xs text-[#D8CCBF]/85">
              <a href={CLINIC_INFO.landlineHref} dir="ltr" className="inline-flex items-center gap-1 hover:text-[#EAD8B0]">
                <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
                <span>{CLINIC_INFO.landlineDisplay}</span>
              </a>
              <span>·</span>
              <a href={CLINIC_INFO.mobileHref} dir="ltr" className="inline-flex items-center gap-1 hover:text-[#EAD8B0]">
                <PhoneCall className="h-3.5 w-3.5 text-[#EAD8B0]" />
                <span>{CLINIC_INFO.mobileDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CARE COMMITMENTS MARQUEE (Replaces unverified patient quotes) */}
      <TestimonialsMarquee />
    </main>
  );
};
