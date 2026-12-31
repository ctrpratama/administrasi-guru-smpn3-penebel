import React, { useRef, useState } from 'react';
import {
  X,
  Upload,
  Download,
  FileSpreadsheet,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { Murid } from '../types/schema';
import { exportToCSV, exportToXLSX, parseSpreadsheetFile } from '../lib/storage';

interface MuridManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  kelasDefault: string;
  muridList: Murid[];
  onUpdateMuridList: (next: Murid[]) => void;
}

export const MuridManagerModal: React.FC<MuridManagerModalProps> = ({
  isOpen,
  onClose,
  kelasDefault,
  muridList,
  onUpdateMuridList,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [nis, setNis] = useState('');
  const [nisn, setNisn] = useState('');
  const [nama, setNama] = useState('');
  const [jk, setJk] = useState<'L' | 'P'>('L');
  const [namaOrtu, setNamaOrtu] = useState('');
  const [noHpOrtu, setNoHpOrtu] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    const newMurid: Murid = {
      id: `m-${Date.now()}`,
      nis: nis.trim() || String(muridList.length + 1).padStart(4, '0'),
      nisn: nisn.trim(),
      nama: nama.trim(),
      jenisKelamin: jk,
      kelas: kelasDefault || '7B',
      namaOrtu: namaOrtu.trim(),
      noHpOrtu: noHpOrtu.trim(),
      statusAktif: true,
    };
    onUpdateMuridList([...muridList, newMurid]);
    setNis('');
    setNisn('');
    setNama('');
    setNamaOrtu('');
    setNoHpOrtu('');
  };

  const handleDownloadTemplate = (type: 'csv' | 'xlsx') => {
    const headers = ['NIS', 'NISN', 'Nama Murid', 'L/P', 'Kelas', 'Nama Orang Tua', 'No HP Ortu'];
    const sampleRows = [
      ['2601', '0134500101', 'Contoh: I Putu Aditya Pratama', 'L', kelasDefault || '7B', 'I Wayan Sudiarta', '081234567890'],
    ];
    if (type === 'csv') {
      exportToCSV(`Template_Daftar_Murid_${kelasDefault}`, headers, sampleRows);
    } else {
      exportToXLSX(`Template_Daftar_Murid_${kelasDefault}`, 'Daftar Murid', headers, sampleRows);
    }
  };

  const handleExportCurrent = (type: 'csv' | 'xlsx') => {
    const headers = ['NIS', 'NISN', 'Nama Murid', 'L/P', 'Kelas', 'Nama Orang Tua', 'No HP Ortu'];
    const rows = muridList.map((m) => [
      m.nis,
      m.nisn,
      m.nama,
      m.jenisKelamin,
      m.kelas,
      m.namaOrtu,
      m.noHpOrtu,
    ]);
    if (type === 'csv') exportToCSV(`Daftar_Murid_${kelasDefault}`, headers, rows);
    else exportToXLSX(`Daftar_Murid_${kelasDefault}`, 'Daftar Murid', headers, rows);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFeedback(null);

    try {
      const { rows } = await parseSpreadsheetFile(file);
      const parsed: Murid[] = [];

      rows.forEach((raw, idx) => {
        const findVal = (keys: string[]) => {
          for (const k of Object.keys(raw)) {
            const norm = k.trim().toLowerCase();
            if (keys.some((target) => norm.includes(target))) {
              return String(raw[k] ?? '').trim();
            }
          }
          return '';
        };

        const namaVal = findVal(['nama murid', 'nama lengkap', 'nama']);
        if (!namaVal || namaVal.toLowerCase().startsWith('contoh:')) return;

        const jkRaw = findVal(['l/p', 'jenis kelamin', 'jk', 'gender']).toUpperCase();
        const jenisKelamin: 'L' | 'P' = jkRaw.startsWith('P') ? 'P' : 'L';

        parsed.push({
          id: `m-imp-${Date.now()}-${idx}`,
          nis: findVal(['nis']) || String(muridList.length + parsed.length + 1).padStart(4, '0'),
          nisn: findVal(['nisn']),
          nama: namaVal,
          jenisKelamin,
          kelas: findVal(['kelas']) || kelasDefault || '7B',
          namaOrtu: findVal(['orang tua', 'ortu', 'wali']),
          noHpOrtu: findVal(['hp', 'telepon', 'wa', 'whatsapp']),
          statusAktif: true,
        });
      });

      if (parsed.length === 0) {
        setImportFeedback('Tidak ditemukan baris nama murid yang valid pada file tersebut.');
      } else {
        onUpdateMuridList([...muridList, ...parsed]);
        setImportFeedback(`Berhasil mengimpor ${parsed.length} murid ke Kelas ${kelasDefault}!`);
      }
    } catch {
      setImportFeedback('Gagal membaca file. Pastikan formatnya .xlsx atau .csv yang valid.');
    }

    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Upload &amp; Kelola Daftar Murid ({muridList.length} Murid)
              </h3>
              <p className="text-xs text-slate-500">
                Impor cepat dari Excel/CSV Dapodik atau tambah murid satu per satu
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
          {/* Upload / Template Banner */}
          <div className="rounded-2xl bg-teal-50 border border-teal-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h4 className="font-bold text-teal-900 text-sm">
                Upload Daftar Murid dari Excel (.xlsx) atau CSV
              </h4>
              <p className="text-xs text-teal-800 mt-0.5">
                Kolom yang didukung: <code>NIS</code>, <code>NISN</code>, <code>Nama Murid</code>, <code>L/P</code>, <code>Kelas</code>, <code>Nama Orang Tua</code>, <code>No HP Ortu</code>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => handleDownloadTemplate('xlsx')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Unduh Template Excel
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-xs font-semibold shadow-sm"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload File Murid
              </button>
            </div>
          </div>

          {importFeedback && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
              {importFeedback}
            </div>
          )}

          {/* Tambah Manual */}
          <form
            onSubmit={handleAddSingle}
            className="rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5"
          >
            <input
              type="text"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="NIS"
              className="px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama lengkap murid *"
              className="sm:col-span-2 px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl"
            />
            <select
              value={jk}
              onChange={(e) => setJk(e.target.value as 'L' | 'P')}
              className="px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl"
            >
              <option value="L">Laki-laki (L)</option>
              <option value="P">Perempuan (P)</option>
            </select>
            <input
              type="text"
              value={namaOrtu}
              onChange={(e) => setNamaOrtu(e.target.value)}
              placeholder="Nama Orang Tua"
              className="px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              Tambah
            </button>
          </form>

          {/* Tabel Daftar Murid */}
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">
              Daftar Murid Kelas {kelasDefault}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleExportCurrent('csv')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-3 h-3" /> CSV
              </button>
              <button
                type="button"
                onClick={() => handleExportCurrent('xlsx')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-3 h-3" /> Excel
              </button>
              {muridList.length > 0 && (
                <button
                  type="button"
                  onClick={() => onUpdateMuridList([])}
                  className="text-xs font-semibold text-rose-600 hover:underline px-2"
                >
                  Kosongkan Semua
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
                <tr>
                  <th className="px-3 py-2.5">No</th>
                  <th className="px-3 py-2.5">NIS</th>
                  <th className="px-3 py-2.5">Nama Murid</th>
                  <th className="px-3 py-2.5 text-center">L/P</th>
                  <th className="px-3 py-2.5">Orang Tua</th>
                  <th className="px-3 py-2.5 text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {muridList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-xs text-slate-500">
                      Belum ada murid. Silakan upload file Excel/CSV atau tambahkan manual di atas.
                    </td>
                  </tr>
                ) : (
                  muridList.map((m, idx) => (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                      <td className="px-3 py-2 font-mono text-xs">{m.nis}</td>
                      <td className="px-3 py-2 font-semibold text-slate-900">{m.nama}</td>
                      <td className="px-3 py-2 text-center">{m.jenisKelamin}</td>
                      <td className="px-3 py-2 text-slate-600">{m.namaOrtu || '-'}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          onClick={() =>
                            onUpdateMuridList(muridList.filter((item) => item.id !== m.id))
                          }
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
