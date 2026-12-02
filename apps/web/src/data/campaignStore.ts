import { useEffect, useState } from 'react';

export type LeadStatus =
  | 'جدید'
  | 'تماس و پیگیری'
  | 'ارجاع به پذیرش'
  | 'رزرو نهایی'
  | 'عدم پاسخ'
  | 'انصراف';

export type CrmSyncStatus = 'ارسال‌شده به CRM' | 'در صف ارسال CRM' | 'خطای ارسال CRM';

export type TreatmentKey =
  | 'implant-base'
  | 'implant-crown'
  | 'laminate'
  | 'both'
  | 'root-canal'
  | 'filling'
  | 'surgery'
  | 'general';

export interface CampaignLead {
  id: string;
  fullName: string;
  phone: string;
  treatment: TreatmentKey;
  createdAtFa: string;
  dayFa: string;
  source: string;
  campaignId?: string;
  status: LeadStatus;
  crmStatus: CrmSyncStatus;
  note: string;
}

export type AdApprovalStatus =
  | 'پیش‌نویس'
  | 'در انتظار تأیید مدیریت'
  | 'تأیید مدیریت شد'
  | 'در حال اجرا'
  | 'متوقف'
  | 'پایان‌یافته';

export interface AdChannel {
  id: string;
  name: string;
  code: string;
  platformType: string;
  placementType: string;
  proposedBudget: number;
  actualSpend: number;
  schedule: string;
  status: AdApprovalStatus;
  clicks: number;
}

export interface DiscountRow {
  id: TreatmentKey;
  title: string;
  subtitle: string;
  cashPercent: number;
  installmentPercent: number;
  basePriceToman: number | null;
  image: string;
  featured?: boolean;
}

export type TestimonialCategory = 'implant' | 'veneer' | 'root-filling' | 'surgery';

export interface PatientTestimonialItem {
  id: string;
  title: string;
  patientName: string;
  category: TestimonialCategory;
  mediaType: 'video' | 'image';
  mediaUrl: string;
  posterUrl?: string;
  description: string;
  createdAtFa: string;
}

export type StaffRole = 'superadmin' | 'campaign_manager' | 'supervisor' | 'member';

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  superadmin: 'سوپرادمین / مدیریت ارشد',
  campaign_manager: 'مدیر کمپین و سرپرست',
  supervisor: 'سرپرست بخش',
  member: 'کارشناس بخش',
};

export type PermissionKey =
  | 'leads'
  | 'chats'
  | 'campaigns'
  | 'services'
  | 'services_manage'
  | 'team'
  | 'testimonials'
  | 'ads'
  | 'report'
  | 'settings'
  | 'live_campaign'
  | 'pricing_edit'
  | 'crm_sync';

export const ALL_PERMISSION_KEYS: PermissionKey[] = [
  'leads',
  'chats',
  'campaigns',
  'services',
  'services_manage',
  'team',
  'testimonials',
  'ads',
  'report',
  'settings',
  'live_campaign',
  'pricing_edit',
  'crm_sync',
];

export const PERMISSION_LABELS: Record<PermissionKey, string> = {
  leads: 'داشبورد لیدها و بورد درگ‌اند‌دراپ',
  chats: 'سابقه چت‌بات، سوالات پرتکرار و پیشنهاد آفر',
  campaigns: 'مدیریت و سابقه کمپین‌ها',
  services: 'دسته‌بندی خدمات (مشاهده و افزودن)',
  services_manage: 'ویرایش و حذف فهرست خدمات',
  team: 'تیم‌ها، اعضا، پرسنل و لاگ عملکرد',
  testimonials: 'نمونه‌کار و ویدیوی آپارات',
  ads: 'تبلیغات و بنرها',
  report: 'قیف تبدیل و گزارش داده زنده سرور',
  settings: 'تنظیمات، هوش مصنوعی و CRM',
  live_campaign: 'حالت لایو کمپین (ظرفیت و مهلت)',
  pricing_edit: 'ادیت کمپین، قیمت‌ها، تخفیف‌ها و بودجه',
  crm_sync: 'ارسال و همگام‌سازی مستقیم با CRM',
};

export function defaultPermissionsForRole(role: StaffRole | 'admin'): PermissionKey[] {
  if (role === 'superadmin') return ALL_PERMISSION_KEYS;
  if (role === 'campaign_manager') {
    return [
      'leads',
      'chats',
      'campaigns',
      'services',
      'services_manage',
      'team',
      'testimonials',
      'ads',
      'report',
      'settings',
      'live_campaign',
      'pricing_edit',
    ];
  }
  if (role === 'supervisor' || role === 'admin') {
    return ['leads', 'chats', 'report', 'crm_sync'];
  }
  return ['leads', 'report'];
}

export interface DepartmentItem {
  id: string;
  name: string;
  supervisorName: string;
  supervisorEmail: string;
  description: string;
  createdAtFa: string;
}

export interface StaffMemberItem {
  id: string;
  rawId?: number;
  fullName: string;
  email: string;
  departmentId: string;
  departmentName: string;
  role: StaffRole;
  permissions?: PermissionKey[];
  createdAtFa: string;
}

export interface AuditLogItem {
  id: string;
  rawId?: number;
  actorName: string;
  actorEmail: string;
  actorRole: string;
  departmentId: string;
  departmentName: string;
  actionType: string;
  actionTitle: string;
  details: string;
  createdAtFa: string;
}

export interface ServiceCategoryItem {
  id: string;
  title: string;
  categoryGroup: string;
  shortDesc: string;
  fullDesc: string;
  durationLabel: string;
  discountTag: string;
  image: string;
  aparatUrl?: string;
  isActive: boolean;
  createdAtFa: string;
}

