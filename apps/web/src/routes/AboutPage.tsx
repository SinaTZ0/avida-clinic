import React from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, PhoneCall } from 'lucide-react';
import { CARE_COMMITMENTS, CLINIC_INFO, TRUST_PILLARS } from '../data/clinic';

export const AboutPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-14 pt-8">
      <section className="luxury-glass grid items-center gap-8 rounded-[2rem] p-6 sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="text-xs font-semibold text-[#EAD8B0]">
            درباره {CLINIC_INFO.fullName} ({CLINIC_INFO.city})
          </span>
          <h1 className="mt-2 text-3xl font-bold text-[#F5F0E6] sm:text-4xl">
            {CLINIC_INFO.tagline}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#D8CCBF] sm:text-base">
            در کلینیک دندانپزشکی آویدا در گرگان، باور ما بر این است که هر درمان موفق از یک مشاوره
            دقیق و تصمیم‌گیری آگاهانه آغاز می‌شود. تمرکز ما در ارائه خدمات ایمپلنت، زیبایی و
            درمان‌های عمومی دندانپزشکی، توضیح شفاف گزینه‌های درمان پیش از شروع و همراهی و پیگیری
            مستمر وضعیت مراجعان پس از پایان درمان است.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {TRUST_PILLARS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#EAD8B0]/15 bg-black/35 p-3.5"
              >
                <img src={item.icon} alt="" className="h-6 w-6" />
                <div className="mt-2 text-xs font-bold text-[#F5F0E6]">{item.title}</div>
                <div className="mt-0.5 text-xs text-[#D8CCBF]/75">{item.sub}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/black-friday"
              hash="campaign-lead-form"
              className="btn-champagne inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
            >
              <span>ثبت درخواست مشاوره</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
            <a
              href={CLINIC_INFO.landlineHref}
              dir="ltr"
              className="luxury-glass-subtle inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold text-[#EAD8B0]"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
              <span>{CLINIC_INFO.landlineDisplay}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <img
            src="/images/bf/dentist-specialist.jpg"
            alt="کلینیک دندانپزشکی آویدا گرگان"
            className="aspect-[16/11] w-full rounded-3xl border border-[#EAD8B0]/20 object-cover"
          />
        </div>
      </section>

      {/* Care Commitments */}
      <section className="mt-12">
        <div className="mb-6">
          <span className="text-xs font-semibold text-[#EAD8B0]">رویکرد درمانی ما</span>
          <h2 className="mt-1 text-2xl font-bold text-[#F5F0E6]">
            همراهی با مراجع از مشاوره تا پیگیری پس از درمان
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {CARE_COMMITMENTS.map((c) => (
            <article key={c.title} className="luxury-glass-subtle rounded-3xl p-6">
              <span className="inline-block rounded-full border border-[#EAD8B0]/30 bg-black/35 px-3 py-1 text-xs font-semibold text-[#EAD8B0]">
                {c.step}
              </span>
              <h3 className="mt-3 text-lg font-bold text-[#F5F0E6]">{c.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#D8CCBF]/90">{c.desc}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};
