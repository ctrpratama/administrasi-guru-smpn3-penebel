import React, { useEffect, useState } from 'react';
import {
  Cloud,
  LayoutDashboard,
  Grid3X3,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Users,
  Settings,
  LogOut,
} from 'lucide-react';
import { AppMode, AppState, ModuleStatus, PillarId, SchoolProfile } from './types/schema';
import { MODULES_CATALOG } from './data/catalog';
import { createDemoState, createEmptyState } from './data/demoData';
import {
  clearLocalState,
  googleSheetsAdapter,
  loadStateFromLocal,
  saveStateToLocal,
} from './lib/storage';
import { OnboardingBanner } from './components/OnboardingBanner';
import { DashboardOverview } from './components/DashboardOverview';
import { ModuleCatalog } from './components/ModuleCatalog';
import { SyncModal } from './components/SyncModal';
import { PrintA4View, PrintPayload } from './components/PrintA4View';
import { LoginScreen } from './components/LoginScreen';
import { MuridManagerModal } from './components/MuridManagerModal';
import { SettingsModal } from './components/SettingsModal';
import { AbsensiWorkspace } from './components/workspaces/AbsensiWorkspace';
import { JurnalWorkspace } from './components/workspaces/JurnalWorkspace';
import { KaldikProtaPromesWorkspace } from './components/workspaces/KaldikProtaPromesWorkspace';
import { PenilaianWorkspace } from './components/workspaces/PenilaianWorkspace';
import { WaliKelasWorkspace } from './components/workspaces/WaliKelasWorkspace';
import { StructuredModuleWorkspace } from './components/workspaces/StructuredModuleWorkspace';

