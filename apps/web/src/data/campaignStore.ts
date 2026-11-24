import { useEffect, useState } from 'react';

export type LeadStatus =
  | 'جدید'
  | 'تماس و پیگیری'
  | 'ارجاع به پذیرش'
  | 'رزرو نهایی'
  | 'عدم پاسخ'
  | 'انصراف';

export type CrmSyncStatus = 'ارسال‌شده به CRM' | 'در صف ارسال CRM' | 'خطای ارسال CRM';

export type TreatmentKey = 'implant-base' | 'implant-crown' | 'laminate' | 'both';

export interface CampaignLead {
  id: string;
  fullName: string;
  phone: string;
  treatment: TreatmentKey;
  createdAtFa: string;
  dayFa: string;
  source: string;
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
  samplePriceToman: number;
  image: string;
  featured?: boolean;
}

export type CapacityMode = 'auto' | 'confirmed' | 'hybrid';

export interface CampaignState {
  isActive: boolean;
  isBlackFridayTheme: boolean;
  startIso: string;
  endIso: string;
  totalCapacity: number;
  capacityMode: CapacityMode;
  autoDecrementMinutes: number;
  notifyEmail: string;
  crmWebhookUrl: string;
  crmHmacConfigured: boolean;
  pageViews: number;
  discounts: DiscountRow[];
  leads: CampaignLead[];
  ads: AdChannel[];
}

const STORAGE_KEY = 'avida.campaign.store.v2';
const AUTH_KEY = 'avida.admin.session.v1';

export const TREATMENT_LABELS: Record<TreatmentKey, string> = {
  'implant-base': 'پایه ایمپلنت',
  'implant-crown': 'پایه ایمپلنت همراه با روکش',
  laminate: 'لمینیت',
  both: 'مشاوره ایمپلنت و لمینیت',
};

