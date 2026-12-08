import React from 'react';
import { PhoneCall, Clock, MapPin, MessageCircle, ShieldCheck, Instagram } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinic';
import { LeadForm } from '../components/LeadForm';

export const ContactPage: React.FC = () => {
  return (
    <main className="w-full pb-16">
      <header className="border-b border-[#A8C8B4]/12 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <span className="editorial-eyebrow">( {CLINIC_INFO.tagline} )</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#F2EFE9] sm:text-5xl">
            تماس با کلینیک دندانپزشکی آویدا
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#8D9B93] sm:text-base">
            برای دریافت مشاوره، اطلاع از شرایط پرداخت نقدی و اقساطی یا هماهنگی زمان معاینه حضوری،
            از طریق شماره‌های رسمی با پذیرش کلینیک آویدا در گرگان در ارتباط باشید یا فرم درخواست
            مشاوره را تکمیل کنید.
          </p>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 pt-14 sm:px-6 lg:grid-cols-12 lg:items-start">
        {/* Ruled Contact Directory */}
        <div className="lg:col-span-5">
          <div className="divide-y divide-[#A8C8B4]/12 border-y border-[#A8C8B4]/12">
            <div className="flex items-center justify-between gap-4 py-5">
              <div className="flex items-center gap-2.5 text-xs text-[#8D9B93]">
                <PhoneCall className="h-4 w-4 text-[#4CB75A]" />
                <span>تلفن ثابت کلینیک</span>
              </div>
              <a
                href={CLINIC_INFO.landlineHref}
                dir="ltr"
                className="text-lg font-bold tabular-nums text-[#F2EFE9] transition hover:text-[#4CB75A]"
              >
                {CLINIC_INFO.landlineDisplay}
              </a>
            </div>

            <div className="flex items-center justify-between gap-4 py-5">
              <div className="flex items-center gap-2.5 text-xs text-[#8D9B93]">
                <PhoneCall className="h-4 w-4 text-[#8D9B93]" />
                <span>تماس با کارشناس</span>
              </div>
              <a
                href={CLINIC_INFO.mobileHref}
                dir="ltr"
                className="text-lg font-bold tabular-nums text-[#F2EFE9] transition hover:text-[#4CB75A]"
              >
                {CLINIC_INFO.mobileDisplay}
              </a>
            </div>

            <div className="py-5">
              <div className="flex items-center gap-2 text-xs text-[#8D9B93]">
                <MapPin className="h-4 w-4 text-[#4CB75A]" />
                <span>نشانی کلینیک</span>
              </div>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#F2EFE9]">
                {CLINIC_INFO.address}
              </p>
            </div>

            <div className="py-5">
              <div className="flex items-center gap-2 text-xs text-[#8D9B93]">
                <Clock className="h-4 w-4 text-[#4CB75A]" />
                <span>ساعات کاری</span>
              </div>
              <p className="mt-2 text-sm font-medium text-[#F2EFE9]">{CLINIC_INFO.hoursLabel}</p>
            </div>

            <div className="py-5">
              <div className="flex items-center justify-between text-xs text-[#8D9B93]">
                <span>پیام‌رسان‌ها و فضای مجازی</span>
                <span dir="ltr" className="tabular-nums font-semibold text-[#F2EFE9]">
                  {CLINIC_INFO.socialPhoneDisplay}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { href: CLINIC_INFO.whatsappUrl, label: 'واتساپ' },
                  { href: CLINIC_INFO.telegramUrl, label: 'تلگرام' },
                  { href: CLINIC_INFO.rubikaUrl, label: 'روبیکا' },
                  { href: CLINIC_INFO.baleUrl, label: 'بله' },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-[#A8C8B4]/18 px-3.5 py-1.5 text-xs font-medium text-[#8D9B93] transition hover:border-[#F2EFE9]/45 hover:text-[#F2EFE9]"
                  >
                    {s.label}
                  </a>
                ))}
                <a
                  href={CLINIC_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C8B4]/18 px-3.5 py-1.5 text-xs font-medium text-[#8D9B93] transition hover:border-[#F2EFE9]/45 hover:text-[#F2EFE9]"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  <span>اینستاگرام</span>
                </a>
              </div>
            </div>
          </div>

          {/* Labkhandyar Quick Trigger */}
          <div className="mt-8 border border-[#A8C8B4]/14 bg-[#09120E]/70 p-5">
            <div className="flex items-center gap-3">
              <img
                src="/images/labkhandyar-avatar-128.webp"
                alt="لبخند یار"
                className="h-11 w-11 rounded-full border border-[#A8C8B4]/20 object-cover"
              />
              <div>
                <h2 className="text-sm font-bold text-[#F2EFE9]">گفتگوی آنلاین با لبخند یار</h2>
                <p className="text-xs text-[#8D9B93]">پاسخگویی سریع به پرسش‌های دندانپزشکی</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-labkhandyar'))}
              className="btn-ghost mt-4 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold"
            >
              <MessageCircle className="h-4 w-4 text-[#4CB75A]" />
              <span>باز کردن گفتگوی آنلاین</span>
            </button>
          </div>

          <div className="mt-5 flex items-start gap-2.5 text-xs text-[#606E66]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4CB75A]" />
            <span>
              ثبت فرم درخواست مشاوره به معنای رزرو قطعی نوبت نیست؛ هماهنگی زمان معاینه پس از تماس
              تلفنی پذیرش کلینیک آویدا انجام می‌شود.
            </span>
          </div>
        </div>

        {/* Consultation Request Form */}
        <div className="lg:col-span-7">
          <LeadForm />
        </div>
      </section>
    </main>
  );
};
