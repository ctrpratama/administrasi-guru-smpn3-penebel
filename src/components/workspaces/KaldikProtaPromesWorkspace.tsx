import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Printer, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  AppState,
  KaldikConfig,
  PromesItem,
  ProtaItem,
  ScheduleItem,
  TpTrackerItem,
} from '../../types/schema';
import {
  calculateKaldikEffective,
  calculatePromesCapacity,
  calculatePromesRowTotal,
  calculateProtaBalance,
} from '../../lib/calculators';
import { PrintPayload } from '../PrintA4View';

interface KaldikProtaPromesWorkspaceProps {
  moduleId: string;
  state: AppState;
  onUpdateKaldik: (next: KaldikConfig) => void;
  onUpdateProta: (next: ProtaItem[]) => void;
  onUpdatePromes: (next: PromesItem[]) => void;
  onUpdateSchedule: (next: ScheduleItem[]) => void;
  onUpdateTpTracker: (next: TpTrackerItem[]) => void;
  onPrint: (payload: PrintPayload) => void;
}

export const KaldikProtaPromesWorkspace: React.FC<KaldikProtaPromesWorkspaceProps> = ({
  moduleId,
  state,
  onUpdateKaldik,
  onUpdateProta,
  onUpdatePromes,
  onUpdateSchedule,
  onUpdateTpTracker,
  onPrint,
}) => {
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayDesc, setNewHolidayDesc] = useState('');
  const [newProtaTp, setNewProtaTp] = useState('');
  const [newProtaJp, setNewProtaJp] = useState(8);
  const [newSchedHari, setNewSchedHari] = useState<ScheduleItem['hari']>('Senin');
  const [newSchedJam, setNewSchedJam] = useState('1-2');
  const [newSchedKelas, setNewSchedKelas] = useState('7B');
  const [newSchedMapel, setNewSchedMapel] = useState('IPS');

  const kaldikCalc = useMemo(() => calculateKaldikEffective(state.kaldik), [state.kaldik]);
  const protaBalance = useMemo(
    () => calculateProtaBalance(state.prota, kaldikCalc.totalJpTersedia || 72),
    [state.prota, kaldikCalc.totalJpTersedia]
  );

  // 1. JADWAL MENGAJAR
  if (moduleId === 'jadwal-mengajar') {
    const handleAddSched = (e: React.FormEvent) => {
      e.preventDefault();
      onUpdateSchedule([
        ...state.schedule,
        {
          id: `s-${Date.now()}`,
          hari: newSchedHari,
          jamKe: newSchedJam,
          waktu: '07.30 - 08.50',
          kelas: newSchedKelas,
          mapel: newSchedMapel,
          ruang: `R. ${newSchedKelas}`,
        },
      ]);
    };

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-slate-900">Jadwal Mengajar Mingguan</h3>
          <button
            onClick={() =>
              onPrint({
                title: 'JADWAL MENGAJAR GURU',
                headers: ['Hari', 'Jam Ke', 'Waktu', 'Kelas', 'Mata Pelajaran', 'Ruang'],
                rows: state.schedule.map((s) => [s.hari, s.jamKe, s.waktu, s.kelas, s.mapel, s.ruang]),
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak A4
          </button>
        </div>

        <form
          onSubmit={handleAddSched}
          className="rounded-2xl bg-white border border-slate-200 p-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5"
        >
          <select
            value={newSchedHari}
            onChange={(e) => setNewSchedHari(e.target.value as ScheduleItem['hari'])}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          >
            {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
          <input
            type="text"
            value={newSchedJam}
            onChange={(e) => setNewSchedJam(e.target.value)}
            placeholder="Jam ke (1-2)"
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="text"
            value={newSchedKelas}
            onChange={(e) => setNewSchedKelas(e.target.value)}
            placeholder="Kelas"
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="text"
            value={newSchedMapel}
            onChange={(e) => setNewSchedMapel(e.target.value)}
            placeholder="Mapel"
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 text-white px-3 py-2 text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        </form>

        <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
              <tr>
                <th className="px-4 py-3">Hari</th>
                <th className="px-3 py-3">Jam Ke</th>
                <th className="px-3 py-3">Waktu</th>
                <th className="px-3 py-3">Kelas</th>
                <th className="px-4 py-3">Mata Pelajaran</th>
                <th className="px-3 py-3 text-right">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.schedule.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2.5 font-semibold">{s.hari}</td>
                  <td className="px-3 py-2.5">{s.jamKe}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{s.waktu}</td>
                  <td className="px-3 py-2.5 font-bold text-teal-700">{s.kelas}</td>
                  <td className="px-4 py-2.5">{s.mapel}</td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      onClick={() => onUpdateSchedule(state.schedule.filter((x) => x.id !== s.id))}
                      className="p-1 text-slate-400 hover:text-rose-600"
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
  }

  // 2. KALENDER PENDIDIKAN & HARI EFEKTIF
  if (moduleId === 'kalpik-hari-efektif') {
    const handleAddHoliday = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newHolidayDate || !newHolidayDesc.trim()) return;
      onUpdateKaldik({
        ...state.kaldik,
        libur: [
          ...state.kaldik.libur,
          {
            id: `lib-${Date.now()}`,
            tanggal: newHolidayDate,
            keterangan: newHolidayDesc,
            jenis: 'Libur Nasional',
          },
        ],
      });
      setNewHolidayDate('');
      setNewHolidayDesc('');
    };

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Hari Efektif</p>
            <p className="text-2xl font-bold text-teal-700 mt-1">{kaldikCalc.hariEfektif} Hari</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Minggu Efektif</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{kaldikCalc.mingguEfektif} Minggu</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Total JP Tersedia</p>
            <p className="text-2xl font-bold text-indigo-700 mt-1">{kaldikCalc.totalJpTersedia} JP</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Hari Libur / Asesmen</p>
            <p className="text-2xl font-bold text-amber-700 mt-1">{kaldikCalc.hariLiburKaldik} Hari</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mulai Semester</label>
            <input
              type="date"
              value={state.kaldik.tanggalMulai}
              onChange={(e) => onUpdateKaldik({ ...state.kaldik, tanggalMulai: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Akhir Semester</label>
            <input
              type="date"
              value={state.kaldik.tanggalSelesai}
              onChange={(e) => onUpdateKaldik({ ...state.kaldik, tanggalSelesai: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hari Sekolah / Minggu</label>
            <select
              value={state.kaldik.hariSekolahPerMinggu}
              onChange={(e) =>
                onUpdateKaldik({
                  ...state.kaldik,
                  hariSekolahPerMinggu: Number(e.target.value) as 5 | 6,
                })
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            >
              <option value={5}>5 Hari (Senin–Jumat)</option>
              <option value={6}>6 Hari (Senin–Sabtu)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">JP Mapel / Minggu</label>
            <input
              type="number"
              min={1}
              max={12}
              value={state.kaldik.jpPerMinggu}
              onChange={(e) =>
                onUpdateKaldik({ ...state.kaldik, jpPerMinggu: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <form onSubmit={handleAddHoliday} className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap gap-2.5">
          <input
            type="date"
            value={newHolidayDate}
            onChange={(e) => setNewHolidayDate(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="text"
            value={newHolidayDesc}
            onChange={(e) => setNewHolidayDesc(e.target.value)}
            placeholder="Keterangan libur / kegiatan sekolah..."
            className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <button
            type="submit"
            className="rounded-xl bg-teal-700 text-white px-4 py-2 text-sm font-semibold"
          >
            Tambah Tanggal
          </button>
        </form>

        <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
          {state.kaldik.libur.map((l) => (
            <div key={l.id} className="px-4 py-3 flex items-center justify-between text-sm">
              <div>
                <span className="font-semibold text-slate-900">{l.tanggal}</span>
                <span className="mx-2 text-slate-300">•</span>
                <span className="text-slate-700">{l.keterangan}</span>
              </div>
              <button
                onClick={() =>
                  onUpdateKaldik({
                    ...state.kaldik,
                    libur: state.kaldik.libur.filter((x) => x.id !== l.id),
                  })
                }
                className="text-xs text-rose-600 hover:underline"
              >
                Hapus
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 3. PROGRAM TAHUNAN (PROTA)
  if (moduleId === 'prota') {
    const handleAddProta = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newProtaTp.trim()) return;
      onUpdateProta([
        ...state.prota,
        {
          id: `pr-${Date.now()}`,
          semester: 'Ganjil',
          mapel: state.selectedMapel,
          elemen: 'Pemahaman Konsep',
          tujuanPembelajaran: newProtaTp,
          jpAlokasi: Number(newProtaJp) || 4,
          keterangan: '',
        },
      ]);
      setNewProtaTp('');
    };

    const statusLabel =
      protaBalance.status === 'pas'
        ? 'Alokasi JP Pas!'
        : protaBalance.status === 'sisa'
        ? `Tersisa ${protaBalance.selisih} JP`
        : `Berlebih ${Math.abs(protaBalance.selisih)} JP`;

    return (
      <div className="space-y-4">
        <div
          className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            protaBalance.status === 'pas'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : protaBalance.status === 'sisa'
              ? 'bg-sky-50 border-sky-200 text-sky-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {protaBalance.status === 'pas' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <div>
              <p className="text-sm font-bold">{statusLabel}</p>
              <p className="text-xs opacity-85">
                {protaBalance.pesan} ({protaBalance.totalAlokasi}/{protaBalance.targetJp} JP • {protaBalance.persentaseTerisi}%)
              </p>
            </div>
          </div>
          <button
            onClick={() =>
              onPrint({
                title: 'PROGRAM TAHUNAN (PROTA)',
                headers: ['No', 'Semester', 'Mapel', 'Elemen', 'Tujuan Pembelajaran', 'Alokasi JP'],
                rows: state.prota.map((p, i) => [
                  i + 1,
                  p.semester,
                  p.mapel,
                  p.elemen,
                  p.tujuanPembelajaran,
                  `${p.jpAlokasi} JP`,
                ]),
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak A4
          </button>
        </div>

        <form onSubmit={handleAddProta} className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap gap-2.5">
          <input
            type="text"
            value={newProtaTp}
            onChange={(e) => setNewProtaTp(e.target.value)}
            placeholder="Tujuan Pembelajaran baru..."
            className="flex-1 min-w-[220px] px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="number"
            min={1}
            value={newProtaJp}
            onChange={(e) => setNewProtaJp(Number(e.target.value))}
            className="w-24 px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <button type="submit" className="rounded-xl bg-teal-700 text-white px-4 py-2 text-sm font-semibold">
            Tambah TP
          </button>
        </form>

        <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
              <tr>
                <th className="px-4 py-3">Semester</th>
                <th className="px-3 py-3">Mapel</th>
                <th className="px-4 py-3">Tujuan Pembelajaran</th>
                <th className="px-3 py-3 text-center">Alokasi JP</th>
                <th className="px-3 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.prota.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2.5 text-xs font-semibold">{item.semester}</td>
                  <td className="px-3 py-2.5 text-xs">{item.mapel}</td>
                  <td className="px-4 py-2.5 text-sm">{item.tujuanPembelajaran}</td>
                  <td className="px-3 py-2.5 text-center">
                    <input
                      type="number"
                      min={1}
                      value={item.jpAlokasi}
                      onChange={(e) =>
                        onUpdateProta(
                          state.prota.map((p) =>
                            p.id === item.id ? { ...p, jpAlokasi: Number(e.target.value) } : p
                          )
                        )
                      }
                      className="w-16 text-center px-2 py-1 border border-slate-200 rounded-lg font-bold text-teal-700"
                    />
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      onClick={() => onUpdateProta(state.prota.filter((p) => p.id !== item.id))}
                      className="text-slate-400 hover:text-rose-600"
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
  }

  // 4. PROGRAM SEMESTER (PROMES)
  if (moduleId === 'promes') {
    const weeks = Array.from({ length: 14 }, (_, i) => `M${i + 1}`);
    const promesCap = calculatePromesCapacity(
      state.promes,
      kaldikCalc.mingguEfektif,
      state.kaldik.jpPerMinggu,
      weeks
    );

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <p className="text-[11px] text-slate-500">Kapasitas Minggu Efektif</p>
            <p className="text-lg font-bold text-slate-900 mt-0.5">
              {promesCap.mingguEfektif} Minggu ({promesCap.kapasitasTotal} JP)
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <p className="text-[11px] text-slate-500">Total JP Tersebar</p>
            <p className="text-lg font-bold text-teal-700 mt-0.5">
              {promesCap.totalJpTersebar} JP ({promesCap.persentaseKapasitas}%)
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <p className="text-[11px] text-slate-500">Sisa Kapasitas Semester</p>
            <p
              className={`text-lg font-bold mt-0.5 ${
                promesCap.sisaKapasitas < 0 ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {promesCap.sisaKapasitas} JP
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <p className="text-[11px] text-slate-500">Minggu Overload</p>
            <p
              className={`text-lg font-bold mt-0.5 ${
                promesCap.overloadWeeks.length > 0 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {promesCap.overloadWeeks.length > 0
                ? promesCap.overloadWeeks.join(', ')
                : 'Tidak Ada'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs sm:text-sm text-slate-600">
            Sebar alokasi JP per Tujuan Pembelajaran ke minggu efektif (M1–M14). Kapasitas maks per minggu: {state.kaldik.jpPerMinggu} JP.
          </p>
          <button
            onClick={() =>
              onPrint({
                title: 'PROGRAM SEMESTER (PROMES)',
                headers: ['Kode TP', 'Tujuan Pembelajaran', 'Target JP', 'Tersebar', 'Status'],
                rows: state.promes.map((p) => {
                  const calc = calculatePromesRowTotal(p);
                  return [p.kodeTp, p.tujuanPembelajaran, p.jpTarget, calc.tersebar, calc.status.toUpperCase()];
                }),
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak A4
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="px-3 py-3 min-w-[180px]">Tujuan Pembelajaran</th>
                <th className="px-2 py-3 text-center">Target</th>
                <th className="px-2 py-3 text-center">Tersebar</th>
                {weeks.map((w) => (
                  <th key={w} className="px-1.5 py-3 text-center">{w}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.promes.map((row) => {
                const calc = calculatePromesRowTotal(row);
                return (
                  <tr key={row.id}>
                    <td className="px-3 py-2.5">
                      <span className="font-bold text-teal-700">{row.kodeTp}</span> — {row.tujuanPembelajaran}
                    </td>
                    <td className="px-2 py-2.5 text-center font-bold">{row.jpTarget}</td>
                    <td
                      className={`px-2 py-2.5 text-center font-bold ${
                        calc.status === 'pas' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {calc.tersebar}
                    </td>
                    {weeks.map((w) => (
                      <td key={w} className="px-1 py-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={8}
                          value={row.mingguDistribusi[w] || 0}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            onUpdatePromes(
                              state.promes.map((p) =>
                                p.id === row.id
                                  ? {
                                      ...p,
                                      mingguDistribusi: { ...p.mingguDistribusi, [w]: val },
                                    }
                                  : p
                              )
                            );
                          }}
                          className="w-10 text-center py-1 border border-slate-200 rounded-md"
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 5. TRACKER TUJUAN PEMBELAJARAN
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
            <tr>
              <th className="px-4 py-3">Kode & Mapel</th>
              <th className="px-4 py-3">Deskripsi TP</th>
              <th className="px-3 py-3 text-center">Pertemuan</th>
              <th className="px-3 py-3 text-center">Murid Tuntas</th>
              <th className="px-4 py-3">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.tpTracker.map((tp) => {
              const pct = Math.round((tp.muridTuntas / Math.max(1, tp.totalMurid)) * 100);
              return (
                <tr key={tp.id}>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-bold text-teal-700">{tp.kodeTp}</span>
                    <div className="text-slate-500">{tp.mapel}</div>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{tp.deskripsi}</td>
                  <td className="px-3 py-3 text-center">
                    <input
                      type="number"
                      min={0}
                      max={tp.targetPertemuan}
                      value={tp.terlaksana}
                      onChange={(e) =>
                        onUpdateTpTracker(
                          state.tpTracker.map((x) =>
                            x.id === tp.id ? { ...x, terlaksana: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-12 text-center border border-slate-200 rounded-lg py-1"
                    />
                    <span className="text-xs text-slate-500 ml-1">/ {tp.targetPertemuan}</span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="font-bold text-emerald-700">{pct}%</span>
                    <span className="text-xs text-slate-400 ml-1">
                      ({tp.muridTuntas}/{tp.totalMurid})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{tp.catatan}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