const INITIAL_STATE: CampaignState = {
  isActive: true,
  isBlackFridayTheme: true,
  startIso: '2026-11-22T00:00:00+03:30',
  endIso: '2026-12-03T23:59:59+03:30',
  totalCapacity: 51,
  capacityMode: 'hybrid',
  autoDecrementMinutes: 335,
  notifyEmail: 'consult@avidadental.ir',
  crmWebhookUrl: 'https://crm.avidadental.ir/webhooks/black-friday',
  crmHmacConfigured: true,
  pageViews: 50,
  discounts: [
    {
      id: 'implant-base',
      title: 'پایه ایمپلنت',
      subtitle: 'کاشت پایه تیتانیومی استاندارد با ضمانت کلینیک',
      cashPercent: 20,
      installmentPercent: 10,
      basePriceToman: null,
      samplePriceToman: 18000000,
      image: '/images/bf/gift-implant-hero.jpg',
    },
    {
      id: 'implant-crown',
      title: 'پایه ایمپلنت همراه با روکش',
      subtitle: 'درمان کامل ایمپلنت به همراه روکش نهایی زیرکونیا',
      cashPercent: 20,
      installmentPercent: 10,
      basePriceToman: null,
      samplePriceToman: 28000000,
      image: '/images/bf/marble-tooth.jpg',
    },
    {
      id: 'laminate',
      title: 'لمینیت',
      subtitle: 'طراحی لبخند سرامیکی طبیعی و هماهنگ با چهره',
      cashPercent: 25,
      installmentPercent: 15,
      basePriceToman: null,
      samplePriceToman: 14000000,
      image: '/images/smile-after-768.webp',
      featured: true,
    },
  ],
  leads: [
    {
      id: 'lead-1',
      fullName: 'سارا احمدی',
      phone: '09120001001',
      treatment: 'laminate',
      createdAtFa: '۱۴۰۵/۰۹/۰۲، ۱۸:۵۶',
      dayFa: '۱۴۰۵/۰۹/۰۲',
      source: 'manual-demo-news / banner',
      status: 'رزرو نهایی',
      crmStatus: 'ارسال‌شده به CRM',
      note: 'وقت معاینه برای دوشنبه ساعت ۱۶ ثبت شد',
    },
    {
      id: 'lead-2',
      fullName: 'امیرحسین رضایی',
      phone: '09120001002',
      treatment: 'implant-crown',
      createdAtFa: '۱۴۰۵/۰۹/۰۲، ۱۷:۲۰',
      dayFa: '۱۴۰۵/۰۹/۰۲',
      source: 'gorgan-portal-top / banner',
      status: 'رزرو نهایی',
      crmStatus: 'ارسال‌شده به CRM',
      note: 'متقاضی ۲ واحد ایمپلنت؛ شرایط اقساط توضیح داده شد',
    },
    {
      id: 'lead-3',
      fullName: 'مریم کاظمی',
      phone: '09120001003',
      treatment: 'laminate',
      createdAtFa: '۱۴۰۵/۰۹/۰۲، ۱۵:۱۰',
      dayFa: '۱۴۰۵/۰۹/۰۲',
      source: 'ورود مستقیم',
      status: 'ارجاع به پذیرش',
      crmStatus: 'ارسال‌شده به CRM',
      note: 'پرونده اولیه تشکیل شد، منتظر تأیید ساعت حضور',
    },
    {
      id: 'lead-4',
      fullName: 'علی محمدی',
      phone: '09120001004',
      treatment: 'implant-base',
      createdAtFa: '۱۴۰۵/۰۹/۰۱، ۱۹:۴۵',
      dayFa: '۱۴۰۵/۰۹/۰۱',
      source: 'manual-demo-news / banner',
      status: 'تماس و پیگیری',
      crmStatus: 'ارسال‌شده به CRM',
      note: 'نیاز به ارسال عکس OPG در واتساپ',
    },
    {
      id: 'lead-5',
      fullName: 'نیلوفر کریمی',
      phone: '09120001005',
      treatment: 'both',
      createdAtFa: '۱۴۰۵/۰۹/۰۱، ۱۴:۱۲',
      dayFa: '۱۴۰۵/۰۹/۰۱',
      source: 'instagram-story-bf / social',
      status: 'جدید',
      crmStatus: 'ارسال‌شده به CRM',
      note: '',
    },
  ],
  ads: [
    {
      id: 'ad-1',
      name: 'سایت خبری استان — بنر صفحه اول',
      code: 'manual-demo-news',
      platformType: 'پرتال خبری استانی',
      placementType: 'لیدربرد بالای صفحه (۷۲۸×۹۰)',
      proposedBudget: 12000000,
      actualSpend: 5200000,
      schedule: '۱ تا ۱۲ آذر ۱۴۰۵',
      status: 'در حال اجرا',
      clicks: 28,
    },
    {
      id: 'ad-2',
      name: 'پرتال جامع شهر — ستون کناری',
      code: 'gorgan-portal-top',
      platformType: 'سایت محلی',
      placementType: 'مستطیل میانی (۳۰۰×۲۵۰)',
      proposedBudget: 8000000,
      actualSpend: 4500000,
      schedule: '۱ تا ۱۰ آذر ۱۴۰۵',
      status: 'در حال اجرا',
      clicks: 14,
    },
    {
      id: 'ad-3',
      name: 'پیج اینستاگرام سلامت استان',
      code: 'instagram-story-bf',
      platformType: 'شبکه اجتماعی',
      placementType: 'استوری و پست مربع (۱۰۸۰×۱۰۸۰)',
      proposedBudget: 5000000,
      actualSpend: 0,
      schedule: '۳ تا ۱۲ آذر ۱۴۰۵',
      status: 'تأیید مدیریت شد',
      clicks: 10,
    },
  ],
};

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
    return { ...INITIAL_STATE, ...JSON.parse(raw) };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveCampaignState(next: CampaignState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('avida-campaign-updated'));
  } catch {
    // ignore storage errors
  }
}

