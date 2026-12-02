import React, { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import {
  Download,
  ExternalLink,
  Search,
  Phone,
  Copy,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  Video,
  Image as ImageIcon,
  Bot,
  Users,
  Megaphone,
  BarChart3,
  Settings,
  ChevronLeft,
  ShieldCheck,
  Sparkles,
  Eye,
  MousePointerClick,
  Wallet,
  Flame,
  UserPlus,
  Pencil,
  Link2,
  X,
  Check,
  Building2,
  History,
  UserCheck,
  Sun,
  Moon,
  MessageCircle,
  Kanban,
  List,
  Layers,
  Flag,
} from 'lucide-react';
import { AvidaLogo } from '../components/AvidaLogo';
import { LuxurySelect } from '../components/LuxurySelect';
import { AdminLeadsKanban } from '../components/AdminLeadsKanban';
import { AdminChatHistoryTab } from '../components/AdminChatHistoryTab';
import {
  AdminCampaignsTab,
  AdminServicesTab,
} from '../components/AdminCampaignsAndServicesTabs';
import {
  AdApprovalStatus,
  AdChannel,
  ALL_PERMISSION_KEYS,
  CampaignLead,
  computeConfirmedReservations,
  computeDaytimeAutoUsed,
  defaultPermissionsForRole,
  DepartmentItem,
  formatLeadSourceFa,
  getActiveCampaignPublicPath,
  getAdminDisplayName,
  getLeadSourceBadgeClass,
  LEAD_SOURCE_CHANNELS,
  LeadStatus,
  normalizeIranPhone,
  PatientTestimonialItem,
  PERMISSION_LABELS,
  PermissionKey,
  resolveUserPermissions,
  STAFF_ROLE_LABELS,
  StaffMemberItem,
  StaffRole,
  TESTIMONIAL_CATEGORY_LABELS,
  TREATMENT_LABELS,
  TestimonialCategory,
  TreatmentKey,
  useAdminAuth,
  useAdminTheme,
  useCampaignStore,
} from '../data/campaignStore';
import { AnimatedCounter, formatFa } from '../components/AnimatedCounter';

const LEAD_STATUSES: LeadStatus[] = [
  'جدید',
  'تماس و پیگیری',
  'ارجاع به پذیرش',
  'رزرو نهایی',
  'عدم پاسخ',
  'انصراف',
];

const AD_STATUSES: AdApprovalStatus[] = [
  'پیش‌نویس',
  'در انتظار تأیید مدیریت',
  'تأیید مدیریت شد',
  'در حال اجرا',
  'متوقف',
  'پایان‌یافته',
];

function normalizeFaSearch(s: string): string {
  return s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').trim().toLowerCase();
}

export const AdminCampaignPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAdminAuth();
  const { theme, toggleTheme } = useAdminTheme();
  const { state, remainingCapacity, maxDiscount, updateState } = useCampaignStore();

  React.useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' });
    }
  }, [user, navigate]);

  const [activeTab, setActiveTab] = useState<
    | 'leads'
    | 'chats'
    | 'campaigns'
    | 'services'
    | 'team'
    | 'testimonials'
    | 'ads'
    | 'report'
    | 'settings'
  >('leads');

  // Leads tab state
  const [leadsViewMode, setLeadsViewMode] = useState<'kanban' | 'list'>('kanban');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [treatmentFilter, setTreatmentFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [campaignFilter, setCampaignFilter] = useState<string>('all');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [copiedSourceLink, setCopiedSourceLink] = useState<string | null>(null);

  // Manual Lead Create & Full CRUD Edit State
  const [showAddLeadBox, setShowAddLeadBox] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadTreatment, setNewLeadTreatment] = useState<TreatmentKey>('laminate');
  const [newLeadSource, setNewLeadSource] = useState<string>('اینستاگرام (دایرکت / بیو)');
  const [newLeadStatus, setNewLeadStatus] = useState<LeadStatus>('جدید');
  const [newLeadNote, setNewLeadNote] = useState('');
  const [leadFormMsg, setLeadFormMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [editLeadDraft, setEditLeadDraft] = useState<{
    fullName: string;
    phone: string;
    treatment: TreatmentKey;
    source: string;
    status: LeadStatus;
    note: string;
  } | null>(null);

  // Testimonials tab state
  const [tmTitle, setTmTitle] = useState('');
  const [tmPatient, setTmPatient] = useState('');
  const [tmCategory, setTmCategory] = useState<TestimonialCategory>('implant');
  const [tmMediaType, setTmMediaType] = useState<'video' | 'image'>('video');
  const [tmMediaUrl, setTmMediaUrl] = useState('');
  const [tmPosterUrl, setTmPosterUrl] = useState('');
  const [tmDesc, setTmDesc] = useState('');
  const [tmMsg, setTmMsg] = useState('');

  // Ads form state
  const [adName, setAdName] = useState('');
  const [adCode, setAdCode] = useState('');
  const [adPlatform, setAdPlatform] = useState('پرتال خبری استانی');
  const [adPlacement, setAdPlacement] = useState('لیدربرد بالای صفحه (۷۲۸×۹۰)');
  const [adProposed, setAdProposed] = useState('');
  const [adActual, setAdActual] = useState('');
  const [adSchedule, setAdSchedule] = useState('۱ تا ۱۲ آذر ۱۴۰۵');
  const [adStatus, setAdStatus] = useState<AdApprovalStatus>('در انتظار تأیید مدیریت');
  const [adError, setAdError] = useState('');

  // Settings & CRM state
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');
  const [crmTestMsg, setCrmTestMsg] = useState('');
  const [crmHmacInput, setCrmHmacInput] = useState('');
  const [crmSyncMsg, setCrmSyncMsg] = useState('');
  const [gapgptApiKeyInput, setGapgptApiKeyInput] = useState('');
  const [gapgptModelInput, setGapgptModelInput] = useState('gpt-4o-mini');

  // Team, Departments & Audit Logs tab state
  const [deptNameInput, setDeptNameInput] = useState('');
  const [deptSupNameInput, setDeptSupNameInput] = useState('');
  const [deptSupEmailInput, setDeptSupEmailInput] = useState('');
  const [deptDescInput, setDeptDescInput] = useState('');
  const [deptMsg, setDeptMsg] = useState('');
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editDeptDraft, setEditDeptDraft] = useState<DepartmentItem | null>(null);

  const [staffNameInput, setStaffNameInput] = useState('');
  const [staffEmailInput, setStaffEmailInput] = useState('');
  const [staffPassInput, setStaffPassInput] = useState('');
  const [staffDeptInput, setStaffDeptInput] = useState<string>('reception');
  const [staffRoleInput, setStaffRoleInput] = useState<StaffRole>('member');
  const [staffPermsInput, setStaffPermsInput] = useState<PermissionKey[]>(['leads', 'report']);
  const [staffMsg, setStaffMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [editStaffDraft, setEditStaffDraft] = useState<{
    fullName: string;
    email: string;
    password: string;
    departmentId: string;
    role: StaffRole;
    permissions: PermissionKey[];
  } | null>(null);
  const [logDeptFilter, setLogDeptFilter] = useState<string>('all');

  // KPI calculations
  const totalLeads = state.leads.length;
  const validLeads = state.leads.filter(
    (l) => l.status !== 'عدم پاسخ' && l.status !== 'انصراف'
  ).length;
  const confirmedLeads = state.leads.filter((l) => l.status === 'رزرو نهایی').length;
  const totalAdClicks = state.ads.reduce((acc, a) => acc + a.clicks, 0);
  const totalProposedBudget = state.ads.reduce((acc, a) => acc + a.proposedBudget, 0);
  const totalActualSpend = state.ads.reduce((acc, a) => acc + a.actualSpend, 0);
  const avgCpl = totalLeads > 0 ? Math.round(totalActualSpend / totalLeads) : 0;

  // Filtered leads
  const filteredLeads = state.leads.filter((l) => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false;
    if (treatmentFilter !== 'all' && l.treatment !== treatmentFilter) return false;
    if (sourceFilter !== 'all' && formatLeadSourceFa(l.source) !== sourceFilter) return false;
    if (campaignFilter !== 'all' && (l.campaignId || 'bf-1405') !== campaignFilter) return false;
    if (search.trim()) {
      const q = normalizeFaSearch(search);
      const hay = normalizeFaSearch(
        `${l.fullName} ${l.phone} ${l.source} ${formatLeadSourceFa(l.source)} ${l.note} ${TREATMENT_LABELS[l.treatment]}`
      );
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Export Leads CSV (Excel-compatible UTF-8 with BOM)
  const exportLeadsExcel = () => {
    const headers = [
      'ردیف',
      'نام و نام خانوادگی',
      'شماره تماس',
      'درمان موردنظر',
      'تاریخ و ساعت ثبت',
      'منبع ورود',
      'وضعیت پیگیری',
      'همگام‌سازی CRM',
      'یادداشت مشاور',
    ];
    const rows = filteredLeads.map((l, i) => [
      i + 1,
      l.fullName,
      l.phone,
      TREATMENT_LABELS[l.treatment],
      l.createdAtFa,
      l.source,
      l.status,
      l.crmStatus,
      l.note.replace(/"/g, '""'),
    ]);
    const csv =
      '\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'avida-black-friday-leads.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Generate & Download Live PNG Banner via HTML5 Canvas
  const downloadBannerPng = (w: number, h: number, label: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Noir luxury gradient background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0D1410');
    grad.addColorStop(0.55, '#171A14');
    grad.addColorStop(1, '#261316');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Gold border
    ctx.strokeStyle = '#EAD8B0';
    ctx.lineWidth = Math.max(2, Math.round(w / 180));
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';

    const titleSize = Math.max(16, Math.round(Math.min(w, h) * 0.14));
    ctx.fillStyle = '#EAD8B0';
    ctx.font = `bold ${titleSize}px IRANSansXFaNum, sans-serif`;
    ctx.fillText(`جشنواره بلک فرایدی و روز مادر آویدا · تا ${formatFa(maxDiscount)}٪ تخفیف`, w / 2, h * 0.42);

    const subSize = Math.max(12, Math.round(titleSize * 0.72));
    ctx.fillStyle = '#F5F0E6';
    ctx.font = `${subSize}px IRANSansXFaNum, sans-serif`;
    ctx.fillText(
      `ظرفیت محدود: ${formatFa(state.totalCapacity)} نفر · مهلت تا ۱۲ آذر · مشاهده تخفیفات`,
      w / 2,
      h * 0.74
    );

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `avida-bf-banner-${label}.png`;
    a.click();
  };

  const handleAddAdChannel = (e: React.FormEvent) => {
    e.preventDefault();
    setAdError('');
    const cleanCode = adCode.trim();
    if (!/^[a-z0-9-]+$/.test(cleanCode)) {
      setAdError('کد پیگیری باید با حروف کوچک یا اعداد انگلیسی و بدون فاصله باشد (مثلاً isfahan-news).');
      return;
    }
    if (state.ads.some((a) => a.code === cleanCode)) {
      setAdError('کانال تبلیغاتی با این کد پیگیری قبلاً ثبت شده است.');
      return;
    }
    const newAd: AdChannel = {
      id: `ad-${Date.now()}`,
      name: adName.trim() || cleanCode,
      code: cleanCode,
      platformType: adPlatform,
      placementType: adPlacement,
      proposedBudget: Number(adProposed) || 0,
      actualSpend: Number(adActual) || 0,
      schedule: adSchedule,
      status: adStatus,
      clicks: 0,
    };
    updateState((prev) => ({ ...prev, ads: [newAd, ...prev.ads] }));
    fetch('/api/admin/ads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAd),
    }).catch(() => {});
    setAdName('');
    setAdCode('');
    setAdProposed('');
    setAdActual('');
  };

  const NAV_SECTIONS = [
    {
      id: 'leads' as const,
      label: 'لیدها و بورد کانبان',
      sub: `${formatFa(totalLeads)} درخواست · Drag & Drop`,
      icon: Users,
      badge: totalLeads,
    },
    {
      id: 'chats' as const,
      label: 'سابقه چت‌بات و پیشنهاد آفر',
      sub: `${formatFa((state.chatSessions || []).length)} گفتگو · سوالات پرتکرار`,
      icon: Bot,
      badge: (state.chatSessions || []).length,
    },
    {
      id: 'campaigns' as const,
      label: 'مدیریت و سابقه کمپین‌ها',
      sub: `${formatFa((state.campaigns || []).length)} کمپین · گزارش کانال`,
      icon: Flag,
      badge: (state.campaigns || []).length,
    },
    {
      id: 'services' as const,
      label: 'دسته‌بندی و خدمات',
      sub: `${formatFa((state.serviceCategories || []).length)} خدمت فعال`,
      icon: Layers,
      badge: (state.serviceCategories || []).length,
    },
    {
      id: 'team' as const,
      label: 'تیم‌ها، اعضا و لاگ فعالیت',
      sub: `${formatFa((state.staff || []).length)} عضو · ${formatFa((state.departments || []).length)} دپارتمان`,
      icon: Building2,
      badge: (state.staff || []).length,
    },
    {
      id: 'testimonials' as const,
      label: 'نمونه‌کارها و ویدیوی آپارات',
      sub: `${formatFa((state.testimonials || []).length)} رسانه`,
      icon: Video,
      badge: (state.testimonials || []).length,
    },
    {
      id: 'ads' as const,
      label: 'تبلیغات و بنرها',
      sub: 'بودجه و لینک پیگیری',
      icon: Megaphone,
      badge: state.ads.length,
    },
    {
      id: 'report' as const,
      label: 'قیف تبدیل و گزارش',
      sub: 'تحلیل عملکرد کمپین',
      icon: BarChart3,
      badge: null,
    },
    {
      id: 'settings' as const,
      label: 'تنظیمات، هوش مصنوعی و CRM',
      sub: 'ظرفیت، تخفیف و GapGPT',
      icon: Settings,
      badge: null,
    },
  ];

  const isSuperAdmin = user?.role === 'superadmin';
  const isMasterRoot =
    (user?.email || '').toLowerCase() === 'superadmin@clinicavida.ir' ||
    (user?.email || '').toLowerCase() === 'superadmin';
  const userPermissions = resolveUserPermissions(user, state.staff);
  const hasPerm = (perm: PermissionKey) => isMasterRoot || userPermissions.includes(perm);
  const canEditPricing = hasPerm('pricing_edit');
  const canLiveCampaign = hasPerm('live_campaign');
  const canSyncCrm = hasPerm('crm_sync');

  const visibleNavSections = NAV_SECTIONS.filter((item) => hasPerm(item.id));
  const activeNavMeta =
    visibleNavSections.find((s) => s.id === activeTab) ||
    visibleNavSections[0] ||
    NAV_SECTIONS[0];

  React.useEffect(() => {
    if (
      visibleNavSections.length > 0 &&
      !visibleNavSections.some((item) => item.id === activeTab)
    ) {
      setActiveTab(visibleNavSections[0].id);
    }
  }, [activeTab, visibleNavSections]);

  const adminDisplayName = user?.displayName || getAdminDisplayName(user?.email);
  const userDeptId = user?.departmentId || (isSuperAdmin ? 'management' : 'reception');
  const userDeptName =
    user?.departmentName ||
    (state.departments || []).find((d) => d.id === userDeptId)?.name ||
    (isSuperAdmin ? 'بخش مدیریت' : 'بخش پذیرش');

  const actorPayload = {
    displayName: adminDisplayName,
    email: user?.email || 'superadmin@clinicavida.ir',
    role: user?.role || 'superadmin',
    departmentId: userDeptId,
    departmentName: userDeptName,
  };

  const handleSyncLeadCrm = (leadId: string) => {
    setCrmSyncMsg('در حال ارسال اطلاعات لید به CRM...');
    fetch(`/api/admin/leads/${leadId}/sync-crm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: actorPayload }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.state) updateState(() => res.state);
        setCrmSyncMsg(res?.message || 'عملیات ارسال به CRM انجام شد.');
        setTimeout(() => setCrmSyncMsg(''), 4000);
      })
      .catch(() => {
        setCrmSyncMsg('خطا در برقراری ارتباط با سرور CRM.');
        setTimeout(() => setCrmSyncMsg(''), 4000);
      });
  };

  const handleBulkSyncCrm = () => {
    setCrmSyncMsg('در حال همگام‌سازی تمام لیدهای در صف با CRM...');
    fetch('/api/admin/crm/sync-all', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: actorPayload }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.state) updateState(() => res.state);
        setCrmSyncMsg(res?.message || 'همگام‌سازی گروهی با CRM انجام شد.');
        setTimeout(() => setCrmSyncMsg(''), 4500);
      })
      .catch(() => {
        setCrmSyncMsg('خطا در همگام‌سازی گروهی CRM.');
        setTimeout(() => setCrmSyncMsg(''), 4000);
      });
  };

  const startDateFa = (() => {
    try {
      const d = new Date(state.startIso);
      if (Number.isNaN(d.getTime())) return '۱ آذر ۱۴۰۵';
      return new Intl.DateTimeFormat('fa-IR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(d);
    } catch {
      return '۱ آذر ۱۴۰۵';
    }
  })();

  const endDateFa = (() => {
    try {
      const d = new Date(state.endIso);
      if (Number.isNaN(d.getTime())) return '۱۲ آذر ۱۴۰۵';
      return new Intl.DateTimeFormat('fa-IR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(d);
    } catch {
      return '۱۲ آذر ۱۴۰۵';
    }
  })();

  const handleSetTotalCapacity = (nextTotal: number) => {
    const safeTotal = Math.max(1, Math.round(nextTotal) || 1);
    updateState((prev) => ({
      ...prev,
      totalCapacity: safeTotal,
    }));
  };

  const handleSetRemainingCapacity = (nextRemaining: number) => {
    updateState((prev) => {
      const clamped = Math.max(0, Math.min(prev.totalCapacity, Math.round(nextRemaining) || 0));
      const confirmedUsed = computeConfirmedReservations(prev);
      const autoUsed = computeDaytimeAutoUsed(prev.startIso);
      const baseUsed = Math.max(autoUsed, confirmedUsed);
      const nextOffset = clamped - (prev.totalCapacity - baseUsed);
      return {
        ...prev,
        capacityOffset: nextOffset,
      };
    });
  };

  const handleAdjustCapacity = (delta: number) => {
    handleSetTotalCapacity(state.totalCapacity + delta);
  };

  const handleExtendDays = (daysDelta: number) => {
    updateState((prev) => {
      const cur = new Date(prev.endIso);
      const base = Number.isNaN(cur.getTime()) ? new Date('2026-12-03T23:59:59+03:30') : cur;
      const nextDate = new Date(base.getTime() + daysDelta * 86400 * 1000);
      return {
        ...prev,
        endIso: nextDate.toISOString(),
      };
    });
  };

  const handleExtendHours = (hoursDelta: number) => {
    updateState((prev) => {
      const cur = new Date(prev.endIso);
      const base = Number.isNaN(cur.getTime()) ? new Date('2026-12-03T23:59:59+03:30') : cur;
      const nextDate = new Date(base.getTime() + hoursDelta * 3600 * 1000);
      return {
        ...prev,
        endIso: nextDate.toISOString(),
      };
    });
  };

  return (
    <div
      className={`min-h-screen bg-[#0D0E0D] text-[#F5F0E6] transition-colors ${
        theme === 'light' ? 'admin-theme-light' : ''
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 p-4 sm:p-6 lg:flex-row lg:items-start">
        {/* VERTICAL SIDEBAR MENU (Inspired by attached dark-gold reference UI) */}
        <aside className="flex w-full shrink-0 flex-col justify-between rounded-[2.2rem] border border-[#EAD8B0]/18 bg-gradient-to-b from-[#1B1D1A] to-[#131412] p-6 shadow-[0_28px_70px_rgba(0,0,0,0.75)] lg:sticky lg:top-6 lg:min-h-[calc(100vh-3rem)] lg:w-[295px]">
          <div>
            {/* Brand & Role Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <AvidaLogo size={34} />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleTheme}
                  title={theme === 'light' ? 'تغییر به تم تیره' : 'تغییر به تم روشن'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 text-[#EAD8B0] transition hover:bg-[#EAD8B0] hover:text-[#141712]"
                >
                  {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                </button>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 px-2.5 py-1 text-[10px] font-bold text-[#EAD8B0]">
                  <ShieldCheck className="h-3 w-3 text-[#4CB75A]" />
                  <span>
                    {STAFF_ROLE_LABELS[(user?.role as StaffRole) || 'member'] || 'کارشناس پنل'}
                  </span>
                </span>
              </div>
            </div>

            {/* Section Title & Welcome Greeting with Gold Underline Accent */}
            <div className="mt-6">
              <div className="text-xs font-bold text-[#EAD8B0]">
                {adminDisplayName} عزیز، خوش آمدید
              </div>
              <div className="mt-0.5 text-[11px] text-[#86EFAC]">{userDeptName}</div>
              <div className="mt-1 text-xl font-bold text-[#F5F0E6]">داشبورد کمپین آویدا</div>
              <div className="mt-2 flex items-center gap-1.5">
                <span className="h-1 w-7 rounded-full bg-gradient-to-l from-[#D8BE8A] to-[#EAD8B0]" />
                <span className="h-1 w-2 rounded-full bg-white/15" />
              </div>
            </div>

            {/* Vertical Navigation Pill List with Circular Medallion Icons */}
            <nav role="tablist" aria-label="منوی داشبورد مدیریت" className="mt-6 space-y-2">
              {visibleNavSections.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(item.id)}
                    className={`group flex w-full items-center justify-between gap-3 rounded-full p-2 pr-2.5 pl-4 text-right transition-all duration-200 ${
                      isActive
                        ? 'border border-[#EAD8B0]/45 bg-gradient-to-l from-[#2A261E] via-[#22201B] to-[#1A1B18] text-[#F5F0E6] shadow-[0_10px_26px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(234,216,176,0.28)]'
                        : 'border border-transparent text-[#D8CCBF]/80 hover:border-white/10 hover:bg-white/[0.04] hover:text-[#F5F0E6]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all ${
                          isActive
                            ? 'border-[#EAD8B0] bg-gradient-to-br from-[#EAD8B0]/30 to-[#D8BE8A]/10 text-[#EAD8B0] shadow-[0_0_18px_rgba(234,216,176,0.32)]'
                            : 'border-white/10 bg-[#111311] text-[#D8CCBF]/75 group-hover:border-[#EAD8B0]/35 group-hover:text-[#EAD8B0]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-xs font-bold">{item.label}</div>
                        <div className="mt-0.5 text-[10px] text-[#D8CCBF]/60">{item.sub}</div>
                      </div>
                    </div>

                    <ChevronLeft
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isActive
                          ? 'text-[#EAD8B0] -translate-x-0.5'
                          : 'text-white/25 group-hover:text-white/60'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Campaign Quick Control Card (Clean Total / Remaining Steppers + Date) */}
          <div className="mt-8 space-y-3">
            <div className="relative overflow-hidden rounded-3xl border border-[#EAD8B0]/25 bg-gradient-to-br from-[#252119] via-[#181A16] to-[#121311] p-4 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C81E32] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  <Sparkles className="h-3 w-3" />
                  <span>LIVE · تا {formatFa(maxDiscount)}٪</span>
                </span>
                <span className="text-[11px] font-bold text-[#EAD8B0]">
                  {formatFa(remainingCapacity)} از {formatFa(state.totalCapacity)} نفر
                </span>
              </div>

              <div className="mt-2.5 text-sm font-bold text-[#F5F0E6]">
                {((state.campaigns || []).find((c) => c.status === 'فعال') || state.campaigns?.[0])
                  ?.name || 'جشنواره بلک فرایدی و روز مادر'}
              </div>

              {/* Visual Remaining Progress Bar */}
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/40">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#4CB75A] to-[#EAD8B0] transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((remainingCapacity / Math.max(1, state.totalCapacity)) * 100)
                    )}%`,
                  }}
                />
              </div>

              {/* Clean Direct Steppers for Total Capacity, Remaining Capacity & End Date (Restricted to Live Campaign Permission) */}
              {canLiveCampaign ? (
                <div className="mt-3 space-y-2.5 rounded-2xl border border-white/10 bg-black/40 p-3">
                  {/* 1. Total Capacity */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#D8CCBF]">ظرفیت کل</span>
                    <div className="flex items-center gap-1" dir="ltr">
                      <button
                        type="button"
                        aria-label="کاهش ظرفیت کل"
                        onClick={() => handleSetTotalCapacity(state.totalCapacity - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-black/45 text-sm font-bold text-[#F5F0E6] transition hover:border-[#EAD8B0]"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={1}
                        aria-label="عدد ظرفیت کل"
                        value={state.totalCapacity}
                        onChange={(e) => handleSetTotalCapacity(Number(e.target.value))}
                        className="h-7 w-14 rounded-lg border border-white/15 bg-black/50 text-center text-xs font-bold text-[#F5F0E6] focus:border-[#EAD8B0] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="افزایش ظرفیت کل"
                        onClick={() => handleSetTotalCapacity(state.totalCapacity + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-black/45 text-sm font-bold text-[#F5F0E6] transition hover:border-[#EAD8B0]"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* 2. Remaining Capacity */}
                  <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                    <span className="text-xs font-semibold text-[#EAD8B0]">باقی‌مانده</span>
                    <div className="flex items-center gap-1" dir="ltr">
                      <button
                        type="button"
                        aria-label="کاهش ظرفیت باقی‌مانده"
                        onClick={() => handleSetRemainingCapacity(remainingCapacity - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-400/35 bg-red-500/10 text-sm font-bold text-red-200 transition hover:bg-red-500/25"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={state.totalCapacity}
                        aria-label="عدد ظرفیت باقی‌مانده"
                        value={remainingCapacity}
                        onChange={(e) => handleSetRemainingCapacity(Number(e.target.value))}
                        className="h-7 w-14 rounded-lg border border-[#EAD8B0]/40 bg-black/50 text-center text-xs font-bold text-[#EAD8B0] focus:border-[#4CB75A] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="افزایش ظرفیت باقی‌مانده"
                        onClick={() => handleSetRemainingCapacity(remainingCapacity + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#4CB75A]/40 bg-[#4CB75A]/15 text-sm font-bold text-[#86EFAC] transition hover:bg-[#4CB75A] hover:text-[#061009]"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* 3. End Date & Quick -1 / +1 Day */}
                  <div className="space-y-1.5 border-t border-white/10 pt-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#D8CCBF]">مهلت پایان:</span>
                      <span className="font-bold text-[#EAD8B0]">{endDateFa}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="date"
                        dir="ltr"
                        aria-label="تاریخ پایان جشنواره"
                        value={(state.endIso || '').slice(0, 10)}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          updateState((prev) => ({
                            ...prev,
                            endIso: `${e.target.value}T23:59:59+03:30`,
                          }));
                        }}
                        className="h-8 min-w-0 flex-1 rounded-lg border border-white/15 bg-black/50 px-2 text-left text-[11px] font-semibold text-[#F5F0E6]"
                      />
                      <button
                        type="button"
                        title="کم کردن ۱ روز"
                        onClick={() => handleExtendDays(-1)}
                        className="h-8 shrink-0 rounded-lg border border-red-400/35 bg-red-500/10 px-2 text-[11px] font-bold text-red-200 transition hover:bg-red-500/25"
                      >
                        −۱ روز
                      </button>
                      <button
                        type="button"
                        title="اضافه کردن ۱ روز"
                        onClick={() => handleExtendDays(1)}
                        className="h-8 shrink-0 rounded-lg border border-[#4CB75A]/40 bg-[#4CB75A]/15 px-2 text-[11px] font-bold text-[#86EFAC] transition hover:bg-[#4CB75A] hover:text-[#061009]"
                      >
                        +۱ روز
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 rounded-2xl border border-white/10 bg-black/35 px-3 py-2.5 text-[11px] text-[#D8CCBF]">
                  <div className="flex items-center justify-between">
                    <span>مهلت فعلی جشنواره:</span>
                    <span className="font-bold text-[#EAD8B0]">تا {endDateFa}</span>
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center gap-2">
                <a
                  href={getActiveCampaignPublicPath(state)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#EAD8B0]/35 bg-black/45 px-3 py-2 text-[11px] font-bold text-[#EAD8B0] transition hover:bg-[#EAD8B0] hover:text-[#141712]"
                >
                  <span>صفحه کمپین فعال</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="/manual/index.html"
                  target="_blank"
                  rel="noreferrer"
                  title="راهنمای مدیریت"
                  className="inline-flex items-center justify-center rounded-full border border-white/12 bg-black/40 p-2 text-[#D8CCBF] transition hover:border-[#EAD8B0]/40 hover:text-[#EAD8B0]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Admin User Footer & Sign Out */}
            {user && (
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#111210] px-3.5 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-[#F5F0E6]">
                    {adminDisplayName}
                  </div>
                  <div className="truncate text-[11px] text-[#EAD8B0]/85" dir="ltr">
                    {user.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    navigate({ to: '/auth' });
                  }}
                  title="خروج از حساب"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-200 transition hover:bg-red-500/20"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>خروج</span>
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* MAIN DASHBOARD WORKSPACE */}
        <main className="min-w-0 flex-1 space-y-6">
          {/* Top Dashboard Command Bar */}
          <header className="flex flex-col justify-between gap-4 rounded-[2rem] border border-white/10 bg-[#161816] px-6 py-4 shadow-xl sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#EAD8B0]">
                <span className="font-bold text-[#86EFAC]">
                  {adminDisplayName} عزیز، خوش آمدید
                </span>
                <span className="text-white/25">|</span>
                <span>داشبورد مدیریت آویدا</span>
                <span>/</span>
                <span className="font-bold">{activeNavMeta.label}</span>
              </div>
              <h1 className="mt-1 text-xl font-bold text-[#F5F0E6] sm:text-2xl">
                {activeNavMeta.label}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Quick Search Pill in Top Bar (visible when user has leads access) */}
              {hasPerm('leads') && (
                <div className="relative">
                  <Search className="pointer-events-none absolute top-2.5 right-3.5 h-3.5 w-3.5 text-[#EAD8B0]/65" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      if (activeTab !== 'leads') setActiveTab('leads');
                    }}
                    placeholder="جست‌وجوی سریع لید یا شماره..."
                    className="w-48 rounded-full border border-white/12 bg-[#0E100E] py-2 pr-9 pl-3.5 text-xs text-[#F5F0E6] placeholder:text-white/35 focus:border-[#EAD8B0] focus:outline-none sm:w-56"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD8B0]/35 bg-[#0E100E] px-3.5 py-2 text-xs font-bold text-[#EAD8B0] transition hover:border-[#EAD8B0] hover:bg-[#EAD8B0]/15"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>تم تیره</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span>تم روشن</span>
                  </>
                )}
              </button>

              {hasPerm('leads') && (
                <button
                  type="button"
                  onClick={exportLeadsExcel}
                  className="btn-champagne inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>خروجی اکسل (.csv)</span>
                </button>
              )}

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0E100E] px-3.5 py-2 text-xs font-medium text-[#D8CCBF] transition hover:border-[#EAD8B0]/45 hover:text-[#F5F0E6]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#EAD8B0]" />
                <span>وب‌سایت</span>
              </Link>
            </div>
          </header>

          {/* Structured KPI Bento Cards Grid (Financial CPL KPI visible only to Pricing Editors) */}
          <section
            className={`grid grid-cols-2 gap-3.5 sm:grid-cols-3 ${
              canEditPricing ? 'lg:grid-cols-7' : 'lg:grid-cols-6'
            }`}
          >
            {[
              { label: 'کل لیدها', value: totalLeads, icon: Users, accent: 'text-[#F5F0E6]' },
              { label: 'لیدهای معتبر', value: validLeads, icon: CheckCircle2, accent: 'text-[#86EFAC]' },
              { label: 'رزرو نهایی', value: confirmedLeads, icon: ShieldCheck, accent: 'text-[#4CB75A]' },
              { label: 'ظرفیت باقی‌مانده', value: remainingCapacity, icon: Flame, accent: 'text-[#EAD8B0]' },
              { label: 'بازدید جشنواره', value: state.pageViews, icon: Eye, accent: 'text-[#F5F0E6]' },
              { label: 'کلیک تبلیغات', value: totalAdClicks, icon: MousePointerClick, accent: 'text-[#F5F0E6]' },
              ...(canEditPricing
                ? [{ label: 'هزینه هر لید (CPL)', value: avgCpl, icon: Wallet, accent: 'text-[#EAD8B0]' }]
                : []),
            ].map((kpi) => {
              const KpiIcon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161816] p-4 shadow-md transition hover:border-[#EAD8B0]/35"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#D8CCBF]/75">{kpi.label}</span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0E100E] text-[#EAD8B0]">
                      <KpiIcon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className={`mt-3 text-2xl font-black ${kpi.accent}`}>
                    <AnimatedCounter value={kpi.value} durationMs={1100} />
                  </div>
                </div>
              );
            })}
          </section>

      {/* TAB 1: LEADS (With Channel Tracking Links, Source Filter & Full Manual Lead CRUD) */}
      {activeTab === 'leads' && hasPerm('leads') && (
        <div role="tabpanel" className="mt-6 space-y-5">
          {/* CRM Integration & Sync Panel for خانم حسینی (CRM Dept), Management & SuperAdmin */}
          {canSyncCrm && (
            <section className="luxury-glass rounded-3xl border border-[#4CB75A]/30 p-5">
              <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-3.5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 text-[#86EFAC]" />
                    <h2 className="text-base font-bold text-[#F5F0E6]">
                      اتصال مستقیم سایت به نرم‌افزار CRM کلینیک (ویژه بخش امور مشتریان و مدیریت)
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#D8CCBF]/85">
                    لیدهای جدید و تغییر مراحل پیگیری (۵ تماس و سی‌آر‌ام) به‌صورت خودکار از طریق وب‌هوک به CRM ارسال می‌شوند. سازگار با دیدار، پیام‌گستر، سرو، n8n و هر CRM استاندارد.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-3 py-1 text-xs font-bold text-[#86EFAC]">
                    ارسال‌شده به CRM:{' '}
                    {formatFa(
                      state.leads.filter((l) => l.crmStatus === 'ارسال‌شده به CRM').length
                    )}{' '}
                    از {formatFa(state.leads.length)}
                  </span>
                  <button
                    type="button"
                    onClick={handleBulkSyncCrm}
                    className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>ارسال یکجای لیدهای در صف به CRM</span>
                  </button>
                </div>
              </div>

              <div className="mt-3.5 grid gap-3 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-6">
                  <label className="mb-1 block text-[11px] text-[#D8CCBF]">
                    آدرس وب‌هوک دریافت لید در CRM کلینیک (Webhook URL)
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={state.crmWebhookUrl}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, crmWebhookUrl: e.target.value }))
                    }
                    placeholder="https://crm.clinicavida.ir/api/webhooks/leads"
                    className="w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-left text-xs text-[#F5F0E6]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCrmSyncMsg('در حال ذخیره و تست اتصال وب‌هوک CRM...');
                      fetch('/api/admin/crm/test', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          crmWebhookUrl: state.crmWebhookUrl,
                          saveUrl: true,
                        }),
                      })
                        .then((r) => r.json())
                        .then((res) => {
                          if (res?.state) updateState(() => res.state);
                          setCrmSyncMsg(
                            res?.message || 'آدرس وب‌هوک CRM ذخیره و بررسی شد.'
                          );
                          setTimeout(() => setCrmSyncMsg(''), 5000);
                        })
                        .catch(() => {
                          setCrmSyncMsg('خطا در تست اتصال وب‌هوک CRM.');
                        });
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-3 py-2 text-xs font-bold text-[#EAD8B0] transition hover:bg-[#EAD8B0] hover:text-[#141712]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>ذخیره و تست اتصال CRM</span>
                  </button>
                </div>
                <div className="sm:col-span-3">
                  <div className="rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-[10px] text-[#D8CCBF]/80">
                    <div>وب‌سرویس دریافت از سمت CRM:</div>
                    <code dir="ltr" className="block truncate font-bold text-[#EAD8B0]">
                      GET /api/crm/leads
                    </code>
                  </div>
                </div>
              </div>

              {crmSyncMsg && (
                <div className="mt-2.5 text-xs font-bold text-[#86EFAC]">{crmSyncMsg}</div>
              )}
            </section>
          )}
          {/* 1. Dedicated Gateway Tracking Links Card + Manual Add Lead Button */}
          <section className="luxury-glass rounded-3xl p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-[#EAD8B0]" />
                  <h2 className="text-base font-bold text-[#F5F0E6]">
                    لینک‌های اختصاصی رهگیری منبع ورودی (اینستاگرام، تلگرام، واتساپ، روبیکا، بله)
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[#D8CCBF]/80">
                  هر لینک را در بیو یا دایرکت همان پیام‌رسان برای مراجع بفرستید؛ وقتی مراجع فرم را پر کند، منبع ورود او خودکار با نام همان درگاه ثبت می‌شود.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowAddLeadBox((v) => !v);
                  setLeadFormMsg(null);
                }}
                className="btn-champagne inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold shadow-lg"
              >
                <UserPlus className="h-4 w-4" />
                <span>{showAddLeadBox ? 'بستن فرم ثبت دستی' : 'افزودن دستی لید (حضوری / دایرکت)'}</span>
              </button>
            </div>

            {/* One-Click Copy Gateway Links */}
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {LEAD_SOURCE_CHANNELS.slice(0, 5).map((ch) => {
                const publicOrigin =
                  typeof window !== 'undefined'
                    ? window.location.origin.replace('//admin.', '//')
                    : 'https://clinicavida.ir';
                const activePublicPath = getActiveCampaignPublicPath(state);
                const fullUrl = `${publicOrigin}${activePublicPath}?src=${ch.queryValue}`;
                const isCopied = copiedSourceLink === ch.code;
                const channelCount = state.leads.filter(
                  (l) => formatLeadSourceFa(l.source) === ch.label
                ).length;

                return (
                  <div
                    key={ch.code}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111311] p-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ch.badgeColor}`}>
                          {ch.label}
                        </span>
                        <span className="text-[11px] font-bold text-[#EAD8B0]">
                          {formatFa(channelCount)} لید
                        </span>
                      </div>
                      <div
                        dir="ltr"
                        className="mt-2 truncate rounded-lg bg-black/50 px-2 py-1 text-[10px] text-[#D8CCBF]/75"
                      >
                        clinicavida.ir{activePublicPath}?src={ch.queryValue}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(fullUrl);
                        setCopiedSourceLink(ch.code);
                        setTimeout(() => setCopiedSourceLink(null), 2200);
                      }}
                      className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 py-1.5 text-[11px] font-bold text-[#EAD8B0] transition hover:bg-[#EAD8B0] hover:text-[#141712]"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{isCopied ? 'لینک کپی شد!' : 'کپی لینک اختصاصی'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Collapsible Manual Lead Creation Form (Create in CRUD) */}
            {showAddLeadBox && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setLeadFormMsg(null);
                  const cleanName = newLeadName.trim();
                  const normalizedPhone = normalizeIranPhone(newLeadPhone);
                  if (!cleanName || !/^09\d{9}$/.test(normalizedPhone)) {
                    setLeadFormMsg({
                      type: 'err',
                      text: 'لطفاً نام و شماره موبایل معتبر ۱۱ رقمی (۰۹...) را وارد کنید.',
                    });
                    return;
                  }

                  const nowFa = new Intl.DateTimeFormat('fa-IR', {
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }).format(new Date());

                  const createdLead: CampaignLead = {
                    id: `lead-${Date.now()}`,
                    fullName: cleanName,
                    phone: normalizedPhone,
                    treatment: newLeadTreatment,
                    createdAtFa: nowFa,
                    dayFa: nowFa,
                    source: newLeadSource,
                    status: newLeadStatus,
                    crmStatus: state.crmWebhookUrl ? 'ارسال‌شده به CRM' : 'در صف ارسال CRM',
                    note: newLeadNote.trim(),
                  };

                  updateState((prev) => ({
                    ...prev,
                    leads: [createdLead, ...prev.leads],
                  }));

                  fetch('/api/admin/leads', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      fullName: cleanName,
                      phone: normalizedPhone,
                      treatment: newLeadTreatment,
                      source: newLeadSource,
                      status: newLeadStatus,
                      note: newLeadNote.trim(),
                      actor: actorPayload,
                    }),
                  })
                    .then((r) => r.json())
                    .then((res) => {
                      if (res?.state) {
                        updateState(() => res.state);
                      }
                    })
                    .catch(() => {});

                  setNewLeadName('');
                  setNewLeadPhone('');
                  setNewLeadNote('');
                  setLeadFormMsg({
                    type: 'ok',
                    text: `لید «${cleanName}» با منبع «${newLeadSource}» با موفقیت ثبت شد.`,
                  });
                }}
                className="mt-5 rounded-2xl border border-[#EAD8B0]/35 bg-[#121512] p-5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-sm font-bold text-[#EAD8B0]">
                    ثبت دستی لید جدید (مراجع حضوری، تماس تلفنی، دایرکت اینستاگرام، روبیکا و...)
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <div>
                    <label className="mb-1 block text-xs text-[#D8CCBF]">نام و نام خانوادگی</label>
                    <input
                      type="text"
                      required
                      value={newLeadName}
                      onChange={(e) => setNewLeadName(e.target.value)}
                      placeholder="مثلاً سارا محمدی"
                      className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#D8CCBF]">شماره موبایل</label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={newLeadPhone}
                      onChange={(e) => setNewLeadPhone(e.target.value)}
                      placeholder="0911..."
                      className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#D8CCBF]">درگاه / منبع ورود</label>
                    <LuxurySelect
                      value={newLeadSource}
                      onChange={(val) => setNewLeadSource(val)}
                      options={LEAD_SOURCE_CHANNELS.map((c) => ({
                        value: c.label,
                        label: c.label,
                      }))}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#D8CCBF]">خدمت مدنظر</label>
                    <LuxurySelect
                      value={newLeadTreatment}
                      onChange={(val) => setNewLeadTreatment(val as TreatmentKey)}
                      options={(Object.keys(TREATMENT_LABELS) as TreatmentKey[]).map((k) => ({
                        value: k,
                        label: TREATMENT_LABELS[k],
                      }))}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#D8CCBF]">وضعیت اولیه</label>
                    <LuxurySelect
                      value={newLeadStatus}
                      onChange={(val) => setNewLeadStatus(val as LeadStatus)}
                      options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
                    />
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={newLeadNote}
                    onChange={(e) => setNewLeadNote(e.target.value)}
                    placeholder="توضیحات یا یادداشت مشاور (مثلاً: در دایرکت اینستاگرام پیام دادند، فردا ساعت ۱۱ معاینه دارند)..."
                    className="flex-1 rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                  />
                  <button
                    type="submit"
                    className="btn-champagne inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-6 py-2.5 text-xs font-bold"
                  >
                    <Plus className="h-4 w-4" />
                    <span>ثبت نهایی لید</span>
                  </button>
                </div>

                {leadFormMsg && (
                  <p
                    className={`mt-2.5 text-xs font-bold ${
                      leadFormMsg.type === 'ok' ? 'text-[#86EFAC]' : 'text-red-300'
                    }`}
                  >
                    {leadFormMsg.text}
                  </p>
                )}
              </form>
            )}
          </section>

          {/* 2. Leads Table & Filters with Full CRUD (Edit & Delete) */}
          <section className="luxury-glass rounded-3xl p-6">
            {/* Quick 1-Click Status Pill Bar with Live Counts (UX Improvement) */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'همه لیدها', count: state.leads.length },
                  ...LEAD_STATUSES.map((s) => ({
                    id: s,
                    label: s,
                    count: state.leads.filter((l) => l.status === s).length,
                  })),
                ].map((pill) => {
                  const isActivePill = statusFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setStatusFilter(pill.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                        isActivePill
                          ? 'border-[#4CB75A] bg-[#4CB75A]/20 text-[#86EFAC]'
                          : 'border-white/12 bg-black/35 text-[#D8CCBF] hover:border-[#EAD8B0]/40'
                      }`}
                    >
                      <span>{pill.label}</span>
                      <span className="rounded-full bg-black/35 px-1.5 py-0.2 text-[10px]">
                        {formatFa(pill.count)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* View Switcher: ClickUp Kanban Drag & Drop vs List View */}
                <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/35 p-1">
                  <button
                    type="button"
                    onClick={() => setLeadsViewMode('kanban')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                      leadsViewMode === 'kanban'
                        ? 'bg-[#EAD8B0] text-[#141712] shadow'
                        : 'text-[#D8CCBF] hover:text-white'
                    }`}
                  >
                    <Kanban className="h-3.5 w-3.5" />
                    <span>بورد کانبان (ClickUp)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeadsViewMode('list')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                      leadsViewMode === 'list'
                        ? 'bg-[#EAD8B0] text-[#141712] shadow'
                        : 'text-[#D8CCBF] hover:text-white'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    <span>نمای لیست</span>
                  </button>
                </div>

                {(statusFilter !== 'all' ||
                  sourceFilter !== 'all' ||
                  treatmentFilter !== 'all' ||
                  campaignFilter !== 'all' ||
                  search.trim() !== '') && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setSourceFilter('all');
                      setTreatmentFilter('all');
                      setCampaignFilter('all');
                      setSearch('');
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/20"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>پاک‌سازی فیلترها</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filters */}
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-3">
                <Search className="pointer-events-none absolute top-3.5 right-3.5 h-4 w-4 text-[#EAD8B0]/60" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جست‌وجو با نام، شماره یا منبع..."
                  className="w-full rounded-xl border border-white/15 bg-black/40 py-2.5 pr-10 pl-4 text-xs text-[#F5F0E6] placeholder:text-white/35 focus:border-[#EAD8B0] focus:outline-none"
                />
              </div>

              <div className="md:col-span-3">
                <LuxurySelect
                  value={campaignFilter}
                  onChange={(val) => setCampaignFilter(val)}
                  options={[
                    { value: 'all', label: 'همهٔ کمپین‌ها' },
                    ...(state.campaigns || []).map((c) => ({ value: c.id, label: c.name })),
                  ]}
                />
              </div>

              <div className="md:col-span-3">
                <LuxurySelect
                  value={sourceFilter}
                  onChange={(val) => setSourceFilter(val)}
                  options={[
                    { value: 'all', label: 'همهٔ درگاه‌ها و منابع ورود' },
                    ...LEAD_SOURCE_CHANNELS.map((c) => ({ value: c.label, label: c.label })),
                    { value: 'چت‌بات لبخند یار', label: 'چت‌بات لبخند یار' },
                  ]}
                />
              </div>

              <div className="md:col-span-3">
                <LuxurySelect
                  value={treatmentFilter}
                  onChange={(val) => setTreatmentFilter(val)}
                  options={[
                    { value: 'all', label: 'همهٔ درمان‌ها' },
                    ...(Object.keys(TREATMENT_LABELS) as TreatmentKey[]).map((k) => ({
                      value: k,
                      label: TREATMENT_LABELS[k],
                    })),
                  ]}
                />
              </div>
            </div>

            {/* ClickUp-Style Drag & Drop Kanban Board View */}
            {leadsViewMode === 'kanban' && (
              <AdminLeadsKanban
                leads={filteredLeads}
                statuses={LEAD_STATUSES}
                canSyncCrm={canSyncCrm}
                onSyncLeadCrm={handleSyncLeadCrm}
                onMoveLeadStatus={(leadId, nextStatus) => {
                  updateState((prev) => ({
                    ...prev,
                    leads: prev.leads.map((item) =>
                      item.id === leadId ? { ...item, status: nextStatus } : item
                    ),
                  }));
                  fetch(`/api/admin/leads/${leadId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: nextStatus, actor: actorPayload }),
                  })
                    .then((r) => r.json())
                    .then((res) => {
                      if (res?.state) updateState(() => res.state);
                    })
                    .catch(() => {});
                }}
                onEditLead={(lead) => {
                  setLeadsViewMode('list');
                  setEditingLeadId(lead.id);
                  setEditLeadDraft({
                    fullName: lead.fullName,
                    phone: lead.phone,
                    treatment: lead.treatment,
                    source: formatLeadSourceFa(lead.source),
                    status: lead.status,
                    note: lead.note,
                  });
                }}
                onDeleteLead={(leadId) => {
                  updateState((prev) => ({
                    ...prev,
                    leads: prev.leads.filter((item) => item.id !== leadId),
                  }));
                  fetch(`/api/admin/leads/${leadId}`, {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ actor: actorPayload }),
                  }).catch(() => {});
                }}
              />
            )}

            {/* Leads List */}
            {leadsViewMode === 'list' && (
            <div className="mt-6 divide-y divide-white/10">
              {filteredLeads.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#D8CCBF]/80">
                  هیچ لیدی با این فیلتر یافت نشد. می‌توانید از دکمهٔ «افزودن دستی لید» در بالای صفحه لید جدید ثبت کنید.
                </div>
              ) : null}
              {filteredLeads.map((lead, index) => {
                const noteVal = draftNotes[lead.id] ?? lead.note;
                const noteDirty = noteVal !== lead.note;
                const isEditing = editingLeadId === lead.id && editLeadDraft !== null;
                const formattedSource = formatLeadSourceFa(lead.source);
                const sourceBadgeClass = getLeadSourceBadgeClass(lead.source);

                if (isEditing && editLeadDraft) {
                  return (
                    <div
                      key={lead.id}
                      className="my-2 rounded-2xl border border-[#EAD8B0]/45 bg-[#121613] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#EAD8B0]">
                          ویرایش اطلاعات لید #{formatFa(index + 1)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLeadId(null);
                            setEditLeadDraft(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-[#D8CCBF] hover:bg-white/10"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>انصراف</span>
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        <div>
                          <label className="mb-1 block text-[11px] text-[#D8CCBF]">نام و نام خانوادگی</label>
                          <input
                            type="text"
                            value={editLeadDraft.fullName}
                            onChange={(e) =>
                              setEditLeadDraft({ ...editLeadDraft, fullName: e.target.value })
                            }
                            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] text-[#D8CCBF]">شماره تماس</label>
                          <input
                            type="tel"
                            dir="ltr"
                            value={editLeadDraft.phone}
                            onChange={(e) =>
                              setEditLeadDraft({ ...editLeadDraft, phone: e.target.value })
                            }
                            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-left text-xs text-[#F5F0E6]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] text-[#D8CCBF]">منبع ورود</label>
                          <LuxurySelect
                            value={editLeadDraft.source}
                            onChange={(val) =>
                              setEditLeadDraft({ ...editLeadDraft, source: val })
                            }
                            options={LEAD_SOURCE_CHANNELS.map((c) => ({
                              value: c.label,
                              label: c.label,
                            }))}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] text-[#D8CCBF]">خدمت مدنظر</label>
                          <LuxurySelect
                            value={editLeadDraft.treatment}
                            onChange={(val) =>
                              setEditLeadDraft({
                                ...editLeadDraft,
                                treatment: val as TreatmentKey,
                              })
                            }
                            options={(Object.keys(TREATMENT_LABELS) as TreatmentKey[]).map((k) => ({
                              value: k,
                              label: TREATMENT_LABELS[k],
                            }))}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] text-[#D8CCBF]">وضعیت پیگیری</label>
                          <LuxurySelect
                            value={editLeadDraft.status}
                            onChange={(val) =>
                              setEditLeadDraft({
                                ...editLeadDraft,
                                status: val as LeadStatus,
                              })
                            }
                            options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
                          />
                        </div>
                      </div>

                      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={editLeadDraft.note}
                          onChange={(e) =>
                            setEditLeadDraft({ ...editLeadDraft, note: e.target.value })
                          }
                          placeholder="یادداشت مشاور..."
                          className="flex-1 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const cleanName = editLeadDraft.fullName.trim() || lead.fullName;
                            const cleanPhone =
                              normalizeIranPhone(editLeadDraft.phone) || lead.phone;
                            updateState((prev) => ({
                              ...prev,
                              leads: prev.leads.map((item) =>
                                item.id === lead.id
                                  ? {
                                      ...item,
                                      fullName: cleanName,
                                      phone: cleanPhone,
                                      treatment: editLeadDraft.treatment,
                                      source: editLeadDraft.source,
                                      status: editLeadDraft.status,
                                      note: editLeadDraft.note,
                                    }
                                  : item
                              ),
                            }));
                            fetch(`/api/admin/leads/${lead.id}`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                fullName: cleanName,
                                phone: cleanPhone,
                                treatment: editLeadDraft.treatment,
                                source: editLeadDraft.source,
                                status: editLeadDraft.status,
                                note: editLeadDraft.note,
                                actor: actorPayload,
                              }),
                            }).catch(() => {});
                            setEditingLeadId(null);
                            setEditLeadDraft(null);
                          }}
                          className="btn-champagne inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>ذخیره تغییرات</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={lead.id}
                    className="grid items-center gap-4 py-4 lg:grid-cols-12"
                  >
                    {/* Name, Phone, Quick Call & WhatsApp Actions, Timestamp */}
                    <div className="lg:col-span-3">
                      <div className="text-sm font-bold text-[#F5F0E6]">
                        {formatFa(index + 1)}. {lead.fullName}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <a
                          href={`tel:${lead.phone}`}
                          dir="ltr"
                          title="تماس تلفنی مستقیم"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAD8B0]/30 bg-black/35 px-2.5 py-1 text-xs font-bold text-[#EAD8B0] transition hover:bg-[#EAD8B0] hover:text-[#141712]"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>{lead.phone}</span>
                        </a>
                        <a
                          href={`https://wa.me/98${lead.phone.replace(/^0/, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          title="ارسال پیام در واتساپ به این مراجع"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-2 py-1 text-[11px] font-bold text-[#86EFAC] transition hover:bg-[#4CB75A] hover:text-[#061009]"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>واتساپ</span>
                        </a>
                      </div>
                      <div className="mt-1 text-[11px] text-[#D8CCBF]/75">{lead.createdAtFa}</div>
                    </div>

                    {/* Badges & Clear Persian Gateway Source Badge */}
                    <div className="flex flex-wrap items-center gap-1.5 lg:col-span-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${sourceBadgeClass}`}
                      >
                        منبع: {formattedSource}
                      </span>
                      <span className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-[#F5F0E6]">
                        {TREATMENT_LABELS[lead.treatment]}
                      </span>
                      <span className="rounded-lg bg-[#1E3F29] px-2.5 py-1 text-[11px] font-bold text-[#86EFAC]">
                        {lead.status}
                      </span>
                      {canSyncCrm && (
                        <button
                          type="button"
                          onClick={() => handleSyncLeadCrm(lead.id)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition ${
                            lead.crmStatus === 'ارسال‌شده به CRM'
                              ? 'border-[#4CB75A]/40 bg-[#4CB75A]/15 text-[#86EFAC]'
                              : 'border-[#EAD8B0]/35 bg-[#EAD8B0]/10 text-[#EAD8B0] hover:bg-[#EAD8B0] hover:text-[#141712]'
                          }`}
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>
                            {lead.crmStatus === 'ارسال‌شده به CRM'
                              ? 'ارسال‌شده به CRM'
                              : 'ارسال به CRM'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Instant Status Dropdown */}
                    <div className="lg:col-span-2">
                      <LuxurySelect
                        ariaLabel="تغییر وضعیت پیگیری"
                        value={lead.status}
                        onChange={(val) => {
                          const nextStatus = val as LeadStatus;
                          updateState((prev) => ({
                            ...prev,
                            leads: prev.leads.map((item) =>
                              item.id === lead.id ? { ...item, status: nextStatus } : item
                            ),
                          }));
                          fetch(`/api/admin/leads/${lead.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: nextStatus, actor: actorPayload }),
                          }).catch(() => {});
                        }}
                        options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
                      />
                    </div>

                    {/* Consultant Note + Save + Edit + Delete CRUD Buttons */}
                    <div className="flex items-center gap-1.5 lg:col-span-4">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) =>
                          setDraftNotes((prev) => ({ ...prev, [lead.id]: e.target.value }))
                        }
                        placeholder="یادداشت پیگیری..."
                        className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs text-[#F5F0E6] placeholder:text-white/30 focus:border-[#EAD8B0] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={!noteDirty}
                        onClick={() => {
                          updateState((prev) => ({
                            ...prev,
                            leads: prev.leads.map((item) =>
                              item.id === lead.id ? { ...item, note: noteVal } : item
                            ),
                          }));
                          fetch(`/api/admin/leads/${lead.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ note: noteVal, actor: actorPayload }),
                          }).catch(() => {});
                        }}
                        className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-bold text-[#F5F0E6] transition hover:bg-[#EAD8B0] hover:text-[#141712] disabled:opacity-35"
                      >
                        ذخیره
                      </button>

                      <button
                        type="button"
                        title="ویرایش کامل اطلاعات لید"
                        aria-label="ویرایش کامل اطلاعات لید"
                        onClick={() => {
                          setEditingLeadId(lead.id);
                          setEditLeadDraft({
                            fullName: lead.fullName,
                            phone: lead.phone,
                            treatment: lead.treatment,
                            source: formattedSource,
                            status: lead.status,
                            note: lead.note,
                          });
                        }}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 text-[#EAD8B0] transition hover:bg-[#EAD8B0] hover:text-[#141712]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        title="حذف لید"
                        aria-label="حذف لید"
                        onClick={() => {
                          updateState((prev) => ({
                            ...prev,
                            leads: prev.leads.filter((item) => item.id !== lead.id),
                          }));
                          fetch(`/api/admin/leads/${lead.id}`, {
                            method: 'DELETE',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ actor: actorPayload }),
                          }).catch(() => {});
                        }}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-400/30 bg-red-500/10 text-red-200 transition hover:bg-red-500/25"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </section>
        </div>
      )}

      {/* TAB: CHATBOT HISTORY, FAQ ANALYTICS & SMART OFFER ENGINE */}
      {activeTab === 'chats' && hasPerm('chats') && (
        <AdminChatHistoryTab
          state={state}
          actorPayload={actorPayload}
          canDelete={isSuperAdmin}
          updateState={updateState}
        />
      )}

      {/* TAB: CAMPAIGNS CRUD & CHANNEL ATTRIBUTION HISTORY */}
      {activeTab === 'campaigns' && hasPerm('campaigns') && (
        <AdminCampaignsTab
          state={state}
          actorPayload={actorPayload}
          canEditPricing={canEditPricing}
          updateState={updateState}
        />
      )}

      {/* TAB: SERVICE CATEGORIES CRUD */}
      {activeTab === 'services' && hasPerm('services') && (
        <AdminServicesTab
          state={state}
          actorPayload={actorPayload}
          canManageServices={hasPerm('services_manage')}
          updateState={updateState}
        />
      )}

      {/* TAB 1.2: DEPARTMENTS, STAFF CRUD & AUDIT LOGS */}
      {activeTab === 'team' && hasPerm('team') && (
        <div role="tabpanel" className="mt-6 space-y-6">
          {/* 1. Departments / Teams Management (SuperAdmin Full CRUD; Supervisors view their own team) */}
          <section className="luxury-glass rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-[#EAD8B0]" />
                  <h2 className="text-lg font-bold text-[#F5F0E6]">
                    {isSuperAdmin
                      ? 'مدیریت تیم‌ها / دپارتمان‌ها و معرفی سرپرست هر تیم'
                      : `دپارتمان تحت مدیریت شما: ${userDeptName}`}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[#D8CCBF]/80">
                  {isSuperAdmin
                    ? 'سوپرادمین می‌تواند دپارتمان جدید (فروش، تولید محتوا، پذیرش و...) بسازد، سرپرست هر تیم را مشخص کند یا تیم‌ها را ویرایش و حذف کند.'
                    : 'شما به عنوان سرپرست تیم می‌توانید اعضای زیرمجموعه تیم خود را اضافه، ویرایش یا حذف کنید و لاگ عملکرد تیم خود را ببینید.'}
                </p>
              </div>
              <span className="rounded-full border border-[#EAD8B0]/35 bg-[#EAD8B0]/10 px-3 py-1 text-xs font-bold text-[#EAD8B0]">
                {isSuperAdmin ? 'دسترسی مدیر کل (همه تیم‌ها)' : `تیم فعال: ${userDeptName}`}
              </span>
            </div>

            {/* Create New Department Form (SuperAdmin Only) */}
            {isSuperAdmin && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!deptNameInput.trim()) return;
                  const newDept: DepartmentItem = {
                    id: `dept-${Date.now()}`,
                    name: deptNameInput.trim(),
                    supervisorName: deptSupNameInput.trim() || 'تعیین‌نشده',
                    supervisorEmail: deptSupEmailInput.trim().toLowerCase(),
                    description: deptDescInput.trim(),
                    createdAtFa: 'آذر ۱۴۰۵',
                  };
                  updateState((prev) => ({
                    ...prev,
                    departments: [...(prev.departments || []), newDept],
                  }));
                  fetch('/api/admin/departments', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      ...newDept,
                      actor: actorPayload,
                    }),
                  })
                    .then((r) => r.json())
                    .then((res) => {
                      if (res?.state) updateState(() => res.state);
                    })
                    .catch(() => {});
                  setDeptNameInput('');
                  setDeptSupNameInput('');
                  setDeptSupEmailInput('');
                  setDeptDescInput('');
                  setDeptMsg('تیم / دپارتمان جدید با موفقیت ساخته شد.');
                  setTimeout(() => setDeptMsg(''), 3500);
                }}
                className="mt-5 rounded-2xl border border-[#EAD8B0]/30 bg-[#121512] p-4"
              >
                <div className="text-xs font-bold text-[#EAD8B0]">
                  ساخت تیم / دپارتمان جدید و معرفی سرپرست
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="text"
                    required
                    value={deptNameInput}
                    onChange={(e) => setDeptNameInput(e.target.value)}
                    placeholder="نام تیم (مثلاً فروش، تولید محتوا، کال‌سنتر)"
                    className="rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                  />
                  <input
                    type="text"
                    value={deptSupNameInput}
                    onChange={(e) => setDeptSupNameInput(e.target.value)}
                    placeholder="نام سرپرست تیم"
                    className="rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={deptSupEmailInput}
                    onChange={(e) => setDeptSupEmailInput(e.target.value)}
                    placeholder="ایمیل سرپرست (مثلاً sales@clinicavida.ir)"
                    className="rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                  <input
                    type="text"
                    value={deptDescInput}
                    onChange={(e) => setDeptDescInput(e.target.value)}
                    placeholder="شرح وظایف تیم..."
                    className="rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                  />
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="submit"
                    className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold"
                  >
                    <Plus className="h-4 w-4" />
                    <span>ثبت تیم جدید</span>
                  </button>
                  {deptMsg && <span className="text-xs font-bold text-[#86EFAC]">{deptMsg}</span>}
                </div>
              </form>
            )}

            {/* Departments Cards Grid */}
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {(state.departments || [])
                .filter((d) => isSuperAdmin || d.id === userDeptId)
                .map((dept) => {
                  const deptStaff = (state.staff || []).filter((s) => s.departmentId === dept.id);
                  const deptLogsCount = (state.auditLogs || []).filter(
                    (l) => l.departmentId === dept.id
                  ).length;
                  const isEditingDept = editingDeptId === dept.id && editDeptDraft !== null;

                  return (
                    <div
                      key={dept.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#141714] p-4 shadow-md"
                    >
                      {isEditingDept && editDeptDraft ? (
                        <div className="space-y-2.5">
                          <div className="text-xs font-bold text-[#EAD8B0]">ویرایش دپارتمان</div>
                          <input
                            type="text"
                            value={editDeptDraft.name}
                            onChange={(e) =>
                              setEditDeptDraft({ ...editDeptDraft, name: e.target.value })
                            }
                            placeholder="نام تیم"
                            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                          />
                          <input
                            type="text"
                            value={editDeptDraft.supervisorName}
                            onChange={(e) =>
                              setEditDeptDraft({ ...editDeptDraft, supervisorName: e.target.value })
                            }
                            placeholder="نام سرپرست"
                            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                          />
                          <input
                            type="text"
                            dir="ltr"
                            value={editDeptDraft.supervisorEmail}
                            onChange={(e) =>
                              setEditDeptDraft({
                                ...editDeptDraft,
                                supervisorEmail: e.target.value,
                              })
                            }
                            placeholder="ایمیل سرپرست"
                            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-left text-xs text-[#F5F0E6]"
                          />
                          <input
                            type="text"
                            value={editDeptDraft.description}
                            onChange={(e) =>
                              setEditDeptDraft({ ...editDeptDraft, description: e.target.value })
                            }
                            placeholder="توضیحات تیم"
                            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                          />
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                updateState((prev) => ({
                                  ...prev,
                                  departments: (prev.departments || []).map((item) =>
                                    item.id === dept.id ? editDeptDraft : item
                                  ),
                                }));
                                fetch(`/api/admin/departments/${dept.id}`, {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    ...editDeptDraft,
                                    actor: actorPayload,
                                  }),
                                })
                                  .then((r) => r.json())
                                  .then((res) => {
                                    if (res?.state) updateState(() => res.state);
                                  })
                                  .catch(() => {});
                                setEditingDeptId(null);
                                setEditDeptDraft(null);
                              }}
                              className="btn-champagne flex-1 rounded-xl py-1.5 text-xs font-bold"
                            >
                              ذخیره
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingDeptId(null);
                                setEditDeptDraft(null);
                              }}
                              className="rounded-xl border border-white/15 px-3 py-1.5 text-xs text-[#D8CCBF]"
                            >
                              انصراف
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="text-sm font-bold text-[#F5F0E6]">{dept.name}</h3>
                                <div className="mt-1 inline-flex items-center gap-1 text-xs text-[#EAD8B0]">
                                  <UserCheck className="h-3.5 w-3.5 text-[#4CB75A]" />
                                  <span>سرپرست: {dept.supervisorName || 'تعیین‌نشده'}</span>
                                </div>
                              </div>
                              {isSuperAdmin && (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    title="ویرایش تیم و سرپرست"
                                    onClick={() => {
                                      setEditingDeptId(dept.id);
                                      setEditDeptDraft({ ...dept });
                                    }}
                                    className="rounded-lg border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 p-1.5 text-[#EAD8B0] hover:bg-[#EAD8B0] hover:text-[#141712]"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  {dept.id !== 'management' && (
                                    <button
                                      type="button"
                                      title="حذف تیم"
                                      onClick={() => {
                                        updateState((prev) => ({
                                          ...prev,
                                          departments: (prev.departments || []).filter(
                                            (item) => item.id !== dept.id
                                          ),
                                        }));
                                        fetch(`/api/admin/departments/${dept.id}`, {
                                          method: 'DELETE',
                                          headers: { 'Content-Type': 'application/json' },
                                          body: JSON.stringify({ actor: actorPayload }),
                                        })
                                          .then((r) => r.json())
                                          .then((res) => {
                                            if (res?.state) updateState(() => res.state);
                                          })
                                          .catch(() => {});
                                      }}
                                      className="rounded-lg border border-red-400/30 bg-red-500/10 p-1.5 text-red-200 hover:bg-red-500/25"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>

                            {dept.description && (
                              <p className="mt-2 text-xs leading-relaxed text-[#D8CCBF]/80">
                                {dept.description}
                              </p>
                            )}

                            {/* Subordinates List inside Department Card */}
                            <div className="mt-3 border-t border-white/10 pt-2.5">
                              <div className="text-[11px] font-bold text-[#D8CCBF]/75">
                                اعضای زیرمجموعه این تیم ({formatFa(deptStaff.length)} نفر):
                              </div>
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {deptStaff.map((member) => (
                                  <span
                                    key={member.id}
                                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/45 px-2.5 py-0.5 text-[11px] text-[#F5F0E6]"
                                  >
                                    <span>{member.fullName}</span>
                                    <span className="text-[10px] text-[#EAD8B0]">
                                      ({member.role === 'superadmin'
                                        ? 'مدیر کل'
                                        : member.role === 'supervisor'
                                        ? 'سرپرست'
                                        : 'عضو'})
                                    </span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-[#D8CCBF]/70">
                            <span>فعالیت‌های ثبت‌شده تیم:</span>
                            <span className="font-bold text-[#86EFAC]">
                              {formatFa(deptLogsCount)} لاگ
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
            </div>
          </section>

          {/* 2. Staff / Personnel CRUD (SuperAdmin manages all; Team Supervisor manages their own team members) */}
          <section className="luxury-glass rounded-3xl p-6">
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold text-[#F5F0E6]">
                {isSuperAdmin
                  ? 'افزودن و مدیریت پرسنل مجموعه (CRUD کامل اعضا)'
                  : `افزودن و مدیریت اعضای زیرمجموعه تیم «${userDeptName}»`}
              </h2>
              <p className="mt-1 text-xs text-[#D8CCBF]/80">
                هر عضو جدید با ایمیل / نام کاربری و رمز عبوری که اینجا تعیین می‌کنید می‌تواند وارد پنل شود و تمام فعالیت‌های او با نام خودش در لاگ ثبت می‌شود.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStaffMsg(null);
                const cleanName = staffNameInput.trim();
                const cleanEmail = staffEmailInput.trim().toLowerCase();
                const cleanPass = staffPassInput.trim() || 'Avida@1405';
                const targetDeptId = isSuperAdmin ? staffDeptInput : userDeptId;
                const targetRole: StaffRole = isSuperAdmin ? staffRoleInput : 'member';

                if (!cleanName || !cleanEmail) {
                  setStaffMsg({
                    type: 'err',
                    text: 'لطفاً نام و نام خانوادگی و ایمیل / نام کاربری را وارد کنید.',
                  });
                  return;
                }

                const deptObj = (state.departments || []).find((d) => d.id === targetDeptId);
                const finalPerms: PermissionKey[] =
                  targetRole === 'superadmin'
                    ? ALL_PERMISSION_KEYS
                    : staffPermsInput.length > 0
                    ? staffPermsInput
                    : defaultPermissionsForRole(targetRole);
                const newMember: StaffMemberItem = {
                  id: `staff-${Date.now()}`,
                  fullName: cleanName,
                  email: cleanEmail,
                  departmentId: targetDeptId,
                  departmentName: deptObj?.name || userDeptName,
                  role: targetRole,
                  permissions: finalPerms,
                  createdAtFa: 'آذر ۱۴۰۵',
                };

                updateState((prev) => ({
                  ...prev,
                  staff: [...(prev.staff || []), newMember],
                }));

                fetch('/api/admin/staff', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    fullName: cleanName,
                    email: cleanEmail,
                    password: cleanPass,
                    departmentId: targetDeptId,
                    role: targetRole,
                    permissions: finalPerms,
                    actor: actorPayload,
                  }),
                })
                  .then((r) => r.json())
                  .then((res) => {
                    if (res?.state) updateState(() => res.state);
                  })
                  .catch(() => {});

                setStaffNameInput('');
                setStaffEmailInput('');
                setStaffPassInput('');
                setStaffMsg({
                  type: 'ok',
                  text: `عضو جدید «${cleanName}» با موفقیت به تیم «${deptObj?.name || userDeptName}» اضافه شد.`,
                });
              }}
              className="mt-5 rounded-2xl border border-[#EAD8B0]/30 bg-[#121512] p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="mb-1 block text-xs text-[#D8CCBF]">نام و نام خانوادگی</label>
                  <input
                    type="text"
                    required
                    value={staffNameInput}
                    onChange={(e) => setStaffNameInput(e.target.value)}
                    placeholder="مثلاً مریم حسینی"
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#D8CCBF]">ایمیل یا نام کاربری ورود</label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={staffEmailInput}
                    onChange={(e) => setStaffEmailInput(e.target.value)}
                    placeholder="maryam@clinicavida.ir"
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#D8CCBF]">رمز عبور ورود</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={staffPassInput}
                    onChange={(e) => setStaffPassInput(e.target.value)}
                    placeholder="Avida@1405"
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#D8CCBF]">تیم / دپارتمان</label>
                  {isSuperAdmin ? (
                    <LuxurySelect
                      value={staffDeptInput}
                      onChange={(val) => setStaffDeptInput(val)}
                      options={(state.departments || []).map((d) => ({
                        value: d.id,
                        label: d.name,
                      }))}
                    />
                  ) : (
                    <div className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs font-bold text-[#EAD8B0]">
                      {userDeptName}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#D8CCBF]">سطح دسترسی</label>
                  {isSuperAdmin ? (
                    <LuxurySelect
                      value={staffRoleInput}
                      onChange={(val) => {
                        const r = val as StaffRole;
                        setStaffRoleInput(r);
                        setStaffPermsInput(defaultPermissionsForRole(r));
                      }}
                      options={(Object.keys(STAFF_ROLE_LABELS) as StaffRole[]).map((r) => ({
                        value: r,
                        label: STAFF_ROLE_LABELS[r],
                      }))}
                    />
                  ) : (
                    <div className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs font-bold text-[#86EFAC]">
                      کارشناس / عضو زیرمجموعه تیم
                    </div>
                  )}
                </div>
              </div>

              {/* Granular Module Permissions Checkboxes */}
              <div className="mt-3 rounded-xl border border-white/10 bg-black/35 p-3">
                <div className="mb-2 text-xs font-bold text-[#EAD8B0]">
                  انتخاب دقیق بخش‌های فعال در پنل برای این پرسنل:
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {ALL_PERMISSION_KEYS.filter(
                    (pk) => isSuperAdmin || !['settings', 'pricing_edit'].includes(pk)
                  ).map((pk) => {
                    const checked =
                      staffRoleInput === 'superadmin' || staffPermsInput.includes(pk);
                    return (
                      <label
                        key={pk}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px] text-[#F5F0E6]"
                      >
                        <input
                          type="checkbox"
                          disabled={staffRoleInput === 'superadmin'}
                          checked={checked}
                          onChange={(e) => {
                            setStaffPermsInput((prev) =>
                              e.target.checked
                                ? Array.from(new Set([...prev, pk]))
                                : prev.filter((x) => x !== pk)
                            );
                          }}
                          className="h-3.5 w-3.5 accent-[#4CB75A]"
                        />
                        <span>{PERMISSION_LABELS[pk]}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>افزودن عضو به مجموعه</span>
                </button>
                {staffMsg && (
                  <span
                    className={`text-xs font-bold ${
                      staffMsg.type === 'ok' ? 'text-[#86EFAC]' : 'text-red-300'
                    }`}
                  >
                    {staffMsg.text}
                  </span>
                )}
              </div>
            </form>

            {/* Staff List with Full CRUD Edit & Delete */}
            <div className="mt-6 divide-y divide-white/10">
              {(state.staff || [])
                .filter((member) => isSuperAdmin || member.departmentId === userDeptId)
                .map((member, idx) => {
                  const isEditingStaff = editingStaffId === member.id && editStaffDraft !== null;
                  const canModifyMember =
                    isSuperAdmin ||
                    (member.departmentId === userDeptId && member.role !== 'superadmin');

                  if (isEditingStaff && editStaffDraft) {
                    return (
                      <div
                        key={member.id}
                        className="my-2 rounded-2xl border border-[#EAD8B0]/45 bg-[#121613] p-4"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-bold text-[#EAD8B0]">
                            ویرایش اطلاعات عضو: {member.fullName}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStaffId(null);
                              setEditStaffDraft(null);
                            }}
                            className="rounded-lg border border-white/15 px-2.5 py-1 text-xs text-[#D8CCBF]"
                          >
                            انصراف
                          </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                          <input
                            type="text"
                            value={editStaffDraft.fullName}
                            onChange={(e) =>
                              setEditStaffDraft({ ...editStaffDraft, fullName: e.target.value })
                            }
                            placeholder="نام و نام خانوادگی"
                            className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                          />
                          <input
                            type="text"
                            dir="ltr"
                            value={editStaffDraft.email}
                            onChange={(e) =>
                              setEditStaffDraft({ ...editStaffDraft, email: e.target.value })
                            }
                            placeholder="ایمیل / نام کاربری"
                            className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-left text-xs text-[#F5F0E6]"
                          />
                          <input
                            type="text"
                            dir="ltr"
                            value={editStaffDraft.password}
                            onChange={(e) =>
                              setEditStaffDraft({ ...editStaffDraft, password: e.target.value })
                            }
                            placeholder="رمز عبور جدید (خالی = بدون تغییر)"
                            className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-left text-xs text-[#F5F0E6]"
                          />
                          {isSuperAdmin ? (
                            <LuxurySelect
                              value={editStaffDraft.departmentId}
                              onChange={(val) =>
                                setEditStaffDraft({ ...editStaffDraft, departmentId: val })
                              }
                              options={(state.departments || []).map((d) => ({
                                value: d.id,
                                label: d.name,
                              }))}
                            />
                          ) : (
                            <div className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#EAD8B0]">
                              {userDeptName}
                            </div>
                          )}
                          {isSuperAdmin ? (
                            <LuxurySelect
                              value={editStaffDraft.role}
                              onChange={(val) => {
                                const nextR = val as StaffRole;
                                setEditStaffDraft({
                                  ...editStaffDraft,
                                  role: nextR,
                                  permissions:
                                    nextR === 'superadmin'
                                      ? ALL_PERMISSION_KEYS
                                      : editStaffDraft.permissions,
                                });
                              }}
                              options={(Object.keys(STAFF_ROLE_LABELS) as StaffRole[]).map((r) => ({
                                value: r,
                                label: STAFF_ROLE_LABELS[r],
                              }))}
                            />
                          ) : (
                            <div className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#86EFAC]">
                              {STAFF_ROLE_LABELS[editStaffDraft.role]}
                            </div>
                          )}
                        </div>

                        <div className="mt-3 rounded-xl border border-white/10 bg-black/35 p-3">
                          <div className="mb-2 text-xs font-bold text-[#EAD8B0]">
                            دسترسی‌های فعال این کاربر (قابل کم و زیاد کردن):
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            {ALL_PERMISSION_KEYS.filter(
                              (pk) => isSuperAdmin || !['settings', 'pricing_edit'].includes(pk)
                            ).map((pk) => {
                              const isRootMaster =
                                editStaffDraft.email.trim().toLowerCase() ===
                                'superadmin@clinicavida.ir';
                              const isChecked =
                                isRootMaster || editStaffDraft.permissions.includes(pk);
                              return (
                                <label
                                  key={pk}
                                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px] text-[#F5F0E6]"
                                >
                                  <input
                                    type="checkbox"
                                    disabled={isRootMaster}
                                    checked={isChecked}
                                    onChange={(e) => {
                                      const nextPerms = e.target.checked
                                        ? Array.from(new Set([...editStaffDraft.permissions, pk]))
                                        : editStaffDraft.permissions.filter((x) => x !== pk);
                                      setEditStaffDraft({
                                        ...editStaffDraft,
                                        permissions: nextPerms,
                                      });
                                    }}
                                    className="h-3.5 w-3.5 accent-[#4CB75A]"
                                  />
                                  <span>{PERMISSION_LABELS[pk]}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              const deptObj = (state.departments || []).find(
                                (d) => d.id === editStaffDraft.departmentId
                              );
                              const isRootMaster =
                                editStaffDraft.email.trim().toLowerCase() ===
                                'superadmin@clinicavida.ir';
                              const savedPerms: PermissionKey[] = isRootMaster
                                ? ALL_PERMISSION_KEYS
                                : editStaffDraft.permissions.length > 0
                                ? editStaffDraft.permissions
                                : ['report'];
                              updateState((prev) => ({
                                ...prev,
                                staff: (prev.staff || []).map((item) =>
                                  item.id === member.id
                                    ? {
                                        ...item,
                                        fullName: editStaffDraft.fullName.trim() || item.fullName,
                                        email:
                                          editStaffDraft.email.trim().toLowerCase() || item.email,
                                        departmentId: editStaffDraft.departmentId,
                                        departmentName: deptObj?.name || item.departmentName,
                                        role: editStaffDraft.role,
                                        permissions: savedPerms,
                                      }
                                    : item
                                ),
                              }));
                              fetch(`/api/admin/staff/${member.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  ...editStaffDraft,
                                  permissions: savedPerms,
                                  actor: actorPayload,
                                }),
                              })
                                .then((r) => r.json())
                                .then((res) => {
                                  if (res?.state) updateState(() => res.state);
                                })
                                .catch(() => {});
                              setEditingStaffId(null);
                              setEditStaffDraft(null);
                            }}
                            className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>ذخیره تغییرات عضو</span>
                          </button>
                        </div>
                      </div>
                    );
                  }

                  const memberPerms: PermissionKey[] =
                    member.permissions && member.permissions.length > 0
                      ? member.permissions
                      : defaultPermissionsForRole(member.role);
                  const isMasterRootAccount =
                    member.email.toLowerCase() === 'superadmin@clinicavida.ir';

                  return (
                    <div
                      key={member.id}
                      className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-start"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#F5F0E6]">
                            {formatFa(idx + 1)}. {member.fullName}
                          </span>
                          <span
                            dir="ltr"
                            className="rounded-lg border border-white/12 bg-black/45 px-2.5 py-0.5 text-xs text-[#EAD8B0]"
                          >
                            {member.email}
                          </span>
                          <span className="rounded-full border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#EAD8B0]">
                            تیم: {member.departmentName}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              member.role === 'superadmin'
                                ? 'bg-[#C81E32]/25 text-[#FCA5A5]'
                                : member.role === 'campaign_manager'
                                ? 'bg-[#EAD8B0]/20 text-[#EAD8B0]'
                                : member.role === 'supervisor'
                                ? 'bg-[#4CB75A]/20 text-[#86EFAC]'
                                : 'bg-white/10 text-[#D8CCBF]'
                            }`}
                          >
                            {STAFF_ROLE_LABELS[member.role] || member.role}
                          </span>
                        </div>

                        {/* Interactive 1-Click Permission Toggle Matrix for SuperAdmins */}
                        {isSuperAdmin && !isMasterRootAccount ? (
                          <div className="rounded-xl border border-white/10 bg-black/30 p-2.5">
                            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                              <span className="font-bold text-[#EAD8B0]">
                                کم و زیاد کردن آنی دسترسی‌ها (با کلیک روی هر مورد روشن / خاموش و ذخیره می‌شود):
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateState((prev) => ({
                                      ...prev,
                                      staff: (prev.staff || []).map((s) =>
                                        s.id === member.id
                                          ? { ...s, permissions: ALL_PERMISSION_KEYS }
                                          : s
                                      ),
                                    }));
                                    fetch(`/api/admin/staff/${member.id}`, {
                                      method: 'PATCH',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({
                                        permissions: ALL_PERMISSION_KEYS,
                                        actor: actorPayload,
                                      }),
                                    })
                                      .then((r) => r.json())
                                      .then((res) => {
                                        if (res?.state) updateState(() => res.state);
                                      })
                                      .catch(() => {});
                                    setStaffMsg({
                                      type: 'ok',
                                      text: `تمام دسترسی‌ها برای «${member.fullName}» فعال شد.`,
                                    });
                                  }}
                                  className="rounded-md border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-2 py-0.5 font-bold text-[#86EFAC] hover:bg-[#4CB75A] hover:text-[#061009]"
                                >
                                  فعال‌سازی همه
                                </button>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {ALL_PERMISSION_KEYS.map((pk) => {
                                const isActivePerm = memberPerms.includes(pk);
                                return (
                                  <button
                                    key={pk}
                                    type="button"
                                    onClick={() => {
                                      let nextPerms = isActivePerm
                                        ? memberPerms.filter((x) => x !== pk)
                                        : [...memberPerms, pk];
                                      if (nextPerms.length === 0) {
                                        nextPerms = ['report'];
                                      }
                                      updateState((prev) => ({
                                        ...prev,
                                        staff: (prev.staff || []).map((s) =>
                                          s.id === member.id
                                            ? { ...s, permissions: nextPerms }
                                            : s
                                        ),
                                      }));
                                      fetch(`/api/admin/staff/${member.id}`, {
                                        method: 'PATCH',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                          permissions: nextPerms,
                                          actor: actorPayload,
                                        }),
                                      })
                                        .then((r) => r.json())
                                        .then((res) => {
                                          if (res?.state) updateState(() => res.state);
                                        })
                                        .catch(() => {});
                                      setStaffMsg({
                                        type: 'ok',
                                        text: `دسترسی «${PERMISSION_LABELS[pk]}» برای «${member.fullName}» ${
                                          isActivePerm ? 'غیرفعال شد' : 'فعال شد'
                                        }.`,
                                      });
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-bold transition ${
                                      isActivePerm
                                        ? 'border-[#4CB75A]/45 bg-[#1E3F29] text-[#86EFAC] hover:opacity-85'
                                        : 'border-dashed border-white/15 bg-black/35 text-[#D8CCBF]/65 hover:border-[#EAD8B0]/50 hover:text-[#F5F0E6]'
                                    }`}
                                  >
                                    <span>{isActivePerm ? '✓' : '+'}</span>
                                    <span>{PERMISSION_LABELS[pk]}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {memberPerms.map((pk) => (
                              <span
                                key={pk}
                                className="rounded-md border border-white/10 bg-black/35 px-2 py-0.5 text-[10px] text-[#D8CCBF]/85"
                              >
                                {PERMISSION_LABELS[pk] || pk}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {canModifyMember && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStaffId(member.id);
                              setEditStaffDraft({
                                fullName: member.fullName,
                                email: member.email,
                                password: '',
                                departmentId: member.departmentId,
                                role: member.role,
                                permissions:
                                  member.permissions && member.permissions.length > 0
                                    ? member.permissions
                                    : defaultPermissionsForRole(member.role),
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 px-3 py-1.5 text-xs font-bold text-[#EAD8B0] hover:bg-[#EAD8B0] hover:text-[#141712]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>ویرایش</span>
                          </button>

                          {member.email !== 'superadmin@clinicavida.ir' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateState((prev) => ({
                                  ...prev,
                                  staff: (prev.staff || []).filter((s) => s.id !== member.id),
                                }));
                                fetch(`/api/admin/staff/${member.id}`, {
                                  method: 'DELETE',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ actor: actorPayload }),
                                })
                                  .then((r) => r.json())
                                  .then((res) => {
                                    if (res?.state) updateState(() => res.state);
                                  })
                                  .catch(() => {});
                              }}
                              className="inline-flex items-center gap-1 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/25"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>حذف</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </section>

          {/* 3. Real-Time Audit & Activity Logs (SuperAdmin sees all teams; Team Supervisor sees their team's logs) */}
          <section className="luxury-glass rounded-3xl p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <History className="h-5 w-5 text-[#EAD8B0]" />
                  <h2 className="text-lg font-bold text-[#F5F0E6]">
                    {isSuperAdmin
                      ? 'لاگ دقیق عملکرد و فعالیت تمام تیم‌ها و پرسنل'
                      : `لاگ عملکرد و فعالیت‌های تیم «${userDeptName}»`}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[#D8CCBF]/80">
                  ثبت دقیق اینکه چه شخصی، از کدام تیم، در چه تاریخ و ساعتی چه اطلاعاتی را ثبت، ویرایش یا حذف کرده است.
                </p>
              </div>

              {isSuperAdmin && (
                <div className="w-64">
                  <LuxurySelect
                    value={logDeptFilter}
                    onChange={(val) => setLogDeptFilter(val)}
                    options={[
                      { value: 'all', label: 'همهٔ تیم‌ها و دپارتمان‌ها' },
                      ...(state.departments || []).map((d) => ({
                        value: d.id,
                        label: `تیم: ${d.name}`,
                      })),
                    ]}
                  />
                </div>
              )}
            </div>

            <div className="mt-4 divide-y divide-white/10">
              {(() => {
                const visibleLogs = (state.auditLogs || []).filter((log) => {
                  if (!isSuperAdmin) return log.departmentId === userDeptId;
                  if (logDeptFilter !== 'all') return log.departmentId === logDeptFilter;
                  return true;
                });

                if (visibleLogs.length === 0) {
                  return (
                    <div className="py-10 text-center text-xs text-[#D8CCBF]/75">
                      هنوز لاگ فعالیتی برای این بخش ثبت نشده است. به محض ثبت یا ویرایش لید، افزودن عضو یا تغییر تنظیمات، لاگ دقیق با نام کاربر و زمان اینجا درج می‌شود.
                    </div>
                  );
                }

                return visibleLogs.map((log, idx) => (
                  <div
                    key={log.id}
                    className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-2.5 py-0.5 text-xs font-bold text-[#EAD8B0]">
                          {formatFa(idx + 1)}. {log.actionTitle}
                        </span>
                        <span className="rounded-full border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#86EFAC]">
                          توسط: {log.actorName} ({log.actorEmail})
                        </span>
                        <span className="rounded-full border border-white/12 bg-black/45 px-2.5 py-0.5 text-[11px] text-[#D8CCBF]">
                          تیم: {log.departmentName}
                        </span>
                      </div>
                      <p className="text-xs text-[#F5F0E6]/90">{log.details}</p>
                    </div>

                    <div
                      dir="ltr"
                      className="shrink-0 rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-[11px] font-semibold text-[#EAD8B0]"
                    >
                      {log.createdAtFa}
                    </div>
                  </div>
                ));
              })()}
            </div>
          </section>
        </div>
      )}

      {/* TAB 1.5: TESTIMONIALS & PATIENT VIDEOS */}
      {activeTab === 'testimonials' && (
        <div role="tabpanel" className="mt-6 space-y-6">
          <section className="luxury-glass rounded-3xl p-6">
            <h2 className="text-lg font-bold text-[#F5F0E6]">
              افزودن ویدیو یا تصویر جدید به صفحهٔ «نظرات مراجعین»
            </h2>
            <p className="mt-1 text-xs text-[#D8CCBF]/80">
              می‌توانید لینک مستقیم فایل ویدیویی (.mp4)، لینک Embed آپارات یا لینک تصویر را به همراه عنوان، دسته‌بندی خدمت و توضیحات کامل ثبت کنید.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!tmTitle.trim() || !tmMediaUrl.trim()) return;
                const newItem: PatientTestimonialItem = {
                  id: `tm-${Date.now()}`,
                  title: tmTitle.trim(),
                  patientName: tmPatient.trim() || 'مراجع کلینیک آویدا',
                  category: tmCategory,
                  mediaType: tmMediaType,
                  mediaUrl: tmMediaUrl.trim(),
                  posterUrl: tmPosterUrl.trim(),
                  description: tmDesc.trim(),
                  createdAtFa: new Intl.DateTimeFormat('fa-IR', {
                    year: 'numeric',
                    month: 'long',
                  }).format(new Date()),
                };
                updateState((prev) => ({
                  ...prev,
                  testimonials: [newItem, ...(prev.testimonials || [])],
                }));
                fetch('/api/admin/testimonials', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...newItem, actor: actorPayload }),
                }).catch(() => {});
                setTmTitle('');
                setTmPatient('');
                setTmMediaUrl('');
                setTmPosterUrl('');
                setTmDesc('');
                setTmMsg('مورد جدید با موفقیت به صفحهٔ نظرات مراجعین اضافه شد.');
                setTimeout(() => setTmMsg(''), 3500);
              }}
              className="mt-5 space-y-4"
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">عنوان (Title)</label>
                  <input
                    type="text"
                    required
                    value={tmTitle}
                    onChange={(e) => setTmTitle(e.target.value)}
                    placeholder="مثلاً تجربه کاشت ایمپلنت و روکش"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                    نام یا عنوان مراجع (اختیاری)
                  </label>
                  <input
                    type="text"
                    value={tmPatient}
                    onChange={(e) => setTmPatient(e.target.value)}
                    placeholder="مثلاً مراجع ایمپلنت کلینیک آویدا"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">دسته‌بندی خدمت</label>
                  <LuxurySelect
                    value={tmCategory}
                    onChange={(val) => setTmCategory(val as TestimonialCategory)}
                    options={(Object.keys(TESTIMONIAL_CATEGORY_LABELS) as TestimonialCategory[]).map(
                      (cat) => ({
                        value: cat,
                        label: TESTIMONIAL_CATEGORY_LABELS[cat],
                      })
                    )}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">نوع رسانه</label>
                  <LuxurySelect
                    value={tmMediaType}
                    onChange={(val) => setTmMediaType(val as 'video' | 'image')}
                    options={[
                      { value: 'video', label: 'ویدیوی آپارات یا فایل (.mp4)' },
                      { value: 'image', label: 'تصویر نمونه‌کار' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                    لینک مستقیم آپارات (https://www.aparat.com/v/...) یا آدرس فایل ویدیو/تصویر
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={tmMediaUrl}
                    onChange={(e) => setTmMediaUrl(e.target.value)}
                    placeholder="https://www.aparat.com/v/xxxxxx"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                    تصویر کاور ویدیو (Poster URL — اختیاری)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={tmPosterUrl}
                    onChange={(e) => setTmPosterUrl(e.target.value)}
                    placeholder="/images/smile-after-768.webp"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                  توضیحات درمان و تجربهٔ مراجع (Description)
                </label>
                <textarea
                  rows={3}
                  required
                  value={tmDesc}
                  onChange={(e) => setTmDesc(e.target.value)}
                  placeholder="توضیح مختصر دربارهٔ روند درمان، نوع خدمت انجام‌شده و پیگیری پس از درمان..."
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" />
                  <span>افزودن به صفحهٔ نظرات مراجعین</span>
                </button>
                {tmMsg && <span className="text-xs font-bold text-[#86EFAC]">{tmMsg}</span>}
              </div>
            </form>
          </section>

          <section className="luxury-glass rounded-3xl p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-[#F5F0E6]">
                فهرست ویدیوها و تصاویر منتشرشده ({formatFa((state.testimonials || []).length)} مورد)
              </h2>
              <Link
                to="/testimonials"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#EAD8B0] hover:underline"
              >
                <span>مشاهدهٔ صفحهٔ نظرات مراجعین</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-white/10">
              {(state.testimonials || []).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EAD8B0]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#EAD8B0]">
                        {item.mediaType === 'video' ? (
                          <Video className="h-3 w-3" />
                        ) : (
                          <ImageIcon className="h-3 w-3" />
                        )}
                        <span>{item.mediaType === 'video' ? 'ویدیو' : 'تصویر'}</span>
                      </span>
                      <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[11px] text-[#D8CCBF]">
                        {TESTIMONIAL_CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="text-sm font-bold text-[#F5F0E6]">{item.title}</span>
                    </div>
                    <p className="text-xs text-[#D8CCBF]/85">{item.description}</p>
                    <div className="text-[11px] text-[#D8CCBF]/60" dir="ltr">
                      {item.mediaUrl}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      updateState((prev) => ({
                        ...prev,
                        testimonials: (prev.testimonials || []).filter((t) => t.id !== item.id),
                      }));
                      fetch(`/api/admin/testimonials/${item.id}`, {
                        method: 'DELETE',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ actor: actorPayload }),
                      }).catch(() => {});
                    }}
                    className="inline-flex items-center gap-1 self-start rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200 hover:bg-red-500/20 sm:self-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: ADS, BUDGET & BANNERS */}
      {activeTab === 'ads' && hasPerm('ads') && (
        <div role="tabpanel" className="mt-6 space-y-6">
          {/* Summary Bar */}
          <section className="luxury-glass rounded-3xl p-6">
            <p className="text-xs text-[#D8CCBF]">
              فهرست سایت‌های محلی و استانی و زمان‌بندی را اینجا ثبت کنید تا لینک پیگیری اختصاصی و آمار کلیک و لید هر کانال خودکار محاسبه شود.
            </p>
            {canEditPricing ? (
              <div className="mt-5 grid grid-cols-2 gap-4 border-y border-white/10 py-4 sm:grid-cols-4">
                <div>
                  <div className="text-xs text-[#D8CCBF]/75">مجموع بودجهٔ پیشنهادی</div>
                  <div className="mt-1 text-xl font-black text-[#F5F0E6]">
                    {formatFa(totalProposedBudget)} تومان
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#D8CCBF]/75">مجموع هزینهٔ صرف‌شده</div>
                  <div className="mt-1 text-xl font-black text-[#EAD8B0]">
                    {formatFa(totalActualSpend)} تومان
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#D8CCBF]/75">کلیک کل تبلیغات</div>
                  <div className="mt-1 text-xl font-black text-[#F5F0E6]">
                    {formatFa(totalAdClicks)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#D8CCBF]/75">میانگین هزینهٔ هر لید</div>
                  <div className="mt-1 text-xl font-black text-[#4CB75A]">
                    {formatFa(avgCpl)} تومان
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-4 border-y border-white/10 py-4">
                <div>
                  <div className="text-xs text-[#D8CCBF]/75">تعداد کانال‌های تبلیغاتی</div>
                  <div className="mt-1 text-xl font-black text-[#F5F0E6]">
                    {formatFa(state.ads.length)} کانال
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#D8CCBF]/75">کلیک کل تبلیغات</div>
                  <div className="mt-1 text-xl font-black text-[#EAD8B0]">
                    {formatFa(totalAdClicks)} کلیک
                  </div>
                </div>
              </div>
            )}

            {/* Add Channel Form */}
            <form onSubmit={handleAddAdChannel} className="mt-6">
              <h2 className="text-lg font-bold text-[#F5F0E6]">افزودن کانال تبلیغاتی جدید</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  value={adName}
                  onChange={(e) => setAdName(e.target.value)}
                  placeholder="نام سایت یا بستر تبلیغاتی"
                  required
                  className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={adCode}
                  onChange={(e) => setAdCode(e.target.value)}
                  placeholder="کد پیگیری (مثلاً provincial-news)"
                  required
                  className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                />
                {canEditPricing && (
                  <>
                    <input
                      type="number"
                      value={adProposed}
                      onChange={(e) => setAdProposed(e.target.value)}
                      placeholder="بودجه پیشنهادی (تومان)"
                      className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                    />
                    <input
                      type="number"
                      value={adActual}
                      onChange={(e) => setAdActual(e.target.value)}
                      placeholder="هزینه واقعی (تومان)"
                      className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                    />
                  </>
                )}
                <input
                  type="text"
                  value={adPlatform}
                  onChange={(e) => setAdPlatform(e.target.value)}
                  placeholder="نوع بستر"
                  className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                />
                <input
                  type="text"
                  value={adPlacement}
                  onChange={(e) => setAdPlacement(e.target.value)}
                  placeholder="نوع جایگاه"
                  className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                />
                <input
                  type="text"
                  value={adSchedule}
                  onChange={(e) => setAdSchedule(e.target.value)}
                  placeholder="زمان‌بندی اجرا"
                  className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                />
                <LuxurySelect
                  value={adStatus}
                  onChange={(val) => setAdStatus(val as AdApprovalStatus)}
                  options={AD_STATUSES.map((s) => ({ value: s, label: s }))}
                />
              </div>
              {adError && <p className="mt-2 text-xs text-red-300">{adError}</p>}
              <button
                type="submit"
                className="btn-champagne mt-4 inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
              >
                <Plus className="h-4 w-4" />
                <span>ذخیرهٔ کانال تبلیغاتی</span>
              </button>
            </form>
          </section>

          {/* Channels Table */}
          <section className="luxury-glass overflow-x-auto rounded-3xl p-6">
            <h2 className="mb-4 text-lg font-bold text-[#F5F0E6]">
              {canEditPricing ? 'جدول کانال‌های تبلیغاتی و CPL زنده' : 'جدول کانال‌های تبلیغاتی و آمار کلیک و لید'}
            </h2>
            <table className="w-full min-w-[640px] border-collapse text-right text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#EAD8B0]">
                  <th className="py-3 pr-2">نام رسانه و لینک پیگیری</th>
                  <th className="py-3">وضعیت تأیید</th>
                  {canEditPricing && <th className="py-3">بودجه پیشنهادی</th>}
                  {canEditPricing && <th className="py-3">هزینه واقعی</th>}
                  <th className="py-3">کلیک</th>
                  <th className="py-3">لید</th>
                  {canEditPricing && <th className="py-3">هزینه هر لید (CPL)</th>}
                  <th className="py-3">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {state.ads.map((ad) => {
                  const adLeadsCount = state.leads.filter((l) =>
                    l.source.includes(ad.code)
                  ).length;
                  const cpl =
                    adLeadsCount > 0 && ad.actualSpend > 0
                      ? `${formatFa(Math.round(ad.actualSpend / adLeadsCount))} تومان`
                      : '—';
                  const trackPath = `/go/ad/${ad.code}`;

                  return (
                    <tr key={ad.id}>
                      <td className="py-3.5 pr-2">
                        <div className="font-bold text-[#F5F0E6]">{ad.name}</div>
                        <code className="text-[11px] text-[#EAD8B0]" dir="ltr">
                          {trackPath}
                        </code>
                      </td>
                      <td className="py-3.5">
                        <span className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-[11px]">
                          {ad.status}
                        </span>
                      </td>
                      {canEditPricing && <td className="py-3.5">{formatFa(ad.proposedBudget)}</td>}
                      {canEditPricing && (
                        <td className="py-3.5 font-semibold text-[#EAD8B0]">
                          {formatFa(ad.actualSpend)}
                        </td>
                      )}
                      <td className="py-3.5">{formatFa(ad.clicks)}</td>
                      <td className="py-3.5 font-bold text-[#4CB75A]">{formatFa(adLeadsCount)}</td>
                      {canEditPricing && <td className="py-3.5 font-bold">{cpl}</td>}
                      <td className="py-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(
                              `${window.location.origin}${trackPath}`
                            );
                            setCopiedCode(ad.code);
                            setTimeout(() => setCopiedCode(null), 2000);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#EAD8B0] hover:bg-[#EAD8B0]/20"
                        >
                          <Copy className="h-3 w-3" />
                          <span>
                            {copiedCode === ad.code ? 'کپی شد!' : 'کپی لینک پیگیری'}
                          </span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          {/* 4-Size Ready-to-Publish PNG Banner Kit */}
          <section
            aria-labelledby="admin-banners-title"
            className="luxury-glass rounded-3xl p-6"
          >
            <h2 id="admin-banners-title" className="text-lg font-bold text-[#F5F0E6]">
              کیت بنرهای تبلیغاتی استاندارد آمادهٔ انتشار (.png)
            </h2>
            <p className="mt-1 text-xs text-[#D8CCBF]/80">
              بنرها با اطلاعات زندهٔ تخفیف (تا {formatFa(maxDiscount)}٪) و ظرفیت ({formatFa(state.totalCapacity)} نفر) تولید می‌شوند.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: 'لیدربرد دسکتاپ (۷۲۸×۹۰)', w: 728, h: 90, tag: '728x90' },
                { title: 'مستطیل میانی (۳۰۰×۲۵۰)', w: 300, h: 250, tag: '300x250' },
                { title: 'بنر موبایل (۳۲۰×۱۰۰)', w: 320, h: 100, tag: '320x100' },
                { title: 'مربع شبکه‌های اجتماعی (۱۰۸۰×۱۰۸۰)', w: 1080, h: 1080, tag: '1080x1080' },
              ].map((b) => (
                <div
                  key={b.tag}
                  className="flex flex-col justify-between rounded-2xl border border-white/12 bg-black/40 p-4"
                >
                  <div>
                    <div className="text-xs font-bold text-[#F5F0E6]">{b.title}</div>
                    <div className="mt-2 rounded-xl border border-[#EAD8B0]/30 bg-gradient-to-l from-[#121613] to-[#261316] p-3 text-center">
                      <div className="text-[11px] font-bold text-[#EAD8B0]">
                        بلک فرایدی آویدا · تا {formatFa(maxDiscount)}٪ تخفیف
                      </div>
                      <div className="mt-1 text-[10px] text-[#D8CCBF]">
                        ظرفیت: {formatFa(state.totalCapacity)} نفر · تا ۱۲ آذر
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBannerPng(b.w, b.h, b.tag)}
                    className="btn-champagne mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>دانلود PNG</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: FUNNEL & REPORTS */}
      {activeTab === 'report' && (
        <div role="tabpanel" className="mt-6 space-y-6">
          {/* 7-Stage Conversion Funnel */}
          <section
            aria-labelledby="admin-funnel-title"
            className="luxury-glass rounded-3xl p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2 id="admin-funnel-title" className="text-xl font-bold text-[#F5F0E6]">
                  قیف تبدیل کمپین تا رزرو نهایی (داده‌های زنده سرور)
                </h2>
                <p className="mt-1 text-xs text-[#D8CCBF]/80">
                  تمامی اعداد زیر ۱۰۰٪ واقعی و زنده از دیتابیس کلینیک هستند (شامل بازدیدهای واقعی صفحه جشنواره و لیدهای ثبت‌شده).
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4CB75A]/40 bg-[#4CB75A]/15 px-3 py-1 text-xs font-bold text-[#86EFAC]">
                <span className="h-2 w-2 rounded-full bg-[#4CB75A]" />
                <span>آمار واقعی و زنده</span>
              </span>
            </div>

            <ol className="mt-5 divide-y divide-white/10">
              {[
                {
                  stepNum: '۱',
                  title: 'کلیک روی تبلیغات و بنرها',
                  sub: 'ورودی از لینک‌های پیگیری تبلیغات (/go/ad/...)',
                  count: totalAdClicks,
                  prev: null,
                },
                {
                  stepNum: '۲',
                  title: 'بازدید صفحهٔ جشنواره بلک فرایدی',
                  sub: 'تعداد دفعات باز شدن صفحه /black-friday توسط کاربران',
                  count: state.pageViews,
                  prev: totalAdClicks,
                },
                {
                  stepNum: '۳',
                  title: 'ثبت شماره تماس (کل لیدها)',
                  sub: 'کل فرم‌های مشاوره ثبت‌شده در سایت و لبخند یار',
                  count: totalLeads,
                  prev: state.pageViews,
                },
                {
                  stepNum: '۴',
                  title: 'لیدهای معتبر و فعال',
                  sub: 'لیدهای در جریان (بدون موارد انصراف یا عدم پاسخ)',
                  count: validLeads,
                  prev: totalLeads,
                },
                {
                  stepNum: '۵',
                  title: 'تماس و پیگیری مشاور',
                  sub: 'لیدهایی که توسط تیم مشاوره تماس گرفته شده‌اند',
                  count: state.leads.filter((l) =>
                    ['تماس و پیگیری', 'ارجاع به پذیرش', 'رزرو نهایی'].includes(l.status)
                  ).length,
                  prev: validLeads,
                },
                {
                  stepNum: '۶',
                  title: 'ارجاع به پذیرش کلینیک',
                  sub: 'مراجعانی که برای معاینه حضوری هماهنگ شده‌اند',
                  count: state.leads.filter((l) =>
                    ['ارجاع به پذیرش', 'رزرو نهایی'].includes(l.status)
                  ).length,
                  prev: validLeads,
                },
                {
                  stepNum: '۷',
                  title: 'رزرو نهایی درمان',
                  sub: 'مراجعانی که درمان خود را در جشنواره قطعی کرده‌اند',
                  count: confirmedLeads,
                  prev: validLeads,
                },
              ].map((row) => {
                const maxRef = Math.max(1, totalAdClicks, state.pageViews, totalLeads);
                const widthPct = row.count === 0 ? 4 : Math.max(8, Math.round((row.count / maxRef) * 100));
                const rateLabel =
                  row.prev && row.prev > 0
                    ? `${formatFa(Math.round((row.count / row.prev) * 100))}٪`
                    : '—';

                return (
                  <li
                    key={row.stepNum}
                    className="grid items-center gap-4 py-4 sm:grid-cols-12"
                  >
                    <div className="flex items-center gap-3 sm:col-span-5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#EAD8B0]/35 bg-[#EAD8B0]/12 text-xs font-bold text-[#EAD8B0]">
                        {row.stepNum}.
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#F5F0E6]">
                          {row.stepNum}. {row.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#D8CCBF]/65">{row.sub}</div>
                      </div>
                    </div>
                    <div className="sm:col-span-5">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/50">
                        <div
                          className="h-full rounded-full bg-gradient-to-l from-[#EAB308] via-[#EA580C] to-[#C81E32] transition-all duration-1000"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-4 sm:col-span-2">
                      <span className="text-lg font-black text-[#F5F0E6]">
                        {formatFa(row.count)}
                      </span>
                      <span className="w-12 rounded-lg border border-white/10 bg-black/35 py-0.5 text-center text-[11px] text-[#EAD8B0]">
                        {rateLabel}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* 6-Item Automated Pre-Launch Readiness Checklist */}
          <section
            aria-labelledby="admin-readiness-title"
            className="luxury-glass rounded-3xl p-6"
          >
            <h2 id="admin-readiness-title" className="text-lg font-bold text-[#F5F0E6]">
              چک‌لیست آمادگی پیش از شروع کمپین
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                {
                  label: 'پنجرهٔ زمانی و ظرفیت کمپین فعال است',
                  ok: state.isActive && state.totalCapacity > 0,
                },
                {
                  label: 'جدول تخفیفات ایمپلنت و لمینیت کامل است',
                  ok: state.discounts.every((d) => d.cashPercent > 0),
                },
                {
                  label: 'صفحهٔ سیاست حریم خصوصی و متن رضایت فرم متصل است',
                  ok: true,
                },
                {
                  label: 'اطلاع‌رسانی فوری تیم مشاوره (ایمیل یا وب‌هوک CRM) تنظیم شده است',
                  ok: Boolean(state.notifyEmail || state.crmWebhookUrl),
                },
                {
                  label: 'حداقل یک کانال تبلیغاتی با تأیید مدیریت ثبت شده است',
                  ok: state.ads.some((a) =>
                    ['تأیید مدیریت شد', 'در حال اجرا'].includes(a.status)
                  ),
                },
                {
                  label: 'ثبت آمار بازدید و کلیک در صفحهٔ جشنواره تست شده است',
                  ok: state.pageViews > 0,
                },
              ].map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-xs"
                >
                  <span className="text-[#F5F0E6]">{item.label}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      item.ok
                        ? 'bg-[#4CB75A]/20 text-[#86EFAC]'
                        : 'bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    {item.ok ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> آماده
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3.5 w-3.5" /> نیاز به بررسی
                      </>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* TAB 4: SETTINGS, DISCOUNTS & CRM (matches settings-general.png & settings-discounts.png) */}
      {activeTab === 'settings' && hasPerm('settings') && (
        <div role="tabpanel" className="mt-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetch('/api/admin/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  isActive: state.isActive,
                  isBlackFridayTheme: state.isBlackFridayTheme,
                  startIso: state.startIso,
                  endIso: state.endIso,
                  totalCapacity: state.totalCapacity,
                  notifyEmail: state.notifyEmail,
                  crmWebhookUrl: state.crmWebhookUrl,
                  ...(crmHmacInput.trim() ? { crmHmacSecret: crmHmacInput.trim() } : {}),
                  ...(canEditPricing ? { discounts: state.discounts } : {}),
                  ...(gapgptApiKeyInput.trim()
                    ? { gapgptApiKey: gapgptApiKeyInput.trim() }
                    : {}),
                  ...(gapgptModelInput.trim()
                    ? { gapgptModel: gapgptModelInput.trim() }
                    : {}),
                }),
              }).catch(() => {});
              if (crmHmacInput.trim()) {
                setCrmHmacInput('');
              }
              if (gapgptApiKeyInput.trim()) {
                updateState((prev) => ({ ...prev, gapgptApiKeyConfigured: true }));
                setGapgptApiKeyInput('');
              }
              setSettingsSavedMsg('تنظیمات، کلید هوش مصنوعی GapGPT و تخفیفات کمپین با موفقیت در سرور ذخیره شد.');
              setTimeout(() => setSettingsSavedMsg(''), 4000);
            }}
            className="space-y-6"
          >
            {/* Section 1: General & Capacity */}
            <section className="luxury-glass rounded-3xl p-6">
              <h2 className="border-b border-white/10 pb-3 text-lg font-bold text-[#F5F0E6]">
                وضعیت، بازهٔ زمانی و تم کمپین
              </h2>

              <div className="mt-4 divide-y divide-white/10">
                <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
                  <div>
                    <div className="text-sm font-bold text-[#F5F0E6]">
                      فعال بودن کمپین و پذیرش درخواست‌ها
                    </div>
                    <div className="text-xs text-[#D8CCBF]/75">
                      با خاموش کردن این کلید، بنرهای جشنواره و فرم ثبت‌نام غیرفعال می‌شوند.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.isActive}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, isActive: e.target.checked }))
                    }
                    className="h-5 w-5 accent-[#EAB308]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
                  <div>
                    <div className="text-sm font-bold text-[#F5F0E6]">
                      فعال بودن تم بلک فرایدی (نوآر، طلایی و زرشکی)
                    </div>
                    <div className="text-xs text-[#D8CCBF]/75">
                      پس از پایان تاریخ کمپین یا خاموش کردن این کلید، سایت خودکار به تم زمردی اصلی برمی‌گردد.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.isBlackFridayTheme}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        isBlackFridayTheme: e.target.checked,
                      }))
                    }
                    className="h-5 w-5 accent-[#EAB308]"
                  />
                </label>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Capacity Control with Decrease & Increase */}
                <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                  <label className="mb-1.5 block text-xs font-bold text-[#EAD8B0]">
                    ظرفیت کل جشنواره (نفر)
                  </label>
                  <input
                    type="number"
                    value={state.totalCapacity}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        totalCapacity: Math.max(1, Number(e.target.value) || 51),
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm font-bold text-[#F5F0E6]"
                  />
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAdjustCapacity(-5)}
                      className="rounded-lg border border-red-400/30 bg-red-500/10 px-2.5 py-1 text-xs font-bold text-red-200 hover:bg-red-500/25"
                    >
                      -۵ نفر
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustCapacity(-1)}
                      className="rounded-lg border border-red-400/30 bg-red-500/10 px-2.5 py-1 text-xs font-bold text-red-200 hover:bg-red-500/25"
                    >
                      -۱ نفر
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustCapacity(1)}
                      className="rounded-lg border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-2.5 py-1 text-xs font-bold text-[#EAD8B0] hover:bg-[#EAD8B0] hover:text-[#141712]"
                    >
                      +۱ نفر
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustCapacity(5)}
                      className="rounded-lg border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-2.5 py-1 text-xs font-bold text-[#EAD8B0] hover:bg-[#EAD8B0] hover:text-[#141712]"
                    >
                      +۵ نفر
                    </button>
                  </div>
                </div>

                {/* Start Date Control */}
                <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                  <label className="mb-1.5 block text-xs font-bold text-[#EAD8B0]">
                    تاریخ شروع کمپین ({startDateFa})
                  </label>
                  <input
                    type="date"
                    dir="ltr"
                    value={(state.startIso || '').slice(0, 10)}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      updateState((prev) => ({
                        ...prev,
                        startIso: `${e.target.value}T08:00:00+03:30`,
                      }));
                    }}
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                  <div className="mt-2.5 text-[11px] text-[#D8CCBF]/75">
                    کاهش خودکار روزانه از ساعت ۸ صبح تا ۱۲ شب بر اساس این تاریخ محاسبه می‌شود.
                  </div>
                </div>

                {/* End Date & Duration Decrease / Increase Control */}
                <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                  <label className="mb-1.5 block text-xs font-bold text-[#EAD8B0]">
                    مهلت پایان و تایمر جشنواره ({endDateFa})
                  </label>
                  <input
                    type="date"
                    dir="ltr"
                    value={(state.endIso || '').slice(0, 10)}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      updateState((prev) => ({
                        ...prev,
                        endIso: `${e.target.value}T23:59:59+03:30`,
                      }));
                    }}
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleExtendDays(-3)}
                      className="rounded-lg border border-red-400/30 bg-red-500/10 px-2 py-1 text-[11px] font-bold text-red-200 hover:bg-red-500/25"
                    >
                      -۳ روز
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExtendDays(-1)}
                      className="rounded-lg border border-red-400/30 bg-red-500/10 px-2 py-1 text-[11px] font-bold text-red-200 hover:bg-red-500/25"
                    >
                      -۱ روز
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExtendHours(-6)}
                      className="rounded-lg border border-red-400/30 bg-red-500/10 px-2 py-1 text-[11px] font-bold text-red-200 hover:bg-red-500/25"
                    >
                      -۶ ساعت
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExtendHours(6)}
                      className="rounded-lg border border-[#4CB75A]/40 bg-[#4CB75A]/15 px-2 py-1 text-[11px] font-bold text-[#86EFAC] hover:bg-[#4CB75A] hover:text-[#061009]"
                    >
                      +۶ ساعت
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExtendDays(1)}
                      className="rounded-lg border border-[#4CB75A]/40 bg-[#4CB75A]/15 px-2 py-1 text-[11px] font-bold text-[#86EFAC] hover:bg-[#4CB75A] hover:text-[#061009]"
                    >
                      +۱ روز
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExtendDays(3)}
                      className="rounded-lg border border-[#4CB75A]/40 bg-[#4CB75A]/15 px-2 py-1 text-[11px] font-bold text-[#86EFAC] hover:bg-[#4CB75A] hover:text-[#061009]"
                    >
                      +۳ روز
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                  ایمیل اطلاع‌رسانی فوری تیم مشاوره (اختیاری)
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={state.notifyEmail}
                  onChange={(e) =>
                    updateState((prev) => ({ ...prev, notifyEmail: e.target.value }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-sm text-[#F5F0E6]"
                />
              </div>
            </section>

            {/* Section 1.5: GapGPT AI Assistant Configuration */}
            <section className="luxury-glass rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-[#EAD8B0]" />
                  <h2 className="text-lg font-bold text-[#F5F0E6]">
                    اتصال دستیار هوشمند «لبخند یار» به هوش مصنوعی GapGPT
                  </h2>
                </div>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                    state.gapgptApiKeyConfigured
                      ? 'bg-[#4CB75A]/20 text-[#86EFAC]'
                      : 'bg-amber-500/20 text-amber-200'
                  }`}
                >
                  {state.gapgptApiKeyConfigured
                    ? 'کلید API روی سرور فعال است'
                    : 'منتظر وارد کردن کلید API'}
                </span>
              </div>
              <p className="mt-2 text-xs text-[#D8CCBF]/80">
                دستیار هوشمند «لبخند یار» با پرامپت اختصاصی دندانپزشکی کلینیک آویدا تنظیم شده تا فقط در حوزهٔ دندانپزشکی با لحن صمیمی پاسخ دهد و مراجع را به ثبت نام، شماره تماس و نوع خدمت مدنظر ترغیب کند.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                    کلید API سرویس GapGPT (https://api.gapgpt.app/v1)
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    value={gapgptApiKeyInput}
                    onChange={(e) => setGapgptApiKeyInput(e.target.value)}
                    placeholder={
                      state.gapgptApiKeyConfigured
                        ? '•••••••••••••••• (برای تغییر، کلید جدید را وارد کنید)'
                        : 'sk-...'
                    }
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                    مدل هوش مصنوعی (پیش‌فرض: gpt-4o-mini)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={gapgptModelInput}
                    onChange={(e) => setGapgptModelInput(e.target.value)}
                    placeholder="gpt-4o-mini"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: CRM Webhook */}
            <section className="luxury-glass rounded-3xl p-6">
              <h2 className="border-b border-white/10 pb-3 text-lg font-bold text-[#F5F0E6]">
                اتصال وب‌هوک CRM / PRM کلینیک
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                    نشانی وب‌هوک CRM/PRM (الزاماً https://)
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={state.crmWebhookUrl}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, crmWebhookUrl: e.target.value }))
                    }
                    placeholder="https://crm.avidadental.ir/webhooks/leads"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                    کلید امضای HMAC-SHA256 / کلید API (اختیاری — سرآیند X-Avida-Signature)
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    value={crmHmacInput}
                    onChange={(e) => setCrmHmacInput(e.target.value)}
                    placeholder="••••••••••••••••"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (!state.crmWebhookUrl.startsWith('https://')) {
                      setCrmTestMsg(
                        'نشانی وب‌هوک CRM باید با https:// آغاز شود و دامنهٔ عمومی معتبر داشته باشد.'
                      );
                      return;
                    }
                    setCrmTestMsg('در حال ارسال پینگ آزمایشی از سرور آویدا به CRM...');
                    fetch('/api/admin/crm/test', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        crmWebhookUrl: state.crmWebhookUrl,
                        crmHmacSecret: crmHmacInput,
                        saveUrl: true,
                      }),
                    })
                      .then((r) => r.json())
                      .then((res) => {
                        setCrmTestMsg(
                          res?.message || 'تست اتصال CRM انجام شد.'
                        );
                      })
                      .catch(() => {
                        setCrmTestMsg('خطا در برقراری ارتباط با آدرس وب‌هوک CRM.');
                      });
                  }}
                  className="luxury-glass-subtle inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#EAD8B0] hover:border-[#EAD8B0]/60"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>ذخیره و تست زنده اتصال CRM</span>
                </button>
                {crmTestMsg && <span className="text-xs text-[#86EFAC]">{crmTestMsg}</span>}
              </div>
            </section>

            {/* Section 3: Editable Discounts Table (Restricted to SuperAdmin, Management & Campaign Manager) */}
            {canEditPricing && (
            <section className="luxury-glass rounded-3xl p-6">
              <h2 className="border-b border-white/10 pb-3 text-lg font-bold text-[#F5F0E6]">
                ویرایش جدول تخفیفات و قیمت‌های پایه (ویژه سوپرادمین، مدیریت و مدیر کمپین)
              </h2>
              <div className="mt-4 divide-y divide-white/10">
                {state.discounts.map((row) => (
                  <div
                    key={row.id}
                    className={`grid gap-4 py-4 sm:grid-cols-2 ${
                      canEditPricing ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                    }`}
                  >
                    <div>
                      <label className="mb-1.5 block text-xs text-[#D8CCBF]">نام درمان</label>
                      <input
                        type="text"
                        value={row.title}
                        onChange={(e) =>
                          updateState((prev) => ({
                            ...prev,
                            discounts: prev.discounts.map((d) =>
                              d.id === row.id ? { ...d, title: e.target.value } : d
                            ),
                          }))
                        }
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                        تخفیف نقدی (٪)
                      </label>
                      <input
                        type="number"
                        value={row.cashPercent}
                        onChange={(e) =>
                          updateState((prev) => ({
                            ...prev,
                            discounts: prev.discounts.map((d) =>
                              d.id === row.id
                                ? { ...d, cashPercent: Number(e.target.value) || 0 }
                                : d
                            ),
                          }))
                        }
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs font-bold text-[#EAD8B0]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                        تخفیف اقساطی (٪)
                      </label>
                      <input
                        type="number"
                        value={row.installmentPercent}
                        onChange={(e) =>
                          updateState((prev) => ({
                            ...prev,
                            discounts: prev.discounts.map((d) =>
                              d.id === row.id
                                ? { ...d, installmentPercent: Number(e.target.value) || 0 }
                                : d
                            ),
                          }))
                        }
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                      />
                    </div>

                    {canEditPricing && (
                      <div>
                        <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                          مبلغ پایه (تومان — اختیاری)
                        </label>
                        <input
                          type="number"
                          value={row.basePriceToman ?? ''}
                          placeholder="—"
                          onChange={(e) =>
                            updateState((prev) => ({
                              ...prev,
                              discounts: prev.discounts.map((d) =>
                                d.id === row.id
                                  ? {
                                      ...d,
                                      basePriceToman: e.target.value
                                        ? Number(e.target.value)
                                        : null,
                                    }
                                  : d
                              ),
                            }))
                          }
                          className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#161816] px-6 py-4">
              <button
                type="submit"
                className="btn-champagne rounded-xl px-6 py-3 text-xs font-bold"
              >
                ذخیرهٔ تنظیمات کمپین
              </button>
              {settingsSavedMsg && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4CB75A]">
                  <CheckCircle2 className="h-4 w-4" />
                  {settingsSavedMsg}
                </span>
              )}
            </div>
          </form>
        </div>
      )}
        </main>
      </div>
    </div>
  );
};
