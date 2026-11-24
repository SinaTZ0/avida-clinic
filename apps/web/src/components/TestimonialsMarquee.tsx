import React, { useState } from 'react';
import { CheckCircle2, Pause, Play, ShieldCheck } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinic';

interface CarePillarItem {
  stage: string;
  title: string;
  focus: string;
  description: string;
}

const CARE_PILLARS: CarePillarItem[] = [
  {
    stage: 'گام اول · پیش از درمان',
    title: 'مشاوره و تصمیم‌گیری آگاهانه',
    focus: 'توضیح شفاف طرح درمان',
    description:
      'پیش از آغاز هر درمانی، وضعیت دندان‌ها و لثه بررسی می‌شود و گزینه‌های مناسب درمانی همراه با شرایط پرداخت نقدی و اقساطی به صورت روشن توضیح داده می‌شود.',
  },
  {
    stage: 'گام دوم · ایمپلنت دندان',
    title: 'ارزیابی دقیق و کاشت اصولی',
    focus: 'پایه ایمپلنت و روکش',
    description:
      'انتخاب نوع پایه ایمپلنت بر اساس وضعیت استخوان فک در معاینه حضوری انجام می‌شود و مراحل جراحی و پروتز با رعایت کامل اصول استریلیزاسیون پیش می‌رود.',
  },
  {
    stage: 'گام سوم · خدمات زیبایی و لمینیت',
    title: 'طراحی لبخند هماهنگ با چهره',
    focus: 'حفظ سلامت بافت دندان',
    description:
      'در خدمات زیبایی و لمینیت، اولویت با حفظ سلامت مینا و لثه و دستیابی به فرمی طبیعی و متناسب با چهره هر مراجع است.',
  },
  {
    stage: 'گام چهارم · درمان‌های عمومی',
    title: 'تشخیص به‌موقع و حفظ دندان طبیعی',
    focus: 'ترمیم، درمان ریشه و جراحی',
    description:
      'درمان‌های عمومی و ریشه با هدف حفظ ساختار دندان طبیعی و جلوگیری از پیشرفت آسیب‌های دندانی انجام می‌شوند.',
  },
  {
    stage: 'گام پنجم · پس از درمان',
    title: 'همراهی و پیگیری مستمر بعد از درمان',
    focus: 'پاسخگویی و مراقبت دوره‌ای',
    description:
      'همراهی با مراجع پس از پایان جلسه درمان ادامه دارد؛ تیم کلینیک آویدا گرگان وضعیت بهبود و مراقبت‌های پس از درمان را پیگیری می‌کند.',
  },
];

export const TestimonialsMarquee: React.FC = () => {
  const [paused, setPaused] = useState(false);

  const track = [...CARE_PILLARS, ...CARE_PILLARS];

  return (
    <section className="mt-16 overflow-hidden">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EAD8B0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4CB75A]" />
            {CLINIC_INFO.tagline}
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
            مسیر همراهی با مراجعان در کلینیک آویدا ({CLINIC_INFO.city})
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="luxury-glass-subtle inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#EAD8B0] transition hover:border-[#EAD8B0]/50"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{paused ? 'ادامه حرکت' : 'توقف حرکت'}</span>
        </button>
      </div>

      <div
        className="relative"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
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
            animation: 'marqueeGlide 45s linear infinite',
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {track.map((item, idx) => (
            <article
              key={`${item.title}-${idx}`}
              dir="rtl"
              className="luxury-glass-subtle group flex w-[310px] shrink-0 flex-col justify-between rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#EAD8B0]/55 sm:w-[350px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EAD8B0]">
                    <ShieldCheck className="h-4 w-4 text-[#4CB75A]" />
                    {item.stage}
                  </span>
                  <span className="rounded-full border border-[#EAD8B0]/25 bg-black/35 px-2.5 py-0.5 text-xs font-medium text-[#EAD8B0]">
                    {item.focus}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-[#F5F0E6]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#E5DEC9]">{item.description}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-[#D8CCBF]/80">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4CB75A]" />
                  <span>{CLINIC_INFO.fullName}</span>
                </span>
                <span>{CLINIC_INFO.city}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
