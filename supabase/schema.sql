-- =====================================================================
-- EDUCLOUD STORAGE - SKEMA DATABASE POSTGRESQL & ROW LEVEL SECURITY
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- 1. Tabel Metadata Bucket
CREATE TABLE IF NOT EXISTS public.storage_buckets (
  name TEXT PRIMARY KEY,
  description TEXT NOT NULL DEFAULT '',
  is_public BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Tabel Struktur Folder
CREATE TABLE IF NOT EXISTS public.storage_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_name TEXT NOT NULL REFERENCES public.storage_buckets(name) ON DELETE CASCADE,
  folder_path TEXT NOT NULL,
  folder_name TEXT NOT NULL,
  parent_path TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (bucket_name, folder_path)
);

-- 3. Tabel Metadata File
CREATE TABLE IF NOT EXISTS public.storage_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_name TEXT NOT NULL REFERENCES public.storage_buckets(name) ON DELETE CASCADE,
  folder_path TEXT NOT NULL DEFAULT '',
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  file_format TEXT NOT NULL CHECK (file_format IN ('PDF', 'DOCX', 'XLSX', 'JPG')),
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  uploaded_by TEXT NOT NULL DEFAULT 'administrator',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (bucket_name, storage_path)
);

-- 4. Tabel Log Aktivitas Upload & Manajemen
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,
  target_name TEXT NOT NULL,
  bucket_name TEXT NOT NULL,
  detail TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Aktifkan Row Level Security (RLS) pada semua tabel
ALTER TABLE public.storage_buckets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- 6. Kebijakan Akses Publik (Read-Only untuk Portal Dosen) & Admin (Full CRUD)
-- storage_buckets
DROP POLICY IF EXISTS "Publik dapat membaca daftar bucket" ON public.storage_buckets;
CREATE POLICY "Publik dapat membaca daftar bucket"
  ON public.storage_buckets FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin dapat mengelola bucket" ON public.storage_buckets;
CREATE POLICY "Admin dapat mengelola bucket"
  ON public.storage_buckets FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- storage_folders
DROP POLICY IF EXISTS "Publik dapat membaca daftar folder" ON public.storage_folders;
CREATE POLICY "Publik dapat membaca daftar folder"
  ON public.storage_folders FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin dapat mengelola folder" ON public.storage_folders;
CREATE POLICY "Admin dapat mengelola folder"
  ON public.storage_folders FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- storage_files
DROP POLICY IF EXISTS "Publik dapat membaca metadata file" ON public.storage_files;
CREATE POLICY "Publik dapat membaca metadata file"
  ON public.storage_files FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin dapat mengelola metadata file" ON public.storage_files;
CREATE POLICY "Admin dapat mengelola metadata file"
  ON public.storage_files FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- activity_logs
DROP POLICY IF EXISTS "Admin dapat membaca dan mencatat log aktivitas" ON public.activity_logs;
CREATE POLICY "Admin dapat membaca dan mencatat log aktivitas"
  ON public.activity_logs FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 7. Kebijakan Keamanan Supabase Storage (storage.objects)
DROP POLICY IF EXISTS "Publik dapat melihat dan mengunduh file" ON storage.objects;
CREATE POLICY "Publik dapat melihat dan mengunduh file"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin dapat mengunggah file ke storage" ON storage.objects;
CREATE POLICY "Admin dapat mengunggah file ke storage"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin dapat memperbarui file di storage" ON storage.objects;
CREATE POLICY "Admin dapat memperbarui file di storage"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin dapat menghapus file di storage" ON storage.objects;
CREATE POLICY "Admin dapat menghapus file di storage"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (true);

-- 8. Hak akses tabel PostgreSQL (wajib agar Portal Publik & Admin dapat mengakses tabel)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON public.storage_buckets, public.storage_folders, public.storage_files TO anon;
GRANT ALL ON public.storage_buckets, public.storage_folders, public.storage_files, public.activity_logs TO authenticated, service_role;