export type CampaignStatus = 'فعال' | 'پیش‌نویس' | 'پایان‌یافته';

export interface CampaignRecord {
  id: string;
  name: string;
  slug: string;
  status: CampaignStatus;
  startDate: string;
  endDate: string;
  totalCapacity: number;
  maxDiscount: number;
  description: string;
  createdAtFa: string;
}

export function toAparatEmbedUrl(rawUrl?: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';
  // Already an embed URL
  if (url.includes('/video/video/embed/videohash/')) return url;
  // Match https://www.aparat.com/v/HASH or https://aparat.com/v/HASH
  const match = url.match(/aparat\.com\/v\/([a-zA-Z0-9_-]+)/i);
  if (match && match[1]) {
    return `https://www.aparat.com/video/video/embed/videohash/${match[1]}/vt/frame`;
  }
  return url;
}

export type CapacityMode = 'hybrid';

export interface ChatTurnItem {
  sender: 'user' | 'bot';
  text: string;
  timeFa?: string;
}

export interface ChatSessionRecord {
  sessionId: string;
  visitorName: string;
  visitorPhone: string;
  interestedTreatment: string;
  source: string;
  messages: ChatTurnItem[];
  topics: string[];
  suggestedOffer: string;
  customOffer: string;
  messageCount: number;
  createdAtFa: string;
  updatedAtFa: string;
}

export interface CampaignState {
  isActive: boolean;
  isBlackFridayTheme: boolean;
  startIso: string;
  endIso: string;
  totalCapacity: number;
  capacityOffset?: number;
  capacityMode: CapacityMode;
  notifyEmail: string;
  crmWebhookUrl: string;
  crmHmacConfigured: boolean;
  gapgptApiKeyConfigured?: boolean;
  pageViews: number;
  discounts: DiscountRow[];
  leads: CampaignLead[];
  ads: AdChannel[];
  testimonials: PatientTestimonialItem[];
  departments: DepartmentItem[];
  staff: StaffMemberItem[];
  auditLogs: AuditLogItem[];
  serviceCategories: ServiceCategoryItem[];
  campaigns: CampaignRecord[];
  chatSessions: ChatSessionRecord[];
}

const STORAGE_KEY = 'avida.campaign.store.v4';
const AUTH_KEY = 'avida.admin.session.v1';
const ADMIN_THEME_KEY = 'avida.admin.theme.v1';

export type AdminThemeMode = 'light' | 'dark';

