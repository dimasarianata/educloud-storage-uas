import {
  ChevronRight,
  Globe,
  LogIn,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  UploadCloud,
} from 'lucide-react';
import {PageId} from '../types/storage';

interface TopBarProps {
  currentPage: PageId;
  selectedBucket: string | null;
  currentFolder: string | null;
  isAdminLoggedIn: boolean;
  adminEmail: string | null;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenMobileMenu: () => void;
  onNavigate: (page: PageId, bucketName?: string) => void;
}

const PAGE_TITLES: Record<PageId, string> = {
  public: 'Portal Publik Akademik',
  login: 'Login Administrator',
  dashboard: 'Dashboard',
  buckets: 'Bucket Storage',
  'bucket-detail': 'Detail Bucket',
  folders: 'Manajemen Folder',
  upload: 'Upload File',
  search: 'Pencarian File',
  settings: 'Pengaturan Akun',
};

export function TopBar({
  currentPage,
  selectedBucket,
  currentFolder,
  isAdminLoggedIn,
  adminEmail,
  isDarkMode,
  onToggleDarkMode,
  onOpenMobileMenu,
  onNavigate,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6">
      {/* Left: Mobile Menu + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          aria-label="Buka menu navigasi"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
          <button
            type="button"
            onClick={() => onNavigate(isAdminLoggedIn ? 'dashboard' : 'public')}
            className="font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            EduCloud
          </button>

          <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-600 shrink-0" />

          {currentPage === 'bucket-detail' && selectedBucket ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('buckets')}
                className="font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer hidden sm:inline"
              >
                Bucket Storage
              </button>
              <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-600 shrink-0 hidden sm:inline" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 truncate">
                {selectedBucket}
              </span>
              {currentFolder && (
                <>
                  <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-600 shrink-0" />
                  <span className="font-mono text-blue-900 dark:text-blue-400 font-medium truncate">
                    {currentFolder}
                  </span>
                </>
              )}
            </>
          ) : (
            <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
              {PAGE_TITLES[currentPage]}
            </span>
          )}
        </nav>
      </div>

      {/* Right: Role Info + Theme Toggle + Single Primary CTA */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
          {isAdminLoggedIn ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5 text-blue-900 dark:text-blue-400" />
              <span>{adminEmail || 'Administrator'}</span>
            </>
          ) : (
            <>
              <Globe className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
              <span>Mode Baca Publik</span>
            </>
          )}
        </span>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          aria-label={isDarkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          title={isDarkMode ? 'Mode Terang' : 'Mode Gelap'}
        >
          {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-blue-900" />}
        </button>

        {isAdminLoggedIn ? (
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UploadCloud className="h-4 w-4" />
            <span className="hidden sm:inline">Upload File</span>
            <span className="sm:hidden">Upload</span>
          </button>
        ) : (
          currentPage !== 'login' && (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>Login Admin</span>
            </button>
          )
        )}
      </div>
    </header>
  );
}
