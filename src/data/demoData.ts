import { AppState, ModuleStatus } from '../types/schema';
import { MODULES_CATALOG } from './catalog';

const defaultStatuses: Record<string, ModuleStatus> = {};
MODULES_CATALOG.forEach((m) => {
  defaultStatuses[m.id] = m.status;
});

export function createDemoState(): AppState {
  return {
    profile: {
      kopBarisAtas: 'Pemerintah Kabupaten Tabanan',
      kopBarisKedua: 'Dinas Pendidikan Kabupaten Tabanan',
      tampilkanLogoKop: true,
      namaSekolah: 'SMP Negeri 3 Penebel',
      npsn: '50101138',
      akreditasi: 'A',
      alamat: 'Jl. Raya Keridan, Desa Senganan, Kec. Penebel',
      kodePos: '82152',
      kabupaten: 'Tabanan',
      provinsi: 'Bali',
      emailSekolah: 'smptigapenebel@gmail.com',
      logoUrl: '/logo-smpn3-penebel.png',
      logoKananUrl: '/logo-kab-tabanan.png',
      kepalaSekolah: 'Kepala SMP Negeri 3 Penebel',
      nipKepalaSekolah: '.................................',
      namaGuru: 'I Wayan Citra Pratama, S.Pd.',
      nipGuru: '199102222025211047',
      teacherPin: '123456',
      mataPelajaran: ['IPS', 'Bahasa Indonesia'],
      kelasWali: '7B',
      tahunAjaran: '2026/2027',
      semester: 'Ganjil',
    },
    selectedMapel: 'IPS',
    selectedKelas: '7B',
    syncConfig: {
      mode: 'demo',
      appsScriptUrl: '',
      spreadsheetId: '',
      googleEmail: 'smptigapenebel@gmail.com',
      connected: false,
      lastSyncAt: '2026-12-28T07:30:00.000Z',
    },
    moduleStatuses: { ...defaultStatuses },
    muridList: [
      { id: 'm01', nis: '2601', nisn: '0134500101', nama: 'I Putu Aditya Pratama', jenisKelamin: 'L', kelas: '7B', namaOrtu: 'I Wayan Sudiarta', noHpOrtu: '081239001101', statusAktif: true },
      { id: 'm02', nis: '2602', nisn: '0134500102', nama: 'Ni Luh Putu Ayu Lestari', jenisKelamin: 'P', kelas: '7B', namaOrtu: 'I Made Suardana', noHpOrtu: '081239001102', statusAktif: true },
      { id: 'm03', nis: '2603', nisn: '0134500103', nama: 'I Made Bagus Mahendra', jenisKelamin: 'L', kelas: '7B', namaOrtu: 'I Nyoman Kartika', noHpOrtu: '081239001103', statusAktif: true },
      { id: 'm04', nis: '2604', nisn: '0134500104', nama: 'Ni Komang Dewi Sartika', jenisKelamin: 'P', kelas: '7B', namaOrtu: 'I Ketut Wijaya', noHpOrtu: '081239001104', statusAktif: true },
      { id: 'm05', nis: '2605', nisn: '0134500105', nama: 'I Nyoman Arya Kusuma', jenisKelamin: 'L', kelas: '7B', namaOrtu: 'I Wayan Putra', noHpOrtu: '081239001105', statusAktif: true },
      { id: 'm06', nis: '2606', nisn: '0134500106', nama: 'Ni Ketut Sri Wahyuni', jenisKelamin: 'P', kelas: '7B', namaOrtu: 'I Made Arsana', noHpOrtu: '081239001106', statusAktif: true },
      { id: 'm07', nis: '2607', nisn: '0134500107', nama: 'I Kadek Surya Darmawan', jenisKelamin: 'L', kelas: '7B', namaOrtu: 'I Nyoman Dana', noHpOrtu: '081239001107', statusAktif: true },
      { id: 'm08', nis: '2608', nisn: '0134500108', nama: 'Ni Putu Cinta Maharani', jenisKelamin: 'P', kelas: '7B', namaOrtu: 'I Putu Budi', noHpOrtu: '081239001108', statusAktif: true },
      { id: 'm09', nis: '2609', nisn: '0134500109', nama: 'I Wayan Gede Saputra', jenisKelamin: 'L', kelas: '7B', namaOrtu: 'I Ketut Raka', noHpOrtu: '081239001109', statusAktif: true },
      { id: 'm10', nis: '2610', nisn: '0134500110', nama: 'Ni Made Ratna Pratiwi', jenisKelamin: 'P', kelas: '7B', namaOrtu: 'I Wayan Gelgel', noHpOrtu: '081239001110', statusAktif: true },
      { id: 'm11', nis: '2611', nisn: '0134500111', nama: 'I Komang Yoga Pratama', jenisKelamin: 'L', kelas: '7B', namaOrtu: 'I Made Sutama', noHpOrtu: '081239001111', statusAktif: true },
      { id: 'm12', nis: '2612', nisn: '0134500112', nama: 'Ni Wayan Melati Putri', jenisKelamin: 'P', kelas: '7B', namaOrtu: 'I Nyoman Darma', noHpOrtu: '081239001112', statusAktif: true },
    ],
    attendance: [
      {
        id: 'att-1',
        tanggal: '2026-12-02',
        kelas: '7B',
        mapel: 'IPS',
        catatan: 'Pertemuan kondusif, diskusi peta wilayah Tabanan.',
        records: {
          m01: 'H', m02: 'H', m03: 'H', m04: 'H', m05: 'A', m06: 'H',
          m07: 'H', m08: 'H', m09: 'S', m10: 'H', m11: 'H', m12: 'H',
        },
      },
      {
        id: 'att-2',
        tanggal: '2026-12-09',
        kelas: '7B',
        mapel: 'IPS',
        catatan: 'Presentasi kelompok keragaman budaya Bali.',
        records: {
          m01: 'H', m02: 'H', m03: 'I', m04: 'H', m05: 'A', m06: 'H',
          m07: 'H', m08: 'H', m09: 'H', m10: 'H', m11: 'S', m12: 'H',
        },
      },
      {
        id: 'att-3',
        tanggal: '2026-12-16',
        kelas: '7B',
        mapel: 'Bahasa Indonesia',
        catatan: 'Menulis teks deskripsi potensi wisata Penebel.',
        records: {
          m01: 'H', m02: 'H', m03: 'H', m04: 'H', m05: 'S', m06: 'H',
          m07: 'H', m08: 'H', m09: 'A', m10: 'H', m11: 'H', m12: 'H',
        },
      },
      {
        id: 'att-4',
        tanggal: '2026-12-23',
        kelas: '7B',
        mapel: 'IPS',
        catatan: 'Review materi interaksi sosial dan kegiatan ekonomi.',
        records: {
          m01: 'H', m02: 'H', m03: 'H', m04: 'H', m05: 'I', m06: 'H',
          m07: 'H', m08: 'H', m09: 'A', m10: 'H', m11: 'H', m12: 'H',
        },
      },
    ],
    journals: [
      {
        id: 'j1',
        tanggal: '2026-12-02',
        kelas: '7B',
        mapel: 'IPS',
        jamKe: '1-2',
        jp: 2,
        materi: 'Kondisi Geografis & Pelestarian Alam Tabanan',
        tujuanPembelajaran: 'Murid mampu menjelaskan pengaruh letak geografis terhadap aktivitas ekonomi masyarakat.',
        metode: 'Diskusi kelompok & peta tematik',
        refleksi: 'Murid antusias mengaitkan materi dengan pertanian subak di Penebel.',
        status: 'Terlaksana',
      },
      {
        id: 'j2',
        tanggal: '2026-12-09',
        kelas: '7B',
        mapel: 'IPS',
        jamKe: '1-2',
        jp: 2,
        materi: 'Interaksi Sosial & Lembaga Sosial Masyarakat',
        tujuanPembelajaran: 'Murid mengidentifikasi peran lembaga adat dan desa dalam menjaga harmoni.',
        metode: 'Studi kasus & presentasi',
        refleksi: 'Perlu pendampingan tambahan bagi 2 murid saat menyimpulkan hasil diskusi.',
        status: 'Terlaksana',
      },
      {
        id: 'j3',
        tanggal: '2026-12-16',
        kelas: '7B',
        mapel: 'Bahasa Indonesia',
        jamKe: '3-4',
        jp: 2,
        materi: 'Teks Deskripsi: Pesona Alam Jatiluwih & Penebel',
        tujuanPembelajaran: 'Murid mampu menyusun teks deskripsi dengan diksi pancaindra yang tepat.',
        metode: 'Menulis terbimbing & peer review',
        refleksi: 'Sebagian besar murid sudah menggunakan kalimat perincian dengan baik.',
        status: 'Terlaksana',
      },
      {
        id: 'j4',
        tanggal: '2026-12-23',
        kelas: '7B',
        mapel: 'IPS',
        jamKe: '1-2',
        jp: 2,
        materi: 'Kegiatan Ekonomi: Produksi, Distribusi, Konsumsi',
        tujuanPembelajaran: 'Murid menganalisis rantai ekonomi hasil pertanian lokal.',
        metode: 'Roleplay pasar desa',
        refleksi: 'Keterlibatan aktif mencapai 92% murid.',
        status: 'Terlaksana',
      },
    ],
    schedule: [
      { id: 's1', hari: 'Senin', jamKe: '1-2', waktu: '07.30 - 08.50', kelas: '7B', mapel: 'IPS', ruang: 'R. 7B' },
      { id: 's2', hari: 'Senin', jamKe: '3-4', waktu: '08.50 - 10.10', kelas: '7A', mapel: 'IPS', ruang: 'R. 7A' },
      { id: 's3', hari: 'Selasa', jamKe: '1-2', waktu: '07.30 - 08.50', kelas: '7B', mapel: 'Bahasa Indonesia', ruang: 'R. 7B' },
      { id: 's4', hari: 'Rabu', jamKe: '3-4', waktu: '09.10 - 10.30', kelas: '7B', mapel: 'IPS', ruang: 'R. 7B' },
      { id: 's5', hari: 'Kamis', jamKe: '1-2', waktu: '07.30 - 08.50', kelas: '7B', mapel: 'Bahasa Indonesia', ruang: 'R. 7B' },
      { id: 's6', hari: 'Jumat', jamKe: '5-6', waktu: '10.30 - 11.50', kelas: '7B', mapel: 'Pembinaan Wali Kelas', ruang: 'R. 7B' },
    ],
    kaldik: {
      tanggalMulai: '2026-07-13',
      tanggalSelesai: '2026-12-19',
      hariSekolahPerMinggu: 6,
      jpPerMinggu: 4,
      libur: [
        { id: 'l1', tanggal: '2026-08-17', keterangan: 'Hari Kemerdekaan RI', jenis: 'Libur Nasional' },
        { id: 'l2', tanggal: '2026-09-14', keterangan: 'Penilaian Tengah Semester (STS)', jenis: 'Asesmen' },
        { id: 'l3', tanggal: '2026-11-18', keterangan: 'Hari Raya Galungan', jenis: 'Libur Nasional' },
        { id: 'l4', tanggal: '2026-11-28', keterangan: 'Hari Raya Kuningan', jenis: 'Libur Nasional' },
        { id: 'l5', tanggal: '2026-12-07', keterangan: 'Sumatif Akhir Semester (SAS)', jenis: 'Asesmen' },
      ],
    },
    prota: [
      { id: 'pr1', semester: 'Ganjil', mapel: 'IPS', elemen: 'Pemahaman Konsep', tujuanPembelajaran: '7.1 Memahami kondisi geografis & pelestarian alam', jpAlokasi: 16, keterangan: 'Terintegrasi proyek lokal' },
      { id: 'pr2', semester: 'Ganjil', mapel: 'IPS', elemen: 'Pemahaman Konsep', tujuanPembelajaran: '7.2 Menganalisis interaksi sosial & lembaga sosial', jpAlokasi: 16, keterangan: 'Studi kasus desa adat' },
      { id: 'pr3', semester: 'Ganjil', mapel: 'IPS', elemen: 'Keterampilan Proses', tujuanPembelajaran: '7.3 Menjelaskan kegiatan ekonomi masyarakat', jpAlokasi: 18, keterangan: 'Simulasi ekonomi' },
      { id: 'pr4', semester: 'Genap', mapel: 'IPS', elemen: 'Pemahaman Konsep', tujuanPembelajaran: '7.4 Pemberdayaan masyarakat & literasi finansial', jpAlokasi: 22, keterangan: 'Praktik tabungan' },
      { id: 'pr5', semester: 'Genap', mapel: 'Bahasa Indonesia', elemen: 'Menulis', tujuanPembelajaran: '7.1 Menyusun teks deskripsi & teks prosedur', jpAlokasi: 24, keterangan: 'Tema kearifan lokal' },
    ],
    promes: [
      {
        id: 'pm1',
        semester: 'Ganjil',
        mapel: 'IPS',
        kodeTp: 'TP 7.1',
        tujuanPembelajaran: 'Kondisi geografis & pelestarian alam',
        jpTarget: 16,
        mingguDistribusi: { M1: 4, M2: 4, M3: 4, M4: 4, M5: 0, M6: 0 },
      },
      {
        id: 'pm2',
        semester: 'Ganjil',
        mapel: 'IPS',
        kodeTp: 'TP 7.2',
        tujuanPembelajaran: 'Interaksi sosial & lembaga sosial',
        jpTarget: 16,
        mingguDistribusi: { M1: 0, M2: 0, M3: 0, M4: 0, M5: 4, M6: 4, M7: 4, M8: 4 },
      },
      {
        id: 'pm3',
        semester: 'Ganjil',
        mapel: 'IPS',
        kodeTp: 'TP 7.3',
        tujuanPembelajaran: 'Kegiatan ekonomi masyarakat',
        jpTarget: 18,
        mingguDistribusi: { M9: 4, M10: 4, M11: 4, M12: 4, M13: 2 },
      },
    ],
    tpTracker: [
      { id: 'tp1', kodeTp: 'IPS-7.1', mapel: 'IPS', kelas: '7B', deskripsi: 'Kondisi geografis & pelestarian alam', targetPertemuan: 4, terlaksana: 4, muridTuntas: 11, totalMurid: 12, catatan: 'Tuntas sangat baik' },
      { id: 'tp2', kodeTp: 'IPS-7.2', mapel: 'IPS', kelas: '7B', deskripsi: 'Interaksi sosial & lembaga sosial', targetPertemuan: 4, terlaksana: 4, muridTuntas: 10, totalMurid: 12, catatan: '2 murid remedial ringan' },
      { id: 'tp3', kodeTp: 'BIN-7.1', mapel: 'Bahasa Indonesia', kelas: '7B', deskripsi: 'Menyusun teks deskripsi', targetPertemuan: 4, terlaksana: 3, muridTuntas: 10, totalMurid: 12, catatan: '1 pertemuan tersisa untuk sunting teks' },
    ],
    gradeConfig: {
      bobotFormatif: 30,
      bobotSumatifLingkup: 30,
      bobotSTS: 20,
      bobotSAS: 20,
      kktp: 75,
    },
    grades: [
      { muridId: 'm01', mapel: 'IPS', formatif: 86, sumatifLingkup: 84, sts: 82, sas: 85, catatan: 'Aktif berdiskusi' },
      { muridId: 'm02', mapel: 'IPS', formatif: 94, sumatifLingkup: 92, sts: 90, sas: 95, catatan: 'Sangat baik dalam analisis' },
      { muridId: 'm03', mapel: 'IPS', formatif: 78, sumatifLingkup: 76, sts: 74, sas: 76, catatan: 'Stabil di atas KKTP' },
      { muridId: 'm04', mapel: 'IPS', formatif: 90, sumatifLingkup: 88, sts: 87, sas: 89, catatan: 'Rapi dan teliti' },
      { muridId: 'm05', mapel: 'IPS', formatif: 68, sumatifLingkup: 65, sts: 62, sas: 70, catatan: 'Perlu pendampingan & remedial' },
      { muridId: 'm06', mapel: 'IPS', formatif: 84, sumatifLingkup: 82, sts: 80, sas: 83, catatan: 'Baik' },
      { muridId: 'm07', mapel: 'IPS', formatif: 80, sumatifLingkup: 78, sts: 79, sas: 81, catatan: 'Baik' },
      { muridId: 'm08', mapel: 'IPS', formatif: 91, sumatifLingkup: 90, sts: 88, sas: 92, catatan: 'Sangat baik' },
      { muridId: 'm09', mapel: 'IPS', formatif: 70, sumatifLingkup: 72, sts: 68, sas: 71, catatan: 'Perlu penguatan tugas' },
      { muridId: 'm10', mapel: 'IPS', formatif: 87, sumatifLingkup: 85, sts: 84, sas: 86, catatan: 'Konsisten' },
      { muridId: 'm11', mapel: 'IPS', formatif: 76, sumatifLingkup: 75, sts: 74, sas: 78, catatan: 'Cukup baik' },
      { muridId: 'm12', mapel: 'IPS', formatif: 89, sumatifLingkup: 88, sts: 86, sas: 90, catatan: 'Aktif presentasi' },
    ],
    assessments: [
      {
        id: 'as1',
        kodeTp: 'IPS-7.2',
        namaAsesmen: 'Sumatif Lingkup 2: Interaksi & Lembaga Sosial',
        kelas: '7B',
        mapel: 'IPS',
        tanggal: '2026-12-10',
        kktp: 75,
        skorPerMurid: {
          m01: 84, m02: 94, m03: 76, m04: 88, m05: 64, m06: 82,
          m07: 78, m08: 90, m09: 69, m10: 85, m11: 75, m12: 88,
        },
      },
    ],
    leger: [
      { muridId: 'm01', nilaiPerMapel: { 'Pend. Agama': 88, 'PPKn': 84, 'Bahasa Indonesia': 85, 'Matematika': 80, 'IPA': 82, 'IPS': 85, 'Bahasa Inggris': 81 } },
      { muridId: 'm02', nilaiPerMapel: { 'Pend. Agama': 94, 'PPKn': 91, 'Bahasa Indonesia': 93, 'Matematika': 89, 'IPA': 92, 'IPS': 93, 'Bahasa Inggris': 90 } },
      { muridId: 'm03', nilaiPerMapel: { 'Pend. Agama': 80, 'PPKn': 78, 'Bahasa Indonesia': 77, 'Matematika': 73, 'IPA': 76, 'IPS': 76, 'Bahasa Inggris': 75 } },
      { muridId: 'm04', nilaiPerMapel: { 'Pend. Agama': 90, 'PPKn': 88, 'Bahasa Indonesia': 91, 'Matematika': 85, 'IPA': 87, 'IPS': 89, 'Bahasa Inggris': 86 } },
      { muridId: 'm05', nilaiPerMapel: { 'Pend. Agama': 76, 'PPKn': 74, 'Bahasa Indonesia': 72, 'Matematika': 68, 'IPA': 71, 'IPS': 67, 'Bahasa Inggris': 70 } },
      { muridId: 'm06', nilaiPerMapel: { 'Pend. Agama': 85, 'PPKn': 83, 'Bahasa Indonesia': 84, 'Matematika': 79, 'IPA': 81, 'IPS': 83, 'Bahasa Inggris': 80 } },
      { muridId: 'm07', nilaiPerMapel: { 'Pend. Agama': 82, 'PPKn': 80, 'Bahasa Indonesia': 79, 'Matematika': 77, 'IPA': 78, 'IPS': 80, 'Bahasa Inggris': 76 } },
      { muridId: 'm08', nilaiPerMapel: { 'Pend. Agama': 92, 'PPKn': 90, 'Bahasa Indonesia': 92, 'Matematika': 88, 'IPA': 89, 'IPS': 91, 'Bahasa Inggris': 89 } },
      { muridId: 'm09', nilaiPerMapel: { 'Pend. Agama': 78, 'PPKn': 75, 'Bahasa Indonesia': 74, 'Matematika': 70, 'IPA': 73, 'IPS': 71, 'Bahasa Inggris': 72 } },
      { muridId: 'm10', nilaiPerMapel: { 'Pend. Agama': 87, 'PPKn': 85, 'Bahasa Indonesia': 86, 'Matematika': 82, 'IPA': 84, 'IPS': 86, 'Bahasa Inggris': 83 } },
      { muridId: 'm11', nilaiPerMapel: { 'Pend. Agama': 79, 'PPKn': 77, 'Bahasa Indonesia': 78, 'Matematika': 75, 'IPA': 76, 'IPS': 76, 'Bahasa Inggris': 75 } },
      { muridId: 'm12', nilaiPerMapel: { 'Pend. Agama': 90, 'PPKn': 87, 'Bahasa Indonesia': 89, 'Matematika': 84, 'IPA': 86, 'IPS': 89, 'Bahasa Inggris': 87 } },
    ],
    butirSoal: [
      { id: 'bs1', nomorSoal: 1, mapel: 'IPS', kunciJawaban: 'B', jumlahAtas: 6, benarAtas: 6, jumlahBawah: 6, benarBawah: 3, opsiCounts: { A: 1, B: 9, C: 1, D: 1 } },
      { id: 'bs2', nomorSoal: 2, mapel: 'IPS', kunciJawaban: 'C', jumlahAtas: 6, benarAtas: 5, jumlahBawah: 6, benarBawah: 2, opsiCounts: { A: 2, B: 1, C: 7, D: 2 } },
      { id: 'bs3', nomorSoal: 3, mapel: 'IPS', kunciJawaban: 'A', jumlahAtas: 6, benarAtas: 4, jumlahBawah: 6, benarBawah: 1, opsiCounts: { A: 5, B: 3, C: 2, D: 2 } },
      { id: 'bs4', nomorSoal: 4, mapel: 'IPS', kunciJawaban: 'D', jumlahAtas: 6, benarAtas: 3, jumlahBawah: 6, benarBawah: 3, opsiCounts: { A: 2, B: 2, C: 2, D: 6 } },
    ],
    waliKelasRecords: [
      { muridId: 'm01', hobi: 'Sepak Bola', citaCita: 'Guru Olahraga', prestasi: 'Juara 2 Futsal Antar Kelas', catatanPerkembangan: 'Memiliki jiwa kepemimpinan yang baik saat kerja kelompok.', komunikasiOrtu: 'Sudah dihubungi via WhatsApp terkait jadwal latihan.', tanggalKomunikasi: '2026-12-12', tindakLanjut: 'Diarahkan menjadi koordinator olahraga kelas.' },
      { muridId: 'm02', hobi: 'Membaca & Menulis', citaCita: 'Penulis', prestasi: 'Juara 1 Lomba Menulis Cerpen Kabupaten Tabanan', catatanPerkembangan: 'Sangat tekun, menjadi tutor sebaya bagi teman sekelas.', komunikasiOrtu: 'Apresiasi prestasi disampaikan ke orang tua.', tanggalKomunikasi: '2026-12-15', tindakLanjut: 'Dilibatkan dalam tim mading sekolah.' },
      { muridId: 'm05', hobi: 'Melukis', citaCita: 'Arsitek', prestasi: '-', catatanPerkembangan: 'Perlu bimbingan kedisiplinan masuk kelas dan penyelesaian tugas.', komunikasiOrtu: 'Pertemuan orang tua di sekolah untuk membahas kehadiran.', tanggalKomunikasi: '2026-12-18', tindakLanjut: 'Pemantauan presensi harian bersama orang tua.' },
      { muridId: 'm09', hobi: 'Tabuh Gong', citaCita: 'Seniman Bali', prestasi: 'Anggota Sekaa Gong Sekolah', catatanPerkembangan: 'Berbakat di seni tradisi, perlu menjaga konsistensi kehadiran di jam pagi.', komunikasiOrtu: 'Pesan pengingat dikirim ke orang tua.', tanggalKomunikasi: '2026-12-20', tindakLanjut: 'Pendampingan belajar setiap Kamis siang.' },
    ],
    kasTransaksi: [
      { id: 'k1', tanggal: '2026-12-01', uraian: 'Saldo Awal & Iuran Kas Kelas 7B (Minggu 1)', jenis: 'masuk', nominal: 120000, penanggungJawab: 'Ni Komang Dewi Sartika' },
      { id: 'k2', tanggal: '2026-12-05', uraian: 'Beli spidol whiteboard & penghapus kelas', jenis: 'keluar', nominal: 35000, penanggungJawab: 'Ni Luh Putu Ayu Lestari' },
      { id: 'k3', tanggal: '2026-12-12', uraian: 'Iuran Kas Kelas 7B (Minggu 2)', jenis: 'masuk', nominal: 60000, penanggungJawab: 'Ni Komang Dewi Sartika' },
      { id: 'k4', tanggal: '2026-12-19', uraian: 'Perlengkapan kebersihan & sapu ijuk', jenis: 'keluar', nominal: 40000, penanggungJawab: 'I Putu Aditya Pratama' },
    ],
    piket: [
      { hari: 'Senin', anggota: ['I Putu Aditya Pratama', 'Ni Luh Putu Ayu Lestari'], tugasUtama: 'Menyapu kelas, merapikan meja guru, cek papan tulis' },
      { hari: 'Selasa', anggota: ['I Made Bagus Mahendra', 'Ni Komang Dewi Sartika'], tugasUtama: 'Menyapu, menyiram tanaman depan kelas 7B' },
      { hari: 'Rabu', anggota: ['I Nyoman Arya Kusuma', 'Ni Ketut Sri Wahyuni'], tugasUtama: 'Membersihkan jendela dan memilah sampah' },
      { hari: 'Kamis', anggota: ['I Kadek Surya Darmawan', 'Ni Putu Cinta Maharani'], tugasUtama: 'Menyapu dan mengepel lantai kelas' },
      { hari: 'Jumat', anggota: ['I Wayan Gede Saputra', 'Ni Made Ratna Pratiwi'], tugasUtama: 'Kebersihan umum Jumat Bersih' },
      { hari: 'Sabtu', anggota: ['I Komang Yoga Pratama', 'Ni Wayan Melati Putri'], tugasUtama: 'Penataan sudut baca & kunci jendela' },
    ],
    strukturKelas: [
      { jabatan: 'Wali Kelas', namaMurid: 'Ni Luh Putu Ariani, S.Pd.' },
      { jabatan: 'Ketua Kelas', namaMurid: 'I Putu Aditya Pratama' },
      { jabatan: 'Wakil Ketua Kelas', namaMurid: 'Ni Luh Putu Ayu Lestari' },
      { jabatan: 'Sekretaris', namaMurid: 'Ni Putu Cinta Maharani' },
      { jabatan: 'Bendahara', namaMurid: 'Ni Komang Dewi Sartika' },
      { jabatan: 'Koordinator Kebersihan', namaMurid: 'I Made Bagus Mahendra' },
    ],
    seating: {
      kelas: '7B',
      rows: 3,
      cols: 4,
      seats: {
        '0-0': 'm01', '0-1': 'm02', '0-2': 'm03', '0-3': 'm04',
        '1-0': 'm05', '1-1': 'm06', '1-2': 'm07', '1-3': 'm08',
        '2-0': 'm09', '2-1': 'm10', '2-2': 'm11', '2-3': 'm12',
      },
      kelompok: [
        { nama: 'Kelompok Subak', anggotaIds: ['m01', 'm02', 'm05', 'm06'] },
        { nama: 'Kelompok Batur', anggotaIds: ['m03', 'm04', 'm07', 'm08'] },
        { nama: 'Kelompok Batukaru', anggotaIds: ['m09', 'm10', 'm11', 'm12'] },
      ],
    },
    structuredModules: {
      'kisi-kisi-soal': {
        columns: [
          { key: 'no', label: 'No', type: 'number' },
          { key: 'mapel', label: 'Mapel', type: 'text' },
          { key: 'tp', label: 'Tujuan Pembelajaran', type: 'text' },
          { key: 'indikator', label: 'Indikator Soal', type: 'text' },
          { key: 'level', label: 'Level', type: 'select', options: ['L1', 'L2', 'L3'] },
          { key: 'bentuk', label: 'Bentuk', type: 'select', options: ['PG', 'Uraian', 'Isian'] },
        ],
        rows: [
          { no: 1, mapel: 'IPS', tp: '7.1 Kondisi Geografis', indikator: 'Murid menentukan pengaruh topografi pegunungan Penebel terhadap mata pencaharian', level: 'L2', bentuk: 'PG' },
          { no: 2, mapel: 'IPS', tp: '7.2 Interaksi Sosial', indikator: 'Murid menganalisis fungsi lembaga adat Subak dalam kehidupan sosial', level: 'L3', bentuk: 'PG' },
          { no: 3, mapel: 'Bahasa Indonesia', tp: '7.1 Teks Deskripsi', indikator: 'Murid memperbaiki penggunaan kata depan di/ke/dari dalam paragraf', level: 'L2', bentuk: 'Uraian' },
        ],
      },
      'bank-soal': {
        columns: [
          { key: 'kode', label: 'Kode', type: 'text' },
          { key: 'mapel', label: 'Mapel', type: 'text' },
          { key: 'pertanyaan', label: 'Butir Pertanyaan', type: 'text' },
          { key: 'kunci', label: 'Kunci', type: 'text' },
          { key: 'tingkat', label: 'Tingkat', type: 'select', options: ['Mudah', 'Sedang', 'Sukar'] },
        ],
        rows: [
          { kode: 'IPS-01', mapel: 'IPS', pertanyaan: 'Sistem irigasi tradisional Bali yang diakui UNESCO sebagai warisan budaya dunia adalah...', kunci: 'Subak', tingkat: 'Mudah' },
          { kode: 'BIN-01', mapel: 'Bahasa Indonesia', pertanyaan: 'Tuliskan 2 kalimat yang mengandung majas personifikasi bertema sawah terasering!', kunci: 'Padi menari-nari ditiup angin pagi...', tingkat: 'Sedang' },
        ],
      },
      'remedial-pengayaan': {
        columns: [
          { key: 'namaMurid', label: 'Nama Murid', type: 'text' },
          { key: 'mapel', label: 'Mapel', type: 'text' },
          { key: 'program', label: 'Program', type: 'select', options: ['Remedial', 'Pengayaan'] },
          { key: 'nilaiAwal', label: 'Nilai Awal', type: 'number' },
          { key: 'nilaiAkhir', label: 'Nilai Akhir', type: 'number' },
          { key: 'kegiatan', label: 'Bentuk Kegiatan', type: 'text' },
        ],
        rows: [
          { namaMurid: 'I Nyoman Arya Kusuma', mapel: 'IPS', program: 'Remedial', nilaiAwal: 64, nilaiAkhir: 78, kegiatan: 'Bimbingan ulang peta konsep interaksi sosial' },
          { namaMurid: 'I Wayan Gede Saputra', mapel: 'IPS', program: 'Remedial', nilaiAwal: 69, nilaiAkhir: 80, kegiatan: 'Latihan soal terbimbing' },
          { namaMurid: 'Ni Luh Putu Ayu Lestari', mapel: 'IPS', program: 'Pengayaan', nilaiAwal: 94, nilaiAkhir: 96, kegiatan: 'Proyek mini wawancara petani kopi Penebel' },
        ],
      },
      'rekap-tugas-murid': {
        columns: [
          { key: 'namaMurid', label: 'Nama Murid', type: 'text' },
          { key: 'mapel', label: 'Mapel', type: 'text' },
          { key: 'judulTugas', label: 'Judul Tugas', type: 'text' },
          { key: 'status', label: 'Status', type: 'select', options: ['Tepat Waktu', 'Terlambat', 'Belum Mengumpulkan'] },
          { key: 'nilai', label: 'Nilai', type: 'number' },
        ],
        rows: [
          { namaMurid: 'I Putu Aditya Pratama', mapel: 'IPS', judulTugas: 'Peta Potensi Desa Penebel', status: 'Tepat Waktu', nilai: 88 },
          { namaMurid: 'Ni Luh Putu Ayu Lestari', mapel: 'Bahasa Indonesia', judulTugas: 'Teks Deskripsi Jatiluwih', status: 'Tepat Waktu', nilai: 95 },
          { namaMurid: 'I Nyoman Arya Kusuma', mapel: 'IPS', judulTugas: 'Peta Potensi Desa Penebel', status: 'Terlambat', nilai: 75 },
        ],
      },
      'deskripsi-capaian-rapor': {
        columns: [
          { key: 'namaMurid', label: 'Nama Murid', type: 'text' },
          { key: 'mapel', label: 'Mapel', type: 'text' },
          { key: 'nilai', label: 'Nilai', type: 'number' },
          { key: 'capaianTinggi', label: 'Kompetensi Menonjol', type: 'text' },
          { key: 'pendampingan', label: 'Perlu Pendampingan', type: 'text' },
        ],
        rows: [
          { namaMurid: 'Ni Luh Putu Ayu Lestari', mapel: 'IPS', nilai: 93, capaianTinggi: 'Sangat baik dalam menganalisis interaksi sosial dan potensi ekonomi daerah.', pendampingan: 'Terus kembangkan kemampuan berpikir kritis pada isu global.' },
          { namaMurid: 'I Nyoman Arya Kusuma', mapel: 'IPS', nilai: 67, capaianTinggi: 'Mampu menyebutkan contoh kegiatan ekonomi lokal.', pendampingan: 'Perlu bimbingan dalam memahami konsep lembaga sosial.' },
        ],
      },
      'inventaris-kelas': {
        columns: [
          { key: 'namaBarang', label: 'Nama Barang', type: 'text' },
          { key: 'jumlah', label: 'Jumlah', type: 'number' },
          { key: 'kondisi', label: 'Kondisi', type: 'select', options: ['Baik', 'Rusak Ringan', 'Rusak Berat'] },
          { key: 'keterangan', label: 'Keterangan', type: 'text' },
        ],
        rows: [
          { namaBarang: 'Meja Murid', jumlah: 32, kondisi: 'Baik', keterangan: 'Lengkap di ruang 7B' },
          { namaBarang: 'Kursi Murid', jumlah: 32, kondisi: 'Baik', keterangan: '2 kursi baru dicat ulang' },
          { namaBarang: 'Papan Tulis Whiteboard', jumlah: 1, kondisi: 'Baik', keterangan: 'Bersih' },
          { namaBarang: 'Sapu & Pengki', jumlah: 4, kondisi: 'Rusak Ringan', keterangan: '1 gagang perlu diganti' },
        ],
      },
      'rekap-kegiatan-kelas': {
        columns: [
          { key: 'tanggal', label: 'Tanggal', type: 'date' },
          { key: 'kegiatan', label: 'Nama Kegiatan', type: 'text' },
          { key: 'peserta', label: 'Keterlibatan Murid', type: 'text' },
          { key: 'hasil', label: 'Hasil / Dokumentasi', type: 'text' },
        ],
        rows: [
          { tanggal: '2026-12-06', kegiatan: 'Jumat Bersih & Penataan Taman Kelas 7B', peserta: 'Seluruh murid 7B (100%)', hasil: 'Taman depan kelas rapi dan asri' },
          { tanggal: '2026-12-18', kegiatan: 'Pameran Karya P5 Kearifan Lokal Tabanan', peserta: 'Kelompok Subak, Batur, Batukaru', hasil: 'Meraih predikat stan terfavorit' },
        ],
      },
      'rekap-ekstrakurikuler': {
        columns: [
          { key: 'namaMurid', label: 'Nama Murid', type: 'text' },
          { key: 'ekskul', label: 'Ekstrakurikuler', type: 'text' },
          { key: 'predikat', label: 'Predikat', type: 'select', options: ['Sangat Baik', 'Baik', 'Cukup'] },
          { key: 'catatan', label: 'Catatan Pembina', type: 'text' },
        ],
        rows: [
          { namaMurid: 'I Putu Aditya Pratama', ekskul: 'Pramuka & Futsal', predikat: 'Sangat Baik', catatan: 'Aktif sebagai pemimpin regu' },
          { namaMurid: 'Ni Luh Putu Ayu Lestari', ekskul: 'Tari Bali & PMR', predikat: 'Sangat Baik', catatan: 'Disiplin dan terampil' },
          { namaMurid: 'I Wayan Gede Saputra', ekskul: 'Tabuh Gong', predikat: 'Sangat Baik', catatan: 'Menguasai tabuh lelambatan' },
        ],
      },
      'portofolio-guru': {
        columns: [
          { key: 'tahun', label: 'Tahun', type: 'number' },
          { key: 'judul', label: 'Judul Karya / Prestasi', type: 'text' },
          { key: 'kategori', label: 'Kategori', type: 'select', options: ['Karya Inovatif', 'Publikasi Ilmiah', 'Penghargaan', 'Kepanitiaan'] },
          { key: 'tautan', label: 'Bukti / Keterangan', type: 'text' },
        ],
        rows: [
          { tahun: 2026, judul: 'Media Pembelajaran Peta Digital Subak Penebel', kategori: 'Karya Inovatif', tautan: 'Tersimpan di Google Drive Guru' },
          { tahun: 2025, judul: 'Artikel PTK Meningkatkan Minat Baca Teks Deskripsi', kategori: 'Publikasi Ilmiah', tautan: 'Jurnal Pendidikan Tabanan' },
        ],
      },
      'tracker-kinerja-guru': {
        columns: [
          { key: 'rhk', label: 'Rencana Hasil Kerja (RHK)', type: 'text' },
          { key: 'target', label: 'Target', type: 'text' },
          { key: 'realisasi', label: 'Realisasi', type: 'text' },
          { key: 'status', label: 'Status', type: 'select', options: ['Selesai', 'Berjalan', 'Belum Mulai'] },
        ],
        rows: [
          { rhk: 'Meningkatnya praktik pembelajaran interaktif melalui diskusi kelompok', target: '2 observasi kelas', realisasi: '2 observasi terlaksana', status: 'Selesai' },
          { rhk: 'Partisipasi aktif dalam komunitas belajar MGMP IPS Kab. Tabanan', target: '4 pertemuan', realisasi: '3 pertemuan', status: 'Berjalan' },
        ],
      },
      'arsip-bukti-kinerja': {
        columns: [
          { key: 'namaDokumen', label: 'Nama Dokumen', type: 'text' },
          { key: 'periode', label: 'Periode', type: 'text' },
          { key: 'lokasiDrive', label: 'Folder Google Drive', type: 'text' },
          { key: 'status', label: 'Status', type: 'select', options: ['Lengkap', 'Perlu Unggah'] },
        ],
        rows: [
          { namaDokumen: 'SK Pembagian Tugas Mengajar Semester Ganjil', periode: '2026/2027', lokasiDrive: 'Drive/Kinerja/2026/SK_Tugas.pdf', status: 'Lengkap' },
          { namaDokumen: 'Sertifikat Diklat Kurikulum Merdeka', periode: '2026', lokasiDrive: 'Drive/Kinerja/2026/Sertifikat_KM.pdf', status: 'Lengkap' },
        ],
      },
      'rencana-pengembangan-diri': {
        columns: [
          { key: 'kompetensi', label: 'Kompetensi Target', type: 'text' },
          { key: 'program', label: 'Kegiatan / Pelatihan', type: 'text' },
          { key: 'jadwal', label: 'Target Waktu', type: 'text' },
          { key: 'status', label: 'Status', type: 'select', options: ['Terlaksana', 'Terjadwal', 'Rencana'] },
        ],
        rows: [
          { kompetensi: 'Asesmen Diagnostik & Diferensiasi', program: 'Workshop MGMP IPS Tabanan', jadwal: 'Januari 2027', status: 'Terjadwal' },
          { kompetensi: 'Pemanfaatan Google Sheets untuk Rapor', program: 'Belajar Mandiri Kombel Sekolah', jadwal: 'Desember 2026', status: 'Terlaksana' },
        ],
      },
      'catatan-observasi-refleksi': {
        columns: [
          { key: 'tanggal', label: 'Tanggal', type: 'date' },
          { key: 'observer', label: 'Observer', type: 'text' },
          { key: 'temuan', label: 'Catatan Observasi', type: 'text' },
          { key: 'tindakLanjut', label: 'Refleksi & Tindak Lanjut', type: 'text' },
        ],
        rows: [
          { tanggal: '2026-11-12', observer: 'I Wayan Sudarma, S.Pd., M.Pd.', temuan: 'Pengelolaan kelas 7B baik, pertanyaan pemantik efektif.', tindakLanjut: 'Menambah variasi media visual untuk murid kinestetik.' },
        ],
      },
      'checklist-persiapan-sertifikasi': {
        columns: [
          { key: 'berkas', label: 'Item Persyaratan', type: 'text' },
          { key: 'keterangan', label: 'Keterangan', type: 'text' },
          { key: 'status', label: 'Status', type: 'select', options: ['Siap', 'Proses', 'Belum'] },
        ],
        rows: [
          { berkas: 'Validasi Data Dapodik & NUPTK', keterangan: 'Sinkron dengan operator sekolah', status: 'Siap' },
          { berkas: 'Pemenuhan Beban Kerja 24 JP', keterangan: 'IPS + B. Indonesia + Tugas Wali Kelas', status: 'Siap' },
          { berkas: 'Portofolio Pembelajaran Inovatif', keterangan: 'Video praktik baik kelas 7B', status: 'Proses' },
        ],
      },
      'tracker-kenaikan-jabatan': {
        columns: [
          { key: 'unsur', label: 'Unsur Penilaian', type: 'text' },
          { key: 'targetAk', label: 'Target AK', type: 'number' },
          { key: 'capaianAk', label: 'Capaian AK', type: 'number' },
          { key: 'status', label: 'Status', type: 'select', options: ['Terpenuhi', 'Proses'] },
        ],
        rows: [
          { unsur: 'Pembelajaran & Tugas Tambahan Wali Kelas', targetAk: 25, capaianAk: 25, status: 'Terpenuhi' },
          { unsur: 'Pengembangan Keprofesian Berkelanjutan (PKB)', targetAk: 6, capaianAk: 4.5, status: 'Proses' },
        ],
      },
    },
  };
}

