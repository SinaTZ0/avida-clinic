import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpLeft, Clock, CheckCircle2, Video } from 'lucide-react';
import { DENTAL_SERVICES } from '../data/clinic';
import { toAparatEmbedUrl, useCampaignStore } from '../data/campaignStore';

const toFaIndex = (n: number) =>
  new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2, useGrouping: false }).format(n);

export const ServicesPage: React.FC = () => {
  const { state } = useCampaignStore();
  const [groupFilter, setGroupFilter] = useState<string>('all');

  const activeCategories = (state.serviceCategories || []).filter((s) => s.isActive);
  const groups = Array.from(new Set(activeCategories.map((s) => s.categoryGroup).filter(Boolean)));

  const visibleServices = activeCategories.filter((s) =>
    groupFilter === 'all' ? true : s.categoryGroup === groupFilter
  );

  return (
    <main className="w-full pb-16">
      {/* Editorial Full-Width Page Header */}
      <header className="border-b border-[#A8C8B4]/12 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <span className="editorial-eyebrow">( درمان‌های تخصصی کلینیک آویدا )</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#F2EFE9] sm:text-5xl">
            خدمات تخصصی دندانپزشکی و زیبایی
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#8D9B93] sm:text-base">
            در کلینیک آویدا، تمامی درمان‌ها پس از معاینه دقیق، تصویربرداری تشخیصی و ارائه طرح درمان
            شفاف توسط دندانپزشکان مجرب انجام می‌شود.
          </p>

          {/* Filter Pills */}
          {groups.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setGroupFilter('all')}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  groupFilter === 'all'
                    ? 'bg-[#F2EFE9] text-[#060807]'
                    : 'border border-[#A8C8B4]/18 text-[#8D9B93] hover:border-[#F2EFE9]/40 hover:text-[#F2EFE9]'
                }`}
              >
                همه دسته‌بندی‌ها
              </button>
              {groups.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setGroupFilter(grp)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    groupFilter === grp
                      ? 'bg-[#F2EFE9] text-[#060807]'
                      : 'border border-[#A8C8B4]/18 text-[#8D9B93] hover:border-[#F2EFE9]/40 hover:text-[#F2EFE9]'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Ruled Editorial Services Showcase Rows */}
      <section className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="divide-y divide-[#A8C8B4]/12">
          {visibleServices.map((svc, idx) => {
            const coreMatch = DENTAL_SERVICES.find((d) => d.id === svc.id);
            return (
              <article
                key={svc.id}
                className="group grid items-center gap-8 py-12 lg:grid-cols-12"
              >
                {/* Media Column */}
                <div className="lg:col-span-5">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[#A8C8B4]/14 bg-[#09120E]">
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
                          className="h-full w-full object-cover opacity-85 saturate-[0.82] transition duration-500 group-hover:scale-105 group-hover:opacity-100 group-hover:saturate-100"
                          loading="lazy"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#060807]/80 via-transparent to-transparent"
                        />
                      </>
                    )}
                    <span className="pointer-events-none absolute top-3 right-3 rounded-full border border-[#A8C8B4]/20 bg-[#060807]/80 px-3 py-1 text-[11px] font-medium text-[#8D9B93] backdrop-blur-md">
                      {svc.categoryGroup}
                    </span>
                  </div>
                </div>

                {/* Editorial Details Column */}
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="tabular-nums font-semibold text-[#4CB75A]">
                      {toFaIndex(idx + 1)}
                    </span>
                    <span className="text-[#606E66]">{svc.shortDesc}</span>
                  </div>

                  <h2 className="mt-2.5 text-2xl font-bold text-[#F2EFE9] sm:text-3xl">
                    {svc.title}
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-[#8D9B93]">{svc.fullDesc}</p>

                  {svc.durationLabel && (
                    <div className="mt-4 inline-flex items-center gap-2 text-xs text-[#8D9B93]">
                      <Clock className="h-3.5 w-3.5 text-[#4CB75A]" />
                      <span>{svc.durationLabel}</span>
                    </div>
                  )}

                  {coreMatch && (
                    <ul className="mt-4 space-y-1.5 text-xs text-[#8D9B93]">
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
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2EFE9] hover:underline"
                    >
                      <Video className="h-3.5 w-3.5 text-[#4CB75A]" />
                      <span>مشاهده ویدیوی نمونه‌کار در آپارات</span>
                    </a>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#A8C8B4]/12 pt-5">
                    {coreMatch && (
                      <Link
                        to="/services/$serviceId"
                        params={{ serviceId: coreMatch.id }}
                        className="btn-bone inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
                      >
                        <span>مراحل درمان و جزئیات کامل</span>
                        <ArrowUpLeft className="h-3.5 w-3.5" />
                      </Link>
                    )}

                    <Link
                      to="/black-friday"
                      hash="campaign-lead-form"
                      className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-medium"
                    >
                      <span>ثبت درخواست مشاوره</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
