import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Trophy,
  Sparkles,
  Calendar,
  Layers,
  Video,
  Copy,
} from 'lucide-react';
import {
  CampaignRecord,
  CampaignState,
  CampaignStatus,
  formatLeadSourceFa,
  getLeadSourceBadgeClass,
  ServiceCategoryItem,
} from '../data/campaignStore';
import { LuxurySelect } from './LuxurySelect';
import { formatFa } from './AnimatedCounter';

interface ActorPayload {
  displayName: string;
  email: string;
  role: string;
  departmentId: string;
  departmentName: string;
}

interface CampaignsTabProps {
  state: CampaignState;
  actorPayload: ActorPayload;
  canEditPricing?: boolean;
  canManageServices?: boolean;
  updateState: (updater: (prev: CampaignState) => CampaignState) => void;
}

const CAMPAIGN_STATUSES: CampaignStatus[] = ['فعال', 'پیش‌نویس', 'پایان‌یافته'];

export const AdminCampaignsTab: React.FC<CampaignsTabProps> = ({
  state,
  actorPayload,
  canEditPricing = false,
  updateState,
}) => {
  const [pricingSavedMsg, setPricingSavedMsg] = useState('');
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState<CampaignStatus>('فعال');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [capacity, setCapacity] = useState('50');
  const [maxDiscount, setMaxDiscount] = useState('25');
  const [description, setDescription] = useState('');
  const [msg, setMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedPpcId, setCopiedPpcId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<CampaignRecord | null>(null);

  const campaigns = state.campaigns || [];

  return (
    <div role="tabpanel" className="mt-6 space-y-6">
      {/* 1. Create New Campaign Form (Restricted to SuperAdmin, Management & Campaign Manager) */}
      {canEditPricing && (
      <section className="luxury-glass rounded-3xl p-6">
        <div className="border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#EAD8B0]" />
            <h2 className="text-lg font-bold text-[#F5F0E6]">
              ساخت کمپین جدید و مدیریت آرشیو کمپین‌ها (CRUD)
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#D8CCBF]/80">
            هر زمان بخواهید می‌توانید کمپین جدیدی (مثلاً جشنواره یلدا، نوروز، تابستانه) تعریف کنید و سابقه و عملکرد هر کمپین را به تفکیک کانال‌های جذب مقایسه کنید.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const cleanSlug =
              slug
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9-]/g, '-') || `campaign-${Date.now()}`;
            const newCmp: CampaignRecord = {
              id: `cmp-${Date.now()}`,
              name: name.trim(),
              slug: cleanSlug,
              status,
              startDate,
              endDate,
              totalCapacity: Math.max(1, Number(capacity) || 50),
              maxDiscount: Math.max(0, Number(maxDiscount) || 25),
              description: description.trim(),
              createdAtFa: new Intl.DateTimeFormat('fa-IR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              }).format(new Date()),
            };

            updateState((prev) => ({
              ...prev,
              campaigns: [newCmp, ...(prev.campaigns || [])],
            }));

            fetch('/api/admin/campaigns', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...newCmp, actor: actorPayload }),
            })
              .then((r) => r.json())
              .then((res) => {
                if (res?.state) updateState(() => res.state);
              })
              .catch(() => {});

            setName('');
            setSlug('');
            setDescription('');
            setMsg(`کمپین «${newCmp.name}» با موفقیت ثبت شد.`);
            setTimeout(() => setMsg(''), 3500);
          }}
          className="mt-5 space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">نام کمپین</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً جشنواره شب یلدا ۱۴۰۵"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">
                شناسه انگلیسی آدرس (Slug — مثلاً tpsell)
              </label>
              <input
                type="text"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="tpsell"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">وضعیت کمپین</label>
              <LuxurySelect
                value={status}
                onChange={(val) => setStatus(val as CampaignStatus)}
                options={CAMPAIGN_STATUSES.map((s) => ({ value: s, label: s }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs text-[#D8CCBF]">ظرفیت (نفر)</label>
                <input
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs text-[#F5F0E6]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#D8CCBF]">سقف تخفیف (٪)</label>
                <input
                  type="number"
                  value={maxDiscount}
                  onChange={(e) => setMaxDiscount(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs text-[#F5F0E6]"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">تاریخ شروع</label>
              <input
                type="date"
                dir="ltr"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-left text-xs text-[#F5F0E6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">تاریخ پایان</label>
              <input
                type="date"
                dir="ltr"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-left text-xs text-[#F5F0E6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">توضیحات و شرایط کمپین</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="خلاصه آفرها و خدمات مشمول کمپین..."
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              <span>ایجاد کمپین جدید</span>
            </button>
            {msg && <span className="text-xs font-bold text-[#86EFAC]">{msg}</span>}
          </div>
        </form>
      </section>
      )}

      {/* 2. Campaign History & Per-Channel Attribution Reports */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#F5F0E6]">
            سابقهٔ کمپین‌ها و گزارش تفکیکی جذب از هر کانال ({formatFa(campaigns.length)} کمپین)
          </h2>
        </div>

        {campaigns.map((cmp) => {
          const cmpLeads = state.leads.filter((l) => (l.campaignId || 'bf-1405') === cmp.id);
          const cmpConfirmed = cmpLeads.filter((l) => l.status === 'رزرو نهایی').length;
          const convRate =
            cmpLeads.length > 0 ? Math.round((cmpConfirmed / cmpLeads.length) * 100) : 0;

          // Group leads by formatted channel source
          const channelMap: Record<string, number> = {};
          for (const l of cmpLeads) {
            const label = formatLeadSourceFa(l.source);
            channelMap[label] = (channelMap[label] || 0) + 1;
          }
          const sortedChannels = Object.entries(channelMap).sort((a, b) => b[1] - a[1]);
          const topChannel = sortedChannels[0];
          const isEditing = editingId === cmp.id && editDraft !== null;

          return (
            <div key={cmp.id} className="luxury-glass rounded-3xl p-6">
              {isEditing && editDraft ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#EAD8B0]">ویرایش کمپین</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditDraft(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-[#D8CCBF]"
                    >
                      <X className="h-3.5 w-3.5" /> انصراف
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                      type="text"
                      value={editDraft.name}
                      onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                    />
                    <LuxurySelect
                      value={editDraft.status}
                      onChange={(val) =>
                        setEditDraft({ ...editDraft, status: val as CampaignStatus })
                      }
                      options={CAMPAIGN_STATUSES.map((s) => ({ value: s, label: s }))}
                    />
                    <input
                      type="number"
                      value={editDraft.totalCapacity}
                      onChange={(e) =>
                        setEditDraft({
                          ...editDraft,
                          totalCapacity: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                    />
                    <input
                      type="number"
                      value={editDraft.maxDiscount}
                      onChange={(e) =>
                        setEditDraft({
                          ...editDraft,
                          maxDiscount: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      type="date"
                      dir="ltr"
                      value={editDraft.startDate}
                      onChange={(e) => setEditDraft({ ...editDraft, startDate: e.target.value })}
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-left text-xs text-[#F5F0E6]"
                    />
                    <input
                      type="date"
                      dir="ltr"
                      value={editDraft.endDate}
                      onChange={(e) => setEditDraft({ ...editDraft, endDate: e.target.value })}
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-left text-xs text-[#F5F0E6]"
                    />
                    <input
                      type="text"
                      value={editDraft.description}
                      onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        updateState((prev) => ({
                          ...prev,
                          campaigns: (prev.campaigns || []).map((c) =>
                            c.id === cmp.id ? editDraft : c
                          ),
                        }));
                        fetch(`/api/admin/campaigns/${cmp.id}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ ...editDraft, actor: actorPayload }),
                        })
                          .then((r) => r.json())
                          .then((res) => {
                            if (res?.state) updateState(() => res.state);
                          })
                          .catch(() => {});
                        setEditingId(null);
                        setEditDraft(null);
                      }}
                      className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold"
                    >
                      <Check className="h-3.5 w-3.5" /> ذخیره تغییرات
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Campaign Header & Actions */}
                  <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            cmp.status === 'فعال'
                              ? 'bg-[#4CB75A]/20 text-[#86EFAC]'
                              : cmp.status === 'پایان‌یافته'
                              ? 'bg-red-500/20 text-red-200'
                              : 'bg-amber-500/20 text-amber-200'
                          }`}
                        >
                          {cmp.status}
                        </span>
                        <h3 className="text-base font-bold text-[#F5F0E6]">{cmp.name}</h3>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#D8CCBF]/75">
                          <Calendar className="h-3.5 w-3.5 text-[#EAD8B0]" />
                          <span dir="ltr">
                            {cmp.startDate} → {cmp.endDate}
                          </span>
                        </span>
                        <code
                          dir="ltr"
                          className="rounded-lg border border-[#EAD8B0]/25 bg-black/40 px-2.5 py-0.5 text-[11px] font-bold text-[#EAD8B0]"
                        >
                          {cmp.slug === 'black-friday-1405'
                            ? '/black-friday'
                            : `/campaign/${cmp.slug}`}
                        </code>
                      </div>
                      {cmp.description && (
                        <p className="mt-1.5 text-xs text-[#D8CCBF]/80">{cmp.description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        title="کپی لینک صفحه لندینگ اختصاصی این کمپین"
                        onClick={() => {
                          const origin =
                            typeof window !== 'undefined'
                              ? window.location.origin.replace('//admin.', '//')
                              : 'https://clinicavida.ir';
                          const landingPath =
                            cmp.slug === 'black-friday-1405'
                              ? `${origin}/black-friday`
                              : `${origin}/campaign/${cmp.slug}`;
                          navigator.clipboard?.writeText(landingPath);
                          setCopiedId(cmp.id);
                          setTimeout(() => setCopiedId(null), 2200);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 px-3 py-1.5 text-xs font-bold text-[#EAD8B0] hover:bg-[#EAD8B0] hover:text-[#141712]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>
                          {copiedId === cmp.id ? 'لینک لندینگ کپی شد!' : 'کپی لینک لندینگ کمپین'}
                        </span>
                      </button>

                      <button
                        type="button"
                        title="کپی لینک صفحه اصلی سایت با کد UTM (مخصوص تپسل، یکتانت و تبلیغات کلیکی)"
                        onClick={() => {
                          const origin =
                            typeof window !== 'undefined'
                              ? window.location.origin.replace('//admin.', '//')
                              : 'https://clinicavida.ir';
                          navigator.clipboard?.writeText(
                            `${origin}/?utm_campaign=${cmp.slug}&utm_source=${cmp.slug}`
                          );
                          setCopiedPpcId(cmp.id);
                          setTimeout(() => setCopiedPpcId(null), 2200);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-3 py-1.5 text-xs font-bold text-[#86EFAC] hover:bg-[#4CB75A] hover:text-[#061009]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>
                          {copiedPpcId === cmp.id
                            ? 'لینک تبلیغ کلیکی کپی شد!'
                            : 'کپی لینک سایت (تبلیغات کلیکی)'}
                        </span>
                      </button>
                      {canEditPricing && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(cmp.id);
                              setEditDraft({ ...cmp });
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/35 px-3 py-1.5 text-xs font-bold text-[#F5F0E6] hover:border-[#EAD8B0]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>ویرایش کمپین</span>
                          </button>
                          {cmp.id !== 'bf-1405' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateState((prev) => ({
                                  ...prev,
                                  campaigns: (prev.campaigns || []).filter((c) => c.id !== cmp.id),
                                }));
                                fetch(`/api/admin/campaigns/${cmp.id}`, {
                                  method: 'DELETE',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ actor: actorPayload }),
                                }).catch(() => {});
                              }}
                              className="inline-flex items-center gap-1 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/25"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>حذف</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Campaign Metrics Row */}
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                    <div className="rounded-2xl border border-white/10 bg-black/30 p-3">
                      <div className="text-[11px] text-[#D8CCBF]/75">کل لیدهای جذب‌شده</div>
                      <div className="mt-1 text-xl font-black text-[#F5F0E6]">
                        {formatFa(cmpLeads.length)} نفر
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/30 p-3">
                      <div className="text-[11px] text-[#D8CCBF]/75">رزرو نهایی</div>
                      <div className="mt-1 text-xl font-black text-[#4CB75A]">
                        {formatFa(cmpConfirmed)} نفر
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/30 p-3">
                      <div className="text-[11px] text-[#D8CCBF]/75">نرخ تبدیل به رزرو</div>
                      <div className="mt-1 text-xl font-black text-[#EAD8B0]">
                        {formatFa(convRate)}٪
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/30 p-3">
                      <div className="text-[11px] text-[#D8CCBF]/75">ظرفیت / سقف تخفیف</div>
                      <div className="mt-1 text-sm font-bold text-[#F5F0E6]">
                        {formatFa(cmp.totalCapacity)} نفر · تا {formatFa(cmp.maxDiscount)}٪
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 p-3">
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#EAD8B0]">
                        <Trophy className="h-3.5 w-3.5" />
                        <span>بهترین کانال جذب</span>
                      </div>
                      <div className="mt-1 truncate text-xs font-bold text-[#F5F0E6]">
                        {topChannel
                          ? `${topChannel[0]} (${formatFa(topChannel[1])} لید)`
                          : 'هنوز لیدی ثبت نشده'}
                      </div>
                    </div>
                  </div>

                  {/* Per-Channel Attribution Breakdown Bars */}
                  <div className="mt-4 rounded-2xl border border-white/10 bg-black/25 p-4">
                    <div className="text-xs font-bold text-[#EAD8B0]">
                      گزارش جذب به تفکیک کانال ورودی در این کمپین:
                    </div>
                    {sortedChannels.length === 0 ? (
                      <p className="mt-2 text-xs text-[#D8CCBF]/70">
                        هنوز لیدی برای این کمپین ثبت نشده است.
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2.5">
                        {sortedChannels.map(([channelName, count]) => {
                          const sharePct = Math.round((count / Math.max(1, cmpLeads.length)) * 100);
                          return (
                            <div key={channelName} className="grid items-center gap-3 sm:grid-cols-12">
                              <div className="sm:col-span-4">
                                <span
                                  className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getLeadSourceBadgeClass(
                                    channelName
                                  )}`}
                                >
                                  {channelName}
                                </span>
                              </div>
                              <div className="sm:col-span-6">
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/50">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-l from-[#4CB75A] via-[#EAD8B0] to-[#C81E32]"
                                    style={{ width: `${Math.max(8, sharePct)}%` }}
                                  />
                                </div>
                              </div>
                              <div className="flex items-center justify-end gap-2 text-xs font-bold sm:col-span-2">
                                <span className="text-[#F5F0E6]">{formatFa(count)} لید</span>
                                <span className="text-[#EAD8B0]">({formatFa(sharePct)}٪)</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </section>

      {/* Campaign Pricing & Discounts Editor (Accessible ONLY to SuperAdmin, Management, and Campaign Manager) */}
      {canEditPricing && (
        <section className="luxury-glass rounded-3xl p-6">
          <div className="border-b border-white/10 pb-3">
            <h2 className="text-lg font-bold text-[#F5F0E6]">
              ویرایش قیمت‌های پایه و درصد تخفیفات جشنواره (ویژه سوپرادمین، مدیریت و مدیر کمپین)
            </h2>
            <p className="mt-1 text-xs text-[#D8CCBF]/80">
              هر تغییری در درصد تخفیف نقدی، اقساطی یا قیمت پایه خدمات بلافاصله در صفحهٔ جشنواره سایت اعمال می‌شود.
            </p>
          </div>
          <div className="mt-4 divide-y divide-white/10">
            {state.discounts.map((row) => (
              <div key={row.id} className="grid gap-4 py-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs text-[#D8CCBF]">نام درمان جشنواره</label>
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
                  <label className="mb-1 block text-xs text-[#D8CCBF]">تخفیف نقدی (٪)</label>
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
                  <label className="mb-1 block text-xs text-[#D8CCBF]">تخفیف اقساطی (٪)</label>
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
                  <label className="mb-1 block text-xs text-[#D8CCBF]">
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
                                basePriceToman: e.target.value ? Number(e.target.value) : null,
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
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                fetch('/api/admin/settings', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ discounts: state.discounts }),
                }).catch(() => {});
                setPricingSavedMsg('قیمت‌ها و تخفیفات جشنواره با موفقیت ذخیره شد.');
                setTimeout(() => setPricingSavedMsg(''), 3500);
              }}
              className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              <Check className="h-4 w-4" />
              <span>ذخیره قیمت‌ها و تخفیفات جشنواره</span>
            </button>
            {pricingSavedMsg && (
              <span className="text-xs font-bold text-[#86EFAC]">{pricingSavedMsg}</span>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

// ==================== SERVICE CATEGORIES CRUD TAB ====================

export const AdminServicesTab: React.FC<CampaignsTabProps> = ({
  state,
  actorPayload,
  canManageServices = false,
  updateState,
}) => {
  const [title, setTitle] = useState('');
  const [categoryGroup, setCategoryGroup] = useState('زیبایی و اصلاح طرح لبخند');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [durationLabel, setDurationLabel] = useState('۱ جلسه به همراه پیگیری پس از درمان');
  const [discountTag, setDiscountTag] = useState('');
  const [image, setImage] = useState('/images/bf/gift-implant-hero.jpg');
  const [aparatUrl, setAparatUrl] = useState('');
  const [msg, setMsg] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<ServiceCategoryItem | null>(null);

  const services = state.serviceCategories || [];

  return (
    <div role="tabpanel" className="mt-6 space-y-6">
      <section className="luxury-glass rounded-3xl p-6">
        <div className="border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#EAD8B0]" />
            <h2 className="text-lg font-bold text-[#F5F0E6]">
              مدیریت و دسته‌بندی خدمات کلینیک (CRUD کامل + لینک آپارات)
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#D8CCBF]/80">
            می‌توانید خدمات جدید اضافه کنید، دسته‌بندی هر خدمت را تغییر دهید یا لینک ویدیوی آپارات نمونه‌کار هر خدمت را ثبت کنید تا مستقیم در صفحهٔ «خدمات» سایت نمایش داده شود.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            const newSvc: ServiceCategoryItem = {
              id: `svc-${Date.now()}`,
              title: title.trim(),
              categoryGroup: categoryGroup.trim() || 'درمان تخصصی',
              shortDesc: shortDesc.trim(),
              fullDesc: fullDesc.trim(),
              durationLabel: durationLabel.trim(),
              discountTag: discountTag.trim(),
              image: image.trim() || '/images/bf/gift-implant-hero.jpg',
              aparatUrl: aparatUrl.trim(),
              isActive: true,
              createdAtFa: 'آذر ۱۴۰۵',
            };

            updateState((prev) => ({
              ...prev,
              serviceCategories: [...(prev.serviceCategories || []), newSvc],
            }));

            fetch('/api/admin/service-categories', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...newSvc, actor: actorPayload }),
            })
              .then((r) => r.json())
              .then((res) => {
                if (res?.state) updateState(() => res.state);
              })
              .catch(() => {});

            setTitle('');
            setShortDesc('');
            setFullDesc('');
            setDiscountTag('');
            setAparatUrl('');
            setMsg(`خدمت «${newSvc.title}» با موفقیت به لیست خدمات سایت اضافه شد.`);
            setTimeout(() => setMsg(''), 3500);
          }}
          className="mt-5 space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">عنوان خدمت</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً بلیچینگ و سفید کردن دندان"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">دسته‌بندی / گروه خدمت</label>
              <LuxurySelect
                value={categoryGroup}
                onChange={(val) => setCategoryGroup(val)}
                options={[
                  { value: 'ایمپلنت و جراحی', label: 'ایمپلنت و جراحی' },
                  { value: 'زیبایی و اصلاح طرح لبخند', label: 'زیبایی و اصلاح طرح لبخند' },
                  { value: 'درمان‌های عمومی و ریشه', label: 'درمان‌های عمومی و ریشه' },
                  { value: 'ارتودنسی و پیشگیری', label: 'ارتودنسی و پیشگیری' },
                  { value: 'دندانپزشکی کودکان', label: 'دندانپزشکی کودکان' },
                ]}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">مدت و پیگیری درمان</label>
              <input
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                placeholder="۱ جلسه به همراه پیگیری پس از درمان"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">برچسب تخفیف (اختیاری)</label>
              <input
                type="text"
                value={discountTag}
                onChange={(e) => setDiscountTag(e.target.value)}
                placeholder="مثلاً ۲۰٪ تخفیف"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">توضیح کوتاه (زیرعنوان)</label>
              <input
                type="text"
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="خلاصه یک‌خطی خدمت..."
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">
                لینک ویدیوی آپارات نمونه‌کار (اختیاری)
              </label>
              <input
                type="url"
                dir="ltr"
                value={aparatUrl}
                onChange={(e) => setAparatUrl(e.target.value)}
                placeholder="https://www.aparat.com/v/..."
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D8CCBF]">تصویر کاور (URL)</label>
              <input
                type="text"
                dir="ltr"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="/images/bf/gift-implant-hero.jpg"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-left text-xs text-[#F5F0E6]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#D8CCBF]">توضیحات کامل خدمت</label>
            <textarea
              rows={2}
              value={fullDesc}
              onChange={(e) => setFullDesc(e.target.value)}
              placeholder="توضیح کامل درباره روند انجام این خدمت و مراقبت‌های آن..."
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#F5F0E6]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              <span>افزودن خدمت جدید</span>
            </button>
            {msg && <span className="text-xs font-bold text-[#86EFAC]">{msg}</span>}
          </div>
        </form>
      </section>

      {/* Services List */}
      <section className="luxury-glass rounded-3xl p-6">
        <h2 className="border-b border-white/10 pb-3 text-lg font-bold text-[#F5F0E6]">
          فهرست خدمات و دسته‌بندی‌های کلینیک ({formatFa(services.length)} خدمت)
        </h2>

        <div className="mt-4 divide-y divide-white/10">
          {services.map((svc, idx) => {
            const isEditing = editingId === svc.id && editDraft !== null;
            if (isEditing && editDraft) {
              return (
                <div
                  key={svc.id}
                  className="my-2 rounded-2xl border border-[#EAD8B0]/45 bg-[#121613] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#EAD8B0]">ویرایش خدمت: {svc.title}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditDraft(null);
                      }}
                      className="rounded-lg border border-white/15 px-2.5 py-1 text-xs text-[#D8CCBF]"
                    >
                      انصراف
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                      type="text"
                      value={editDraft.title}
                      onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                    />
                    <input
                      type="text"
                      value={editDraft.categoryGroup}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, categoryGroup: e.target.value })
                      }
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                    />
                    <input
                      type="text"
                      value={editDraft.discountTag}
                      onChange={(e) => setEditDraft({ ...editDraft, discountTag: e.target.value })}
                      placeholder="برچسب تخفیف"
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                    />
                    <input
                      type="url"
                      dir="ltr"
                      value={editDraft.aparatUrl || ''}
                      onChange={(e) => setEditDraft({ ...editDraft, aparatUrl: e.target.value })}
                      placeholder="https://www.aparat.com/v/..."
                      className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-left text-xs text-[#F5F0E6]"
                    />
                  </div>
                  <input
                    type="text"
                    value={editDraft.fullDesc}
                    onChange={(e) => setEditDraft({ ...editDraft, fullDesc: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-[#F5F0E6]"
                  />
                  <div className="flex items-center justify-between">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#F5F0E6]">
                      <input
                        type="checkbox"
                        checked={editDraft.isActive}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, isActive: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#4CB75A]"
                      />
                      <span>نمایش این خدمت در وب‌سایت عمومی</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        updateState((prev) => ({
                          ...prev,
                          serviceCategories: (prev.serviceCategories || []).map((s) =>
                            s.id === svc.id ? editDraft : s
                          ),
                        }));
                        fetch(`/api/admin/service-categories/${svc.id}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ ...editDraft, actor: actorPayload }),
                        })
                          .then((r) => r.json())
                          .then((res) => {
                            if (res?.state) updateState(() => res.state);
                          })
                          .catch(() => {});
                        setEditingId(null);
                        setEditDraft(null);
                      }}
                      className="btn-champagne inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold"
                    >
                      <Check className="h-3.5 w-3.5" /> ذخیره تغییرات
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={svc.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#F5F0E6]">
                      {formatFa(idx + 1)}. {svc.title}
                    </span>
                    <span className="rounded-full border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#EAD8B0]">
                      دسته: {svc.categoryGroup}
                    </span>
                    {svc.discountTag && (
                      <span className="rounded-full bg-[#C81E32] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {svc.discountTag}
                      </span>
                    )}
                    {svc.aparatUrl && (
                      <a
                        href={svc.aparatUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#86EFAC]"
                      >
                        <Video className="h-3 w-3" /> لینک آپارات متصل
                      </a>
                    )}
                    {!svc.isActive && (
                      <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold text-red-200">
                        مخفی در سایت
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#D8CCBF]/85">{svc.fullDesc || svc.shortDesc}</p>
                </div>

                {canManageServices && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(svc.id);
                        setEditDraft({ ...svc });
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 px-3 py-1.5 text-xs font-bold text-[#EAD8B0] hover:bg-[#EAD8B0] hover:text-[#141712]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>ویرایش</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateState((prev) => ({
                          ...prev,
                          serviceCategories: (prev.serviceCategories || []).filter(
                            (s) => s.id !== svc.id
                          ),
                        }));
                        fetch(`/api/admin/service-categories/${svc.id}`, {
                          method: 'DELETE',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ actor: actorPayload }),
                        }).catch(() => {});
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
