import React, { useMemo, useState } from 'react';
import {
  CheckCheck,
  AlertTriangle,
  Download,
  Printer,
  PlusCircle,
  FileSpreadsheet,
  MessageCircle,
} from 'lucide-react';
import { AppState, AttendanceRecord, AttendanceStatus, Murid } from '../../types/schema';
import { calculateAttendanceSummary } from '../../lib/calculators';
import { exportToCSV, exportToXLSX } from '../../lib/storage';
import { buildAttendanceWhatsappUrl } from '../../lib/whatsapp';
import { PrintPayload } from '../PrintA4View';

interface AbsensiWorkspaceProps {
  state: AppState;
  onAddMurid: (murid: Murid) => void;
  onUpdateMuridPhone?: (muridId: string, noHpOrtu: string) => void;
  onSaveAttendance: (record: AttendanceRecord) => void;
  onPrint: (payload: PrintPayload) => void;
}

const STATUS_OPTS: { code: AttendanceStatus; label: string; activeCls: string }[] = [
  { code: 'H', label: 'Hadir', activeCls: 'bg-emerald-600 text-white border-emerald-600' },
  { code: 'S', label: 'Sakit', activeCls: 'bg-sky-600 text-white border-sky-600' },
  { code: 'I', label: 'Izin', activeCls: 'bg-amber-500 text-white border-amber-500' },
  { code: 'A', label: 'Alpha', activeCls: 'bg-rose-600 text-white border-rose-600' },
];

