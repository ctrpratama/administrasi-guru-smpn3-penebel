export type AppMode = 'demo' | 'gdrive' | 'csv';

export type PillarId = 'pembelajaran' | 'penilaian' | 'walikelas' | 'karier';

export type ModuleStatus = 'siap_isi' | 'tersinkron' | 'draft';

export type AttendanceStatus = 'H' | 'S' | 'I' | 'A';

export interface SchoolProfile {
  kopBarisAtas?: string;
  kopBarisKedua?: string;
  tampilkanLogoKop?: boolean;
  namaSekolah: string;
  npsn: string;
  akreditasi: string;
  alamat: string;
  kodePos: string;
  kabupaten: string;
  provinsi: string;
  emailSekolah: string;
  logoUrl: string;
  logoKananUrl?: string;
  kepalaSekolah: string;
  nipKepalaSekolah: string;
  namaGuru: string;
  nipGuru: string;
  teacherPin?: string;
  mataPelajaran: string[];
  kelasWali: string;
  tahunAjaran: string;
  semester: 'Ganjil' | 'Genap';
}

export interface Murid {
  id: string;
  nis: string;
  nisn: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
  kelas: string;
  namaOrtu: string;
  noHpOrtu: string;
  statusAktif: boolean;
}

export interface AttendanceRecord {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kelas: string;
  mapel: string;
  records: Record<string, AttendanceStatus>; // key: muridId
  catatan: string;
}

export interface TeachingJournal {
  id: string;
  tanggal: string;
  kelas: string;
  mapel: string;
  jamKe: string;
  jp: number;
  materi: string;
  tujuanPembelajaran: string;
  metode: string;
  refleksi: string;
  status: 'Terlaksana' | 'Tugas Mandiri' | 'Tertunda';
}

export interface ScheduleItem {
  id: string;
  hari: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
  jamKe: string;
  waktu: string;
  kelas: string;
  mapel: string;
  ruang: string;
}

export interface KaldikHoliday {
  id: string;
  tanggal: string;
  keterangan: string;
  jenis: 'Libur Nasional' | 'Libur Semester' | 'Kegiatan Sekolah' | 'Asesmen';
}

export interface KaldikConfig {
  tanggalMulai: string;
  tanggalSelesai: string;
  hariSekolahPerMinggu: 5 | 6;
  jpPerMinggu: number;
  libur: KaldikHoliday[];
}

export interface ProtaItem {
  id: string;
  semester: 'Ganjil' | 'Genap';
  mapel: string;
  elemen: string;
  tujuanPembelajaran: string;
  jpAlokasi: number;
  keterangan: string;
}

export interface PromesItem {
  id: string;
  semester: 'Ganjil' | 'Genap';
  mapel: string;
  kodeTp: string;
  tujuanPembelajaran: string;
  jpTarget: number;
  mingguDistribusi: Record<string, number>; // e.g. { M1: 2, M2: 2, ... }
}

export interface TpTrackerItem {
  id: string;
  kodeTp: string;
  mapel: string;
  kelas: string;
  deskripsi: string;
  targetPertemuan: number;
  terlaksana: number;
  muridTuntas: number;
  totalMurid: number;
  catatan: string;
}

export interface GradeConfig {
  bobotFormatif: number;
  bobotSumatifLingkup: number;
  bobotSTS: number;
  bobotSAS: number;
  kktp: number;
}

export interface MuridGrade {
  muridId: string;
  mapel: string;
  formatif: number;
  sumatifLingkup: number;
  sts: number;
  sas: number;
  catatan: string;
}

export interface AssessmentItem {
  id: string;
  kodeTp: string;
  namaAsesmen: string;
  kelas: string;
  mapel: string;
  tanggal: string;
  kktp: number;
  skorPerMurid: Record<string, number>;
}

export interface LegerRow {
  muridId: string;
  nilaiPerMapel: Record<string, number>;
}

export interface ButirSoalItem {
  id: string;
  nomorSoal: number;
  mapel: string;
  kunciJawaban: 'A' | 'B' | 'C' | 'D';
  jumlahAtas: number;
  benarAtas: number;
  jumlahBawah: number;
  benarBawah: number;
  opsiCounts: Record<'A' | 'B' | 'C' | 'D', number>;
}

export interface WaliKelasRecord {
  muridId: string;
  hobi: string;
  citaCita: string;
  prestasi: string;
  catatanPerkembangan: string;
  komunikasiOrtu: string;
  tanggalKomunikasi: string;
  tindakLanjut: string;
}

export interface KasTransaksi {
  id: string;
  tanggal: string;
  uraian: string;
  jenis: 'masuk' | 'keluar';
  nominal: number;
  penanggungJawab: string;
}

export interface PiketDay {
  hari: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
  anggota: string[];
  tugasUtama: string;
}

export interface StrukturKelasItem {
  jabatan: string;
  namaMurid: string;
}

export interface SeatingConfig {
  kelas: string;
  rows: number;
  cols: number;
  seats: Record<string, string>; // key "r-c", value muridId
  kelompok: { nama: string; anggotaIds: string[] }[];
}

export interface StructuredColumn {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select';
  options?: string[];
}

export interface StructuredModuleData {
  columns: StructuredColumn[];
  rows: Record<string, string | number>[];
}

export interface ModuleMeta {
  id: string;
  number: number;
  title: string;
  pillar: PillarId;
  shortDesc: string;
  status: ModuleStatus;
  workspaceKind:
    | 'absensi'
    | 'jurnal'
    | 'jadwal'
    | 'kaldik'
    | 'prota'
    | 'promes'
    | 'tracker_tp'
    | 'rekap_nilai'
    | 'analisis_asesmen'
    | 'leger'
    | 'analisis_butir'
    | 'wali_kelas'
    | 'piket_struktur'
    | 'denah_kelompok'
    | 'kas_kelas'
    | 'structured';
  lastUpdated: string;
}

export interface SyncConfig {
  mode: AppMode;
  appsScriptUrl: string;
  spreadsheetId: string;
  googleEmail: string;
  connected: boolean;
  lastSyncAt: string | null;
}

export interface AppState {
  profile: SchoolProfile;
  muridList: Murid[];
  attendance: AttendanceRecord[];
  journals: TeachingJournal[];
  schedule: ScheduleItem[];
  kaldik: KaldikConfig;
  prota: ProtaItem[];
  promes: PromesItem[];
  tpTracker: TpTrackerItem[];
  gradeConfig: GradeConfig;
  grades: MuridGrade[];
  assessments: AssessmentItem[];
  leger: LegerRow[];
  butirSoal: ButirSoalItem[];
  waliKelasRecords: WaliKelasRecord[];
  kasTransaksi: KasTransaksi[];
  piket: PiketDay[];
  strukturKelas: StrukturKelasItem[];
  seating: SeatingConfig;
  structuredModules: Record<string, StructuredModuleData>;
  moduleStatuses: Record<string, ModuleStatus>;
  syncConfig: SyncConfig;
  selectedMapel: string;
  selectedKelas: string;
}
