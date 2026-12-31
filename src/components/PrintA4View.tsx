import React from 'react';
import { Printer, X } from 'lucide-react';
import { SchoolProfile } from '../types/schema';

export interface PrintPayload {
  title: string;
  subtitle?: string;
  headers: string[];
  rows: (string | number)[][];
  summaryItems?: { label: string; value: string }[];
  signerRole?: string;
}

interface PrintA4ViewProps {
  profile: SchoolProfile;
  payload: PrintPayload | null;
  onClose: () => void;
}

export const PrintA4View: React.FC<PrintA4ViewProps> = ({
  profile,
  payload,
  onClose,
}) => {
  if (!payload) return null;

  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 overflow-y-auto p-2 sm:p-6">
      {/* Toolbar non-print */}
      <div className="no-print max-w-4xl mx-auto mb-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-lg">
        <div>
          <p className="text-sm font-bold text-slate-900">Pratinjau Cetak A4</p>
          <p className="text-xs text-slate-500">
            Siap dicetak ke printer atau disimpan sebagai PDF (Save as PDF)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-semibold transition"
          >
            <Printer className="w-4 h-4" />
            Cetak / Simpan PDF
          </button>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 text-sm font-semibold transition"
          >
            <X className="w-4 h-4" />
            Tutup
          </button>
        </div>
      </div>

      {/* Kertas A4 */}
      <div className="print-container max-w-4xl mx-auto bg-white p-8 sm:p-12 shadow-2xl rounded-xl border border-slate-200 text-slate-900">
        {/* Kop Sekolah */}
        <header className="border-b-4 border-double border-slate-900 pb-3.5 mb-5 flex items-center gap-4">
          {profile.tampilkanLogoKop !== false && (
            <img
              src={profile.logoUrl || '/logo-smpn3-penebel.png'}
              alt={`Logo ${profile.namaSekolah}`}
              className="w-16 h-16 object-contain shrink-0"
            />
          )}
          <div className="flex-1 text-center leading-snug">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-800">
              {profile.kopBarisAtas || `Pemerintah Kabupaten ${profile.kabupaten}`}
            </p>
            <p className="text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-900">
              {profile.kopBarisKedua || `Dinas Pendidikan Kabupaten ${profile.kabupaten}`}
            </p>
            <h1 className="text-lg sm:text-xl font-extrabold uppercase tracking-wide mt-0.5 text-slate-950">
              {profile.namaSekolah}
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-700 mt-0.5">
              {profile.alamat}, Kab. {profile.kabupaten}, {profile.provinsi} {profile.kodePos}
            </p>
            <p className="text-[11px] text-slate-600">
              NPSN: {profile.npsn} • Akreditasi: {profile.akreditasi} • Email: {profile.emailSekolah}
            </p>
          </div>
          {profile.tampilkanLogoKop !== false && (
            <img
              src={profile.logoKananUrl || '/logo-kab-tabanan.png'}
              alt={`Logo Kabupaten ${profile.kabupaten}`}
              className="w-16 h-16 object-contain shrink-0"
            />
          )}
        </header>

        {/* Judul Laporan */}
        <div className="text-center mb-5">
          <h2 className="text-base font-bold uppercase underline underline-offset-4">
            {payload.title}
          </h2>
          {payload.subtitle && (
            <p className="text-xs text-slate-600 mt-1">{payload.subtitle}</p>
          )}
          <p className="text-xs text-slate-600 mt-0.5">
            Tahun Ajaran {profile.tahunAjaran} • Semester {profile.semester} • Kelas {profile.kelasWali}
          </p>
        </div>

        {/* Ringkasan Otomatis */}
        {payload.summaryItems && payload.summaryItems.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
            {payload.summaryItems.map((item, i) => (
              <div key={i} className="border border-slate-300 rounded-lg p-2.5 bg-slate-50">
                <p className="text-[11px] text-slate-600">{item.label}</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{item.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabel Data */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-slate-400 text-xs">
            <thead>
              <tr className="bg-slate-100">
                {payload.headers.map((h, idx) => (
                  <th
                    key={idx}
                    className="border border-slate-400 px-2.5 py-2 text-left font-bold text-slate-900"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payload.rows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50/60' : ''}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="border border-slate-400 px-2.5 py-1.5 text-slate-800">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Blok Tanda Tangan */}
        <div className="mt-10 grid grid-cols-2 gap-8 text-xs">
          <div>
            <p>Mengetahui,</p>
            <p className="font-semibold">Kepala {profile.namaSekolah}</p>
            <div className="h-16" />
            <p className="font-bold underline">{profile.kepalaSekolah}</p>
            <p>NIP. {profile.nipKepalaSekolah}</p>
          </div>
          <div className="text-left sm:pl-12">
            <p>Penebel, {todayStr}</p>
            <p className="font-semibold">{payload.signerRole || `Guru / Wali Kelas ${profile.kelasWali}`}</p>
            <div className="h-16" />
            <p className="font-bold underline">{profile.namaGuru}</p>
            <p>NIP. {profile.nipGuru}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
