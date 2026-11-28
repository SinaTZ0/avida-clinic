import React from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, PhoneCall, MapPin, Gift, Instagram } from 'lucide-react';
import { AvidaLogo } from './AvidaLogo';
import { TypingTagline } from './TypingTagline';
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
                <TypingTagline />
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

            {/* Verified Contact Card */}
            <div className="shrink-0 rounded-2xl border border-[#EAD8B0]/30 bg-black/45 p-5 text-[#F5F0E6] shadow-2xl backdrop-blur-md sm:min-w-[310px]">
              <div className="text-xs font-semibold text-[#EAD8B0]">
                راه‌های ارتباطی کلینیک آویدا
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
                  <span className="text-xs font-normal text-[#D8CCBF]/80">تماس کارشناس</span>
                </a>
              </div>

              <div className="mt-3 space-y-2 border-t border-white/10 pt-3 text-xs text-[#D8CCBF]/85">
                <div className="flex items-start gap-1.5 leading-relaxed">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EAD8B0]" />
                  <span>{CLINIC_INFO.address}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[#EAD8B0]">{CLINIC_INFO.hoursLabel}</span>
                </div>

                {/* Social Messengers & Instagram (09114845030) */}
                <div className="border-t border-white/10 pt-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#D8CCBF]/75">
                    <span>پیام‌رسان‌ها و فضای مجازی:</span>
                    <span dir="ltr" className="font-semibold text-[#EAD8B0]">
                      {CLINIC_INFO.socialPhoneDisplay}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                    <a
                      href={CLINIC_INFO.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="ارتباط در واتساپ"
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#25D366]/35 bg-[#25D366]/15 px-2 py-1.5 text-[11px] font-bold text-[#86EFAC] transition hover:bg-[#25D366]/25"
                    >
                      <svg className="h-3.5 w-3.5 shrink-0 fill-current" viewBox="0 0 24 24">
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm5.82 14.12c-.24.68-1.4 1.3-1.95 1.38-.51.08-1.16.11-1.87-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37.2 0 .4 0 .58.01.19.01.44-.07.68.52.24.59.83 2.03.9 2.18.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.12.65-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.07.12.07.72-.17 1.4z" />
                      </svg>
                      <span>واتساپ</span>
                    </a>

                    <a
                      href={CLINIC_INFO.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="ارتباط در تلگرام"
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#229ED9]/35 bg-[#229ED9]/15 px-2 py-1.5 text-[11px] font-bold text-[#7DD3FC] transition hover:bg-[#229ED9]/25"
                    >
                      <svg className="h-3.5 w-3.5 shrink-0 fill-current" viewBox="0 0 24 24">
                        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                      </svg>
                      <span>تلگرام</span>
                    </a>

                    <a
                      href={CLINIC_INFO.rubikaUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="ارتباط در روبیکا"
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#A855F7]/35 bg-[#A855F7]/15 px-2 py-1.5 text-[11px] font-bold text-[#E9D5FF] transition hover:bg-[#A855F7]/25"
                    >
                      <svg className="h-3.5 w-3.5 shrink-0 fill-current" viewBox="0 0 24 24">
                        <path d="M12 2L20.5 7v10L12 22l-8.5-5V7L12 2zm0 3.2L6.3 8.5v7L12 18.8l5.7-3.3v-7L12 5.2zm0 3.3a3.5 3.5 0 110 7 3.5 3.5 0 010-7z" />
                      </svg>
                      <span>روبیکا</span>
                    </a>

                    <a
                      href={CLINIC_INFO.baleUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="ارتباط در بله"
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/15 px-2 py-1.5 text-[11px] font-bold text-[#BAE6FD] transition hover:bg-[#38BDF8]/25"
                    >
                      <svg className="h-3.5 w-3.5 shrink-0 fill-current" viewBox="0 0 24 24">
                        <path d="M12 3C6.48 3 2 6.92 2 11.75c0 2.48 1.19 4.71 3.1 6.3L4 21.5l3.82-1.48c1.29.47 2.7.73 4.18.73 5.52 0 10-3.92 10-8.75S17.52 3 12 3zm-1.15 11.9l-3.2-3.2 1.41-1.41 1.79 1.79 4.59-4.59 1.41 1.41-6 6z" />
                      </svg>
                      <span>بله</span>
                    </a>

                    <a
                      href={CLINIC_INFO.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="اینستاگرام کلینیک آویدا"
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-2 py-1.5 text-[11px] font-bold text-[#EAD8B0] transition hover:bg-[#EAD8B0]/25"
                    >
                      <Instagram className="h-3.5 w-3.5 shrink-0" />
                      <span>اینستاگرام</span>
                    </a>
                  </div>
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
            {CLINIC_INFO.fullName} · {CLINIC_INFO.tagline}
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
