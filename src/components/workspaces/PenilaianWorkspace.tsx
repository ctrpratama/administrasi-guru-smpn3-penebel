import React, { useMemo, useState } from 'react';
import { Printer, Download, FileSpreadsheet, Plus, Users } from 'lucide-react';
import {
  AppState,
  AssessmentItem,
  ButirSoalItem,
  GradeConfig,
  MuridGrade,
} from '../../types/schema';
import {
  calculateAssessmentAnalysis,
  calculateFinalGrade,
  calculateItemAnalysis,
  calculateLegerSummary,
} from '../../lib/calculators';
import { exportToCSV, exportToXLSX } from '../../lib/storage';
import { PrintPayload } from '../PrintA4View';

interface PenilaianWorkspaceProps {
  moduleId: string;
  state: AppState;
  onUpdateGradeConfig: (next: GradeConfig) => void;
  onUpdateGrades: (next: MuridGrade[]) => void;
  onUpdateAssessments: (next: AssessmentItem[]) => void;
  onUpdateButirSoal: (next: ButirSoalItem[]) => void;
  onOpenMuridManager: () => void;
  onPrint: (payload: PrintPayload) => void;
}

export const PenilaianWorkspace: React.FC<PenilaianWorkspaceProps> = ({
  moduleId,
  state,
  onUpdateGradeConfig,
  onUpdateGrades,
  onUpdateAssessments,
  onUpdateButirSoal,
  onOpenMuridManager,
  onPrint,
}) => {
  const [newAssessName, setNewAssessName] = useState('Sumatif Lingkup 1');
  const [newAssessTp, setNewAssessTp] = useState('TP 7.1');
  const [newAssessKktp, setNewAssessKktp] = useState(state.gradeConfig.kktp || 75);
  const { gradeConfig } = state;
  const totalBobot =
    gradeConfig.bobotFormatif +
    gradeConfig.bobotSumatifLingkup +
    gradeConfig.bobotSTS +
    gradeConfig.bobotSAS;

  const muridMap = useMemo(() => {
    const map = new Map(state.muridList.map((m) => [m.id, m]));
    return map;
  }, [state.muridList]);

  // 1. REKAP NILAI MURID
  if (moduleId === 'rekap-nilai-murid') {
    const handleExport = (type: 'csv' | 'xlsx') => {
      const headers = ['Nama Murid', 'Formatif', 'Sumatif Lingkup', 'STS', 'SAS', 'Nilai Akhir', 'Predikat', 'Status'];
      const rows = state.grades.map((g) => {
        const m = muridMap.get(g.muridId);
        const calc = calculateFinalGrade(g, gradeConfig);
        return [
          m?.nama || g.muridId,
          g.formatif,
          g.sumatifLingkup,
          g.sts,
          g.sas,
          calc.nilaiAkhir,
          `${calc.predikat} (${calc.keteranganPredikat})`,
          calc.tuntas ? 'Tuntas' : 'Perlu Remedial',
        ];
      });
      if (type === 'csv') exportToCSV('Rekap_Nilai_Murid_7B', headers, rows);
      else exportToXLSX('Rekap_Nilai_Murid_7B', 'Rekap Nilai', headers, rows);
    };

    return (
      <div className="space-y-4">
        {/* Konfigurasi Bobot Fleksibel */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Pengaturan Bobot Komponen & KKTP (Real-Time)
              </h3>
              <p className="text-xs text-slate-500">
                Total Bobot: <span className={`font-bold ${totalBobot === 100 ? 'text-emerald-700' : 'text-amber-700'}`}>{totalBobot}%</span> (otomatis dinormalisasi jika ≠ 100%)
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleExport('csv')}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
              <button
                onClick={() => handleExport('xlsx')}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
              </button>
              <button
                onClick={() =>
                  onPrint({
                    title: 'REKAPITULASI NILAI AKHIR MURID',
                    subtitle: `Mata Pelajaran: ${state.selectedMapel} • KKTP: ${gradeConfig.kktp}`,
                    headers: ['No', 'Nama Murid', 'Formatif', 'Sumatif', 'STS', 'SAS', 'Nilai Akhir', 'Predikat'],
                    rows: state.grades.map((g, i) => {
                      const m = muridMap.get(g.muridId);
                      const calc = calculateFinalGrade(g, gradeConfig);
                      return [
                        i + 1,
                        m?.nama || g.muridId,
                        g.formatif,
                        g.sumatifLingkup,
                        g.sts,
                        g.sas,
                        calc.nilaiAkhir,
                        `${calc.predikat} (${calc.keteranganPredikat})`,
                      ];
                    }),
                  })
                }
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <Printer className="w-3.5 h-3.5" /> Cetak A4
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { key: 'bobotFormatif', label: 'Bobot Formatif (%)' },
              { key: 'bobotSumatifLingkup', label: 'Sumatif Lingkup (%)' },
              { key: 'bobotSTS', label: 'Bobot STS (%)' },
              { key: 'bobotSAS', label: 'Bobot SAS (%)' },
              { key: 'kktp', label: 'Batas KKTP' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {field.label}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={gradeConfig[field.key as keyof GradeConfig]}
                  onChange={(e) =>
                    onUpdateGradeConfig({
                      ...gradeConfig,
                      [field.key]: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-1.5 text-sm font-semibold border border-slate-200 rounded-xl"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Tabel Nilai */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
              <tr>
                <th className="px-4 py-3">Nama Murid</th>
                <th className="px-2 py-3 text-center">Formatif</th>
                <th className="px-2 py-3 text-center">Sumatif</th>
                <th className="px-2 py-3 text-center">STS</th>
                <th className="px-2 py-3 text-center">SAS</th>
                <th className="px-3 py-3 text-center">Nilai Akhir</th>
                <th className="px-3 py-3">Predikat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.grades.map((g) => {
                const m = muridMap.get(g.muridId);
                const calc = calculateFinalGrade(g, gradeConfig);
                const updateField = (field: 'formatif' | 'sumatifLingkup' | 'sts' | 'sas', val: number) => {
                  onUpdateGrades(
                    state.grades.map((item) =>
                      item.muridId === g.muridId ? { ...item, [field]: val } : item
                    )
                  );
                };

                return (
                  <tr key={g.muridId} className={!calc.tuntas ? 'bg-rose-50/50' : ''}>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{m?.nama || g.muridId}</td>
                    {(['formatif', 'sumatifLingkup', 'sts', 'sas'] as const).map((f) => (
                      <td key={f} className="px-2 py-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={g[f]}
                          onChange={(e) => updateField(f, Number(e.target.value) || 0)}
                          className="w-14 text-center py-1 border border-slate-200 rounded-lg text-xs font-medium"
                        />
                      </td>
                    ))}
                    <td className={`px-3 py-2.5 text-center font-bold ${calc.tuntas ? 'text-teal-700' : 'text-rose-600'}`}>
                      {calc.nilaiAkhir}
                    </td>
                    <td className="px-3 py-2.5 text-xs">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-semibold ${
                          calc.tuntas
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {calc.predikat} • {calc.keteranganPredikat}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 2. ANALISIS HASIL ASESMEN
  if (moduleId === 'analisis-hasil-asesmen') {
    const assessment = state.assessments[0];
    if (!assessment) {
      return (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <div>
            <h3 className="font-bold text-slate-900">Buat Asesmen untuk Analisis TP</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tambahkan asesmen baru untuk mengelompokkan murid secara otomatis ke kelompok Remedial, Tuntas, dan Pengayaan.
            </p>
          </div>
          {state.muridList.length === 0 ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-amber-900">
                Daftar murid masih kosong. Upload atau tambahkan daftar murid terlebih dahulu.
              </p>
              <button
                onClick={onOpenMuridManager}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 text-white px-3.5 py-2 text-xs font-semibold"
              >
                <Users className="w-3.5 h-3.5" /> Upload Daftar Murid
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={newAssessTp}
                onChange={(e) => setNewAssessTp(e.target.value)}
                placeholder="Kode TP (mis. TP 7.1)"
                className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                value={newAssessName}
                onChange={(e) => setNewAssessName(e.target.value)}
                placeholder="Nama Asesmen"
                className="sm:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <button
                onClick={() => {
                  const skorPerMurid: Record<string, number> = {};
                  state.muridList.forEach((m) => {
                    skorPerMurid[m.id] = 75;
                  });
                  onUpdateAssessments([
                    {
                      id: `as-${Date.now()}`,
                      kodeTp: newAssessTp,
                      namaAsesmen: newAssessName,
                      kelas: state.selectedKelas,
                      mapel: state.selectedMapel,
                      tanggal: new Date().toISOString().slice(0, 10),
                      kktp: Number(newAssessKktp) || 75,
                      skorPerMurid,
                    },
                  ]);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 text-white px-4 py-2 text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Buat Asesmen
              </button>
            </div>
          )}
        </div>
      );
    }
    const analysis = calculateAssessmentAnalysis(assessment, state.muridList);

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900">{assessment.namaAsesmen}</h3>
              <p className="text-xs text-slate-500">
                Kode TP: {assessment.kodeTp} • KKTP: {assessment.kktp} • Batas Pengayaan: ≥ {analysis.batasPengayaan}
              </p>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="px-3 py-1.5 rounded-xl bg-slate-100 font-semibold">
                Rata-rata: {analysis.rataRata}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-semibold">
                Ketuntasan: {analysis.persentaseTuntas}%
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            {analysis.rekomendasiTindakLanjut}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4">
            <h4 className="font-bold text-rose-900 text-sm mb-2">
              Kelompok Remedial ({analysis.remedial.length} Murid)
            </h4>
            <p className="text-xs text-rose-700 mb-3">Nilai di bawah KKTP ({assessment.kktp})</p>
            <div className="space-y-1.5">
              {analysis.remedial.map((r) => (
                <div key={r.murid.id} className="bg-white rounded-xl px-3 py-2 text-xs flex justify-between">
                  <span className="font-medium">{r.murid.nama}</span>
                  <span className="font-bold text-rose-700">{r.skor}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
            <h4 className="font-bold text-emerald-900 text-sm mb-2">
              Kelompok Tuntas ({analysis.tuntas.length} Murid)
            </h4>
            <p className="text-xs text-emerald-700 mb-3">Memenuhi KKTP</p>
            <div className="space-y-1.5">
              {analysis.tuntas.map((r) => (
                <div key={r.murid.id} className="bg-white rounded-xl px-3 py-2 text-xs flex justify-between">
                  <span className="font-medium">{r.murid.nama}</span>
                  <span className="font-bold text-emerald-700">{r.skor}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4">
            <h4 className="font-bold text-indigo-900 text-sm mb-2">
              Kelompok Pengayaan ({analysis.pengayaan.length} Murid)
            </h4>
            <p className="text-xs text-indigo-700 mb-3">Capaian sangat baik (≥ {assessment.kktp + 12})</p>
            <div className="space-y-1.5">
              {analysis.pengayaan.map((r) => (
                <div key={r.murid.id} className="bg-white rounded-xl px-3 py-2 text-xs flex justify-between">
                  <span className="font-medium">{r.murid.nama}</span>
                  <span className="font-bold text-indigo-700">{r.skor}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. LEGER NILAI RAPOR
  if (moduleId === 'leger-nilai-rapor') {
    const mapelList = Object.keys(state.leger[0]?.nilaiPerMapel || {});
    const legerSummary = calculateLegerSummary(state.leger, mapelList, gradeConfig.kktp);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs sm:text-sm text-slate-600">
            Penanda merah otomatis menandai nilai murid di bawah batas KKTP ({gradeConfig.kktp}).
          </p>
          <button
            onClick={() =>
              onPrint({
                title: 'LEGER NILAI RAPOR KELAS 7B',
                headers: ['No', 'Nama Murid', ...mapelList, 'Rata-rata', 'Peringkat'],
                rows: legerSummary.map((r, i) => [
                  i + 1,
                  muridMap.get(r.muridId)?.nama || r.muridId,
                  ...mapelList.map((m) => r.nilaiPerMapel[m] ?? '-'),
                  r.rataRata,
                  r.peringkat,
                ]),
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak A4
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase border-b">
              <tr>
                <th className="px-3 py-3">Nama Murid</th>
                {mapelList.map((m) => (
                  <th key={m} className="px-2.5 py-3 text-center">{m}</th>
                ))}
                <th className="px-3 py-3 text-center">Rata-rata</th>
                <th className="px-3 py-3 text-center">Peringkat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {legerSummary.map((row) => (
                <tr key={row.muridId}>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                    {muridMap.get(row.muridId)?.nama || row.muridId}
                  </td>
                  {mapelList.map((m) => {
                    const val = row.nilaiPerMapel[m] ?? 0;
                    const below = val < gradeConfig.kktp;
                    return (
                      <td
                        key={m}
                        className={`px-2.5 py-2.5 text-center font-semibold ${
                          below ? 'bg-rose-100 text-rose-800' : 'text-slate-700'
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}
                  <td className="px-3 py-2.5 text-center font-bold text-teal-700">{row.rataRata}</td>
                  <td className="px-3 py-2.5 text-center font-bold">{row.peringkat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 4. ANALISIS BUTIR SOAL
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-sm text-slate-600">
          Masukkan jumlah jawaban benar kelompok atas &amp; bawah untuk menghitung Tingkat Kesukaran (P) dan Daya Pembeda (D).
        </p>
        <div className="flex gap-2">
          <button
            onClick={() =>
              onUpdateButirSoal([
                ...state.butirSoal,
                {
                  id: `bs-${Date.now()}`,
                  nomorSoal: state.butirSoal.length + 1,
                  mapel: state.selectedMapel,
                  kunciJawaban: 'A',
                  jumlahAtas: 10,
                  benarAtas: 8,
                  jumlahBawah: 10,
                  benarBawah: 4,
                  opsiCounts: { A: 12, B: 3, C: 3, D: 2 },
                },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 text-white px-3.5 py-2 text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Soal
          </button>
          <button
            onClick={() =>
              onPrint({
                title: 'ANALISIS BUTIR SOAL',
                headers: ['No Soal', 'Kunci', 'P (Kesukaran)', 'D (Daya Pembeda)', 'Pengecoh'],
                rows: state.butirSoal.map((item) => {
                  const calc = calculateItemAnalysis(item);
                  return [
                    `#${item.nomorSoal}`,
                    item.kunciJawaban,
                    `${calc.P} (${calc.kategoriKesukaran})`,
                    `${calc.D} (${calc.kategoriDayaPembeda})`,
                    calc.pengecohLabel,
                  ];
                }),
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak A4
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
            <tr>
              <th className="px-4 py-3">No Soal</th>
              <th className="px-3 py-3">Kunci</th>
              <th className="px-3 py-3 text-center">Benar Atas</th>
              <th className="px-3 py-3 text-center">Benar Bawah</th>
              <th className="px-3 py-3 text-center">Kesukaran (P)</th>
              <th className="px-3 py-3 text-center">Daya Pembeda (D)</th>
              <th className="px-4 py-3">Pengecoh</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.butirSoal.map((item) => {
              const calc = calculateItemAnalysis(item);
              return (
                <tr key={item.id}>
                  <td className="px-4 py-2.5 font-bold">#{item.nomorSoal}</td>
                  <td className="px-3 py-2.5 font-semibold text-teal-700">{item.kunciJawaban}</td>
                  <td className="px-3 py-2.5 text-center">
                    <input
                      type="number"
                      min={0}
                      max={item.jumlahAtas}
                      value={item.benarAtas}
                      onChange={(e) =>
                        onUpdateButirSoal(
                          state.butirSoal.map((b) =>
                            b.id === item.id ? { ...b, benarAtas: Number(e.target.value) || 0 } : b
                          )
                        )
                      }
                      className="w-12 text-center border border-slate-200 rounded-lg py-1 text-xs"
                    />
                    <span className="text-xs text-slate-400 ml-1">/{item.jumlahAtas}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <input
                      type="number"
                      min={0}
                      max={item.jumlahBawah}
                      value={item.benarBawah}
                      onChange={(e) =>
                        onUpdateButirSoal(
                          state.butirSoal.map((b) =>
                            b.id === item.id ? { ...b, benarBawah: Number(e.target.value) || 0 } : b
                          )
                        )
                      }
                      className="w-12 text-center border border-slate-200 rounded-lg py-1 text-xs"
                    />
                    <span className="text-xs text-slate-400 ml-1">/{item.jumlahBawah}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center text-xs">
                    <span className="font-bold">{calc.P}</span> ({calc.kategoriKesukaran})
                  </td>
                  <td className="px-3 py-2.5 text-center text-xs">
                    <span className="font-bold">{calc.D}</span> ({calc.kategoriDayaPembeda})
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">{calc.pengecohLabel}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
