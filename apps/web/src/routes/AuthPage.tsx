import React, { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Lock, Mail, AlertCircle, BookOpen, ShieldCheck, ArrowRight, Eye, EyeOff, Sun, Moon } from 'lucide-react';
import { AvidaLogo } from '../components/AvidaLogo';
import { signInAdminAsync, useAdminAuth, useAdminTheme } from '../data/campaignStore';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAdminAuth();
  const { theme, toggleTheme } = useAdminTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (user) {
      navigate({ to: '/admin/campaign' });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await signInAdminAsync(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'نام کاربری یا رمز عبور درست نیست.');
      return;
    }
    navigate({ to: '/admin/campaign' });
  };

  return (
    <main
      className={`relative flex min-h-screen items-center justify-center bg-[#0C0D0C] px-4 py-12 transition-colors ${
        theme === 'light' ? 'admin-theme-light' : ''
      }`}
    >
      {/* Subtle luxury radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
        style={{
          background:
            'radial-gradient(45% 40% at 50% 25%, rgba(216, 190, 138, 0.12) 0%, transparent 70%), radial-gradient(35% 35% at 80% 80%, rgba(76, 183, 90, 0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <AvidaLogo size={34} />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#161816] px-3.5 py-1.5 text-xs font-bold text-[#EAD8B0] transition hover:border-[#EAD8B0]/50"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>تم تیره</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>تم روشن</span>
                </>
              )}
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#161816] px-3.5 py-1.5 text-xs font-medium text-[#D8CCBF] transition hover:border-[#EAD8B0]/40 hover:text-[#F5F0E6]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>وب‌سایت</span>
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] border border-[#EAD8B0]/20 bg-[#151715]/95 p-7 shadow-[0_32px_80px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-9">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EAD8B0]/35 bg-gradient-to-br from-[#EAD8B0]/20 to-[#EAD8B0]/5 text-[#EAD8B0] shadow-[0_0_28px_rgba(234,216,176,0.2)]">
              <Lock className="h-6 w-6" />
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#EAD8B0]/25 bg-black/40 px-3 py-1 text-[11px] font-semibold text-[#EAD8B0]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#4CB75A]" />
              <span>داشبورد اختصاصی مدیریت کلینیک آویدا</span>
            </span>
            <h1 className="mt-3 text-2xl font-bold text-[#F5F0E6]">ورود مدیران سیستم</h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#D8CCBF]/75">
              دسترسی به این بخش فقط برای مدیران تعریف‌شده مجاز است. امکان ثبت‌نام عمومی وجود ندارد.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="sign-in-email"
                className="mb-1.5 block text-xs font-medium text-[#EAD8B0]"
              >
                نام کاربری یا ایمیل مدیر
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3.5 right-3.5 h-4 w-4 text-[#EAD8B0]/60" />
                <input
                  id="sign-in-email"
                  type="text"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="superadmin@clinicavida.ir"
                  required
                  className="w-full rounded-2xl border border-white/12 bg-[#0E100E] py-3 pr-10 pl-4 text-left text-sm text-[#F5F0E6] placeholder:text-white/25 focus:border-[#EAD8B0] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sign-in-password"
                className="mb-1.5 block text-xs font-medium text-[#EAD8B0]"
              >
                رمز عبور
              </label>
              <div className="relative">
                <input
                  id="sign-in-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full rounded-2xl border border-white/12 bg-[#0E100E] py-3 pr-11 pl-4 text-left text-sm text-[#F5F0E6] placeholder:text-white/25 focus:border-[#EAD8B0] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
                  title={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[#EAD8B0]/65 transition hover:bg-white/5 hover:text-[#EAD8B0]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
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
              disabled={loading}
              className="btn-champagne mt-2 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold shadow-lg disabled:opacity-60"
            >
              <span>{loading ? 'در حال بررسی دسترسی...' : 'ورود به داشبورد مدیریت'}</span>
            </button>

            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#D8CCBF]/70">
              <span>پنل مدیریت یکپارچه آویدا</span>
              <a
                href="/manual/01-sign-in.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#EAD8B0] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>راهنمای مدیریت</span>
              </a>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
};
