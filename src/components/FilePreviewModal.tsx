import JSZip from 'jszip';
import {
  AlertCircle,
  Download,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Loader2,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {FileItem, formatBytes} from '../types/storage';

interface FilePreviewModalProps {
  file: FileItem | null;
  onClose: () => void;
  onDownload: (file: FileItem) => void;
}

interface DocxParagraph {
  text: string;
  isHeading?: boolean;
  isBold?: boolean;
}

interface DocxPreviewData {
  paragraphs: DocxParagraph[];
  tables: string[][][];
}

interface SheetPreview {
  name: string;
  rows: string[][];
}

function colRefToIndex(ref: string): number {
  const letters = ref.replace(/[0-9]/g, '').toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, col - 1);
}

function colIndexToLetter(index: number): string {
  let letters = '';
  let n = index;
  while (n >= 0) {
    letters = String.fromCharCode((n % 26) + 65) + letters;
    n = Math.floor(n / 26) - 1;
  }
  return letters;
}

function getElementsByLocalName(root: Document | Element, localName: string): Element[] {
  const result: Element[] = [];
  const all = root.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if (el.localName === localName) {
      result.push(el);
    }
  }
  return result;
}

async function parseDocxBuffer(buffer: ArrayBuffer): Promise<DocxPreviewData> {
  const zip = await JSZip.loadAsync(buffer);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('Struktur dokumen Word (word/document.xml) tidak ditemukan.');
  }

  const xmlText = await docFile.async('text');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

  const body = getElementsByLocalName(xmlDoc, 'body')[0] || xmlDoc.documentElement;
  const paragraphs: DocxParagraph[] = [];
  const tables: string[][][] = [];

  for (let i = 0; i < body.children.length; i++) {
    const child = body.children[i];
    if (child.localName === 'p') {
      const textNodes = getElementsByLocalName(child, 't');
      const text = textNodes.map((n) => n.textContent || '').join('');
      const pStyle = getElementsByLocalName(child, 'pStyle')[0];
      const styleVal = pStyle?.getAttribute('w:val') || pStyle?.getAttribute('val') || '';
      const hasBold = getElementsByLocalName(child, 'b').length > 0;
      const isHeading = /heading|title/i.test(styleVal);

      if (text.trim().length > 0) {
        paragraphs.push({text, isHeading, isBold: hasBold});
      }
    } else if (child.localName === 'tbl') {
      const rows: string[][] = [];
      const trNodes = getElementsByLocalName(child, 'tr');
      for (const tr of trNodes) {
        const rowCells: string[] = [];
        const tcNodes = getElementsByLocalName(tr, 'tc');
        for (const tc of tcNodes) {
          const cellText = getElementsByLocalName(tc, 't')
            .map((t) => t.textContent || '')
            .join(' ')
            .trim();
          rowCells.push(cellText);
        }
        if (rowCells.length > 0) rows.push(rowCells);
      }
      if (rows.length > 0) tables.push(rows);
    }
  }

  return {paragraphs, tables};
}

