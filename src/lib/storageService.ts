import {SupabaseClient} from '@supabase/supabase-js';
import {
  ActivityLogItem,
  AllowedFileFormat,
  BucketItem,
  FileItem,
  FolderItem,
} from '../types/storage';

interface DbBucketRow {
  name: string;
  description: string;
  is_public: boolean;
  created_at: string;
}

interface DbFolderRow {
  id: string;
  bucket_name: string;
  folder_path: string;
  folder_name: string;
  parent_path: string | null;
  created_at: string;
}

interface DbFileRow {
  id: string;
  bucket_name: string;
  folder_path: string;
  file_name: string;
  storage_path: string;
  file_size: number;
  file_format: AllowedFileFormat;
  mime_type: string;
  uploaded_by: string;
  created_at: string;
}

interface DbActivityRow {
  id: string;
  action: ActivityLogItem['action'];
  target_name: string;
  bucket_name: string;
  detail: string;
  actor_email: string;
  created_at: string;
}

export async function fetchAllStorageData(
  client: SupabaseClient,
  isAdmin: boolean,
): Promise<{
  buckets: BucketItem[];
  folders: FolderItem[];
  files: FileItem[];
  activities: ActivityLogItem[];
}> {
  let bucketRows: DbBucketRow[] = [];

  try {
    const apiRes = await fetch('/api/buckets');
    if (apiRes.ok) {
      const payload = (await apiRes.json()) as {buckets?: DbBucketRow[]};
      if (Array.isArray(payload.buckets)) {
        bucketRows = payload.buckets;
      }
    }
  } catch {
    // Fallback ke query tabel jika endpoint backend tidak terjangkau
  }

  if (bucketRows.length === 0) {
    const {data} = await client
      .from('storage_buckets')
      .select('*')
      .order('created_at', {ascending: true});
    bucketRows = (data as DbBucketRow[] | null) || [];
  }

  const [{data: folderData}, {data: fileData}] = await Promise.all([
    client.from('storage_folders').select('*').order('folder_path', {ascending: true}),
    client.from('storage_files').select('*').order('created_at', {ascending: false}),
  ]);

  let activityRows: DbActivityRow[] = [];
  if (isAdmin) {
    const {data: actData} = await client
      .from('activity_logs')
      .select('*')
      .order('created_at', {ascending: false})
      .limit(20);
    activityRows = (actData as DbActivityRow[] | null) || [];
  }

  const folders: FolderItem[] = ((folderData as DbFolderRow[] | null) || []).map((row) => ({
    id: row.id,
    bucketName: row.bucket_name,
    folderPath: row.folder_path,
    folderName: row.folder_name,
    parentPath: row.parent_path,
    createdAt: row.created_at,
  }));

  const files: FileItem[] = ((fileData as DbFileRow[] | null) || []).map((row) => {
    const {data: urlData} = client.storage
      .from(row.bucket_name)
      .getPublicUrl(row.storage_path);
    return {
      id: row.id,
      bucketName: row.bucket_name,
      folderPath: row.folder_path,
      fileName: row.file_name,
      storagePath: row.storage_path,
      fileSize: Number(row.file_size) || 0,
      fileFormat: row.file_format,
      mimeType: row.mime_type,
      uploadedBy: row.uploaded_by,
      createdAt: row.created_at,
      publicUrl: urlData?.publicUrl,
    };
  });

  const buckets: BucketItem[] = bucketRows.map((row) => {
    const bFolders = folders.filter((f) => f.bucketName === row.name);
    const bFiles = files.filter((f) => f.bucketName === row.name);
    const totalBytes = bFiles.reduce((sum, f) => sum + f.fileSize, 0);
    return {
      name: row.name,
      description: row.description,
      isPublic: row.is_public,
      createdAt: row.created_at,
      folderCount: bFolders.length,
      fileCount: bFiles.length,
      totalBytes,
    };
  });

  const activities: ActivityLogItem[] = activityRows.map((row) => ({
    id: row.id,
    action: row.action,
    targetName: row.target_name,
    bucketName: row.bucket_name,
    detail: row.detail,
    actorEmail: row.actor_email,
    createdAt: row.created_at,
  }));

  return {buckets, folders, files, activities};
}

export async function initializeRequiredBucketsApi(accessToken: string): Promise<void> {
  const res = await fetch('/api/buckets/init-defaults', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const payload = (await res.json()) as {error?: string};
  if (!res.ok) {
    throw new Error(payload.error || 'Gagal menginisialisasi 5 bucket wajib.');
  }
}

export async function createBucketApi(
  accessToken: string,
  name: string,
  description: string,
): Promise<void> {
  const res = await fetch('/api/buckets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({name, description}),
  });
  const payload = (await res.json()) as {error?: string};
  if (!res.ok) {
    throw new Error(payload.error || 'Gagal membuat bucket di Supabase.');
  }
}

