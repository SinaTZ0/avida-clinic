import React, { useEffect, useState } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { Menu, X, PhoneCall, ArrowUpLeft } from 'lucide-react';
import { AvidaLogo } from './AvidaLogo';
import { CLINIC_INFO } from '../data/clinic';
import { useCampaignStore } from '../data/campaignStore';
import { resolveActiveEventTheme } from '../data/eventTheme';
import { formatFa } from './AnimatedCounter';

const RIBBON_DISMISS_KEY = 'avida.event.ribbon.dismissed.v1';

const NAV_ITEMS = [
  { to: '/', label: 'صفحه اصلی' },
  { to: '/services', label: 'خدمات' },
  { to: '/gallery', label: 'نمونه‌کارها' },
  { to: '/testimonials', label: 'نظرات مراجعین' },
  { to: '/about', label: 'درباره ما' },
  { to: '/contact-us', label: 'تماس با ما' },
  { to: '/black-friday', label: 'جشنواره', highlight: true },
];

export const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [ribbonDismissed, setRibbonDismissed] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && sessionStorage.getItem(RIBBON_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const location = useLocation();
  const { state, isCapacityFull, maxDiscount } = useCampaignStore();
  const eventTheme = resolveActiveEventTheme(state);

  const isOnCampaignPage =
    location.pathname.startsWith('/black-friday') ||
    location.pathname.startsWith('/campaign/') ||
    location.pathname.startsWith('/c/') ||
    location.pathname.startsWith('/offer');

  const showRibbon = state.isActive && !ribbonDismissed && !isOnCampaignPage;

  const dismissRibbon = () => {
    setRibbonDismissed(true);
    try {
      sessionStorage.setItem(RIBBON_DISMISS_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
        scrolled || open
          ? 'border-b border-[#4CB75A]/22 bg-[#06120B]/88 shadow-[0_10px_36px_rgba(3,10,6,0.55)] backdrop-blur-md'
          : 'border-b border-[#4CB75A]/10 bg-gradient-to-b from-[#07180F]/75 to-transparent backdrop-blur-[2px]'
      }`}
    >
      {/* Dynamic Event Announcement Ribbon */}
      {showRibbon && (
        <div
          className={`relative overflow-hidden ${eventTheme.ribbonBgClass} ${eventTheme.ribbonBorderClass}`}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-10 py-2 text-center text-[11px] sm:gap-4 sm:text-xs">
            <span className="relative flex h-2 w-2 shrink-0">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${eventTheme.ribbonDotClass}`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${eventTheme.ribbonDotClass}`}
              />
            </span>

            {eventTheme.badgeEn && (
              <span
                dir="ltr"
                className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold tracking-[0.14em] md:inline-block ${eventTheme.heroBadgeClass}`}
              >
                {eventTheme.badgeEn}
              </span>
            )}

            <p className={`truncate font-medium ${eventTheme.ribbonTextClass}`}>
              <span>{eventTheme.titleFa}</span>
              {!eventTheme.titleFa.includes('(') && (
                <span className="hidden sm:inline"> ({eventTheme.dateLabelFa})</span>
              )}
              <span className="mx-1.5 opacity-45">·</span>
              <span className={`font-bold ${eventTheme.ribbonAccentTextClass}`}>
                تا {formatFa(maxDiscount)}٪ تخفیف
              </span>
            </p>

            <Link
              to={eventTheme.targetTo}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${eventTheme.ribbonCtaClass}`}
            >
              <span>{eventTheme.ctaLabelFa}</span>
              <ArrowUpLeft className="h-3 w-3" />
            </Link>

            <button
              type="button"
              onClick={dismissRibbon}
              aria-label="بستن نوار اطلاع‌رسانی جشنواره"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:h-20 sm:px-6">
        <Link to="/" aria-label="کلینیک دندانپزشکی آویدا — صفحه اصلی" className="shrink-0">
          <AvidaLogo size={30} />
        </Link>

        {/* Desktop Minimal Spaced Links */}
        <nav aria-label="منوی اصلی" className="hidden items-center gap-3.5 md:flex lg:gap-5">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{
                className:
                  'rounded-full border border-[#4CB75A]/35 bg-[#0D2A1A]/90 px-3.5 py-1.5 text-[#F2EFE9] font-semibold shadow-[0_0_18px_rgba(76,183,90,0.2)]',
              }}
              inactiveProps={{
                className:
                  'px-2 py-1.5 text-[#93A89C] hover:text-[#F2EFE9]',
              }}
              className="inline-flex items-center gap-1.5 text-xs tracking-wide transition-all"
            >
              {item.highlight && (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${eventTheme.ribbonDotClass}`}
                  aria-hidden="true"
                />
              )}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <a
            href={CLINIC_INFO.landlineHref}
            dir="ltr"
            aria-label={`تماس با تلفن ثابت کلینیک آویدا گرگان: ${CLINIC_INFO.landlineDisplay}`}
            className="hidden items-center gap-1.5 text-xs font-semibold text-[#E8D5A7] transition hover:text-[#FFF3D1] lg:inline-flex"
          >
            <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A] drop-shadow-[0_0_6px_rgba(76,183,90,0.6)]" />
            <span className="tabular-nums">{CLINIC_INFO.landlineDisplay}</span>
          </a>

          <Link
            to="/black-friday"
            hash="campaign-lead-form"
            className="btn-bone hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold sm:inline-flex"
          >
            <span>{isCapacityFull ? 'جزئیات جشنواره' : 'درخواست مشاوره'}</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={open}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C8B4]/20 px-3.5 py-1.5 text-xs font-medium text-[#F2EFE9] transition hover:border-[#F2EFE9]/40 md:hidden"
          >
            {open ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
            <span>{open ? 'بستن' : 'منو'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Full-Width Minimal Drawer */}
      {open && (
        <div className="border-t border-[#A8C8B4]/12 bg-[#060807] px-5 py-6 md:hidden">
          <nav className="flex flex-col divide-y divide-[#A8C8B4]/10">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                activeProps={{ className: 'text-[#F2EFE9] font-bold' }}
                inactiveProps={{ className: 'text-[#8D9B93] hover:text-[#F2EFE9]' }}
                className="flex items-center justify-between py-3.5 text-sm transition"
              >
                <span className="inline-flex items-center gap-2">
                  {item.highlight && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#4CB75A]" aria-hidden="true" />
                  )}
                  {item.label}
                </span>
                <ArrowUpLeft className="h-3.5 w-3.5 opacity-45" />
              </Link>
            ))}
          </nav>

          <div className="mt-5 flex flex-col gap-3 border-t border-[#A8C8B4]/12 pt-5">
            <div className="flex items-center justify-between text-xs text-[#8D9B93]">
              <a
                href={CLINIC_INFO.landlineHref}
                dir="ltr"
                className="inline-flex items-center gap-1.5 hover:text-[#F2EFE9]"
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
                <span>{CLINIC_INFO.landlineDisplay}</span>
              </a>
              <a
                href={CLINIC_INFO.mobileHref}
                dir="ltr"
                className="inline-flex items-center gap-1.5 hover:text-[#F2EFE9]"
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#8D9B93]" />
                <span>{CLINIC_INFO.mobileDisplay}</span>
              </a>
            </div>

            <Link
              to="/black-friday"
              hash="campaign-lead-form"
              onClick={() => setOpen(false)}
              className="btn-bone flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold"
            >
              <span>درخواست مشاوره رایگان</span>
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