// Fetch live state from Express + SQLite backend (/api/campaign)
export async function syncCampaignFromServer(): Promise<CampaignState | null> {
  try {
    const res = await fetch('/api/campaign', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = (await res.json()) as CampaignState;
    saveCampaignState(data);
    return data;
  } catch {
    return null;
  }
}

export function computeRemainingCapacity(state: CampaignState): number {
  const startMs = new Date(state.startIso).getTime();
  const elapsedMin = Math.max(0, (Date.now() - startMs) / 60000);
  const autoUsed = Math.min(
    8,
    Math.floor(elapsedMin / Math.max(1, state.autoDecrementMinutes))
  );
  const confirmedUsed = state.leads.filter((l) => l.status === 'رزرو نهایی').length;

  let used = 0;
  if (state.capacityMode === 'auto') used = Math.max(6, autoUsed);
  else if (state.capacityMode === 'confirmed') used = confirmedUsed;
  else used = Math.max(8, autoUsed, confirmedUsed);

  return Math.max(0, state.totalCapacity - used);
}

export function submitPublicLead(input: {
  fullName: string;
  phone: string;
  treatment: TreatmentKey;
  source?: string;
}): { ok: boolean; duplicate?: boolean; expired?: boolean; full?: boolean; message: string } {
  const state = loadCampaignState();
  const normalized = normalizeIranPhone(input.phone);

  if (!state.isActive || Date.now() >= new Date(state.endIso).getTime()) {
    return {
      ok: false,
      expired: true,
      message: 'مهلت ثبت‌نام در جشنواره به پایان رسیده است.',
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
        'این شماره تماس پیش‌تر در جشنواره ثبت شده است. همکاران مشاوره آویدا به‌زودی با شما تماس خواهند گرفت.',
    };
  }

  const newLead: CampaignLead = {
    id: `lead-${Date.now()}`,
    fullName: input.fullName.trim(),
    phone: normalized,
    treatment: input.treatment,
    createdAtFa: '۱۴۰۵/۰۹/۰۲، اکنون',
    dayFa: '۱۴۰۵/۰۹/۰۲',
    source: input.source || 'ورود مستقیم',
    status: 'جدید',
    crmStatus: state.crmWebhookUrl ? 'ارسال‌شده به CRM' : 'در صف ارسال CRM',
    note: '',
  };

  saveCampaignState({
    ...state,
    leads: [newLead, ...state.leads],
  });

  // Also persist asynchronously to SQLite backend (/api/campaign/leads)
  fetch('/api/campaign/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: input.fullName.trim(),
      phone: normalized,
      treatment: input.treatment,
      source: input.source || 'ورود مستقیم',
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
      'درخواست شما با موفقیت ثبت شد! همکاران کال‌سنتر آویدا در اولین فرصت با شما تماس می‌گیرند. (ثبت شماره به معنای رزرو قطعی ظرفیت نیست و نوبت نهایی پس از تماس مشاور ثبت می‌شود.)',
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
    const next = updater(prev);
    saveCampaignState(next);
    setState(next);

    // Sync settings/discounts changes to SQLite backend
    fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        isActive: next.isActive,
        isBlackFridayTheme: next.isBlackFridayTheme,
        startIso: next.startIso,
        endIso: next.endIso,
        totalCapacity: next.totalCapacity,
        capacityMode: next.capacityMode,
        autoDecrementMinutes: next.autoDecrementMinutes,
        notifyEmail: next.notifyEmail,
        crmWebhookUrl: next.crmWebhookUrl,
        discounts: next.discounts,
      }),
    }).catch(() => {});
  };

  return {
    state,
    remainingCapacity: computeRemainingCapacity(state),
    maxDiscount: Math.max(...state.discounts.map((d) => d.cashPercent), 25),
    updateState,
  };
}

export interface AdminUser {
  email: string;
  role: 'superadmin' | 'admin';
}

export function getAdminSession(): AdminUser | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function signInAdmin(email: string, password: string): { ok: boolean; error?: string } {
  const cleanId = email.trim().toLowerCase();
  const superAdmins = ['superadmin', 'superadmin@clinicavida.ir', 'admin@clinicavida.ir'];
  const regularAdmins = ['manual-admin@avidadental.ir', 'admin@avidadental.ir'];

  const isSuper =
    superAdmins.includes(cleanId) &&
    (password === 'Avida@SuperAdmin1405' || password === 'AvidaManual#1405');
  const isRegular =
    regularAdmins.includes(cleanId) &&
    (password === 'AvidaManual#1405' || password === 'Avida@SuperAdmin1405' || password === 'admin1405');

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
    localStorage.setItem(AUTH_KEY, JSON.stringify({ email: cleanId, role }));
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
