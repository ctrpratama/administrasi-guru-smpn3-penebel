import React, { useMemo, useState } from 'react';
import { Search, ArrowRight, CheckCircle2, Clock, FileEdit } from 'lucide-react';
import { MODULES_CATALOG, PILLARS } from '../data/catalog';
import { ModuleMeta, ModuleStatus, PillarId } from '../types/schema';

interface ModuleCatalogProps {
  selectedPillar: PillarId | 'all';
  onSelectPillar: (p: PillarId | 'all') => void;
  moduleStatuses: Record<string, ModuleStatus>;
  onOpenModule: (moduleId: string) => void;
}

const STATUS_BADGE: Record<
  ModuleStatus,
  { label: string; className: string; icon: React.ReactNode }
> = {
  tersinkron: {
    label: 'Tersinkron',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  siap_isi: {
    label: 'Siap Isi',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: <Clock className="w-3 h-3" />,
  },
  draft: {
    label: 'Draft',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
    icon: <FileEdit className="w-3 h-3" />,
  },
};

export const ModuleCatalog: React.FC<ModuleCatalogProps> = ({
  selectedPillar,
  onSelectPillar,
  moduleStatuses,
  onOpenModule,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ModuleStatus | 'all'>('all');

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MODULES_CATALOG.filter((m) => {
      const currentStatus = moduleStatuses[m.id] || m.status;
      const matchPillar = selectedPillar === 'all' || m.pillar === selectedPillar;
      const matchStatus = statusFilter === 'all' || currentStatus === statusFilter;
      const matchQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.shortDesc.toLowerCase().includes(q) ||
        String(m.number).includes(q);
      return matchPillar && matchStatus && matchQuery;
    });
  }, [query, selectedPillar, statusFilter, moduleStatuses]);

  const getPillarBadge = (pillarId: PillarId) => {
    return PILLARS.find((p) => p.id === pillarId);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Katalog 30 Modul Administrasi
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Filter berdasarkan pilar atau cari nama modul untuk langsung mengisi dan mencetak laporan.
          </p>
        </div>

        {/* Search & Status Filter */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari modul (mis. Absensi, Prota, Kas)..."
              className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ModuleStatus | 'all')}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="all">Semua Status</option>
            <option value="tersinkron">Tersinkron</option>
            <option value="siap_isi">Siap Isi</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Pillar Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onSelectPillar('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
            selectedPillar === 'all'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Semua Pilar (30)
        </button>
        {PILLARS.map((p) => (
          <button
            key={p.id}
            onClick={() => onSelectPillar(p.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
              selectedPillar === p.id
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {p.label} ({p.count})
          </button>
        ))}
      </div>

      {/* Grid of Modules */}
      {filteredModules.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
          <p className="text-sm font-semibold text-slate-700">Tidak ada modul yang cocok dengan pencarian.</p>
          <button
            onClick={() => {
              setQuery('');
              onSelectPillar('all');
              setStatusFilter('all');
            }}
            className="mt-2 text-xs font-semibold text-teal-700 hover:underline"
          >
            Reset filter katalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredModules.map((mod: ModuleMeta) => {
            const pillar = getPillarBadge(mod.pillar);
            const currentStatus = moduleStatuses[mod.id] || mod.status;
            const st = STATUS_BADGE[currentStatus];

            return (
              <div
                key={mod.id}
                onClick={() => onOpenModule(mod.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onOpenModule(mod.id);
                }}
                className="group cursor-pointer rounded-2xl bg-white border border-slate-200 p-4 shadow-sm hover:border-teal-400 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${pillar?.badgeClass}`}
                    >
                      {mod.number}. {pillar?.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${st.className}`}
                    >
                      {st.icon}
                      {st.label}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-teal-700 transition">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {mod.shortDesc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Update: {mod.lastUpdated}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 group-hover:translate-x-0.5 transition">
                    Buka Modul
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