export async function deleteBucketApi(accessToken: string, name: string): Promise<void> {
  const res = await fetch(`/api/buckets/${encodeURIComponent(name)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const payload = (await res.json()) as {error?: string};
  if (!res.ok) {
    throw new Error(payload.error || 'Gagal menghapus bucket.');
  }
}

export async function createFolderDb(
  client: SupabaseClient,
  bucketName: string,
  folderName: string,
  parentPath: string | null,
  adminEmail: string,
): Promise<void> {
  const folderPath = parentPath ? `${parentPath}/${folderName}` : folderName;
  const {data: userData} = await client.auth.getUser();

  const {error} = await client.from('storage_folders').insert({
    bucket_name: bucketName,
    folder_path: folderPath,
    folder_name: folderName,
    parent_path: parentPath,
    created_by: userData.user?.id || null,
  });

  if (error) {
    throw new Error(error.message);
  }

  await client.from('activity_logs').insert({
    action: 'CREATE_FOLDER',
    target_name: folderPath,
    bucket_name: bucketName,
    detail: `Membuat folder ${folderPath}`,
    actor_email: adminEmail,
  });
}

export async function deleteFolderDb(
  client: SupabaseClient,
  bucketName: string,
  folderPath: string,
  adminEmail: string,
): Promise<void> {
  // Cari semua file di folder tersebut & subfolder di bawahnya
  const {data: matchingFiles} = await client
    .from('storage_files')
    .select('id, storage_path, folder_path')
    .eq('bucket_name', bucketName);

  const affectedFiles = ((matchingFiles as {id: string; storage_path: string; folder_path: string}[]) || []).filter(
    (f) => f.folder_path === folderPath || f.folder_path.startsWith(`${folderPath}/`),
  );

  if (affectedFiles.length > 0) {
    const paths = affectedFiles.map((f) => f.storage_path);
    const {error: removeErr} = await client.storage.from(bucketName).remove(paths);
    if (removeErr) {
      throw new Error(`Gagal menghapus file dari Storage: ${removeErr.message}`);
    }
    const ids = affectedFiles.map((f) => f.id);
    await client.from('storage_files').delete().in('id', ids);
  }

  const {data: matchingFolders} = await client
    .from('storage_folders')
    .select('id, folder_path')
    .eq('bucket_name', bucketName);

  const affectedFolderIds = ((matchingFolders as {id: string; folder_path: string}[]) || [])
    .filter((f) => f.folder_path === folderPath || f.folder_path.startsWith(`${folderPath}/`))
    .map((f) => f.id);

  if (affectedFolderIds.length > 0) {
    const {error: delFolderErr} = await client
      .from('storage_folders')
      .delete()
      .in('id', affectedFolderIds);
    if (delFolderErr) {
      throw new Error(delFolderErr.message);
    }
  }

  await client.from('activity_logs').insert({
    action: 'DELETE_FOLDER',
    target_name: folderPath,
    bucket_name: bucketName,
    detail: `Menghapus folder ${folderPath}`,
    actor_email: adminEmail,
  });
}

function detectFormat(fileName: string): AllowedFileFormat {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  if (ext === 'pdf') return 'PDF';
  if (ext === 'docx') return 'DOCX';
  if (ext === 'xlsx') return 'XLSX';
  if (ext === 'jpg' || ext === 'jpeg') return 'JPG';
  throw new Error(`Format file "${fileName}" tidak didukung. Gunakan PDF, DOCX, XLSX, atau JPG.`);
}

export async function uploadFilesToSupabase(
  client: SupabaseClient,
  bucketName: string,
  folderPath: string,
  files: File[],
  adminEmail: string,
): Promise<number> {
  let uploadedCount = 0;

  for (const file of files) {
    const format = detectFormat(file.name);
    const safeName = file.name.trim().replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = folderPath ? `${folderPath}/${safeName}` : safeName;

    const {error: uploadErr} = await client.storage
      .from(bucketName)
      .upload(storagePath, file, {
        upsert: true,
        contentType: file.type || undefined,
      });

    if (uploadErr) {
      throw new Error(`Gagal mengunggah ${file.name}: ${uploadErr.message}`);
    }

    const {error: dbErr} = await client.from('storage_files').upsert(
      {
        bucket_name: bucketName,
        folder_path: folderPath,
        file_name: file.name,
        storage_path: storagePath,
        file_size: file.size,
        file_format: format,
        mime_type: file.type || 'application/octet-stream',
        uploaded_by: adminEmail,
      },
      {onConflict: 'bucket_name,storage_path'},
    );

    if (dbErr) {
      throw new Error(`File terunggah, namun gagal menyimpan metadata ${file.name}: ${dbErr.message}`);
    }

    await client.from('activity_logs').insert({
      action: 'UPLOAD',
      target_name: file.name,
      bucket_name: bucketName,
      detail: `Mengunggah ${file.name} ke ${bucketName}/${folderPath || '(root)'}`,
      actor_email: adminEmail,
    });

    uploadedCount += 1;
  }

  return uploadedCount;
}

export async function downloadFileFromSupabase(
  client: SupabaseClient,
  file: FileItem,
): Promise<void> {
  const {data, error} = await client.storage
    .from(file.bucketName)
    .download(file.storagePath);

  if (error || !data) {
    throw new Error(error?.message || 'Gagal mengunduh file dari cloud storage.');
  }

  const blobUrl = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = file.fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(blobUrl);
}

export async function deleteFileFromSupabase(
  client: SupabaseClient,
  file: FileItem,
  adminEmail: string,
): Promise<void> {
  const {error: storageErr} = await client.storage
    .from(file.bucketName)
    .remove([file.storagePath]);

  if (storageErr) {
    throw new Error(`Gagal menghapus file dari Supabase Storage: ${storageErr.message}`);
  }

  const {error: dbErr} = await client.from('storage_files').delete().eq('id', file.id);
  if (dbErr) {
    throw new Error(`Gagal menghapus metadata file: ${dbErr.message}`);
  }

  await client.from('activity_logs').insert({
    action: 'DELETE_FILE',
    target_name: file.fileName,
    bucket_name: file.bucketName,
    detail: `Menghapus file ${file.fileName}`,
    actor_email: adminEmail,
  });
}
