/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {SupabaseClient} from '@supabase/supabase-js';
import {Loader2} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {BucketDetailPage} from './components/BucketDetailPage';
import {BucketsPage} from './components/BucketsPage';
import {DashboardPage} from './components/DashboardPage';
import {FilePreviewModal} from './components/FilePreviewModal';
import {FoldersPage} from './components/FoldersPage';
import {LoginPage} from './components/LoginPage';
import {PublicPortalPage} from './components/PublicPortalPage';
import {SearchPage} from './components/SearchPage';
import {SettingsPage} from './components/SettingsPage';
import {Sidebar} from './components/Sidebar';
import {ToastContainer} from './components/Toast';
import {TopBar} from './components/TopBar';
import {UploadPage} from './components/UploadPage';
import {buildDummyFile, DUMMY_DATASET_SPECS} from './lib/dummyGenerator';
import {
  createBucketApi,
  createFolderDb,
  deleteBucketApi,
  deleteFileFromSupabase,
  deleteFolderDb,
  downloadFileFromSupabase,
  fetchAllStorageData,
  initializeRequiredBucketsApi,
  uploadFilesToSupabase,
} from './lib/storageService';
import {initSupabase} from './lib/supabase';
import {
  ActivityLogItem,
  BucketItem,
  FileItem,
  FolderItem,
  PageId,
  ToastMessage,
} from './types/storage';

