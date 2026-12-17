import { StorageService } from '../src/services/storage';
import { TransaksiService } from '../src/services/transaksiService';
import { LayananService } from '../src/services/layananService';
import { VoucherService } from '../src/services/voucherService';
import { PengantaranService } from '../src/services/pengantaranService';
import { PelangganService } from '../src/services/pelangganService';
import { StatusProduksi, StatusBayar, StatusVoucher, StatusPengantaran, SesiPengantaran } from '../src/models/enums';

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`  ✅ [PASS] ${testName}`);
  } else {
    console.error(`  ❌ [FAIL] ${testName}`);
    process.exit(1);
  }
}

console.log('================================================================');
console.log('🚀 CLEANWASH AUTOMATED TEST SUITE: PEMODELAN UML & 9 GUARDS UTS');
console.log('Mahasiswa: RYDO DANI ALBARU SALMAN (NIM: 243107030019 / Kelas 3C)');
console.log('================================================================\n');

// Inisialisasi storage
StorageService.initStorage(true);

// -------------------------------------------------------------------------
// SKENARIO A: SEQUENCE DIAGRAM 3.6 (END-TO-END TRANSAKSI LENGKAP)
// -------------------------------------------------------------------------
console.log('--- [TEST 1] SKENARIO A: SEQUENCE DIAGRAM 3.6 END-TO-END ---');

// 1. Kasir buat nota: 4 kg Cuci Setrika (LAY-02: 8000) + 2 Sepatu (LAY-05: 40000)
// Total = (4 * 8000) + (2 * 40000) = 32000 + 80000 = 112000
const orderA = TransaksiService.buatTransaksiBaru({
  idPelanggan: 'PEL-03', // Ahmad Fauzi (Reguler / Non-prioritas)
  items: [
    {
      idLayanan: 'LAY-02', // Cuci Setrika Reguler
      deskripsiItemPakaian: 'Pakaian Harian Campur',
      beratKgAwal: 4,
      jumlahPcs: 0,
    },
    {
      idLayanan: 'LAY-05', // Sepatu (Non-setrika)
      deskripsiItemPakaian: 'Sepatu Sneaker Putih',
      beratKgAwal: 0,
      jumlahPcs: 2,
    },
  ],
  kodeVoucher: 'CWPROMO10', // Potongan 10.000
  nominalDP: 50000,
  metodeBayarDP: 'Tunai',
  metodePenyerahan: 'Langsung',
  perluPengantaran: false,
  catatanKhusus: 'Cuci hati-hati pada sepatu',
});

assert(orderA.success && Boolean(orderA.transaksi), 'Kasir berhasil menerbitkan nota transaksi baru');
const trxANomor = orderA.transaksi!.nomorNota;
assert(orderA.transaksi!.totalHarga === 112000, 'Total harga awal terhitung tepat Rp 112.000 (UC-04)');
assert(orderA.transaksi!.nilaiVoucher === 10000, 'Voucher CWPROMO10 berhasil memotong Rp 10.000 (UC-05)');
assert(orderA.transaksi!.totalDP === 50000, 'Uang muka (DP) tercatat Rp 50.000 (UC-07)');
// Sisa tagihan = 112000 - 10000 - 50000 = 52000
assert(orderA.transaksi!.sisaTagihan === 52000, 'Sisa tagihan awal terhitung Rp 52.000');
assert(orderA.transaksi!.statusProduksi === StatusProduksi.DITERIMA, 'Status awal produksi adalah DITERIMA');

// 2. Produksi ubah status bertahap
const stepWash = TransaksiService.updateStatusProduksi(trxANomor, StatusProduksi.DICUCI);
assert(stepWash.success, 'Produksi memproses status DITERIMA -> DICUCI');

const stepDry = TransaksiService.updateStatusProduksi(trxANomor, StatusProduksi.DIKERINGKAN);
assert(stepDry.success, 'Produksi memproses status DICUCI -> DIKERINGKAN');

