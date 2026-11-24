import React, { useEffect, useRef, useState } from 'react';
import { X, Send, PhoneCall, CheckCircle2, Sparkles } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinic';
import { normalizeIranPhone, submitPublicLead } from '../data/campaignStore';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  askPhone?: boolean;
}

function getBotReply(input: string): { text: string; askPhone?: boolean } {
  const q = input.trim();

  if (q.includes('ایمپلنت') || q.includes('کاشت')) {
    return {
      text: 'در جشنواره بلک فرایدی کلینیک آویدا گرگان (۱ تا ۱۲ آذر ۱۴۰۵)، «پایه ایمپلنت» و «پایه ایمپلنت همراه با روکش» شامل ۲۰٪ تخفیف نقدی و ۱۰٪ تخفیف اقساطی است. نوع پایه و هزینه دقیق پس از معاینه مشخص می‌شود. مایلید شماره موبایل خود را ثبت کنید تا همکاران مشاوره با شما تماس بگیرند؟',
      askPhone: true,
    };
  }
  if (q.includes('لمینت') || q.includes('لمینیت') || q.includes('زیبایی') || q.includes('لبخند')) {
    return {
      text: 'لمینیت دندان در جشنواره بلک فرایدی شامل ۲۵٪ تخفیف نقدی و ۱۵٪ تخفیف اقساطی است. مناسب بودن لمینیت پس از بررسی سلامت لثه و مینا در جلسه معاینه مشخص می‌شود. برای هماهنگی مشاوره می‌توانید شماره تماس خود را وارد کنید.',
      askPhone: true,
    };
  }
  if (q.includes('نوبت') || q.includes('رزرو') || q.includes('مشاوره') || q.includes('تماس')) {
    return {
      text: 'برای ثبت درخواست مشاوره در جشنواره ۵۱ نفری بلک فرایدی، شماره موبایل خود را در کادر پایین بنویسید. ثبت شماره به معنای رزرو قطعی نیست و پس از تماس کارشناسان کلینیک آویدا و هماهنگی معاینه، رزرو شما نهایی می‌شود.',
      askPhone: true,
    };
  }
  if (q.includes('ساعت') || q.includes('آدرس') || q.includes('کجا') || q.includes('گرگان')) {
    return {
      text: `نشانی کلینیک: ${CLINIC_INFO.address}. ساعات کاری: ${CLINIC_INFO.hoursLabel}. تلفن ثابت: ${CLINIC_INFO.landlineDisplay} و موبایل: ${CLINIC_INFO.mobileDisplay}. اگر مایلید همکاران ما با شما تماس بگیرند، شماره‌تان را اینجا ثبت کنید.`,
      askPhone: true,
    };
  }
  if (q.includes('درد') || q.includes('اورژانس') || q.includes('خونریزی')) {
    return {
      text: `در صورت درد شدید یا موارد فوری، لطفاً مستقیماً با شماره ${CLINIC_INFO.landlineDisplay} یا ${CLINIC_INFO.mobileDisplay} تماس بگیرید تا راهنمایی شوید.`,
    };
  }

  return {
    text: 'در جشنواره بلک فرایدی و روز مادر آویدا (۱ تا ۱۲ آذر ۱۴۰۵)، لمینیت با ۲۵٪ تخفیف نقدی (۱۵٪ اقساطی) و ایمپلنت با ۲۰٪ تخفیف نقدی (۱۰٪ اقساطی) ارائه می‌شود. اگر شماره موبایل خود را ثبت کنید، کارشناسان مشاوره کلینیک با شما تماس می‌گیرند.',
    askPhone: true,
  };
}

const QUICK_PROMPTS = [
  'شرایط تخفیف ایمپلنت؟',
  'تخفیف لمینیت بلک فرایدی؟',
  'ثبت درخواست مشاوره',
];

