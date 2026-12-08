import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Video, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { CLINIC_INFO } from '../data/clinic';
import {
  TESTIMONIAL_CATEGORY_LABELS,
  TestimonialCategory,
  toAparatEmbedUrl,
  useCampaignStore,
} from '../data/campaignStore';

export const GalleryPage: React.FC = () => {
  const { state } = useCampaignStore();
  const [catFilter, setCatFilter] = useState<'all' | TestimonialCategory>('all');

  const portfolioItems = (state.testimonials || []).filter((item) =>
    catFilter === 'all' ? true : item.category === catFilter
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#F2EFE9]">{CLINIC_INFO.tagline}</span>
          <h1 className="mt-1 text-3xl font-bold text-[#F2EFE9] sm:text-4xl">
            نمونه‌کارها و فضای کلینیک آویدا
          </h1>
        </div>
        <Link
          to="/black-friday"
          hash="campaign-lead-form"
          className="btn-champagne inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
        >
          <span>ثبت درخواست مشاوره لبخند</span>
          <ArrowLeft className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Top Before/After & Clinic Environment */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="luxury-glass rounded-3xl p-5 lg:col-span-7">
          <h2 className="mb-3 text-lg font-bold text-[#F2EFE9]">مقایسه قبل و بعد از اصلاح طرح لبخند</h2>
          <BeforeAfterSlider />
        </div>
        <div className="grid gap-4 lg:col-span-5">
          <div className="luxury-glass overflow-hidden rounded-3xl">
            <img
              src="/images/bf/dentist-specialist.jpg"
              alt="محیط درمان کلینیک آویدا گرگان"
              className="h-48 w-full object-cover"
              loading="lazy"
            />
            <div className="p-4 text-xs text-[#8D9B93]">
              رعایت اصول بهداشت و استریلیزاسیون در اتاق درمان
            </div>
          </div>
          <div className="luxury-glass overflow-hidden rounded-3xl">
            <img
              src="/images/reception-lounge-1672.webp"
              alt="فضای پذیرش کلینیک آویدا"
              className="h-48 w-full object-cover"
              loading="lazy"
            />
            <div className="p-4 text-xs text-[#8D9B93]">فضای آرام پذیرش و انتظار مراجعان</div>
          </div>
        </div>
      </div>

      {/* Dynamic Portfolio & Aparat Video Showcase */}
      <section className="mt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold text-[#F2EFE9]">آرشیو ویدیوها و نمونه‌کارها</span>
            <h2 className="mt-1 text-2xl font-bold text-[#F2EFE9]">
              ویدیوهای نمونه‌کارها (آپارات) و تصاویر درمان
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCatFilter('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                catFilter === 'all'
                  ? 'bg-[#F2EFE9] text-[#060807]'
                  : 'border border-white/15 bg-black/35 text-[#8D9B93] hover:bg-white/10'
              }`}
            >
              همه نمونه‌کارها
            </button>
            {(Object.keys(TESTIMONIAL_CATEGORY_LABELS) as TestimonialCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  catFilter === cat
                    ? 'bg-[#F2EFE9] text-[#060807]'
                    : 'border border-white/15 bg-black/35 text-[#8D9B93] hover:bg-white/10'
                }`}
              >
                {TESTIMONIAL_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {portfolioItems.map((item) => {
            const isAparat = item.mediaUrl.includes('aparat.com');
            const isEmbed = isAparat || item.mediaUrl.includes('youtube.com');
            return (
              <article
                key={item.id}
                className="luxury-glass group flex flex-col justify-between overflow-hidden rounded-3xl transition-all hover:-translate-y-1 hover:border-[#F2EFE9]/55"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/75">
                    {item.mediaType === 'video' ? (
                      isEmbed ? (
                        <iframe
                          src={toAparatEmbedUrl(item.mediaUrl)}
                          title={item.title}
                          className="h-full w-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={item.mediaUrl}
                          controls
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <img
                        src={item.mediaUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    )}
                    <div className="pointer-events-none absolute top-3 right-3 left-3 flex items-center justify-between">
                      <span className="rounded-full border border-[#F2EFE9]/35 bg-black/70 px-2.5 py-0.5 text-[11px] font-bold text-[#F2EFE9]">
                        {TESTIMONIAL_CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {item.mediaType === 'video' ? (
                          <>
                            <Video className="h-3 w-3 text-[#C81E32]" />
                            <span>{isAparat ? 'آپارات' : 'ویدیو'}</span>
                          </>
                        ) : (
                          <>
                            <ImageIcon className="h-3 w-3 text-[#F2EFE9]" />
                            <span>تصویر</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-bold text-[#F2EFE9]">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#8D9B93]/85">
                      {item.description}
                    </p>
                  </div>
                </div>

                {isAparat && (
                  <div className="border-t border-white/10 px-5 py-3">
                    <a
                      href={item.mediaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F2EFE9] hover:underline"
                    >
                      <span>مشاهده مستقیم در آپارات</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
