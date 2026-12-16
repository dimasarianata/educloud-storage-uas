import {
  FolderTree,
  Globe,
  LayoutDashboard,
  Library,
  LogIn,
  LogOut,
  Moon,
  Search,
  Settings,
  Sun,
  UploadCloud,
  X,
} from 'lucide-react';
import {BucketItem, PageId, formatBytes} from '../types/storage';
import {EduCloudLogo, getBucketIcon} from './EduCloudLogo';

interface SidebarProps {
  currentPage: PageId;
  selectedBucket: string | null;
  isAdminLoggedIn: boolean;
  isOpenMobile: boolean;
  isDarkMode: boolean;
  buckets: BucketItem[];
  totalBytes: number;
  onCloseMobile: () => void;
  onToggleDarkMode: () => void;
  onNavigate: (page: PageId, bucketName?: string) => void;
  onLogout: () => void;
}

export function Sidebar({
  currentPage,
  selectedBucket,
  isAdminLoggedIn,
  isOpenMobile,
  isDarkMode,
  buckets,
  totalBytes,
  onCloseMobile,
  onToggleDarkMode,
  onNavigate,
  onLogout,
}: SidebarProps) {
  const adminNavItems: {id: PageId; label: string; icon: typeof LayoutDashboard}[] = [
    {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard},
    {id: 'buckets', label: 'Bucket Storage', icon: Library},
    {id: 'folders', label: 'Manajemen Folder', icon: FolderTree},
    {id: 'upload', label: 'Upload File', icon: UploadCloud},
    {id: 'search', label: 'Pencarian File', icon: Search},
    {id: 'settings', label: 'Pengaturan Akun', icon: Settings},
  ];

  const publicNavItems: {id: PageId; label: string; icon: typeof Globe}[] = [
    {id: 'public', label: 'Portal Publik Dosen', icon: Globe},
    {id: 'search', label: 'Pencarian Dokumen', icon: Search},
    {id: 'login', label: 'Login Administrator', icon: LogIn},
  ];

  const navItems = isAdminLoggedIn ? adminNavItems : publicNavItems;
  const maxQuotaBytes = 1024 * 1024 * 1024;
  const usagePercent = Math.min(100, (totalBytes / maxQuotaBytes) * 100);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 w-[264px]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => onNavigate(isAdminLoggedIn ? 'dashboard' : 'public')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900 rounded-lg cursor-pointer"
        >
          <EduCloudLogo />
          <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            EduCloud Storage
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Action in Sidebar */}
      <div className="px-4 pt-4 pb-2 shrink-0">
        {isAdminLoggedIn ? (
          <button
            type="button"
            onClick={() => {
              onNavigate('upload');
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm active:scale-[0.99] transition-all cursor-pointer"
          >
            <UploadCloud className="h-4 w-4" />
            <span>Unggah File Baru</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onNavigate('login');
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm active:scale-[0.99] transition-all cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            <span>Login Administrator</span>
          </button>
        )}
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-6">
        <div>
          <p className="px-3 mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            {isAdminLoggedIn ? 'Menu Administrator' : 'Akses Publik'}
          </p>
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                currentPage === item.id ||
                (item.id === 'buckets' && currentPage === 'bucket-detail');

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-blue-50 text-blue-900 dark:bg-blue-950/80 dark:text-blue-200'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive
                          ? 'text-blue-900 dark:text-blue-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Quick Bucket List with varied educational icons */}
        <div>
          <div className="flex items-center justify-between px-3 mb-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Daftar Bucket
            </p>
            <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
              {buckets.length}
            </span>
          </div>
          <ul className="space-y-1">
            {buckets.map((bucket) => {
              const BucketIcon = getBucketIcon(bucket.name);
              const isSelected =
                (currentPage === 'bucket-detail' || currentPage === 'public') &&
                selectedBucket === bucket.name;
              return (
                <li key={bucket.name}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(isAdminLoggedIn ? 'bucket-detail' : 'public', bucket.name);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 text-blue-900 dark:bg-blue-950/80 dark:text-blue-200'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <BucketIcon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSelected
                            ? 'text-blue-900 dark:text-blue-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      <span className="font-mono truncate">{bucket.name}</span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                      {bucket.fileCount}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Storage Quota, Theme Toggle & Logout Footer */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-3 shrink-0 bg-slate-50/70 dark:bg-slate-900/70">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Kapasitas Cloud
            </span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {formatBytes(totalBytes)} / 1 GB
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-900 dark:bg-blue-500 transition-all duration-300"
              style={{width: `${Math.max(usagePercent, totalBytes > 0 ? 2 : 0)}%`}}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="w-full flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {isDarkMode ? (
              <Moon className="h-3.5 w-3.5 text-blue-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-blue-900" />
            )}
            <span>{isDarkMode ? 'Mode Gelap Aktif' : 'Mode Terang Aktif'}</span>
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-400">Ubah</span>
        </button>

        {isAdminLoggedIn && (
          <button
            type="button"
            onClick={() => {
              onLogout();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-400 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar Akun Admin</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
