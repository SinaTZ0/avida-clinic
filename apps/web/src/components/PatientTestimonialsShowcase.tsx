import React, { useEffect, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpLeft, CheckCircle2, Image as ImageIcon, Star, Video } from 'lucide-react';
import {
  TESTIMONIAL_CATEGORY_LABELS,
  toAparatEmbedUrl,
  useCampaignStore,
} from '../data/campaignStore';

interface ShowcaseReview {
  id: string;
  patientName: string;
  categoryLabel: string;
  title: string;
  fullReview: string;
  briefReview: string;
  score: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  dateFa: string;
}

const DEFAULT_SHOWCASE_REVIEWS: ShowcaseReview[] = [
  {
    id: 'showcase-veneer',
    patientName: 'سارا م.',
    categoryLabel: 'لمینیت و طراحی لبخند',
    title: 'لبخند طبیعی بدون حس مصنوعی یا تراش اضافه',
    fullReview:
      'بزرگ‌ترین نگرانی من قبل از لمینیت این بود که رنگ و فرم دندان‌ها مصنوعی به نظر برسد. در کلینیک آویدا پیش از شروع، تمام جزئیات رنگ، شفافیت لبه و سلامت لثه با حوصله بررسی شد و نتیجه نهایی دقیقاً همان‌قدر طبیعی و هماهنگ با چهره‌ام شد که می‌خواستم.',
    briefReview: 'طراحی لبخند طبیعی، مشاوره بی‌شتاب و هماهنگی عالی رنگ لمینیت با چهره.',
    score: '۵.۰',
    mediaType: 'image',
    mediaUrl: '/images/smile-after-1536.webp',
    dateFa: 'آذر ۱۴۰۵',
  },
  {
    id: 'showcase-implant',
    patientName: 'رضا ح.',
    categoryLabel: 'ایمپلنت دیجیتال',
    title: 'جراحی آرام، بدون درد و پیگیری منظم پس از درمان',
    fullReview:
      'برای کاشت دو پایه ایمپلنت مراجعه کردم و از استرس جراحی خیلی می‌ترسیدم. برخورد آرام پزشک، توضیح دقیق مراحل قبل از کار و بی‌حسی کامل باعث شد کل جلسه بسیار راحت بگذرد. حتی روزهای بعد از جراحی تیم کلینیک تماس گرفتند و روند بهبودم را پیگیری کردند.',
    briefReview: 'کاشت ایمپلنت بدون استرس و درد با پیگیری مستمر تیم کلینیک پس از جراحی.',
    score: '۴.۹',
    mediaType: 'image',
    mediaUrl: '/images/bf/marble-tooth.jpg',
    dateFa: 'آبان ۱۴۰۵',
  },
  {
    id: 'showcase-root',
    patientName: 'نگار ک.',
    categoryLabel: 'درمان ریشه تخصصی',
    title: 'حفظ دندان طبیعی با دقت بالا و محیط کاملاً آرام',
    fullReview:
      'دندان آسیابم درد شبانه شدیدی داشت و فکر می‌کردم باید کشیده شود. پس از بررسی عکس رادیوگرافی، درمان ریشه با دقت و آرامش کامل در یک جلسه انجام شد و دندان طبیعی‌ام حفظ شد. نظم پذیرش و استریل بودن محیط واقعاً حس اطمینان می‌داد.',
    briefReview: 'عصب‌کشی دقیق و آرام با حفظ دندان طبیعی و رعایت کامل بهداشت محیط.',
    score: '۵.۰',
    mediaType: 'image',
    mediaUrl: '/images/bf/dentist-specialist.jpg',
    dateFa: 'آبان ۱۴۰۵',
  },
  {
    id: 'showcase-care',
    patientName: 'امیر پ.',
    categoryLabel: 'مشاوره و طرح درمان شفاف',
    title: 'شفافیت کامل در گزینه‌های درمان و هزینه‌ها پیش از شروع',
    fullReview:
      'چیزی که آویدا را برای من متفاوت کرد شفافیت از همان جلسه اول بود. هم طرح درمان و هم تفاوت پرداخت نقدی و اقساطی کاملاً روشن توضیح داده شد و هیچ عجله‌ای برای تصمیم‌گیری نبود. تجربه پذیرش و فضای کلینیک هم بسیار آرامش‌بخش بود.',
    briefReview: 'طرح درمان روشن، شفافیت کامل در هزینه‌ها و فضای مدرن و آرامش‌بخش.',
    score: '۴.۹',
    mediaType: 'image',
    mediaUrl: '/images/reception-lounge-1672.webp',
    dateFa: 'مهر ۱۴۰۵',
  },
];

