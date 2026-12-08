import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinic';

interface CarePillarItem {
  num: string;
  stage: string;
  title: string;
  focus: string;
  description: string;
}

const CARE_PILLARS: CarePillarItem[] = [
  {
    num: '۰۱',
    stage: 'پیش از درمان',
    title: 'مشاوره و تصمیم‌گیری آگاهانه',
    focus: 'توضیح شفاف طرح درمان',
    description:
      'پیش از آغاز هر درمانی، وضعیت دندان‌ها و لثه بررسی می‌شود و گزینه‌های مناسب همراه با شرایط پرداخت نقدی و اقساطی به صورت روشن توضیح داده می‌شود.',
  },
  {
    num: '۰۲',
    stage: 'ایمپلنت دندان',
    title: 'ارزیابی دقیق و کاشت اصولی',
    focus: 'پایه ایمپلنت و روکش',
    description:
      'انتخاب نوع پایه ایمپلنت بر اساس وضعیت استخوان فک در معاینه حضوری انجام می‌شود و مراحل جراحی و پروتز با رعایت کامل اصول استریلیزاسیون پیش می‌رود.',
  },
  {
    num: '۰۳',
    stage: 'زیبایی و لمینیت',
    title: 'طراحی لبخند هماهنگ با چهره',
    focus: 'حفظ سلامت بافت دندان',
    description:
      'در خدمات زیبایی و لمینیت، اولویت با حفظ سلامت مینا و لثه و دستیابی به فرمی طبیعی و متناسب با چهره هر مراجع است.',
  },
  {
    num: '۰۴',
    stage: 'درمان‌های عمومی',
    title: 'تشخیص به‌موقع و حفظ دندان طبیعی',
    focus: 'ترمیم، درمان ریشه و جراحی',
    description:
      'درمان‌های عمومی و ریشه با هدف حفظ ساختار دندان طبیعی و جلوگیری از پیشرفت آسیب‌های دندانی انجام می‌شوند.',
  },
  {
    num: '۰۵',
    stage: 'پس از درمان',
    title: 'همراهی و پیگیری مستمر',
    focus: 'پاسخگویی و مراقبت دوره‌ای',
    description:
      'همراهی با مراجع پس از پایان جلسه درمان ادامه دارد؛ تیم کلینیک آویدا گرگان وضعیت بهبود و مراقبت‌های پس از درمان را پیگیری می‌کند.',
  },
];

export const TestimonialsMarquee: React.FC = () => {
  const [paused, setPaused] = useState(false);

  return (
    <section className="overflow-hidden py-20 sm:py-24">
      <div className="mx-auto mb-10 flex max-w-6xl flex-wrap items-end justify-between gap-4 px-5 sm:px-6">
        <div>
          <span className="editorial-eyebrow">( ۰۶ · مسیر همراهی با مراجعان )</span>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:text-3xl">
            از اولین مشاوره تا پیگیری پس از درمان
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{paused ? 'ادامه حرکت' : 'توقف حرکت'}</span>
        </button>
      </div>

      <div
        dir="ltr"
        className="emerald-beam-top relative overflow-hidden border-y border-[#4CB75A]/20 bg-[#07130D]/75"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#060807] to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#060807] to-transparent sm:w-24"
        />

        <div
          className="flex w-max will-change-transform"
          style={{
            animation: 'marqueeGlide 65s linear infinite',
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {[0, 1].map((half) => (
            <div key={half} aria-hidden={half === 1} className="flex shrink-0">
              {[...CARE_PILLARS, ...CARE_PILLARS].map((item, idx) => (
                <article
                  key={`${half}-${item.title}-${idx}`}
                  dir="rtl"
                  className="flex w-[320px] shrink-0 flex-col justify-between border-r border-[#A8C8B4]/12 px-7 py-8 transition-colors hover:bg-[#0E1E17]/45 sm:w-[370px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="tabular-nums font-semibold text-[#4CB75A]">{item.num}</span>
                      <span className="text-[#606E66]">{item.stage}</span>
                    </div>

                    <h3 className="mt-4 text-base font-bold text-[#F2EFE9]">{item.title}</h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#8D9B93]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#A8C8B4]/10 pt-3.5 text-xs text-[#606E66]">
                    <span>{item.focus}</span>
                    <span>{CLINIC_INFO.city}</span>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
