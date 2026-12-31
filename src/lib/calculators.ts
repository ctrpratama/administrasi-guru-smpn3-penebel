import {
  AssessmentItem,
  AttendanceRecord,
  ButirSoalItem,
  GradeConfig,
  KaldikConfig,
  KasTransaksi,
  LegerRow,
  Murid,
  MuridGrade,
  PromesItem,
  ProtaItem,
  TeachingJournal,
  WaliKelasRecord,
} from '../types/schema';

export interface MuridAttendanceSummary {
  murid: Murid;
  H: number;
  S: number;
  I: number;
  A: number;
  totalPertemuan: number;
  persentaseHadir: number;
  perluPerhatian: boolean;
  alasanPerhatian: string;
}

/**
 * Menghitung rekap absensi (H/S/I/A) per murid secara otomatis serta mendeteksi murid yang perlu perhatian.
 */
export function calculateAttendanceSummary(
  records: AttendanceRecord[],
  muridList: Murid[],
  filterMonth?: string, // YYYY-MM
  filterMapel?: string
): MuridAttendanceSummary[] {
  const filtered = records.filter((r) => {
    const matchMonth = filterMonth ? r.tanggal.startsWith(filterMonth) : true;
    const matchMapel = filterMapel && filterMapel !== 'Semua' ? r.mapel === filterMapel : true;
    return matchMonth && matchMapel;
  });

  return muridList.map((murid) => {
    let H = 0;
    let S = 0;
    let I = 0;
    let A = 0;

    filtered.forEach((rec) => {
      const status = rec.records[murid.id];
      if (status === 'H') H += 1;
      else if (status === 'S') S += 1;
      else if (status === 'I') I += 1;
      else if (status === 'A') A += 1;
    });

    const totalPertemuan = H + S + I + A;
    const persentaseHadir = totalPertemuan > 0 ? Math.round((H / totalPertemuan) * 100) : 100;

    const alasan: string[] = [];
    if (A >= 2) alasan.push(`Tanpa keterangan (Alpha) ${A} kali`);
    if (S + I + A >= 4) alasan.push(`Total ketidakhadiran ${S + I + A} kali`);
    if (totalPertemuan > 0 && persentaseHadir < 85) {
      alasan.push(`Kehadiran ${persentaseHadir}% (< 85%)`);
    }

    return {
      murid,
      H,
      S,
      I,
      A,
      totalPertemuan,
      persentaseHadir,
      perluPerhatian: alasan.length > 0,
      alasanPerhatian: alasan.join(' • '),
    };
  });
}

/**
 * Menghitung rekap jam pelajaran (JP) mengajar per kelas dan per mata pelajaran dari jurnal mengajar.
 */
export function calculateJournalSummary(journals: TeachingJournal[]) {
  const jpPerKelas: Record<string, number> = {};
  const jpPerMapel: Record<string, number> = {};
  let totalJp = 0;
  let totalPertemuan = journals.length;

  journals.forEach((j) => {
    const jp = Number(j.jp) || 0;
    totalJp += jp;
    jpPerKelas[j.kelas] = (jpPerKelas[j.kelas] || 0) + jp;
    jpPerMapel[j.mapel] = (jpPerMapel[j.mapel] || 0) + jp;
  });

  return {
    totalJp,
    totalPertemuan,
    jpPerKelas,
    jpPerMapel,
  };
}

/**
 * Menghitung hari efektif, minggu efektif, dan total JP tersedia dari konfigurasi Kalender Pendidikan.
 */
