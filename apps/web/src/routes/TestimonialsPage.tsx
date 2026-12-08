import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Video, Image as ImageIcon, Sparkles, ArrowLeft, CheckCircle2, Layers } from 'lucide-react';
import {
  TESTIMONIAL_CATEGORY_LABELS,
  TestimonialCategory,
  toAparatEmbedUrl,
  useCampaignStore,
} from '../data/campaignStore';
import { CLINIC_INFO } from '../data/clinic';

export const TestimonialsPage: React.FC = () => {
  const { state } = useCampaignStore();
  const [selectedCategory, setSelectedCategory] = useState<'all' | TestimonialCategory>('all');
  const [selectedMedia, setSelectedMedia] = useState<'all' | 'video' | 'image'>('all');

  const items = state.testimonials.filter((item) => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (selectedMedia !== 'all' && item.mediaType !== selectedMedia) return false;
    return true;
  });

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8">
      {/* Hero Header */}
      <header className="animate-fade-up luxury-glass relative overflow-hidden rounded-[2rem] p-6 sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2EFE9]/35 bg-black/40 px-3.5 py-1 text-xs font-semibold text-[#F2EFE9]">
              <Sparkles className="h-3.5 w-3.5 text-[#4CB75A]" />
              تجربه مراجعان {CLINIC_INFO.fullName}
            </span>
            <h1 className="mt-3 text-3xl font-bold text-[#F2EFE9] sm:text-4xl">
              نظرات، تصاویر و ویدیوهای مراجعین
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#8D9B93] sm:text-base">
              در این بخش می‌توانید ویدیوها، تصاویر و توضیحات مربوط به درمان‌های انجام‌شده برای
              مراجعان کلینیک دندانپزشکی آویدا در گرگان را به تفکیک نوع خدمت مشاهده کنید.
            </p>
          </div>

          <Link
            to="/black-friday"
            hash="campaign-lead-form"
            className="btn-champagne inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-xs font-bold"
          >
            <span>ثبت درخواست مشاوره رایگان</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        {/* Filter Bar: Category + Media Type */}
        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-white/10 pt-5 md:flex-row md:items-center">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                selectedCategory === 'all'
                  ? 'bg-[#F2EFE9] text-[#060807] shadow'
                  : 'border border-white/15 bg-black/35 text-[#8D9B93] hover:bg-white/10'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>همه خدمات</span>
            </button>

            {(Object.keys(TESTIMONIAL_CATEGORY_LABELS) as TestimonialCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-[#F2EFE9] text-[#060807] shadow'
                    : 'border border-white/15 bg-black/35 text-[#8D9B93] hover:bg-white/10'
                }`}
              >
                {TESTIMONIAL_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          {/* Media Type Filter */}
          <div className="flex items-center gap-1.5 rounded-full border border-white/12 bg-black/40 p-1">
            {[
              { id: 'all', label: 'همه', icon: null },
              { id: 'video', label: 'ویدیوها', icon: Video },
              { id: 'image', label: 'تصاویر', icon: ImageIcon },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMedia(m.id as 'all' | 'video' | 'image')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    selectedMedia === m.id
                      ? 'bg-[#4CB75A] text-[#061009]'
                      : 'text-[#8D9B93] hover:text-white'
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Grid of Video & Photo Cards */}
      {items.length === 0 ? (
        <div className="luxury-glass mt-8 rounded-3xl p-12 text-center">
          <p className="text-sm text-[#8D9B93]">
            در حال حاضر موردی در این دسته‌بندی ثبت نشده است.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="luxury-glass group flex flex-col justify-between overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:border-[#F2EFE9]/55"
            >
              <div>
                {/* Media Showcase */}
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-black/70">
                  {item.mediaType === 'video' ? (
                    item.mediaUrl.includes('aparat.com') || item.mediaUrl.includes('youtube.com') ? (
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

                  {/* Top Badges */}
                  <div className="pointer-events-none absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#F2EFE9]/35 bg-black/70 px-3 py-1 text-xs font-bold text-[#F2EFE9] backdrop-blur-md">
                      {TESTIMONIAL_CATEGORY_LABELS[item.category] || 'خدمات کلینیک'}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow ${
                        item.mediaType === 'video'
                          ? 'bg-[#C81E32] text-white'
                          : 'bg-black/70 text-[#F2EFE9] backdrop-blur-md'
                      }`}
                    >
                      {item.mediaType === 'video' ? (
                        <>
                          <Video className="h-3.5 w-3.5" />
                          <span>ویدیو</span>
                        </>
                      ) : (
                        <>
                          <ImageIcon className="h-3.5 w-3.5" />
                          <span>تصویر</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Title & Description */}
                <div className="p-6 pb-4">
                  <h2 className="text-lg font-bold text-[#F2EFE9]">{item.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#8D9B93]/90">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between border-t border-white/10 px-6 py-4 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#F2EFE9]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4CB75A]" />
                  <span>{item.patientName}</span>
                </span>
                <span className="text-[#8D9B93]/70">{item.createdAtFa}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};
