import JSZip from 'jszip';
import {AllowedFileFormat} from '../types/storage';

export interface DummyFileSpec {
  bucketName: string;
  folderPath: string;
  fileName: string;
  format: AllowedFileFormat;
  title: string;
  lines: string[];
  rows?: string[][];
}

export const DUMMY_DATASET_SPECS: DummyFileSpec[] = [
  // 1. bucket-akademik (3 file)
  {
    bucketName: 'bucket-akademik',
    folderPath: 'Data_Mahasiswa',
    fileName: 'data_mahasiswa_dummy.xlsx',
    format: 'XLSX',
    title: 'Data Mahasiswa Dummy - Sistem Informasi (Bukan Data Asli)',
    lines: ['Data Mahasiswa Dummy Semester 5'],
    rows: [
      ['NIM Dummy', 'Nama Dummy', 'Program Studi', 'Semester', 'Status'],
      ['202400001', 'Mahasiswa Dummy 1', 'Sistem Informasi S-1', '5', 'Aktif'],
      ['202400002', 'Mahasiswa Dummy 2', 'Sistem Informasi S-1', '5', 'Aktif'],
      ['202400003', 'Mahasiswa Dummy 3', 'Sistem Informasi S-1', '5', 'Aktif'],
    ],
  },
  {
    bucketName: 'bucket-akademik',
    folderPath: 'Data_Nilai',
    fileName: 'rekap_nilai_cloud_dummy.pdf',
    format: 'PDF',
    title: 'Rekap Nilai Cloud Computing (Data Dummy)',
    lines: [
      'EDUCLOUD STORAGE - DATA DUMMY AKADEMIK',
      'Mata Kuliah: Cloud Computing (3 SKS)',
      'Program Studi: Sistem Informasi S-1',
      '1. 202400001 - Mahasiswa Dummy 1 : Nilai A',
      '2. 202400002 - Mahasiswa Dummy 2 : Nilai A',
      '3. 202400003 - Mahasiswa Dummy 3 : Nilai B+',
      'Catatan: Dokumen ini hanya data simulasi pengujian UAS.',
    ],
  },
  {
    bucketName: 'bucket-akademik',
    folderPath: 'Transkrip_Nilai',
    fileName: 'transkrip_nilai_dummy.pdf',
    format: 'PDF',
    title: 'Transkrip Akademik Dummy',
    lines: [
      'TRANSKRIP NILAI SEMENTARA (SIMULASI DUMMY)',
      'NIM Dummy: 202400001 | Nama: Mahasiswa Dummy 1',
      'Cloud Computing - 3 SKS - A',
      'Basis Data Terdistribusi - 3 SKS - A',
      'Jaringan Komputer - 3 SKS - A-',
      'Catatan: Bukan dokumen resmi dan tanpa data pribadi asli.',
    ],
  },

  // 2. bucket-dosen (3 file)
  {
    bucketName: 'bucket-dosen',
    folderPath: 'Data_Dosen',
    fileName: 'daftar_dosen_dummy.docx',
    format: 'DOCX',
    title: 'Daftar Dosen Pengampu Dummy - Fakultas Ilmu Komputer',
    lines: [
      'DAFTAR DOSEN SIMULASI (DATA DUMMY)',
      '1. Dosen Dummy A, S.Kom., M.Kom. - Cloud Computing',
      '2. Dosen Dummy B, S.Kom., M.Kom. - Rekayasa Perangkat Lunak',
      '3. Dosen Dummy C, S.T., M.Kom. - Keamanan Sistem Informasi',
      'Catatan: Seluruh data pada dokumen ini bersifat fiktif untuk pengujian sistem.',
    ],
  },
  {
    bucketName: 'bucket-dosen',
    folderPath: 'RPS',
    fileName: 'rps_cloud_computing_dummy.pdf',
    format: 'PDF',
    title: 'RPS Mata Kuliah Cloud Computing (Dummy)',
    lines: [
      'RENCANA PEMBELAJARAN SEMESTER (RPS) - DUMMY',
      'Mata Kuliah: Cloud Computing | Bobot: 3 SKS | Semester: 5',
      'Pertemuan 1-4: Konsep Virtualisasi & Model Layanan Cloud (IaaS, PaaS, SaaS)',
      'Pertemuan 5-8: Object Storage, Bucket, & Keamanan Akses Cloud',
      'Pertemuan 9-14: Arsitektur Serverless, Database Cloud, & Deployment',
    ],
  },
  {
    bucketName: 'bucket-dosen',
    folderPath: 'Materi_Pengajaran',
    fileName: 'panduan_pengajaran_dummy.docx',
    format: 'DOCX',
    title: 'Panduan Pengajaran Praktikum Cloud Storage (Dummy)',
    lines: [
      'PANDUAN PENGAJARAN PRAKTIKUM',
      'Topik: Manajemen Object Storage Menggunakan Bucket dan Folder',
      'Tujuan: Mahasiswa mampu mengelola penyimpanan berbasis cloud secara aman.',
      'Dokumen ini digunakan sebagai data uji pada EduCloud Storage.',
    ],
  },

  // 3. bucket-materi (3 file)
  {
    bucketName: 'bucket-materi',
    folderPath: 'Materi_Kuliah',
    fileName: 'materi_pertemuan_1_cloud.pdf',
    format: 'PDF',
    title: 'Materi Kuliah Pertemuan 1 - Pengantar Cloud Storage',
    lines: [
      'MATERI KULIAH PERTEMUAN 1 (DATA DUMMY)',
      'Topik: Pengantar Cloud Computing & Object Bucket Storage',
      '1. Definisi Cloud Storage dan perbedaannya dengan penyimpanan lokal.',
      '2. Konsep Bucket, Object Key/Path, dan Metadata.',
      '3. Keamanan akses berbasis Role dan Row Level Security.',
    ],
  },
  {
    bucketName: 'bucket-materi',
    folderPath: 'Modul_Pembelajaran',
    fileName: 'modul_praktikum_storage.docx',
    format: 'DOCX',
    title: 'Modul Pembelajaran Praktikum Bucket Storage',
    lines: [
      'MODUL PRAKTIKUM EDUCLOUD STORAGE',
      'Bab 1: Membuat Bucket Penyimpanan Akademik',
      'Bab 2: Menyusun Struktur Folder Terorganisir',
      'Bab 3: Upload, Download, Pencarian, dan Deployment Publik',
    ],
  },
  {
    bucketName: 'bucket-materi',
    folderPath: 'Presentasi',
    fileName: 'diagram_arsitektur_cloud.jpg',
    format: 'JPG',
    title: 'Diagram Arsitektur EduCloud Storage',
    lines: [
      'ARSITEKTUR EDUCLOUD STORAGE',
      'Frontend React + Backend API -> Supabase Auth & Object Storage',
      '5 Bucket Akademik | Akses Publik & Login Administrator',
    ],
  },

  // 4. bucket-administrasi (3 file)
  {
    bucketName: 'bucket-administrasi',
    folderPath: 'Surat_Menyurat',
    fileName: 'surat_edaran_akademik_dummy.pdf',
    format: 'PDF',
    title: 'Surat Edaran Akademik Dummy',
    lines: [
      'SURAT EDARAN SIMULASI AKADEMIK (DATA DUMMY)',
      'Nomor: 001/DUMMY/SI-UNPAM/2026',
      'Perihal: Imbauan Pengarsipan Dokumen Digital melalui EduCloud Storage',
      'Seluruh bagian akademik diharap mengunggah dokumen ke bucket sesuai kategori.',
    ],
  },
  {
    bucketName: 'bucket-administrasi',
    folderPath: 'Dokumen_Keuangan',
    fileName: 'anggaran_lab_komputer_dummy.xlsx',
    format: 'XLSX',
    title: 'Rencana Anggaran Operasional Lab Cloud (Dummy)',
    lines: ['Anggaran Simulasi'],
    rows: [
      ['Kode Pos', 'Kebutuhan Simulasi', 'Unit', 'Estimasi Dummy (Rp)'],
      ['ADM-01', 'Langganan Cloud Storage', '12 Bulan', '0 (Free Tier)'],
      ['ADM-02', 'Hosting Web Server', '12 Bulan', '0 (Free Tier)'],
      ['ADM-03', 'Pemeliharaan Jaringan Lab', '1 Tahun', '1.500.000'],
    ],
  },
  {
    bucketName: 'bucket-administrasi',
    folderPath: 'Dokumen_Operasional',
    fileName: 'sop_pengelolaan_dokumen.docx',
    format: 'DOCX',
    title: 'SOP Pengelolaan Dokumen Cloud Institusi (Dummy)',
    lines: [
      'STANDAR OPERASIONAL PROSEDUR (SOP) DUMMY',
      '1. Semua file wajib diberi nama yang jelas tanpa spasi berlebih.',
      '2. Administrator memeriksa kecocokan bucket sebelum mengunggah.',
      '3. Dokumen sensitif dilarang diunggah ke bucket publik.',
    ],
  },

  // 5. bucket-arsip (3 file)
  {
    bucketName: 'bucket-arsip',
    folderPath: 'Arsip_Akademik',
    fileName: 'arsip_kalender_akademik_2026.pdf',
    format: 'PDF',
    title: 'Arsip Kalender Akademik 2026/2027 (Dummy)',
    lines: [
      'ARSIP KALENDER AKADEMIK 2026/2027 (DATA DUMMY)',
      'Semester Gasal: September 2026 - Januari 2027',
      'Ujian Akhir Semester: Desember 2026',
      'Pengumpulan Proyek Cloud Computing: Akhir Semester Gasal',
    ],
  },
  {
    bucketName: 'bucket-arsip',
    folderPath: 'Arsip_Mahasiswa',
    fileName: 'arsip_rekap_angkatan_dummy.xlsx',
    format: 'XLSX',
    title: 'Arsip Rekap Mahasiswa Angkatan (Dummy)',
    lines: ['Arsip Mahasiswa'],
    rows: [
      ['Angkatan', 'Program Studi', 'Jumlah Simulasi', 'Keterangan'],
      ['2024', 'Sistem Informasi S-1', '120', 'Data Dummy Arsip'],
      ['2025', 'Sistem Informasi S-1', '135', 'Data Dummy Arsip'],
      ['2026', 'Sistem Informasi S-1', '140', 'Data Dummy Arsip'],
    ],
  },
  {
    bucketName: 'bucket-arsip',
    folderPath: 'Arsip_Dosen',
    fileName: 'arsip_sertifikat_pelatihan.jpg',
    format: 'JPG',
    title: 'Arsip Sertifikat Pelatihan Cloud (Dummy)',
    lines: [
      'SERTIFIKAT PELATIHAN CLOUD COMPUTING (DUMMY)',
      'Diberikan kepada: Dosen Pengajar Simulasi',
      'Tema: Implementasi Object Storage pada Institusi Pendidikan',
    ],
  },
];

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function createPdfFile(fileName: string, title: string, lines: string[]): File {
  const encoder = new TextEncoder();
  const contentOps: string[] = [
    'BT',
    '/F1 15 Tf',
    '50 780 Td',
    `(${escapePdfText(title)}) Tj`,
    '/F1 11 Tf',
    '0 -28 Td',
  ];

  for (const line of lines) {
    contentOps.push(`(${escapePdfText(line)}) Tj`);
    contentOps.push('0 -18 Td');
  }
  contentOps.push('ET');
  const streamStr = contentOps.join('\n');
  const streamByteLen = encoder.encode(streamStr).length;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${streamStr}\nendstream\nendobj\n`,
  ];

  let pdfStr = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(encoder.encode(pdfStr).length);
    pdfStr += obj;
  }

  const xrefOffset = encoder.encode(pdfStr).length;
  pdfStr += `xref\n0 ${objects.length + 1}\n`;
  pdfStr += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdfStr += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdfStr += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  const bytes = encoder.encode(pdfStr);
  return new File([bytes], fileName, {type: 'application/pdf'});
}

export async function createDocxFile(
  fileName: string,
  title: string,
  lines: string[],
): Promise<File> {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
  );

  const paragraphs = [title, ...lines]
    .map(
      (line) =>
        `<w:p><w:r><w:t>${escapeXml(line)}</w:t></w:r></w:p>`,
    )
    .join('');

  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${paragraphs}<w:sectPr/></w:body>
</w:document>`,
  );

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType:
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  return new File([blob], fileName, {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

function columnLetters(index: number): string {
  let letters = '';
  let n = index;
  while (n >= 0) {
    letters = String.fromCharCode((n % 26) + 65) + letters;
    n = Math.floor(n / 26) - 1;
  }
  return letters;
}

export async function createXlsxFile(
  fileName: string,
  title: string,
  rows: string[][],
): Promise<File> {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`,
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
  );

  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="DataDummy" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`,
  );

  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`,
  );

  const allRows: string[][] = [[title], ...rows];
  const sheetRowsXml = allRows
    .map((row, rowIdx) => {
      const rNum = rowIdx + 1;
      const cellsXml = row
        .map((cellVal, colIdx) => {
          const ref = `${columnLetters(colIdx)}${rNum}`;
          return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(cellVal)}</t></is></c>`;
        })
        .join('');
      return `<row r="${rNum}">${cellsXml}</row>`;
    })
    .join('');

  zip.file(
    'xl/worksheets/sheet1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${sheetRowsXml}</sheetData>
</worksheet>`,
  );

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  return new File([blob], fileName, {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

export async function createJpgFile(
  fileName: string,
  title: string,
  lines: string[],
): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Background putih bersih
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header biru tua EduCloud
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, canvas.width, 110);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('EduCloud Storage — Dokumen Simulasi Akademik', 48, 66);

    // Bingkai kartu konten
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 150, canvas.width - 96, 330);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(title, 80, 210);

    ctx.fillStyle = '#334155';
    ctx.font = '18px sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, 80, 265 + idx * 36);
    });

    ctx.fillStyle = '#64748b';
    ctx.font = '14px monospace';
    ctx.fillText(
      'Data Dummy Pengujian Sistem · Program Studi Sistem Informasi Universitas Pamulang',
      80,
      448,
    );
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Gagal membuat gambar JPG.'))),
      'image/jpeg',
      0.92,
    );
  });

  return new File([blob], fileName, {type: 'image/jpeg'});
}

export async function buildDummyFile(spec: DummyFileSpec): Promise<File> {
  if (spec.format === 'PDF') {
    return createPdfFile(spec.fileName, spec.title, spec.lines);
  }
  if (spec.format === 'DOCX') {
    return createDocxFile(spec.fileName, spec.title, spec.lines);
  }
  if (spec.format === 'XLSX') {
    return createXlsxFile(
      spec.fileName,
      spec.title,
      spec.rows || [['Keterangan'], ...spec.lines.map((l) => [l])],
    );
  }
  return createJpgFile(spec.fileName, spec.title, spec.lines);
}

export async function downloadSampleFilesZip(): Promise<void> {
  const zip = new JSZip();
  const sampleSpecs = [
    DUMMY_DATASET_SPECS[1], // PDF
    DUMMY_DATASET_SPECS[3], // DOCX
    DUMMY_DATASET_SPECS[0], // XLSX
    DUMMY_DATASET_SPECS[8], // JPG
  ];

  for (const spec of sampleSpecs) {
    const file = await buildDummyFile(spec);
    zip.file(file.name, file);
  }

  const blob = await zip.generateAsync({type: 'blob'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'contoh_file_dummy_educloud.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
