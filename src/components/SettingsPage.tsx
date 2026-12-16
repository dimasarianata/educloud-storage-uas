import {GraduationCap, LogOut, Moon, ShieldCheck, Sun} from 'lucide-react';

interface SettingsPageProps {
  adminEmail: string | null;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onLogout: () => void;
}

export function SettingsPage({
  adminEmail,
  isDarkMode,
  onToggleDarkMode,
  onLogout,
}: SettingsPageProps) {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Pengaturan Akun
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          Informasi akun administrator, preferensi tampilan, dan keamanan sistem.
        </p>
      </div>

      {/* Admin Profile Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-900 dark:text-blue-400 shrink-0">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Administrator EduCloud Storage
              </h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                {adminEmail || 'admin@unpam.ac.id'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 px-4 py-2 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Peran Akses</p>
            <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">
              Administrator Penuh
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Institusi</p>
            <p className="mt-1 font-medium text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-blue-900 dark:text-blue-400" />
              <span>Sistem Informasi · Universitas Pamulang</span>
            </p>
          </div>
        </div>
      </div>

      {/* Appearance Settings */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-900 dark:text-blue-400 shrink-0">
            {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              Tema Tampilan (Dark Mode)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Beralih antara tampilan terang dan gelap sesuai kenyamanan Anda.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
        >
          {isDarkMode ? 'Gunakan Mode Terang' : 'Gunakan Mode Gelap'}
        </button>
      </div>
    </div>
  );
}
