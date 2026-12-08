import { CAMPAIGN_CONFIG } from './clinic';
import type { CampaignState } from './campaignStore';

export type EventMood = 'black-friday' | 'yalda' | 'nowruz' | 'rose' | 'emerald';

export interface EventThemeTokens {
  mood: EventMood;
  badgeEn?: string;
  titleFa: string;
  dateLabelFa: string;
  ctaLabelFa: string;
  targetTo: string;
  // Top announcement ribbon styling
  ribbonBgClass: string;
  ribbonBorderClass: string;
  ribbonTextClass: string;
  ribbonAccentTextClass: string;
  ribbonDotClass: string;
  ribbonCtaClass: string;
  // Hero docked bottom-third event panel styling
  heroDockBgClass: string;
  heroDockBorderClass: string;
  heroDockTopBeamClass: string;
  heroDockChipClass: string;
  heroPulseGlowClass: string;
  heroRippleRingClass: string;
  heroBadgeClass: string;
  heroHighlightClass: string;
  heroLinkClass: string;
}

function detectEventMood(state: CampaignState): {
  mood: EventMood;
  activeName?: string;
  activeSlug?: string;
} {
  const activeCampaign = state.campaigns?.find((c) => c.status === 'فعال');
  const haystack = `${activeCampaign?.slug ?? ''} ${activeCampaign?.name ?? ''}`.toLowerCase();

  if (
    state.isBlackFridayTheme ||
    haystack.includes('black-friday') ||
    haystack.includes('blackfriday') ||
    haystack.includes('بلک فرایدی') ||
    haystack.includes('جمعه سیاه')
  ) {
    return {
      mood: 'black-friday',
      activeName: activeCampaign?.name,
      activeSlug: activeCampaign?.slug,
    };
  }

  if (haystack.includes('yalda') || haystack.includes('یلدا')) {
    return {
      mood: 'yalda',
      activeName: activeCampaign?.name,
      activeSlug: activeCampaign?.slug,
    };
  }

  if (
    haystack.includes('nowruz') ||
    haystack.includes('norooz') ||
    haystack.includes('spring') ||
    haystack.includes('نوروز') ||
    haystack.includes('بهار')
  ) {
    return {
      mood: 'nowruz',
      activeName: activeCampaign?.name,
      activeSlug: activeCampaign?.slug,
    };
  }

  if (
    haystack.includes('mother') ||
    haystack.includes('valentine') ||
    haystack.includes('مادر') ||
    haystack.includes('ولنتاین')
  ) {
    return {
      mood: 'rose',
      activeName: activeCampaign?.name,
      activeSlug: activeCampaign?.slug,
    };
  }

  return {
    mood: 'emerald',
    activeName: activeCampaign?.name,
    activeSlug: activeCampaign?.slug,
  };
}