const EXPERIENCE_TAGS = [
  'لمینیت سرامیکی',
  'ایمپلنت دیجیتال',
  'مشاوره شفاف',
  'طراحی لبخند طبیعی',
  'درمان ریشه دقیق',
  'بدون درد و شتاب',
  'پیگیری پس از درمان',
  'محیط استریل و آرام',
  'تیم متخصص گرگان',
  'گارانتی درمان ایمپلنت',
];

const SEED_IDS = new Set(['item-1', 'item-2', 'item-3']);
const AUTO_ROTATE_MS = 7000;

const toFaIndex = (n: number) =>
  new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2, useGrouping: false }).format(n);

export const PatientTestimonialsShowcase: React.FC = () => {
  const { state } = useCampaignStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const reviews = useMemo<ShowcaseReview[]>(() => {
    const customFromStore: ShowcaseReview[] = (state.testimonials || [])
      .filter((item) => !SEED_IDS.has(item.id))
      .map((item) => ({
        id: item.id,
        patientName: item.patientName || 'مراجع کلینیک آویدا',
        categoryLabel: TESTIMONIAL_CATEGORY_LABELS[item.category] || 'خدمات تخصصی',
        title: item.title,
        fullReview: item.description,
        briefReview: item.description,
        score: '۵.۰',
        mediaType: item.mediaType,
        mediaUrl:
          item.mediaUrl === '/images/bf/gift-implant-hero.jpg'
            ? '/images/bf/marble-tooth.jpg'
            : item.mediaUrl,
        dateFa: item.createdAtFa || 'آذر ۱۴۰۵',
      }));

    return [...customFromStore, ...DEFAULT_SHOWCASE_REVIEWS].slice(0, 4);
  }, [state.testimonials]);

  const safeIndex = activeIndex < reviews.length ? activeIndex : 0;
  const active = reviews[safeIndex];

  useEffect(() => {
    if (isPaused || reviews.length <= 1 || active?.mediaType === 'video') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % reviews.length);
    }, AUTO_ROTATE_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, reviews.length, active?.mediaType, safeIndex]);

  if (!active) return null;

  return (
    <section
      className="border-b border-[#A8C8B4]/12 py-20 sm:py-24"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {/* Editorial Section Header */}
        <div className="mb-10 grid items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="editorial-eyebrow">( ۰۵ · تجربه مراجعان )</span>
            <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[#F2EFE9] sm:text-4xl">
              نتیجه واقعی و صدای مراجعان آویـدا
            </h2>
          </div>
          <div className="flex flex-col items-start justify-between gap-4 lg:col-span-5 lg:items-end">
            <p className="max-w-md text-xs leading-relaxed text-[#8D9B93] sm:text-sm lg:text-left">
              مرور تجربه درمان، تصویر یا ویدیوی نتیجه مراجعان کلینیک دندانپزشکی آویدا در گرگان — با
              امتیاز و جزئیات هر درمان.
            </p>
            <Link
              to="/testimonials"
              className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium"
            >
              <span>مشاهده همه نظرات و ویدیوها</span>
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Unified Showcase Frame (Main Stage + Tag Strip + Integrated 4-Tab Selector) */}
        <div className="emerald-beam-top overflow-hidden rounded-2xl border border-[#4CB75A]/24 bg-[#07110C] shadow-[0_24px_70px_rgba(0,0,0,0.5),0_0_60px_rgba(32,140,76,0.1)]">
          {/* Top Bar: Active Index + Category & Interactive Pagination Dots */}
          <div className="flex items-center justify-between gap-4 border-b border-[#4CB75A]/16 bg-[#091911]/90 px-5 py-3.5 sm:px-7">
            <div className="flex items-center gap-2.5 text-[11px] font-semibold tracking-wider text-[#8D9B93]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4CB75A] shadow-[0_0_8px_#4CB75A]" />
              <span className="tabular-nums text-[#F2EFE9]">
                تجربه {toFaIndex(safeIndex + 1)} / {toFaIndex(reviews.length)}
              </span>
              <span aria-hidden="true" className="text-[#606E66]">
                ·
              </span>
              <span className="truncate text-[#8D9B93]">{active.categoryLabel}</span>
            </div>

            <div className="flex items-center gap-2" role="tablist" aria-label="انتخاب تجربه مراجع">
              {reviews.map((item, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`مشاهده نظر ${item.patientName}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isSelected
                        ? 'w-6 bg-[#4CB75A] shadow-[0_0_10px_rgba(76,183,90,0.65)]'
                        : 'w-2 bg-[#A8C8B4]/25 hover:bg-[#A8C8B4]/55'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Main Split Body: Full Review (RTL Right) + Patient Result Photo/Video (RTL Left) */}
          <div key={active.id} className="grid animate-fade-up lg:grid-cols-12">
            {/* Full Review Column */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:border-l lg:border-[#A8C8B4]/12 lg:p-10">
              <div>
                {/* Rating & Verified Meta */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#4CB75A]/30 bg-[#0B2316] px-3 py-1 shadow-[0_0_16px_rgba(76,183,90,0.16)]">
                    <div className="flex items-center gap-0.5 text-[#4CB75A]" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star key={starIdx} className="h-3 w-3 fill-current" />
                      ))}
                    </div>
                    <span className="tabular-nums text-[11px] font-bold text-[#F2EFE9]">
                      {active.score}
                    </span>
                    <span className="text-[10px] text-[#606E66]">از ۵</span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[#606E66]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#4CB75A]" />
                    <span>مراجع تاییدشده · {active.dateFa}</span>
                  </span>
                </div>

                {/* Review Headline & Full Quote */}
                <h3 className="mt-6 text-xl font-bold leading-snug text-[#F2EFE9] sm:text-2xl">
                  «{active.title}»
                </h3>

                <p className="mt-4 text-sm leading-8 text-[#A8B8AE] sm:text-[15px]">
                  {active.fullReview}
                </p>
              </div>

              {/* Attribution Footer */}
              <div className="mt-8 flex items-center justify-between border-t border-[#A8C8B4]/12 pt-5">
                <div>
                  <div className="text-sm font-bold text-[#F2EFE9]">{active.patientName}</div>
                  <div className="mt-0.5 text-[11px] text-[#606E66]">
                    {active.categoryLabel} · کلینیک آویـدا گرگان
                  </div>
                </div>
                <Link
                  to="/testimonials"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8D9B93] transition-colors hover:text-[#4CB75A]"
                >
                  <span>آرشیو تجربه‌ها</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Patient Result Photo / Video Column */}
            <div className="flex items-center border-t border-[#A8C8B4]/12 bg-[#060908] p-5 sm:p-7 lg:col-span-6 lg:border-t-0 lg:p-8">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#A8C8B4]/16 bg-[#0B1410]">
                {active.mediaType === 'video' ? (
                  active.mediaUrl.includes('aparat.com') || active.mediaUrl.includes('youtube.com') ? (
                    <iframe
                      src={toAparatEmbedUrl(active.mediaUrl)}
                      title={active.title}
                      className="h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={active.mediaUrl}
                      controls
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  )
                ) : (
                  <>
                    <img
                      src={active.mediaUrl}
                      alt={active.title}
                      className="h-full w-full object-cover object-center opacity-90 contrast-[1.04]"
                      loading="lazy"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060807]/75 via-transparent to-[#060807]/25"
                    />
                  </>
                )}

                {/* Media Corner Tag */}
                <div className="pointer-events-none absolute right-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#A8C8B4]/20 bg-[#060807]/75 px-3 py-1 text-[11px] font-medium text-[#F2EFE9] backdrop-blur-md">
                  {active.mediaType === 'video' ? (
                    <>
                      <Video className="h-3 w-3 text-[#4CB75A]" />
                      <span>ویدیوی تجربه مراجع</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-3 w-3 text-[#4CB75A]" />
                      <span>نتیجه درمان مراجع</span>
                    </>
                  )}
                </div>

                {active.mediaType === 'image' && (
                  <div className="pointer-events-none absolute bottom-3.5 right-3.5 left-3.5 flex items-center justify-between text-[11px] text-[#E5E7E6]/85">
                    <span>{active.categoryLabel}</span>
                    <span className="tabular-nums text-[#A8B8AE]">{active.dateFa}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Infinite Highlight Pill Strip (Inside Frame) */}
          <div
            dir="ltr"
            className="overflow-hidden border-y border-[#A8C8B4]/12 bg-[#08100C]/70 py-3.5"
          >
            <div
              className="flex w-max will-change-transform"
              style={{ animation: 'marqueeGlide 36s linear infinite' }}
            >
              {[0, 1].map((half) => (
                <div
                  key={half}
                  aria-hidden={half === 1}
                  className="flex shrink-0 items-center gap-2.5 pr-2.5"
                >
                  {[...EXPERIENCE_TAGS, ...EXPERIENCE_TAGS].map((tag, i) => (
                    <span
                      key={`${half}-${tag}-${i}`}
                      dir="rtl"
                      className="shrink-0 whitespace-nowrap rounded-full border border-[#A8C8B4]/16 bg-[#060807]/85 px-3.5 py-1 text-[11px] font-medium text-[#8D9B93]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Integrated 4-Item Hairline-Divided Selector Bar */}
          <div className="grid grid-cols-1 divide-y divide-[#A8C8B4]/12 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-x-reverse lg:divide-y-0">
            {reviews.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isSelected}
                  className={`group relative flex flex-col justify-between px-5 py-5 text-right transition-colors duration-300 ${
                    isSelected
                      ? 'bg-[#0E291B]/85'
                      : 'bg-[#07100B] hover:bg-[#0B1E14]'
                  }`}
                >
                  {/* Top Active Accent Line */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300 ${
                      isSelected
                        ? 'bg-[#4CB75A] opacity-100 shadow-[0_0_14px_rgba(76,183,90,0.9)]'
                        : 'bg-[#4CB75A]/35 opacity-0 group-hover:opacity-100'
                    }`}
                  />

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`tabular-nums text-[11px] font-semibold ${
                          isSelected ? 'text-[#4CB75A]' : 'text-[#606E66]'
                        }`}
                      >
                        {toFaIndex(idx + 1)} · {item.patientName}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-[11px] font-bold text-[#F2EFE9]">
                        <Star className="h-3 w-3 fill-[#4CB75A] text-[#4CB75A]" />
                        <span>{item.score}</span>
                      </span>
                    </div>

                    <p
                      className={`mt-2.5 line-clamp-2 text-xs leading-relaxed transition-colors ${
                        isSelected
                          ? 'text-[#E5E7E6]'
                          : 'text-[#8D9B93] group-hover:text-[#B5C2BA]'
                      }`}
                    >
                      {item.briefReview}
                    </p>
                  </div>

                  <div className="mt-3.5 text-[10px] font-medium text-[#606E66]">
                    {item.categoryLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
