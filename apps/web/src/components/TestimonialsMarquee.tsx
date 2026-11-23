import React, { useState } from 'react';
import { Star, Quote, CheckCircle2, Pause, Play } from 'lucide-react';

interface ReviewItem {
  name: string;
  treatment: string;
  date: string;
  quote: string;
  discountUsed?: string;
}

const REVIEWS: ReviewItem[] = [
  {
    name: 'سارا محمدی',
    treatment: 'لمینیت سرامیکی ۸ واحد',
    date: 'آذر ۱۴۰۵',
    quote: 'همه مراحل از مشاوره تا طراحی لبخند کاملاً شفاف و با حوصله انجام شد. رنگ و فرم دندان‌ها دقیقاً طبیعی شد و اصلاً حالت مصنوعی ندارد.',
    discountUsed: '۲۵٪ تخفیف بلک فرایدی',
  },
  {
    name: 'امیرحسین کاظمی',
    treatment: 'ایمپلنت و روکش زیرکونیا',
    date: 'آبان ۱۴۰۵',
    quote: 'محیط آرام کلینیک آویدا و پیگیری دقیق بعد از جراحی باعث شد هیچ دردی حس نکنم. شرایط اقساطی هم واقعاً کمک‌کننده بود.',
    discountUsed: '۲۰٪ تخفیف ایمپلنت',
  },
  {
    name: 'نیلوفر رضایی',
    treatment: 'اصلاح طرح لبخند و کامپوزیت',
    date: 'آبان ۱۴۰۵',
    quote: 'نوبت‌دهی بسیار منظم، برخورد حرفه‌ای تیم پذیرش و توضیح کامل گزینه‌های درمان قبل از شروع کار. از نتیجه‌ام فوق‌العاده راضی‌ام.',
  },
  {
    name: 'مهدی شریفی',
    treatment: 'کاشت ۲ واحد پایه ایمپلنت',
    date: 'مهر ۱۴۰۵',
    quote: 'قبل از مراجعه خیلی استرس جراحی ایمپلنت داشتم اما در کمتر از ۴۰ دقیقه بدون درد انجام شد و ضمانت کتبی هم تحویل گرفتم.',
    discountUsed: '۲۰٪ تخفیف نقدی',
  },
  {
    name: 'الهام نادری',
    treatment: 'لمینیت دندان‌های جلو',
    date: 'آذر ۱۴۰۵',
    quote: 'از طریق جشنواره بلک فرایدی نوبت مشاوره رایگان گرفتم. هم مشاوره بسیار صادقانه بود و هم ۲۵ درصد تخفیف واقعی روی فاکتور اعمال شد.',
    discountUsed: '۲۵٪ تخفیف بلک فرایدی',
  },
  {
    name: 'دانیال کریمی',
    treatment: 'درمان ریشه و روکش',
    date: 'مهر ۱۴۰۵',
    quote: 'تجهیزات مدرن و استریل بودن کامل اتاق درمان از همان لحظه ورود مشخص است. بهترین تجربه دندانپزشکی من تا امروز.',
  },
];

export const TestimonialsMarquee: React.FC = () => {
  const [paused, setPaused] = useState(false);

  // Duplicate list for seamless infinite loop
  const track = [...REVIEWS, ...REVIEWS];

  return (
    <section className="mt-16 overflow-hidden">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EAD8B0]">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#4CB75A]" />
            تجربه واقعی مراجعین
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
            رضایت همراهان کلینیک آویدا
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="luxury-glass-subtle inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#EAD8B0] transition hover:border-[#EAD8B0]/50"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{paused ? 'ادامه حرکت نظرات' : 'توقف حرکت'}</span>
        </button>
      </div>

      {/* Continuous Animated Marquee Track */}
      <div
        className="relative"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Left/Right soft fade masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#0D1712] to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#0D1712] to-transparent sm:w-20"
        />

        <div
          dir="ltr"
          className="flex w-max gap-4 py-2"
          style={{
            animation: 'marqueeGlide 42s linear infinite',
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {track.map((item, idx) => (
            <article
              key={`${item.name}-${idx}`}
              dir="rtl"
              className="luxury-glass-subtle group flex w-[310px] shrink-0 flex-col justify-between rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#EAD8B0]/55 sm:w-[350px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Quote className="h-5 w-5 text-[#EAD8B0]/45 transition group-hover:text-[#EAD8B0]" />
                  {item.discountUsed && (
                    <span className="rounded-full bg-[#C81E32]/25 border border-[#C81E32]/50 px-2.5 py-0.5 text-[10px] font-bold text-[#FCA5A5]">
                      {item.discountUsed}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#E5DEC9]">«{item.quote}»</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#F5F0E6]">
                    <span>{item.name}</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#4CB75A]" />
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#D8CCBF]/75">
                    {item.treatment} · {item.date}
                  </div>
                </div>

                <div className="flex items-center gap-0.5 text-[#EAD8B0]" aria-label="۵ از ۵">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
