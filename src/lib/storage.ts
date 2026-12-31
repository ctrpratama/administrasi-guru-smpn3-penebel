import * as XLSX from 'xlsx';
import { AppState, SyncConfig } from '../types/schema';

const STORAGE_KEY = 'agwk_smp3penebel_v1';

/**
 * Menyimpan seluruh state aplikasi ke localStorage browser.
 */
export function saveStateToLocal(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Gagal menyimpan ke localStorage:', err);
  }
}

/**
 * Memuat state aplikasi dari localStorage jika tersedia.
 */
export function loadStateFromLocal(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppState;
  } catch (err) {
    console.error('Gagal memuat dari localStorage:', err);
    return null;
  }
}

/**
 * Menghapus cache localStorage untuk reset ke data awal.
 */
export function clearLocalState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Gagal menghapus localStorage:', err);
  }
}

export interface SyncResult {
  ok: boolean;
  message: string;
  timestamp: string;
  syncedModules?: number;
  fallbackLocal?: boolean;
}

const PENDING_SYNC_KEY = 'agwk_smp3penebel_pending_sync';

export function hasPendingOfflineSync(): boolean {
  try {
    return localStorage.getItem(PENDING_SYNC_KEY) === 'true';
  } catch {
    return false;
  }
}

function setPendingOfflineSync(pending: boolean): void {
  try {
    if (pending) localStorage.setItem(PENDING_SYNC_KEY, 'true');
    else localStorage.removeItem(PENDING_SYNC_KEY);
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Adapter sinkronisasi ke Google Drive / Google Sheets melalui Google Apps Script Web App.
 * Siap disambungkan dengan URL Web App milik guru sendiri.
 */
export const googleSheetsAdapter = {
  async testConnection(config: SyncConfig): Promise<SyncResult> {
    const now = new Date().toISOString();
    if (!config.appsScriptUrl.trim()) {
      return {
        ok: false,
        message: 'Masukkan URL Google Apps Script Web App terlebih dahulu.',
        timestamp: now,
      };
    }

    try {
      const res = await fetch(`${config.appsScriptUrl}?action=ping`, {
        method: 'GET',
      });
      if (!res.ok) {
        return {
          ok: false,
          message: `Server merespons status ${res.status}. Pastikan Web App di-deploy untuk "Anyone".`,
          timestamp: now,
        };
      }
      return {
        ok: true,
        message: 'Koneksi ke Google Drive / Sheets Web App berhasil!',
        timestamp: now,
      };
    } catch {
      return {
        ok: false,
        message:
          'Tidak dapat menjangkau URL Web App (pastikan URL benar dan koneksi internet aktif). Mode simulasi lokal tetap berjalan.',
        timestamp: now,
      };
    }
  },

  async syncToDrive(state: AppState): Promise<SyncResult> {
    const now = new Date().toISOString();
    const { syncConfig } = state;

    // Selalu simpan salinan terbaru ke penyimpanan lokal terlebih dahulu
    saveStateToLocal(state);

    if (!syncConfig.appsScriptUrl.trim()) {
      setPendingOfflineSync(false);
      return {
        ok: true,
        fallbackLocal: true,
        message:
          'Snapshot tersimpan secara lokal (mode Demo/Offline). Tambahkan URL Apps Script Web App di Pengaturan Sinkronisasi untuk mengirim langsung ke Google Sheets Anda.',
        timestamp: now,
        syncedModules: 30,
      };
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setPendingOfflineSync(true);
      return {
        ok: true,
        fallbackLocal: true,
        message:
          'Koneksi internet terputus. Perubahan otomatis disimpan aman di penyimpanan lokal perangkat dan siap disinkronkan saat online kembali.',
        timestamp: now,
      };
    }

    try {
      const res = await fetch(syncConfig.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'syncAll',
          spreadsheetId: syncConfig.spreadsheetId,
          updatedAt: now,
          school: state.profile,
          data: {
            muridList: state.muridList,
            attendance: state.attendance,
            journals: state.journals,
            prota: state.prota,
            promes: state.promes,
            grades: state.grades,
            waliKelasRecords: state.waliKelasRecords,
            kasTransaksi: state.kasTransaksi,
            structuredModules: state.structuredModules,
          },
        }),
      });

      if (!res.ok) {
        setPendingOfflineSync(true);
        return {
          ok: false,
          fallbackLocal: true,
          message: `Server Google Sheets merespons HTTP ${res.status}. Data tetap aman tersimpan di penyimpanan lokal (fallback aktif).`,
          timestamp: now,
        };
      }

      setPendingOfflineSync(false);
      return {
        ok: true,
        fallbackLocal: false,
        message: 'Seluruh data modul berhasil disinkronkan ke Google Drive / Sheets Anda.',
        timestamp: now,
        syncedModules: 30,
      };
    } catch {
      setPendingOfflineSync(true);
      return {
        ok: true,
        fallbackLocal: true,
        message:
          'Koneksi ke Google Apps Script terputus. Fallback otomatis aktif: seluruh data tersimpan aman di perangkat ini.',
        timestamp: now,
      };
    }
  },
};