// 3. Lapor Pakaian Rusak (Guard 5) pada item Cuci Setrika
const detailsA = TransaksiService.getDetailByNota(trxANomor);
const itemSetrika = detailsA.find((d) => d.idLayanan === 'LAY-02')!;
const laporRusak = TransaksiService.laporPakaianRusakAtauHilang({
  nomorNota: trxANomor,
  idDetail: itemSetrika.idDetailPakaian,
  jenisInsiden: 'Rusak',
  deskripsi: 'Kancing copot saat pencucian',
  persentaseKebijakan: 50, // 50% dari subtotal 32.000 = 16.000
});
assert(laporRusak.success, 'Laporan pakaian rusak berhasil dicatat (UC-10 / Guard 5)');
// Sisa tagihan sebelum kompensasi = 52.000, dikurangi 16.000 = 36.000
assert(laporRusak.sisaTagihanBaru === 36000, 'Sisa tagihan otomatis terpotong kompensasi menjadi Rp 36.000');

// Lanjut produksi ke DISETRIKA lalu SELESAI
const stepIron = TransaksiService.updateStatusProduksi(trxANomor, StatusProduksi.DISETRIKA);
assert(stepIron.success, 'Produksi memproses status DIKERINGKAN -> DISETRIKA');

const stepDone = TransaksiService.updateStatusProduksi(trxANomor, StatusProduksi.SELESAI);
assert(stepDone.success, 'Produksi memproses status DISETRIKA -> SELESAI');

// 4. Pengambilan & Pelunasan (Guard 6)
// Pelanggan Ahmad Fauzi adalah Non-Prioritas dan sisa tagihan masih 36.000
const checkAmbilAwal = TransaksiService.bolehDiambilPelanggan(trxANomor);
assert(checkAmbilAwal.boleh === false, 'Guard 6: Pelanggan non-prioritas yang belum lunas DITOLAK mengambil cucian');

// Pelunasan penuh sisa tagihan 36.000
const prosesAmbilLunas = TransaksiService.prosesPengambilanDanPelunasan({
  nomorNota: trxANomor,
  nominalBayar: 36000,
  metodeBayar: 'Tunai',
});
assert(prosesAmbilLunas.success, 'Pelunasan Rp 36.000 berhasil dan pakaian diserahkan');
assert(prosesAmbilLunas.transaksi?.statusBayar === StatusBayar.LUNAS, 'Status bayar nota kini LUNAS');
assert(prosesAmbilLunas.transaksi?.sisaTagihan === 0, 'Sisa tagihan kini Rp 0');

console.log('✅ Skenario A (Sequence Diagram 3.6) Selesai Sempurna!\n');


// -------------------------------------------------------------------------
// SKENARIO KHUSUS: SEPATU SKIP TAHAP SETRIKA (GUARD NON-SETRIKA)
// -------------------------------------------------------------------------
console.log('--- [TEST 2] SKENARIO KHUSUS: SEPATU SKIP TAHAP SETRIKA ---');

const orderSepatuOnly = TransaksiService.buatTransaksiBaru({
  idPelanggan: 'PEL-04',
  items: [
    {
      idLayanan: 'LAY-05', // Sepatu (melewatiTahapSetrika = false)
      deskripsiItemPakaian: 'Sepatu Kulit Formal',
      beratKgAwal: 0,
      jumlahPcs: 1,
    },
  ],
  metodePenyerahan: 'Langsung',
  perluPengantaran: false,
});
const noSepatu = orderSepatuOnly.transaksi!.nomorNota;
TransaksiService.updateStatusProduksi(noSepatu, StatusProduksi.DICUCI);
TransaksiService.updateStatusProduksi(noSepatu, StatusProduksi.DIKERINGKAN);

// Coba langsung lompat ke SELESAI dari DIKERINGKAN (Guard Non-Setrika)
const skipIronStep = TransaksiService.updateStatusProduksi(noSepatu, StatusProduksi.SELESAI);
assert(skipIronStep.success, 'Guard Non-Setrika: Transaksi Sepatu langsung transisi DIKERINGKAN -> SELESAI tanpa DISETRIKA');
console.log('✅ Skenario Non-Setrika Sepatu Berhasil!\n');


// -------------------------------------------------------------------------
// SKENARIO B: SEQUENCE DIAGRAM 3.7 (PENGANTARAN MULTI-PELANGGAN & RESCHEDULE)
// -------------------------------------------------------------------------
console.log('--- [TEST 3] SKENARIO B: SEQUENCE DIAGRAM 3.7 PENGANTARAN & RESCHEDULE ---');