async function parseXlsxBuffer(buffer: ArrayBuffer): Promise<SheetPreview[]> {
  const zip = await JSZip.loadAsync(buffer);

  // 1. Baca sharedStrings jika ada (umum pada file Excel asli)
  const sharedStrings: string[] = [];
  const sharedFile = zip.file('xl/sharedStrings.xml');
  if (sharedFile) {
    const ssXml = await sharedFile.async('text');
    const ssDoc = new DOMParser().parseFromString(ssXml, 'application/xml');
    const siNodes = getElementsByLocalName(ssDoc, 'si');
    for (const si of siNodes) {
      const text = getElementsByLocalName(si, 't')
        .map((t) => t.textContent || '')
        .join('');
      sharedStrings.push(text);
    }
  }

  // 2. Baca nama sheet dari xl/workbook.xml
  const sheetNames: string[] = [];
  const wbFile = zip.file('xl/workbook.xml');
  if (wbFile) {
    const wbXml = await wbFile.async('text');
    const wbDoc = new DOMParser().parseFromString(wbXml, 'application/xml');
    const sheetNodes = getElementsByLocalName(wbDoc, 'sheet');
    for (const s of sheetNodes) {
      const name = s.getAttribute('name');
      if (name) sheetNames.push(name);
    }
  }

  // 3. Kumpulkan file worksheet urut berdasarkan nomor sheet
  const worksheetPaths = Object.keys(zip.files)
    .filter((p) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(p))
    .sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)?.[0] || '0', 10);
      const numB = parseInt(b.match(/\d+/)?.[0] || '0', 10);
      return numA - numB;
    });

  if (worksheetPaths.length === 0) {
    throw new Error('Tidak ada lembar kerja (worksheet) ditemukan pada file XLSX.');
  }

  const sheets: SheetPreview[] = [];
  const parser = new DOMParser();

  for (let sIdx = 0; sIdx < worksheetPaths.length; sIdx++) {
    const path = worksheetPaths[sIdx];
    const wsXml = await zip.file(path)!.async('text');
    const wsDoc = parser.parseFromString(wsXml, 'application/xml');
    const rowNodes = getElementsByLocalName(wsDoc, 'row');

    const parsedRows: string[][] = [];
    let maxCols = 0;

    for (const rowNode of rowNodes) {
      const cellNodes = getElementsByLocalName(rowNode, 'c');
      const rowValues: string[] = [];

      for (let cIdx = 0; cIdx < cellNodes.length; cIdx++) {
        const cell = cellNodes[cIdx];
        const ref = cell.getAttribute('r');
        const targetCol = ref ? colRefToIndex(ref) : cIdx;
        const typeAttr = cell.getAttribute('t') || '';

        let val = '';
        if (typeAttr === 'inlineStr') {
          val = getElementsByLocalName(cell, 't')
            .map((t) => t.textContent || '')
            .join('');
        } else if (typeAttr === 's') {
          const vText = getElementsByLocalName(cell, 'v')[0]?.textContent || '';
          const idx = parseInt(vText, 10);
          val = Number.isNaN(idx) ? '' : sharedStrings[idx] ?? '';
        } else {
          const vNode = getElementsByLocalName(cell, 'v')[0];
          const tNodes = getElementsByLocalName(cell, 't');
          if (vNode) {
            val = vNode.textContent || '';
            if (typeAttr === 'b') {
              val = val === '1' ? 'TRUE' : 'FALSE';
            }
          } else if (tNodes.length > 0) {
            val = tNodes.map((t) => t.textContent || '').join('');
          }
        }

        while (rowValues.length <= targetCol) {
          rowValues.push('');
        }
        rowValues[targetCol] = val;
        maxCols = Math.max(maxCols, rowValues.length);
      }

      parsedRows.push(rowValues);
    }

    // Samakan panjang kolom tiap baris
    const normalizedRows = parsedRows.map((r) => {
      const copy = [...r];
      while (copy.length < maxCols) copy.push('');
      return copy;
    });

    sheets.push({
      name: sheetNames[sIdx] || `Sheet ${sIdx + 1}`,
      rows: normalizedRows,
    });
  }

  return sheets;
}

