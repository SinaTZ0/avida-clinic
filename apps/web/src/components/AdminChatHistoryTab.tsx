import React, { useMemo, useState } from 'react';
import {
  Bot,
  MessageSquare,
  Sparkles,
  Phone,
  MessageCircle,
  Search,
  Check,
  Trash2,
  ChevronDown,
  ChevronUp,
  Gift,
  HelpCircle,
} from 'lucide-react';
import {
  CampaignState,
  ChatSessionRecord,
  formatLeadSourceFa,
  getLeadSourceBadgeClass,
  TREATMENT_LABELS,
  TreatmentKey,
} from '../data/campaignStore';
import { formatFa } from './AnimatedCounter';
import { LuxurySelect } from './LuxurySelect';

interface ActorPayload {
  displayName: string;
  email: string;
  role: string;
  departmentId: string;
  departmentName: string;
}

interface AdminChatHistoryTabProps {
  state: CampaignState;
  actorPayload: ActorPayload;
  canDelete?: boolean;
  updateState: (updater: (prev: CampaignState) => CampaignState) => void;
}

const TOPIC_STRATEGY_TIPS: Record<string, string> = {
  'ایمپلنت و کاشت دندان':
    'پیشنهاد آفر: پکیج ۲۰٪ تخفیف نقدی یا ۱۰٪ اقساطی + تأکید روی ۱ سال گارانتی کتبی درمان ایمپلنت',
  'لمینیت و اصلاح طرح لبخند':
    'پیشنهاد آفر: ۲۵٪ تخفیف نقدی لمینیت سرامیکی + ارسال نمونه‌کارهای قبل و بعد در واتساپ',
  'قیمت، تخفیف و شرایط اقساط':
    'پیشنهاد آفر: دعوت به معاینه و اعلام طرح پرداخت مرحله‌ای / اقساطی متناسب با بودجه مراجع',
  'درمان ریشه، ترمیم و دندان عقل':
    'پیشنهاد آفر: نوبت فوری معاینه بدون معطلی + بررسی رایگان عکس OPG جهت تسکین سریع درد',
  'گارانتی، برند و کیفیت درمان':
    'پیشنهاد محتوا/آفر: معرفی برند پایه‌های معتبر، محیط استریل و گارانتی و پیگیری پس از درمان',
  'نوبت‌دهی، آدرس و ساعت کاری':
    'پیشنهاد آفر: رزرو سریع وقت مشاوره حضوری (شنبه تا چهارشنبه ۹ تا ۲۰ — شالیکوبی، نبش عدالت ۱۱)',
};