export function getAdminTheme(): AdminThemeMode {
  try {
    const saved = localStorage.getItem(ADMIN_THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function setAdminTheme(mode: AdminThemeMode): void {
  try {
    localStorage.setItem(ADMIN_THEME_KEY, mode);
    window.dispatchEvent(new CustomEvent('avida-admin-theme-updated'));
  } catch {
    // ignore
  }
}

export function useAdminTheme() {
  const [theme, setThemeState] = useState<AdminThemeMode>(() => getAdminTheme());

  useEffect(() => {
    const sync = () => setThemeState(getAdminTheme());
    window.addEventListener('avida-admin-theme-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('avida-admin-theme-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleTheme = () => {
    const next: AdminThemeMode = theme === 'light' ? 'dark' : 'light';
    setAdminTheme(next);
  };

  return { theme, setTheme: setAdminTheme, toggleTheme };
}

export const TREATMENT_LABELS: Record<TreatmentKey, string> = {
  laminate: 'لمینیت و اصلاح طرح لبخند (۲۵٪ نقدی / ۱۵٪ اقساطی)',
  'implant-base': 'پایه ایمپلنت (۲۰٪ نقدی / ۱۰٪ اقساطی)',
  'implant-crown': 'پایه ایمپلنت همراه با روکش (۲۰٪ نقدی / ۱۰٪ اقساطی)',
  both: 'مشاوره هم‌زمان ایمپلنت و لمینیت',
  'root-canal': 'درمان ریشه (عصب‌کشی)',
  filling: 'ترمیم و پرکردن دندان',
  surgery: 'جراحی دندان و دندان عقل',
  general: 'معاینه و مشاوره عمومی دندانپزشکی',
};

export const TESTIMONIAL_CATEGORY_LABELS: Record<TestimonialCategory, string> = {
  implant: 'ایمپلنت دندان',
  veneer: 'لمینیت و زیبایی',
  'root-filling': 'درمان ریشه و ترمیم',
  surgery: 'جراحی دندان',
};

export interface LeadSourceChannel {
  code: string;
  label: string;
  badgeColor: string;
  queryValue: string;
}

export const LEAD_SOURCE_CHANNELS: LeadSourceChannel[] = [
  {
    code: 'instagram',
    label: 'اینستاگرام (دایرکت / بیو)',
    badgeColor: 'border-[#E1306C]/40 bg-[#E1306C]/15 text-[#F472B6]',
    queryValue: 'instagram',
  },
  {
    code: 'telegram',
    label: 'تلگرام',
    badgeColor: 'border-[#229ED9]/40 bg-[#229ED9]/15 text-[#7DD3FC]',
    queryValue: 'telegram',
  },
  {
    code: 'whatsapp',
    label: 'واتساپ',
    badgeColor: 'border-[#25D366]/40 bg-[#25D366]/15 text-[#86EFAC]',
    queryValue: 'whatsapp',
  },
  {
    code: 'rubika',
    label: 'روبیکا',
    badgeColor: 'border-[#A855F7]/40 bg-[#A855F7]/15 text-[#E9D5FF]',
    queryValue: 'rubika',
  },
  {
    code: 'bale',
    label: 'پیام‌رسان بله',
    badgeColor: 'border-[#38BDF8]/40 bg-[#38BDF8]/15 text-[#BAE6FD]',
    queryValue: 'bale',
  },
  {
    code: 'in-person',
    label: 'مراجعه حضوری کلینیک',
    badgeColor: 'border-[#EAD8B0]/45 bg-[#EAD8B0]/15 text-[#EAD8B0]',
    queryValue: 'in-person',
  },
  {
    code: 'phone-call',
    label: 'تماس تلفنی مستقیم',
    badgeColor: 'border-[#4CB75A]/45 bg-[#4CB75A]/15 text-[#86EFAC]',
    queryValue: 'phone-call',
  },
  {
    code: 'sms',
    label: 'پیامک تبلیغاتی (SMS)',
    badgeColor: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
    queryValue: 'sms',
  },
  {
    code: 'referral',
    label: 'معرفی مراجعین قبلی',
    badgeColor: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
    queryValue: 'referral',
  },
  {
    code: 'website',
    label: 'ورود مستقیم وب‌سایت',
    badgeColor: 'border-white/20 bg-white/10 text-[#F5F0E6]',
    queryValue: 'website',
  },
];

const SOURCE_SESSION_KEY = 'avida:tracked-source-v1';
const CAMPAIGN_SESSION_KEY = 'avida:tracked-campaign-v1';

export function formatLeadSourceFa(rawSource?: string): string {
  const s = (rawSource || '').trim();
  if (!s) return 'ورود مستقیم وب‌سایت';
  const lower = s.toLowerCase();
  if (lower.includes('tpsell') || lower.includes('tapsell') || lower.includes('تپسل'))
    return 'تپسل (تبلیغات کلیکی)';
  if (lower.includes('yektanet') || lower.includes('یکتانت'))
    return 'یکتانت (تبلیغات کلیکی)';
  if (lower.includes('google') || lower.includes('gads') || lower.includes('گوگل'))
    return 'گوگل ادز (تبلیغات کلیکی)';
  if (lower.includes('divar') || lower.includes('دیوار')) return 'دیوار';
  if (lower.includes('instagram') || lower.includes('اینستا')) return 'اینستاگرام (دایرکت / بیو)';
  if (lower.includes('telegram') || lower.includes('تلگرام')) return 'تلگرام';
  if (lower.includes('whatsapp') || lower.includes('واتساپ')) return 'واتساپ';
  if (lower.includes('rubika') || lower.includes('روبیکا')) return 'روبیکا';
  if (lower.includes('bale') || lower === 'بله' || lower.includes('پیام‌رسان بله')) return 'پیام‌رسان بله';
  if (lower.includes('in-person') || lower.includes('حضوری')) return 'مراجعه حضوری کلینیک';
  if (lower.includes('phone') || lower.includes('تلفن')) return 'تماس تلفنی مستقیم';
  if (lower.includes('sms') || lower.includes('پیامک')) return 'پیامک تبلیغاتی (SMS)';
  if (lower.includes('referral') || lower.includes('معرفی')) return 'معرفی مراجعین قبلی';
  if (lower.includes('labkhandyar') || lower.includes('لبخند')) return 'چت‌بات لبخند یار';
  if (lower === 'website' || lower === 'ورود مستقیم') return 'ورود مستقیم وب‌سایت';
  return s;
}

export function getLeadSourceBadgeClass(rawSource?: string): string {
  const formatted = formatLeadSourceFa(rawSource);
  const found = LEAD_SOURCE_CHANNELS.find((c) => c.label === formatted);
  return found ? found.badgeColor : 'border-[#EAD8B0]/30 bg-black/45 text-[#EAD8B0]';
}

export function captureUrlTrackingSource(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmCampaign = params.get('utm_campaign') || params.get('campaign');
    const pathMatch = window.location.pathname.match(/^\/(?:campaign|c)\/([^/?#]+)/i);
    const slugFromPath = pathMatch?.[1] ? decodeURIComponent(pathMatch[1]).trim() : '';
    const activeSlug = (utmCampaign || slugFromPath || '').trim();

    if (activeSlug) {
      sessionStorage.setItem(CAMPAIGN_SESSION_KEY, activeSlug);
      localStorage.setItem(CAMPAIGN_SESSION_KEY, activeSlug);
    }

    const src =
      params.get('src') ||
      params.get('utm_source') ||
      params.get('source') ||
      params.get('channel') ||
      activeSlug;
    const med = params.get('utm_medium');
    if (src && src.trim()) {
      const raw = med ? `${src.trim()} / ${med.trim()}` : src.trim();
      const label = formatLeadSourceFa(raw);
      sessionStorage.setItem(SOURCE_SESSION_KEY, label);
      localStorage.setItem(SOURCE_SESSION_KEY, label);
      return label;
    }
    return (
      sessionStorage.getItem(SOURCE_SESSION_KEY) ||
      localStorage.getItem(SOURCE_SESSION_KEY) ||
      null
    );
  } catch {
    return null;
  }
}

export function getActiveTrackedCampaignSlug(): string {
  if (typeof window === 'undefined') return '';
  try {
    captureUrlTrackingSource();
    return (
      sessionStorage.getItem(CAMPAIGN_SESSION_KEY) ||
      localStorage.getItem(CAMPAIGN_SESSION_KEY) ||
      ''
    );
  } catch {
    return '';
  }
}

export function getActiveCampaignPublicPath(state: CampaignState): string {
  const active = (state.campaigns || []).find((c) => c.status === 'فعال') || state.campaigns?.[0];
  if (!active || !active.slug || active.slug === 'black-friday-1405') {
    return '/black-friday';
  }
  return `/campaign/${active.slug}`;
}

export function getActiveTrackedSource(fallback = 'ورود مستقیم وب‌سایت'): string {
  const tracked = captureUrlTrackingSource();
  return tracked || fallback;
}

const DEFAULT_DISCOUNTS: DiscountRow[] = [
  {
    id: 'implant-base',
    title: 'پایه ایمپلنت',
    subtitle: 'بررسی گزینه درمانی متناسب با وضعیت استخوان فک پس از معاینه',
    cashPercent: 20,
    installmentPercent: 10,
    basePriceToman: null,
    image: '/images/bf/gift-implant-hero.jpg',
  },
  {
    id: 'implant-crown',
    title: 'پایه ایمپلنت همراه با روکش',
    subtitle: 'درمان کامل کاشت و روکش نهایی بر اساس طرح درمان پزشک',
    cashPercent: 20,
    installmentPercent: 10,
    basePriceToman: null,
    image: '/images/bf/marble-tooth.jpg',
  },
  {
    id: 'laminate',
    title: 'لمینیت',
    subtitle: 'طراحی لبخند هماهنگ با فرم چهره پس از ارزیابی سلامت لثه و مینا',
    cashPercent: 25,
    installmentPercent: 15,
    basePriceToman: null,
    image: '/images/smile-after-768.webp',
    featured: true,
  },
];

const INITIAL_STATE: CampaignState = {
  isActive: true,
  isBlackFridayTheme: true,
  startIso: '2026-11-22T08:00:00+03:30',
  endIso: '2026-12-03T23:59:59+03:30',
  totalCapacity: 51,
  capacityMode: 'hybrid',
  notifyEmail: '',
  crmWebhookUrl: '',
  crmHmacConfigured: false,
  gapgptApiKeyConfigured: false,
  pageViews: 0,
  discounts: DEFAULT_DISCOUNTS,
  leads: [],
  ads: [],
  testimonials: [
    {
      id: 'item-1',
      title: 'اصلاح طرح لبخند و لمینیت سرامیکی',
      patientName: 'مراجع زیبایی کلینیک آویدا',
      category: 'veneer',
      mediaType: 'image',
      mediaUrl: '/images/smile-after-1536.webp',
      description:
        'طراحی لبخند هماهنگ با فرم چهره با حفظ سلامت لثه و مینای دندان به همراه پیگیری‌های دوره‌ای پس از درمان.',
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'item-2',
      title: 'کاشت پایه ایمپلنت و روکش نهایی',
      patientName: 'مراجع ایمپلنت کلینیک آویدا',
      category: 'implant',
      mediaType: 'image',
      mediaUrl: '/images/bf/gift-implant-hero.jpg',
      description:
        'جایگزینی دندان از دست رفته با پایه ایمپلنت استاندارد، تا یک‌سال گارانتی درمان و پیگیری مستمر پس از جراحی.',
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'item-3',
      title: 'درمان ریشه و بازسازی تاج دندان',
      patientName: 'مراجع درمانی کلینیک آویدا',
      category: 'root-filling',
      mediaType: 'image',
      mediaUrl: '/images/bf/marble-tooth.jpg',
      description:
        'پاکسازی و پلمپ کامل کانال‌های ریشه جهت حفظ دندان طبیعی در محیط آرام و استریل کلینیک آویدا گرگان.',
      createdAtFa: 'آذر ۱۴۰۵',
    },
  ],
  departments: [
    {
      id: 'management',
      name: 'بخش مدیریت',
      supervisorName: 'خانم کردی',
      supervisorEmail: 'kordi@clinicavida.ir',
      description: 'مدیریت کل کمپین‌ها، قیمت‌ها، پرسنل، لاگ عملکرد، هوش مصنوعی و اتصال CRM کلینیک آویدا',
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'content',
      name: 'بخش تولید محتوا',
      supervisorName: 'خانم مرتضوی',
      supervisorEmail: 'mortazavi@clinicavida.ir',
      description: 'سرپرستی تولید محتوا، مدیریت کمپین، خدمات، نمونه‌کارهای ویدیویی آپارات و بنرها (۱ سرپرست و ۲ کارشناس)',
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'crm',
      name: 'امور مشتریان، تماس و CRM',
      supervisorName: 'خانم حسینی',
      supervisorEmail: 'hosseini@clinicavida.ir',
      description: 'بخش ۵ تماس و پیگیری مشاور، مدیریت بورد لیدها و همگام‌سازی مستقیم با نرم‌افزار CRM کلینیک',
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'reception',
      name: 'بخش پذیرش',
      supervisorName: 'خانم سید النگی و خانم تیموری',
      supervisorEmail: 'seyedalangi@clinicavida.ir',
      description: 'هماهنگی نوبت معاینه حضوری، پذیرش مراجعین ارجاع‌شده و ثبت رزرو نهایی درمان',
      createdAtFa: 'آذر ۱۴۰۵',
    },
  ],
  staff: [
    {
      id: 'staff-1',
      fullName: 'سوپرادمین کلینیک آویدا',
      email: 'superadmin@clinicavida.ir',
      departmentId: 'management',
      departmentName: 'بخش مدیریت',
      role: 'superadmin',
      permissions: ALL_PERMISSION_KEYS,
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'staff-2',
      fullName: 'خانم کردی',
      email: 'kordi@clinicavida.ir',
      departmentId: 'management',
      departmentName: 'بخش مدیریت',
      role: 'superadmin',
      permissions: ALL_PERMISSION_KEYS,
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'staff-3',
      fullName: 'خانم مرتضوی',
      email: 'mortazavi@clinicavida.ir',
      departmentId: 'content',
      departmentName: 'بخش تولید محتوا',
      role: 'campaign_manager',
      permissions: [
        'leads',
        'chats',
        'campaigns',
        'services',
        'services_manage',
        'team',
        'testimonials',
        'ads',
        'report',
        'settings',
        'live_campaign',
        'pricing_edit',
      ],
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'staff-4',
      fullName: 'آقای عباسیان',
      email: 'abbasian@clinicavida.ir',
      departmentId: 'content',
      departmentName: 'بخش تولید محتوا',
      role: 'member',
      permissions: ['services', 'testimonials', 'ads', 'report'],
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'staff-5',
      fullName: 'خانم ذورقی',
      email: 'zoraghi@clinicavida.ir',
      departmentId: 'content',
      departmentName: 'بخش تولید محتوا',
      role: 'member',
      permissions: ['ads', 'report'],
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'staff-6',
      fullName: 'خانم حسینی',
      email: 'hosseini@clinicavida.ir',
      departmentId: 'crm',
      departmentName: 'امور مشتریان، تماس و CRM',
      role: 'supervisor',
      permissions: ['leads', 'report', 'crm_sync'],
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'staff-7',
      fullName: 'خانم سید النگی',
      email: 'seyedalangi@clinicavida.ir',
      departmentId: 'reception',
      departmentName: 'بخش پذیرش',
      role: 'member',
      permissions: ['leads', 'report'],
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'staff-8',
      fullName: 'خانم تیموری',
      email: 'teymouri@clinicavida.ir',
      departmentId: 'reception',
      departmentName: 'بخش پذیرش',
      role: 'member',
      permissions: ['leads', 'report'],
      createdAtFa: 'آذر ۱۴۰۵',
    },
  ],
  auditLogs: [],
  serviceCategories: [
    {
      id: 'implant',
      title: 'ایمپلنت دندان',
      categoryGroup: 'ایمپلنت و جراحی',
      shortDesc: 'کاشت دائمی با برندهای معتبر و تا یک‌سال گارانتی درمان',
      fullDesc:
        'ایمپلنت دندان جایگزین استاندارد و ماندگار برای دندان‌های از دست رفته است. انتخاب نوع پایه و طرح درمان پس از معاینه تخصصی انجام می‌شود.',
      durationLabel: 'جراحی پایه در ۱ جلسه به همراه پیگیری پس از جراحی',
      discountTag: '۲۰٪ تخفیف',
      image: '/images/bf/gift-implant-hero.jpg',
      aparatUrl: '',
      isActive: true,
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'veneer',
      title: 'لمینیت و زیبایی',
      categoryGroup: 'زیبایی و اصلاح طرح لبخند',
      shortDesc: 'طراحی لبخند سرامیکی طبیعی و ظریف',
      fullDesc:
        'لمینیت سرامیکی پوسته‌ای ظریف، مقاوم و همرنگ دندان برای اصلاح فرم، رنگ و فاصله‌های دندانی با حفظ حداکثری بافت دندان.',
      durationLabel: '۲ تا ۳ جلسه پس از تأیید طرح لبخند به همراه پیگیری پس از درمان',
      discountTag: '۲۵٪ تخفیف',
      image: '/images/smile-after-768.webp',
      aparatUrl: '',
      isActive: true,
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'root-canal',
      title: 'درمان ریشه (عصب‌کشی)',
      categoryGroup: 'درمان‌های عمومی و ریشه',
      shortDesc: 'عصب‌کشی دقیق و حفظ دندان طبیعی',
      fullDesc:
        'درمان ریشه (عصب‌کشی و عصب‌کشی مجدد) با هدف حفظ دندان طبیعی و رفع عفونت با تجهیزات مدرن و پیگیری پس از درمان.',
      durationLabel: '۱ تا ۲ جلسه بسته به تعداد کانال‌ها به همراه پیگیری پس از درمان',
      discountTag: '',
      image: '/images/bf/marble-tooth.jpg',
      aparatUrl: '',
      isActive: true,
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'filling',
      title: 'ترمیم و پرکردن دندان',
      categoryGroup: 'درمان‌های عمومی و ریشه',
      shortDesc: 'ترمیم کامپوزیت همرنگ و بازسازی دندان',
      fullDesc:
        'ترمیم پوسیدگی‌ها و شکستگی‌های دندانی با کامپوزیت‌های همرنگ دندان و حفظ حداکثر بافت سالم.',
      durationLabel: '۱ جلسه (۳۰ تا ۴۵ دقیقه) به همراه پیگیری پس از درمان',
      discountTag: '',
      image: '/images/bf/dentist-specialist.jpg',
      aparatUrl: '',
      isActive: true,
      createdAtFa: 'آذر ۱۴۰۵',
    },
    {
      id: 'surgery',
      title: 'جراحی دندان عقل',
      categoryGroup: 'ایمپلنت و جراحی',
      shortDesc: 'جراحی کم‌تهاجمی دندان‌های نهفته و نیمه‌نهفته',
      fullDesc:
        'کشیدن و جراحی دندان‌های عقل نهفته و نیمه‌نهفته پس از بررسی عکس کلی از فک (OPG) با تکنیک‌های کم‌تهاجمی.',
      durationLabel: '۱ جلسه به همراه پیگیری پس از جراحی',
      discountTag: '',
      image: '/images/hero-treatment-room-1280.webp',
      aparatUrl: '',
      isActive: true,
      createdAtFa: 'آذر ۱۴۰۵',
    },
  ],
  campaigns: [
    {
      id: 'bf-1405',
      name: 'جشنواره بلک فرایدی و روز مادر (آذر ۱۴۰۵)',
      slug: 'black-friday-1405',
      status: 'فعال',
      startDate: '2026-11-22',
      endDate: '2026-12-03',
      totalCapacity: 51,
      maxDiscount: 25,
      description:
        'جشنواره ویژه ایمپلنت (۲۰٪ نقدی / ۱۰٪ اقساطی) و لمینیت (۲۵٪ نقدی / ۱۵٪ اقساطی) با ظرفیت ۵۱ نفر',
      createdAtFa: 'آذر ۱۴۰۵',
    },
  ],
  chatSessions: [],
};

function sanitizeDiscounts(rows?: DiscountRow[]): DiscountRow[] {
  if (!Array.isArray(rows) || rows.length === 0) return DEFAULT_DISCOUNTS;
  return DEFAULT_DISCOUNTS.map((def) => {
    const found = rows.find((r) => r.id === def.id);
    if (!found) return def;
    return {
      ...def,
      title: found.title || def.title,
      subtitle: found.subtitle || def.subtitle,
      cashPercent: Number(found.cashPercent) > 0 ? Number(found.cashPercent) : def.cashPercent,
      installmentPercent:
        Number(found.installmentPercent) > 0
          ? Number(found.installmentPercent)
          : def.installmentPercent,
      basePriceToman:
        found.basePriceToman && Number(found.basePriceToman) > 0
          ? Number(found.basePriceToman)
          : null,
      featured: def.featured,
    };
  });
}

function sanitizeState(raw: Partial<CampaignState> | null | undefined): CampaignState {
  if (!raw) return INITIAL_STATE;
  return {
    ...INITIAL_STATE,
    ...raw,
    totalCapacity: Number(raw.totalCapacity) > 0 ? Number(raw.totalCapacity) : 51,
    capacityMode: 'hybrid',
    discounts: sanitizeDiscounts(raw.discounts),
    leads: Array.isArray(raw.leads) ? raw.leads : [],
    ads: Array.isArray(raw.ads) ? raw.ads : [],
    testimonials:
      Array.isArray(raw.testimonials) && raw.testimonials.length > 0
        ? raw.testimonials
        : INITIAL_STATE.testimonials,
    departments:
      Array.isArray(raw.departments) && raw.departments.length > 0
        ? raw.departments
        : INITIAL_STATE.departments,
    staff:
      Array.isArray(raw.staff) && raw.staff.length > 0
        ? raw.staff
        : INITIAL_STATE.staff,
    auditLogs: Array.isArray(raw.auditLogs) ? raw.auditLogs : [],
    serviceCategories:
      Array.isArray(raw.serviceCategories) && raw.serviceCategories.length > 0
        ? raw.serviceCategories
        : INITIAL_STATE.serviceCategories,
    campaigns:
      Array.isArray(raw.campaigns) && raw.campaigns.length > 0
        ? raw.campaigns
        : INITIAL_STATE.campaigns,
    chatSessions: Array.isArray(raw.chatSessions) ? raw.chatSessions : [],
  };
}

export function normalizeIranPhone(value: string): string {
  let digits = value
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[\s()-]/g, '');
  if (digits.startsWith('+98')) digits = '0' + digits.slice(3);
  else if (digits.startsWith('0098')) digits = '0' + digits.slice(4);
  return digits;
}

export function loadCampaignState(): CampaignState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    return sanitizeState(JSON.parse(raw));
  } catch {
    return INITIAL_STATE;
  }
}

export function saveCampaignState(next: CampaignState): void {
  try {
    const clean = sanitizeState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    window.dispatchEvent(new CustomEvent('avida-campaign-updated'));
  } catch {
    // ignore storage errors
  }
}

export async function syncCampaignFromServer(): Promise<CampaignState | null> {
  try {
    const res = await fetch('/api/campaign', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = sanitizeState((await res.json()) as Partial<CampaignState>);
    saveCampaignState(data);
    return data;
  } catch {
    return null;
  }
}

export function computeConfirmedReservations(state: CampaignState): number {
  return state.leads.filter((l) => l.status === 'رزرو نهایی').length;
}

/**
 * Automatic daytime capacity decrement:
 * Between 08:00 AM and 24:00 Midnight Tehran time (+03:30), 1 spot is decremented
 * every 4 hours (4 spots/day: at 12:00, 16:00, 20:00, 24:00). Pauses overnight 00:00-08:00.
 */
export function computeDaytimeAutoUsed(startIso: string, nowMs = Date.now()): number {
  const TEHRAN_OFFSET_MS = (3 * 60 + 30) * 60 * 1000;
  const startDayMs = new Date('2026-11-22T00:00:00+03:30').getTime();
  if (nowMs <= startDayMs) return 0;

  const totalDaysElapsed = Math.floor((nowMs - startDayMs) / 86400000);
  let spotsUsed = 0;

  for (let d = 0; d <= totalDaysElapsed; d++) {
    const dayStartMs = startDayMs + d * 86400000;
    const windowOpenMs = dayStartMs + 8 * 3600000; // 08:00 Tehran
    const windowCloseMs = dayStartMs + 24 * 3600000; // 24:00 Tehran

    if (nowMs <= windowOpenMs) continue;
    const activeEndMs = Math.min(nowMs, windowCloseMs);
    const activeHours = (activeEndMs - windowOpenMs) / 3600000;
    // 1 spot every 4 active daytime hours (max 4 per day)
    spotsUsed += Math.min(4, Math.floor(activeHours / 4));
  }

  void TEHRAN_OFFSET_MS;
  void startIso;
  return spotsUsed;
}

export function computeRemainingCapacity(state: CampaignState): number {
  const confirmedUsed = computeConfirmedReservations(state);
  const autoDaytimeUsed = computeDaytimeAutoUsed(state.startIso);
  const totalUsed = Math.max(autoDaytimeUsed, confirmedUsed);
  const offset = Number(state.capacityOffset) || 0;
  return Math.max(0, Math.min(state.totalCapacity, state.totalCapacity - totalUsed + offset));
}

export function submitPublicLead(input: {
  fullName: string;
  phone: string;
  treatment: TreatmentKey;
  source?: string;
  campaignSlug?: string;
}): { ok: boolean; duplicate?: boolean; expired?: boolean; full?: boolean; message: string } {
  const state = loadCampaignState();
  const normalized = normalizeIranPhone(input.phone);
  const trackedSlug = (input.campaignSlug || getActiveTrackedCampaignSlug()).trim();
  const matchedCampaign = trackedSlug
    ? (state.campaigns || []).find(
        (c) => c.id === trackedSlug || c.slug.toLowerCase() === trackedSlug.toLowerCase()
      )
    : (state.campaigns || []).find((c) => c.status === 'فعال');
  const resolvedCampaignId = matchedCampaign?.id || 'bf-1405';

  if (!state.isActive || Date.now() >= new Date(state.endIso).getTime()) {
    return {
      ok: false,
      expired: true,
      message: 'مهلت ثبت درخواست در جشنواره به پایان رسیده است.',
    };
  }

  if (computeRemainingCapacity(state) <= 0) {
    return {
      ok: false,
      full: true,
      message: 'ظرفیت ویژهٔ این جشنواره تکمیل شده است.',
    };
  }

  const exists = state.leads.some((l) => normalizeIranPhone(l.phone) === normalized);
  if (exists) {
    return {
      ok: false,
      duplicate: true,
      message:
        'این شماره تماس پیش‌تر در جشنواره ثبت شده است. همکاران مشاوره کلینیک آویدا پس از بررسی با شما تماس خواهند گرفت.',
    };
  }

  const newLead: CampaignLead = {
    id: `lead-${Date.now()}`,
    fullName: input.fullName.trim(),
    phone: normalized,
    treatment: input.treatment,
    campaignId: resolvedCampaignId,
    createdAtFa: 'ثبت‌شده در جشنواره',
    dayFa: 'آذر ۱۴۰۵',
    source: input.source || 'ورود مستقیم',
    status: 'جدید',
    crmStatus: state.crmWebhookUrl ? 'ارسال‌شده به CRM' : 'در صف ارسال CRM',
    note: '',
  };

  saveCampaignState({
    ...state,
    leads: [newLead, ...state.leads],
  });

  fetch('/api/campaign/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: input.fullName.trim(),
      phone: normalized,
      treatment: input.treatment,
      source: input.source || 'ورود مستقیم',
      campaignId: resolvedCampaignId,
    }),
  })
    .then((r) => r.json())
    .then((res) => {
      if (res?.state) saveCampaignState(res.state);
    })
    .catch(() => {});

  try {
    localStorage.setItem('avida:bf-lead-completed', '1');
  } catch {
    // ignore
  }

  return {
    ok: true,
    message:
      'درخواست مشاوره شما با موفقیت ثبت شد. ثبت این فرم به معنای رزرو قطعی نوبت یا ظرفیت نیست؛ کارشناسان کلینیک آویدا گرگان پس از بررسی برای هماهنگی زمان معاینه و تأیید نهایی با شما تماس می‌گیرند.',
  };
}

let initialSyncDone = false;

export function useCampaignStore() {
  const [state, setState] = useState<CampaignState>(() => loadCampaignState());

  useEffect(() => {
    if (!initialSyncDone) {
      initialSyncDone = true;
      syncCampaignFromServer();
    }
    const sync = () => setState(loadCampaignState());
    window.addEventListener('avida-campaign-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('avida-campaign-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const updateState = (updater: (prev: CampaignState) => CampaignState) => {
    const prev = loadCampaignState();
    const next = sanitizeState(updater(prev));
    saveCampaignState(next);
    setState(next);

    fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        isActive: next.isActive,
        isBlackFridayTheme: next.isBlackFridayTheme,
        startIso: next.startIso,
        endIso: next.endIso,
        totalCapacity: next.totalCapacity,
        capacityOffset: Number(next.capacityOffset) || 0,
        capacityMode: 'hybrid',
        notifyEmail: next.notifyEmail,
        crmWebhookUrl: next.crmWebhookUrl,
        discounts: next.discounts,
      }),
    }).catch(() => {});
  };

  const confirmedCount = computeConfirmedReservations(state);
  const remainingCapacity = computeRemainingCapacity(state);
  const isCapacityFull = remainingCapacity <= 0;

  return {
    state,
    confirmedCount,
    remainingCapacity,
    isCapacityFull,
    maxDiscount: Math.max(...state.discounts.map((d) => d.cashPercent), 25),
    updateState,
  };
}

export interface AdminUser {
  email: string;
  role: StaffRole | 'admin';
  displayName?: string;
  departmentId?: string;
  departmentName?: string;
  permissions?: PermissionKey[];
}

export function resolveUserPermissions(
  user: AdminUser | null | undefined,
  staffList: StaffMemberItem[] = []
): PermissionKey[] {
  if (!user) return [];
  const cleanEmail = (user.email || '').trim().toLowerCase();
  if (cleanEmail === 'superadmin@clinicavida.ir' || cleanEmail === 'superadmin') {
    return ALL_PERMISSION_KEYS;
  }
  const matched = staffList.find((s) => s.email.toLowerCase() === cleanEmail);
  if (matched?.permissions && matched.permissions.length > 0) {
    return matched.permissions;
  }
  if (user.role === 'superadmin') return ALL_PERMISSION_KEYS;
  if (user.permissions && user.permissions.length > 0) {
    return user.permissions;
  }
  return defaultPermissionsForRole(matched?.role || user.role);
}

export function getAdminDisplayName(email?: string): string {
  const clean = (email || '').trim().toLowerCase();
  if (
    clean === 'superadmin' ||
    clean === 'superadmin@clinicavida.ir' ||
    clean === 'majid@clinicavida.ir'
  ) {
    return 'سوپرادمین کلینیک آویدا';
  }
  if (clean === 'manager@clinicavida.ir' || clean === 'superadmin2@clinicavida.ir') {
    return 'مدیر ارشد کلینیک آویدا';
  }
  try {
    const state = loadCampaignState();
    const staffFound = state.staff.find((s) => s.email.toLowerCase() === clean);
    if (staffFound) return staffFound.fullName;
  } catch {
    // ignore
  }
  return 'کارشناس پنل آویدا';
}

export function getAdminSession(): AdminUser | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminUser;
    const state = loadCampaignState();
    const staffFound = state.staff.find(
      (s) => s.email.toLowerCase() === (parsed.email || '').toLowerCase()
    );
    const resolvedRole = staffFound?.role || parsed.role;
    const resolvedPerms =
      staffFound?.permissions && staffFound.permissions.length > 0
        ? staffFound.permissions
        : parsed.permissions && parsed.permissions.length > 0
        ? parsed.permissions
        : defaultPermissionsForRole(resolvedRole);
    return {
      ...parsed,
      role: resolvedRole,
      displayName: staffFound?.fullName || parsed.displayName || getAdminDisplayName(parsed.email),
      departmentId:
        staffFound?.departmentId ||
        parsed.departmentId ||
        (resolvedRole === 'superadmin' ? 'management' : 'reception'),
      departmentName:
        staffFound?.departmentName ||
        parsed.departmentName ||
        (resolvedRole === 'superadmin' ? 'بخش مدیریت' : 'بخش پذیرش'),
      permissions: resolvedPerms,
    };
  } catch {
    return null;
  }
}

