import {
  ArrowLeft,
  ChevronRight,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  Image as ImageIcon,
  Loader2,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {
  BucketItem,
  FileItem,
  FolderItem,
  formatBytes,
  formatDateId,
} from '../types/storage';

interface BucketDetailPageProps {
  bucket: BucketItem;
  folders: FolderItem[];
  files: FileItem[];
  currentFolder: string | null;
  onSelectFolder: (folderPath: string | null) => void;
  onBackToBuckets: () => void;
  onCreateFolder: (
    bucketName: string,
    folderName: string,
    parentPath: string | null,
  ) => Promise<void>;
  onDeleteFolder: (bucketName: string, folderPath: string) => Promise<void>;
  onGoToUpload: (bucketName: string, folderPath: string | null) => void;
  onDeleteFile: (file: FileItem) => Promise<void>;
  onPreviewFile: (file: FileItem) => void;
  onDownloadFile: (file: FileItem) => void;
}

export function BucketDetailPage({
  bucket,
  folders,
  files,
  currentFolder,
  onSelectFolder,
  onBackToBuckets,
  onCreateFolder,
  onDeleteFolder,
  onGoToUpload,
  onDeleteFile,
  onPreviewFile,
  onDownloadFile,
}: BucketDetailPageProps) {
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [folderNameInput, setFolderNameInput] = useState('');
  const [folderError, setFolderError] = useState<string | null>(null);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const [folderToDelete, setFolderToDelete] = useState<FolderItem | null>(null);
  const [isDeletingFolder, setIsDeletingFolder] = useState(false);

  const [fileToDelete, setFileToDelete] = useState<FileItem | null>(null);
  const [isDeletingFile, setIsDeletingFile] = useState(false);

  const visibleFolders = folders.filter(
    (f) => f.bucketName === bucket.name && (f.parentPath ?? null) === (currentFolder ?? null),
  );

  const visibleFiles = files.filter(
    (f) =>
      f.bucketName === bucket.name &&
      (currentFolder ? f.folderPath === currentFolder : f.folderPath === ''),
  );

  const breadcrumbParts = currentFolder ? currentFolder.split('/') : [];

  const handleGoUp = () => {
    if (!currentFolder) {
      onBackToBuckets();
      return;
    }
    const parts = currentFolder.split('/');
    if (parts.length <= 1) {
      onSelectFolder(null);
    } else {
      onSelectFolder(parts.slice(0, -1).join('/'));
    }
  };

  const handleCreateFolderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = folderNameInput.trim().replace(/\s+/g, '_');
    if (!cleaned || !/^[a-zA-Z0-9_-]+$/.test(cleaned)) {
      setFolderError('Nama folder hanya boleh huruf, angka, garis bawah (_), atau tanda hubung (-).');
      return;
    }
    const duplicate = visibleFolders.some(
      (f) => f.folderName.toLowerCase() === cleaned.toLowerCase(),
    );
    if (duplicate) {
      setFolderError('Folder dengan nama tersebut sudah ada di lokasi ini.');
      return;
    }

    setIsCreatingFolder(true);
    setFolderError(null);
    try {
      await onCreateFolder(bucket.name, cleaned, currentFolder);
      setFolderNameInput('');
      setShowFolderModal(false);
    } catch (err) {
      setFolderError(err instanceof Error ? err.message : 'Gagal membuat folder.');
    } finally {
      setIsCreatingFolder(false);
    }
  };

  const handleConfirmDeleteFolder = async () => {
    if (!folderToDelete) return;
    setIsDeletingFolder(true);
    try {
      await onDeleteFolder(bucket.name, folderToDelete.folderPath);
      setFolderToDelete(null);
    } finally {
      setIsDeletingFolder(false);
    }
  };

  const handleConfirmDeleteFile = async () => {
    if (!fileToDelete) return;
    setIsDeletingFile(true);
    try {
      await onDeleteFile(fileToDelete);
      setFileToDelete(null);
    } finally {
      setIsDeletingFile(false);
    }
  };

  const renderFormatIcon = (format: FileItem['fileFormat']) => {
    if (format === 'XLSX')
      return <FileSpreadsheet className="h-4 w-4 text-blue-900 dark:text-blue-400" />;
    if (format === 'JPG')
      return <ImageIcon className="h-4 w-4 text-blue-900 dark:text-blue-400" />;
    return <FileText className="h-4 w-4 text-blue-900 dark:text-blue-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Bucket Header & Toolbar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={handleGoUp}
              className="mt-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label="Kembali ke folder sebelumnya"
              title="Kembali"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100">
                {bucket.name}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {bucket.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowFolderModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <FolderPlus className="h-4 w-4 text-blue-900 dark:text-blue-400" />
              <span>Folder Baru</span>
            </button>
            <button
              type="button"
              onClick={() => onGoToUpload(bucket.name, currentFolder)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <UploadCloud className="h-4 w-4" />
              <span>Unggah File</span>
            </button>
          </div>
        </div>

        {/* Folder Path Breadcrumb */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5 text-xs border border-slate-200/80 dark:border-slate-700">
          <button
            type="button"
            onClick={() => onSelectFolder(null)}
            className={`font-mono font-medium cursor-pointer ${
              currentFolder
                ? 'text-blue-900 dark:text-blue-400 hover:underline'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {bucket.name}
          </button>
          {breadcrumbParts.map((part, idx) => {
            const pathUpToHere = breadcrumbParts.slice(0, idx + 1).join('/');
            const isLast = idx === breadcrumbParts.length - 1;
            return (
              <span key={pathUpToHere} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                {isLast ? (
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {part}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectFolder(pathUpToHere)}
                    className="font-mono font-medium text-blue-900 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    {part}
                  </button>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* Subfolders Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Folder ({visibleFolders.length})
          </h2>
          {currentFolder && (
            <button
              type="button"
              onClick={handleGoUp}
              className="text-xs font-medium text-blue-900 dark:text-blue-400 hover:underline cursor-pointer"
            >
              ← Kembali ke tingkat atas
            </button>
          )}
        </div>

        {visibleFolders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-6 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tidak ada subfolder di lokasi ini. Klik <strong>Folder Baru</strong> jika ingin
              membuat subfolder.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {visibleFolders.map((folder) => {
              const fileInFolderCount = files.filter(
                (f) => f.bucketName === bucket.name && f.folderPath === folder.folderPath,
              ).length;
              return (
                <div
                  key={folder.id}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 hover:border-blue-900/50 dark:hover:border-blue-500/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectFolder(folder.folderPath)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-900 dark:text-blue-400 shrink-0">
                      <Folder className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {folder.folderName}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {fileInFolderCount} file
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFolderToDelete(folder)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer shrink-0"
                    aria-label={`Hapus folder ${folder.folderName}`}
                    title="Hapus folder"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Files Table */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Daftar File {currentFolder ? `di ${currentFolder}` : '(Root Bucket)'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Format yang didukung: PDF, DOCX, XLSX, JPG
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {visibleFiles.length} file
          </span>
        </div>

        <div className="p-5">
          {visibleFiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 mb-3">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {currentFolder
                  ? `Folder ${currentFolder} masih kosong`
                  : 'Belum ada file di root bucket'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md">
                {currentFolder
                  ? 'Unggah dokumen PDF, DOCX, XLSX, atau JPG ke folder ini.'
                  : 'Pilih salah satu folder di atas untuk melihat atau mengunggah dokumen akademik.'}
              </p>
              <button
                type="button"
                onClick={() => onGoToUpload(bucket.name, currentFolder)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                <span>Unggah File Sekarang</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="pb-2.5 pr-4">Nama File</th>
                    <th className="pb-2.5 pr-4">Format</th>
                    <th className="pb-2.5 pr-4 text-right">Ukuran</th>
                    <th className="pb-2.5 pr-4 text-right">Tanggal Upload</th>
                    <th className="pb-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visibleFiles.map((file) => (
                    <tr key={file.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          {renderFormatIcon(file.fileFormat)}
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {file.fileName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-xs font-mono text-slate-600 dark:text-slate-400">
                        {file.fileFormat}
                      </td>
                      <td className="py-3 pr-4 text-right text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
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
                          <button
                            type="button"
                            onClick={() => setFileToDelete(file)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                            title="Hapus file"
                          >
                            <Trash2 className="h-4 w-4" />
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

      {/* Create Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                Buat Folder Baru
              </h3>
              <button
                type="button"
                onClick={() => setShowFolderModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Lokasi:{' '}
              <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                {bucket.name}
                {currentFolder ? `/${currentFolder}` : ''}
              </span>
            </p>
            {folderError && (
              <div className="mb-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                {folderError}
              </div>
            )}
            <form onSubmit={handleCreateFolderSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Nama Folder
                </label>
                <input
                  type="text"
                  value={folderNameInput}
                  onChange={(e) => setFolderNameInput(e.target.value)}
                  placeholder="contoh: Data_Semester_5"
                  disabled={isCreatingFolder}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isCreatingFolder}
                  onClick={() => setShowFolderModal(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isCreatingFolder}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  {isCreatingFolder && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{isCreatingFolder ? 'Menyimpan...' : 'Buat Folder'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Folder Modal */}
      {folderToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-lg">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Hapus Folder?
            </h3>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Folder{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {folderToDelete.folderPath}
              </span>{' '}
              dan file di dalamnya akan dihapus permanen dari cloud storage.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeletingFolder}
                onClick={() => setFolderToDelete(null)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeletingFolder}
                onClick={handleConfirmDeleteFolder}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer disabled:opacity-60"
              >
                {isDeletingFolder && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isDeletingFolder ? 'Menghapus...' : 'Ya, Hapus Folder'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete File Modal */}
      {fileToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-lg">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Hapus File?
            </h3>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Apakah Anda yakin ingin menghapus file{' '}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {fileToDelete.fileName}
              </span>{' '}
              dari Supabase Storage?
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeletingFile}
                onClick={() => setFileToDelete(null)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeletingFile}
                onClick={handleConfirmDeleteFile}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer disabled:opacity-60"
              >
                {isDeletingFile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isDeletingFile ? 'Menghapus...' : 'Ya, Hapus File'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
