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
  // Hero inline event strip styling
  heroStripClass: string;
  heroPulseGlowClass: string;
  heroRippleRingClass: string;
  heroGlowEdgeClass: string;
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
        heroStripClass:
          'border border-[#E11D48]/32 bg-[linear-gradient(105deg,rgba(24,5,10,0.92)_0%,rgba(46,9,18,0.84)_52%,rgba(12,5,8,0.92)_100%)] shadow-[0_12px_36px_rgba(0,0,0,0.45),0_0_28px_rgba(200,30,50,0.16)] hover:border-[#FB7185]/55 hover:shadow-[0_14px_40px_rgba(0,0,0,0.5),0_0_36px_rgba(225,29,72,0.26)]',
        heroPulseGlowClass:
          'bg-[radial-gradient(70%_115%_at_50%_50%,rgba(225,29,72,0.58)_0%,rgba(200,30,50,0.24)_52%,transparent_78%)]',
        heroRippleRingClass:
          'border border-[#FB7185]/65 shadow-[0_0_22px_rgba(225,29,72,0.45)]',
        heroGlowEdgeClass:
          'bg-gradient-to-b from-[#FB7185] via-[#E11D48] to-[#881337] shadow-[0_0_12px_rgba(225,29,72,0.8)]',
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
        heroStripClass:
          'border border-[#F43F5E]/30 bg-[linear-gradient(105deg,rgba(26,6,13,0.9)_0%,rgba(14,32,22,0.88)_100%)] shadow-[0_12px_36px_rgba(0,0,0,0.45),0_0_26px_rgba(244,63,94,0.14)] hover:border-[#FDA4AF]/50',
        heroPulseGlowClass:
          'bg-[radial-gradient(70%_115%_at_50%_50%,rgba(244,63,94,0.52)_0%,rgba(76,183,90,0.2)_55%,transparent_78%)]',
        heroRippleRingClass:
          'border border-[#FDA4AF]/60 shadow-[0_0_20px_rgba(244,63,94,0.4)]',
        heroGlowEdgeClass:
          'bg-gradient-to-b from-[#FDA4AF] via-[#E11D48] to-[#4CB75A]',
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
        heroStripClass:
          'border border-[#E8D5A7]/28 bg-[linear-gradient(105deg,rgba(10,30,19,0.9)_0%,rgba(30,28,16,0.84)_100%)] shadow-[0_12px_36px_rgba(0,0,0,0.45),0_0_24px_rgba(232,213,167,0.12)] hover:border-[#E8D5A7]/50',
        heroPulseGlowClass:
          'bg-[radial-gradient(70%_115%_at_50%_50%,rgba(232,213,167,0.42)_0%,rgba(76,183,90,0.24)_54%,transparent_78%)]',
        heroRippleRingClass:
          'border border-[#E8D5A7]/55 shadow-[0_0_20px_rgba(232,213,167,0.32)]',
        heroGlowEdgeClass: 'bg-gradient-to-b from-[#E8D5A7] via-[#4CB75A] to-[#154229]',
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
        heroStripClass:
          'border border-[#F472B6]/28 bg-[linear-gradient(105deg,rgba(28,10,20,0.92)_0%,rgba(14,7,12,0.92)_100%)] shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:border-[#F9A8D4]/50',
        heroPulseGlowClass:
          'bg-[radial-gradient(70%_115%_at_50%_50%,rgba(244,114,182,0.5)_0%,rgba(157,23,77,0.24)_54%,transparent_78%)]',
        heroRippleRingClass:
          'border border-[#F9A8D4]/55 shadow-[0_0_20px_rgba(244,114,182,0.38)]',
        heroGlowEdgeClass: 'bg-gradient-to-b from-[#F9A8D4] via-[#DB2777] to-[#831843]',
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
        heroStripClass:
          'border border-[#4CB75A]/30 bg-[linear-gradient(105deg,rgba(10,32,20,0.9)_0%,rgba(6,18,11,0.92)_100%)] shadow-[0_12px_36px_rgba(0,0,0,0.45),0_0_24px_rgba(76,183,90,0.14)] hover:border-[#86EFAC]/50',
        heroPulseGlowClass:
          'bg-[radial-gradient(70%_115%_at_50%_50%,rgba(76,183,90,0.5)_0%,rgba(24,118,64,0.22)_54%,transparent_78%)]',
        heroRippleRingClass:
          'border border-[#86EFAC]/55 shadow-[0_0_20px_rgba(76,183,90,0.4)]',
        heroGlowEdgeClass: 'bg-gradient-to-b from-[#86EFAC] via-[#4CB75A] to-[#14532D]',
        heroBadgeClass: 'border border-[#86EFAC]/30 bg-[#14532D]/40 text-[#86EFAC]',
        heroHighlightClass: 'text-[#86EFAC]',
        heroLinkClass: 'text-[#ECFDF3] group-hover:text-[#86EFAC]',
      };
  }
}
