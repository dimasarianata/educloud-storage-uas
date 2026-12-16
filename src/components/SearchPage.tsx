import {Download, Eye, FileText, Search} from 'lucide-react';
import {useState} from 'react';
import {
  AllowedFileFormat,
  BucketItem,
  FileItem,
  formatBytes,
  formatDateId,
} from '../types/storage';

interface SearchPageProps {
  buckets: BucketItem[];
  files: FileItem[];
  onPreviewFile: (file: FileItem) => void;
  onDownloadFile: (file: FileItem) => void;
}

export function SearchPage({
  buckets,
  files,
  onPreviewFile,
  onDownloadFile,
}: SearchPageProps) {
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'ALL' | AllowedFileFormat>('ALL');
  const [bucketFilter, setBucketFilter] = useState<string>('ALL');

  const formats: ('ALL' | AllowedFileFormat)[] = ['ALL', 'PDF', 'DOCX', 'XLSX', 'JPG'];

  const results = files.filter((file) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      file.fileName.toLowerCase().includes(q) ||
      file.bucketName.toLowerCase().includes(q) ||
      file.folderPath.toLowerCase().includes(q);
    const matchesFormat = formatFilter === 'ALL' || file.fileFormat === formatFilter;
    const matchesBucket = bucketFilter === 'ALL' || file.bucketName === bucketFilter;
    return matchesQuery && matchesFormat && matchesBucket;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Pencarian Dokumen
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          Cari dokumen tersimpan berdasarkan nama file, nama bucket, atau nama folder.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik kata kunci nama file, bucket, atau folder..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-900/15 dark:focus:ring-blue-500/20"
            />
          </div>

          <select
            value={bucketFilter}
            onChange={(e) => setBucketFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-900 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
          >
            <option value="ALL">Semua Bucket</option>
            {buckets.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {formats.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  formatFilter === fmt
                    ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {fmt === 'ALL' ? 'Semua Format' : fmt}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {results.length} hasil ditemukan
          </span>
        </div>
      </div>

      {/* Results Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-5">
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 mb-3">
                <FileText className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {files.length === 0
                  ? 'Belum ada dokumen di cloud storage'
                  : 'Tidak ada dokumen yang sesuai filter pencarian'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md">
                {files.length === 0
                  ? 'Unggah dokumen akademik terlebih dahulu agar dapat dicari dan ditelusuri di halaman ini.'
                  : 'Coba ubah kata kunci atau pilih filter bucket / format lainnya.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="pb-2.5 pr-4">Nama File</th>
                    <th className="pb-2.5 pr-4">Bucket</th>
                    <th className="pb-2.5 pr-4">Folder</th>
                    <th className="pb-2.5 pr-4">Format</th>
                    <th className="pb-2.5 pr-4 text-right">Ukuran</th>
                    <th className="pb-2.5 pr-4 text-right">Tanggal</th>
                    <th className="pb-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {results.map((file) => (
                    <tr key={file.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                        {file.fileName}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-blue-900 dark:text-blue-400">
                        {file.bucketName}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                        {file.folderPath || '(root)'}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400">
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
                            title="Pratinjau"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDownloadFile(file)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-900 dark:hover:text-blue-300 cursor-pointer"
                            title="Unduh"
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
