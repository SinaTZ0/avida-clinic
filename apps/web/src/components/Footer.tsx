import React from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, PhoneCall, Clock, Gift } from 'lucide-react';
import { AvidaLogo } from './AvidaLogo';
import { CAMPAIGN_CONFIG, CLINIC_INFO } from '../data/clinic';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-[#EAD8B0]/15 bg-[#0A0E0C]/70 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 pt-12">
        <div className="luxury-glass relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <img
            src="/images/reception-lounge-1672.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
            loading="lazy"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#121511]/95 via-[#121511]/85 to-[#121511]/60"
          />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#EAD8B0]/35 bg-black/40 px-3 py-1 text-xs font-semibold text-[#EAD8B0]">
                <Gift className="h-3.5 w-3.5 text-[#C81E32]" />
                جشنواره بلک فرایدی و روز مادر · {CAMPAIGN_CONFIG.dateLabelFa}
              </span>
              <h2 className="mt-3 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
                آماده برای لبخندی سالم‌تر و طبیعی‌تر؟
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D8CCBF]">
                از تخفیف‌های ویژه ایمپلنت (تا ۲۰٪) و لمینیت (تا ۲۵٪) با شرایط نقدی و اقساطی بهره‌مند شوید.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/black-friday"
                  hash="consultation"
                  className="btn-champagne inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
                >
                  <span>رزرو مشاوره رایگان</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  to="/services"
                  className="luxury-glass-subtle inline-flex items-center rounded-full px-5 py-2.5 text-sm font-medium text-[#F5F0E6] transition hover:border-[#EAD8B0]/50"
                >
                  مشاهده خدمات کلینیک
                </Link>
              </div>
            </div>

            <div className="shrink-0 rounded-2xl border border-[#EAD8B0]/30 bg-black/45 p-5 text-[#F5F0E6] shadow-2xl backdrop-blur-md sm:min-w-[280px]">
              <div className="text-xs font-semibold text-[#EAD8B0]">تماس مستقیم با پذیرش</div>
              <a
                href={CLINIC_INFO.phoneHref}
                dir="ltr"
                className="mt-2 flex items-center gap-2 text-xl font-bold tracking-tight text-white hover:text-[#EAD8B0]"
              >
                <PhoneCall className="h-5 w-5 text-[#4CB75A]" />
                <span>{CLINIC_INFO.phoneDisplay}</span>
              </a>
              <div className="mt-3 flex items-center gap-1.5 border-t border-white/10 pt-3 text-xs text-[#D8CCBF]/80">
                <Clock className="h-3.5 w-3.5 text-[#EAD8B0]" />
                <span>{CLINIC_INFO.hoursLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#D8CCBF]/75 sm:flex-row">
        <div className="flex items-center gap-3">
          <AvidaLogo size={24} showText={false} />
          <span>{CLINIC_INFO.fullName} · {CLINIC_INFO.tagline}</span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/" className="hover:text-[#EAD8B0]">صفحه اصلی</Link>
          <Link to="/black-friday" className="hover:text-[#EAD8B0]">جشنواره بلک فرایدی</Link>
          <Link to="/services" className="hover:text-[#EAD8B0]">خدمات</Link>
          <Link to="/gallery" className="hover:text-[#EAD8B0]">نمونه‌کارها</Link>
          <Link to="/about" className="hover:text-[#EAD8B0]">درباره ما</Link>
          <Link to="/contact" className="hover:text-[#EAD8B0]">تماس و نوبت‌دهی</Link>
          <Link to="/privacy" className="hover:text-[#EAD8B0]">حریم خصوصی</Link>
        </div>
      </div>
    </footer>
  );
};