export const AbsensiWorkspace: React.FC<AbsensiWorkspaceProps> = ({
  state,
  onAddMurid,
  onUpdateMuridPhone,
  onSaveAttendance,
  onPrint,
}) => {
  const [newNama, setNewNama] = useState('');
  const [newNis, setNewNis] = useState('');
  const [newHp, setNewHp] = useState('');
  const [newJk, setNewJk] = useState<'L' | 'P'>('L');
  const [editingPhoneId, setEditingPhoneId] = useState<string | null>(null);
  const [editingPhoneVal, setEditingPhoneVal] = useState('');
  const [waFilter, setWaFilter] = useState<'all' | 'absent' | 'present'>('all');
  const [tab, setTab] = useState<'input' | 'rekap'>('input');
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [mapel, setMapel] = useState(state.selectedMapel || 'IPS');
  const [catatan, setCatatan] = useState('');
  const [filterMonth, setFilterMonth] = useState('2026-12');
  const [filterMapel, setFilterMapel] = useState('Semua');
  const [savedNotice, setSavedNotice] = useState(false);

  // Default semua murid Hadir ('H') agar input lewat HP sangat cepat
  const [draftRecords, setDraftRecords] = useState<Record<string, AttendanceStatus>>(() => {
    const initial: Record<string, AttendanceStatus> = {};
    state.muridList.forEach((m) => {
      initial[m.id] = 'H';
    });
    return initial;
  });

  const handleSetAllHadir = () => {
    const next: Record<string, AttendanceStatus> = {};
    state.muridList.forEach((m) => {
      next[m.id] = 'H';
    });
    setDraftRecords(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveAttendance({
      id: `att-${Date.now()}`,
      tanggal,
      kelas: state.selectedKelas,
      mapel,
      records: { ...draftRecords },
      catatan,
    });
    setSavedNotice(true);
    setCatatan('');
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const summary = useMemo(
    () => calculateAttendanceSummary(state.attendance, state.muridList, filterMonth, filterMapel),
    [state.attendance, state.muridList, filterMonth, filterMapel]
  );

  const semesterSummary = useMemo(
    () => calculateAttendanceSummary(state.attendance, state.muridList),
    [state.attendance, state.muridList]
  );

  const attentionList = semesterSummary.filter((s) => s.perluPerhatian);

  const handleExportCSV = () => {
    const headers = ['NIS', 'Nama Murid', 'L/P', 'Hadir (H)', 'Sakit (S)', 'Izin (I)', 'Alpha (A)', 'Persentase Hadir'];
    const rows = summary.map((s) => [
      s.murid.nis,
      s.murid.nama,
      s.murid.jenisKelamin,
      s.H,
      s.S,
      s.I,
      s.A,
      `${s.persentaseHadir}%`,
    ]);
    exportToCSV(`Rekap_Absensi_${state.selectedKelas}_${filterMonth}`, headers, rows);
  };

  const handleExportXLSX = () => {
    const headers = ['NIS', 'Nama Murid', 'L/P', 'Hadir (H)', 'Sakit (S)', 'Izin (I)', 'Alpha (A)', 'Persentase Hadir'];
    const rows = summary.map((s) => [
      s.murid.nis,
      s.murid.nama,
      s.murid.jenisKelamin,
      s.H,
      s.S,
      s.I,
      s.A,
      `${s.persentaseHadir}%`,
    ]);
    exportToXLSX(`Rekap_Absensi_${state.selectedKelas}_${filterMonth}`, 'Absensi', headers, rows);
  };

  const handlePrint = () => {
    onPrint({
      title: 'REKAPITULASI ABSENSI MURID',
      subtitle: `Bulan: ${filterMonth || 'Semua'} • Mata Pelajaran: ${filterMapel}`,
      headers: ['No', 'NIS', 'Nama Murid', 'L/P', 'H', 'S', 'I', 'A', '% Hadir', 'Keterangan'],
      rows: summary.map((s, idx) => [
        idx + 1,
        s.murid.nis,
        s.murid.nama,
        s.murid.jenisKelamin,
        s.H,
        s.S,
        s.I,
        s.A,
        `${s.persentaseHadir}%`,
        s.perluPerhatian ? s.alasanPerhatian : 'Baik',
      ]),
      summaryItems: [
        { label: 'Total Murid', value: `${state.muridList.length} Murid` },
        { label: 'Pertemuan Tercatat', value: `${state.attendance.length} Kali` },
        { label: 'Murid Perlu Perhatian', value: `${attentionList.length} Murid` },
        { label: 'Kelas', value: state.selectedKelas },
      ],
    });
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => setTab('input')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
              tab === 'input' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            Input Presensi Cepat (HP)
          </button>
          <button
            onClick={() => setTab('rekap')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
              tab === 'rekap' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            Rekap Bulanan & Semester ({state.attendance.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            onClick={handleExportXLSX}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Excel
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak A4
          </button>
        </div>
      </div>

      {tab === 'input' ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tanggal</label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Mata Pelajaran</label>
              <select
                value={mapel}
                onChange={(e) => setMapel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                {state.profile.mataPelajaran.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleSetAllHadir}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs sm:text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition"
              >
                <CheckCheck className="w-4 h-4" />
                Tandai Semua Hadir
              </button>
            </div>
          </div>

          {/* Quick Add Murid jika daftar murid masih kosong */}
          {state.muridList.length === 0 && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-amber-900">
                  Daftar Murid Kelas {state.selectedKelas} Masih Kosong
                </h4>
                <p className="text-xs text-amber-800 mt-0.5">
                  Tambahkan murid satu per satu di bawah ini, atau buka panel Sinkronisasi untuk memuat data contoh Demo 7B.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                <input
                  type="text"
                  value={newNis}
                  onChange={(e) => setNewNis(e.target.value)}
                  placeholder="NIS (opsional)"
                  className="px-3 py-2 text-sm bg-white border border-amber-200 rounded-xl"
                />
                <input
                  type="text"
                  value={newNama}
                  onChange={(e) => setNewNama(e.target.value)}
                  placeholder="Nama lengkap murid..."
                  className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-amber-200 rounded-xl"
                />
                <input
                  type="tel"
                  value={newHp}
                  onChange={(e) => setNewHp(e.target.value)}
                  placeholder="No. WA Ortu (08...)"
                  className="px-3 py-2 text-sm bg-white border border-amber-200 rounded-xl"
                />
                <div className="flex gap-2">
                  <select
                    value={newJk}
                    onChange={(e) => setNewJk(e.target.value as 'L' | 'P')}
                    className="px-2.5 py-2 text-sm bg-white border border-amber-200 rounded-xl"
                  >
                    <option value="L">L</option>
                    <option value="P">P</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newNama.trim()) return;
                      onAddMurid({
                        id: `m-${Date.now()}`,
                        nis: newNis || String(Date.now()).slice(-4),
                        nisn: '',
                        nama: newNama.trim(),
                        jenisKelamin: newJk,
                        kelas: state.selectedKelas,
                        namaOrtu: '',
                        noHpOrtu: newHp.trim(),
                        statusAktif: true,
                      });
                      setNewNama('');
                      setNewNis('');
                      setNewHp('');
                    }}
                    className="flex-1 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-3 py-2 text-xs font-semibold"
                  >
                    + Tambah
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mobile-first list of murid */}
          <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 shadow-sm">
            {state.muridList.map((murid, index) => {
              const current = draftRecords[murid.id] || 'H';
              const waUrl = buildAttendanceWhatsappUrl(murid, current, tanggal, state.profile);

              return (
                <div
                  key={murid.id}
                  className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {index + 1}. {murid.nama}
                    </p>
                    <p className="text-xs text-slate-500">
                      NIS {murid.nis} • {murid.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                      {murid.noHpOrtu ? ` • WA Ortu: ${murid.noHpOrtu}` : ''}
                    </p>
                    {!murid.noHpOrtu && editingPhoneId !== murid.id && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPhoneId(murid.id);
                          setEditingPhoneVal('');
                        }}
                        className="mt-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                      >
                        + Isi No. WA Orang Tua
                      </button>
                    )}
                    {editingPhoneId === murid.id && (
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <input
                          type="tel"
                          value={editingPhoneVal}
                          onChange={(e) => setEditingPhoneVal(e.target.value)}
                          placeholder="08123..."
                          className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg w-36"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (onUpdateMuridPhone && editingPhoneVal.trim()) {
                              onUpdateMuridPhone(murid.id, editingPhoneVal.trim());
                            }
                            setEditingPhoneId(null);
                          }}
                          className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white rounded-lg"
                        >
                          Simpan
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 text-xs font-bold shadow-sm transition shrink-0"
                        title={`Kirim WA ke orang tua ${murid.nama}`}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WA Ortu
                      </a>
                    )}
                    <div className="grid grid-cols-4 gap-1.5 flex-1 sm:w-64">
                      {STATUS_OPTS.map((opt) => {
                        const active = current === opt.code;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() =>
                              setDraftRecords((prev) => ({ ...prev, [murid.id]: opt.code }))
                            }
                            className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                              active
                                ? opt.activeCls
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {opt.code}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Panel Ringkas: Hubungi Orang Tua via WhatsApp (Semua Status: H, S, I, A) */}
          {state.muridList.length > 0 && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  Kirim Kabar ke Orang Tua via WhatsApp ({tanggal})
                </div>
                <div className="flex gap-1.5 text-[11px] font-semibold">
                  {[
                    { id: 'all', label: 'Semua' },
                    { id: 'present', label: 'Hadir (H)' },
                    { id: 'absent', label: 'S / I / A' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setWaFilter(f.id as 'all' | 'absent' | 'present')}
                      className={`px-2.5 py-1 rounded-lg border transition ${
                        waFilter === f.id
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {state.muridList
                  .filter((m) => {
                    const st = draftRecords[m.id] || 'H';
                    if (waFilter === 'present') return st === 'H';
                    if (waFilter === 'absent') return st !== 'H';
                    return true;
                  })
                  .map((m) => {
                    const st = draftRecords[m.id] || 'H';
                    const url = buildAttendanceWhatsappUrl(m, st, tanggal, state.profile);
                    return (
                      <div
                        key={m.id}
                        className="rounded-xl bg-white border border-emerald-200 px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{m.nama}</p>
                          <p className="text-[11px] text-slate-500">
                            Status: <strong>{st}</strong> • {m.namaOrtu || 'Ortu'}
                          </p>
                        </div>
                        {url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 text-[11px] font-bold shrink-0"
                          >
                            <MessageCircle className="w-3 h-3" />
                            Kirim WA
                          </a>
                        ) : (
                          <span className="text-[11px] text-amber-700 font-medium shrink-0">
                            No. WA kosong
                          </span>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
            <label className="block text-xs font-semibold text-slate-600">
              Catatan Pertemuan (Opsional)
            </label>
            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Mis. Pertemuan kondusif, 1 murid izin lomba..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
            <div className="flex items-center justify-between gap-3">
              {savedNotice ? (
                <span className="text-xs font-semibold text-emerald-700">
                  Presensi berhasil disimpan ke riwayat kelas {state.selectedKelas}!
                </span>
              ) : (
                <span className="text-xs text-slate-500">
                  Default setiap murid adalah Hadir (H) untuk mempercepat input.
                </span>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 text-sm font-semibold transition"
              >
                <PlusCircle className="w-4 h-4" />
                Simpan Presensi
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {/* Filter Rekap */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Filter Bulan
                </label>
                <input
                  type="month"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Mata Pelajaran
                </label>
                <select
                  value={filterMapel}
                  onChange={(e) => setFilterMapel(e.target.value)}
                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-xl"
                >
                  <option value="Semua">Semua Mapel</option>
                  {state.profile.mataPelajaran.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              onClick={() => setFilterMonth('')}
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              Tampilkan Semua Semester
            </button>
          </div>

          {/* Alert Murid Perlu Perhatian */}
          {attentionList.length > 0 && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Daftar Murid Perlu Perhatian (Semester Berjalan)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {attentionList.map((item) => (
                  <div
                    key={item.murid.id}
                    className="rounded-xl bg-white border border-amber-200 px-3 py-2 text-xs"
                  >
                    <p className="font-bold text-slate-900">{item.murid.nama}</p>
                    <p className="text-amber-800 mt-0.5">{item.alasanPerhatian}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tabel Rekap */}
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">Nama Murid</th>
                  <th className="px-3 py-3 text-center">H</th>
                  <th className="px-3 py-3 text-center">S</th>
                  <th className="px-3 py-3 text-center">I</th>
                  <th className="px-3 py-3 text-center">A</th>
                  <th className="px-4 py-3 text-center">% Hadir</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.map((s, idx) => (
                  <tr key={s.murid.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-xs text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{s.murid.nama}</td>
                    <td className="px-3 py-2.5 text-center font-semibold text-emerald-700">{s.H}</td>
                    <td className="px-3 py-2.5 text-center text-sky-700">{s.S}</td>
                    <td className="px-3 py-2.5 text-center text-amber-700">{s.I}</td>
                    <td className="px-3 py-2.5 text-center font-semibold text-rose-700">{s.A}</td>
                    <td className="px-4 py-2.5 text-center font-bold">{s.persentaseHadir}%</td>
                    <td className="px-4 py-2.5">
                      {s.perluPerhatian ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                          Perlu Perhatian
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                          Baik
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
