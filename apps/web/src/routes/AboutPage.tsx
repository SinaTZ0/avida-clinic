import React from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpLeft, PhoneCall } from 'lucide-react';
import { CARE_COMMITMENTS, CLINIC_INFO, TRUST_PILLARS } from '../data/clinic';

export const AboutPage: React.FC = () => {
  return (
    <main className="w-full pb-16">
      {/* Split Editorial Header */}
      <section className="border-b border-[#A8C8B4]/12 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="editorial-eyebrow">( درباره {CLINIC_INFO.fullName} )</span>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-[#F2EFE9] sm:text-5xl">
              {CLINIC_INFO.tagline}
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-[#8D9B93] sm:text-base">
              در کلینیک دندانپزشکی آویدا در گرگان، باور ما بر این است که هر درمان موفق از یک مشاوره
              دقیق و تصمیم‌گیری آگاهانه آغاز می‌شود. تمرکز ما در ارائه خدمات ایمپلنت، زیبایی و
              درمان‌های عمومی دندانپزشکی، توضیح شفاف گزینه‌های درمان پیش از شروع و همراهی و پیگیری
              مستمر وضعیت مراجعان پس از پایان درمان است.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/black-friday"
                hash="campaign-lead-form"
                className="btn-bone inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold"
              >
                <span>ثبت درخواست مشاوره</span>
                <ArrowUpLeft className="h-3.5 w-3.5" />
              </Link>
              <a
                href={CLINIC_INFO.landlineHref}
                dir="ltr"
                className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-medium tabular-nums"
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
                <span>{CLINIC_INFO.landlineDisplay}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#A8C8B4]/14 bg-[#09120E]">
              <img
                src="/images/bf/dentist-specialist.jpg"
                alt="کلینیک دندانپزشکی آویدا گرگان"
                className="aspect-[16/11] w-full object-cover opacity-90 saturate-[0.85]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Trust Pillars Band */}
      <section className="border-b border-[#A8C8B4]/12 bg-[#09120E]/55">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-y divide-[#A8C8B4]/10 sm:grid-cols-4 sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
          {TRUST_PILLARS.map((item) => (
            <div key={item.title} className="px-5 py-7 sm:px-6">
              <div className="text-sm font-bold text-[#F2EFE9]">{item.title}</div>
              <div className="mt-1.5 text-xs text-[#8D9B93]">{item.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Ruled Care Commitments Ledger */}
      <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-6">
        <div className="mb-10">
          <span className="editorial-eyebrow">( رویکرد درمانی ما )</span>
          <h2 className="mt-2.5 text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
            همراهی با مراجع از مشاوره تا پیگیری پس از درمان
          </h2>
        </div>

        <div className="divide-y divide-[#A8C8B4]/12 border-y border-[#A8C8B4]/12">
          {CARE_COMMITMENTS.map((c) => (
            <article key={c.title} className="grid gap-4 py-7 sm:grid-cols-12">
              <div className="text-xs font-semibold text-[#4CB75A] sm:col-span-3">{c.step}</div>
              <h3 className="text-lg font-bold text-[#F2EFE9] sm:col-span-4">{c.title}</h3>
              <p className="text-xs leading-relaxed text-[#8D9B93] sm:col-span-5">{c.desc}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};