const AUTH_KEY = 'agwk_smp3penebel_auth';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadStateFromLocal() || createEmptyState());
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [activeView, setActiveView] = useState<'home' | 'catalog' | 'module'>('home');
  const [activeModuleId, setActiveModuleId] = useState<string>('absensi-murid');
  const [selectedPillar, setSelectedPillar] = useState<PillarId | 'all'>('all');
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [muridModalOpen, setMuridModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [printPayload, setPrintPayload] = useState<PrintPayload | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveStateToLocal(state);
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleOpenModule = (moduleId: string) => {
    setActiveModuleId(moduleId);
    setActiveView('module');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickSync = async () => {
    const res = await googleSheetsAdapter.syncToDrive(state);
    if (res.ok) {
      setState((prev) => ({
        ...prev,
        syncConfig: { ...prev.syncConfig, lastSyncAt: res.timestamp },
      }));
    }
    showToast(res.message);
  };

  const handleResetDemo = () => {
    clearLocalState();
    setState(createDemoState());
    setSyncModalOpen(false);
    showToast('Data contoh Demo Kelas 7B (IPS & Bahasa Indonesia) dimuat.');
  };

  const handleClearData = () => {
    clearLocalState();
    setState(createEmptyState());
    setSyncModalOpen(false);
    showToast('Data murid & wali kelas dikosongkan untuk I Wayan Citra Pratama, S.Pd.');
  };

  const handleLoginSuccess = (updatedProfile?: Partial<SchoolProfile>) => {
    if (updatedProfile) {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...updatedProfile },
        selectedKelas: updatedProfile.kelasWali || prev.selectedKelas,
        selectedMapel: updatedProfile.mataPelajaran?.[0] || prev.selectedMapel,
      }));
    }
    try {
      localStorage.setItem(AUTH_KEY, 'true');
    } catch {
      // ignore
    }
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch {
      // ignore
    }
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <LoginScreen profile={state.profile} onLoginSuccess={handleLoginSuccess} />;
  }

  const activeModuleMeta = MODULES_CATALOG.find((m) => m.id === activeModuleId);

  const syncMuridDependents = (prev: AppState, nextMuridList: AppState['muridList']): AppState => {
    const existingGradesMap = new Map(prev.grades.map((g) => [g.muridId, g]));
    const nextGrades = nextMuridList.map(
      (m) =>
        existingGradesMap.get(m.id) || {
          muridId: m.id,
          mapel: prev.selectedMapel || prev.profile.mataPelajaran[0] || 'IPS',
          formatif: 0,
          sumatifLingkup: 0,
          sts: 0,
          sas: 0,
          catatan: '',
        }
    );

    const existingLegerMap = new Map(prev.leger.map((l) => [l.muridId, l]));
    const defaultMapels =
      prev.leger[0]
        ? Object.keys(prev.leger[0].nilaiPerMapel)
        : ['Pend. Agama', 'PPKn', 'Bahasa Indonesia', 'Matematika', 'IPA', 'IPS', 'Bahasa Inggris'];

    const nextLeger = nextMuridList.map((m) => {
      const existing = existingLegerMap.get(m.id);
      if (existing) return existing;
      const nilaiPerMapel: Record<string, number> = {};
      defaultMapels.forEach((mp) => {
        nilaiPerMapel[mp] = 0;
      });
      return { muridId: m.id, nilaiPerMapel };
    });

    return {
      ...prev,
      muridList: nextMuridList,
      grades: nextGrades,
      leger: nextLeger,
    };
  };

  const renderModuleWorkspace = () => {
    if (!activeModuleMeta) return null;
    switch (activeModuleMeta.workspaceKind) {
      case 'absensi':
        return (
          <AbsensiWorkspace
            state={state}
            onAddMurid={(murid) => {
              setState((prev) => syncMuridDependents(prev, [...prev.muridList, murid]));
              showToast(`Murid "${murid.nama}" ditambahkan.`);
            }}
            onUpdateMuridPhone={(muridId, noHpOrtu) => {
              setState((prev) => ({
                ...prev,
                muridList: prev.muridList.map((m) =>
                  m.id === muridId ? { ...m, noHpOrtu } : m
                ),
              }));
              showToast('Nomor WhatsApp orang tua disimpan.');
            }}
            onSaveAttendance={(rec) => {
              setState((prev) => ({
                ...prev,
                attendance: [rec, ...prev.attendance],
                moduleStatuses: { ...prev.moduleStatuses, 'absensi-murid': 'tersinkron' },
              }));
              showToast('Presensi murid berhasil disimpan.');
            }}
            onPrint={setPrintPayload}
          />
        );
      case 'jurnal':
        return (
          <JurnalWorkspace
            state={state}
            onAddJournal={(item) => {
              setState((prev) => ({
                ...prev,
                journals: [item, ...prev.journals],
                moduleStatuses: { ...prev.moduleStatuses, 'jurnal-mengajar': 'tersinkron' },
              }));
              showToast('Jurnal mengajar ditambahkan.');
            }}
            onDeleteJournal={(id) =>
              setState((prev) => ({
                ...prev,
                journals: prev.journals.filter((j) => j.id !== id),
              }))
            }
            onPrint={setPrintPayload}
          />
        );
      case 'jadwal':
      case 'kaldik':
      case 'prota':
      case 'promes':
      case 'tracker_tp':
        return (
          <KaldikProtaPromesWorkspace
            moduleId={activeModuleMeta.id}
            state={state}
            onUpdateKaldik={(kaldik) => setState((prev) => ({ ...prev, kaldik }))}
            onUpdateProta={(prota) => setState((prev) => ({ ...prev, prota }))}
            onUpdatePromes={(promes) => setState((prev) => ({ ...prev, promes }))}
            onUpdateSchedule={(schedule) => setState((prev) => ({ ...prev, schedule }))}
            onUpdateTpTracker={(tpTracker) => setState((prev) => ({ ...prev, tpTracker }))}
            onPrint={setPrintPayload}
          />
        );
      case 'rekap_nilai':
      case 'analisis_asesmen':
      case 'leger':
      case 'analisis_butir':
        return (
          <PenilaianWorkspace
            moduleId={activeModuleMeta.id}
            state={state}
            onUpdateGradeConfig={(gradeConfig) => setState((prev) => ({ ...prev, gradeConfig }))}
            onUpdateGrades={(grades) => setState((prev) => ({ ...prev, grades }))}
            onUpdateAssessments={(assessments) => setState((prev) => ({ ...prev, assessments }))}
            onUpdateButirSoal={(butirSoal) => setState((prev) => ({ ...prev, butirSoal }))}
            onOpenMuridManager={() => setMuridModalOpen(true)}
            onPrint={setPrintPayload}
          />
        );
      case 'wali_kelas':
      case 'piket_struktur':
      case 'denah_kelompok':
      case 'kas_kelas':
        return (
          <WaliKelasWorkspace
            moduleId={activeModuleMeta.id}
            state={state}
            onUpdateWaliRecords={(waliKelasRecords) =>
              setState((prev) => ({ ...prev, waliKelasRecords }))
            }
            onUpdateKas={(kasTransaksi) => setState((prev) => ({ ...prev, kasTransaksi }))}
            onUpdatePiket={(piket) => setState((prev) => ({ ...prev, piket }))}
            onUpdateStruktur={(strukturKelas) => setState((prev) => ({ ...prev, strukturKelas }))}
            onUpdateSeating={(seating) => setState((prev) => ({ ...prev, seating }))}
            onPrint={setPrintPayload}
          />
        );
      case 'structured':
      default: {
        const modData = state.structuredModules[activeModuleMeta.id] || {
          columns: [
            { key: 'uraian', label: 'Uraian', type: 'text' },
            { key: 'keterangan', label: 'Keterangan', type: 'text' },
          ],
          rows: [],
        };
        return (
          <StructuredModuleWorkspace
            moduleMeta={activeModuleMeta}
            data={modData}
            onUpdateData={(nextData) =>
              setState((prev) => ({
                ...prev,
                structuredModules: {
                  ...prev.structuredModules,
                  [activeModuleMeta.id]: nextData,
                },
              }))
            }
            onPrint={setPrintPayload}
          />
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20 sm:pb-10">
      {/* Top Navbar */}
      <header className="no-print sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={state.profile.logoUrl}
              alt={`Logo ${state.profile.namaSekolah}`}
              className="w-10 h-10 object-contain rounded-xl bg-white p-0.5 border border-slate-200 shadow-sm"
            />
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                Administrasi Guru & Wali Kelas
              </h1>
              <p className="text-[11px] text-slate-500">
                {state.profile.namaSekolah} (NPSN {state.profile.npsn}) • {state.profile.namaGuru}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveView('home')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeView === 'home'
                  ? 'bg-white text-teal-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Beranda
            </button>
            <button
              onClick={() => setActiveView('catalog')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeView === 'catalog'
                  ? 'bg-white text-teal-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              30 Modul
            </button>
          </nav>

          {/* Sync & Custom Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setMuridModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-700 transition"
              title="Upload & Kelola Daftar Murid"
            >
              <Users className="w-3.5 h-3.5 text-teal-700" />
              <span className="hidden md:inline">Murid</span>
              <span className="rounded-full bg-teal-50 text-teal-800 px-1.5 py-0.5 text-[10px] font-bold">
                {state.muridList.length}
              </span>
            </button>
            <button
              onClick={() => setSettingsModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-700 transition"
              title="Pengaturan Custom Sekolah, Guru & Kop"
            >
              <Settings className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden lg:inline">Custom Kop</span>
            </button>
            <button
              onClick={handleQuickSync}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-3.5 py-2 text-xs font-semibold transition shadow-sm"
            >
              <Cloud className="w-3.5 h-3.5" />
              Simpan ke Drive
            </button>
            <button
              onClick={() => setSyncModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-700 transition"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  state.syncConfig.connected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className="hidden sm:inline">
                {state.syncConfig.connected ? 'Drive Aktif' : `Mode ${state.syncConfig.mode.toUpperCase()}`}
              </span>
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 p-2 text-slate-500 transition"
              title="Keluar / Ganti Akun Guru"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="no-print max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        {activeView === 'home' && (
          <>
            {/* Panel Aksi Cepat Harian (Simpel & Ramah HP) */}
            <section className="rounded-2xl bg-gradient-to-br from-teal-700 via-teal-800 to-slate-900 p-5 text-white shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={state.profile.logoUrl || '/logo-smpn3-penebel.png'}
                    alt={`Logo ${state.profile.namaSekolah}`}
                    className="w-12 h-12 sm:w-14 sm:h-14 object-contain rounded-2xl bg-white p-1 shrink-0"
                  />
                  <div>
                    <p className="text-xs text-teal-200 font-medium">
                      {state.profile.namaSekolah} • Kelas {state.profile.kelasWali}
                    </p>
                    <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                      Halo, {state.profile.namaGuru}
                    </h2>
                    <p className="text-xs text-teal-100/80">
                      Pilih tugas cepat pagi ini atau buka katalog 30 modul.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleOpenModule('absensi-murid')}
                    className="inline-flex items-center gap-2 rounded-xl bg-white text-teal-900 px-4 py-2.5 text-xs sm:text-sm font-bold shadow-sm hover:bg-teal-50 transition"
                  >
                    <ClipboardCheck className="w-4 h-4 text-teal-700" />
                    Absen Pagi &amp; WA Ortu
                  </button>
                  <button
                    onClick={() => setMuridModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white transition"
                  >
                    <Users className="w-4 h-4" />
                    Daftar Murid ({state.muridList.length})
                  </button>
                  <button
                    onClick={() => setActiveView('catalog')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white transition"
                  >
                    <Grid3X3 className="w-4 h-4" />
                    30 Modul
                  </button>
                </div>
              </div>
            </section>

            <DashboardOverview
              state={state}
              onOpenModule={handleOpenModule}
              onFilterPillar={(pillarId) => {
                setSelectedPillar(pillarId as PillarId);
                setActiveView('catalog');
              }}
            />
          </>
        )}

        {activeView === 'catalog' && (
          <ModuleCatalog
            selectedPillar={selectedPillar}
            onSelectPillar={setSelectedPillar}
            moduleStatuses={state.moduleStatuses}
            onOpenModule={handleOpenModule}
          />
        )}

        {activeView === 'module' && activeModuleMeta && (
          <div className="space-y-4">
            {/* Module Header */}
            <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-3">
                <button
                  onClick={() => setActiveView('catalog')}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                  title="Kembali ke Katalog"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                      Modul #{activeModuleMeta.number} • {activeModuleMeta.pillar}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {activeModuleMeta.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    {activeModuleMeta.shortDesc}
                  </p>
                </div>
              </div>

              {/* Status Selector */}
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-slate-500">Status:</label>
                <select
                  value={state.moduleStatuses[activeModuleMeta.id] || activeModuleMeta.status}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      moduleStatuses: {
                        ...prev.moduleStatuses,
                        [activeModuleMeta.id]: e.target.value as ModuleStatus,
                      },
                    }))
                  }
                  className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50"
                >
                  <option value="siap_isi">Siap Isi</option>
                  <option value="tersinkron">Tersinkron</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            {renderModuleWorkspace()}
          </div>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="no-print sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-4 py-1.5">
        <button
          onClick={() => setActiveView('home')}
          className={`flex flex-col items-center py-1 text-[11px] font-semibold ${
            activeView === 'home' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 mb-0.5" />
          Beranda
        </button>
        <button
          onClick={() => setActiveView('catalog')}
          className={`flex flex-col items-center py-1 text-[11px] font-semibold ${
            activeView === 'catalog' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <Grid3X3 className="w-4 h-4 mb-0.5" />
          30 Modul
        </button>
        <button
          onClick={() => handleOpenModule('absensi-murid')}
          className={`flex flex-col items-center py-1 text-[11px] font-semibold ${
            activeView === 'module' && activeModuleId === 'absensi-murid'
              ? 'text-teal-700'
              : 'text-slate-500'
          }`}
        >
          <ClipboardCheck className="w-4 h-4 mb-0.5" />
          Absensi
        </button>
        <button
          onClick={() => setSyncModalOpen(true)}
          className="flex flex-col items-center py-1 text-[11px] font-semibold text-slate-500"
        >
          <Cloud className="w-4 h-4 mb-0.5" />
          Drive
        </button>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-16 sm:bottom-6 right-4 z-50 flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-3 text-xs sm:text-sm font-medium shadow-xl max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Sync Modal */}
      <SyncModal
        isOpen={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        state={state}
        onUpdateSyncConfig={(syncConfig) => setState((prev) => ({ ...prev, syncConfig }))}
        onSyncSuccess={(ts) => {
          setState((prev) => ({
            ...prev,
            syncConfig: { ...prev.syncConfig, lastSyncAt: ts },
          }));
        }}
        onResetDemo={handleResetDemo}
        onClearData={handleClearData}
      />

      {/* Murid Upload & Manager Modal */}
      <MuridManagerModal
        isOpen={muridModalOpen}
        onClose={() => setMuridModalOpen(false)}
        kelasDefault={state.profile.kelasWali}
        muridList={state.muridList}
        onUpdateMuridList={(muridList) => {
          setState((prev) => syncMuridDependents(prev, muridList));
          showToast(`Daftar murid diperbarui (${muridList.length} murid).`);
        }}
      />

      {/* Settings & Custom Kop Modal */}
      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        profile={state.profile}
        onSaveProfile={(profile) => {
          setState((prev) => ({
            ...prev,
            profile,
            selectedKelas: profile.kelasWali,
            selectedMapel: profile.mataPelajaran[0] || prev.selectedMapel,
          }));
          showToast('Pengaturan sekolah, profil guru & kop surat A4 disimpan.');
        }}
      />

      {/* A4 Print View */}
      <PrintA4View
        profile={state.profile}
        payload={printPayload}
        onClose={() => setPrintPayload(null)}
      />
    </div>
  );
}
