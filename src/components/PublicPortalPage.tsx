import {
  ArrowRight,
  BookOpen,
  Download,
  Eye,
  FileText,
  Folder,
  Globe,
  Lock,
  Search,
} from 'lucide-react';
import {useState} from 'react';
import campusBackdropImg from '../assets/images/university_campus_backdrop_1797383236446.jpg';
import {BucketItem, FileItem, FolderItem, PageId, formatBytes, formatDateId} from '../types/storage';
import {EduCloudLogo, getBucketIcon} from './EduCloudLogo';

interface PublicPortalPageProps {
  buckets: BucketItem[];
  folders: FolderItem[];
  files: FileItem[];
  selectedBucket: string | null;
  onSelectBucket: (bucketName: string | null) => void;
  onNavigate: (page: PageId) => void;
  onPreviewFile: (file: FileItem) => void;
  onDownloadFile: (file: FileItem) => void;
}

export function PublicPortalPage({
  buckets,
  folders,
  files,
  selectedBucket,
  onSelectBucket,
  onNavigate,
  onPreviewFile,
  onDownloadFile,
}: PublicPortalPageProps) {
  const [quickQuery, setQuickQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeBucketObj = buckets.find((b) => b.name === selectedBucket) || null;
  const bucketFolders = selectedBucket
    ? folders.filter((f) => f.bucketName === selectedBucket)
    : [];
  const filteredFiles = files.filter((file) => {
    const matchesBucket = selectedBucket ? file.bucketName === selectedBucket : true;
    const matchesFolder = selectedFolder ? file.folderPath === selectedFolder : true;
    const q = quickQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      file.fileName.toLowerCase().includes(q) ||
      file.bucketName.toLowerCase().includes(q) ||
      file.folderPath.toLowerCase().includes(q);
    return matchesBucket && matchesFolder && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Hero Banner dengan Latar Belakang Foto Kampus Universitas */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-blue-950 text-white shadow-sm">
        {!heroImgFailed && (
          <img
            src={campusBackdropImg}
            alt="Gedung utama kampus universitas EduCloud Storage"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        {/* Scrim kontras biru tua terukur agar teks putih terbaca tajam */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/84 to-blue-900/58 dark:from-slate-950/95 dark:via-blue-950/88 dark:to-slate-950/65"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3">
                <EduCloudLogo className="h-11 w-11" />
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-200">
                  <Globe className="h-3.5 w-3.5 text-amber-300" />
                  <span>Akses Publik Dosen &amp; Akademik</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-200/80">Mode Baca (Read-Only)</span>
                </div>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Pusat Dokumen Akademik EduCloud Storage
              </h1>
              <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
                Telusuri struktur bucket penyimpanan, folder akademik, serta cari dan unduh dokumen
                perkuliahan secara terpusat. Untuk mengunggah atau mengelola data, silakan masuk
                sebagai Administrator.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('search')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 backdrop-blur-xs px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Search className="h-4 w-4 text-blue-200" />
                <span>Pencarian Lanjutan</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-blue-950 hover:bg-blue-50 px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Lock className="h-4 w-4" />
                <span>Login Administrator</span>
              </button>
            </div>
          </div>

          {/* Quick Search Bar */}
          <div className="mt-6 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-400" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Cari cepat berdasarkan nama file, bucket, atau folder..."
              className="w-full rounded-xl border border-white/20 bg-white/95 dark:bg-slate-900/95 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-white focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400/40 transition-all shadow-sm"
            />
          </div>
        </div>
      </section>

      {/* Bucket List / Selected Bucket Explorer */}
      {!activeBucketObj ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Daftar Bucket Penyimpanan Institusi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Pilih salah satu bucket untuk melihat struktur folder dan dokumen di dalamnya.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {buckets.length} bucket tersedia
            </span>
          </div>

          {buckets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Belum ada bucket cloud yang dipublikasikan
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Administrator perlu login terlebih dahulu untuk menyiapkan bucket dan mengunggah
                dokumen akademik ke Supabase Storage.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {buckets.map((bucket) => {
                const BucketIcon = getBucketIcon(bucket.name);
                return (
                  <button
                    key={bucket.name}
                    type="button"
                    onClick={() => {
                      onSelectBucket(bucket.name);
                      setSelectedFolder(null);
                    }}
                    className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-900/50 dark:hover:border-blue-500/60 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-900 dark:text-blue-400 shrink-0">
                          <BucketIcon className="h-5 w-5" />
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-900 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <h3 className="mt-3 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {bucket.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                        {bucket.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800 tabular-nums">
                      <span>{bucket.folderCount} folder</span>
                      <span aria-hidden="true">·</span>
                      <span>{bucket.fileCount} file</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{formatBytes(bucket.totalBytes)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4 bg-slate-50/70 dark:bg-slate-800/50">
            <div className="flex items-center gap-2 text-sm">
              <button
                type="button"
                onClick={() => {
                  onSelectBucket(null);
                  setSelectedFolder(null);
                }}
                className="font-medium text-blue-900 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Semua Bucket
              </button>
              <span className="text-slate-400 dark:text-slate-600">/</span>
              <button
                type="button"
                onClick={() => setSelectedFolder(null)}
                className={`font-mono font-semibold cursor-pointer ${
                  selectedFolder
                    ? 'text-blue-900 dark:text-blue-400 hover:underline'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {activeBucketObj.name}
              </button>
              {selectedFolder && (
                <>
                  <span className="text-slate-400 dark:text-slate-600">/</span>
                  <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                    {selectedFolder}
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (selectedFolder) {
                  setSelectedFolder(null);
                } else {
                  onSelectBucket(null);
                }
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Kembali
            </button>
          </div>

          {!selectedFolder && bucketFolders.length > 0 && (
            <div className="p-5 border-b border-slate-200 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
                Folder di dalam {activeBucketObj.name}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {bucketFolders.map((folder) => (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => setSelectedFolder(folder.folderPath)}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-3 text-left hover:border-blue-900/50 dark:hover:border-blue-500/60 hover:bg-blue-50/50 dark:hover:bg-blue-950/50 transition-colors cursor-pointer"
                  >
                    <Folder className="h-4 w-4 text-blue-900 dark:text-blue-400 shrink-0" />
                    <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                      {folder.folderName}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="p-5">
            {filteredFiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 mb-3">
                  <FileText className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Belum ada file di{' '}
                  {selectedFolder ? `folder ${selectedFolder}` : activeBucketObj.name}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md">
                  Administrator dapat login dan mengunggah dokumen PDF, DOCX, XLSX, atau JPG ke
                  folder ini.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <th className="pb-2.5 pr-4">Nama File</th>
                      <th className="pb-2.5 pr-4">Folder</th>
                      <th className="pb-2.5 pr-4">Format</th>
                      <th className="pb-2.5 pr-4 text-right">Ukuran</th>
                      <th className="pb-2.5 pr-4 text-right">Diunggah</th>
                      <th className="pb-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredFiles.map((file) => (
                      <tr key={file.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                          {file.fileName}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                          {file.folderPath || '(root)'}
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
        </section>
      )}

      {!activeBucketObj && quickQuery.trim() !== '' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Hasil Pencarian untuk &ldquo;{quickQuery}&rdquo;
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {filteredFiles.length} file ditemukan
            </span>
          </div>
          {filteredFiles.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
              Tidak ada file tersimpan yang cocok dengan kata kunci tersebut.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredFiles.map((f) => (
                <li
                  key={f.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {f.fileName}
                    </p>
                    <p className="font-mono text-slate-500 dark:text-slate-400 truncate">
                      {f.bucketName}/{f.folderPath || '(root)'}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPreviewFile(f)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      title="Pratinjau"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadFile(f)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-900 dark:hover:text-blue-300 cursor-pointer"
                      title="Unduh"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
        <span className="flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-blue-900 dark:text-blue-400" />
          <span>EduCloud Storage · Sistem Penyimpanan Cloud Akademik</span>
        </span>
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="text-blue-900 dark:text-blue-400 font-medium hover:underline cursor-pointer"
        >
          Masuk sebagai Administrator →
        </button>
      </div>
    </div>
  );
}