// Buat 2 transaksi selesai yang meminta pengantaran
const orderKirim1 = TransaksiService.buatTransaksiBaru({
  idPelanggan: 'PEL-01', // Budi Santoso
  items: [{ idLayanan: 'LAY-01', deskripsiItemPakaian: 'Pakaian Katun', beratKgAwal: 3, jumlahPcs: 0 }],
  metodePenyerahan: 'Jemput',
  perluPengantaran: true,
});
const noKirim1 = orderKirim1.transaksi!.nomorNota;
TransaksiService.updateStatusProduksi(noKirim1, StatusProduksi.DICUCI);
TransaksiService.updateStatusProduksi(noKirim1, StatusProduksi.DIKERINGKAN);
TransaksiService.updateStatusProduksi(noKirim1, StatusProduksi.DISETRIKA);
TransaksiService.updateStatusProduksi(noKirim1, StatusProduksi.SELESAI);

const orderKirim2 = TransaksiService.buatTransaksiBaru({
  idPelanggan: 'PEL-06', // Maya Safitri
  items: [{ idLayanan: 'LAY-04', deskripsiItemPakaian: 'Bed Cover Queen', beratKgAwal: 0, jumlahPcs: 1 }],
  metodePenyerahan: 'Jemput',
  perluPengantaran: true,
});
const noKirim2 = orderKirim2.transaksi!.nomorNota;
TransaksiService.updateStatusProduksi(noKirim2, StatusProduksi.DICUCI);
TransaksiService.updateStatusProduksi(noKirim2, StatusProduksi.DIKERINGKAN);
TransaksiService.updateStatusProduksi(noKirim2, StatusProduksi.DISETRIKA);
TransaksiService.updateStatusProduksi(noKirim2, StatusProduksi.SELESAI);

// 1 Kurir membuat manifest dengan 2 nota pelanggan berbeda (Multiplicity 1 Kurir -> 1 Manifest -> 1..* DetailPengantaran)
const tripRes = PengantaranService.buatManifestTrip(
  '2026-11-18',
  SesiPengantaran.SORE,
  'PET-KURIR-01',
  'Kediri Kota Rute Gabungan',
  [noKirim1, noKirim2]
);
assert(tripRes.success, 'Kurir berhasil menerbitkan Manifest Trip multi-pelanggan (UC-11)');
const tripId = tripRes.pengantaran!.idPengantaran;

// Mulai perjalanan
const startTrip = PengantaranService.mulaiPerjalananKurir(tripId);
assert(startTrip.success, 'Kurir berangkat: status trip menjadi Berjalan & paket DALAM_PERJALANAN');

const detailsTrip = PengantaranService.getDetailByPengantaranId(tripId);
const itemKirim1 = detailsTrip.find((d) => d.nomorNota === noKirim1)!;
const itemKirim2 = detailsTrip.find((d) => d.nomorNota === noKirim2)!;

// Nota 1: Diterima oleh pelanggan
const resDiterima = PengantaranService.updateStatusAntar(
  itemKirim1.idDetailAntar,
  StatusPengantaran.DITERIMA,
  'Budi Santoso'
);
assert(resDiterima.success, 'Nota 1 berhasil diserahterimakan dan berstatus DITERIMA (UC-12)');

// Nota 2: Gagal karena rumah kosong (Guard 7 & UC-13)
const resGagal = PengantaranService.prosesGagalDanReschedule(
  itemKirim2.idDetailAntar,
  'Rumah kosong / tidak ada orang'
);
assert(resGagal.success, 'Guard 7: Pengantaran gagal diproses dan otomatis dibuat entri reschedule MENUNGGU');

// Verifikasi histori nota 2
const historyKirim2 = PengantaranService.getDetailByNota(noKirim2);
assert(historyKirim2.length === 2, 'Histori lama percobaan 1 tetap tersimpan (2 entri detail)');
assert(historyKirim2[0].statusPengantaran === StatusPengantaran.GAGAL, 'Entri pertama tercatat status GAGAL');
assert(historyKirim2[1].statusPengantaran === StatusPengantaran.MENUNGGU, 'Entri kedua tercatat status MENUNGGU untuk trip berikutnya');

