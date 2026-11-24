import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { CheckCircle2, AlertCircle, MessageSquarePlus } from 'lucide-react';
import {
  normalizeIranPhone,
  submitPublicLead,
  TreatmentKey,
  useCampaignStore,
} from '../data/campaignStore';
import { formatFa } from './AnimatedCounter';

export const LeadForm: React.FC = () => {
  const { state, confirmedCount, remainingCapacity, isCapacityFull } = useCampaignStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [treatment, setTreatment] = useState<TreatmentKey | ''>('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<{ type: 'error' | 'info' | 'success'; message: string } | null>(null);

  const isExpired = !state.isActive || Date.now() >= new Date(state.endIso).getTime();

  const capacityBadge = isCapacityFull
    ? 'ظرفیت جشنواره تکمیل شده است'
    : confirmedCount > 0
    ? `ظرفیت باقی‌مانده: ${formatFa(remainingCapacity)} از ${formatFa(state.totalCapacity)} نفر`
    : `ظرفیت کل جشنواره: ${formatFa(state.totalCapacity)} نفر`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (isExpired) {
      setStatus({
        type: 'error',
        message: 'مهلت ثبت درخواست در جشنواره به پایان رسیده است.',
      });
      return;
    }

    if (isCapacityFull) {
      setStatus({
        type: 'error',
        message: 'ظرفیت ویژهٔ این جشنواره تکمیل شده است.',
      });
      return;
    }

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
        <h3 className="text-xl font-bold text-[#F5F0E6]">فرم ثبت درخواست مشاوره رایگان</h3>
        <span className="rounded-full bg-[#C81E32] px-3 py-1 text-xs font-bold text-white shadow">
          {capacityBadge}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[#D8CCBF]/85">
        ثبت این فرم به معنای رزرو قطعی نوبت یا ظرفیت نیست. کارشناسان کلینیک آویدا گرگان پس از بررسی
        با شما تماس می‌گیرند تا شرایط نقدی و اقساطی را توضیح دهند و پس از معاینه و تأیید کلینیک،
        رزرو شما نهایی شود.
      </p>

      {isCapacityFull || isExpired ? (
        <div className="mt-6 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-5 text-center text-sm font-bold text-amber-200">
          {isCapacityFull
            ? 'ظرفیت ویژهٔ ۵۱ نفری این جشنواره تکمیل شده است.'
            : 'مهلت ثبت درخواست در جشنواره به پایان رسیده است.'}
        </div>
      ) : (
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
              placeholder="نام و نام خانوادگی خود را وارد کنید"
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
              placeholder="09114845030"
              className="w-full rounded-2xl border border-[#EAD8B0]/25 bg-black/40 px-4 py-3 text-left text-sm text-[#F5F0E6] placeholder:text-white/30 focus:border-[#EAD8B0] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bf-treatment" className="mb-1.5 block text-xs font-medium text-[#F5F0E6]/90">
              درمان موردنظر جهت مشاوره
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
              با ثبت اطلاعات، با تماس کارشناسان کلینیک آویدا برای پیگیری این درخواست موافقم و{' '}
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
            <MessageSquarePlus className="h-4 w-4" />
            <span>ثبت درخواست مشاوره و تماس کارشناس</span>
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
      )}
    </form>
  );
};
