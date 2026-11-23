import React, { useEffect, useRef, useState } from 'react';
import { X, Send, PhoneCall, CheckCircle2, Sparkles } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinic';
import { submitPublicLead } from '../data/campaignStore';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  askPhone?: boolean;
}

function normalizePhone(value: string): string {
  let digits = value
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[\s()-]/g, '');
  if (digits.startsWith('+98')) digits = '0' + digits.slice(3);
  else if (digits.startsWith('0098')) digits = '0' + digits.slice(4);
  return digits;
}

function getBotReply(input: string): { text: string; askPhone?: boolean } {
  const q = input.trim();

  if (q.includes('ایمپلنت') || q.includes('کاشت')) {
    return {
      text: 'در جشنواره بلک فرایدی آویدا، پایه ایمپلنت و ایمپلنت با روکش شامل ۲۰٪ تخفیف نقدی و ۱۰٪ تخفیف اقساطی است. هزینه دقیق پس از معاینه رایگان مشخص می‌شود. مایلید شماره تماس خود را ثبت کنید تا همکاران کال‌سنتر برای رزرو نوبت رایگان با شما تماس بگیرند؟',
      askPhone: true,
    };
  }
  if (q.includes('لمینت') || q.includes('لمینیت') || q.includes('زیبایی') || q.includes('لبخند')) {
    return {
      text: 'لمینیت دندان در جشنواره بلک فرایدی دارای بیشترین تخفیف یعنی ۲۵٪ نقدی و ۱۵٪ اقساطی است. برای بررسی فرم دندان‌ها و رزرو معاینه رایگان، شماره تماس‌تان را وارد کنید تا همکاران کال‌سنتر با شما هماهنگ کنند.',
      askPhone: true,
    };
  }
  if (q.includes('نوبت') || q.includes('رزرو') || q.includes('مشاوره') || q.includes('تماس')) {
    return {
      text: 'با کمال میل! برای رزرو نوبت مشاوره رایگان و استفاده از ظرفیت ۵۱ نفری بلک فرایدی، شماره موبایل خود را پایین وارد کنید تا همکاران کال‌سنتر آویدا در اولین فرصت با شما تماس بگیرند.',
      askPhone: true,
    };
  }
  if (q.includes('ساعت') || q.includes('آدرس') || q.includes('کجا')) {
    return {
      text: `کلینیک آویدا ${CLINIC_INFO.hoursLabel} آماده پاسخگویی است. شماره تماس مستقیم: ${CLINIC_INFO.phoneDisplay}. اگر مایلید همکاران ما با شما تماس بگیرند، شماره‌تان را اینجا ثبت کنید.`,
      askPhone: true,
    };
  }
  if (q.includes('درد') || q.includes('اورژانس') || q.includes('خونریزی')) {
    return {
      text: `در صورت درد شدید یا موارد اورژانسی، لطفاً همین الان با شماره ${CLINIC_INFO.phoneDisplay} تماس بگیرید تا در اولین زمان ممکن معاینه شوید.`,
    };
  }

  return {
    text: 'ممنون از پیام شما! در حال حاضر جشنواره بلک فرایدی آویدا با تا ۲۵٪ تخفیف لمینیت و ۲۰٪ تخفیف ایمپلنت فعال است. اگر شماره تماس خود را بگذارید، همکاران کال‌سنتر ما برای مشاوره رایگان و رزرو نوبت با شما تماس می‌گیرند.',
    askPhone: true,
  };
}

const QUICK_PROMPTS = [
  'تخفیف ایمپلنت چقدر است؟',
  'شرایط لمینیت بلک فرایدی؟',
  'رزرو نوبت مشاوره رایگان',
];

export const LabkhandyarChat: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'سلام! من لبخند یار هستم، دستیار هوشمند کلینیک آویدا. درباره تخفیف‌های بلک فرایدی یا درمان‌ها سؤالی دارید؟ می‌توانم همین‌جا شما را به کال‌سنتر برای رزرو نوبت رایگان متصل کنم.',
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
    const normalized = normalizePhone(phoneInput);
    if (!/^09\d{9}$/.test(normalized)) {
      setPhoneError('لطفاً یک شماره موبایل معتبر (مثلاً ۰۹۱۲۱۲۳۴۵۶۷) وارد کنید.');
      return;
    }

    const res = submitPublicLead({
      fullName: 'متقاضی لبخند یار',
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
          ? `شماره ${phoneInput} با موفقیت در سامانه ثبت شد! همکاران کال‌سنتر آویدا در اولین فرصت برای هماهنگی نوبت معاینه رایگان با شما تماس می‌گیرند.`
          : res.message,
      },
    ]);
    setPhoneInput('');
  };

  const showPhoneBox = messages.some((m) => m.askPhone) && !phoneSubmitted;

  return (
    <div className="fixed bottom-5 left-5 z-40">
      {/* Chat Window */}
      {open && (
        <div
          role="dialog"
          aria-label="گفتگو با لبخند یار"
          className="animate-modal-in luxury-glass mb-3 flex h-[470px] w-[min(365px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl"
        >
          {/* Header */}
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
                <div className="text-[10px] text-[#EAD8B0]">دستیار هوشمند و رزرو نوبت آویدا</div>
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

          {/* Messages */}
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

            {/* Inline Call Center Phone Capture */}
            {showPhoneBox && (
              <form
                onSubmit={handlePhoneSubmit}
                className="rounded-2xl border border-[#EAD8B0]/35 bg-black/50 p-3"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#EAD8B0]">
                  <PhoneCall className="h-3.5 w-3.5 text-[#4CB75A]" />
                  <span>اتصال به کال‌سنتر برای رزرو نوبت رایگان</span>
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="09121234567"
                    className="w-full rounded-xl border border-[#EAD8B0]/25 bg-black/40 px-3 py-2 text-left text-xs text-white placeholder:text-white/30 focus:border-[#EAD8B0] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-champagne shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold"
                  >
                    ثبت
                  </button>
                </div>
                {phoneError && <p className="mt-1.5 text-[10px] text-red-300">{phoneError}</p>}
              </form>
            )}

            {phoneSubmitted && (
              <div className="flex items-center gap-1.5 rounded-xl border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-3 py-2 text-[11px] text-[#A9E0B2]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>درخواست تماس با کال‌سنتر ثبت شد.</span>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 px-3 py-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                className="shrink-0 rounded-full border border-[#EAD8B0]/25 bg-black/35 px-2.5 py-1 text-[10px] text-[#EAD8B0] transition hover:border-[#EAD8B0]/60 hover:bg-[#EAD8B0]/15"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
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

      {/* Floating Launcher Pill (matches bottom-left pill in screenshot 2!) */}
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
