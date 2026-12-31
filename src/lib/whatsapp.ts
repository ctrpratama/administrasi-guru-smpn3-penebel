import { AttendanceStatus, Murid, SchoolProfile } from '../types/schema';

/**
 * Mengubah nomor HP Indonesia (08..., +62..., 62...) menjadi format internasional 62... untuk wa.me.
 */
export function normalizeWhatsappNumber(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

/**
 * Membuat pesan WhatsApp sopan untuk orang tua saat absensi pagi (Sakit / Izin / Alpha).
 */
export function buildAttendanceWhatsappMessage(
  murid: Murid,
  status: AttendanceStatus,
  tanggal: string,
  profile: SchoolProfile
): string {
  const sapaan = murid.namaOrtu
    ? `Bapak/Ibu ${murid.namaOrtu}`
    : `Bapak/Ibu Orang Tua/Wali dari ${murid.nama}`;

  const tglLabel = tanggal
    ? new Date(`${tanggal}T00:00:00`).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : tanggal;

  if (status === 'A') {
    return `Om Swastyastu / Selamat pagi ${sapaan}. Kami dari ${profile.namaSekolah} (Wali Kelas ${murid.kelas || profile.kelasWali}) menginformasikan bahwa ananda *${murid.nama}* tercatat *BELUM HADIR (Tanpa Keterangan)* pada absensi pagi ${tglLabel}. Mohon konfirmasi keberadaan/kabar ananda. Terima kasih. — ${profile.namaGuru}`;
  }
  if (status === 'S') {
    return `Om Swastyastu / Selamat pagi ${sapaan}. Kami dari ${profile.namaSekolah} menginformasikan bahwa ananda *${murid.nama}* (Kelas ${murid.kelas || profile.kelasWali}) tercatat *SAKIT* pada absensi pagi ${tglLabel}. Semoga ananda lekas sembuh dan dapat beraktivitas kembali. Terima kasih. — ${profile.namaGuru}`;
  }
  if (status === 'I') {
    return `Om Swastyastu / Selamat pagi ${sapaan}. Kami dari ${profile.namaSekolah} mengonfirmasi bahwa ananda *${murid.nama}* (Kelas ${murid.kelas || profile.kelasWali}) tercatat *IZIN* pada absensi pagi ${tglLabel}. Terima kasih atas pemberitahuannya. — ${profile.namaGuru}`;
  }
  return `Om Swastyastu / Selamat pagi ${sapaan}. Kami dari ${profile.namaSekolah} (Wali Kelas ${murid.kelas || profile.kelasWali}) menginformasikan bahwa ananda *${murid.nama}* tercatat *HADIR* di sekolah pada pagi ${tglLabel}. Terima kasih. — ${profile.namaGuru}`;
}

/**
 * Menghasilkan URL https://wa.me/... lengkap dengan teks pesan otomatis.
 */
export function buildAttendanceWhatsappUrl(
  murid: Murid,
  status: AttendanceStatus,
  tanggal: string,
  profile: SchoolProfile
): string | null {
  const normalized = normalizeWhatsappNumber(murid.noHpOrtu);
  if (!normalized) return null;
  const text = encodeURIComponent(
    buildAttendanceWhatsappMessage(murid, status, tanggal, profile)
  );
  return `https://wa.me/${normalized}?text=${text}`;
}
