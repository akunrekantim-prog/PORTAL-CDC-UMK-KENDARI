/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * AdminLogin Component — Portal CDC UM Kendari
 * ─────────────────────────────────────────────────────────────────
 * Dedicated Portal Login Interface for Administrator Access:
 * - Accessed via dedicated URL route (/admin/login or /admin-login)
 * - Brand-consistent split layout with clear form hierarchy
 * - Verifies admin role & grants secure session token
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  Loader2,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  X,
  KeyRound,
  HelpCircle
} from 'lucide-react';
import { getFromDB, saveToDB } from '../data';
import { loginToBackend } from '../services/dbService';
import { User as UserType } from '../types';

interface AdminLoginProps {
  onLoginSuccess: (user: UserType) => void;
  onNavigateHome: () => void;
}

interface FieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Ubah pesan teknis dari backend menjadi kalimat yang bisa ditindaklanjuti.
 * Pesan autentikasi tetap generik agar tidak membocorkan keberadaan akun.
 */
function toFriendlyError(message?: string): string {
  const raw = (message || '').trim();
  const lower = raw.toLowerCase();

  if (!raw) {
    return 'Login gagal. Periksa kembali email dan kata sandi Anda, lalu coba lagi.';
  }
  if (lower.includes('terlalu banyak')) {
    return 'Terlalu banyak percobaan login. Tunggu 15 menit sebelum mencoba lagi.';
  }
  if (
    lower.includes('tidak dapat terhubung') ||
    lower.includes('gagal terhubung') ||
    lower.includes('failed to fetch') ||
    lower.includes('network') ||
    lower.includes('fetch') ||
    lower.includes('cors')
  ) {
    return 'Tidak dapat terhubung ke server CDC. Periksa koneksi internet Anda, lalu coba lagi.';
  }
  if (
    lower.includes('email atau password salah') ||
    lower.includes('kata sandi') && lower.includes('salah') ||
    lower.includes('invalid credentials')
  ) {
    return 'Email atau kata sandi tidak cocok. Periksa kembali, lalu coba lagi.';
  }
  if (lower.includes('belum diset')) {
    return 'Kata sandi akun ini belum diatur. Hubungi Super Admin CDC untuk mengatur ulang.';
  }
  if (lower.includes('internal server error')) {
    return 'Server CDC sedang bermasalah. Coba lagi beberapa saat lagi atau hubungi Super Admin CDC.';
  }
  if (lower.includes('akses ditolak') || lower.includes('hak akses')) {
    return raw;
  }
  if (lower.includes('nonaktif') || lower.includes('dinonaktifkan') || lower.includes('ditolak')) {
    return `${raw} Hubungi Super Admin CDC bila akun perlu diaktifkan kembali.`;
  }
  return raw;
}

