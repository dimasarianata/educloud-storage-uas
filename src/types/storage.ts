export type PageId =
  | 'public'
  | 'login'
  | 'dashboard'
  | 'buckets'
  | 'bucket-detail'
  | 'folders'
  | 'upload'
  | 'search'
  | 'settings';

export type AllowedFileFormat = 'PDF' | 'DOCX' | 'XLSX' | 'JPG';

export interface BucketItem {
  name: string;
  description: string;
  fileCount: number;
  folderCount: number;
  totalBytes: number;
  isPublic: boolean;
  createdAt: string;
}

export interface FolderItem {
  id: string;
  bucketName: string;
  folderPath: string;
  folderName: string;
  parentPath: string | null;
  createdAt: string;
}

export interface FileItem {
  id: string;
  bucketName: string;
  folderPath: string;
  fileName: string;
  storagePath: string;
  fileSize: number;
  fileFormat: AllowedFileFormat;
  mimeType: string;
  uploadedBy: string;
  createdAt: string;
  publicUrl?: string;
}

export interface ActivityLogItem {
  id: string;
  action: 'UPLOAD' | 'DELETE_FILE' | 'CREATE_FOLDER' | 'DELETE_FOLDER' | 'CREATE_BUCKET' | 'DELETE_BUCKET';
  targetName: string;
  bucketName: string;
  detail: string;
  actorEmail: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface BucketBlueprint {
  name: string;
  description: string;
  defaultFolders: string[];
}

export const REQUIRED_BUCKET_BLUEPRINTS: BucketBlueprint[] = [
  {
    name: 'bucket-akademik',
    description: 'Penyimpanan data mahasiswa, nilai, KRS, dan transkrip nilai.',
    defaultFolders: ['Data_Mahasiswa', 'Data_Nilai', 'Kartu_Rencana_Studi', 'Transkrip_Nilai'],
  },
  {
    name: 'bucket-dosen',
    description: 'Penyimpanan data dosen, RPS, dan materi pengajaran.',
    defaultFolders: ['Data_Dosen', 'RPS', 'Materi_Pengajaran'],
  },
  {
    name: 'bucket-materi',
    description: 'Penyimpanan materi kuliah, modul pembelajaran, dan presentasi.',
    defaultFolders: ['Materi_Kuliah', 'Modul_Pembelajaran', 'Presentasi'],
  },
  {
    name: 'bucket-administrasi',
    description: 'Penyimpanan surat menyurat, dokumen keuangan, dan operasional.',
    defaultFolders: ['Surat_Menyurat', 'Dokumen_Keuangan', 'Dokumen_Operasional'],
  },
  {
    name: 'bucket-arsip',
    description: 'Penyimpanan arsip akademik, arsip mahasiswa, dan arsip dosen.',
    defaultFolders: ['Arsip_Akademik', 'Arsip_Mahasiswa', 'Arsip_Dosen'],
  },
];

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDateId(dateString: string): string {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
