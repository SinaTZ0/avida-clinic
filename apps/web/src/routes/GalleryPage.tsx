import React from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';

export const GalleryPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#EAD8B0]">نتایج واقعی درمان</span>
          <h1 className="mt-1 text-3xl font-bold text-[#F5F0E6] sm:text-4xl">نمونه‌کارها و فضای کلینیک</h1>
        </div>
        <Link
          to="/black-friday"
          hash="consultation"
          className="btn-champagne inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
        >
          <span>رزرو مشاوره لبخند</span>
          <ArrowLeft className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="luxury-glass rounded-3xl p-5 lg:col-span-7">
          <h2 className="mb-3 text-lg font-bold text-[#F5F0E6]">مقایسه قبل و بعد لمینیت</h2>
          <BeforeAfterSlider />
        </div>
        <div className="grid gap-4 lg:col-span-5">
          <div className="luxury-glass overflow-hidden rounded-3xl">
            <img
              src="/images/bf/dentist-specialist.jpg"
              alt="متخصص کلینیک آویدا"
              className="h-48 w-full object-cover"
              loading="lazy"
            />
            <div className="p-4 text-xs text-[#D8CCBF]">تیم متخصص و رعایت کامل استانداردهای استریل</div>
          </div>
          <div className="luxury-glass overflow-hidden rounded-3xl">
            <img
              src="/images/reception-lounge-1672.webp"
              alt="فضای پذیرش کلینیک آویدا"
              className="h-48 w-full object-cover"
              loading="lazy"
            />
            <div className="p-4 text-xs text-[#D8CCBF]">فضای آرام پذیرش و انتظار مراجعین</div>
          </div>
        </div>
      </div>
    </main>
  );
};
