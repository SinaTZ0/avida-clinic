import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Menu, X, Gift, PhoneCall, MessageSquarePlus } from 'lucide-react';
import { AvidaLogo } from './AvidaLogo';
import { CAMPAIGN_CONFIG, CLINIC_INFO } from '../data/clinic';
import { useCampaignStore } from '../data/campaignStore';
import { formatFa } from './AnimatedCounter';

const NAV_ITEMS = [
  { to: '/', label: 'صفحه اصلی' },
  { to: '/black-friday', label: 'جشنواره بلک فرایدی', highlight: true },
  { to: '/services', label: 'خدمات' },
  { to: '/gallery', label: 'نمونه‌کارها' },
  { to: '/about', label: 'درباره ما' },
  { to: '/contact-us', label: 'تماس با ما' },
];

export const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { state, confirmedCount, remainingCapacity, isCapacityFull, maxDiscount } =
    useCampaignStore();

  const capacityBadgeText = isCapacityFull
    ? 'ظرفیت ویژه جشنواره تکمیل شده است'
    : confirmedCount > 0
    ? `ظرفیت باقی‌مانده: ${formatFa(remainingCapacity)} نفر از ${formatFa(state.totalCapacity)} نفر`
    : `ظرفیت کل جشنواره: ${formatFa(state.totalCapacity)} نفر`;

  return (
    <>
      {/* Top Luxury Black Friday Ribbon */}
      {state.isActive && (
        <div className="campaign-ribbon relative z-50 border-b border-[#EAD8B0]/15 bg-[#111310]/90 px-4 py-2 text-center text-xs text-[#F5F0E6]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-bf-modal'))}
              className="inline-flex items-center gap-1 rounded-full bg-[#C81E32] px-2.5 py-0.5 text-xs font-bold text-white shadow transition hover:bg-[#E12238]"
            >
              <Gift className="h-3 w-3" />
              BLACK FRIDAY
            </button>
            <span>
              جشنواره بلک فرایدی و روز مادر آویدا ({CAMPAIGN_CONFIG.dateLabelFa}) · تا{' '}
              <strong className="text-[#EAD8B0]">{formatFa(maxDiscount)}٪ تخفیف</strong> ·{' '}
              <strong className="text-[#FCA5A5]">{capacityBadgeText}</strong>
            </span>
            <Link
              to="/black-friday"
              className="font-bold text-[#EAD8B0] underline decoration-[#EAD8B0]/50 underline-offset-4 hover:text-white"
            >
              مشاهده شرایط و تخفیفات ←
            </Link>
          </div>
        </div>
      )}

      {/* Floating Luxury Glass Pill Header (No public /auth link) */}
      <header className="site-header-floating sticky top-3 z-40 mx-auto max-w-6xl px-4 pt-3">
        <div className="luxury-glass flex items-center justify-between gap-4 rounded-full px-5 py-2.5 sm:px-6">
          <Link to="/" aria-label="کلینیک دندانپزشکی آویدا — صفحه اصلی" className="shrink-0">
            <AvidaLogo size={32} />
          </Link>

          {/* Desktop Centered Links */}
          <nav aria-label="منوی اصلی" className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{
                  className:
                    'text-[#F5F0E6] font-bold after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:rounded-full after:bg-[#4CB75A]',
                }}
                inactiveProps={{
                  className: item.highlight
                    ? 'text-[#EAD8B0] hover:text-white'
                    : 'text-[#D8CCBF]/80 hover:text-[#F5F0E6]',
                }}
                className="relative inline-flex items-center gap-1.5 py-1 text-xs font-medium transition-colors"
              >
                {item.highlight && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C81E32]" aria-hidden="true" />
                )}
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Actions: Verified Gorgan Phones + Consultation Request CTA */}
          <div className="flex items-center gap-2">
            <a
              href={CLINIC_INFO.landlineHref}
              dir="ltr"
              aria-label={`تماس با تلفن ثابت کلینیک آویدا گرگان: ${CLINIC_INFO.landlineDisplay}`}
              title={`تلفن ثابت: ${CLINIC_INFO.landlineDisplay}`}
              className="hidden items-center gap-1.5 rounded-full border border-[#EAD8B0]/25 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#EAD8B0] transition hover:border-[#EAD8B0]/50 hover:bg-white/10 lg:inline-flex"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
              <span>{CLINIC_INFO.landlineDisplay}</span>
            </a>

            <a
              href={CLINIC_INFO.mobileHref}
              aria-label={`تماس با موبایل کلینیک آویدا گرگان: ${CLINIC_INFO.mobileDisplay}`}
              title={`موبایل مشاوره: ${CLINIC_INFO.mobileDisplay}`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAD8B0]/25 bg-white/[0.04] text-[#EAD8B0] transition hover:border-[#EAD8B0]/50 hover:bg-white/10 lg:hidden"
            >
              <PhoneCall className="h-4 w-4" />
            </a>

            <Link
              to="/black-friday"
              hash="campaign-lead-form"
              className="btn-champagne hidden items-center gap-2 rounded-full px-5 py-2 text-xs font-bold sm:inline-flex"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span>{isCapacityFull ? 'مشاهده جشنواره' : 'ثبت درخواست مشاوره'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'بستن منو' : 'باز کردن منو'}
              aria-expanded={open}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#F5F0E6] md:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer (No public /auth link) */}
        {open && (
          <div className="luxury-glass mt-2 rounded-3xl p-4 md:hidden">
            <nav className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  activeProps={{ className: 'bg-white/10 text-[#EAD8B0]' }}
                  inactiveProps={{ className: 'text-[#F5F0E6]/85 hover:bg-white/5' }}
                  className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-medium transition"
                >
                  <span>{item.label}</span>
                  {item.highlight && (
                    <span className="rounded-full bg-[#C81E32] px-2 py-0.5 text-xs font-bold text-white">
                      تا {formatFa(maxDiscount)}٪
                    </span>
                  )}
                </Link>
              ))}

              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                <a
                  href={CLINIC_INFO.landlineHref}
                  dir="ltr"
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#EAD8B0]/25 bg-black/35 py-2.5 text-xs font-bold text-[#EAD8B0]"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
                  <span>{CLINIC_INFO.landlineDisplay}</span>
                </a>
                <a
                  href={CLINIC_INFO.mobileHref}
                  dir="ltr"
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#EAD8B0]/25 bg-black/35 py-2.5 text-xs font-bold text-[#EAD8B0]"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-[#EAD8B0]" />
                  <span>{CLINIC_INFO.mobileDisplay}</span>
                </a>
              </div>

              <Link
                to="/black-friday"
                hash="campaign-lead-form"
                onClick={() => setOpen(false)}
                className="btn-champagne mt-2 flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>ثبت درخواست مشاوره رایگان</span>
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
};