export function resolveActiveEventTheme(state: CampaignState): EventThemeTokens {
  const { mood, activeName } = detectEventMood(state);
  const dateLabelFa = CAMPAIGN_CONFIG.dateLabelFa;

  switch (mood) {
    case 'black-friday':
      return {
        mood,
        badgeEn: 'BLACK FRIDAY',
        titleFa: activeName || 'جشنواره بلک فرایدی و روز مادر آویدا',
        dateLabelFa,
        ctaLabelFa: 'ورود به کمپین',
        targetTo: '/black-friday',
        ribbonBgClass:
          'bg-[linear-gradient(90deg,#0A0305_0%,#26070F_28%,#3A0A15_50%,#26070F_72%,#0A0305_100%)]',
        ribbonBorderClass: 'border-b border-[#E11D48]/35',
        ribbonTextClass: 'text-[#FDE8EC]',
        ribbonAccentTextClass: 'text-[#FB7185]',
        ribbonDotClass: 'bg-[#EF4444] shadow-[0_0_10px_#EF4444]',
        ribbonCtaClass:
          'border border-[#FB7185]/45 bg-[#C81E32] text-white shadow-[0_0_20px_rgba(200,30,50,0.45)] hover:bg-[#DC2626] hover:border-[#FDA4AF]/70',
        heroDockBgClass:
          'bg-[radial-gradient(85%_120%_at_85%_10%,rgba(200,30,50,0.3)_0%,rgba(42,8,16,0.92)_46%,rgba(10,4,6,0.98)_100%)]',
        heroDockBorderClass: 'border-t border-[#E11D48]/35',
        heroDockTopBeamClass:
          'bg-gradient-to-r from-transparent via-[#FB7185] to-transparent shadow-[0_0_18px_rgba(225,29,72,0.85)]',
        heroDockChipClass:
          'border border-[#FB7185]/28 bg-[#2A0811]/85 text-[#FDE8EC]',
        heroPulseGlowClass:
          'bg-[radial-gradient(65%_100%_at_75%_50%,rgba(225,29,72,0.48)_0%,rgba(200,30,50,0.18)_52%,transparent_76%)]',
        heroRippleRingClass:
          'border border-[#FB7185]/45 shadow-[0_0_24px_rgba(225,29,72,0.32)]',
        heroBadgeClass:
          'border border-[#FB7185]/35 bg-[#C81E32]/25 text-[#FDA4AF]',
        heroHighlightClass: 'text-[#FDA4AF]',
        heroLinkClass: 'text-[#FDE8EC] group-hover:text-[#FDA4AF]',
      };

    case 'yalda':
      return {
        mood,
        badgeEn: 'YALDA',
        titleFa: activeName || 'جشنواره شب یلدای آویدا',
        dateLabelFa,
        ctaLabelFa: 'ورود به کمپین',
        targetTo: '/black-friday',
        ribbonBgClass:
          'bg-[linear-gradient(90deg,#0A0406_0%,#2E0A16_38%,#102619_72%,#060E0A_100%)]',
        ribbonBorderClass: 'border-b border-[#F43F5E]/35',
        ribbonTextClass: 'text-[#FDE8EC]',
        ribbonAccentTextClass: 'text-[#FDA4AF]',
        ribbonDotClass: 'bg-[#F43F5E] shadow-[0_0_10px_#F43F5E]',
        ribbonCtaClass:
          'border border-[#FDA4AF]/40 bg-[#BE123C] text-white shadow-[0_0_18px_rgba(190,18,60,0.4)] hover:bg-[#E11D48]',
        heroDockBgClass:
          'bg-[radial-gradient(85%_120%_at_85%_10%,rgba(244,63,94,0.26)_0%,rgba(24,10,16,0.92)_48%,rgba(8,18,12,0.96)_100%)]',
        heroDockBorderClass: 'border-t border-[#F43F5E]/35',
        heroDockTopBeamClass:
          'bg-gradient-to-r from-transparent via-[#FDA4AF] to-transparent shadow-[0_0_16px_rgba(244,63,94,0.75)]',
        heroDockChipClass:
          'border border-[#FDA4AF]/25 bg-[#260B14]/80 text-[#FDE8EC]',
        heroPulseGlowClass:
          'bg-[radial-gradient(65%_100%_at_75%_50%,rgba(244,63,94,0.44)_0%,rgba(76,183,90,0.16)_55%,transparent_76%)]',
        heroRippleRingClass:
          'border border-[#FDA4AF]/45 shadow-[0_0_20px_rgba(244,63,94,0.32)]',
        heroBadgeClass: 'border border-[#FDA4AF]/35 bg-[#BE123C]/25 text-[#FDA4AF]',
        heroHighlightClass: 'text-[#FDA4AF]',
        heroLinkClass: 'text-[#FDE8EC] group-hover:text-[#FDA4AF]',
      };

    case 'nowruz':
      return {
        mood,
        badgeEn: 'NOWRUZ',
        titleFa: activeName || 'جشنواره بهاری و نوروز آویدا',
        dateLabelFa,
        ctaLabelFa: 'ورود به کمپین',
        targetTo: '/black-friday',
        ribbonBgClass:
          'bg-[linear-gradient(90deg,#07160E_0%,#0E301D_42%,#242010_76%,#07160E_100%)]',
        ribbonBorderClass: 'border-b border-[#E8D5A7]/30',
        ribbonTextClass: 'text-[#F6F2E7]',
        ribbonAccentTextClass: 'text-[#E8D5A7]',
        ribbonDotClass: 'bg-[#E8D5A7] shadow-[0_0_10px_#E8D5A7]',
        ribbonCtaClass:
          'border border-[#E8D5A7]/45 bg-[#154229] text-[#F6F2E7] shadow-[0_0_18px_rgba(232,213,167,0.22)] hover:bg-[#1C5736]',
        heroDockBgClass:
          'bg-[radial-gradient(85%_120%_at_85%_10%,rgba(232,213,167,0.22)_0%,rgba(13,34,22,0.92)_48%,rgba(7,16,11,0.98)_100%)]',
        heroDockBorderClass: 'border-t border-[#E8D5A7]/30',
        heroDockTopBeamClass:
          'bg-gradient-to-r from-transparent via-[#E8D5A7] to-transparent shadow-[0_0_16px_rgba(232,213,167,0.65)]',
        heroDockChipClass:
          'border border-[#E8D5A7]/26 bg-[#13291C]/85 text-[#F6F2E7]',
        heroPulseGlowClass:
          'bg-[radial-gradient(65%_100%_at_75%_50%,rgba(232,213,167,0.34)_0%,rgba(76,183,90,0.2)_54%,transparent_76%)]',
        heroRippleRingClass:
          'border border-[#E8D5A7]/42 shadow-[0_0_20px_rgba(232,213,167,0.28)]',
        heroBadgeClass: 'border border-[#E8D5A7]/35 bg-[#E8D5A7]/12 text-[#E8D5A7]',
        heroHighlightClass: 'text-[#E8D5A7]',
        heroLinkClass: 'text-[#F6F2E7] group-hover:text-[#E8D5A7]',
      };

    case 'rose':
      return {
        mood,
        titleFa: activeName || 'جشنواره ویژه آویدا',
        dateLabelFa,
        ctaLabelFa: 'ورود به کمپین',
        targetTo: '/black-friday',
        ribbonBgClass:
          'bg-[linear-gradient(90deg,#12060C_0%,#2C0E1D_50%,#12060C_100%)]',
        ribbonBorderClass: 'border-b border-[#F472B6]/30',
        ribbonTextClass: 'text-[#FDF2F8]',
        ribbonAccentTextClass: 'text-[#F9A8D4]',
        ribbonDotClass: 'bg-[#F472B6] shadow-[0_0_10px_#F472B6]',
        ribbonCtaClass:
          'border border-[#F9A8D4]/40 bg-[#9D174D] text-white hover:bg-[#BE185D]',
        heroDockBgClass:
          'bg-[radial-gradient(85%_120%_at_85%_10%,rgba(244,114,182,0.24)_0%,rgba(30,10,20,0.92)_48%,rgba(12,6,10,0.98)_100%)]',
        heroDockBorderClass: 'border-t border-[#F472B6]/30',
        heroDockTopBeamClass:
          'bg-gradient-to-r from-transparent via-[#F9A8D4] to-transparent shadow-[0_0_16px_rgba(244,114,182,0.65)]',
        heroDockChipClass:
          'border border-[#F9A8D4]/25 bg-[#290E1C]/85 text-[#FDF2F8]',
        heroPulseGlowClass:
          'bg-[radial-gradient(65%_100%_at_75%_50%,rgba(244,114,182,0.4)_0%,rgba(157,23,77,0.2)_54%,transparent_76%)]',
        heroRippleRingClass:
          'border border-[#F9A8D4]/42 shadow-[0_0_20px_rgba(244,114,182,0.32)]',
        heroBadgeClass: 'border border-[#F9A8D4]/30 bg-[#9D174D]/25 text-[#F9A8D4]',
        heroHighlightClass: 'text-[#F9A8D4]',
        heroLinkClass: 'text-[#FDF2F8] group-hover:text-[#F9A8D4]',
      };

    case 'emerald':
    default:
      return {
        mood: 'emerald',
        titleFa: activeName || 'جشنواره فصلی کلینیک آویدا',
        dateLabelFa,
        ctaLabelFa: 'ورود به کمپین',
        targetTo: '/black-friday',
        ribbonBgClass:
          'bg-[linear-gradient(90deg,#06130C_0%,#0E301D_50%,#06130C_100%)]',
        ribbonBorderClass: 'border-b border-[#4CB75A]/30',
        ribbonTextClass: 'text-[#ECFDF3]',
        ribbonAccentTextClass: 'text-[#86EFAC]',
        ribbonDotClass: 'bg-[#4CB75A] shadow-[0_0_10px_#4CB75A]',
        ribbonCtaClass:
          'border border-[#86EFAC]/35 bg-[#15472B] text-[#ECFDF3] shadow-[0_0_18px_rgba(76,183,90,0.28)] hover:bg-[#1B5C38]',
        heroDockBgClass:
          'bg-[radial-gradient(85%_120%_at_85%_10%,rgba(76,183,90,0.25)_0%,rgba(10,30,19,0.92)_48%,rgba(6,14,10,0.98)_100%)]',
        heroDockBorderClass: 'border-t border-[#4CB75A]/30',
        heroDockTopBeamClass:
          'bg-gradient-to-r from-transparent via-[#86EFAC] to-transparent shadow-[0_0_16px_rgba(76,183,90,0.7)]',
        heroDockChipClass:
          'border border-[#86EFAC]/25 bg-[#0D2818]/85 text-[#ECFDF3]',
        heroPulseGlowClass:
          'bg-[radial-gradient(65%_100%_at_75%_50%,rgba(76,183,90,0.42)_0%,rgba(24,118,64,0.18)_54%,transparent_76%)]',
        heroRippleRingClass:
          'border border-[#86EFAC]/42 shadow-[0_0_20px_rgba(76,183,90,0.32)]',
        heroBadgeClass: 'border border-[#86EFAC]/30 bg-[#14532D]/40 text-[#86EFAC]',
        heroHighlightClass: 'text-[#86EFAC]',
        heroLinkClass: 'text-[#ECFDF3] group-hover:text-[#86EFAC]',
      };
  }
}
