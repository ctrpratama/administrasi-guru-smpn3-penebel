import React, { useState } from 'react';
import { Lock, LogIn, UserPlus, Sparkles } from 'lucide-react';
import { SchoolProfile } from '../types/schema';

interface LoginScreenProps {
  profile: SchoolProfile;
  onLoginSuccess: (updatedProfile?: Partial<SchoolProfile>) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  profile,
  onLoginSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [nip, setNip] = useState(profile.nipGuru || '199102222025211047');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  // Custom / new teacher registration fields
  const [newNama, setNewNama] = useState('');
  const [newNip, setNewNip] = useState('');
  const [newKelas, setNewKelas] = useState('7B');
  const [newMapel, setNewMapel] = useState('IPS, Bahasa Indonesia');
  const [newPin, setNewPin] = useState('123456');

  const expectedPin = profile.teacherPin || '123456';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanNip = nip.replace(/\s+/g, '');
    const expectedNip = (profile.nipGuru || '').replace(/\s+/g, '');

    if (expectedNip && cleanNip !== expectedNip) {
      setError('NIP tidak cocok dengan profil guru aktif. Gunakan tab "Profil Guru Baru" jika ingin mengganti guru.');
      return;
    }
    if (pin !== expectedPin) {
      setError('PIN salah. PIN default awal adalah 123456 (dapat diubah di Pengaturan).');
      return;
    }
    onLoginSuccess();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNama.trim()) {
      setError('Nama lengkap guru wajib diisi.');
      return;
    }
    const mapelList = newMapel
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onLoginSuccess({
      namaGuru: newNama.trim(),
      nipGuru: newNip.trim() || '-',
      kelasWali: newKelas.trim() || '7B',
      mataPelajaran: mapelList.length > 0 ? mapelList : ['IPS'],
      teacherPin: newPin.trim() || '123456',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-800 via-teal-900 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header Sekolah */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-5 text-center">
          <img
            src={profile.logoUrl || '/logo-smpn3-penebel.png'}
            alt={`Logo ${profile.namaSekolah}`}
            className="w-16 h-16 object-contain mx-auto rounded-2xl bg-white p-1.5 border border-slate-200 shadow-sm"
          />
          <h1 className="mt-3 text-lg font-extrabold text-slate-900">
            Administrasi Guru & Wali Kelas
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            {profile.namaSekolah} • NPSN {profile.npsn}
          </p>
        </div>

        <div className="p-6 space-y-5">
          {/* Switcher */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                mode === 'login' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              Masuk Guru
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                mode === 'register' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              Profil Guru Baru
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-3 text-xs text-teal-900">
                <p className="font-bold">{profile.namaGuru}</p>
                <p className="text-teal-700 mt-0.5">
                  NIP: {profile.nipGuru} • Wali Kelas {profile.kelasWali}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NIP Guru
                </label>
                <input
                  type="text"
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  placeholder="199102222025211047"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  PIN Akses (Default: 123456)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    inputMode="numeric"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Masukkan 6 digit PIN"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white py-2.5 text-sm font-semibold transition shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                Masuk ke Dashboard
              </button>

              <button
                type="button"
                onClick={() => onLoginSuccess()}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 text-xs font-semibold transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                Masuk Cepat ({profile.namaGuru})
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap &amp; Gelar
                </label>
                <input
                  type="text"
                  required
                  value={newNama}
                  onChange={(e) => setNewNama(e.target.value)}
                  placeholder="Contoh: I Wayan Citra Pratama, S.Pd."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NIP</label>
                  <input
                    type="text"
                    value={newNip}
                    onChange={(e) => setNewNip(e.target.value)}
                    placeholder="NIP Guru"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas Wali</label>
                  <input
                    type="text"
                    value={newKelas}
                    onChange={(e) => setNewKelas(e.target.value)}
                    placeholder="7B"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mata Pelajaran (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={newMapel}
                  onChange={(e) => setNewMapel(e.target.value)}
                  placeholder="IPS, Bahasa Indonesia"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Buat PIN Baru</label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white py-2.5 text-sm font-semibold transition"
              >
                <UserPlus className="w-4 h-4" />
                Simpan Profil &amp; Masuk
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