console.log('✅ Skenario B (Sequence Diagram 3.7) Selesai Sempurna!\n');


// -------------------------------------------------------------------------
// SKENARIO C: UJI KESEMBILAN KONDISI KHUSUS (STATE GUARDS 1 s/d 9)
// -------------------------------------------------------------------------
console.log('--- [TEST 4] UJI LENGKAP 9 KONDISI KHUSUS GUARD UML ---');

// Guard 1: updateBeratUlang() hanya boleh saat DITERIMA / sebelum selesai dicuci
const orderG1 = TransaksiService.buatTransaksiBaru({
  idPelanggan: 'PEL-03',
  items: [{ idLayanan: 'LAY-01', deskripsiItemPakaian: 'Pakaian Berat', beratKgAwal: 5, jumlahPcs: 0 }],
  metodePenyerahan: 'Langsung',
  perluPengantaran: false,
});
const noG1 = orderG1.transaksi!.nomorNota;
const detG1 = TransaksiService.getDetailByNota(noG1)[0];
// Sukses saat DITERIMA
const timbangOk = TransaksiService.updateBeratUlang(detG1.idDetailPakaian, 6.5);
assert(timbangOk.success, 'Guard 1: Timbang ulang diizinkan saat status DITERIMA');
assert(timbangOk.transaksi?.totalHarga === 6.5 * 6000, 'Guard 1: Tagihan otomatis disesuaikan dengan berat baru');
// Maju ke DIKERINGKAN
TransaksiService.updateStatusProduksi(noG1, StatusProduksi.DICUCI);
TransaksiService.updateStatusProduksi(noG1, StatusProduksi.DIKERINGKAN);
// Ditolak saat DIKERINGKAN
const timbangReject = TransaksiService.updateBeratUlang(detG1.idDetailPakaian, 7);
assert(timbangReject.success === false, 'Guard 1: Timbang ulang DITOLAK saat status sudah DIKERINGKAN');

// Guard 2: ubahLayananSebelumCuci() ditolak jika sudah >= DICUCI
const ubahLayananReject = TransaksiService.ubahLayananSebelumCuci(detG1.idDetailPakaian, 'LAY-03');
assert(ubahLayananReject.success === false, 'Guard 2: Ubah layanan DITOLAK jika sudah >= DICUCI');

// Guard 3: Voucher Kedaluwarsa & Single Use Lock
const voucherExpiredCheck = VoucherService.cekValiditas('CWEXPIRED5');
assert(voucherExpiredCheck.valid === false, 'Guard 3: Voucher kedaluwarsa CWEXPIRED5 otomatis DITOLAK');

const voucherUsedCheck = VoucherService.cekValiditas('CWDISKON15'); // Sudah dipakai di nota seed
assert(voucherUsedCheck.valid === false, 'Guard 3 (Single-Use): Voucher yang sudah pernah digunakan DITOLAK untuk dipakai lagi');

// Guard 4: Pakaian Hilang
const orderG4 = TransaksiService.buatTransaksiBaru({
  idPelanggan: 'PEL-04',
  items: [{ idLayanan: 'LAY-01', deskripsiItemPakaian: 'Jaket Denim', beratKgAwal: 2, jumlahPcs: 0 }],
  metodePenyerahan: 'Langsung',
  perluPengantaran: false,
});
const noG4 = orderG4.transaksi!.nomorNota;
const detG4 = TransaksiService.getDetailByNota(noG4)[0];
TransaksiService.updateStatusProduksi(noG4, StatusProduksi.DICUCI);
const laporHilang = TransaksiService.laporPakaianRusakAtauHilang({
  nomorNota: noG4,
  idDetail: detG4.idDetailPakaian,
  jenisInsiden: 'Hilang',
  deskripsi: 'Hilang saat pencucian',
  persentaseKebijakan: 100,
});
assert(laporHilang.success, 'Guard 4: Laporan pakaian hilang berhasil dicatat dan memotong tagihan');

