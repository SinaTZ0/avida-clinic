import React from 'react';
import { CLINIC_INFO, TRUST_PILLARS } from '../data/clinic';

export const AboutPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-8">
      <div className="luxury-glass grid items-center gap-8 rounded-[2rem] p-6 sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="text-xs font-semibold text-[#EAD8B0]">درباره کلینیک آویدا</span>
          <h1 className="mt-2 text-3xl font-bold text-[#F5F0E6] sm:text-4xl">
            {CLINIC_INFO.tagline}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#D8CCBF]">
            کلینیک دندانپزشکی آویدا با تکیه بر تیم متخصص، تجهیزات مدرن و رعایت دقیق استانداردهای
            استریلیزاسیون، تجربه‌ای آرام و شفاف از درمان‌های تخصصی و زیبایی دندان ارائه می‌دهد.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {TRUST_PILLARS.map((item) => (
              <div key={item.title} className="rounded-2xl border border-[#EAD8B0]/15 bg-black/35 p-3.5">
                <img src={item.icon} alt="" className="h-6 w-6" />
                <div className="mt-2 text-xs font-bold text-[#F5F0E6]">{item.title}</div>
                <div className="mt-0.5 text-[11px] text-[#D8CCBF]/75">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-6">
          <img
            src="/images/bf/dentist-specialist.jpg"
            alt="تیم تخصصی کلینیک آویدا"
            className="aspect-[16/11] w-full rounded-3xl border border-[#EAD8B0]/20 object-cover"
          />
        </div>
      </div>
    </main>
  );
};
