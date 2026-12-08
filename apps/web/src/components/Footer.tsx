import React from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpLeft, PhoneCall, MapPin, Instagram } from 'lucide-react';
import { AvidaLogo } from './AvidaLogo';
import { CLINIC_INFO } from '../data/clinic';
import { useCampaignStore } from '../data/campaignStore';

export const Footer: React.FC = () => {
  const { isCapacityFull } = useCampaignStore();

  return (
    <footer className="emerald-beam-top relative mt-20 overflow-hidden border-t border-[#4CB75A]/22 bg-[#050A07]">
      {/* 1. Editorial "Let's Talk" Band with Lush Emerald Glow */}
      <div className="relative bg-[radial-gradient(62%_75%_at_50%_0%,rgba(28,128,70,0.28),transparent_72%)]">
        <div className="mx-auto max-w-6xl px-5 py-20 text-center sm:px-6 sm:py-24">
          <span className="editorial-eyebrow text-[#86EFAC]/80">( در ارتباط باشیم )</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#F2EFE9] sm:text-5xl">
            بیایید درباره لبخند شما گفتگو کنیم
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#93A89C]">
            مشاوره شفاف، طرح درمان دقیق و همراهی پس از درمان در {CLINIC_INFO.fullName} ({CLINIC_INFO.city}).
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/black-friday"
              hash="campaign-lead-form"
              className="btn-bone inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
            >
              <span>{isCapacityFull ? 'مشاهده جزئیات جشنواره' : 'ثبت درخواست مشاوره رایگان'}</span>
              <ArrowUpLeft className="h-4 w-4" />
            </Link>
            <a
              href={CLINIC_INFO.landlineHref}
              dir="ltr"
              className="btn-ghost inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium tabular-nums"
            >
              <PhoneCall className="h-4 w-4 text-[#4CB75A]" />
              <span>{CLINIC_INFO.landlineDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Clean 3-Column Hairline Directory */}
      <div className="border-t border-[#A8C8B4]/12">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-6 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <AvidaLogo size={32} />
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#8D9B93]">
              ارائه خدمات تخصصی ایمپلنت، لمینیت، زیبایی و درمان‌های عمومی دندانپزشکی با تمرکز بر
              آرامش، کیفیت و پیگیری مستمر پس از درمان.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={CLINIC_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C8B4]/16 px-3.5 py-1.5 text-xs text-[#8D9B93] transition hover:border-[#F2EFE9]/40 hover:text-[#F2EFE9]"
              >
                <Instagram className="h-3.5 w-3.5" />
                <span>اینستاگرام</span>
              </a>
              <a
                href={CLINIC_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C8B4]/16 px-3.5 py-1.5 text-xs text-[#8D9B93] transition hover:border-[#F2EFE9]/40 hover:text-[#F2EFE9]"
              >
                <span>واتساپ</span>
              </a>
              <a
                href={CLINIC_INFO.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C8B4]/16 px-3.5 py-1.5 text-xs text-[#8D9B93] transition hover:border-[#F2EFE9]/40 hover:text-[#F2EFE9]"
              >
                <span>تلگرام</span>
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <div className="editorial-eyebrow mb-4">مسیرهای سایت</div>
            <ul className="space-y-2.5 text-xs text-[#8D9B93]">
              <li>
                <Link to="/" className="transition hover:text-[#F2EFE9]">
                  صفحه اصلی
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition hover:text-[#F2EFE9]">
                  خدمات تخصصی
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="transition hover:text-[#F2EFE9]">
                  نمونه‌کارها و گالری
                </Link>
              </li>
              <li>
                <Link to="/testimonials" className="transition hover:text-[#F2EFE9]">
                  نظرات مراجعین
                </Link>
              </li>
              <li>
                <Link to="/black-friday" className="transition hover:text-[#F2EFE9]">
                  جشنواره بلک فرایدی
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-[#F2EFE9]">
                  درباره کلینیک
                </Link>
              </li>
              <li>
                <Link to="/contact-us" className="transition hover:text-[#F2EFE9]">
                  تماس با ما
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="md:col-span-4">
            <div className="editorial-eyebrow mb-4">تماس و نشانی</div>
            <div className="space-y-3 text-xs text-[#8D9B93]">
              <div className="flex items-center justify-between border-b border-[#A8C8B4]/10 pb-2.5">
                <span>تلفن ثابت کلینیک</span>
                <a
                  href={CLINIC_INFO.landlineHref}
                  dir="ltr"
                  className="font-semibold text-[#F2EFE9] tabular-nums transition hover:text-[#4CB75A]"
                >
                  {CLINIC_INFO.landlineDisplay}
                </a>
              </div>
              <div className="flex items-center justify-between border-b border-[#A8C8B4]/10 pb-2.5">
                <span>تماس با کارشناس</span>
                <a
                  href={CLINIC_INFO.mobileHref}
                  dir="ltr"
                  className="font-semibold text-[#F2EFE9] tabular-nums transition hover:text-[#4CB75A]"
                >
                  {CLINIC_INFO.mobileDisplay}
                </a>
              </div>
              <div className="flex items-start gap-2 pt-1 leading-relaxed">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4CB75A]" />
                <span>{CLINIC_INFO.address}</span>
              </div>
              <div className="inline-flex items-center gap-2 text-[#F2EFE9]/85">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4CB75A]" />
                <span>{CLINIC_INFO.hoursLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Minimal Bottom Strip */}
      <div className="border-t border-[#A8C8B4]/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-[#606E66] sm:px-6">
          <span>© ۱۴۰۵ {CLINIC_INFO.fullName} — تمامی حقوق محفوظ است.</span>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="transition hover:text-[#F2EFE9]">
              حریم خصوصی و شرایط استفاده
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
