import {ArrowLeft, BookOpen, Eye, EyeOff, FolderLock, Loader2, Lock, Mail, ShieldCheck} from 'lucide-react';
import {FormEvent, useState} from 'react';
import campusBackdropImg from '../assets/images/university_campus_backdrop_1797383236446.jpg';
import libraryHallImg from '../assets/images/university_library_hall_1797383237461.jpg';
import {EduCloudLogo} from './EduCloudLogo';

interface LoginPageProps {
  isConfigured: boolean;
  onLoginSubmit: (email: string, password: string) => Promise<void>;
  onBackToPublic: () => void;
}

export function LoginPage({
  isConfigured,
  onLoginSubmit,
  onBackToPublic,
}: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bgImgFailed, setBgImgFailed] = useState(false);
  const [panelImgFailed, setPanelImgFailed] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Email dan kata sandi administrator wajib diisi.');
      return;
    }
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await onLoginSubmit(email.trim(), password);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Login gagal. Periksa kembali email dan kata sandi Anda.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-8rem)] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-blue-950 flex flex-col items-center justify-center py-8 px-4 sm:px-8">
      {/* Latar Belakang Foto Kampus Universitas */}
      {!bgImgFailed && (
        <img
          src={campusBackdropImg}
          alt="Latar belakang gedung kampus universitas"
          referrerPolicy="no-referrer"
          onError={() => setBgImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <div
        className="absolute inset-0 bg-gradient-to-br from-blue-950/88 via-slate-950/78 to-blue-900/82 dark:from-slate-950/92 dark:via-blue-950/86 dark:to-slate-950/90"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-4xl space-y-4">
        <button
          type="button"
          onClick={onBackToPublic}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 backdrop-blur-xs border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Portal Publik</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-5 overflow-hidden rounded-2xl border border-white/20 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-2xl">
          {/* Panel Kiri: Identitas Institusi & Foto Perpustakaan Universitas */}
          <div className="lg:col-span-2 relative overflow-hidden bg-blue-950 text-white p-6 sm:p-8 flex flex-col justify-between min-h-[220px]">
            {!panelImgFailed && (
              <img
                src={libraryHallImg}
                alt="Ruang perpustakaan digital universitas"
                referrerPolicy="no-referrer"
                onError={() => setPanelImgFailed(true)}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            )}
            <div
              className="absolute inset-0 bg-gradient-to-t from-blue-950/96 via-blue-950/82 to-blue-900/60"
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-center gap-3">
              <EduCloudLogo className="h-12 w-12" />
              <div>
                <p className="font-display text-base font-bold tracking-tight text-white">
                  EduCloud Storage
                </p>
                <p className="text-xs text-blue-200">Repositori Cloud Akademik</p>
              </div>
            </div>

            <div className="relative z-10 mt-6 space-y-3">
              <h2 className="font-display text-lg font-bold leading-snug text-white [text-wrap:balance]">
                Manajemen Dokumen Institusi Terpusat
              </h2>
              <ul className="space-y-2 text-xs text-blue-100/90">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>Autentikasi aman khusus Administrator pengelola arsip</span>
                </li>
                <li className="flex items-start gap-2">
                  <FolderLock className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>Pengelolaan 5 bucket resmi &amp; struktur folder akademik</span>
                </li>
                <li className="flex items-start gap-2">
                  <BookOpen className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>Distribusi materi perkuliahan ke Portal Publik Dosen</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Panel Kanan: Form Login */}
          <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col justify-center">
            <div className="mb-6">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Login Administrator
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Masuk menggunakan akun Administrator Supabase untuk mengelola penyimpanan cloud.
              </p>
            </div>

            {!isConfigured && (
              <div className="mb-4 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/50 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
                Konfigurasi Supabase (`VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`) belum
                terdeteksi di Secrets server.
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Email Administrator
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@unpam.ac.id"
                    autoComplete="email"
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-900/15 dark:focus:ring-blue-500/20 disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-900/15 dark:focus:ring-blue-500/20 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
