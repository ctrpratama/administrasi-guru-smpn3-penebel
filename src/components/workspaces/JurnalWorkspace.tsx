import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Printer, Download, FileSpreadsheet } from 'lucide-react';
import { AppState, TeachingJournal } from '../../types/schema';
import { calculateJournalSummary } from '../../lib/calculators';
import { exportToCSV, exportToXLSX } from '../../lib/storage';
import { PrintPayload } from '../PrintA4View';

interface JurnalWorkspaceProps {
  state: AppState;
  onAddJournal: (item: TeachingJournal) => void;
  onDeleteJournal: (id: string) => void;
  onPrint: (payload: PrintPayload) => void;
}

export const JurnalWorkspace: React.FC<JurnalWorkspaceProps> = ({
  state,
  onAddJournal,
  onDeleteJournal,
  onPrint,
}) => {
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [kelas, setKelas] = useState(state.selectedKelas || '7B');
  const [mapel, setMapel] = useState(state.selectedMapel || 'IPS');
  const [jamKe, setJamKe] = useState('1-2');
  const [jp, setJp] = useState(2);
  const [materi, setMateri] = useState('');
  const [tujuanPembelajaran, setTujuanPembelajaran] = useState('');
  const [metode, setMetode] = useState('Diskusi kelompok');
  const [refleksi, setRefleksi] = useState('');
  const [status, setStatus] = useState<TeachingJournal['status']>('Terlaksana');

  const summary = useMemo(() => calculateJournalSummary(state.journals), [state.journals]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!materi.trim()) return;
    onAddJournal({
      id: `j-${Date.now()}`,
      tanggal,
      kelas,
      mapel,
      jamKe,
      jp: Number(jp) || 2,
      materi,
      tujuanPembelajaran,
      metode,
      refleksi,
      status,
    });
    setMateri('');
    setTujuanPembelajaran('');
    setRefleksi('');
  };

  const handleExport = (type: 'csv' | 'xlsx') => {
    const headers = ['Tanggal', 'Kelas', 'Mapel', 'Jam Ke', 'JP', 'Materi', 'TP', 'Metode', 'Refleksi', 'Status'];
    const rows = state.journals.map((j) => [
      j.tanggal,
      j.kelas,
      j.mapel,
      j.jamKe,
      j.jp,
      j.materi,
      j.tujuanPembelajaran,
      j.metode,
      j.refleksi,
      j.status,
    ]);
    if (type === 'csv') exportToCSV('Jurnal_Mengajar_7B', headers, rows);
    else exportToXLSX('Jurnal_Mengajar_7B', 'Jurnal', headers, rows);
  };

  const handlePrint = () => {
    onPrint({
      title: 'JURNAL MENGAJAR HARIAN GURU',
      subtitle: `Rekapitulasi Jam Pelajaran (JP) • Guru: ${state.profile.namaGuru}`,
      headers: ['No', 'Tanggal', 'Kelas', 'Mapel', 'Jam', 'JP', 'Materi Pokok', 'Refleksi', 'Status'],
      rows: state.journals.map((j, idx) => [
        idx + 1,
        j.tanggal,
        j.kelas,
        j.mapel,
        j.jamKe,
        j.jp,
        j.materi,
        j.refleksi || '-',
        j.status,
      ]),
      summaryItems: [
        { label: 'Total Pertemuan', value: `${summary.totalPertemuan} Kali` },
        { label: 'Total JP Mengajar', value: `${summary.totalJp} JP` },
        ...Object.entries(summary.jpPerKelas).map(([k, v]) => ({
          label: `JP Kelas ${k}`,
          value: `${v} JP`,
        })),
      ],
    });
  };

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Total Pertemuan</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{summary.totalPertemuan}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Total JP Tercatat</p>
          <p className="text-xl font-bold text-teal-700 mt-1">{summary.totalJp} JP</p>
        </div>
        {Object.entries(summary.jpPerMapel).map(([m, total]) => (
          <div key={m} className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs text-slate-500">JP {m}</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{total} JP</p>
          </div>
        ))}
      </div>

      {/* Form Input Jurnal */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm sm:text-base">
            Tambah Catatan Jurnal Mengajar
          </h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleExport('csv')}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={() => handleExport('xlsx')}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Excel
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak A4
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tanggal</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Kelas</label>
            <input
              type="text"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mapel</label>
            <select
              value={mapel}
              onChange={(e) => setMapel(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            >
              {state.profile.mataPelajaran.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Jam Ke-</label>
            <input
              type="text"
              value={jamKe}
              onChange={(e) => setJamKe(e.target.value)}
              placeholder="1-2"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Jumlah JP</label>
            <input
              type="number"
              min={1}
              max={8}
              value={jp}
              onChange={(e) => setJp(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Materi Pokok</label>
            <input
              type="text"
              required
              value={materi}
              onChange={(e) => setMateri(e.target.value)}
              placeholder="Contoh: Lembaga Sosial & Kearifan Lokal Bali"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tujuan Pembelajaran</label>
            <input
              type="text"
              value={tujuanPembelajaran}
              onChange={(e) => setTujuanPembelajaran(e.target.value)}
              placeholder="Murid mampu..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Metode</label>
            <input
              type="text"
              value={metode}
              onChange={(e) => setMetode(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Refleksi / Catatan</label>
            <input
              type="text"
              value={refleksi}
              onChange={(e) => setRefleksi(e.target.value)}
              placeholder="Murid aktif, kendala..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TeachingJournal['status'])}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            >
              <option value="Terlaksana">Terlaksana</option>
              <option value="Tugas Mandiri">Tugas Mandiri</option>
              <option value="Tertunda">Tertunda</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            Simpan Jurnal
          </button>
        </div>
      </form>

      {/* Tabel Jurnal */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-3 py-3">Kelas / Mapel</th>
              <th className="px-3 py-3 text-center">JP</th>
              <th className="px-4 py-3">Materi & Refleksi</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.journals.map((j) => (
              <tr key={j.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 text-xs font-medium text-slate-700 whitespace-nowrap">
                  {j.tanggal}
                  <div className="text-[11px] text-slate-400">Jam {j.jamKe}</div>
                </td>
                <td className="px-3 py-3 text-xs">
                  <span className="font-bold text-slate-900">{j.kelas}</span> • {j.mapel}
                </td>
                <td className="px-3 py-3 text-center font-bold text-teal-700">{j.jp}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900 text-xs sm:text-sm">{j.materi}</p>
                  {j.refleksi && (
                    <p className="text-xs text-slate-500 mt-0.5">Refleksi: {j.refleksi}</p>
                  )}
                </td>
                <td className="px-3 py-3">
                  <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                    {j.status}
                  </span>
                </td>
                <td className="px-3 py-3 text-right">
                  <button
                    onClick={() => onDeleteJournal(j.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