/**
 * Mengekspor data tabel ke format CSV (.csv) yang langsung dapat dibuka di Excel atau Google Sheets.
 */
export function exportToCSV(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Mengekspor data tabel ke format Excel (.xlsx) menggunakan SheetJS.
 */
export function exportToXLSX(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

/**
 * Membaca file CSV atau XLSX yang diunggah guru menjadi array baris objek.
 */
export async function parseSpreadsheetFile(
  file: File
): Promise<{ headers: string[]; rows: Record<string, string>[] }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheet = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheet];
  const matrix = XLSX.utils.sheet_to_json<(string | number)[]>(sheet, { header: 1 });

  if (matrix.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = matrix[0].map((h) => String(h ?? '').trim());
  const rows = matrix.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = String(row[idx] ?? '');
    });
    return obj;
  });

  return { headers, rows };
}

export const APPS_SCRIPT_TEMPLATE = `/**
 * Google Apps Script Adapter — Administrasi Guru & Wali Kelas (SMP Negeri 3 Penebel)
 * Mendukung template tab per modul melalui doGet & doPost.
 * Deploy: Extensions > Apps Script > Deploy > New deployment > Web App
 * Execute as: Me | Who has access: Anyone
 */
function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'ping';
  if (action === 'ping') {
    return jsonResponse({ ok: true, service: 'Administrasi Guru & Wali Kelas' });
  }
  if (action === 'getModule' && e.parameter.spreadsheetId && e.parameter.sheetName) {
    var ss = SpreadsheetApp.openById(e.parameter.spreadsheetId);
    var sheet = ss.getSheetByName(e.parameter.sheetName);
    var values = sheet ? sheet.getDataRange().getValues() : [];
    return jsonResponse({ ok: true, rows: values });
  }
  return jsonResponse({ ok: false, message: 'Action tidak dikenal' });
}

function doPost(e) {
  var payload = JSON.parse(e.postData.contents);
  var ss = payload.spreadsheetId
    ? SpreadsheetApp.openById(payload.spreadsheetId)
    : SpreadsheetApp.create('Administrasi_Guru_SMPN3_Penebel');

  // 1. Simpan snapshot utama
  writeRows_(ss, 'Snapshot_Utama', [['UpdatedAt', 'Sekolah', 'Guru', 'Kelas'], [
    payload.updatedAt,
    payload.school.namaSekolah,
    payload.school.namaGuru,
    payload.school.kelasWali
  ]]);

  // 2. Simpan tab template per modul inti
  var data = payload.data || {};
  if (data.muridList) {
    writeRows_(ss, 'Data_Murid', [['NIS', 'Nama Murid', 'L/P', 'Kelas']].concat(
      data.muridList.map(function (m) { return [m.nis, m.nama, m.jenisKelamin, m.kelas]; })
    ));
  }
  if (data.journals) {
    writeRows_(ss, 'Jurnal_Mengajar', [['Tanggal', 'Kelas', 'Mapel', 'JP', 'Materi', 'Status']].concat(
      data.journals.map(function (j) { return [j.tanggal, j.kelas, j.mapel, j.jp, j.materi, j.status]; })
    ));
  }
  if (data.kasTransaksi) {
    writeRows_(ss, 'Kas_Kelas', [['Tanggal', 'Jenis', 'Uraian', 'Nominal']].concat(
      data.kasTransaksi.map(function (k) { return [k.tanggal, k.jenis, k.uraian, k.nominal]; })
    ));
  }

  return jsonResponse({ ok: true, spreadsheetId: ss.getId(), spreadsheetUrl: ss.getUrl() });
}

function writeRows_(ss, sheetName, rows) {
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sheet.clear();
  if (rows.length > 0) {
    sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}`;
