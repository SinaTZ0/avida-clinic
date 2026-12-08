import React, { useEffect, useRef, useState } from 'react';
import { X, Send, PhoneCall, CheckCircle2, Sparkles } from 'lucide-react';
import {
  getActiveTrackedSource,
  normalizeIranPhone,
  submitPublicLead,
  TREATMENT_LABELS,
  TreatmentKey,
} from '../data/campaignStore';
import { LuxurySelect } from './LuxurySelect';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  askPhone?: boolean;
}

const QUICK_PROMPTS = [
  'شرایط تخفیف ایمپلنت؟',
  'تخفیف لمینیت بلک فرایدی؟',
  'ثبت شماره برای مشاوره رایگان',
];

const CHAT_SESSION_STORAGE_KEY = 'avida.chat.session.v1';

function getOrCreateChatSessionId(): string {
  try {
    const existing = localStorage.getItem(CHAT_SESSION_STORAGE_KEY);
    if (existing && existing.startsWith('chat-')) return existing;
    const next = `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    localStorage.setItem(CHAT_SESSION_STORAGE_KEY, next);
    return next;
  } catch {
    return `chat-${Date.now()}`;
  }
}

export const LabkhandyarChat: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [sessionId] = useState<string>(() => getOrCreateChatSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'سلام دوست عزیز! من «لبخند یار» هستم، دستیار هوشمند دندانپزشکی کلینیک آویدا گرگان. هر سوالی درباره ایمپلنت، لمینیت، درمان ریشه یا تخفیف‌های بلک فرایدی دارید بپرسید، یا همین‌جا مشخصات تماس و خدمت مدنظرتان را بنویسید تا همکاران ما با شما تماس بگیرند!',
      askPhone: true,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Inline contact & service capture state
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [serviceInput, setServiceInput] = useState<TreatmentKey>('laminate');
  const [phoneSubmitted, setPhoneSubmitted] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('open-labkhandyar', handler);
    return () => window.removeEventListener('open-labkhandyar', handler);
  }, []);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, phoneSubmitted, loading]);

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const trackedSource = getActiveTrackedSource('') || 'ورود مستقیم';
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: trimmed,
          history: nextHistory.slice(-6),
          source: trackedSource,
          visitorName: nameInput.trim(),
          visitorPhone: phoneInput.trim(),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text:
            data?.reply ||
            'دوست عزیز، من در زمینه خدمات دندانپزشکی کلینیک آویدا گرگان در خدمت شما هستم. خوشحال می‌شوم نام، شماره موبایل و نوع خدمت مدنظرتان را در کادر پایین وارد کنید تا همکاران ما با شما تماس بگیرند.',
          askPhone: true,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: 'دوست عزیز، برای دریافت راهنمایی دقیق و استفاده از تخفیف‌های بلک فرایدی کلینیک آویدا گرگان، لطفاً نام، شماره موبایل و خدمت مدنظرتان را در کادر زیر وارد کنید تا کارشناسان ما با شما تماس بگیرند.',
          askPhone: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError('');
    const normalized = normalizeIranPhone(phoneInput);
    if (!/^09\d{9}$/.test(normalized)) {
      setPhoneError('لطفاً یک شماره موبایل معتبر (مثلاً ۰۹۱۱۴۸۴۵۰۳۰) وارد کنید.');
      return;
    }

    const cleanName = nameInput.trim() || 'متقاضی مشاوره (لبخند یار)';
    const tracked = getActiveTrackedSource('');
    const chatSource = tracked ? `${tracked} (لبخند یار)` : 'چت‌بات لبخند یار';
    const res = submitPublicLead({
      fullName: cleanName,
      phone: normalized,
      treatment: serviceInput,
      source: chatSource,
    });

    fetch('/api/chat/link-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId,
        fullName: cleanName,
        phone: normalized,
        treatment: serviceInput,
        source: chatSource,
      }),
    }).catch(() => {});

    setPhoneSubmitted(true);
    setMessages((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        sender: 'bot',
        text: res.ok
          ? `ممنون ${cleanName} عزیز! شماره ${phoneInput} برای خدمت «${TREATMENT_LABELS[serviceInput]}» ثبت شد. همکاران مشاوره کلینیک آویدا گرگان در اولین فرصت با شما تماس می‌گیرند.`
          : res.message,
      },
    ]);
    setNameInput('');
    setPhoneInput('');
  };

  const showPhoneBox = messages.some((m) => m.askPhone) && !phoneSubmitted;

  return (
    <div className="fixed bottom-5 left-5 z-40">
      {open && (
        <div
          role="dialog"
          aria-label="گفتگو با لبخند یار"
          className="animate-modal-in mb-3 flex h-[510px] w-[min(375px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-[#A8C8B4]/18 bg-[#080D0B] shadow-[0_28px_80px_rgba(0,0,0,0.75)]"
        >
          <div className="flex items-center justify-between border-b border-[#A8C8B4]/12 bg-[#0B1611] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <img
                  src="/images/labkhandyar-avatar-128.webp"
                  alt="لبخند یار"
                  className="h-9 w-9 rounded-full border border-[#A8C8B4]/25 object-cover"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0B1611] bg-[#4CB75A]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#F2EFE9]">
                  <span>لبخند یار</span>
                  <Sparkles className="h-3.5 w-3.5 text-[#4CB75A]" />
                </div>
                <div className="text-xs text-[#8D9B93]">مشاور هوشمند دندانپزشکی آویدا گرگان</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="بستن گفتگو"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#A8C8B4]/14 text-[#8D9B93] transition hover:border-[#F2EFE9]/35 hover:text-[#F2EFE9]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs leading-relaxed">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 ${
                    msg.sender === 'user'
                      ? 'rounded-tr-sm border border-[#4CB75A]/30 bg-[#12261C] font-medium text-[#F2EFE9]'
                      : 'rounded-tl-sm border border-[#A8C8B4]/12 bg-[#0D1512] text-[#F2EFE9]/90'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-end">
                <div className="rounded-2xl border border-[#A8C8B4]/14 bg-[#0D1512] px-3.5 py-2 text-xs text-[#8D9B93]">
                  لبخند یار در حال نوشتن پاسخ...
                </div>
              </div>
            )}

            {showPhoneBox && (
              <form
                onSubmit={handlePhoneSubmit}
                className="space-y-2 rounded-2xl border border-[#A8C8B4]/18 bg-[#0B1410] p-3"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#F2EFE9]">
                  <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
                  <span>ثبت اطلاعات تماس و خدمت مدنظر (مشاوره رایگان)</span>
                </div>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="نام و نام خانوادگی شما"
                  className="w-full rounded-xl border border-[#A8C8B4]/16 bg-[#060807] px-3 py-2 text-xs text-[#F2EFE9] placeholder:text-[#606E66] focus:border-[#F2EFE9]/45 focus:outline-none"
                />
                <LuxurySelect
                  value={serviceInput}
                  onChange={(val) => setServiceInput(val as TreatmentKey)}
                  options={(Object.keys(TREATMENT_LABELS) as TreatmentKey[]).map((k) => ({
                    value: k,
                    label: TREATMENT_LABELS[k],
                  }))}
                />
                <div className="flex gap-2">
                  <input
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="09114845030"
                    className="w-full rounded-xl border border-[#A8C8B4]/16 bg-[#060807] px-3 py-2 text-left text-xs text-[#F2EFE9] placeholder:text-[#606E66] focus:border-[#F2EFE9]/45 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-bone shrink-0 rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    ثبت درخواست
                  </button>
                </div>
                {phoneError && <p className="text-xs text-red-300">{phoneError}</p>}
              </form>
            )}

            {phoneSubmitted && (
              <div className="flex items-center gap-1.5 rounded-xl border border-[#4CB75A]/30 bg-[#0E1E17] px-3 py-2 text-xs text-[#86EFAC]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>اطلاعات تماس و خدمت مدنظر شما ثبت شد.</span>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <div
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.currentTarget.scrollLeft -= e.deltaY;
              }
            }}
            className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#A8C8B4]/12 px-3 py-2"
          >
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                className="shrink-0 rounded-full border border-[#A8C8B4]/16 bg-[#0B1410] px-2.5 py-1 text-xs text-[#8D9B93] transition hover:border-[#F2EFE9]/40 hover:text-[#F2EFE9]"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-[#A8C8B4]/12 bg-[#060807] p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="سؤال دندانپزشکی خود را از لبخند یار بپرسید..."
              className="flex-1 rounded-xl border border-[#A8C8B4]/14 bg-[#0B1410] px-3 py-2 text-xs text-[#F2EFE9] placeholder:text-[#606E66] focus:border-[#F2EFE9]/40 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="ارسال پیام"
              className="btn-bone flex h-8 w-8 shrink-0 items-center justify-center rounded-xl disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="گفتگو با لبخندیار"
        className="group flex items-center gap-3 rounded-full border border-[#A8C8B4]/20 bg-[#080F0C]/95 py-2 pr-4 pl-2 text-[#F2EFE9] shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-md transition hover:border-[#F2EFE9]/40"
      >
        <span className="h-2 w-2 rounded-full bg-[#4CB75A] shadow-[0_0_8px_#4CB75A]" />
        <span className="text-xs font-semibold text-[#F2EFE9]">از لبخندیار بپرس</span>
        <img
          src="/images/labkhandyar-avatar-128.webp"
          alt="لبخندیار"
          className="h-9 w-9 rounded-full border border-[#A8C8B4]/20 object-cover"
        />
      </button>
    </div>
  );
};
