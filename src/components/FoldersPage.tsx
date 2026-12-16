import {ArrowRight, Folder, FolderPlus, Loader2} from 'lucide-react';
import {FormEvent, useEffect, useState} from 'react';
import {BucketItem, FileItem, FolderItem} from '../types/storage';
import {getBucketIcon} from './EduCloudLogo';

interface FoldersPageProps {
  buckets: BucketItem[];
  folders: FolderItem[];
  files: FileItem[];
  onOpenFolder: (bucketName: string, folderPath: string) => void;
  onCreateFolder: (
    bucketName: string,
    folderName: string,
    parentPath: string | null,
  ) => Promise<void>;
}

export function FoldersPage({
  buckets,
  folders,
  files,
  onOpenFolder,
  onCreateFolder,
}: FoldersPageProps) {
  const [selectedBucket, setSelectedBucket] = useState<string>(buckets[0]?.name || '');
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedBucket && buckets.length > 0) {
      setSelectedBucket(buckets[0].name);
    }
  }, [buckets, selectedBucket]);

  const handleQuickCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedBucket) {
      setError('Pilih bucket tujuan terlebih dahulu.');
      return;
    }
    const cleaned = newFolderName.trim().replace(/\s+/g, '_');
    if (!cleaned || !/^[a-zA-Z0-9_-]+$/.test(cleaned)) {
      setError('Nama folder hanya boleh huruf, angka, garis bawah (_), atau tanda hubung (-).');
      return;
    }

    setIsCreating(true);
    setError(null);
    try {
      await onCreateFolder(selectedBucket, cleaned, null);
      setNewFolderName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat folder.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Manajemen Folder
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Tinjau struktur folder di seluruh bucket dan tambahkan folder baru dengan cepat.
          </p>
        </div>
      </div>

      {/* Quick Create Folder Form */}
      <form
        onSubmit={handleQuickCreate}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Tambah Folder Baru
        </h2>
        {error && (
          <p className="text-xs text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
            {error}
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={selectedBucket}
            onChange={(e) => setSelectedBucket(e.target.value)}
            disabled={isCreating || buckets.length === 0}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
          >
            {buckets.length === 0 ? (
              <option value="">Belum ada bucket</option>
            ) : (
              buckets.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))
            )}
          </select>

          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Nama folder baru (misal: Data_Skripsi)"
            disabled={isCreating || buckets.length === 0}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
          />

          <button
            type="submit"
            disabled={isCreating || buckets.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            {isCreating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FolderPlus className="h-4 w-4" />
            )}
            <span>{isCreating ? 'Menyimpan...' : 'Buat Folder'}</span>
          </button>
        </div>
      </form>

      {/* Folder Tree Per Bucket */}
      {buckets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Belum ada bucket. Buat 5 bucket wajib terlebih dahulu di Dashboard atau Bucket Storage.
        </div>
      ) : (
        <div className="space-y-4">
          {buckets.map((bucket) => {
            const BucketIcon = getBucketIcon(bucket.name);
            const bucketFolders = folders.filter((f) => f.bucketName === bucket.name);
            return (
              <div
                key={bucket.name}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <BucketIcon className="h-4 w-4 text-blue-900 dark:text-blue-400" />
                    <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {bucket.name}
                    </span>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {bucketFolders.length} folder
                  </span>
                </div>

                {bucketFolders.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 dark:text-slate-400">
                    Belum ada folder di dalam bucket ini.
                  </p>
                ) : (
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {bucketFolders.map((folder) => {
                      const fileCount = files.filter(
                        (f) => f.bucketName === bucket.name && f.folderPath === folder.folderPath,
                      ).length;
                      return (
                        <button
                          key={folder.id}
                          type="button"
                          onClick={() => onOpenFolder(bucket.name, folder.folderPath)}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 px-3.5 py-3 text-left hover:border-blue-900/50 dark:hover:border-blue-500/60 hover:bg-blue-50/40 dark:hover:bg-blue-950/50 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Folder className="h-4 w-4 text-blue-900 dark:text-blue-400 shrink-0" />
                            <div className="min-w-0">
                              <p className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                                {folder.folderPath}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                {fileCount} file
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