export const AdminChatHistoryTab: React.FC<AdminChatHistoryTabProps> = ({
  state,
  actorPayload,
  canDelete = false,
  updateState,
}) => {
  const sessions: ChatSessionRecord[] = state.chatSessions || [];
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [contactFilter, setContactFilter] = useState<'all' | 'with_phone'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(
    sessions[0]?.sessionId || null
  );
  const [draftOffers, setDraftOffers] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | null>(null);

  // Match phone numbers from leads table too in case lead submitted via main form with same phone
  const enrichedSessions = useMemo(() => {
    return sessions.map((s) => {
      if (s.visitorPhone) {
        const matchedLead = state.leads.find((l) => l.phone === s.visitorPhone);
        if (matchedLead) {
          return {
            ...s,
            visitorName:
              s.visitorName === 'کاربر وب‌سایت' ? matchedLead.fullName : s.visitorName,
            interestedTreatment: s.interestedTreatment || matchedLead.treatment,
          };
        }
      }
      return s;
    });
  }, [sessions, state.leads]);

  // Aggregate FAQ Topic counts & Top exact questions
  const analytics = useMemo(() => {
    const topicCounts: Record<string, number> = {};
    const questionFreq: Record<string, { text: string; count: number; topic: string }> = {};
    let totalUserQuestions = 0;

    for (const s of enrichedSessions) {
      for (const t of s.topics || []) {
        topicCounts[t] = (topicCounts[t] || 0) + 1;
      }
      for (const m of s.messages || []) {
        if (m.sender === 'user' && m.text.trim()) {
          totalUserQuestions += 1;
          const norm = m.text
            .trim()
            .replace(/[؟?!.،]/g, '')
            .replace(/\s+/g, ' ');
          if (!questionFreq[norm]) {
            questionFreq[norm] = {
              text: m.text.trim(),
              count: 1,
              topic: s.topics?.[0] || 'مشاوره عمومی',
            };
          } else {
            questionFreq[norm].count += 1;
          }
        }
      }
    }

    const sortedTopics = Object.entries(topicCounts).sort((a, b) => b[1] - a[1]);
    const sortedQuestions = Object.values(questionFreq)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return {
      totalUserQuestions,
      sortedTopics,
      sortedQuestions,
      topTopic: sortedTopics[0]?.[0] || 'هنوز سوالی ثبت نشده',
    };
  }, [enrichedSessions]);

  const withPhoneCount = enrichedSessions.filter((s) => Boolean(s.visitorPhone)).length;

  const filteredSessions = enrichedSessions.filter((s) => {
    if (contactFilter === 'with_phone' && !s.visitorPhone) return false;
    if (topicFilter !== 'all' && !(s.topics || []).includes(topicFilter)) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const allMsgs = (s.messages || []).map((m) => m.text).join(' ');
      const hay =
        `${s.visitorName} ${s.visitorPhone} ${s.suggestedOffer} ${s.customOffer} ${allMsgs}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div role="tabpanel" className="mt-6 space-y-6">
      {/* KPI Summary Row */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#161816] p-4">
          <div className="text-[11px] text-[#D8CCBF]/75">کل گفتگوهای شکل‌گرفته</div>
          <div className="mt-2 text-2xl font-black text-[#F5F0E6]">
            {formatFa(enrichedSessions.length)} گفتگو
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#161816] p-4">
          <div className="text-[11px] text-[#D8CCBF]/75">مجموع سوالات پرسیده‌شده</div>
          <div className="mt-2 text-2xl font-black text-[#EAD8B0]">
            {formatFa(analytics.totalUserQuestions)} سوال
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#161816] p-4">
          <div className="text-[11px] text-[#D8CCBF]/75">منجر به ثبت شماره تماس</div>
          <div className="mt-2 text-2xl font-black text-[#4CB75A]">
            {formatFa(withPhoneCount)} نفر
          </div>
        </div>
        <div className="rounded-2xl border border-[#EAD8B0]/30 bg-[#EAD8B0]/10 p-4">
          <div className="text-[11px] font-bold text-[#EAD8B0]">پرتکرارترین دغدغه مشتریان</div>
          <div className="mt-2 truncate text-sm font-bold text-[#F5F0E6]">
            {analytics.topTopic}
          </div>
        </div>
      </section>

      {/* 1. Frequently Asked Questions & Topic Intent Breakdown */}
      <section className="luxury-glass rounded-3xl p-6">
        <div className="border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#EAD8B0]" />
            <h2 className="text-lg font-bold text-[#F5F0E6]">
              تحلیل هوشمند سوالات پرتکرار مشتریان و استراتژی پیشنهاد آفر
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#D8CCBF]/80">
            سیستم به‌صورت خودکار متن تمام چت‌های کاربران با «لبخند یار» را تحلیل می‌کند تا بدانید بیشترین دغدغه مراجعین چیست، چه محتوایی تولید کنید و چه آفری بیشترین نرخ تبدیل را دارد.
          </p>
        </div>

        {analytics.sortedTopics.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-black/30 p-6 text-center text-xs text-[#D8CCBF]">
            هنوز مکالمه‌ای در چت‌بات ثبت نشده است. به محض اینکه مراجعین در سایت از «لبخند یار» سوال بپرسند، دسته‌بندی سوالات پرتکرار و پیشنهاد آفر به‌صورت زنده اینجا نمایش داده می‌شود.
          </div>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-12">
            {/* Topic Bars + Recommended Strategy */}
            <div className="space-y-3 lg:col-span-7">
              <div className="text-xs font-bold text-[#EAD8B0]">
                رتبه‌بندی موضوعات پرتکرار مشتریان:
              </div>
              {analytics.sortedTopics.map(([topic, count]) => {
                const pct = Math.round(
                  (count / Math.max(1, enrichedSessions.length)) * 100
                );
                return (
                  <div
                    key={topic}
                    className="rounded-2xl border border-white/10 bg-black/30 p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#F5F0E6]">{topic}</span>
                      <span className="text-[#EAD8B0]">
                        {formatFa(count)} گفتگو ({formatFa(pct)}٪)
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/50">
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-[#4CB75A] via-[#EAD8B0] to-[#C81E32]"
                        style={{ width: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                    {TOPIC_STRATEGY_TIPS[topic] && (
                      <div className="mt-2 text-[11px] text-[#86EFAC]">
                        {TOPIC_STRATEGY_TIPS[topic]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Top Exact User Questions */}
            <div className="space-y-2.5 lg:col-span-5">
              <div className="text-xs font-bold text-[#EAD8B0]">
                پرتکرارترین سوالات واقعی پرسیده‌شده:
              </div>
              <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/30 p-3">
                {analytics.sortedQuestions.map((qItem, idx) => (
                  <div
                    key={qItem.text}
                    className="flex items-start justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#F5F0E6]">
                        {formatFa(idx + 1)}. «{qItem.text}»
                      </div>
                      <span className="mt-1 inline-block rounded-md border border-white/10 bg-black/40 px-2 py-0.5 text-[10px] text-[#EAD8B0]">
                        {qItem.topic}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#86EFAC]">
                      {formatFa(qItem.count)} بار
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Per-User Chat Transcripts & Personalized Offer Engine */}
      <section className="luxury-glass rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-[#EAD8B0]" />
              <h2 className="text-lg font-bold text-[#F5F0E6]">
                سابقه کامل چت هر کاربر و پیشنهاد آفر اختصاصی ({formatFa(filteredSessions.length)} مورد)
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#D8CCBF]/80">
              روی هر مکالمه کلیک کنید تا متن کامل پیام‌های مشتری با چت‌بات را ببینید، آفر اختصاصی برای او ثبت کنید یا آفر را مستقیم به واتساپش بفرستید.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/35 p-1">
            <button
              type="button"
              onClick={() => setContactFilter('all')}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                contactFilter === 'all'
                  ? 'bg-[#EAD8B0] text-[#141712]'
                  : 'text-[#D8CCBF] hover:text-white'
              }`}
            >
              همه چت‌ها ({formatFa(enrichedSessions.length)})
            </button>
            <button
              type="button"
              onClick={() => setContactFilter('with_phone')}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                contactFilter === 'with_phone'
                  ? 'bg-[#4CB75A] text-[#07130A]'
                  : 'text-[#D8CCBF] hover:text-white'
              }`}
            >
              دارای شماره تماس ({formatFa(withPhoneCount)})
            </button>
          </div>
        </div>

        {/* Search & Topic Filter */}
        <div className="mt-4 grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-7">
            <Search className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-[#EAD8B0]/60" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جست‌وجو در نام کاربر، شماره تماس یا متن سوالات پرسیده‌شده..."
              className="w-full rounded-xl border border-white/15 bg-black/40 py-2.5 pr-10 pl-4 text-xs text-[#F5F0E6]"
            />
          </div>
          <div className="sm:col-span-5">
            <LuxurySelect
              value={topicFilter}
              onChange={(val) => setTopicFilter(val)}
              options={[
                { value: 'all', label: 'همه موضوعات و سوالات' },
                ...Object.keys(TOPIC_STRATEGY_TIPS).map((t) => ({
                  value: t,
                  label: `موضوع: ${t}`,
                })),
              ]}
            />
          </div>
        </div>

        {/* Sessions Cards List */}
        <div className="mt-5 space-y-4">
          {filteredSessions.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#D8CCBF]/75">
              موردی با این فیلتر یافت نشد.
            </div>
          ) : (
            filteredSessions.map((session) => {
              const isOpen = expandedId === session.sessionId;
              const activeOffer =
                draftOffers[session.sessionId] ??
                (session.customOffer || session.suggestedOffer);
              const sourceLabel = formatLeadSourceFa(session.source);
              const sourceBadge = getLeadSourceBadgeClass(session.source);
              const treatmentLabel = session.interestedTreatment
                ? TREATMENT_LABELS[session.interestedTreatment as TreatmentKey] ||
                  session.interestedTreatment
                : '';

              return (
                <div
                  key={session.sessionId}
                  className="rounded-2xl border border-white/12 bg-[#141714] p-4 transition hover:border-[#EAD8B0]/35"
                >
                  {/* Top Row: Visitor Identity + Topics + Expand Toggle */}
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#F5F0E6]">
                          {session.visitorName}
                        </span>
                        {session.visitorPhone ? (
                          <>
                            <a
                              href={`tel:${session.visitorPhone}`}
                              dir="ltr"
                              className="inline-flex items-center gap-1 rounded-lg border border-[#EAD8B0]/30 bg-black/45 px-2.5 py-0.5 text-xs font-bold text-[#EAD8B0]"
                            >
                              <Phone className="h-3 w-3" />
                              <span>{session.visitorPhone}</span>
                            </a>
                          </>
                        ) : (
                          <span className="rounded-full border border-white/10 bg-black/35 px-2.5 py-0.5 text-[10px] text-[#D8CCBF]/70">
                            بدون ثبت شماره تماس
                          </span>
                        )}
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${sourceBadge}`}
                        >
                          {sourceLabel}
                        </span>
                        {treatmentLabel && (
                          <span className="rounded-lg border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#86EFAC]">
                            خدمت انتخابی: {treatmentLabel}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {(session.topics || []).map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-[#EAD8B0]/25 bg-[#EAD8B0]/10 px-2 py-0.5 text-[10px] font-semibold text-[#EAD8B0]"
                          >
                            {t}
                          </span>
                        ))}
                        <span className="text-[11px] text-[#D8CCBF]/65">
                          · {formatFa(session.messageCount || session.messages.filter((m) => m.sender === 'user').length)} پیام کاربر · آخرین فعالیت: {session.updatedAtFa}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isOpen ? null : session.sessionId)
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs font-bold text-[#F5F0E6] hover:border-[#EAD8B0]"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-[#EAD8B0]" />
                        <span>{isOpen ? 'بستن متن چت' : 'مشاهده متن کامل چت'}</span>
                        {isOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {canDelete && (
                        <button
                          type="button"
                          title="حذف این سابقه چت"
                          onClick={() => {
                            updateState((prev) => ({
                              ...prev,
                              chatSessions: (prev.chatSessions || []).filter(
                                (c) => c.sessionId !== session.sessionId
                              ),
                            }));
                            fetch(`/api/admin/chat-sessions/${session.sessionId}`, {
                              method: 'DELETE',
                            }).catch(() => {});
                          }}
                          className="rounded-xl border border-red-400/25 bg-red-500/10 p-1.5 text-red-200 hover:bg-red-500/25"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Smart Recommended Offer + Custom Offer Save + 1-Click WhatsApp Pitch */}
                  <div className="offer-highlight-card mt-3 rounded-2xl border border-[#EAD8B0]/35 bg-[#252119] p-3.5">
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#EAD8B0]">
                      <Gift className="h-4 w-4 text-[#4CB75A]" />
                      <span>آفر پیشنهادی اختصاصی برای این کاربر (قابل ویرایش و ارسال):</span>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={activeOffer}
                        onChange={(e) =>
                          setDraftOffers((prev) => ({
                            ...prev,
                            [session.sessionId]: e.target.value,
                          }))
                        }
                        className="flex-1 rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-[#F5F0E6]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const offerToSave = activeOffer.trim();
                          updateState((prev) => ({
                            ...prev,
                            chatSessions: (prev.chatSessions || []).map((c) =>
                              c.sessionId === session.sessionId
                                ? { ...c, customOffer: offerToSave }
                                : c
                            ),
                          }));
                          fetch(`/api/admin/chat-sessions/${session.sessionId}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              customOffer: offerToSave,
                              actor: actorPayload,
                            }),
                          })
                            .then((r) => r.json())
                            .then((res) => {
                              if (res?.state) updateState(() => res.state);
                            })
                            .catch(() => {});
                          setSavedId(session.sessionId);
                          setTimeout(() => setSavedId(null), 2500);
                        }}
                        className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-[#EAD8B0]/35 bg-[#EAD8B0]/15 px-3.5 py-2 text-xs font-bold text-[#EAD8B0] transition hover:bg-[#EAD8B0] hover:text-[#141712]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>
                          {savedId === session.sessionId ? 'ذخیره شد!' : 'ثبت آفر برای مشتری'}
                        </span>
                      </button>

                      {session.visitorPhone && (
                        <a
                          href={`https://wa.me/98${session.visitorPhone.replace(
                            /^0/,
                            ''
                          )}?text=${encodeURIComponent(
                            `سلام ${session.visitorName} عزیز وقت بخیر 🌱\nاز کلینیک دندانپزشکی آویدا گرگان پیرو گفتگوی شما با لبخندیار در خدمتتون هستیم.\nپیشنهاد ویژه اختصاصی برای شما:\n✨ ${activeOffer}\nدر صورت تمایل برای هماهنگی وقت معاینه رایگان در خدمتیم.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#4CB75A]/45 bg-[#4CB75A]/20 px-3.5 py-2 text-xs font-bold text-[#86EFAC] transition hover:bg-[#4CB75A] hover:text-[#061009]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>ارسال این آفر در واتساپ</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Expanded Full Chat Bubble Transcript */}
                  {isOpen && (
                    <div className="mt-3 space-y-3 rounded-2xl border border-white/12 bg-black/35 p-4">
                      <div className="flex items-center gap-1.5 border-b border-white/10 pb-2.5 text-xs font-bold text-[#EAD8B0]">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>متن کامل گفتگو با چت‌بات لبخند یار:</span>
                      </div>
                      {(session.messages || []).length === 0 ? (
                        <p className="text-xs text-[#D8CCBF]">
                          کاربر بدون ارسال پیام متنی، مستقیماً فرم شماره تماس داخل چت‌بات را تکمیل کرده است.
                        </p>
                      ) : (
                        <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
                          {session.messages.map((m, i) => (
                            <div
                              key={`${session.sessionId}-m-${i}`}
                              className={`flex ${
                                m.sender === 'user' ? 'justify-start' : 'justify-end'
                              }`}
                            >
                              <div
                                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-6 shadow-sm ${
                                  m.sender === 'user'
                                    ? 'chat-bubble-user rounded-tr-sm border border-[#4CB75A]/45 bg-[#1E3F29] text-[#F5F0E6]'
                                    : 'chat-bubble-bot rounded-tl-sm border border-[#EAD8B0]/25 bg-[#161816] text-[#F5F0E6]'
                                }`}
                              >
                                <div className="mb-1 flex items-center justify-between gap-4 border-b border-white/10 pb-1 text-[11px]">
                                  <span
                                    className={`font-bold ${
                                      m.sender === 'user' ? 'text-[#86EFAC]' : 'text-[#EAD8B0]'
                                    }`}
                                  >
                                    {m.sender === 'user' ? 'سوال کاربر:' : 'پاسخ لبخند یار:'}
                                  </span>
                                  {m.timeFa && (
                                    <span className="text-[10px] text-[#D8CCBF]">{m.timeFa}</span>
                                  )}
                                </div>
                                <div className="font-medium">{m.text}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
