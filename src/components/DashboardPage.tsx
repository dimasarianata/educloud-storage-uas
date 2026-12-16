import {
  ArrowUpRight,
  Clock,
  Database,
  Download,
  Eye,
  FileText,
  Folder,
  HardDrive,
  Loader2,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import {useState} from 'react';
import libraryHallImg from '../assets/images/university_library_hall_1797383237461.jpg';
import {
  ActivityLogItem,
  BucketItem,
  FileItem,
  FolderItem,
  PageId,
  REQUIRED_BUCKET_BLUEPRINTS,
  formatBytes,
  formatDateId,
} from '../types/storage';
import {EduCloudLogo, getBucketIcon} from './EduCloudLogo';

interface DashboardPageProps {
  buckets: BucketItem[];
  folders: FolderItem[];
  files: FileItem[];
  activities: ActivityLogItem[];
  isInitializingBuckets: boolean;
  onInitializeRequiredBuckets: () => Promise<void>;
  onNavigate: (page: PageId, bucketName?: string) => void;
  onPreviewFile: (file: FileItem) => void;
  onDownloadFile: (file: FileItem) => void;
}

export function DashboardPage({
  buckets,
  folders,
  files,
  activities,
  isInitializingBuckets,
  onInitializeRequiredBuckets,
  onNavigate,
  onPreviewFile,
  onDownloadFile,
}: DashboardPageProps) {
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const totalBytes = files.reduce((sum, f) => sum + f.fileSize, 0);
  const recentFiles = [...files].slice(0, 5);
  const recentActivities = [...activities].slice(0, 6);

  const existingNames = new Set(buckets.map((b) => b.name));
  const missingRequired = REQUIRED_BUCKET_BLUEPRINTS.filter(
    (bp) => !existingNames.has(bp.name),
  );

  const stats = [
    {
      label: 'Total Bucket',
      value: buckets.length,
      sub: 'Target minimal 5 bucket',
      icon: Database,
    },
    {
      label: 'Total Folder',
      value: folders.length,
      sub: 'Struktur folder akademik',
      icon: Folder,
    },
    {
      label: 'Total File',
      value: files.length,
      sub: 'Target minimal 15 file',
      icon: FileText,
    },
    {
      label: 'Penyimpanan Terpakai',
      value: formatBytes(totalBytes),
      sub: 'Dari kuota 1 GB cloud',
      icon: HardDrive,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner dengan Latar Belakang Perpustakaan Universitas */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-blue-950 text-white p-6 sm:p-7">
        {!bannerImgFailed && (
          <img
            src={libraryHallImg}
            alt="Ruang perpustakaan akademik universitas"
            referrerPolicy="no-referrer"
            onError={() => setBannerImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/86 to-blue-900/68 dark:from-slate-950/95 dark:via-blue-950/88 dark:to-slate-950/72"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <EduCloudLogo className="h-11 w-11 mt-0.5 hidden sm:flex" />
            <div>
              <h1 className="font-display text-2xl font-bold text-white">
                Dashboard Penyimpanan Cloud
              </h1>
              <p className="text-sm text-blue-100/90 mt-0.5">
                Ringkasan bucket, struktur folder, file terbaru, dan aktivitas unggahan institusi.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('buckets')}
              className="rounded-xl border border-white/25 bg-white/10 backdrop-blur-xs px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              Kelola Bucket
            </button>
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white text-blue-950 hover:bg-blue-50 px-4 py-2 text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <UploadCloud className="h-4 w-4" />
              <span>Upload File</span>
            </button>
          </div>
        </div>
      </div>

      {/* Banner Inisialisasi 5 Bucket Wajib jika belum lengkap di Supabase */}
      {missingRequired.length > 0 && (
        <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-blue-950 dark:text-blue-200">
              Siapkan 5 Bucket &amp; Struktur Folder Wajib di Supabase
            </h2>
            <p className="text-xs text-blue-900/80 dark:text-blue-300/80">
              Belum semua bucket wajib tersedia di Supabase Storage (
              {missingRequired.map((m) => m.name).join(', ')}). Klik tombol di samping untuk
              membuatnya secara otomatis ke cloud storage Anda.
            </p>
          </div>
          <button
            type="button"
            disabled={isInitializingBuckets}
            onClick={onInitializeRequiredBuckets}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0 disabled:opacity-60"
          >
            {isInitializingBuckets ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>
              {isInitializingBuckets ? 'Menyiapkan...' : 'Buat 5 Bucket & Folder Wajib'}
            </span>
          </button>
        </div>
      )}

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.sub}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-900 dark:text-blue-400 shrink-0">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Ringkasan Penggunaan Bucket + Aktivitas Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Ringkasan Penggunaan Bucket
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Klik bucket untuk membuka folder dan mengelola dokumen
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('buckets')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-900 dark:text-blue-400 hover:underline cursor-pointer"
            >
              <span>Lihat semua</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {buckets.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Belum ada bucket di Supabase Storage. Klik{' '}
              <strong>Buat 5 Bucket &amp; Folder Wajib</strong> di atas atau buat melalui menu{' '}
              <strong>Bucket Storage</strong>.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {buckets.map((bucket) => {
                const BucketIcon = getBucketIcon(bucket.name);
                const percent =
                  totalBytes > 0 ? Math.round((bucket.totalBytes / totalBytes) * 100) : 0;
                return (
                  <button
                    key={bucket.name}
                    type="button"
                    onClick={() => onNavigate('bucket-detail', bucket.name)}
                    className="w-full px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <BucketIcon className="h-4 w-4 text-blue-900 dark:text-blue-400 shrink-0" />
                        <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {bucket.name}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        {bucket.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right text-xs tabular-nums">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {bucket.fileCount} file
                        </span>
                        <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {bucket.folderCount} folder
                        </span>
                      </div>
                      <div className="w-24">
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mb-1">
                          <span>{formatBytes(bucket.totalBytes)}</span>
                          <span>{percent}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-900 dark:bg-blue-500"
                            style={{width: `${percent}%`}}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Aktivitas Upload Terbaru */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Aktivitas Terbaru
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Riwayat unggah &amp; perubahan storage
            </p>
          </div>

          <div className="flex-1 p-5">
            {recentActivities.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 mb-3">
                  <Clock className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Belum ada aktivitas
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Aktivitas unggah file, buat folder, dan manajemen bucket akan tampil secara
                  otomatis di sini.
                </p>
              </div>
            ) : (
              <ul className="space-y-3.5">
                {recentActivities.map((act) => (
                  <li
                    key={act.id}
                    className="text-xs border-b border-slate-100 dark:border-slate-800 pb-3 last:border-0 last:pb-0"
                  >
                    <p className="font-medium text-slate-900 dark:text-slate-100">{act.detail}</p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400 font-mono">
                      {act.bucketName} · {formatDateId(act.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* File Terbaru */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              File Terbaru
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dokumen yang baru diunggah ke cloud storage
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="text-xs font-medium text-blue-900 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Cari semua file →
          </button>
        </div>

        <div className="p-5">
          {recentFiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 mb-3">
                <FileText className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Belum ada file diunggah
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md">
                Mulai unggah dokumen akademik PDF, DOCX, XLSX, atau JPG ke bucket yang tersedia.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('upload')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                <span>Unggah File Pertama</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="pb-2.5 pr-4">Nama File</th>
                    <th className="pb-2.5 pr-4">Bucket / Folder</th>
                    <th className="pb-2.5 pr-4">Format</th>
                    <th className="pb-2.5 pr-4 text-right">Ukuran</th>
                    <th className="pb-2.5 pr-4 text-right">Tanggal Upload</th>
                    <th className="pb-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentFiles.map((file) => (
                    <tr key={file.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                        {file.fileName}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                        {file.bucketName}/{file.folderPath || '(root)'}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-400">
                        {file.fileFormat}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                        {formatBytes(file.fileSize)}
                      </td>
                      <td className="py-3 pr-4 text-right text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {formatDateId(file.createdAt)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onPreviewFile(file)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                            title="Pratinjau file"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDownloadFile(file)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-900 dark:hover:text-blue-300 cursor-pointer"
                            title="Unduh file"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