/**
 * State awal kosong untuk guru & wali kelas I Wayan Citra Pratama, S.Pd. (NIP 199102222025211047)
 * dengan data murid dan wali kelas siap diisi dari awal atau diimpor dari CSV/XLSX.
 */
export function createEmptyState(): AppState {
  const base = createDemoState();
  const emptyStatuses: Record<string, ModuleStatus> = {};
  MODULES_CATALOG.forEach((m) => {
    emptyStatuses[m.id] = 'siap_isi';
  });

  const emptyStructured: AppState['structuredModules'] = {};
  Object.entries(base.structuredModules).forEach(([key, mod]) => {
    emptyStructured[key] = {
      columns: mod.columns,
      rows: [],
    };
  });

  return {
    ...base,
    syncConfig: {
      ...base.syncConfig,
      mode: 'gdrive',
      lastSyncAt: null,
    },
    moduleStatuses: emptyStatuses,
    muridList: [],
    attendance: [],
    journals: [],
    schedule: [],
    prota: [],
    promes: [],
    tpTracker: [],
    grades: [],
    assessments: [],
    leger: [],
    butirSoal: [],
    waliKelasRecords: [],
    kasTransaksi: [],
    piket: [
      { hari: 'Senin', anggota: [], tugasUtama: 'Menyapu kelas, merapikan meja guru, cek papan tulis' },
      { hari: 'Selasa', anggota: [], tugasUtama: 'Menyapu, menyiram tanaman depan kelas' },
      { hari: 'Rabu', anggota: [], tugasUtama: 'Membersihkan jendela dan memilah sampah' },
      { hari: 'Kamis', anggota: [], tugasUtama: 'Menyapu dan mengepel lantai kelas' },
      { hari: 'Jumat', anggota: [], tugasUtama: 'Kebersihan umum Jumat Bersih' },
      { hari: 'Sabtu', anggota: [], tugasUtama: 'Penataan sudut baca & kunci jendela' },
    ],
    strukturKelas: [
      { jabatan: 'Wali Kelas', namaMurid: 'I Wayan Citra Pratama, S.Pd. (NIP 199102222025211047)' },
      { jabatan: 'Ketua Kelas', namaMurid: '-' },
      { jabatan: 'Wakil Ketua Kelas', namaMurid: '-' },
      { jabatan: 'Sekretaris', namaMurid: '-' },
      { jabatan: 'Bendahara', namaMurid: '-' },
    ],
    seating: {
      kelas: base.profile.kelasWali,
      rows: 3,
      cols: 4,
      seats: {},
      kelompok: [],
    },
    structuredModules: emptyStructured,
  };
}
