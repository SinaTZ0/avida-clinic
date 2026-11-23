import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { CheckCircle2, AlertCircle, Calendar } from 'lucide-react';
import {
  normalizeIranPhone,
  submitPublicLead,
  TreatmentKey,
  useCampaignStore,
} from '../data/campaignStore';
import { AnimatedCounter } from './AnimatedCounter';

export const LeadForm: React.FC = () => {
  const { remainingCapacity } = useCampaignStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [treatment, setTreatment] = useState<TreatmentKey | ''>('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<{ type: 'error' | 'info' | 'success'; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    const normalized = normalizeIranPhone(phone);
    if (!fullName.trim() || !/^09\d{9}$/.test(normalized) || !treatment || !consent) {
      setStatus({
        type: 'error',
        message: 'لطفاً نام، شماره موبایل معتبر (۰۹...)، درمان موردنظر و رضایت تماس را وارد کنید.',
      });
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source');
    const utmMedium = params.get('utm_medium');
    const sourceLabel = utmSource ? `${utmSource}${utmMedium ? ` / ${utmMedium}` : ''}` : 'ورود مستقیم';

    const res = submitPublicLead({
      fullName: fullName.trim(),
      phone: normalized,
      treatment,
      source: sourceLabel,
    });

    if (!res.ok) {
      setStatus({
        type: res.duplicate ? 'info' : 'error',
        message: res.message,
      });
      return;
    }

    setFullName('');
    setPhone('');
    setTreatment('');
    setConsent(false);
    setStatus({
      type: 'success',
      message: res.message,
    });
  };

  return (
    <form
      id="campaign-lead-form"
      onSubmit={handleSubmit}
      noValidate
      className="luxury-glass rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold text-[#F5F0E6]">رزرو نوبت معاینه و مشاوره رایگان</h3>
        <span className="rounded-full bg-[#C81E32] px-3 py-1 text-[11px] font-bold text-white shadow">
          ظرفیت باقی‌مانده: <AnimatedCounter value={remainingCapacity} durationMs={900} /> نفر
        </span>
      </div>
      <p className="mt-1.5 text-xs text-[#D8CCBF]/80">
        اطلاعات خود را وارد کنید تا همکاران کال‌سنتر شرایط نقدی و اقساطی را توضیح دهند.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="bf-fullName" className="mb-1.5 block text-xs font-medium text-[#F5F0E6]/90">
            نام و نام خانوادگی
          </label>
          <input
            id="bf-fullName"
            name="fullName"
            type="text"
            maxLength={100}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="مثلاً سارا محمدی"
            className="w-full rounded-2xl border border-[#EAD8B0]/25 bg-black/40 px-4 py-3 text-sm text-[#F5F0E6] placeholder:text-white/30 focus:border-[#EAD8B0] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="bf-phone" className="mb-1.5 block text-xs font-medium text-[#F5F0E6]/90">
            شماره موبایل
          </label>
          <input
            id="bf-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09121234567"
            className="w-full rounded-2xl border border-[#EAD8B0]/25 bg-black/40 px-4 py-3 text-left text-sm text-[#F5F0E6] placeholder:text-white/30 focus:border-[#EAD8B0] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="bf-treatment" className="mb-1.5 block text-xs font-medium text-[#F5F0E6]/90">
            نوع نوبت و درمان موردنظر
          </label>
          <select
            id="bf-treatment"
            name="treatment"
            value={treatment}
            onChange={(e) => setTreatment(e.target.value as TreatmentKey | '')}
            className="w-full rounded-2xl border border-[#EAD8B0]/25 bg-[#121613] px-4 py-3 text-sm text-[#F5F0E6] focus:border-[#EAD8B0] focus:outline-none"
          >
            <option value="">انتخاب درمان...</option>
            <option value="laminate">لمینیت دندان (۲۵٪ نقدی / ۱۵٪ اقساطی)</option>
            <option value="implant-base">پایه ایمپلنت (۲۰٪ نقدی / ۱۰٪ اقساطی)</option>
            <option value="implant-crown">پایه ایمپلنت همراه با روکش (۲۰٪ نقدی / ۱۰٪ اقساطی)</option>
            <option value="both">مشاوره هم‌زمان ایمپلنت و لمینیت</option>
          </select>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#D8CCBF]">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[#EAD8B0]/35 bg-black/40 accent-[#D8BE8A]"
          />
          <span>
            با ثبت اطلاعات، با تماس کارشناسان آویدا برای پیگیری این درخواست موافقم و{' '}
            <Link to="/privacy" className="text-[#EAD8B0] underline underline-offset-4">
              سیاست حریم خصوصی
            </Link>{' '}
            را مطالعه کرده‌ام.
          </span>
        </label>

        <button
          type="submit"
          className="btn-champagne flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold"
        >
          <Calendar className="h-4 w-4" />
          <span>ثبت شماره تماس و دریافت مشاوره رایگان</span>
        </button>

        {status && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-start gap-2 rounded-2xl border p-3.5 text-xs leading-relaxed ${
              status.type === 'success'
                ? 'border-[#4CB75A]/45 bg-[#4CB75A]/15 text-[#A9E0B2]'
                : status.type === 'info'
                ? 'border-[#EAD8B0]/35 bg-black/40 text-[#F5F0E6]'
                : 'border-red-400/35 bg-red-500/15 text-red-200'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4CB75A]" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{status.message}</span>
          </div>
        )}
      </div>
    </form>
  );
};
