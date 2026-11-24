import React from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, PhoneCall, MapPin, Gift, Instagram } from 'lucide-react';
import { AvidaLogo } from './AvidaLogo';
import { CAMPAIGN_CONFIG, CLINIC_INFO } from '../data/clinic';
import { useCampaignStore } from '../data/campaignStore';

export const Footer: React.FC = () => {
  const { isCapacityFull } = useCampaignStore();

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
                {CLINIC_INFO.tagline}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D8CCBF]">
                بهره‌مندی از تخفیف‌های جشنواره بلک فرایدی برای خدمات ایمپلنت (۲۰٪ نقدی / ۱۰٪
                اقساطی) و لمینیت (۲۵٪ نقدی / ۱۵٪ اقساطی) با مشاوره، تصمیم‌گیری آگاهانه و پیگیری پس
                از درمان در گرگان.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/black-friday"
                  hash="campaign-lead-form"
                  className="btn-champagne inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
                >
                  <span>{isCapacityFull ? 'مشاهده جزئیات جشنواره' : 'ثبت درخواست مشاوره رایگان'}</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  to="/services"
                  className="luxury-glass-subtle inline-flex items-center rounded-full px-5 py-2.5 text-sm font-medium text-[#F5F0E6] transition hover:border-[#EAD8B0]/50"
                >
                  مشاهده خدمات کلینیک
                </Link>
              </div>
              <p className="mt-3 text-xs text-[#D8CCBF]/75">
                توجه: ثبت درخواست مشاوره به معنای رزرو قطعی نوبت یا ظرفیت نیست؛ رزرو نهایی پس از
                تماس و تأیید کلینیک انجام می‌شود.
              </p>
            </div>

            {/* Verified Gorgan Contact Card */}
            <div className="shrink-0 rounded-2xl border border-[#EAD8B0]/30 bg-black/45 p-5 text-[#F5F0E6] shadow-2xl backdrop-blur-md sm:min-w-[295px]">
              <div className="text-xs font-semibold text-[#EAD8B0]">
                راه‌های ارتباطی کلینیک آویدا ({CLINIC_INFO.city})
              </div>

              <div className="mt-3 space-y-2">
                <a
                  href={CLINIC_INFO.landlineHref}
                  dir="ltr"
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-base font-bold text-white transition hover:border-[#EAD8B0]/45 hover:text-[#EAD8B0]"
                >
                  <span className="inline-flex items-center gap-2">
                    <PhoneCall className="h-4 w-4 text-[#4CB75A]" />
                    <span>{CLINIC_INFO.landlineDisplay}</span>
                  </span>
                  <span className="text-xs font-normal text-[#D8CCBF]/80">تلفن ثابت</span>
                </a>

                <a
                  href={CLINIC_INFO.mobileHref}
                  dir="ltr"
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-base font-bold text-white transition hover:border-[#EAD8B0]/45 hover:text-[#EAD8B0]"
                >
                  <span className="inline-flex items-center gap-2">
                    <PhoneCall className="h-4 w-4 text-[#EAD8B0]" />
                    <span>{CLINIC_INFO.mobileDisplay}</span>
                  </span>
                  <span className="text-xs font-normal text-[#D8CCBF]/80">موبایل مشاوره</span>
                </a>
              </div>

              <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-xs text-[#D8CCBF]/85">
                <div className="flex items-start gap-1.5 leading-relaxed">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EAD8B0]" />
                  <span>{CLINIC_INFO.address}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[#EAD8B0]">{CLINIC_INFO.hoursLabel}</span>
                  <a
                    href={CLINIC_INFO.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    dir="ltr"
                    className="inline-flex items-center gap-1 text-[#EAD8B0] hover:underline"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    <span>@{CLINIC_INFO.instagramHandle}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#D8CCBF]/75 sm:flex-row">
        <div className="flex items-center gap-3">
          <AvidaLogo size={24} showText={false} />
          <span>
            {CLINIC_INFO.fullName} ({CLINIC_INFO.city}) · {CLINIC_INFO.tagline}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/" className="hover:text-[#EAD8B0]">صفحه اصلی</Link>
          <Link to="/black-friday" className="hover:text-[#EAD8B0]">جشنواره بلک فرایدی</Link>
          <Link to="/services" className="hover:text-[#EAD8B0]">خدمات</Link>
          <Link to="/testimonials" className="hover:text-[#EAD8B0]">نظرات مراجعین</Link>
          <Link to="/gallery" className="hover:text-[#EAD8B0]">نمونه‌کارها</Link>
          <Link to="/about" className="hover:text-[#EAD8B0]">درباره ما</Link>
          <Link to="/contact-us" className="hover:text-[#EAD8B0]">تماس با ما</Link>
          <Link to="/privacy" className="hover:text-[#EAD8B0]">حریم خصوصی</Link>
        </div>
      </div>
    </footer>
  );
};