export const LabkhandyarChat: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'سلام! من لبخند یار هستم، دستیار هوشمند کلینیک دندانپزشکی آویدا گرگان. درباره شرایط جشنواره بلک فرایدی یا درمان‌های ایمپلنت و زیبایی سؤالی دارید؟ می‌توانم درخواست تماس مشاوره را هم برایتان ثبت کنم.',
    },
  ]);
  const [input, setInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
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
  }, [messages, open, phoneSubmitted]);

  const sendQuestion = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = getBotReply(trimmed);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      askPhone: reply.askPhone,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError('');
    const normalized = normalizeIranPhone(phoneInput);
    if (!/^09\d{9}$/.test(normalized)) {
      setPhoneError('لطفاً یک شماره موبایل معتبر (مثلاً ۰۹۱۱۴۸۴۵۰۳۰) وارد کنید.');
      return;
    }

    const res = submitPublicLead({
      fullName: 'متقاضی مشاوره (لبخند یار)',
      phone: normalized,
      treatment: 'both',
      source: 'چت‌بات لبخند یار',
    });

    setPhoneSubmitted(true);
    setMessages((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        sender: 'bot',
        text: res.ok
          ? `شماره ${phoneInput} برای درخواست مشاوره ثبت شد. ثبت شماره به معنای رزرو قطعی نیست؛ کارشناسان کلینیک آویدا گرگان پس از بررسی برای هماهنگی معاینه با شما تماس می‌گیرند.`
          : res.message,
      },
    ]);
    setPhoneInput('');
  };

  const showPhoneBox = messages.some((m) => m.askPhone) && !phoneSubmitted;

  return (
    <div className="fixed bottom-5 left-5 z-40">
      {open && (
        <div
          role="dialog"
          aria-label="گفتگو با لبخند یار"
          className="animate-modal-in luxury-glass mb-3 flex h-[470px] w-[min(365px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl"
        >
          <div className="flex items-center justify-between border-b border-[#EAD8B0]/15 bg-black/35 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <img
                  src="/images/labkhandyar-avatar-128.webp"
                  alt="لبخند یار"
                  className="h-9 w-9 rounded-full border border-[#EAD8B0]/40 object-cover"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#141712] bg-[#4CB75A]" />
              </div>
              <div>
                <div className="flex items-center gap-1 text-sm font-bold text-[#F5F0E6]">
                  <span>لبخند یار</span>
                  <Sparkles className="h-3.5 w-3.5 text-[#EAD8B0]" />
                </div>
                <div className="text-xs text-[#EAD8B0]">راهنمای مشاوره کلینیک آویدا گرگان</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="بستن گفتگو"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-white/75 transition hover:bg-white/15 hover:text-white"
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
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                    msg.sender === 'user'
                      ? 'rounded-tr-sm bg-[#2D6A3E] font-medium text-white'
                      : 'rounded-tl-sm border border-[#EAD8B0]/20 bg-black/45 text-[#F5F0E6]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {showPhoneBox && (
              <form
                onSubmit={handlePhoneSubmit}
                className="rounded-2xl border border-[#EAD8B0]/35 bg-black/50 p-3"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#EAD8B0]">
                  <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
                  <span>ثبت شماره جهت تماس کارشناس مشاوره</span>
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="09114845030"
                    className="w-full rounded-xl border border-[#EAD8B0]/25 bg-black/40 px-3 py-2 text-left text-xs text-white placeholder:text-white/30 focus:border-[#EAD8B0] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-champagne shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold"
                  >
                    ثبت
                  </button>
                </div>
                {phoneError && <p className="mt-1.5 text-xs text-red-300">{phoneError}</p>}
              </form>
            )}

            {phoneSubmitted && (
              <div className="flex items-center gap-1.5 rounded-xl border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-3 py-2 text-xs text-[#A9E0B2]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>درخواست تماس مشاوره ثبت شد.</span>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 px-3 py-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                className="shrink-0 rounded-full border border-[#EAD8B0]/25 bg-black/35 px-2.5 py-1 text-xs text-[#EAD8B0] transition hover:border-[#EAD8B0]/60 hover:bg-[#EAD8B0]/15"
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
            className="flex items-center gap-2 border-t border-white/10 bg-black/40 p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="سؤال خود را از لبخندیار بپرسید..."
              className="flex-1 rounded-xl border border-white/12 bg-black/45 px-3 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#EAD8B0] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="ارسال پیام"
              className="btn-champagne flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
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
        className="luxury-glass group flex items-center gap-3 rounded-full py-2 pr-3.5 pl-2 text-[#F5F0E6] transition-all hover:-translate-y-0.5 hover:border-[#EAD8B0]/60"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#4CB75A] shadow-[0_0_8px_#4CB75A]" />
        <span className="text-xs font-semibold text-[#F5F0E6]">از لبخندیار بپرس</span>
        <img
          src="/images/labkhandyar-avatar-128.webp"
          alt="لبخندیار"
          className="h-10 w-10 rounded-full object-cover drop-shadow-[0_0_12px_rgba(76,183,90,0.45)]"
        />
      </button>
    </div>
  );
};