export function calculateKaldikEffective(config: KaldikConfig) {
  const start = new Date(config.tanggalMulai);
  const end = new Date(config.tanggalSelesai);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return {
      totalHariKalender: 0,
      hariLiburAkhirPekan: 0,
      hariLiburKaldik: 0,
      hariEfektif: 0,
      mingguEfektif: 0,
      totalJpTersedia: 0,
    };
  }

  const holidayDates = new Set(config.libur.map((l) => l.tanggal));
  let totalHariKalender = 0;
  let hariLiburAkhirPekan = 0;
  let hariLiburKaldik = 0;
  let hariEfektif = 0;

  const cursor = new Date(start);
  while (cursor <= end) {
    totalHariKalender += 1;
    const dayOfWeek = cursor.getDay(); // 0 = Minggu, 6 = Sabtu
    const iso = cursor.toISOString().slice(0, 10);

    const isWeekend =
      dayOfWeek === 0 || (config.hariSekolahPerMinggu === 5 && dayOfWeek === 6);

    if (isWeekend) {
      hariLiburAkhirPekan += 1;
    } else if (holidayDates.has(iso)) {
      hariLiburKaldik += 1;
    } else {
      hariEfektif += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  const mingguEfektif = Math.floor(hariEfektif / config.hariSekolahPerMinggu);
  const totalJpTersedia = mingguEfektif * (Number(config.jpPerMinggu) || 0);

  return {
    totalHariKalender,
    hariLiburAkhirPekan,
    hariLiburKaldik,
    hariEfektif,
    mingguEfektif,
    totalJpTersedia,
  };
}

/**
 * 1. Mengecek selisih & keseimbangan alokasi JP Program Tahunan (Prota) terhadap target semester:
 *    pas, sisa, atau berlebih.
 */
export function calculateProtaBalance(
  items: ProtaItem[],
  targetJp: number,
  semesterFilter: 'Ganjil' | 'Genap' | 'Semua' = 'Semua'
) {
  const scopedItems =
    semesterFilter === 'Semua'
      ? items
      : items.filter((item) => item.semester === semesterFilter);

  const safeTarget = Math.max(0, Number(targetJp) || 0);
  const totalAlokasi = scopedItems.reduce(
    (acc, item) => acc + Math.max(0, Number(item.jpAlokasi) || 0),
    0
  );
  const selisih = safeTarget - totalAlokasi;
  const persentaseTerisi =
    safeTarget > 0 ? Math.round((totalAlokasi / safeTarget) * 100) : 0;

  let status: 'pas' | 'sisa' | 'berlebih' = 'pas';
  let pesan = 'Alokasi JP Prota sudah pas dengan target semester.';
  if (selisih > 0) {
    status = 'sisa';
    pesan = `Tersisa ${selisih} JP yang belum dialokasikan pada Prota.`;
  } else if (selisih < 0) {
    status = 'berlebih';
    pesan = `Alokasi JP Prota berlebih ${Math.abs(selisih)} JP dari kapasitas semester.`;
  }

  return {
    totalAlokasi,
    targetJp: safeTarget,
    selisih,
    persentaseTerisi,
    status,
    pesan,
  };
}

/**
 * Menghitung total JP yang tersebar pada satu baris Promes.
 */
export function calculatePromesRowTotal(item: PromesItem) {
  const tersebar = Object.values(item.mingguDistribusi).reduce(
    (acc, val) => acc + Math.max(0, Number(val) || 0),
    0
  );
  const selisih = item.jpTarget - tersebar;
  return {
    tersebar,
    selisih,
    status: selisih === 0 ? 'pas' : selisih > 0 ? 'kurang' : 'berlebih',
  };
}

/**
 * 2. Menghitung kapasitas minggu efektif Program Semester (Promes) terhadap distribusi JP per minggu.
 */
export function calculatePromesCapacity(
  items: PromesItem[],
  mingguEfektif: number,
  jpPerMinggu: number,
  weekKeys: string[] = Array.from({ length: 14 }, (_, i) => `M${i + 1}`)
) {
  const safeMingguEfektif = Math.max(0, Number(mingguEfektif) || 0);
  const safeJpPerMinggu = Math.max(0, Number(jpPerMinggu) || 0);
  const kapasitasTotal = safeMingguEfektif * safeJpPerMinggu;

  const bebanPerMinggu: Record<
    string,
    { jpTerpakai: number; kapasitasMinggu: number; status: 'pas' | 'sisa' | 'overload' }
  > = {};

  let totalJpTersebar = 0;
  let totalTargetTp = 0;
  const overloadWeeks: string[] = [];

  items.forEach((item) => {
    totalTargetTp += Math.max(0, Number(item.jpTarget) || 0);
  });

  weekKeys.forEach((wk, idx) => {
    const isEffectiveWeek = idx < safeMingguEfektif;
    const kapasitasMinggu = isEffectiveWeek ? safeJpPerMinggu : 0;
    const jpTerpakai = items.reduce(
      (sum, item) => sum + Math.max(0, Number(item.mingguDistribusi[wk]) || 0),
      0
    );
    totalJpTersebar += jpTerpakai;

    let status: 'pas' | 'sisa' | 'overload' = 'sisa';
    if (jpTerpakai > kapasitasMinggu) {
      status = 'overload';
      overloadWeeks.push(wk);
    } else if (jpTerpakai === kapasitasMinggu && kapasitasMinggu > 0) {
      status = 'pas';
    }

    bebanPerMinggu[wk] = {
      jpTerpakai,
      kapasitasMinggu,
      status,
    };
  });

  const sisaKapasitas = kapasitasTotal - totalJpTersebar;
  const persentaseKapasitas =
    kapasitasTotal > 0 ? Math.round((totalJpTersebar / kapasitasTotal) * 100) : 0;

  return {
    mingguEfektif: safeMingguEfektif,
    jpPerMinggu: safeJpPerMinggu,
    kapasitasTotal,
    totalTargetTp,
    totalJpTersebar,
    sisaKapasitas,
    persentaseKapasitas,
    overloadWeeks,
    bebanPerMinggu,
  };
}

/**
 * 3. Menghitung nilai akhir berbobot fleksibel, predikat, dan ketuntasan KKTP.
 */
export function calculateFinalGrade(grade: MuridGrade, config: GradeConfig) {
  const clampScore = (v: number) => Math.min(100, Math.max(0, Number(v) || 0));
  const f = clampScore(grade.formatif);
  const sl = clampScore(grade.sumatifLingkup);
  const sts = clampScore(grade.sts);
  const sas = clampScore(grade.sas);

  const wF = Math.max(0, Number(config.bobotFormatif) || 0);
  const wSL = Math.max(0, Number(config.bobotSumatifLingkup) || 0);
  const wSTS = Math.max(0, Number(config.bobotSTS) || 0);
  const wSAS = Math.max(0, Number(config.bobotSAS) || 0);

  const totalBobot = wF + wSL + wSTS + wSAS;
  const raw =
    totalBobot > 0
      ? (f * wF + sl * wSL + sts * wSTS + sas * wSAS) / totalBobot
      : (f + sl + sts + sas) / 4;

  const nilaiAkhir = Math.round(raw * 10) / 10;
  const kktp = Math.min(100, Math.max(0, Number(config.kktp) || 75));

  let predikat: 'A' | 'B' | 'C' | 'D' = 'D';
  let keteranganPredikat = 'Perlu Bimbingan';
  if (nilaiAkhir >= 90) {
    predikat = 'A';
    keteranganPredikat = 'Sangat Baik';
  } else if (nilaiAkhir >= 80) {
    predikat = 'B';
    keteranganPredikat = 'Baik';
  } else if (nilaiAkhir >= kktp) {
    predikat = 'C';
    keteranganPredikat = 'Cukup';
  }

  return {
    nilaiAkhir,
    predikat,
    keteranganPredikat,
    tuntas: nilaiAkhir >= kktp,
    selisihKktp: Math.round((nilaiAkhir - kktp) * 10) / 10,
    totalBobot,
  };
}

/**
 * 4. Menganalisis hasil asesmen untuk ketercapaian TP dan mengklasifikasikan murid
 *    ke kelompok Remedial, Tuntas, dan Pengayaan secara otomatis.
 */
export function calculateAssessmentAnalysis(assessment: AssessmentItem, muridList: Murid[]) {
  const pengayaan: { murid: Murid; skor: number }[] = [];
  const tuntas: { murid: Murid; skor: number }[] = [];
  const remedial: { murid: Murid; skor: number }[] = [];

  const kktp = Math.min(100, Math.max(0, Number(assessment.kktp) || 75));
  const batasPengayaan = Math.min(95, kktp + 12);

  let sum = 0;
  let count = 0;
  let max = 0;
  let min = 100;

  muridList.forEach((murid) => {
    const skor = Math.min(100, Math.max(0, Number(assessment.skorPerMurid[murid.id] ?? 0)));
    sum += skor;
    count += 1;
    if (skor > max) max = skor;
    if (skor < min) min = skor;

    if (skor >= batasPengayaan) {
      pengayaan.push({ murid, skor });
    } else if (skor >= kktp) {
      tuntas.push({ murid, skor });
    } else {
      remedial.push({ murid, skor });
    }
  });

  remedial.sort((a, b) => a.skor - b.skor);
  pengayaan.sort((a, b) => b.skor - a.skor);

  const rataRata = count > 0 ? Math.round((sum / count) * 10) / 10 : 0;
  const jumlahTuntas = pengayaan.length + tuntas.length;
  const persentaseTuntas = count > 0 ? Math.round((jumlahTuntas / count) * 100) : 0;
  const tuntasKlasikal = persentaseTuntas >= 75;

  const rekomendasiTindakLanjut = tuntasKlasikal
    ? `Ketuntasan klasikal tercapai (${persentaseTuntas}%). Berikan bimbingan remedial kepada ${remedial.length} murid dan proyek pengayaan kepada ${pengayaan.length} murid.`
    : `Ketuntasan klasikal baru ${persentaseTuntas}% (< 75%). Disarankan pembelajaran ulang/review TP sebelum asesmen ulang bagi ${remedial.length} murid.`;

  return {
    rataRata,
    tertinggi: count > 0 ? max : 0,
    terendah: count > 0 ? min : 0,
    persentaseTuntas,
    batasPengayaan,
    tuntasKlasikal,
    rekomendasiTindakLanjut,
    pengayaan,
    tuntas,
    remedial,
  };
}

/**
 * Menghitung ringkasan leger nilai rapor satu kelas dan menandai mapel di bawah batas KKTP.
 */
export function calculateLegerSummary(
  rows: LegerRow[],
  mapelList: string[],
  kktp: number
) {
  const computed = rows.map((row) => {
    const values = mapelList.map((m) => Number(row.nilaiPerMapel[m] ?? 0));
    const total = values.reduce((a, b) => a + b, 0);
    const rataRata = mapelList.length > 0 ? Math.round((total / mapelList.length) * 10) / 10 : 0;
    const diBawahBatas = mapelList.filter((m) => (row.nilaiPerMapel[m] ?? 0) < kktp);

    return {
      ...row,
      total,
      rataRata,
      diBawahBatas,
    };
  });

  const sorted = [...computed].sort((a, b) => b.rataRata - a.rataRata);
  const rankMap = new Map<string, number>();
  sorted.forEach((item, idx) => rankMap.set(item.muridId, idx + 1));

  return computed.map((item) => ({
    ...item,
    peringkat: rankMap.get(item.muridId) || 1,
  }));
}

/**
 * Menghitung tingkat kesukaran (P), daya pembeda (D), dan efektivitas pengecoh butir soal.
 */
export function calculateItemAnalysis(item: ButirSoalItem) {
  const totalAtas = Math.max(1, item.jumlahAtas);
  const totalBawah = Math.max(1, item.jumlahBawah);
  const totalMurid = totalAtas + totalBawah;

  const P = Math.round(((item.benarAtas + item.benarBawah) / totalMurid) * 100) / 100;
  const D = Math.round((item.benarAtas / totalAtas - item.benarBawah / totalBawah) * 100) / 100;

  let kategoriKesukaran = 'Sedang';
  if (P > 0.7) kategoriKesukaran = 'Mudah';
  else if (P < 0.3) kategoriKesukaran = 'Sukar';

  let kategoriDayaPembeda = 'Cukup';
  if (D >= 0.4) kategoriDayaPembeda = 'Baik Sekali';
  else if (D >= 0.3) kategoriDayaPembeda = 'Baik';
  else if (D < 0.2) kategoriDayaPembeda = 'Perlu Revisi';

  const totalRespon = Object.values(item.opsiCounts).reduce((a, b) => a + b, 0) || 1;
  const pengecohBerfungsi = (['A', 'B', 'C', 'D'] as const)
    .filter((opsi) => opsi !== item.kunciJawaban)
    .filter((opsi) => item.opsiCounts[opsi] / totalRespon >= 0.05).length;

  return {
    P,
    D,
    kategoriKesukaran,
    kategoriDayaPembeda,
    pengecohLabel: `${pengecohBerfungsi}/3 pengecoh aktif`,
  };
}

/**
 * Generator narasi catatan wali kelas otomatis berbasis data kehadiran, nilai, dan catatan perkembangan murid.
 */
export function generateWaliKelasNarrative(
  murid: Murid,
  record: WaliKelasRecord | undefined,
  attendance: MuridAttendanceSummary | undefined,
  rataRataNilai: number | null
): string {
  const namaDepan = murid.nama.split(' ').slice(0, 3).join(' ');
  const hadirPct = attendance?.persentaseHadir ?? 100;
  const alpha = attendance?.A ?? 0;

  const pembuka =
    hadirPct >= 95
      ? `${namaDepan} menunjukkan kedisiplinan dan kehadiran yang sangat baik di kelas (${hadirPct}%).`
      : hadirPct >= 85
      ? `${namaDepan} mengikuti pembelajaran dengan cukup baik (${hadirPct}% kehadiran).`
      : `${namaDepan} perlu meningkatkan kedisiplinan kehadiran di sekolah (kehadiran ${hadirPct}%, tanpa keterangan ${alpha} kali).`;

  const akademik =
    rataRataNilai === null
      ? ''
      : rataRataNilai >= 88
      ? ` Capaian akademik sangat memuaskan dengan rata-rata ${rataRataNilai}.`
      : rataRataNilai >= 75
      ? ` Perkembangan akademik tergolong baik dan stabil (rata-rata ${rataRataNilai}).`
      : ` Perlu pendampingan belajar lebih intensif agar capaian akademik (rata-rata ${rataRataNilai}) dapat melampaui batas ketuntasan.`;

  const prestasiStr =
    record?.prestasi && record.prestasi !== '-'
      ? ` Terus pertahankan prestasi pada bidang ${record.prestasi}.`
      : '';

  const catatanStr = record?.catatanPerkembangan
    ? ` ${record.catatanPerkembangan}`
    : '';

  return `${pembuka}${akademik}${prestasiStr}${catatanStr}`.trim();
}

/**
 * Menghitung ringkasan pemasukan, pengeluaran, dan saldo akhir Kas Kelas.
 */
export function calculateKasSummary(transaksi: KasTransaksi[]) {
  let totalMasuk = 0;
  let totalKeluar = 0;

  transaksi.forEach((t) => {
    const nominal = Number(t.nominal) || 0;
    if (t.jenis === 'masuk') totalMasuk += nominal;
    else totalKeluar += nominal;
  });

  return {
    totalMasuk,
    totalKeluar,
    saldoAkhir: totalMasuk - totalKeluar,
  };
}
