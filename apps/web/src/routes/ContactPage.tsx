import React from 'react';
import { PhoneCall, Clock, MapPin, MessageCircle, ShieldCheck, Instagram } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinic';
import { LeadForm } from '../components/LeadForm';

export const ContactPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8">
      <header className="animate-fade-up luxury-glass rounded-[2rem] p-6 sm:p-10">
        <span className="text-xs font-semibold text-[#EAD8B0]">
          {CLINIC_INFO.tagline}
        </span>
        <h1 className="mt-2 text-3xl font-bold text-[#F5F0E6] sm:text-4xl">
          تماس با کلینیک دندانپزشکی آویدا
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D8CCBF] sm:text-base">
          برای دریافت مشاوره، اطلاع از شرایط نقدی و اقساطی جشنواره بلک فرایدی یا هماهنگی زمان
          معاینه حضوری، می‌توانید از طریق شماره‌های رسمی زیر با پذیرش کلینیک آویدا در گرگان در
          ارتباط باشید یا فرم درخواست مشاوره را تکمیل کنید.
        </p>
      </header>

      <section className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Direct Contact Details */}
        <div className="space-y-4 lg:col-span-5">
          <div className="luxury-glass rounded-3xl p-6">
            {/* Landline Phone */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#4CB75A]/20 text-[#4CB75A]">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-[#D8CCBF]/80">تلفن ثابت کلینیک</div>
                <a
                  href={CLINIC_INFO.landlineHref}
                  dir="ltr"
                  className="mt-0.5 block text-xl font-bold text-[#F5F0E6] hover:text-[#EAD8B0]"
                >
                  {CLINIC_INFO.landlineDisplay}
                </a>
              </div>
            </div>

            {/* Specialist Phone */}
            <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAD8B0]/15 text-[#EAD8B0]">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-[#D8CCBF]/80">شماره تماس کارشناس و مشاوره</div>
                <a
                  href={CLINIC_INFO.mobileHref}
                  dir="ltr"
                  className="mt-0.5 block text-xl font-bold text-[#F5F0E6] hover:text-[#EAD8B0]"
                >
                  {CLINIC_INFO.mobileDisplay}
                </a>
              </div>
            </div>

            {/* Clinic Location */}
            <div className="mt-5 flex items-start gap-3 border-t border-white/10 pt-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#F5F0E6]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-[#D8CCBF]/80">نشانی کلینیک</div>
                <div className="mt-0.5 text-sm font-bold leading-relaxed text-[#F5F0E6]">
                  {CLINIC_INFO.address}
                </div>
              </div>
            </div>

            {/* Working Hours */}
            <div className="mt-5 flex items-start gap-3 border-t border-white/10 pt-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAD8B0]/15 text-[#EAD8B0]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-[#D8CCBF]/80">ساعات کاری کلینیک</div>
                <div className="mt-0.5 text-sm font-bold text-[#F5F0E6]">
                  {CLINIC_INFO.hoursLabel}
                </div>
              </div>
            </div>

            {/* Official Socials & Messengers (09114845030) */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between text-xs text-[#D8CCBF]/80">
                <span>پیام‌رسان‌ها و فضای مجازی</span>
                <span dir="ltr" className="font-bold text-[#EAD8B0]">
                  {CLINIC_INFO.socialPhoneDisplay}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                <a
                  href={CLINIC_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/35 bg-[#25D366]/15 px-3 py-2 text-xs font-bold text-[#86EFAC] transition hover:bg-[#25D366]/25"
                >
                  <span>واتساپ</span>
                </a>
                <a
                  href={CLINIC_INFO.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#229ED9]/35 bg-[#229ED9]/15 px-3 py-2 text-xs font-bold text-[#7DD3FC] transition hover:bg-[#229ED9]/25"
                >
                  <span>تلگرام</span>
                </a>
                <a
                  href={CLINIC_INFO.rubikaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#A855F7]/35 bg-[#A855F7]/15 px-3 py-2 text-xs font-bold text-[#E9D5FF] transition hover:bg-[#A855F7]/25"
                >
                  <span>روبیکا</span>
                </a>
                <a
                  href={CLINIC_INFO.baleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/15 px-3 py-2 text-xs font-bold text-[#BAE6FD] transition hover:bg-[#38BDF8]/25"
                >
                  <span>بله</span>
                </a>
                <a
                  href={CLINIC_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-3 py-2 text-xs font-bold text-[#EAD8B0] transition hover:bg-[#EAD8B0]/25"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  <span>اینستاگرام</span>
                </a>
              </div>
            </div>
          </div>

          {/* Instant Labkhandyar Trigger Card */}
          <div className="luxury-glass rounded-3xl p-6">
            <div className="flex items-center gap-3">
              <img
                src="/images/labkhandyar-avatar-128.webp"
                alt="لبخند یار"
                className="h-12 w-12 rounded-full object-cover"
              />
              <div>
                <h2 className="text-base font-bold text-[#F5F0E6]">گفتگوی آنلاین با لبخند یار</h2>
                <p className="text-xs text-[#D8CCBF]/80">
                  پاسخگویی به سوالات متداول درباره خدمات و جشنواره بلک فرایدی
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-labkhandyar'))}
              className="btn-champagne mt-4 flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-bold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>باز کردن چت‌بات لبخند یار</span>
            </button>
          </div>

          <div className="luxury-glass-subtle flex items-start gap-3 rounded-2xl p-4 text-xs text-[#D8CCBF]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4CB75A]" />
            <span>
              ثبت فرم درخواست مشاوره به معنای رزرو قطعی نوبت نیست؛ هماهنگی زمان معاینه پس از تماس
              تلفنی پذیرش کلینیک آویدا انجام می‌شود.
            </span>
          </div>
        </div>

        {/* Backend-Connected Lead & Consultation Request Form */}
        <div className="lg:col-span-7">
          <LeadForm />
        </div>
      </section>
    </main>
  );
};