export function FilePreviewModal({file, onClose, onDownload}: FilePreviewModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [docxData, setDocxData] = useState<DocxPreviewData | null>(null);
  const [xlsxSheets, setXlsxSheets] = useState<SheetPreview[] | null>(null);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let createdBlobUrl: string | null = null;

    setPreviewError(null);
    setPdfBlobUrl(null);
    setDocxData(null);
    setXlsxSheets(null);
    setActiveSheetIdx(0);

    if (!file || !file.publicUrl) {
      return undefined;
    }

    if (file.fileFormat === 'JPG') {
      return undefined;
    }

    setIsLoading(true);

    (async () => {
      try {
        const res = await fetch(file.publicUrl!);
        if (!res.ok) {
          throw new Error(`Gagal memuat file (${res.status})`);
        }
        const buffer = await res.arrayBuffer();
        if (cancelled) return;

        if (file.fileFormat === 'PDF') {
          const blob = new Blob([buffer], {type: 'application/pdf'});
          createdBlobUrl = URL.createObjectURL(blob);
          setPdfBlobUrl(createdBlobUrl);
        } else if (file.fileFormat === 'DOCX') {
          const parsed = await parseDocxBuffer(buffer);
          if (!cancelled) setDocxData(parsed);
        } else if (file.fileFormat === 'XLSX') {
          const sheets = await parseXlsxBuffer(buffer);
          if (!cancelled) setXlsxSheets(sheets);
        }
      } catch (err) {
        if (!cancelled) {
          setPreviewError(
            err instanceof Error
              ? err.message
              : 'Gagal memproses pratinjau dokumen ini.',
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      if (createdBlobUrl) {
        URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [file]);

  if (!file) return null;

  const activeSheet = xlsxSheets?.[activeSheetIdx] || null;
  const maxCols = activeSheet
    ? activeSheet.rows.reduce((max, r) => Math.max(max, r.length), 0)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[1px] p-4">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xl flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/80 text-blue-900 dark:text-blue-400 shrink-0">
              {file.fileFormat === 'XLSX' ? (
                <FileSpreadsheet className="h-4 w-4" />
              ) : file.fileFormat === 'JPG' ? (
                <ImageIcon className="h-4 w-4" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {file.fileName}
              </h3>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                {file.bucketName}/{file.folderPath || '(root)'} · {file.fileFormat} ·{' '}
                {formatBytes(file.fileSize)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onDownload(file)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              aria-label="Tutup pratinjau"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body Modal */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-center min-h-[320px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-600 dark:text-slate-300">
              <Loader2 className="h-7 w-7 animate-spin text-blue-900 dark:text-blue-400" />
              <p className="text-xs font-medium">
                Memuat pratinjau dokumen {file.fileFormat}...
              </p>
            </div>
          ) : previewError ? (
            <div className="text-center space-y-3 py-10 max-w-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400">
                <AlertCircle className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Pratinjau gagal dimuat
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{previewError}</p>
              <button
                type="button"
                onClick={() => onDownload(file)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Unduh File</span>
              </button>
            </div>
          ) : file.publicUrl && file.fileFormat === 'JPG' ? (
            <img
              src={file.publicUrl}
              alt={file.fileName}
              referrerPolicy="no-referrer"
              className="max-h-[70vh] rounded-lg object-contain shadow-sm bg-white"
            />
          ) : file.fileFormat === 'PDF' && (pdfBlobUrl || file.publicUrl) ? (
            <div className="w-full space-y-2">
              <iframe
                src={pdfBlobUrl || file.publicUrl}
                title={file.fileName}
                className="w-full h-[65vh] rounded-xl border border-slate-200 dark:border-slate-800 bg-white shadow-sm"
              />
              {file.publicUrl && (
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                  <span>Pratinjau dokumen PDF</span>
                  <a
                    href={file.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-900 dark:text-blue-400 hover:underline"
                  >
                    Buka PDF di tab baru →
                  </a>
                </div>
              )}
            </div>
          ) : file.fileFormat === 'DOCX' && docxData ? (
            <div className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-slate-900 shadow-sm p-6 sm:p-10 space-y-4">
              {docxData.paragraphs.length === 0 && docxData.tables.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">
                  Dokumen Word ini tidak memiliki teks yang dapat ditampilkan.
                </p>
              ) : (
                <>
                  {docxData.paragraphs.map((p, idx) =>
                    idx === 0 || p.isHeading ? (
                      <h4
                        key={idx}
                        className="font-display text-base sm:text-lg font-bold text-blue-950 border-b border-slate-200 pb-2"
                      >
                        {p.text}
                      </h4>
                    ) : (
                      <p
                        key={idx}
                        className={`text-sm leading-relaxed text-slate-700 ${
                          p.isBold ? 'font-semibold text-slate-900' : ''
                        }`}
                      >
                        {p.text}
                      </p>
                    ),
                  )}

                  {docxData.tables.map((table, tIdx) => (
                    <div key={tIdx} className="overflow-x-auto pt-2">
                      <table className="w-full border-collapse border border-slate-300 text-xs">
                        <tbody>
                          {table.map((row, rIdx) => (
                            <tr key={rIdx} className={rIdx === 0 ? 'bg-slate-100 font-semibold' : ''}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="border border-slate-300 px-3 py-2 text-slate-800"
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </>
              )}
            </div>
          ) : file.fileFormat === 'XLSX' && activeSheet ? (
            <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              {xlsxSheets && xlsxSheets.length > 1 && (
                <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 overflow-x-auto">
                  {xlsxSheets.map((sheet, idx) => (
                    <button
                      key={sheet.name}
                      type="button"
                      onClick={() => setActiveSheetIdx(idx)}
                      className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        idx === activeSheetIdx
                          ? 'bg-blue-900 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                      }`}
                    >
                      {sheet.name}
                    </button>
                  ))}
                </div>
              )}

              <div className="overflow-x-auto max-h-[64vh]">
                {activeSheet.rows.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-10">
                    Sheet ini kosong.
                  </p>
                ) : (
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="w-10 border-b border-r border-slate-200 dark:border-slate-700 px-2.5 py-2 text-center font-mono">
                          #
                        </th>
                        {Array.from({length: maxCols}).map((_, cIdx) => (
                          <th
                            key={cIdx}
                            className="border-b border-r last:border-r-0 border-slate-200 dark:border-slate-700 px-3 py-2 font-mono font-semibold text-center"
                          >
                            {colIndexToLetter(cIdx)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {activeSheet.rows.map((row, rIdx) => {
                        const isTitleRow = rIdx === 0 && row.filter(Boolean).length === 1;
                        const isHeaderRow = rIdx === 1 && row.filter(Boolean).length > 1;
                        return (
                          <tr
                            key={rIdx}
                            className={
                              isTitleRow
                                ? 'bg-blue-50/70 dark:bg-blue-950/40 font-semibold text-blue-950 dark:text-blue-200'
                                : isHeaderRow
                                  ? 'bg-slate-50 dark:bg-slate-800/70 font-semibold text-slate-900 dark:text-slate-100'
                                  : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                            }
                          >
                            <td className="border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 px-2.5 py-2 text-center font-mono tabular-nums text-slate-400 dark:text-slate-500">
                              {rIdx + 1}
                            </td>
                            {Array.from({length: maxCols}).map((_, cIdx) => (
                              <td
                                key={cIdx}
                                className="border-r last:border-r-0 border-slate-200 dark:border-slate-800 px-3 py-2 whitespace-nowrap tabular-nums"
                              >
                                {row[cIdx] || ''}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center space-y-3 py-8 max-w-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-900 dark:text-blue-400">
                <FileText className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                File siap diunduh
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Klik tombol <strong>Unduh</strong> di kanan atas untuk membuka file ini di
                perangkat Anda.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
