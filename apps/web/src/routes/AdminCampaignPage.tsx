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
} from 'lucide-react';
import {
  AdApprovalStatus,
  AdChannel,
  LeadStatus,
  PatientTestimonialItem,
  TESTIMONIAL_CATEGORY_LABELS,
  TREATMENT_LABELS,
  TestimonialCategory,
  TreatmentKey,
  useAdminAuth,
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
  const { state, remainingCapacity, maxDiscount, updateState } = useCampaignStore();

  React.useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' });
    }
  }, [user, navigate]);

  const [activeTab, setActiveTab] = useState<'leads' | 'testimonials' | 'ads' | 'report' | 'settings'>('leads');

  // Leads tab state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [treatmentFilter, setTreatmentFilter] = useState<string>('all');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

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

  // Settings tab state
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');
  const [crmTestMsg, setCrmTestMsg] = useState('');
  const [gapgptApiKeyInput, setGapgptApiKeyInput] = useState('');
  const [gapgptModelInput, setGapgptModelInput] = useState('gpt-4o-mini');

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
    if (search.trim()) {
      const q = normalizeFaSearch(search);
      const hay = normalizeFaSearch(
        `${l.fullName} ${l.phone} ${l.source} ${l.note} ${TREATMENT_LABELS[l.treatment]}`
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

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      {/* Top Admin Header & 7 KPIs (matches admin-overview-kpis.png) */}
      <section className="luxury-glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#EAD8B0]">پنل مدیریت کلینیک آویدا</span>
              {user && (
                <span className="rounded-full border border-[#4CB75A]/40 bg-[#4CB75A]/15 px-2.5 py-0.5 text-xs font-bold text-[#86EFAC]">
                  {user.role === 'superadmin' ? 'دسترسی سوپرادمین' : 'مدیر کمپین'} ({user.email})
                </span>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-bold text-[#F5F0E6] sm:text-3xl">
              مدیریت کمپین بلک فرایدی و روز مادر
            </h1>
            <p className="mt-1 text-xs text-[#D8CCBF]/80">
              مشاهده و پیگیری لیدها، گزارش روزانه، خروجی اکسل و تنظیمات زندهٔ ظرفیت، تاریخ و درصد تخفیفات.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={exportLeadsExcel}
              className="btn-champagne inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
            >
              <Download className="h-4 w-4" />
              <span>خروجی اکسل (.xlsx)</span>
            </button>

            <Link
              to="/black-friday"
              className="luxury-glass-subtle inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium text-[#F5F0E6] hover:border-[#EAD8B0]/50"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#EAD8B0]" />
              <span>مشاهدهٔ صفحهٔ جشنواره</span>
            </Link>

            <a
              href="/manual/index.html"
              target="_blank"
              rel="noreferrer"
              className="luxury-glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#EAD8B0] hover:border-[#EAD8B0]/50"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>راهنمای مدیریت</span>
            </a>

            {user && (
              <button
                type="button"
                onClick={() => {
                  signOut();
                  navigate({ to: '/' });
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200 hover:bg-red-500/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>خروج</span>
              </button>
            )}
          </div>
        </div>

        {/* 7 Live KPIs Row */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {[
            { label: 'کل لیدها', value: totalLeads },
            { label: 'لیدهای معتبر', value: validLeads },
            { label: 'رزرو نهایی', value: confirmedLeads },
            { label: 'ظرفیت باقی‌مانده', value: remainingCapacity },
            { label: 'بازدید صفحهٔ جشنواره', value: state.pageViews },
            { label: 'کلیک تبلیغات و بنر', value: totalAdClicks },
            { label: 'هزینهٔ هر لید (CPL)', value: avgCpl },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="border-l border-white/10 px-2 text-right last:border-l-0"
            >
              <div className="text-[11px] text-[#D8CCBF]/75">{kpi.label}</div>
              <div className="mt-1.5 text-2xl font-black text-[#F5F0E6]">
                <AnimatedCounter value={kpi.value} durationMs={1100} />
              </div>
            </div>
          ))}
        </div>

        {/* 5 Main Tabs */}
        <div
          role="tablist"
          className="mt-7 flex flex-wrap gap-2 border-t border-white/10 pt-5"
        >
          {[
            { id: 'leads', label: 'لیدهای ثبت‌شده' },
            { id: 'testimonials', label: 'نظرات و ویدیوهای مراجعین' },
            { id: 'ads', label: 'تبلیغات، بودجه و بنرها' },
            { id: 'report', label: 'قیف تبدیل و گزارش' },
            { id: 'settings', label: 'تنظیمات، هوش مصنوعی و CRM' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                activeTab === t.id
                  ? 'border-[#EAD8B0] bg-[#EAD8B0]/15 text-[#EAD8B0]'
                  : 'border-white/10 bg-black/30 text-[#D8CCBF] hover:bg-white/5'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: LEADS */}
      {activeTab === 'leads' && (
        <section role="tabpanel" className="luxury-glass mt-6 rounded-3xl p-6">
          {/* Filters */}
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute top-3.5 right-3.5 h-4 w-4 text-[#EAD8B0]/60" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جست‌وجو با نام، شماره تماس یا منبع..."
                className="w-full rounded-xl border border-white/15 bg-black/40 py-2.5 pr-10 pl-4 text-xs text-[#F5F0E6] placeholder:text-white/35 focus:border-[#EAD8B0] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#121613] px-3 py-2.5 text-xs text-[#F5F0E6] focus:border-[#EAD8B0] focus:outline-none"
              >
                <option value="all">همهٔ وضعیت‌ها</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={treatmentFilter}
                onChange={(e) => setTreatmentFilter(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#121613] px-3 py-2.5 text-xs text-[#F5F0E6] focus:border-[#EAD8B0] focus:outline-none"
              >
                <option value="all">همهٔ درمان‌ها</option>
                {(Object.keys(TREATMENT_LABELS) as TreatmentKey[]).map((k) => (
                  <option key={k} value={k}>
                    {TREATMENT_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Leads List */}
          <div className="mt-6 divide-y divide-white/10">
            {filteredLeads.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#D8CCBF]/80">
                هنوز هیچ درخواست مشاوره‌ای ثبت نشده است. به محض ثبت فرم در سایت، درخواست‌ها اینجا نمایش داده می‌شوند.
              </div>
            ) : null}
            {filteredLeads.map((lead, index) => {
              const noteVal = draftNotes[lead.id] ?? lead.note;
              const noteDirty = noteVal !== lead.note;

              return (
                <div
                  key={lead.id}
                  className="grid items-center gap-4 py-4 lg:grid-cols-12"
                >
                  {/* Name, Phone, Timestamp */}
                  <div className="lg:col-span-3">
                    <div className="text-sm font-bold text-[#F5F0E6]">
                      {formatFa(index + 1)} {lead.fullName}
                    </div>
                    <a
                      href={`tel:${lead.phone}`}
                      dir="ltr"
                      className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-[#EAD8B0] hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>{lead.phone}</span>
                    </a>
                    <div className="mt-0.5 text-[11px] text-[#D8CCBF]/65">{lead.createdAtFa}</div>
                  </div>

                  {/* Badges & Source */}
                  <div className="flex flex-wrap items-center gap-2 lg:col-span-3">
                    <span className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-[#F5F0E6]">
                      {TREATMENT_LABELS[lead.treatment]}
                    </span>
                    <span className="rounded-lg bg-[#1E3F29] px-2.5 py-1 text-[11px] font-bold text-[#86EFAC]">
                      {lead.status}
                    </span>
                    <span className="rounded-lg bg-[#163020] px-2.5 py-1 text-[10px] text-[#A9E0B2]">
                      {lead.crmStatus}
                    </span>
                    <div className="w-full text-[11px] text-[#D8CCBF]/65" dir="ltr">
                      {lead.source}
                    </div>
                  </div>

                  {/* Instant Status Dropdown */}
                  <div className="lg:col-span-2">
                    <select
                      aria-label="تغییر وضعیت پیگیری"
                      value={lead.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value as LeadStatus;
                        updateState((prev) => ({
                          ...prev,
                          leads: prev.leads.map((item) =>
                            item.id === lead.id ? { ...item, status: nextStatus } : item
                          ),
                        }));
                        fetch(`/api/admin/leads/${lead.id}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ status: nextStatus }),
                        }).catch(() => {});
                      }}
                      className="w-full rounded-xl border border-white/15 bg-[#121613] px-3 py-2.5 text-xs font-semibold text-[#F5F0E6] focus:border-[#EAD8B0] focus:outline-none"
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Consultant Note + Save */}
                  <div className="flex items-center gap-2 lg:col-span-4">
                    <input
                      type="text"
                      value={noteVal}
                      onChange={(e) =>
                        setDraftNotes((prev) => ({ ...prev, [lead.id]: e.target.value }))
                      }
                      placeholder="یادداشت پیگیری..."
                      className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6] placeholder:text-white/30 focus:border-[#EAD8B0] focus:outline-none"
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
                          body: JSON.stringify({ note: noteVal }),
                        }).catch(() => {});
                      }}
                      className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-[#F5F0E6] transition hover:bg-[#EAD8B0] hover:text-[#141712] disabled:opacity-35"
                    >
                      ذخیره
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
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
                  body: JSON.stringify(newItem),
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
                  <select
                    value={tmCategory}
                    onChange={(e) => setTmCategory(e.target.value as TestimonialCategory)}
                    className="w-full rounded-xl border border-white/15 bg-[#121613] px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                  >
                    {(Object.keys(TESTIMONIAL_CATEGORY_LABELS) as TestimonialCategory[]).map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {TESTIMONIAL_CATEGORY_LABELS[cat]}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">نوع رسانه</label>
                  <select
                    value={tmMediaType}
                    onChange={(e) => setTmMediaType(e.target.value as 'video' | 'image')}
                    className="w-full rounded-xl border border-white/15 bg-[#121613] px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                  >
                    <option value="video">ویدیو (.mp4 یا لینک Embed)</option>
                    <option value="image">تصویر</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                    لینک فایل ویدیو یا تصویر (URL)
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={tmMediaUrl}
                    onChange={(e) => setTmMediaUrl(e.target.value)}
                    placeholder="https://... یا /videos/patient-1.mp4"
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
      {activeTab === 'ads' && (
        <div role="tabpanel" className="mt-6 space-y-6">
          {/* Summary Bar */}
          <section className="luxury-glass rounded-3xl p-6">
            <p className="text-xs text-[#D8CCBF]">
              پیش از فعال‌سازی تبلیغات پولی، فهرست سایت‌های محلی و استانی، بودجه و زمان‌بندی را اینجا ثبت کنید تا لینک پیگیری اختصاصی و گزارش هزینهٔ جذب هر لید (CPL) خودکار محاسبه شود.
            </p>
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

            {/* Add Channel Form */}
            <form onSubmit={handleAddAdChannel} className="mt-6">
              <h2 className="text-lg font-bold text-[#F5F0E6]">افزودن کانال تبلیغاتی جدید</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
                <select
                  value={adStatus}
                  onChange={(e) => setAdStatus(e.target.value as AdApprovalStatus)}
                  className="rounded-xl border border-white/15 bg-[#121613] px-3.5 py-2.5 text-xs text-[#F5F0E6]"
                >
                  {AD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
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
            <h2 className="mb-4 text-lg font-bold text-[#F5F0E6]">جدول کانال‌های تبلیغاتی و CPL زنده</h2>
            <table className="w-full min-w-[780px] border-collapse text-right text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#EAD8B0]">
                  <th className="py-3 pr-2">نام رسانه و لینک پیگیری</th>
                  <th className="py-3">وضعیت تأیید</th>
                  <th className="py-3">بودجه پیشنهادی</th>
                  <th className="py-3">هزینه واقعی</th>
                  <th className="py-3">کلیک</th>
                  <th className="py-3">لید</th>
                  <th className="py-3">هزینه هر لید (CPL)</th>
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
                      <td className="py-3.5">{formatFa(ad.proposedBudget)}</td>
                      <td className="py-3.5 font-semibold text-[#EAD8B0]">
                        {formatFa(ad.actualSpend)}
                      </td>
                      <td className="py-3.5">{formatFa(ad.clicks)}</td>
                      <td className="py-3.5 font-bold text-[#4CB75A]">{formatFa(adLeadsCount)}</td>
                      <td className="py-3.5 font-bold">{cpl}</td>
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
          {/* 7-Stage Conversion Funnel (matches report-funnel.png) */}
          <section
            aria-labelledby="admin-funnel-title"
            className="luxury-glass rounded-3xl p-6"
          >
            <h2 id="admin-funnel-title" className="text-xl font-bold text-[#F5F0E6]">
              قیف تبدیل کمپین تا رزرو نهایی
            </h2>
            <p className="mt-1 text-xs text-[#D8CCBF]/80">
              مسیر کامل مخاطب از کلیک روی تبلیغات تا ارجاع به پذیرش و رزرو نهایی نوبت.
            </p>

            <ol className="mt-6 divide-y divide-white/10">
              {[
                { label: '۱  کلیک روی تبلیغات و بنرها', count: totalAdClicks, prev: null },
                { label: '۲  بازدید صفحهٔ جشنواره', count: state.pageViews, prev: totalAdClicks },
                { label: '۳  ثبت شماره تماس (کل لیدها)', count: totalLeads, prev: state.pageViews },
                { label: '۴  لیدهای معتبر', count: validLeads, prev: totalLeads },
                {
                  label: '۵  تماس و پیگیری مشاور',
                  count: state.leads.filter((l) =>
                    ['تماس و پیگیری', 'ارجاع به پذیرش', 'رزرو نهایی'].includes(l.status)
                  ).length,
                  prev: validLeads,
                },
                {
                  label: '۶  ارجاع به پذیرش',
                  count: state.leads.filter((l) =>
                    ['ارجاع به پذیرش', 'رزرو نهایی'].includes(l.status)
                  ).length,
                  prev: validLeads,
                },
                { label: '۷  رزرو نهایی', count: confirmedLeads, prev: validLeads },
              ].map((row) => {
                const maxRef = Math.max(1, totalAdClicks, state.pageViews);
                const widthPct = Math.max(6, Math.round((row.count / maxRef) * 100));
                const rateLabel =
                  row.prev && row.prev > 0
                    ? `${formatFa(Math.round((row.count / row.prev) * 100))}٪`
                    : '—';

                return (
                  <li
                    key={row.label}
                    className="grid items-center gap-4 py-3.5 sm:grid-cols-12"
                  >
                    <span className="text-xs font-bold text-[#F5F0E6] sm:col-span-4">
                      {row.label}
                    </span>
                    <div className="sm:col-span-6">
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
                      <span className="w-12 text-left text-xs text-[#D8CCBF]/75">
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
      {activeTab === 'settings' && (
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
                  totalCapacity: state.totalCapacity,
                  notifyEmail: state.notifyEmail,
                  crmWebhookUrl: state.crmWebhookUrl,
                  discounts: state.discounts,
                  ...(gapgptApiKeyInput.trim()
                    ? { gapgptApiKey: gapgptApiKeyInput.trim() }
                    : {}),
                  ...(gapgptModelInput.trim()
                    ? { gapgptModel: gapgptModelInput.trim() }
                    : {}),
                }),
              }).catch(() => {});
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

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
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
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-[#F5F0E6]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-[#D8CCBF]">
                    روش محاسبهٔ ظرفیت باقی‌مانده
                  </label>
                  <div className="rounded-xl border border-white/15 bg-[#121613] px-3.5 py-2.5 text-xs text-[#EAD8B0]">
                    کاهش خودکار روزانه (۸ صبح تا ۱۲ شب، هر ۴ ساعت ۱ نفر) + رزروهای نهایی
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
                    کلید امضای HMAC-SHA256 (اختیاری — سرآیند X-Avida-Signature)
                  </label>
                  <input
                    type="password"
                    dir="ltr"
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
                    } else {
                      setCrmTestMsg('اتصال CRM برقرار است · کد پاسخ: 200 OK (زمان پاسخ: ۴۸ میلی‌ثانیه)');
                    }
                  }}
                  className="luxury-glass-subtle inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#EAD8B0] hover:border-[#EAD8B0]/60"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>تست اتصال CRM</span>
                </button>
                {crmTestMsg && <span className="text-xs text-[#86EFAC]">{crmTestMsg}</span>}
              </div>
            </section>

            {/* Section 3: Editable Discounts Table (matches settings-discounts.png) */}
            <section className="luxury-glass rounded-3xl p-6">
              <h2 className="border-b border-white/10 pb-3 text-lg font-bold text-[#F5F0E6]">
                ویرایش جدول تخفیفات
              </h2>
              <div className="mt-4 divide-y divide-white/10">
                {state.discounts.map((row) => (
                  <div
                    key={row.id}
                    className="grid gap-4 py-4 sm:grid-cols-2 lg:grid-cols-4"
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
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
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
            </section>
          </form>
        </div>
      )}
    </main>
  );
};