// Guard 6: Pelanggan Prioritas Ambil Belum Lunas -> PIUTANG_PASCA_AMBIL
const orderG6 = TransaksiService.buatTransaksiBaru({
  idPelanggan: 'PEL-01', // Budi Santoso (isPelangganPrioritas = true)
  items: [{ idLayanan: 'LAY-02', deskripsiItemPakaian: 'Batik Sutra', beratKgAwal: 3, jumlahPcs: 0 }],
  metodePenyerahan: 'Langsung',
  perluPengantaran: false,
});
const noG6 = orderG6.transaksi!.nomorNota;
TransaksiService.updateStatusProduksi(noG6, StatusProduksi.DICUCI);
TransaksiService.updateStatusProduksi(noG6, StatusProduksi.DIKERINGKAN);
TransaksiService.updateStatusProduksi(noG6, StatusProduksi.DISETRIKA);
TransaksiService.updateStatusProduksi(noG6, StatusProduksi.SELESAI);

const checkAmbilPrioritas = TransaksiService.bolehDiambilPelanggan(noG6);
assert(checkAmbilPrioritas.boleh === true && checkAmbilPrioritas.isPrioritas === true, 'Guard 6: Pelanggan prioritas DIIZINKAN mengambil pakaian meski belum lunas');

const serahPrioritas = TransaksiService.prosesPengambilanDanPelunasan({
  nomorNota: noG6,
  nominalBayar: 0, // Ambil dulu bayar nanti
});
assert(serahPrioritas.success, 'Serah terima prioritas berhasil');
assert(serahPrioritas.transaksi?.statusBayar === StatusBayar.PIUTANG_PASCA_AMBIL, 'Guard 6: Status pembayaran tercatat sebagai PIUTANG_PASCA_AMBIL');

// Guard 8: batalkanTransaksi() hanya boleh dari DITERIMA
const orderG8 = TransaksiService.buatTransaksiBaru({
  idPelanggan: 'PEL-03',
  items: [{ idLayanan: 'LAY-01', deskripsiItemPakaian: 'Pakaian Batal', beratKgAwal: 2, jumlahPcs: 0 }],
  metodePenyerahan: 'Langsung',
  perluPengantaran: false,
});
const noG8 = orderG8.transaksi!.nomorNota;
// Maju ke DICUCI
TransaksiService.updateStatusProduksi(noG8, StatusProduksi.DICUCI);
const batalDitolak = TransaksiService.batalkanTransaksi(noG8, 'Ingin batal');
assert(batalDitolak.success === false, 'Guard 8: Pembatalan transaksi DITOLAK karena status sudah DICUCI');

// Guard 9: Snapshot tarif master tidak mengubah nota lama
const orderG9 = TransaksiService.buatTransaksiBaru({
  idPelanggan: 'PEL-05',
  items: [{ idLayanan: 'LAY-01', deskripsiItemPakaian: 'Kemeja Snapshot', beratKgAwal: 4, jumlahPcs: 0 }],
  metodePenyerahan: 'Langsung',
  perluPengantaran: false,
});
const noG9 = orderG9.transaksi!.nomorNota;
const snapshotAwal = TransaksiService.getDetailByNota(noG9)[0].hargaSatuanSnapshot; // 6000

// Ubah tarif master LAY-01 menjadi 9000
LayananService.ubahTarifMaster('LAY-01', 9000);
const layMasterBaru = LayananService.getLayananById('LAY-01');
assert(layMasterBaru?.tarifMasterSaatIni === 9000, 'Tarif master LAY-01 berhasil diubah ke Rp 9.000');

// Periksa nota lama noG9: hargaSatuanSnapshot harus TETAP 6000
const detG9After = TransaksiService.getDetailByNota(noG9)[0];
assert(detG9After.hargaSatuanSnapshot === snapshotAwal, 'Guard 9: Snapshot tarif nota lama TETAP Rp 6.000 (tidak terpengaruh kenaikan master)');

console.log('✅ SELURUH 9 STATE GUARDS UML TERVERIFIKASI 100% SUKSES!\n');

console.log('================================================================');
console.log('🎉 SEMUA SKENARIO UJI BERHASIL TANPA ERROR (ALL TESTS PASSED!)');
console.log('================================================================');
