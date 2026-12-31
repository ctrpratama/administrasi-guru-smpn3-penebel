import React from 'react';
import { Cloud, FileSpreadsheet, PlayCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { AppMode } from '../types/schema';

interface OnboardingBannerProps {
  mode: AppMode;
  onSelectMode: (mode: AppMode) => void;
  onOpenSyncModal: () => void;
  onOpenCatalog: () => void;
  onOpenFirstModule: () => void;
}

export const OnboardingBanner: React.FC<OnboardingBannerProps> = ({
  mode,
  onSelectMode,
  onOpenSyncModal,
  onOpenCatalog,
  onOpenFirstModule,
}) => {
  return (
    <section className="rounded-2xl bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 p-5 sm:p-7 text-white shadow-lg">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div className="flex items-start gap-3.5">
          <img
            src="/logo-smpn3-penebel.png"
            alt="Logo SMP Negeri 3 Penebel"
            className="w-14 h-14 sm:w-16 sm:h-16 object-contain rounded-2xl bg-white p-1.5 shadow-md shrink-0"
          />
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-teal-100 backdrop-blur-sm">
              SMP Negeri 3 Penebel • NPSN 50101138 • Akreditasi A • Senganan, Penebel, Tabanan
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight">
              Administrasi Guru & Wali Kelas — I Wayan Citra Pratama, S.Pd.
            </h2>
            <p className="mt-1 text-sm text-teal-100/90 max-w-2xl">
              NIP 199102222025211047 • Isi presensi, jurnal mengajar, nilai murid, hingga catatan wali kelas dengan cepat dari HP atau laptop, lalu sinkronkan ke Google Drive Anda.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onOpenFirstModule}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 shadow-sm hover:bg-teal-50 transition"
          >
            Mulai Isi Absensi 7B
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenCatalog}
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 transition"
          >
            Jelajahi 30 Modul
          </button>
        </div>
      </div>

      {/* Alur 3 Langkah */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Langkah 1 */}
        <div className="rounded-xl bg-white/10 border border-white/15 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-teal-400 text-slate-900 text-xs font-bold">
              1
            </span>
            <span className="text-[11px] uppercase tracking-wider text-teal-200 font-semibold">
              Pilih Cara Pakai
            </span>
          </div>
          <p className="text-sm font-semibold mb-2.5">Tentukan sumber & penyimpanan data:</p>
          <div className="grid grid-cols-1 gap-1.5">
            <button
              onClick={() => onSelectMode('demo')}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                mode === 'demo'
                  ? 'bg-white text-teal-900 shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <span className="flex items-center gap-2">
                <PlayCircle className="w-3.5 h-3.5" />
                Demo Langsung (Kelas 7B)
              </span>
              {mode === 'demo' && <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />}
            </button>
            <button
              onClick={() => {
                onSelectMode('gdrive');
                onOpenSyncModal();
              }}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                mode === 'gdrive'
                  ? 'bg-white text-teal-900 shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <span className="flex items-center gap-2">
                <Cloud className="w-3.5 h-3.5" />
                Hubungkan Google Drive
              </span>
              {mode === 'gdrive' && <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />}
            </button>
            <button
              onClick={() => onSelectMode('csv')}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                mode === 'csv'
                  ? 'bg-white text-teal-900 shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <span className="flex items-center gap-2">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Mode Excel / CSV
              </span>
              {mode === 'csv' && <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />}
            </button>
          </div>
        </div>

        {/* Langkah 2 */}
        <div className="rounded-xl bg-white/10 border border-white/15 p-4 backdrop-blur-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-teal-400 text-slate-900 text-xs font-bold">
                2
              </span>
              <span className="text-[11px] uppercase tracking-wider text-teal-200 font-semibold">
                Isi & Simpan ke Drive
              </span>
            </div>
            <p className="text-sm font-semibold">Input cepat dari HP atau laptop</p>
            <p className="mt-1 text-xs text-teal-100/85 leading-relaxed">
              Buka modul Pembelajaran, Penilaian, Wali Kelas, atau Karier Guru. Semua perubahan tersimpan otomatis di perangkat dan siap dikirim ke Google Sheets Anda.
            </p>
          </div>
          <button
            onClick={onOpenSyncModal}
            className="mt-3 w-full rounded-lg bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-semibold text-white transition text-center"
          >
            Buka Panel Sinkronisasi Drive
          </button>
        </div>

        {/* Langkah 3 */}
        <div className="rounded-xl bg-white/10 border border-white/15 p-4 backdrop-blur-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-teal-400 text-slate-900 text-xs font-bold">
                3
              </span>
              <span className="text-[11px] uppercase tracking-wider text-teal-200 font-semibold">
                Rekap & Cetak A4
              </span>
            </div>
            <p className="text-sm font-semibold">Dashboard otomatis & siap cetak</p>
            <p className="mt-1 text-xs text-teal-100/85 leading-relaxed">
              Sistem menghitung persentase kehadiran murid, keseimbangan JP Prota/Promes, nilai akhir berbobot, hingga narasi catatan wali kelas secara otomatis.
            </p>
          </div>
          <button
            onClick={onOpenCatalog}
            className="mt-3 w-full rounded-lg bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-semibold text-white transition text-center"
          >
            Lihat Semua 30 Modul
          </button>
        </div>
      </div>
    </section>
  );
};
