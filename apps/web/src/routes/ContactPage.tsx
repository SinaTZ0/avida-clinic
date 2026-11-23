import React from 'react';
import { PhoneCall, Clock, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinic';
import { LeadForm } from '../components/LeadForm';

export const ContactPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8">
      <header className="animate-fade-up luxury-glass rounded-[2rem] p-6 sm:p-10">
        <span className="text-xs font-semibold text-[#EAD8B0]">ارتباط با کلینیک آویدا</span>
        <h1 className="mt-2 text-3xl font-bold text-[#F5F0E6] sm:text-4xl">
          تماس، مشاوره و رزرو نوبت
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D8CCBF] sm:text-base">
          برای هماهنگی وقت معاینه و مشاوره رایگان یا اطلاع از شرایط نقدی و اقساطی جشنواره بلک
          فرایدی، می‌توانید مستقیماً با پذیرش تماس بگیرید یا فرم زیر را تکمیل کنید تا کارشناسان ما
          با شما تماس بگیرند.
        </p>
      </header>

      <section className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Direct Contact Details */}
        <div className="space-y-4 lg:col-span-5">
          <div className="luxury-glass rounded-3xl p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4CB75A]/20 text-[#4CB75A]">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-[#D8CCBF]/80">تلفن مستقیم پذیرش و مشاوره</div>
                <a
                  href={CLINIC_INFO.phoneHref}
                  dir="ltr"
                  className="mt-0.5 block text-xl font-bold text-[#F5F0E6] hover:text-[#EAD8B0]"
                >
                  {CLINIC_INFO.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAD8B0]/15 text-[#EAD8B0]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-[#D8CCBF]/80">ساعات پاسخگویی کلینیک</div>
                <div className="mt-0.5 text-sm font-bold text-[#F5F0E6]">
                  {CLINIC_INFO.hoursLabel}
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[#F5F0E6]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-[#D8CCBF]/80">نشانی کلینیک</div>
                <div className="mt-0.5 text-sm font-bold text-[#F5F0E6]">
                  {CLINIC_INFO.address}
                </div>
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
                <h2 className="text-base font-bold text-[#F5F0E6]">گفتگوی سریع با لبخند یار</h2>
                <p className="text-xs text-[#D8CCBF]/80">
                  پاسخ فوری به سوالات هزینه، مدت درمان و ثبت شماره برای کال‌سنتر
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
              تمامی اطلاعات تماس شما در پایگاه داده کلینیک محفوظ است و صرفاً جهت هماهنگی نوبت
              معاینه استفاده می‌شود.
            </span>
          </div>
        </div>

        {/* Backend-Connected Lead & Appointment Form */}
        <div className="lg:col-span-7">
          <LeadForm />
        </div>
      </section>
    </main>
  );
};
