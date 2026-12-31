import React, { useRef, useState } from 'react';
import { Plus, Trash2, Printer, Download, Upload, FileSpreadsheet } from 'lucide-react';
import { ModuleMeta, StructuredModuleData } from '../../types/schema';
import { exportToCSV, exportToXLSX, parseSpreadsheetFile } from '../../lib/storage';
import { PrintPayload } from '../PrintA4View';

interface StructuredModuleWorkspaceProps {
  moduleMeta: ModuleMeta;
  data: StructuredModuleData;
  onUpdateData: (next: StructuredModuleData) => void;
  onPrint: (payload: PrintPayload) => void;
}

export const StructuredModuleWorkspace: React.FC<StructuredModuleWorkspaceProps> = ({
  moduleMeta,
  data,
  onUpdateData,
  onPrint,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [draftRow, setDraftRow] = useState<Record<string, string | number>>(() => {
    const init: Record<string, string | number> = {};
    data.columns.forEach((col) => {
      init[col.key] = col.type === 'number' ? 0 : col.options?.[0] || '';
    });
    return init;
  });

  const handleAddRow = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateData({
      ...data,
      rows: [...data.rows, { ...draftRow }],
    });
    const reset: Record<string, string | number> = {};
    data.columns.forEach((col) => {
      reset[col.key] = col.type === 'number' ? 0 : col.options?.[0] || '';
    });
    setDraftRow(reset);
  };

  const handleDeleteRow = (index: number) => {
    onUpdateData({
      ...data,
      rows: data.rows.filter((_, idx) => idx !== index),
    });
  };

  const handleExport = (type: 'csv' | 'xlsx') => {
    const headers = data.columns.map((c) => c.label);
    const rows = data.rows.map((r) => data.columns.map((c) => r[c.key] ?? ''));
    if (type === 'csv') exportToCSV(moduleMeta.id, headers, rows);
    else exportToXLSX(moduleMeta.id, moduleMeta.title, headers, rows);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const parsed = await parseSpreadsheetFile(file);
    if (parsed.rows.length > 0) {
      const mapped = parsed.rows.map((raw) => {
        const obj: Record<string, string | number> = {};
        data.columns.forEach((col) => {
          obj[col.key] = raw[col.label] ?? raw[col.key] ?? '';
        });
        return obj;
      });
      onUpdateData({ ...data, rows: [...data.rows, ...mapped] });
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-sm text-slate-600">
          Total {data.rows.length} entri tercatat pada modul ini.
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleImport}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="w-3.5 h-3.5" /> Impor CSV/XLSX
          </button>
          <button
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
          </button>
          <button
            onClick={() =>
              onPrint({
                title: moduleMeta.title.toUpperCase(),
                headers: ['No', ...data.columns.map((c) => c.label)],
                rows: data.rows.map((r, i) => [i + 1, ...data.columns.map((c) => r[c.key] ?? '-')]),
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak A4
          </button>
        </div>
      </div>

      {/* Add Form */}
      <form
        onSubmit={handleAddRow}
        className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {data.columns.map((col) => (
          <div key={col.key}>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {col.label}
            </label>
            {col.type === 'select' && col.options ? (
              <select
                value={String(draftRow[col.key] ?? col.options[0])}
                onChange={(e) => setDraftRow((prev) => ({ ...prev, [col.key]: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              >
                {col.options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : (
              <input
                type={col.type === 'number' ? 'number' : col.type === 'date' ? 'date' : 'text'}
                value={draftRow[col.key] ?? ''}
                onChange={(e) =>
                  setDraftRow((prev) => ({
                    ...prev,
                    [col.key]: col.type === 'number' ? Number(e.target.value) : e.target.value,
                  }))
                }
                placeholder={`Isi ${col.label.toLowerCase()}...`}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            )}
          </div>
        ))}
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-semibold transition"
          >
            <Plus className="w-4 h-4" /> Tambah Baris
          </button>
        </div>
      </form>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
            <tr>
              <th className="px-4 py-3">No</th>
              {data.columns.map((c) => (
                <th key={c.key} className="px-4 py-3">{c.label}</th>
              ))}
              <th className="px-3 py-3 text-right">Hapus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70">
                <td className="px-4 py-2.5 text-xs text-slate-400">{idx + 1}</td>
                {data.columns.map((c) => (
                  <td key={c.key} className="px-4 py-2.5 text-xs sm:text-sm text-slate-800">
                    {row[c.key] ?? '-'}
                  </td>
                ))}
                <td className="px-3 py-2.5 text-right">
                  <button
                    onClick={() => handleDeleteRow(idx)}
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
};