export default function App() {
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);
  const [isBooting, setIsBooting] = useState(true);

  const [currentPage, setCurrentPage] = useState<PageId>('public');
  const [selectedBucket, setSelectedBucket] = useState<string | null>(null);
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [buckets, setBuckets] = useState<BucketItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [activities, setActivities] = useState<ActivityLogItem[]>([]);
  const [isInitializingBuckets, setIsInitializingBuckets] = useState(false);

  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('educloud-theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // Ignore storage access issues
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('educloud-theme', isDarkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage access issues
    }
  }, [isDarkMode]);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, {id, type, title, description}]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    [],
  );

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const refreshData = useCallback(
    async (client: SupabaseClient, adminActive: boolean) => {
      try {
        const data = await fetchAllStorageData(client, adminActive);
        setBuckets(data.buckets);
        setFolders(data.folders);
        setFiles(data.files);
        setActivities(data.activities);
      } catch (err) {
        addToast(
          'error',
          'Gagal memuat data cloud storage',
          err instanceof Error ? err.message : undefined,
        );
      }
    },
    [addToast],
  );

  useEffect(() => {
    let active = true;
    let subscription: {unsubscribe: () => void} | null = null;

    (async () => {
      const {client, configured} = await initSupabase();
      if (!active) return;

      setSupabase(client);
      setIsConfigured(configured);

      if (client) {
        const {data: sessionData} = await client.auth.getSession();
        const session = sessionData.session;
        const loggedIn = Boolean(session?.user);

        if (active) {
          setIsAdminLoggedIn(loggedIn);
          setAdminEmail(session?.user?.email || null);
          setAccessToken(session?.access_token || null);
          if (loggedIn) {
            setCurrentPage((prev) => (prev === 'login' ? 'dashboard' : prev));
          }
        }

        await refreshData(client, loggedIn);

        const {data: authListener} = client.auth.onAuthStateChange((_event, nextSession) => {
          const nextLoggedIn = Boolean(nextSession?.user);
          setIsAdminLoggedIn(nextLoggedIn);
          setAdminEmail(nextSession?.user?.email || null);
          setAccessToken(nextSession?.access_token || null);
          refreshData(client, nextLoggedIn);
        });
        subscription = authListener.subscription;
      }

      if (active) {
        setIsBooting(false);
      }
    })();

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [refreshData]);

  const totalStorageBytes = useMemo(
    () => files.reduce((sum, f) => sum + f.fileSize, 0),
    [files],
  );

  const handleNavigate = (page: PageId, bucketName?: string) => {
    const adminOnlyPages: PageId[] = [
      'dashboard',
      'buckets',
      'bucket-detail',
      'folders',
      'upload',
      'settings',
    ];
    if (adminOnlyPages.includes(page) && !isAdminLoggedIn) {
      setCurrentPage('login');
      addToast('info', 'Login diperlukan', 'Silakan masuk sebagai Administrator terlebih dahulu.');
      return;
    }

    if (bucketName) {
      setSelectedBucket(bucketName);
      setCurrentFolder(null);
    } else if (page !== 'bucket-detail' && page !== 'upload') {
      setSelectedBucket(null);
      setCurrentFolder(null);
    }
    setCurrentPage(page);
  };

  const handleLoginSubmit = async (email: string, password: string) => {
    if (!supabase) {
      throw new Error(
        'Koneksi Supabase belum valid. Periksa kembali VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di Secrets.',
      );
    }
    const {data, error} = await supabase.auth.signInWithPassword({email, password});
    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes('invalid api key')) {
        throw new Error('API Key Supabase tidak valid. Periksa VITE_SUPABASE_ANON_KEY di Secrets.');
      }
      if (msg.includes('email not confirmed')) {
        throw new Error(
          'Email akun belum dikonfirmasi. Buka Supabase -> Authentication -> Users lalu aktifkan konfirmasi user.',
        );
      }
      if (msg.includes('invalid login credentials')) {
        throw new Error('Email atau kata sandi tidak cocok dengan akun di Supabase Authentication.');
      }
      throw new Error(error.message);
    }
    setIsAdminLoggedIn(true);
    setAdminEmail(data.user?.email || email);
    setAccessToken(data.session?.access_token || null);
    setCurrentPage('dashboard');
    await refreshData(supabase, true);
    addToast('success', 'Login berhasil', `Selamat datang, ${data.user?.email || email}`);
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAdminLoggedIn(false);
    setAdminEmail(null);
    setAccessToken(null);
    setSelectedBucket(null);
    setCurrentFolder(null);
    setCurrentPage('public');
    addToast('info', 'Berhasil keluar', 'Anda kembali ke mode akses publik.');
  };

  const handleInitializeRequiredBuckets = async () => {
    if (!supabase || !accessToken) {
      addToast('error', 'Sesi login tidak ditemukan');
      return;
    }
    setIsInitializingBuckets(true);
    try {
      await initializeRequiredBucketsApi(accessToken);
      await refreshData(supabase, true);
      addToast(
        'success',
        '5 Bucket & Folder Wajib berhasil disiapkan',
        'Semua bucket telah dibuat di Supabase Storage.',
      );
    } catch (err) {
      addToast(
        'error',
        'Gagal menyiapkan 5 bucket wajib',
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setIsInitializingBuckets(false);
    }
  };

  const handleCreateBucket = async (name: string, description: string) => {
    if (!supabase || !accessToken) {
      throw new Error('Sesi login tidak ditemukan.');
    }
    await createBucketApi(accessToken, name, description);
    await refreshData(supabase, true);
    addToast('success', `Bucket ${name} berhasil dibuat di Supabase Storage`);
  };

  const handleDeleteBucket = async (bucketName: string) => {
    if (!supabase || !accessToken) {
      addToast('error', 'Sesi login tidak ditemukan');
      return;
    }
    try {
      await deleteBucketApi(accessToken, bucketName);
      if (selectedBucket === bucketName) {
        setSelectedBucket(null);
        setCurrentFolder(null);
        setCurrentPage('buckets');
      }
      await refreshData(supabase, true);
      addToast('info', `Bucket ${bucketName} berhasil dihapus`);
    } catch (err) {
      addToast(
        'error',
        'Gagal menghapus bucket',
        err instanceof Error ? err.message : undefined,
      );
    }
  };

  const handleCreateFolder = async (
    bucketName: string,
    folderName: string,
    parentPath: string | null,
  ) => {
    if (!supabase) throw new Error('Supabase belum siap.');
    await createFolderDb(
      supabase,
      bucketName,
      folderName,
      parentPath,
      adminEmail || 'administrator',
    );
    await refreshData(supabase, true);
    addToast('success', `Folder ${folderName} berhasil dibuat di ${bucketName}`);
  };

  const handleDeleteFolder = async (bucketName: string, folderPath: string) => {
    if (!supabase) return;
    try {
      await deleteFolderDb(
        supabase,
        bucketName,
        folderPath,
        adminEmail || 'administrator',
      );
      if (currentFolder === folderPath || currentFolder?.startsWith(`${folderPath}/`)) {
        setCurrentFolder(null);
      }
      await refreshData(supabase, true);
      addToast('info', `Folder ${folderPath} berhasil dihapus`);
    } catch (err) {
      addToast(
        'error',
        'Gagal menghapus folder',
        err instanceof Error ? err.message : undefined,
      );
    }
  };

  const handleUploadFiles = async (
    bucketName: string,
    folderPath: string,
    selectedFiles: File[],
  ) => {
    if (!supabase) {
      addToast('error', 'Koneksi Supabase belum tersedia');
      return;
    }
    try {
      const count = await uploadFilesToSupabase(
        supabase,
        bucketName,
        folderPath,
        selectedFiles,
        adminEmail || 'administrator',
      );
      await refreshData(supabase, true);
      addToast(
        'success',
        `${count} file berhasil diunggah`,
        `Tersimpan di ${bucketName}/${folderPath || '(root)'}`,
      );
    } catch (err) {
      addToast(
        'error',
        'Upload file gagal',
        err instanceof Error ? err.message : undefined,
      );
    }
  };

  const handleSeedDummyDataset = async (
    onProgress: (done: number, total: number) => void,
  ) => {
    if (!supabase || !accessToken) {
      addToast('error', 'Sesi login administrator tidak ditemukan');
      return;
    }
    try {
      // Pastikan 5 bucket wajib & foldernya tersedia di Supabase terlebih dahulu
      await initializeRequiredBucketsApi(accessToken);

      const total = DUMMY_DATASET_SPECS.length;
      for (let i = 0; i < total; i++) {
        const spec = DUMMY_DATASET_SPECS[i];
        const generatedFile = await buildDummyFile(spec);
        await uploadFilesToSupabase(
          supabase,
          spec.bucketName,
          spec.folderPath,
          [generatedFile],
          adminEmail || 'administrator',
        );
        onProgress(i + 1, total);
      }

      await refreshData(supabase, true);
      addToast(
        'success',
        '15 file dummy berhasil diunggah ke Supabase',
        'Semua bucket kini terisi minimal 3 dokumen dummy.',
      );
    } catch (err) {
      addToast(
        'error',
        'Gagal mengunggah data dummy otomatis',
        err instanceof Error ? err.message : undefined,
      );
    }
  };

  const handleDeleteFile = async (file: FileItem) => {
    if (!supabase) return;
    try {
      await deleteFileFromSupabase(supabase, file, adminEmail || 'administrator');
      await refreshData(supabase, true);
      addToast('info', `File ${file.fileName} berhasil dihapus`);
    } catch (err) {
      addToast(
        'error',
        'Gagal menghapus file',
        err instanceof Error ? err.message : undefined,
      );
    }
  };

  const handleDownloadFile = async (file: FileItem) => {
    if (!supabase) return;
    try {
      await downloadFileFromSupabase(supabase, file);
      addToast('success', `Mengunduh ${file.fileName}`);
    } catch (err) {
      addToast(
        'error',
        'Gagal mengunduh file',
        err instanceof Error ? err.message : undefined,
      );
    }
  };

  const activeBucketObj = buckets.find((b) => b.name === selectedBucket) || null;

  if (isBooting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-blue-900 dark:text-blue-400" />
        <p className="text-xs font-medium">Menghubungkan ke EduCloud Storage...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        currentPage={currentPage}
        selectedBucket={selectedBucket}
        isAdminLoggedIn={isAdminLoggedIn}
        isOpenMobile={isMobileMenuOpen}
        isDarkMode={isDarkMode}
        buckets={buckets}
        totalBytes={totalStorageBytes}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          currentPage={currentPage}
          selectedBucket={selectedBucket}
          currentFolder={currentFolder}
          isAdminLoggedIn={isAdminLoggedIn}
          adminEmail={adminEmail}
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onNavigate={handleNavigate}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentPage}-${selectedBucket ?? 'none'}`}
              initial={{opacity: 0, y: 4}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0}}
              transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
            >
              {currentPage === 'public' && (
                <PublicPortalPage
                  buckets={buckets}
                  folders={folders}
                  files={files}
                  selectedBucket={selectedBucket}
                  onSelectBucket={setSelectedBucket}
                  onNavigate={handleNavigate}
                  onPreviewFile={setPreviewFile}
                  onDownloadFile={handleDownloadFile}
                />
              )}

              {currentPage === 'login' && (
                <LoginPage
                  isConfigured={isConfigured}
                  onLoginSubmit={handleLoginSubmit}
                  onBackToPublic={() => handleNavigate('public')}
                />
              )}

              {currentPage === 'dashboard' && isAdminLoggedIn && (
                <DashboardPage
                  buckets={buckets}
                  folders={folders}
                  files={files}
                  activities={activities}
                  isInitializingBuckets={isInitializingBuckets}
                  onInitializeRequiredBuckets={handleInitializeRequiredBuckets}
                  onNavigate={handleNavigate}
                  onPreviewFile={setPreviewFile}
                  onDownloadFile={handleDownloadFile}
                />
              )}

              {currentPage === 'buckets' && isAdminLoggedIn && (
                <BucketsPage
                  buckets={buckets}
                  isInitializingBuckets={isInitializingBuckets}
                  onInitializeRequiredBuckets={handleInitializeRequiredBuckets}
                  onOpenBucket={(bucketName) => handleNavigate('bucket-detail', bucketName)}
                  onCreateBucket={handleCreateBucket}
                  onDeleteBucket={handleDeleteBucket}
                />
              )}

              {currentPage === 'bucket-detail' && isAdminLoggedIn && activeBucketObj && (
                <BucketDetailPage
                  bucket={activeBucketObj}
                  folders={folders}
                  files={files}
                  currentFolder={currentFolder}
                  onSelectFolder={setCurrentFolder}
                  onBackToBuckets={() => handleNavigate('buckets')}
                  onCreateFolder={handleCreateFolder}
                  onDeleteFolder={handleDeleteFolder}
                  onGoToUpload={(bucketName, folderPath) => {
                    setSelectedBucket(bucketName);
                    setCurrentFolder(folderPath);
                    setCurrentPage('upload');
                  }}
                  onDeleteFile={handleDeleteFile}
                  onPreviewFile={setPreviewFile}
                  onDownloadFile={handleDownloadFile}
                />
              )}

              {currentPage === 'folders' && isAdminLoggedIn && (
                <FoldersPage
                  buckets={buckets}
                  folders={folders}
                  files={files}
                  onOpenFolder={(bucketName, folderPath) => {
                    setSelectedBucket(bucketName);
                    setCurrentFolder(folderPath);
                    setCurrentPage('bucket-detail');
                  }}
                  onCreateFolder={handleCreateFolder}
                />
              )}

              {currentPage === 'upload' && isAdminLoggedIn && (
                <UploadPage
                  buckets={buckets}
                  folders={folders}
                  defaultBucket={selectedBucket}
                  defaultFolder={currentFolder}
                  onUploadFiles={handleUploadFiles}
                  onSeedDummyDataset={handleSeedDummyDataset}
                  onNotify={addToast}
                />
              )}

              {currentPage === 'search' && (
                <SearchPage
                  buckets={buckets}
                  files={files}
                  onPreviewFile={setPreviewFile}
                  onDownloadFile={handleDownloadFile}
                />
              )}

              {currentPage === 'settings' && isAdminLoggedIn && (
                <SettingsPage
                  adminEmail={adminEmail}
                  isDarkMode={isDarkMode}
                  onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
                  onLogout={handleLogout}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <FilePreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={handleDownloadFile}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
