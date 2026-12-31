import React from 'react';
import {
  Users,
  AlertTriangle,
  BookOpen,
  GraduationCap,
  Wallet,
  ArrowUpRight,
  CalendarCheck,
} from 'lucide-react';
import { AppState } from '../types/schema';
import {
  calculateAttendanceSummary,
  calculateFinalGrade,
  calculateJournalSummary,
  calculateKasSummary,
} from '../lib/calculators';
import { PILLARS } from '../data/catalog';

interface DashboardOverviewProps {
  state: AppState;
  onOpenModule: (moduleId: string) => void;
  onFilterPillar: (pillarId: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  state,
  onOpenModule,
  onFilterPillar,
}) => {
  const attSummary = calculateAttendanceSummary(state.attendance, state.muridList);
  const totalH = attSummary.reduce((a, b) => a + b.H, 0);
  const totalAll = attSummary.reduce((a, b) => a + b.totalPertemuan, 0);
  const avgPresence = totalAll > 0 ? Math.round((totalH / totalAll) * 100) : 100;
  const perluPerhatian = attSummary.filter((s) => s.perluPerhatian);

  const journalSummary = calculateJournalSummary(state.journals);
  const kasSummary = calculateKasSummary(state.kasTransaksi);

  const gradeResults = state.grades.map((g) =>
    calculateFinalGrade(g, state.gradeConfig)
  );
  const avgNilai =
    gradeResults.length > 0
      ? Math.round(
          (gradeResults.reduce((a, b) => a + b.nilaiAkhir, 0) / gradeResults.length) * 10
        ) / 10
      : 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          onClick={() => onOpenModule('absensi-murid')}
          className="text-left rounded-2xl bg-white p-4 border border-slate-200 shadow-sm hover:border-teal-300 hover:shadow transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Kehadiran Kelas {state.profile.kelasWali}</span>
            <span className="p-2 rounded-xl bg-teal-50 text-teal-700">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{avgPresence}%</div>
          <p className="mt-1 text-xs text-slate-500">
            {state.muridList.length} murid aktif • {state.attendance.length} pertemuan
          </p>
        </button>

        <button
          onClick={() => onOpenModule('jurnal-mengajar')}
          className="text-left rounded-2xl bg-white p-4 border border-slate-200 shadow-sm hover:border-teal-300 hover:shadow transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total JP Mengajar</span>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
              <BookOpen className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{journalSummary.totalJp} JP</div>
          <p className="mt-1 text-xs text-slate-500">
            {journalSummary.totalPertemuan} jurnal tercatat
          </p>
        </button>

        <button
          onClick={() => onOpenModule('rekap-nilai-murid')}
          className="text-left rounded-2xl bg-white p-4 border border-slate-200 shadow-sm hover:border-teal-300 hover:shadow transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Rata-rata Nilai IPS</span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <GraduationCap className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{avgNilai}</div>
          <p className="mt-1 text-xs text-slate-500">
            KKTP {state.gradeConfig.kktp} • Bobot otomatis
          </p>
        </button>

        <button
          onClick={() => onOpenModule('kas-kelas')}
          className="text-left rounded-2xl bg-white p-4 border border-slate-200 shadow-sm hover:border-teal-300 hover:shadow transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Saldo Kas Kelas {state.profile.kelasWali}</span>
            <span className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            Rp {kasSummary.saldoAkhir.toLocaleString('id-ID')}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Masuk Rp {kasSummary.totalMasuk.toLocaleString('id-ID')}
          </p>
        </button>
      </div>

      {/* Akses Cepat & Murid Perlu Perhatian */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-900 text-base">4 Pilar Administrasi (30 Modul)</h3>
            <span className="text-xs text-slate-500">Klik pilar untuk memfilter</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PILLARS.map((pillar) => (
              <button
                key={pillar.id}
                onClick={() => onFilterPillar(pillar.id)}
                className="group text-left rounded-xl border border-slate-200 p-3.5 hover:border-teal-400 hover:bg-slate-50/80 transition"
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${pillar.badgeClass}`}>
                    {pillar.label}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 group-hover:text-teal-700">
                    {pillar.count} Modul
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{pillar.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Murid Perlu Perhatian */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <h3 className="font-bold text-slate-900 text-base">Murid Perlu Perhatian</h3>
              </div>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                {perluPerhatian.length}
              </span>
            </div>
            {perluPerhatian.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                Semua murid kelas {state.profile.kelasWali} memiliki kehadiran di atas batas aman.
              </div>
            ) : (
              <div className="space-y-2.5">
                {perluPerhatian.map((item) => (
                  <div
                    key={item.murid.id}
                    className="rounded-xl bg-amber-50/70 border border-amber-200 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-900">{item.murid.nama}</p>
                      <span className="text-[11px] font-semibold text-amber-800">
                        Hadir {item.persentaseHadir}%
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-amber-900">{item.alasanPerhatian}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => onOpenModule('administrasi-wali-kelas')}
            className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-white transition"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            Tindak Lanjuti di Wali Kelas
          </button>
        </div>
      </div>
    </div>
  );
};
