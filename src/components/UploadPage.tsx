import {
  AlertCircle,
  Download,
  FileText,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {ChangeEvent, DragEvent, useEffect, useRef, useState} from 'react';
import {downloadSampleFilesZip} from '../lib/dummyGenerator';
import {BucketItem, FolderItem, formatBytes} from '../types/storage';

interface UploadPageProps {
  buckets: BucketItem[];
  folders: FolderItem[];
  defaultBucket: string | null;
  defaultFolder: string | null;
  onUploadFiles: (bucketName: string, folderPath: string, files: File[]) => Promise<void>;
  onSeedDummyDataset: (onProgress: (done: number, total: number) => void) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

const ACCEPTED_EXTENSIONS = ['pdf', 'docx', 'xlsx', 'jpg', 'jpeg'];

export function UploadPage({
  buckets,
  folders,
  defaultBucket,
  defaultFolder,
  onUploadFiles,
  onSeedDummyDataset,
  onNotify,
}: UploadPageProps) {
  const [selectedBucket, setSelectedBucket] = useState<string>(
    defaultBucket || buckets[0]?.name || '',
  );
  const bucketFolders = folders.filter((f) => f.bucketName === selectedBucket);
  const [selectedFolder, setSelectedFolder] = useState<string>(
    defaultFolder || bucketFolders[0]?.folderPath || '',
  );
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [seedProgress, setSeedProgress] = useState<{done: number; total: number} | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!selectedBucket && buckets.length > 0) {
      const firstBucket = defaultBucket || buckets[0].name;
      setSelectedBucket(firstBucket);
      const firstFolders = folders.filter((f) => f.bucketName === firstBucket);
      setSelectedFolder(defaultFolder || firstFolders[0]?.folderPath || '');
    }
  }, [buckets, folders, selectedBucket, defaultBucket, defaultFolder]);

  const handleBucketChange = (bucketName: string) => {
    setSelectedBucket(bucketName);
    const nextFolders = folders.filter((f) => f.bucketName === bucketName);
    setSelectedFolder(nextFolders[0]?.folderPath || '');
  };

  const addValidatedFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const valid: File[] = [];
    const rejected: string[] = [];

    Array.from(incoming).forEach((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      if (ACCEPTED_EXTENSIONS.includes(ext)) {
        valid.push(file);
      } else {
        rejected.push(file.name);
      }
    });

    if (rejected.length > 0) {
      onNotify(
        'error',
        'Format file tidak didukung',
        `Hanya PDF, DOCX, XLSX, dan JPG yang diizinkan. Ditolak: ${rejected.join(', ')}`,
      );
    }

    if (valid.length > 0) {
      setQueuedFiles((prev) => [...prev, ...valid]);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addValidatedFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    addValidatedFiles(e.target.files);
    e.target.value = '';
  };

  const handleRemoveQueued = (index: number) => {
    setQueuedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUploadTrigger = async () => {
    if (!selectedBucket) {
      onNotify('error', 'Pilih bucket tujuan', 'Buat atau pilih bucket tujuan terlebih dahulu.');
      return;
    }
    if (queuedFiles.length === 0) {
      onNotify('error', 'Belum ada file dipilih', 'Pilih atau seret file ke area unggah.');
      return;
    }

    setIsUploading(true);
    try {
      await onUploadFiles(selectedBucket, selectedFolder, queuedFiles);
      setQueuedFiles([]);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAutoSeedDummy = async () => {
    setSeedProgress({done: 0, total: 15});
    try {
      await onSeedDummyDataset((done, total) => setSeedProgress({done, total}));
    } finally {
      setSeedProgress(null);
    }
  };

  const handleDownloadSamples = async () => {
    try {
      await downloadSampleFilesZip();
      onNotify(
        'success',
        'Contoh file berhasil diunduh',
        'Ekstrak file .zip tersebut untuk mencoba fitur Drag & Drop secara manual.',
      );
    } catch (err) {
      onNotify(
        'error',
        'Gagal mengunduh contoh file',
        err instanceof Error ? err.message : undefined,
      );
    }
  };

  const isBusy = isUploading || seedProgress !== null;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Upload File ke Cloud
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          Pilih bucket dan folder tujuan, lalu seret file atau klik tombol Pilih File.
        </p>
      </div>

      {/* Auto Dummy Generator Card */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-blue-950 dark:text-blue-200">
            Generator 15 File Dummy Akademik (PDF, DOCX, XLSX, JPG)
          </h2>
          <p className="text-xs text-blue-900/80 dark:text-blue-300/80 leading-relaxed">
            Buat dan unggah 15 dokumen simulasi secara otomatis (3 file pada tiap 5 bucket wajib)
            langsung ke Supabase Storage, atau unduh 4 contoh file untuk menguji Drag &amp; Drop.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={isBusy}
            onClick={handleDownloadSamples}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-blue-900 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Unduh 4 Contoh (.zip)</span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={handleAutoSeedDummy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            {seedProgress ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>
              {seedProgress
                ? `Mengunggah ${seedProgress.done}/${seedProgress.total}...`
                : 'Buat & Unggah 15 File Dummy'}
            </span>
          </button>
        </div>
      </div>

      {/* Target Destination Selectors */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          1. Tentukan Lokasi Penyimpanan
        </h2>

        {buckets.length === 0 ? (
          <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 rounded-xl px-4 py-3">
            Belum ada bucket di Supabase Storage. Klik{' '}
            <strong>Buat &amp; Unggah 15 File Dummy</strong> di atas atau buat bucket melalui menu{' '}
            <strong>Dashboard</strong> / <strong>Bucket Storage</strong>.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Bucket Tujuan
                </label>
                <select
                  value={selectedBucket}
                  onChange={(e) => handleBucketChange(e.target.value)}
                  disabled={isBusy}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                >
                  {buckets.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Folder Tujuan
                </label>
                <select
                  value={selectedFolder}
                  onChange={(e) => setSelectedFolder(e.target.value)}
                  disabled={isBusy}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                >
                  {bucketFolders.length === 0 ? (
                    <option value="">(Root Bucket)</option>
                  ) : (
                    <>
                      {bucketFolders.map((f) => (
                        <option key={f.id} value={f.folderPath}>
                          {f.folderPath}
                        </option>
                      ))}
                      <option value="">(Root Bucket)</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Path tujuan:{' '}
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {selectedBucket}/{selectedFolder || '(root)'}
              </span>
            </p>
          </>
        )}
      </div>

      {/* Drag & Drop Upload Zone */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          2. Pilih atau Seret File
        </h2>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
            isDragging
              ? 'border-blue-900 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/50'
              : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 hover:border-blue-900/50 dark:hover:border-blue-500/60'
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-400 mb-3">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Seret &amp; lepas file Anda di sini
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Mendukung format PDF, DOCX, XLSX, dan JPG
          </p>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.xlsx,.jpg,.jpeg"
            onChange={handleFileChange}
            disabled={isBusy}
            className="hidden"
          />
          <button
            type="button"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            Pilih File dari Komputer
          </button>
        </div>

        {/* Queued Files */}
        {queuedFiles.length > 0 ? (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Antrean Unggah ({queuedFiles.length} file)
              </p>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setQueuedFiles([])}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
              >
                Kosongkan antrean
              </button>
            </div>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
              {queuedFiles.map((file, idx) => {
                const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
                return (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="h-4 w-4 text-blue-900 dark:text-blue-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {file.name}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {ext} · {formatBytes(file.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemoveQueued(idx)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      aria-label="Hapus dari antrean"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={isBusy || buckets.length === 0}
                onClick={handleUploadTrigger}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
              >
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UploadCloud className="h-4 w-4" />
                )}
                <span>
                  {isUploading
                    ? 'Mengunggah ke Supabase...'
                    : `Unggah ${queuedFiles.length} File ke Cloud`}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
            <AlertCircle className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
            <span>Belum ada file dipilih dalam antrean unggah.</span>
          </div>
        )}
      </div>
    </div>
  );
}
