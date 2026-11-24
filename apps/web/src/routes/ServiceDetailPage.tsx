import React from 'react';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowRight, CheckCircle2, Clock, Gift, HelpCircle, Calendar } from 'lucide-react';
import { DENTAL_SERVICES } from '../data/clinic';
import { LeadForm } from '../components/LeadForm';

export const ServiceDetailPage: React.FC = () => {
  const { serviceId } = useParams({ from: '/services/$serviceId' });
  const service = DENTAL_SERVICES.find((s) => s.id === serviceId);

  if (!service) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="luxury-glass rounded-3xl p-8">
          <h1 className="text-2xl font-bold text-[#F5F0E6]">خدمت موردنظر یافت نشد</h1>
          <p className="mt-2 text-sm text-[#D8CCBF]">
            برای مشاهده فهرست کامل خدمات تخصصی کلینیک آویدا به صفحه خدمات برگردید.
          </p>
          <Link
            to="/services"
            className="btn-champagne mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت به فهرست خدمات</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      {/* Breadcrumb */}
      <nav aria-label="مسیر صفحه" className="mb-4 flex items-center gap-2 text-xs text-[#D8CCBF]/80">
        <Link to="/" className="hover:text-[#EAD8B0]">صفحه اصلی</Link>
        <span>/</span>
        <Link to="/services" className="hover:text-[#EAD8B0]">خدمات تخصصی</Link>
        <span>/</span>
        <span className="font-bold text-[#EAD8B0]">{service.title}</span>
      </nav>

      {/* Hero Section */}
      <section className="animate-fade-up luxury-glass overflow-hidden rounded-[2rem] p-6 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EAD8B0]/35 bg-black/45 p-2">
                <img src={service.icon} alt="" className="h-6 w-6" />
              </div>
              <span className="rounded-full border border-[#EAD8B0]/30 bg-black/40 px-3.5 py-1 text-xs font-semibold text-[#EAD8B0]">
                درمان تخصصی کلینیک آویدا
              </span>
              {service.cashDiscount && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C81E32] px-3.5 py-1 text-xs font-bold text-white shadow">
                  <Gift className="h-3.5 w-3.5" />
                  بلک فرایدی: {service.cashDiscount} نقدی / {service.installmentDiscount} اقساطی
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-bold text-[#F5F0E6] sm:text-4xl">
              {service.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#D8CCBF] sm:text-base">
              {service.fullDesc}
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-xs text-[#EAD8B0]">
              <Clock className="h-4 w-4 shrink-0" />
              <span>مدت و تعداد جلسات: {service.durationLabel}</span>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#service-booking"
                className="btn-champagne inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
              >
                <Calendar className="h-4 w-4" />
                <span>ثبت درخواست مشاوره {service.title}</span>
              </a>
              <Link
                to="/services"
                className="luxury-glass-subtle inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[#F5F0E6] hover:border-[#EAD8B0]/50"
              >
                <span>سایر خدمات</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src={service.image}
              alt={service.title}
              className="aspect-[16/11] w-full rounded-3xl border border-[#EAD8B0]/25 object-cover shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Ideal For & Steps */}
      <section className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="luxury-glass rounded-3xl p-6 sm:p-8 lg:col-span-5">
          <span className="text-xs font-semibold text-[#EAD8B0]">موارد کاربرد</span>
          <h2 className="mt-1 text-xl font-bold text-[#F5F0E6]">
            این درمان برای چه افرادی مناسب است؟
          </h2>
          <ul className="mt-5 space-y-3.5 text-sm text-[#D8CCBF]">
            {service.idealFor.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-black/30 p-3.5"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4CB75A]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="luxury-glass rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <span className="text-xs font-semibold text-[#EAD8B0]">مسیر درمان در آویدا</span>
          <h2 className="mt-1 text-xl font-bold text-[#F5F0E6]">
            مراحل انجام {service.title}
          </h2>
          <ol className="mt-5 space-y-3.5">
            {service.steps.map((st, idx) => (
              <li
                key={st.title}
                className="flex items-start gap-4 rounded-2xl border border-white/10 bg-black/30 p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EAD8B0]/40 bg-[#EAD8B0]/15 text-xs font-bold text-[#EAD8B0]">
                  {idx + 1}
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#F5F0E6]">{st.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#D8CCBF]/85">{st.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQs & Booking Form */}
      <section id="service-booking" className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="luxury-glass rounded-3xl p-6 sm:p-8 lg:col-span-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#EAD8B0]">
            <HelpCircle className="h-4 w-4" />
            <span>پرسش‌های متداول</span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-[#F5F0E6]">
            سوالات پرتکرار درباره {service.title}
          </h2>
          <div className="mt-5 space-y-4">
            {service.faqs.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-white/10 bg-black/35 p-4"
              >
                <h3 className="text-sm font-bold text-[#EAD8B0]">{faq.q}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#D8CCBF]">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <LeadForm />
        </div>
      </section>
    </main>
  );
};
