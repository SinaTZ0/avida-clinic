import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Clock, CheckCircle2, Gift, Video } from 'lucide-react';
import { DENTAL_SERVICES } from '../data/clinic';
import { toAparatEmbedUrl, useCampaignStore } from '../data/campaignStore';

export const ServicesPage: React.FC = () => {
  const { state } = useCampaignStore();
  const [groupFilter, setGroupFilter] = useState<string>('all');

  const activeCategories = (state.serviceCategories || []).filter((s) => s.isActive);
  const groups = Array.from(new Set(activeCategories.map((s) => s.categoryGroup).filter(Boolean)));

  const visibleServices = activeCategories.filter((s) =>
    groupFilter === 'all' ? true : s.categoryGroup === groupFilter
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pb-14 pt-8">
      {/* Page Header */}
      <header className="animate-fade-up luxury-glass rounded-[2rem] p-6 sm:p-10">
        <span className="text-xs font-semibold text-[#EAD8B0]">درمان‌های تخصصی کلینیک آویدا</span>
        <h1 className="mt-2 text-3xl font-bold text-[#F5F0E6] sm:text-4xl">
          خدمات تخصصی دندانپزشکی و زیبایی
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D8CCBF] sm:text-base">
          در کلینیک آویدا، تمامی درمان‌ها پس از معاینه دقیق، تصویربرداری تشخیصی و ارائه طرح درمان
          شفاف توسط دندانپزشکان مجرب انجام می‌شود. روی هر خدمت بزنید تا مراحل درمان، مدت زمان و
          پرسش‌های متداول آن را ببینید.
        </p>

        {/* Dynamic Category Group Filter Pills */}
        {groups.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={() => setGroupFilter('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                groupFilter === 'all'
                  ? 'bg-[#EAD8B0] text-[#141712]'
                  : 'border border-white/15 bg-black/35 text-[#D8CCBF] hover:bg-white/10'
              }`}
            >
              همه دسته‌بندی‌ها
            </button>
            {groups.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setGroupFilter(grp)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  groupFilter === grp
                    ? 'bg-[#EAD8B0] text-[#141712]'
                    : 'border border-white/15 bg-black/35 text-[#D8CCBF] hover:bg-white/10'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Services List */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleServices.map((svc) => {
          const coreMatch = DENTAL_SERVICES.find((d) => d.id === svc.id);
          return (
            <article
              key={svc.id}
              className="luxury-glass group flex flex-col justify-between overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1.5 hover:border-[#EAD8B0]/55"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-black/50">
                  {svc.aparatUrl ? (
                    <iframe
                      src={toAparatEmbedUrl(svc.aparatUrl)}
                      title={svc.title}
                      className="h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <>
                      <img
                        src={svc.image || '/images/bf/gift-implant-hero.jpg'}
                        alt={svc.title}
                        className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#141712] via-transparent to-transparent"
                      />
                    </>
                  )}

                  <span className="pointer-events-none absolute top-3.5 right-3.5 rounded-full border border-[#EAD8B0]/35 bg-black/70 px-3 py-1 text-[11px] font-bold text-[#EAD8B0] backdrop-blur-md">
                    {svc.categoryGroup}
                  </span>

                  {svc.discountTag && (
                    <span className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-1 rounded-full bg-[#C81E32] px-3 py-1 text-xs font-bold text-white shadow-lg">
                      <Gift className="h-3.5 w-3.5" />
                      {svc.discountTag}
                    </span>
                  )}
                </div>

                <div className="p-6 pb-4">
                  <div className="flex items-center gap-3">
                    {coreMatch?.icon && (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#EAD8B0]/30 bg-black/45 p-2">
                        <img src={coreMatch.icon} alt="" className="h-6 w-6" />
                      </div>
                    )}
                    <div>
                      <h2 className="text-xl font-bold text-[#F5F0E6]">{svc.title}</h2>
                      <span className="text-xs text-[#EAD8B0]">{svc.shortDesc}</span>
                    </div>
                  </div>

                  <p className="mt-3.5 text-sm leading-relaxed text-[#D8CCBF]/90">
                    {svc.fullDesc}
                  </p>

                  {svc.durationLabel && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs text-[#D8CCBF]">
                      <Clock className="h-4 w-4 shrink-0 text-[#EAD8B0]" />
                      <span>{svc.durationLabel}</span>
                    </div>
                  )}

                  {coreMatch && (
                    <ul className="mt-4 space-y-1.5 text-xs text-[#D8CCBF]/85">
                      {coreMatch.idealFor.slice(0, 2).map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4CB75A]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {svc.aparatUrl && (
                    <a
                      href={svc.aparatUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#EAD8B0] hover:underline"
                    >
                      <Video className="h-3.5 w-3.5 text-[#C81E32]" />
                      <span>مشاهده ویدیوی نمونه‌کار در آپارات</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
                {coreMatch ? (
                  <Link
                    to="/services/$serviceId"
                    params={{ serviceId: coreMatch.id }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EAD8B0] hover:underline"
                  >
                    <span>مراحل درمان و جزئیات کامل</span>
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  </Link>
                ) : (
                  <span className="text-xs font-semibold text-[#D8CCBF]/75">{svc.categoryGroup}</span>
                )}

                <Link
                  to="/black-friday"
                  hash="campaign-lead-form"
                  className="rounded-full border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 px-3.5 py-1.5 text-xs font-semibold text-[#EAD8B0] transition hover:bg-[#EAD8B0] hover:text-[#141712]"
                >
                  ثبت درخواست مشاوره
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
};
