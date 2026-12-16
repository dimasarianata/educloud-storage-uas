import {FolderOpen, Loader2, Plus, Search, Sparkles, Trash2, X} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {BucketItem, REQUIRED_BUCKET_BLUEPRINTS, formatBytes} from '../types/storage';
import {getBucketIcon} from './EduCloudLogo';

interface BucketsPageProps {
  buckets: BucketItem[];
  isInitializingBuckets: boolean;
  onInitializeRequiredBuckets: () => Promise<void>;
  onOpenBucket: (bucketName: string) => void;
  onCreateBucket: (name: string, description: string) => Promise<void>;
  onDeleteBucket: (bucketName: string) => Promise<void>;
}

export function BucketsPage({
  buckets,
  isInitializingBuckets,
  onInitializeRequiredBuckets,
  onOpenBucket,
  onCreateBucket,
  onDeleteBucket,
}: BucketsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bucketToDelete, setBucketToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const existingNames = new Set(buckets.map((b) => b.name));
  const hasMissingRequired = REQUIRED_BUCKET_BLUEPRINTS.some(
    (bp) => !existingNames.has(bp.name),
  );

  const filteredBuckets = buckets.filter(
    (b) =>
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newName.trim().toLowerCase().replace(/\s+/g, '-');
    if (!cleaned || !/^[a-z0-9-]+$/.test(cleaned)) {
      setFormError('Nama bucket hanya boleh huruf kecil, angka, dan tanda hubung (-).');
      return;
    }
    if (buckets.some((b) => b.name === cleaned)) {
      setFormError('Bucket dengan nama tersebut sudah ada.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    try {
      await onCreateBucket(cleaned, newDesc.trim() || 'Penyimpanan dokumen cloud');
      setNewName('');
      setNewDesc('');
      setShowCreateModal(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal membuat bucket.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!bucketToDelete) return;
    setIsDeleting(true);
    try {
      await onDeleteBucket(bucketToDelete);
      setBucketToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Manajemen Bucket Storage
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Kelola lima bucket utama institusi atau buat bucket baru langsung di Supabase Storage.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasMissingRequired && (
            <button
              type="button"
              disabled={isInitializingBuckets}
              onClick={onInitializeRequiredBuckets}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-4 py-2.5 text-xs font-semibold text-blue-900 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isInitializingBuckets ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>Siapkan 5 Bucket Wajib</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Bucket</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter nama bucket..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-900 dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-900/15 dark:focus:ring-blue-500/20"
          />
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          Menampilkan {filteredBuckets.length} dari {buckets.length} bucket
        </p>
      </div>

      {filteredBuckets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Belum ada bucket tersimpan di Supabase Storage
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Klik <strong>Siapkan 5 Bucket Wajib</strong> untuk langsung membuat{' '}
            <span className="font-mono">
              bucket-akademik, bucket-dosen, bucket-materi, bucket-administrasi, bucket-arsip
            </span>
            , atau klik <strong>Buat Bucket</strong> untuk membuat satu per satu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredBuckets.map((bucket) => {
            const BucketIcon = getBucketIcon(bucket.name);
            return (
              <div
                key={bucket.name}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 hover:border-blue-900/50 dark:hover:border-blue-500/60 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-900 dark:text-blue-400 shrink-0">
                      <BucketIcon className="h-5 w-5" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setBucketToDelete(bucket.name)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                      aria-label={`Hapus bucket ${bucket.name}`}
                      title="Hapus bucket"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h2 className="mt-3 font-mono text-base font-semibold text-slate-900 dark:text-slate-100">
                    {bucket.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {bucket.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {bucket.folderCount} folder · {bucket.fileCount} file
                    </span>
                    <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                      {formatBytes(bucket.totalBytes)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenBucket(bucket.name)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:border-blue-200 dark:hover:border-blue-800 hover:text-blue-900 dark:hover:text-blue-300 transition-colors cursor-pointer"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>Buka Bucket</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Bucket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                Buat Bucket Baru
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Nama Bucket (huruf kecil &amp; tanda hubung)
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="contoh: bucket-akademik"
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Fungsi / Deskripsi Bucket
                </label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="contoh: Penyimpanan data mahasiswa"
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Bucket'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Bucket Confirmation Modal */}
      {bucketToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-lg">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Hapus Bucket?
            </h3>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Anda yakin ingin menghapus bucket{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {bucketToDelete}
              </span>{' '}
              dari Supabase Storage? Seluruh folder dan file di dalamnya juga akan ikut terhapus.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setBucketToDelete(null)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isDeleting ? 'Menghapus...' : 'Ya, Hapus Bucket'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
