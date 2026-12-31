import React, { useMemo, useState } from 'react';
import { Sparkles, Copy, Plus, Trash2, Printer } from 'lucide-react';
import {
  AppState,
  KasTransaksi,
  PiketDay,
  SeatingConfig,
  StrukturKelasItem,
  WaliKelasRecord,
} from '../../types/schema';
import {
  calculateAttendanceSummary,
  calculateFinalGrade,
  calculateKasSummary,
  generateWaliKelasNarrative,
} from '../../lib/calculators';
import { PrintPayload } from '../PrintA4View';

interface WaliKelasWorkspaceProps {
  moduleId: string;
  state: AppState;
  onUpdateWaliRecords: (next: WaliKelasRecord[]) => void;
  onUpdateKas: (next: KasTransaksi[]) => void;
  onUpdatePiket: (next: PiketDay[]) => void;
  onUpdateStruktur: (next: StrukturKelasItem[]) => void;
  onUpdateSeating: (next: SeatingConfig) => void;
  onPrint: (payload: PrintPayload) => void;
}

export const WaliKelasWorkspace: React.FC<WaliKelasWorkspaceProps> = ({
  moduleId,
  state,
  onUpdateWaliRecords,
  onUpdateKas,
  onUpdatePiket,
  onUpdateStruktur,
  onUpdateSeating,
  onPrint,
}) => {
  const [selectedMuridId, setSelectedMuridId] = useState(state.muridList[0]?.id || 'm01');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Kas state
  const [kasUraian, setKasUraian] = useState('');
  const [kasNominal, setKasNominal] = useState(20000);
  const [kasJenis, setKasJenis] = useState<'masuk' | 'keluar'>('masuk');

  const attSummary = useMemo(
    () => calculateAttendanceSummary(state.attendance, state.muridList),
    [state.attendance, state.muridList]
  );

  // 1. ADMINISTRASI WALI KELAS + GENERATOR NARASI
  if (moduleId === 'administrasi-wali-kelas') {
    const selectedMurid = state.muridList.find((m) => m.id === selectedMuridId) || state.muridList[0];
    const currentRecord = state.waliKelasRecords.find((r) => r.muridId === selectedMurid?.id);
    const att = attSummary.find((a) => a.murid.id === selectedMurid?.id);
    const grade = state.grades.find((g) => g.muridId === selectedMurid?.id);
    const avgGrade = grade ? calculateFinalGrade(grade, state.gradeConfig).nilaiAkhir : null;

    const generatedNarrative = selectedMurid
      ? generateWaliKelasNarrative(selectedMurid, currentRecord, att, avgGrade)
      : '';

    const upsertField = (field: keyof WaliKelasRecord, value: string) => {
      if (!selectedMurid) return;
      const exists = state.waliKelasRecords.some((r) => r.muridId === selectedMurid.id);
      if (exists) {
        onUpdateWaliRecords(
          state.waliKelasRecords.map((r) =>
            r.muridId === selectedMurid.id ? { ...r, [field]: value } : r
          )
        );
      } else {
        onUpdateWaliRecords([
          ...state.waliKelasRecords,
          {
            muridId: selectedMurid.id,
            hobi: '',
            citaCita: '',
            prestasi: '-',
            catatanPerkembangan: '',
            komunikasiOrtu: '',
            tanggalKomunikasi: new Date().toISOString().slice(0, 10),
            tindakLanjut: '',
            [field]: value,
          },
        ]);
      }
    };

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(generatedNarrative);
        setCopiedId(selectedMurid?.id || null);
        setTimeout(() => setCopiedId(null), 2000);
      } catch {
        // ignore
      }
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pilih Murid */}
        <div className="rounded-2xl bg-white border border-slate-200 p-3 shadow-sm max-h-[520px] overflow-y-auto">
          <p className="text-xs font-bold text-slate-500 uppercase px-2 mb-2">
            Daftar Murid Kelas {state.profile.kelasWali}
          </p>
          <div className="space-y-1">
            {state.muridList.length === 0 ? (
              <p className="text-xs text-slate-500 px-2 py-4">
                Belum ada data murid. Tambahkan murid melalui modul <strong>Absensi Murid</strong> atau muat data Demo 7B di panel Sinkronisasi.
              </p>
            ) : (
              state.muridList.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMuridId(m.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm transition ${
                    m.id === selectedMurid?.id
                      ? 'bg-teal-700 text-white font-semibold'
                      : 'hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  {m.nama}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Detail & Generator Narasi */}
        {selectedMurid && (
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{selectedMurid.nama}</h3>
                  <p className="text-xs text-slate-500">
                    NIS {selectedMurid.nis} • Orang Tua: {selectedMurid.namaOrtu} ({selectedMurid.noHpOrtu})
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold">
                  Hadir {att?.persentaseHadir ?? 100}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Prestasi</label>
                  <input
                    type="text"
                    value={currentRecord?.prestasi || ''}
                    onChange={(e) => upsertField('prestasi', e.target.value)}
                    placeholder="Juara / keaktifan..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tanggal Komunikasi Ortu</label>
                  <input
                    type="date"
                    value={currentRecord?.tanggalKomunikasi || ''}
                    onChange={(e) => upsertField('tanggalKomunikasi', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Catatan Perkembangan Murid
                </label>
                <textarea
                  rows={2}
                  value={currentRecord?.catatanPerkembangan || ''}
                  onChange={(e) => upsertField('catatanPerkembangan', e.target.value)}
                  placeholder="Sikap, kedisiplinan, interaksi sosial..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Log Komunikasi Orang Tua & Tindak Lanjut
                </label>
                <input
                  type="text"
                  value={currentRecord?.komunikasiOrtu || ''}
                  onChange={(e) => upsertField('komunikasiOrtu', e.target.value)}
                  placeholder="Sudah dihubungi via WhatsApp / tatap muka..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            {/* Generator Narasi Catatan Wali Kelas */}
            <div className="rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-200 p-5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-teal-900 font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  Generator Narasi Catatan Wali Kelas (Siap Tempel ke e-Rapor)
                </div>
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-3 py-1.5 text-xs font-semibold transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedId === selectedMurid.id ? 'Tersalin!' : 'Salin Narasi'}
                </button>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed bg-white/80 rounded-xl p-3.5 border border-teal-100">
                {generatedNarrative}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. JADWAL PIKET & STRUKTUR KELAS
  if (moduleId === 'jadwal-piket-struktur') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-3">
            Struktur Organisasi Kelas {state.profile.kelasWali}
          </h3>
          <div className="space-y-2.5">
            {state.strukturKelas.map((s, idx) => (
              <div key={idx} className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                <p className="text-[11px] font-semibold text-teal-700 uppercase">{s.jabatan}</p>
                <input
                  type="text"
                  value={s.namaMurid}
                  onChange={(e) =>
                    onUpdateStruktur(
                      state.strukturKelas.map((item, i) =>
                        i === idx ? { ...item, namaMurid: e.target.value } : item
                      )
                    )
                  }
                  placeholder={`Isi nama ${s.jabatan.toLowerCase()}...`}
                  className="mt-1 w-full px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-900">Jadwal Piket Kebersihan Harian</h3>
            <button
              onClick={() =>
                onPrint({
                  title: `JADWAL PIKET KEBERSIHAN KELAS ${state.profile.kelasWali}`,
                  headers: ['Hari', 'Petugas Piket', 'Tugas Utama'],
                  rows: state.piket.map((p) => [p.hari, p.anggota.join(', ') || '-', p.tugasUtama]),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak A4
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {state.piket.map((p) => (
              <div key={p.hari} className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                <p className="font-bold text-teal-700 text-sm">{p.hari}</p>
                <input
                  type="text"
                  value={p.anggota.join(', ')}
                  onChange={(e) => {
                    const list = e.target.value
                      .split(',')
                      .map((x) => x.trim())
                      .filter(Boolean);
                    onUpdatePiket(
                      state.piket.map((day) =>
                        day.hari === p.hari ? { ...day, anggota: list } : day
                      )
                    );
                  }}
                  placeholder="Nama petugas piket (pisahkan koma)..."
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
                <p className="text-[11px] text-slate-500">{p.tugasUtama}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 3. KELOMPOK & DENAH TEMPAT DUDUK
  if (moduleId === 'kelompok-denah-duduk') {
    const muridMap = new Map(state.muridList.map((m) => [m.id, m]));

    const handleAutoFillSeats = () => {
      const nextSeats: Record<string, string> = {};
      let idx = 0;
      for (let r = 0; r < state.seating.rows; r += 1) {
        for (let c = 0; c < state.seating.cols; c += 1) {
          if (state.muridList[idx]) {
            nextSeats[`${r}-${c}`] = state.muridList[idx].id;
            idx += 1;
          }
        }
      }
      onUpdateSeating({ ...state.seating, seats: nextSeats });
    };

    const handleAutoGroups = () => {
      const groupCount = 3;
      const groups: { nama: string; anggotaIds: string[] }[] = Array.from(
        { length: groupCount },
        (_, i) => ({ nama: `Kelompok ${i + 1}`, anggotaIds: [] })
      );
      state.muridList.forEach((m, i) => {
        groups[i % groupCount].anggotaIds.push(m.id);
      });
      onUpdateSeating({ ...state.seating, kelompok: groups });
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs sm:text-sm text-slate-600">
            Pilih murid di setiap kursi atau gunakan tombol isi otomatis dari daftar murid.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleAutoFillSeats}
              className="rounded-xl bg-teal-700 text-white px-3.5 py-2 text-xs font-semibold"
            >
              Isi Denah Otomatis
            </button>
            <button
              onClick={handleAutoGroups}
              className="rounded-xl bg-slate-900 text-white px-3.5 py-2 text-xs font-semibold"
            >
              Bagi 3 Kelompok Otomatis
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="text-center mb-4">
            <div className="inline-block px-8 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider">
              Papan Tulis &amp; Meja Guru (Depan Kelas {state.seating.kelas})
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: state.seating.rows }).map((_, r) =>
              Array.from({ length: state.seating.cols }).map((__, c) => {
                const key = `${r}-${c}`;
                const mId = state.seating.seats[key] || '';
                return (
                  <div
                    key={key}
                    className="rounded-xl border border-teal-200 bg-teal-50/50 p-2.5 text-center"
                  >
                    <p className="text-[10px] text-slate-500 mb-1">
                      Baris {r + 1} • Kursi {c + 1}
                    </p>
                    <select
                      value={mId}
                      onChange={(e) =>
                        onUpdateSeating({
                          ...state.seating,
                          seats: { ...state.seating.seats, [key]: e.target.value },
                        })
                      }
                      className="w-full px-2 py-1 text-xs font-semibold bg-white border border-teal-200 rounded-lg"
                    >
                      <option value="">-- Kosong --</option>
                      {state.muridList.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {state.seating.kelompok.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {state.seating.kelompok.map((kel) => (
              <div key={kel.nama} className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <h4 className="font-bold text-teal-800 text-sm mb-2">{kel.nama}</h4>
                <ul className="space-y-1 text-xs text-slate-700">
                  {kel.anggotaIds.map((id) => (
                    <li key={id} className="px-2.5 py-1.5 rounded-lg bg-slate-50">
                      {muridMap.get(id)?.nama || id}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 4. KAS KELAS
  const kasSummary = calculateKasSummary(state.kasTransaksi);
  const handleAddKas = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kasUraian.trim()) return;
    onUpdateKas([
      {
        id: `kas-${Date.now()}`,
        tanggal: new Date().toISOString().slice(0, 10),
        uraian: kasUraian,
        jenis: kasJenis,
        nominal: Number(kasNominal) || 0,
        penanggungJawab: state.profile.namaGuru,
      },
      ...state.kasTransaksi,
    ]);
    setKasUraian('');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
          <p className="text-xs text-emerald-700 font-semibold">Total Pemasukan</p>
          <p className="text-xl font-bold text-emerald-900 mt-1">
            Rp {kasSummary.totalMasuk.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4">
          <p className="text-xs text-rose-700 font-semibold">Total Pengeluaran</p>
          <p className="text-xl font-bold text-rose-900 mt-1">
            Rp {kasSummary.totalKeluar.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="rounded-2xl bg-teal-50 border border-teal-200 p-4">
          <p className="text-xs text-teal-700 font-semibold">Saldo Akhir Kas Kelas</p>
          <p className="text-xl font-bold text-teal-900 mt-1">
            Rp {kasSummary.saldoAkhir.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      <form onSubmit={handleAddKas} className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap gap-2.5">
        <select
          value={kasJenis}
          onChange={(e) => setKasJenis(e.target.value as 'masuk' | 'keluar')}
          className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
        >
          <option value="masuk">Pemasukan (+)</option>
          <option value="keluar">Pengeluaran (-)</option>
        </select>
        <input
          type="text"
          value={kasUraian}
          onChange={(e) => setKasUraian(e.target.value)}
          placeholder="Uraian transaksi kas kelas..."
          className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-200 rounded-xl"
        />
        <input
          type="number"
          min={500}
          step={500}
          value={kasNominal}
          onChange={(e) => setKasNominal(Number(e.target.value))}
          className="w-32 px-3 py-2 text-sm border border-slate-200 rounded-xl"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 text-white px-4 py-2 text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Catat
        </button>
      </form>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
            <tr>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Uraian</th>
              <th className="px-3 py-3">Jenis</th>
              <th className="px-4 py-3 text-right">Nominal</th>
              <th className="px-3 py-3 text-right">Hapus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.kasTransaksi.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-2.5 text-xs text-slate-500">{t.tanggal}</td>
                <td className="px-4 py-2.5 font-medium text-slate-900">{t.uraian}</td>
                <td className="px-3 py-2.5">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      t.jenis === 'masuk'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {t.jenis === 'masuk' ? 'Masuk' : 'Keluar'}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-bold">
                  Rp {t.nominal.toLocaleString('id-ID')}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    onClick={() => onUpdateKas(state.kasTransaksi.filter((x) => x.id !== t.id))}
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
};
