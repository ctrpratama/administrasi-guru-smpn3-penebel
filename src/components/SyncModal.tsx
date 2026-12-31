import React, { useState } from 'react';
import {
  X,
  Cloud,
  CheckCircle2,
  Copy,
  RefreshCw,
  RotateCcw,
  Download,
  Code2,
  BookOpen,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { AppState, SyncConfig } from '../types/schema';
import {
  APPS_SCRIPT_TEMPLATE,
  googleSheetsAdapter,
  hasPendingOfflineSync,
} from '../lib/storage';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: AppState;
  onUpdateSyncConfig: (next: SyncConfig) => void;
  onSyncSuccess: (timestamp: string) => void;
  onResetDemo: () => void;
  onClearData: () => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateSyncConfig,
  onSyncSuccess,
  onResetDemo,
  onClearData,
}) => {
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [showScript, setShowScript] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'koneksi' | 'panduan'>('koneksi');
  const pendingOffline = hasPendingOfflineSync();

  if (!isOpen) return null;

  const { syncConfig } = state;

  const handleTest = async () => {
    setTesting(true);
    setFeedback(null);
    const res = await googleSheetsAdapter.testConnection(syncConfig);
    setTesting(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      onUpdateSyncConfig({ ...syncConfig, connected: true, mode: 'gdrive' });
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setFeedback(null);
    const res = await googleSheetsAdapter.syncToDrive(state);
    setSyncing(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      onSyncSuccess(res.timestamp);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_Administrasi_SMPN3_Penebel_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Sinkronisasi Google Drive & Google Sheets
              </h3>
              <p className="text-xs text-slate-500">
                Hubungkan ke Google Apps Script Web App milik guru sendiri
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Tab Switcher */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <button
              onClick={() => setActiveTab('koneksi')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'koneksi'
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Cloud className="w-3.5 h-3.5" />
              Pengaturan Koneksi
            </button>
            <button
              onClick={() => setActiveTab('panduan')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'panduan'
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Panduan 1 Menit (doGet/doPost)
            </button>
          </div>

          {pendingOffline && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2.5 text-xs text-amber-900">
              <WifiOff className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Ada perubahan tersimpan di Fallback Lokal</p>
                <p className="mt-0.5">
                  Saat koneksi sempat terputus, data otomatis disimpan aman di perangkat ini. Klik <strong>Simpan ke Drive Sekarang</strong> saat online untuk mengirim ulang ke Google Sheets.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'panduan' ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-teal-50 border border-teal-200 p-4">
                <h4 className="font-bold text-teal-900 text-sm">
                  Tautkan Spreadsheet Template per Modul dalam 1 Menit
                </h4>
                <p className="text-xs text-teal-800 mt-1">
                  Setiap modul (Data Murid, Jurnal Mengajar, Kas Kelas, dan Snapshot Utama) otomatis dibuatkan tab terpisah di Google Sheets milik Anda sendiri.
                </p>
              </div>

              <ol className="space-y-3 text-xs text-slate-700">
                <li className="rounded-xl border border-slate-200 p-3.5">
                  <p className="font-bold text-slate-900">
                    1. Buka Google Sheets &gt; Extensions &gt; Apps Script
                  </p>
                  <p className="mt-1">
                    Buat Google Spreadsheet baru di Google Drive Anda (atau buka template yang sudah ada), lalu klik menu <strong>Extensions &rarr; Apps Script</strong>.
                  </p>
                </li>
                <li className="rounded-xl border border-slate-200 p-3.5">
                  <p className="font-bold text-slate-900">
                    2. Tempel Kode Adapter (doGet &amp; doPost) &amp; Deploy Web App
                  </p>
                  <p className="mt-1">
                    Hapus isi <code>Code.gs</code>, tempelkan template kode di bawah, lalu klik <strong>Deploy &rarr; New deployment &rarr; Web App</strong>. Pilih <em>Execute as: Me</em> dan <em>Who has access: Anyone</em>, lalu salin URL Web App (<code>https://script.google.com/macros/s/.../exec</code>).
                  </p>
                </li>
                <li className="rounded-xl border border-slate-200 p-3.5">
                  <p className="font-bold text-slate-900">
                    3. Tempel URL di Tab &ldquo;Pengaturan Koneksi&rdquo; &amp; Uji Koneksi
                  </p>
                  <p className="mt-1">
                    Masukkan URL Web App (dan ID Spreadsheet jika ingin menargetkan file tertentu). Setelah itu klik <strong>Simpan ke Drive Sekarang</strong>.
                  </p>
                </li>
              </ol>

              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-2.5 text-xs text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Fallback Otomatis ke Penyimpanan Lokal</p>
                  <p className="mt-0.5">
                    Jika sinyal internet di ruang kelas terputus atau server sedang sibuk, aplikasi otomatis menyimpan seluruh perubahan ke <code>localStorage</code> perangkat dan menandai antrean sinkron tanpa kehilangan data murid.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-900 p-3.5 text-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono text-slate-400">
                    Code.gs (doGet / doPost Per Modul)
                  </span>
                  <button
                    onClick={handleCopyScript}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-medium"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? 'Tersalin!' : 'Salin Kode'}
                  </button>
                </div>
                <pre className="text-[11px] font-mono overflow-x-auto leading-relaxed max-h-56">
                  {APPS_SCRIPT_TEMPLATE}
                </pre>
              </div>
            </div>
          ) : (
            <>
              {/* Status Koneksi */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Status Akun & Mode
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {syncConfig.googleEmail || 'Belum diatur'}
              </p>
              <p className="text-xs text-slate-500">
                Sinkron terakhir:{' '}
                {syncConfig.lastSyncAt
                  ? new Date(syncConfig.lastSyncAt).toLocaleString('id-ID')
                  : 'Belum pernah'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  syncConfig.connected
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {syncConfig.connected ? 'Terhubung ke Drive' : `Mode ${syncConfig.mode.toUpperCase()}`}
              </span>
            </div>
          </div>

          {/* Form Konfigurasi */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Google Guru
              </label>
              <input
                type="email"
                value={syncConfig.googleEmail}
                onChange={(e) =>
                  onUpdateSyncConfig({ ...syncConfig, googleEmail: e.target.value })
                }
                placeholder="nama.guru@guru.smp.belajar.id"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                URL Google Apps Script Web App (Opsional untuk mode demo)
              </label>
              <input
                type="url"
                value={syncConfig.appsScriptUrl}
                onChange={(e) =>
                  onUpdateSyncConfig({ ...syncConfig, appsScriptUrl: e.target.value })
                }
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ID Google Spreadsheet Tujuan (Opsional — kosongkan untuk buat otomatis)
              </label>
              <input
                type="text"
                value={syncConfig.spreadsheetId}
                onChange={(e) =>
                  onUpdateSyncConfig({ ...syncConfig, spreadsheetId: e.target.value })
                }
                placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-xl p-3 text-xs font-medium border ${
                feedback.ok
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Menyimpan...' : 'Simpan ke Drive Sekarang'}
            </button>
            <button
              onClick={handleTest}
              disabled={testing}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 text-sm font-semibold transition"
            >
              {testing ? 'Menguji...' : 'Uji Koneksi Web App'}
            </button>
            <button
              onClick={handleDownloadBackup}
              className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3.5 py-2.5 text-sm font-medium transition"
            >
              <Download className="w-4 h-4" />
              Backup JSON
            </button>
          </div>

          {/* Apps Script Snippet */}
          <div className="border-t border-slate-200 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => setShowScript(!showScript)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
              >
                <Code2 className="w-4 h-4" />
                {showScript ? 'Sembunyikan' : 'Lihat'} Template Google Apps Script (Code.gs)
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={onResetDemo}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Muat Data Demo 7B
                </button>
                <button
                  onClick={onClearData}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
                >
                  Kosongkan Data Murid &amp; Wali
                </button>
              </div>
            </div>

            {showScript && (
              <div className="mt-3 rounded-xl bg-slate-900 p-3.5 text-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono text-slate-400">Code.gs</span>
                  <button
                    onClick={handleCopyScript}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-medium"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? 'Tersalin!' : 'Salin Kode'}
                  </button>
                </div>
                <pre className="text-[11px] font-mono overflow-x-auto leading-relaxed">
                  {APPS_SCRIPT_TEMPLATE}
                </pre>
              </div>
            )}
          </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
