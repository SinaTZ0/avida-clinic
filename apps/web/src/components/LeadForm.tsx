import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { CheckCircle2, AlertCircle, MessageSquarePlus } from 'lucide-react';
import {
  getActiveTrackedSource,
  normalizeIranPhone,
  submitPublicLead,
  TREATMENT_LABELS,
  TreatmentKey,
  useCampaignStore,
} from '../data/campaignStore';
import { formatFa } from './AnimatedCounter';
import { LuxurySelect } from './LuxurySelect';

export const LeadForm: React.FC = () => {
  const { state, remainingCapacity, isCapacityFull } = useCampaignStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [treatment, setTreatment] = useState<TreatmentKey | ''>('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<{ type: 'error' | 'info' | 'success'; message: string } | null>(null);

  const isExpired = !state.isActive || Date.now() >= new Date(state.endIso).getTime();

  const capacityBadge = isCapacityFull
    ? 'ظرفیت جشنواره تکمیل شده است'
    : `ظرفیت باقی‌مانده: ${formatFa(remainingCapacity)} از ${formatFa(state.totalCapacity)} نفر`;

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
        message: 'لطفاً نام، شماره موبایل معتبر (۰۹...)، نوع خدمت مدنظر و رضایت تماس را وارد کنید.',
      });
      return;
    }

    const sourceLabel = getActiveTrackedSource('ورود مستقیم وب‌سایت');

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
      className="border border-[#A8C8B4]/16 bg-[#09120E]/80 p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A8C8B4]/12 pb-4">
        <h3 className="text-xl font-bold text-[#F2EFE9]">فرم ثبت درخواست مشاوره رایگان</h3>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C8B4]/20 bg-[#0E1E17] px-3 py-1 text-xs font-semibold text-[#F2EFE9]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4CB75A]" />
          {capacityBadge}
        </span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[#8D9B93]">
        لطفاً نام، شماره تماس و نوع خدمت دندانپزشکی مدنظر خود را وارد کنید. کارشناسان کلینیک آویدا
        گرگان پس از بررسی با شما تماس می‌گیرند تا شرایط درمان و زمان معاینه را هماهنگ کنند.
      </p>

      {isCapacityFull || isExpired ? (
        <div className="mt-6 border border-[#A8C8B4]/20 bg-[#0E1E17] p-5 text-center text-sm font-bold text-[#F2EFE9]">
          {isCapacityFull
            ? 'ظرفیت ویژهٔ ۵۱ نفری این جشنواره تکمیل شده است.'
            : 'مهلت ثبت درخواست در جشنواره به پایان رسیده است.'}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="bf-fullName" className="mb-1.5 block text-xs font-medium text-[#8D9B93]">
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
              className="w-full rounded-xl border border-[#A8C8B4]/18 bg-[#060807] px-4 py-3 text-sm text-[#F2EFE9] placeholder:text-[#606E66] focus:border-[#F2EFE9]/50 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bf-phone" className="mb-1.5 block text-xs font-medium text-[#8D9B93]">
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
              className="w-full rounded-xl border border-[#A8C8B4]/18 bg-[#060807] px-4 py-3 text-left text-sm text-[#F2EFE9] placeholder:text-[#606E66] focus:border-[#F2EFE9]/50 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bf-treatment" className="mb-1.5 block text-xs font-medium text-[#F2EFE9]/90">
              نوع خدمت دندانپزشکی مدنظر شما
            </label>
            <LuxurySelect
              id="bf-treatment"
              size="md"
              value={treatment}
              onChange={(val) => setTreatment(val as TreatmentKey | '')}
              placeholder="نوع خدمت موردنظر را انتخاب کنید..."
              options={(Object.keys(TREATMENT_LABELS) as TreatmentKey[]).map((key) => ({
                value: key,
                label: TREATMENT_LABELS[key],
              }))}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#8D9B93]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#F2EFE9]/35 bg-black/40 accent-[#A8C8B4]"
            />
            <span>
              با ثبت اطلاعات، با تماس کارشناسان کلینیک آویدا برای پیگیری این درخواست موافقم و{' '}
              <Link to="/privacy" className="text-[#F2EFE9] underline underline-offset-4">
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
                  ? 'border-[#F2EFE9]/35 bg-black/40 text-[#F2EFE9]'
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
