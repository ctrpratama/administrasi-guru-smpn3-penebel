import React, { useRef, useState } from 'react';
import { X, Settings, Upload, RotateCcw, Save } from 'lucide-react';
import { SchoolProfile } from '../types/schema';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: SchoolProfile;
  onSaveProfile: (next: SchoolProfile) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
}) => {
  const [tab, setTab] = useState<'kop' | 'guru'>('kop');
  const [draft, setDraft] = useState<SchoolProfile>(profile);
  const [mapelText, setMapelText] = useState(profile.mataPelajaran.join(', '));
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const logoKananInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleLogoUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'logoKananUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, [field]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const mapels = mapelText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSaveProfile({
      ...draft,
      mataPelajaran: mapels.length > 0 ? mapels : ['IPS'],
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Pengaturan Custom Sekolah, Guru &amp; Kop Surat A4
              </h3>
              <p className="text-xs text-slate-500">
                Sesuaikan identitas sekolah, logo, kop cetak A4, dan profil guru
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

        <form onSubmit={handleSave} className="p-5 space-y-5">
          {/* Tab Switcher */}
          <div className="flex gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => setTab('kop')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                tab === 'kop' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Custom Kop &amp; Sekolah
            </button>
            <button
              type="button"
              onClick={() => setTab('guru')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                tab === 'guru' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Profil Guru, Kepala Sekolah &amp; PIN
            </button>
          </div>

          {tab === 'kop' ? (
            <div className="space-y-4">
              {/* Pratinjau Mini Kop Surat */}
              <div className="rounded-xl border border-slate-300 bg-slate-50 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Pratinjau Kop Surat A4
                </p>
                <div className="bg-white border border-slate-200 rounded-lg p-4 border-b-4 border-b-slate-900 flex items-center gap-3">
                  {draft.tampilkanLogoKop !== false && (
                    <img
                      src={draft.logoUrl || '/logo-smpn3-penebel.png'}
                      alt="Logo"
                      className="w-12 h-12 object-contain shrink-0"
                    />
                  )}
                  <div className="flex-1 text-center leading-snug">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-800">
                      {draft.kopBarisAtas || `Pemerintah Kabupaten ${draft.kabupaten}`}
                    </p>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-900">
                      {draft.kopBarisKedua || `Dinas Pendidikan Kabupaten ${draft.kabupaten}`}
                    </p>
                    <p className="text-sm font-extrabold uppercase">{draft.namaSekolah}</p>
                    <p className="text-[10px] text-slate-600">
                      {draft.alamat}, Kab. {draft.kabupaten}, {draft.provinsi} {draft.kodePos}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      NPSN: {draft.npsn} • Akreditasi: {draft.akreditasi} • Email: {draft.emailSekolah}
                    </p>
                  </div>
                  {draft.tampilkanLogoKop !== false && (
                    <img
                      src={draft.logoKananUrl || '/logo-kab-tabanan.png'}
                      alt="Logo Kabupaten"
                      className="w-12 h-12 object-contain shrink-0"
                    />
                  )}
                </div>
              </div>

              {/* Upload Logo Kiri & Kanan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-3 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={draft.logoUrl || '/logo-smpn3-penebel.png'}
                      alt="Logo Sekolah"
                      className="w-11 h-11 object-contain rounded-lg border border-slate-200 p-1"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900">Logo Kiri (Sekolah)</p>
                      <p className="text-[11px] text-slate-500">SMP Negeri 3 Penebel</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLogoUpload(e, 'logoUrl')}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      <Upload className="w-3 h-3" /> Ganti
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, logoUrl: '/logo-smpn3-penebel.png' }))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <RotateCcw className="w-3 h-3" /> Default
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={draft.logoKananUrl || '/logo-kab-tabanan.png'}
                      alt="Logo Kabupaten Tabanan"
                      className="w-11 h-11 object-contain rounded-lg border border-slate-200 p-1"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900">Logo Kanan (Kabupaten)</p>
                      <p className="text-[11px] text-slate-500">Kabupaten Tabanan</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      ref={logoKananInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLogoUpload(e, 'logoKananUrl')}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => logoKananInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      <Upload className="w-3 h-3" /> Ganti
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, logoKananUrl: '/logo-kab-tabanan.png' }))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <RotateCcw className="w-3 h-3" /> Default
                    </button>
                  </div>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.tampilkanLogoKop !== false}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, tampilkanLogoKop: e.target.checked }))
                  }
                />
                Tampilkan kedua logo (kiri &amp; kanan) pada kop cetak A4
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Baris 1 Kop (Pemerintah Daerah)
                  </label>
                  <input
                    type="text"
                    value={draft.kopBarisAtas || ''}
                    onChange={(e) => setDraft({ ...draft, kopBarisAtas: e.target.value })}
                    placeholder="Pemerintah Kabupaten Tabanan"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Baris 2 Kop (Dinas Pendidikan)
                  </label>
                  <input
                    type="text"
                    value={draft.kopBarisKedua || ''}
                    onChange={(e) => setDraft({ ...draft, kopBarisKedua: e.target.value })}
                    placeholder="Dinas Pendidikan Kabupaten Tabanan"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Sekolah</label>
                  <input
                    type="text"
                    value={draft.namaSekolah}
                    onChange={(e) => setDraft({ ...draft, namaSekolah: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">NPSN</label>
                    <input
                      type="text"
                      value={draft.npsn}
                      onChange={(e) => setDraft({ ...draft, npsn: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Akreditasi</label>
                    <input
                      type="text"
                      value={draft.akreditasi}
                      onChange={(e) => setDraft({ ...draft, akreditasi: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Alamat Lengkap</label>
                  <input
                    type="text"
                    value={draft.alamat}
                    onChange={(e) => setDraft({ ...draft, alamat: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kabupaten &amp; Kode Pos</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={draft.kabupaten}
                      onChange={(e) => setDraft({ ...draft, kabupaten: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      value={draft.kodePos}
                      onChange={(e) => setDraft({ ...draft, kodePos: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email Sekolah</label>
                  <input
                    type="email"
                    value={draft.emailSekolah}
                    onChange={(e) => setDraft({ ...draft, emailSekolah: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Guru / Wali Kelas</label>
                <input
                  type="text"
                  value={draft.namaGuru}
                  onChange={(e) => setDraft({ ...draft, namaGuru: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">NIP Guru</label>
                <input
                  type="text"
                  value={draft.nipGuru}
                  onChange={(e) => setDraft({ ...draft, nipGuru: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Kelas Wali</label>
                <input
                  type="text"
                  value={draft.kelasWali}
                  onChange={(e) => setDraft({ ...draft, kelasWali: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Mata Pelajaran (pisahkan koma)
                </label>
                <input
                  type="text"
                  value={mapelText}
                  onChange={(e) => setMapelText(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tahun Ajaran</label>
                <input
                  type="text"
                  value={draft.tahunAjaran}
                  onChange={(e) => setDraft({ ...draft, tahunAjaran: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Semester</label>
                <select
                  value={draft.semester}
                  onChange={(e) =>
                    setDraft({ ...draft, semester: e.target.value as 'Ganjil' | 'Genap' })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Kepala Sekolah</label>
                <input
                  type="text"
                  value={draft.kepalaSekolah}
                  onChange={(e) => setDraft({ ...draft, kepalaSekolah: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">NIP Kepala Sekolah</label>
                <input
                  type="text"
                  value={draft.nipKepalaSekolah}
                  onChange={(e) => setDraft({ ...draft, nipKepalaSekolah: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  PIN Login Guru (6 digit)
                </label>
                <input
                  type="text"
                  value={draft.teacherPin || '123456'}
                  onChange={(e) => setDraft({ ...draft, teacherPin: e.target.value })}
                  className="w-full sm:w-56 px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-2 text-sm font-semibold"
            >
              <Save className="w-4 h-4" />
              Simpan Pengaturan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
