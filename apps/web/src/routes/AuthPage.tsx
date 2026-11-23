import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Lock, Mail, AlertCircle, Sparkles, BookOpen } from 'lucide-react';
import { useAdminAuth } from '../data/campaignStore';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, signIn } = useAdminAuth();
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('manual-admin@avidadental.ir');
  const [password, setPassword] = useState('AvidaManual#1405');
  const [error, setError] = useState('');

  if (user) {
    navigate({ to: '/admin/campaign' });
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (tab === 'signup') {
      setError('ثبت‌نام فقط حساب کاربر عادی می‌سازد. برای ورود مدیر از زبانه «ورود» استفاده کنید.');
      return;
    }
    const res = signIn(email, password);
    if (!res.ok) {
      setError(res.error || 'ایمیل یا رمز عبور درست نیست.');
      return;
    }
    navigate({ to: '/admin/campaign' });
  };

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <div className="luxury-glass rounded-3xl p-6 sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD8B0]/35 bg-black/40 px-3 py-1 text-xs font-semibold text-[#EAD8B0]">
            <Lock className="h-3.5 w-3.5" />
            پنل مدیریت کلینیک آویدا
          </span>
          <h1 className="mt-3 text-2xl font-bold text-[#F5F0E6]">ورود به حساب مدیریت کمپین</h1>
          <p className="mt-1 text-xs text-[#D8CCBF]/80">
            برای مدیریت لیدها، تبلیغات، گزارش قیف تبدیل و تنظیمات بلک فرایدی وارد شوید.
          </p>
        </div>

        {/* Tabs */}
        <div role="tablist" className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-black/40 p-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signin'}
            onClick={() => {
              setTab('signin');
              setError('');
            }}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              tab === 'signin'
                ? 'bg-[#EAD8B0] text-[#141712]'
                : 'text-[#D8CCBF] hover:text-white'
            }`}
          >
            ورود
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signup'}
            onClick={() => {
              setTab('signup');
              setError('');
            }}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              tab === 'signup'
                ? 'bg-[#EAD8B0] text-[#141712]'
                : 'text-[#D8CCBF] hover:text-white'
            }`}
          >
            ثبت‌نام
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="sign-in-email" className="mb-1.5 block text-xs font-medium text-[#F5F0E6]">
              ایمیل مدیر
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-3.5 right-3.5 h-4 w-4 text-[#EAD8B0]/60" />
              <input
                id="sign-in-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-2xl border border-[#EAD8B0]/25 bg-black/45 py-3 pr-10 pl-4 text-left text-sm text-[#F5F0E6] focus:border-[#EAD8B0] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sign-in-password" className="mb-1.5 block text-xs font-medium text-[#F5F0E6]">
              رمز عبور
            </label>
            <input
              id="sign-in-password"
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-2xl border border-[#EAD8B0]/25 bg-black/45 px-4 py-3 text-left text-sm text-[#F5F0E6] focus:border-[#EAD8B0] focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-red-400/40 bg-red-500/15 p-3 text-xs text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn-champagne flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold"
          >
            <span>ورود به پنل مدیریت</span>
          </button>

          <div className="flex items-center justify-between pt-2 text-[11px] text-[#D8CCBF]/75">
            <button
              type="button"
              onClick={() => {
                setEmail('manual-admin@avidadental.ir');
                setPassword('AvidaManual#1405');
              }}
              className="inline-flex items-center gap-1 text-[#EAD8B0] hover:underline"
            >
              <Sparkles className="h-3 w-3" />
              پر کردن اطلاعات مدیر آزمایشی
            </button>
            <a
              href="/manual/01-sign-in.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#D8CCBF] hover:text-white"
            >
              <BookOpen className="h-3 w-3" />
              راهنمای ورود
            </a>
          </div>
        </form>
      </div>
    </main>
  );
};