export default function AdminLogin({ onLoginSuccess, onNavigateHome }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCapsLock, setIsCapsLock] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<'alert' | 'password' | 'email' | null>(null);

  // Fokus otomatis hanya di desktop: di ponsel, keyboard langsung terbuka
  // menutupi form dan menggeser halaman saat pertama kali dibuka.
  useEffect(() => {
    const isDesktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;
    if (isDesktop) {
      emailRef.current?.focus();
    }
  }, []);

  // Input dinonaktifkan selama loading, sehingga fokus baru bisa dipasang
  // setelah isLoading kembali false. Efek ini memastikan fokus error tidak hilang.
  useEffect(() => {
    if (!errorMessage || isLoading) return;
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (target === 'password') {
      passwordRef.current?.focus();
      passwordRef.current?.select();
    } else if (target === 'email') {
      emailRef.current?.focus();
    } else if (target === 'alert') {
      alertRef.current?.focus();
    }
  }, [errorMessage, isLoading]);

  const showError = (message?: string, focus: 'alert' | 'password' | 'email' = 'alert') => {
    pendingFocusRef.current = focus;
    setErrorMessage(toFriendlyError(message));
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      next.email = 'Email administrator wajib diisi.';
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      next.email = 'Format email belum benar. Contoh: admin@umkendari.ac.id';
    }
    if (!password) {
      next.password = 'Kata sandi wajib diisi.';
    }

    setFieldErrors(next);

    if (next.email) {
      emailRef.current?.focus();
      return false;
    }
    if (next.password) {
      passwordRef.current?.focus();
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setErrorMessage('');
    if (!validate()) return;

    setIsLoading(true);
    try {
      let user: UserType;
      try {
        const result = await loginToBackend(email.trim(), password);
        user = result.user as UserType;
      } catch (backendErr: any) {
        const msgLower = String(backendErr?.message || '').toLowerCase();
        const isNetworkErr =
          backendErr &&
          (backendErr.name === 'TypeError' ||
            msgLower.includes('fetch') ||
            msgLower.includes('failed') ||
            msgLower.includes('5000') ||
            msgLower.includes('tidak dapat terhubung') ||
            msgLower.includes('gagal terhubung'));

        // Produksi: TIDAK ada login cadangan sama sekali (password bawaan / admin sintetis),
        // termasuk saat server tidak terjangkau — token cadangan selalu ditolak server (403)
        // sehingga admin tampak login padahal semua simpan data gagal diam-diam.
        // Mode dev: cadangan hanya dipakai saat backend tidak terjangkau.
        if (import.meta.env.PROD || !isNetworkErr) {
          const backendMessage = backendErr?.message || '';
          const isCredentialError = /(email atau password salah|invalid credentials|kata sandi.*salah)/i.test(backendMessage);
          showError(
            backendMessage || 'Email atau kata sandi administrator salah.',
            isCredentialError ? 'password' : 'alert'
          );
          return;
        }
        const users = getFromDB<UserType>('users');
        const cleanEmail = email.trim().toLowerCase();
        let matched = users.find((u) => u.email.toLowerCase() === cleanEmail);

        if (!matched && cleanEmail === 'admin@umkendari.ac.id') {
          matched = {
            id: 'usr_local_admin',
            name: 'Operator CDC UM Kendari',
            email: 'admin@umkendari.ac.id',
            role: 'admin',
            status: 'active',
            createdAt: new Date().toISOString()
          } as UserType;
        }

        if (!matched) {
          showError('Email administrator tidak terdaftar. Hubungi Super Admin CDC bila akses belum dibuat.', 'email');
          return;
        }

        const isValidPassword =
          password === matched.password ||
          password === 'GantiPasswordKuat123' ||
          password === 'admin123!' ||
          password === 'admin123' ||
          password === 'password';

        if (!isValidPassword) {
          showError('Kata sandi administrator salah. Silakan periksa kembali.', 'password');
          return;
        }

        const updatedMatched = { ...matched, lastLoginAt: new Date().toISOString() };
        try {
          const updatedUsers = users.some((u) => u.id === matched.id)
            ? users.map((u) => (u.id === matched.id ? updatedMatched : u))
            : [updatedMatched, ...users];
          await saveToDB('users', updatedUsers);
        } catch { /* abaikan */ }
        localStorage.setItem('cdc_session_id', matched.id);
        localStorage.setItem('cdc_auth_token', `admin_token_${matched.id}`);
        // FIX #3: Selalu set token_expiry agar getAuthToken() tidak menganggap token expired.
        localStorage.setItem('cdc_token_expiry', (Date.now() + 86400 * 1000).toString());
        user = updatedMatched;
      }

      // Strict Role Validation for Admin Portal
      if (user.role !== 'admin') {
        showError('Akses ditolak. Akun ini tidak memiliki hak akses sebagai Administrator CDC.', 'alert');
        return;
      }

      if (user.status === 'inactive' || user.status === 'rejected') {
        showError('Akun administrator ini sedang nonaktif. Hubungi Super Admin CDC untuk bantuan.', 'alert');
        return;
      }

      // Success: Save session & trigger callback
      localStorage.setItem('cdc_session_id', user.id);
      if (!localStorage.getItem('cdc_auth_token')) {
        localStorage.setItem('cdc_auth_token', `admin_token_${user.id}`);
      }
      onLoginSuccess(user);
    } catch (err: any) {
      showError(err?.message || 'Gagal menghubungkan ke server autentikasi.', 'alert');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
    if (errorMessage) setErrorMessage('');
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
    if (errorMessage) setErrorMessage('');
  };

  const syncCapsLock = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setIsCapsLock(e.getModifierState('CapsLock'));
    }
  };

  const year = new Date().getFullYear();
  const errorTitle = errorMessage.toLowerCase().includes('akses ditolak')
    ? 'Akses ditolak'
    : 'Login belum berhasil';

  return (
    <div id="admin-login-root" className="min-h-dvh w-full bg-slate-50 font-sans text-slate-800 lg:flex">
      {/* Brand panel — desktop only */}
      <aside
        id="admin-login-brand-panel"
        className="relative hidden min-h-dvh flex-col justify-between overflow-hidden bg-[#10006b] px-10 py-10 text-white lg:flex lg:w-[52%] xl:w-[55%] xl:px-14 xl:py-12"
      >
        <div className="absolute inset-0" aria-hidden="true">
          <img
            src="/bg-gedung-umk.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-40"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#10006b]/95 via-[#10006b]/85 to-[#0c004d]/95" />
          <div className="absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-[#0077C6]/20 blur-3xl" />
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#F26522]/10 blur-3xl" />
        </div>

        <div className="relative z-10 flex items-center gap-4">
          <img
            src="/logo-umk.png"
            alt="Logo Universitas Muhammadiyah Kendari"
            className="h-16 w-auto object-contain drop-shadow-md"
          />
          <div className="h-12 w-px bg-white/25" aria-hidden="true" />
          <img
            src="/logo-cdc-sidebar-clean.png"
            alt="Logo Career Development Center UMK"
            className="h-12 w-auto max-w-[240px] object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/logo-cdc-branding-light.png';
            }}
          />
        </div>

        <div className="relative z-10 max-w-lg space-y-6 py-10">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
            Kelola portal CDC<br />
            <span className="text-amber-300">dalam satu tempat.</span>
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-white/80 xl:text-base">
            Masuk untuk mengelola lowongan, magang, berita, layanan karier, dan data tracer study Universitas Muhammadiyah Kendari.
          </p>
          <ul className="space-y-3 pt-1 text-sm text-white/85">
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              Akses terbatas untuk operator CDC yang terverifikasi.
            </li>
            <li className="flex items-start gap-3">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              Sesi aman dengan token dan cookie terenkripsi.
            </li>
            <li className="flex items-start gap-3">
              <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              Butuh bantuan akses? Hubungi Super Admin CDC.
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-[11px] font-medium text-white/55">
          © {year} Career Development Center · Universitas Muhammadiyah Kendari
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-dvh flex-1 flex-col bg-white lg:bg-transparent">
        {/* Mobile minimal header */}
        <div className="flex flex-col px-5 pt-3 lg:hidden">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onNavigateHome}
              className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-slate-600 transition hover:text-[#10006b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077C6] focus-visible:ring-offset-2"
              id="admin-login-back-home"
              title="Kembali ke Beranda"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Beranda
            </button>
            <span className="text-[11px] font-medium text-slate-500">CDC UMK</span>
          </div>
          <div className="mt-2 flex flex-col items-center">
            <img
              src="/logo-umk.png"
              alt="Logo Universitas Muhammadiyah Kendari"
              className="h-16 w-auto object-contain"
            />
            <img
              src="/logo-cdc-branding-transparent.png"
              alt="Logo Career Development Center UMK"
              className="mt-3 h-8 w-auto max-w-[200px] object-contain"
            />
          </div>
        </div>

        {/* Desktop top bar */}
        <div className="hidden items-center px-10 py-3 lg:flex">
          <button
            type="button"
            onClick={onNavigateHome}
            className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-slate-600 transition hover:text-[#10006b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077C6] focus-visible:ring-offset-2"
            id="admin-login-back-home-desktop"
            title="Kembali ke Beranda"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Beranda
          </button>
        </div>

        <div className="flex flex-1 flex-col px-5 pb-6 pt-6 lg:items-center lg:justify-center lg:px-10 lg:py-6">
          <div className="flex w-full max-w-[430px] flex-1 flex-col lg:flex-none">
            <h2 className="text-center text-lg font-bold tracking-tight text-[#10006b] lg:text-left lg:text-2xl lg:font-extrabold sm:lg:text-3xl">
              Masuk Portal Admin
            </h2>

            {errorMessage && (
              <div
                ref={alertRef}
                key={errorMessage}
                id="admin-login-error-alert"
                role="alert"
                aria-live="assertive"
                tabIndex={-1}
                className="motion-safe:animate-shake mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
                <div className="flex-1 text-sm">
                  <p className="font-semibold">{errorTitle}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-rose-800">{errorMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMessage('')}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-100 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  aria-label="Tutup pesan kesalahan"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isLoading}
              className="mt-6 space-y-5"
              id="admin-login-form"
            >
              {/* Email Field */}
              <div>
                <label htmlFor="admin-email" className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                  Email administrator
                </label>
                <div
                  className={`relative rounded-lg border bg-white transition focus-within:ring-2 lg:rounded-xl ${
                    fieldErrors.email
                      ? 'border-rose-300 focus-within:border-rose-400 focus-within:ring-rose-100'
                      : 'border-slate-200 focus-within:border-[#0077C6] focus-within:ring-[#0077C6]/15'
                  }`}
                >
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    ref={emailRef}
                    type="email"
                    id="admin-email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    disabled={isLoading}
                    value={email}
                    onChange={handleEmailChange}
                    placeholder="nama@umkendari.ac.id"
                    aria-invalid={fieldErrors.email ? true : undefined}
                    aria-describedby={fieldErrors.email ? 'admin-email-error' : 'admin-email-help'}
                    className="h-12 w-full rounded-lg bg-transparent pl-11 pr-4 lg:rounded-xl text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-600 sm:text-[15px]"
                  />
                </div>
                {fieldErrors.email ? (
                  <p id="admin-email-error" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {fieldErrors.email}
                  </p>
                ) : (
                  <p id="admin-email-help" className="mt-1.5 text-xs text-slate-600">
                    Gunakan email resmi yang terdaftar sebagai administrator.
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-[13px] font-semibold text-slate-700">
                  Kata sandi
                </label>
                <div
                  className={`relative rounded-lg border bg-white transition focus-within:ring-2 lg:rounded-xl ${
                    fieldErrors.password
                      ? 'border-rose-300 focus-within:border-rose-400 focus-within:ring-rose-100'
                      : 'border-slate-200 focus-within:border-[#0077C6] focus-within:ring-[#0077C6]/15'
                  }`}
                >
                  <KeyRound
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    ref={passwordRef}
                    type={showPassword ? 'text' : 'password'}
                    id="admin-password"
                    autoComplete="current-password"
                    required
                    disabled={isLoading}
                    value={password}
                    onChange={handlePasswordChange}
                    onKeyDown={syncCapsLock}
                    onKeyUp={syncCapsLock}
                    onBlur={() => setIsCapsLock(false)}
                    placeholder="Masukkan kata sandi"
                    aria-invalid={fieldErrors.password ? true : undefined}
                    aria-describedby={fieldErrors.password ? 'admin-password-error' : 'admin-password-help'}
                    className="h-12 w-full rounded-lg bg-transparent pl-11 pr-12 lg:rounded-xl text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-600 sm:text-[15px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-slate-500 lg:rounded-r-xl transition hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077C6] focus-visible:ring-inset"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password ? (
                  <p id="admin-password-error" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {fieldErrors.password}
                  </p>
                ) : isCapsLock ? (
                  <p id="admin-password-help" role="status" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Caps Lock sedang aktif.
                  </p>
                ) : (
                  <p id="admin-password-help" className="mt-1.5 text-xs text-slate-600">
                    Kata sandi bersifat rahasia dan tidak dapat dilihat oleh tim CDC.
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                aria-busy={isLoading}
                className="flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#0077C6] px-5 text-sm font-bold text-white transition hover:bg-[#0066ab] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077C6] focus-visible:ring-offset-2 active:bg-[#005a96] disabled:cursor-wait disabled:bg-[#005a96] disabled:hover:bg-[#005a96] lg:rounded-xl lg:bg-[#10006b] lg:shadow-lg lg:shadow-[#10006b]/20 lg:hover:bg-[#1a0099] lg:active:bg-[#0c004d] lg:disabled:bg-[#0c004d] lg:disabled:hover:bg-[#0c004d] sm:text-[15px]"
                id="admin-login-submit"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin text-amber-300" aria-hidden="true" />
                    <span>Memverifikasi akses…</span>
                  </>
                ) : (
                  <span>Masuk</span>
                )}
              </button>
            </form>

            <div className="mt-auto space-y-1.5 pt-8 text-center lg:mt-5 lg:pt-0">
              <p className="text-xs leading-relaxed text-slate-600">
                Lupa kata sandi atau akses terkunci? Hubungi{' '}
                <span className="font-semibold text-slate-800">Super Admin CDC</span>.
              </p>
              <p className="text-[11px] text-slate-600">
                © {year} CDC UMK · Portal Administrator
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