export async function signInAdminAsync(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const cleanId = email.trim().toLowerCase();

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanId, password }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'نام کاربری یا رمز عبور درست نیست.' };
    }
    if (data.state) {
      saveCampaignState(data.state);
    }
    const sessionUser: AdminUser = {
      email: data.email || cleanId,
      role: data.role || 'member',
      displayName: data.displayName || getAdminDisplayName(cleanId),
      departmentId: data.departmentId || 'reception',
      departmentName: data.departmentName || 'بخش پذیرش',
      permissions: Array.isArray(data.permissions)
        ? data.permissions
        : defaultPermissionsForRole(data.role || 'member'),
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(sessionUser));
    window.dispatchEvent(new CustomEvent('avida-auth-updated'));
    return { ok: true };
  } catch {
    // Fallback offline verification
    return signInAdmin(email, password);
  }
}

export function signInAdmin(email: string, password: string): { ok: boolean; error?: string } {
  const cleanId = email.trim().toLowerCase();
  const superAdmins = [
    'superadmin',
    'superadmin@clinicavida.ir',
    'majid@clinicavida.ir',
    'superadmin2@clinicavida.ir',
    'manager@clinicavida.ir',
  ];
  const regularAdmins = [
    'admin',
    'admin@clinicavida.ir',
    'admin@avidadental.ir',
    'manual-admin@avidadental.ir',
  ];

  const isSuper =
    superAdmins.includes(cleanId) &&
    (password === 'Avida@SuperAdmin1405' ||
      password === 'Avida@Manager1405' ||
      password === 'AvidaManual#1405');
  const isRegular =
    regularAdmins.includes(cleanId) &&
    (password === 'Avida@Admin1405' ||
      password === 'AvidaManual#1405' ||
      password === 'Avida@SuperAdmin1405' ||
      password === 'admin1405');

  if (!isSuper && !isRegular) {
    return { ok: false, error: 'نام کاربری یا رمز عبور درست نیست.' };
  }

  const role: 'superadmin' | 'admin' = isSuper ? 'superadmin' : 'admin';

  fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: cleanId, password }),
  }).catch(() => {});

  try {
    const displayName = getAdminDisplayName(cleanId);
    localStorage.setItem(AUTH_KEY, JSON.stringify({ email: cleanId, role, displayName }));
    window.dispatchEvent(new CustomEvent('avida-auth-updated'));
  } catch {
    // ignore
  }
  return { ok: true };
}

export function signOutAdmin(): void {
  try {
    localStorage.removeItem(AUTH_KEY);
    window.dispatchEvent(new CustomEvent('avida-auth-updated'));
  } catch {
    // ignore
  }
}

export function useAdminAuth() {
  const [user, setUser] = useState<AdminUser | null>(() => getAdminSession());

  useEffect(() => {
    const sync = () => setUser(getAdminSession());
    window.addEventListener('avida-auth-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('avida-auth-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return { user, signIn: signInAdmin, signOut: signOutAdmin };
}
