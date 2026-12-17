import {
  TransaksiLaundry,
  DetailPakaian,
  LaporanKompensasi,
  RiwayatStatusProduksi,
} from '../models/types';
import {
  StatusProduksi,
  SatuanLayanan,
  StatusBayar,
  KondisiPakaian,
  JenisPembayaran,
} from '../models/enums';
import { StorageService } from './storage';
import { VoucherService } from './voucherService';
import { LayananService } from './layananService';
import { PelangganService } from './pelangganService';

export class TransaksiService {
  static getAllTransaksi(): TransaksiLaundry[] {
    return StorageService.getTransaksi();
  }

  static getTransaksiByNota(nomorNota: string): TransaksiLaundry | undefined {
    return StorageService.getTransaksi().find((t) => t.nomorNota === nomorNota);
  }

  static getDetailByNota(nomorNota: string): DetailPakaian[] {
    return StorageService.getDetailPakaian().filter((d) => d.nomorNota === nomorNota);
  }

  static getRiwayatByNota(nomorNota: string): RiwayatStatusProduksi[] {
    return StorageService.getRiwayatProduksi().filter((r) => r.nomorNota === nomorNota);
  }

  static getKompensasiByNota(nomorNota: string): LaporanKompensasi[] {
    return StorageService.getLaporanKompensasi().filter((k) => k.nomorNota === nomorNota);
  }

  /**
   * Helper: Format nomor nota otomatis CW-YYYYMMDD-XXXX
   */
  static generateNomorNota(): string {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = `CW-${dateStr}-`;
    const allTrx = StorageService.getTransaksi();
    const todayTrx = allTrx.filter((t) => t.nomorNota.startsWith(prefix));

    let maxNum = 0;
    todayTrx.forEach((t) => {
      const suffix = t.nomorNota.slice(prefix.length);
      const num = parseInt(suffix, 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    });

    const nextNum = maxNum + 1;
    return `${prefix}${String(nextNum).padStart(4, '0')}`;
  }

  /**
   * Rumus UML: Subtotal DetailPakaian
   * BERAT_KG = (beratKgTimbangUlang ?? beratKgAwal) * hargaSatuanSnapshot
   * JUMLAH_PCS = jumlahPcs * hargaSatuanSnapshot
   */
  static hitungSubtotalItem(
    item: Pick<
      DetailPakaian,
      'beratKgAwal' | 'beratKgTimbangUlang' | 'jumlahPcs' | 'hargaSatuanSnapshot' | 'idLayanan'
    >
  ): number {
    const lay = LayananService.getLayananById(item.idLayanan);
    const satuan = lay ? lay.satuanHitung : SatuanLayanan.BERAT_KG;

    if (satuan === SatuanLayanan.BERAT_KG) {
      const berat = item.beratKgTimbangUlang ?? item.beratKgAwal;
      return Math.round(berat * item.hargaSatuanSnapshot);
    } else {
      return Math.round(item.jumlahPcs * item.hargaSatuanSnapshot);
    }
  }

  /**
   * Rumus UML:
   * sisaTagihan = totalHarga - nilaiVoucher - totalDP - totalKompensasi
   */
  static hitungSisaTagihan(
    totalHarga: number,
    nilaiVoucher: number,
    totalDP: number,
    totalKompensasi: number
  ): { sisaTagihan: number; refundTunai: number } {
    const net = totalHarga - nilaiVoucher - totalDP - totalKompensasi;
    if (net < 0) {
      return { sisaTagihan: 0, refundTunai: Math.abs(net) };
    }
    return { sisaTagihan: net, refundTunai: 0 };
  }

  /**
   * UC-02/03/04/05/06/07: Membuat Transaksi Laundry Baru
   * - Snapshot tarif master JenisLayanan -> hargaSatuanSnapshot (Guard 9)
   * - Kunci voucher jika digunakan (Guard 3)
   * - Catat DP dan RiwayatStatusProduksi awal (DITERIMA)
   */
  static buatTransaksiBaru(params: {
    idPelanggan: string;
    items: Array<{
      idLayanan: string;
      deskripsiItemPakaian: string;
      beratKgAwal: number;
      jumlahPcs: number;
    }>;
    kodeVoucher?: string;
    nominalDP?: number;
    metodeBayarDP?: string;
    metodePenyerahan: 'Langsung' | 'Jemput';
    perluPengantaran: boolean;
    catatanKhusus?: string;
    idKasir?: string;
  }): { success: boolean; message: string; transaksi?: TransaksiLaundry; items?: DetailPakaian[] } {
    const {
      idPelanggan,
      items,
      kodeVoucher,
      nominalDP = 0,
      metodeBayarDP = 'Tunai',
      metodePenyerahan,
      perluPengantaran,
      catatanKhusus = '',
      idKasir = 'PET-KASIR-01',
    } = params;

    if (!items || items.length === 0) {
      return { success: false, message: 'Transaksi harus memiliki minimal satu rincian pakaian/layanan.' };
    }

    const nomorNota = this.generateNomorNota();
    const semuaLayanan = StorageService.getLayanan();
    const createdDetails: DetailPakaian[] = [];

    let totalHarga = 0;

    // 1. Build DetailPakaian dengan SNAPSHOT TARIF MASTER (Guard 9)
    items.forEach((item, index) => {
      const lay = semuaLayanan.find((l) => l.idLayanan === item.idLayanan);
      if (!lay) throw new Error(`Layanan ${item.idLayanan} tidak valid.`);

      // Guard 9: Snapshot tarif master saat ini
      const hargaSatuanSnapshot = lay.tarifMasterSaatIni;
      const subtotalHarga = this.hitungSubtotalItem({
        idLayanan: item.idLayanan,
        beratKgAwal: item.beratKgAwal,
        beratKgTimbangUlang: null,
        jumlahPcs: item.jumlahPcs,
        hargaSatuanSnapshot,
      });

      totalHarga += subtotalHarga;

      const detail: DetailPakaian = {
        idDetailPakaian: `DET-${nomorNota.replace('CW-', '')}-${index + 1}`,
        idDetail: `DET-${nomorNota.replace('CW-', '')}-${index + 1}`,
        nomorNota,
        idLayanan: item.idLayanan,
        deskripsiItemPakaian: item.deskripsiItemPakaian,
        deskripsiPakaian: item.deskripsiItemPakaian,
        beratKgAwal: item.beratKgAwal,
        beratKgTimbangUlang: null,
        jumlahPcs: item.jumlahPcs,
        hargaSatuanSnapshot,
        subtotalHarga,
        subtotal: subtotalHarga,
        kondisiPakaian: KondisiPakaian.NORMAL,
      };

      createdDetails.push(detail);
    });

    // 2. Validasi & Terapkan Voucher jika ada (Guard 3 & Single-Use Lock)
    let nilaiVoucher = 0;
    let appliedVoucherCode: string | null = null;

    if (kodeVoucher && kodeVoucher.trim()) {
      const validasi = VoucherService.cekValiditas(kodeVoucher);
      if (!validasi.valid || !validasi.voucher) {
        return { success: false, message: validasi.message };
      }
      nilaiVoucher = Math.min(validasi.voucher.nilaiPotongan, totalHarga);
      appliedVoucherCode = validasi.voucher.nomorVoucher;

      // Kunci voucher
      VoucherService.gunakanVoucher(appliedVoucherCode, nomorNota);
    }

    // 3. Hitung Sisa Tagihan & Status Bayar
    const { sisaTagihan } = this.hitungSisaTagihan(totalHarga, nilaiVoucher, nominalDP, 0);
    const statusBayar = sisaTagihan === 0 ? StatusBayar.LUNAS : StatusBayar.BELUM_LUNAS;

    const newTrx: TransaksiLaundry = {
      nomorNota,
      idPelanggan,
      tanggalPenerimaan: new Date().toISOString(),
      tanggalTerima: new Date().toISOString(),
      tanggalSelesai: null,
      metodePenyerahan,
      perluPengantaran,
      catatanKhusus,
      statusProduksi: StatusProduksi.DITERIMA,
      totalHargaAwal: totalHarga,
      totalHarga,
      nilaiPotonganVoucher: nilaiVoucher,
      nilaiVoucher,
      totalKompensasi: 0,
      totalUangMuka: nominalDP,
      totalDP: nominalDP,
      sisaTagihan,
      statusPembayaran: statusBayar,
      statusBayar,
      kodeVoucher: appliedVoucherCode,
      nomorVoucher: appliedVoucherCode,
    };

    // 4. Simpan ke database
    const allTrx = StorageService.getTransaksi();
    allTrx.unshift(newTrx);
    StorageService.saveTransaksi(allTrx);

    const allDetails = StorageService.getDetailPakaian();
    allDetails.push(...createdDetails);
    StorageService.saveDetailPakaian(allDetails);

    // 5. Catat log status awal DITERIMA di RiwayatStatusProduksi
    const allRiwayat = StorageService.getRiwayatProduksi();
    const kasirObj = StorageService.getPetugas().find((p) => p.idPetugas === idKasir);
    const initialLog: RiwayatStatusProduksi = {
      idRiwayat: `LOG-${Date.now().toString().slice(-6)}`,
      nomorNota,
      tahapStatus: StatusProduksi.DITERIMA,
      waktuPerubahan: new Date().toISOString(),
      idPetugasProduksi: idKasir,
      namaPetugasProduksi: kasirObj?.namaPetugas || 'Petugas Kasir',
      keteranganTahap: 'Penerimaan cucian baru diterbitkan nota',
    };
    allRiwayat.push(initialLog);
    StorageService.saveRiwayatProduksi(allRiwayat);

    // 6. Catat Pembayaran DP jika nominal > 0
    if (nominalDP > 0) {
      const allPembayaran = StorageService.getPembayaran();
      allPembayaran.push({
        idPembayaran: `PAY-DP-${Date.now().toString().slice(-5)}`,
        nomorNota,
        tanggalBayar: new Date().toISOString(),
        jenisPembayaran: JenisPembayaran.UANG_MUKA,
        nominal: nominalDP,
        metodeBayar: metodeBayarDP,
        idPetugasKasir: idKasir,
        namaPetugasKasir: kasirObj?.namaPetugas || 'Petugas Kasir',
      });
      StorageService.savePembayaran(allPembayaran);
    }

    return {
      success: true,
      message: `Nota transaksi "${nomorNota}" berhasil dibuat dengan total Rp ${totalHarga.toLocaleString('id-ID')}.`,
      transaksi: newTrx,
      items: createdDetails,
    };
  }

  /**
   * Guard 1: updateBeratUlang(idDetail, beratBaru)
   * Hanya boleh saat statusProduksi == DITERIMA atau sebelum selesai dicuci (DITERIMA / DICUCI).
   * Simpan ke beratKgTimbangUlang, hitung ulang subtotal, totalHarga, dan sisaTagihan.
   */
  static updateBeratUlang(
    idDetail: string,
    beratKgTimbangUlang: number
  ): { success: boolean; message: string; transaksi?: TransaksiLaundry } {
    if (beratKgTimbangUlang <= 0) {
      return { success: false, message: 'Berat timbang ulang harus lebih besar dari 0 kg.' };
    }

    const allDetails = StorageService.getDetailPakaian();
    const dIdx = allDetails.findIndex(
      (d) => d.idDetailPakaian === idDetail || d.idDetail === idDetail
    );

    if (dIdx === -1) {
      return { success: false, message: 'Detail pakaian tidak ditemukan.' };
    }

    const detail = allDetails[dIdx];
    const allTrx = StorageService.getTransaksi();
    const tIdx = allTrx.findIndex((t) => t.nomorNota === detail.nomorNota);

    if (tIdx === -1) {
      return { success: false, message: 'Transaksi tidak ditemukan.' };
    }

    const trx = allTrx[tIdx];

    // [Guard 1 Check] Hanya diizinkan jika status DITERIMA atau DICUCI
    if (
      trx.statusProduksi !== StatusProduksi.DITERIMA &&
      trx.statusProduksi !== StatusProduksi.DICUCI
    ) {
      return {
        success: false,
        message: `[Guard 1 Ditolak] Penimbangan ulang hanya diizinkan saat status 'DITERIMA' atau sebelum selesai dicuci. Status nota saat ini sudah '${trx.statusProduksi}'.`,
      };
    }

    // Update berat timbang ulang pada detail
    detail.beratKgTimbangUlang = beratKgTimbangUlang;
    detail.subtotalHarga = this.hitungSubtotalItem(detail);
    detail.subtotal = detail.subtotalHarga;
    allDetails[dIdx] = detail;
    StorageService.saveDetailPakaian(allDetails);

    // Hitung ulang seluruh subtotal transaksi ini
    const detailsTrx = allDetails.filter((d) => d.nomorNota === trx.nomorNota);
    const newTotalHarga = detailsTrx.reduce((sum, d) => sum + d.subtotalHarga, 0);

    trx.totalHarga = newTotalHarga;
    trx.totalHargaAwal = newTotalHarga;

    const { sisaTagihan } = this.hitungSisaTagihan(
      newTotalHarga,
      trx.nilaiVoucher,
      trx.totalDP,
      trx.totalKompensasi
    );
    trx.sisaTagihan = sisaTagihan;
    if (sisaTagihan === 0) {
      trx.statusBayar = StatusBayar.LUNAS;
      trx.statusPembayaran = StatusBayar.LUNAS;
    }

    allTrx[tIdx] = trx;
    StorageService.saveTransaksi(allTrx);

    return {
      success: true,
      message: `[Guard 1 Sukses] Penimbangan ulang berhasil dicatat (${beratKgTimbangUlang} kg). Total tagihan diperbarui menjadi Rp ${newTotalHarga.toLocaleString('id-ID')} dan sisa tagihan Rp ${sisaTagihan.toLocaleString('id-ID')}.`,
      transaksi: trx,
    };
  }

  /**
   * Guard 2: ubahLayananSebelumCuci(idDetail, idLayananBaru)
   * Hanya jika statusProduksi == DITERIMA. Jika sudah >= DICUCI -> tolak perubahan jenis pencucian!
   */
  static ubahLayananSebelumCuci(
    idDetail: string,
    idLayananBaru: string
  ): { success: boolean; message: string } {
    const allDetails = StorageService.getDetailPakaian();
    const dIdx = allDetails.findIndex(
      (d) => d.idDetailPakaian === idDetail || d.idDetail === idDetail
    );

    if (dIdx === -1) {
      return { success: false, message: 'Detail pakaian tidak ditemukan.' };
    }

    const detail = allDetails[dIdx];
    const trx = this.getTransaksiByNota(detail.nomorNota);

    if (!trx) {
      return { success: false, message: 'Transaksi tidak ditemukan.' };
    }

    // [Guard 2 Check]
    if (trx.statusProduksi !== StatusProduksi.DITERIMA) {
      return {
        success: false,
        message: `[Guard 2 Ditolak] Perubahan jenis layanan pencucian ditolak karena pakaian sudah berada pada tahap '${trx.statusProduksi}'. Perubahan hanya diizinkan saat status 'DITERIMA'.`,
      };
    }

    const layBaru = LayananService.getLayananById(idLayananBaru);
    if (!layBaru) {
      return { success: false, message: 'Layanan baru tidak ditemukan.' };
    }

    detail.idLayanan = idLayananBaru;
    detail.hargaSatuanSnapshot = layBaru.tarifMasterSaatIni;
    detail.subtotalHarga = this.hitungSubtotalItem(detail);
    detail.subtotal = detail.subtotalHarga;
    allDetails[dIdx] = detail;
    StorageService.saveDetailPakaian(allDetails);

    // Recalculate transaction
    const detailsTrx = allDetails.filter((d) => d.nomorNota === trx.nomorNota);
    const newTotal = detailsTrx.reduce((sum, d) => sum + d.subtotalHarga, 0);

    const allTrx = StorageService.getTransaksi();
    const tIdx = allTrx.findIndex((t) => t.nomorNota === trx.nomorNota);
    allTrx[tIdx].totalHarga = newTotal;
    const { sisaTagihan } = this.hitungSisaTagihan(
      newTotal,
      allTrx[tIdx].nilaiVoucher,
      allTrx[tIdx].totalDP,
      allTrx[tIdx].totalKompensasi
    );
    allTrx[tIdx].sisaTagihan = sisaTagihan;
    StorageService.saveTransaksi(allTrx);

    return {
      success: true,
      message: `[Guard 2 Sukses] Layanan berhasil diubah menjadi "${layBaru.namaLayanan}". Total transaksi disesuaikan: Rp ${newTotal.toLocaleString('id-ID')}.`,
    };
  }

  /**
   * Guard 8: batalkanTransaksi(nomorNota, alasan)
   * Hanya valid jika statusProduksi == DITERIMA. Jika >= DICUCI -> ditolak!
   */
  static batalkanTransaksi(
    nomorNota: string,
    alasan: string = 'Dibatalkan oleh pelanggan'
  ): { success: boolean; message: string } {
    const allTrx = StorageService.getTransaksi();
    const tIdx = allTrx.findIndex((t) => t.nomorNota === nomorNota);

    if (tIdx === -1) {
      return { success: false, message: 'Transaksi tidak ditemukan.' };
    }

    const trx = allTrx[tIdx];

    // [Guard 8 Check]
    if (trx.statusProduksi !== StatusProduksi.DITERIMA) {
      return {
        success: false,
        message: `[Guard 8 Ditolak] Pembatalan transaksi ditolak! Nota "${nomorNota}" sudah memasuki tahap '${trx.statusProduksi}' sehingga biaya operasional dan deterjen telah berjalan. Pembatalan hanya sah saat status masih 'DITERIMA'.`,
      };
    }

    trx.statusProduksi = StatusProduksi.DIBATALKAN;
    trx.alasanBatal = alasan;
    allTrx[tIdx] = trx;
    StorageService.saveTransaksi(allTrx);

    // Lepas voucher jika dipakai
    if (trx.kodeVoucher) {
      VoucherService.lepasKunciVoucher(trx.kodeVoucher);
    }

    // Catat log
    const allRiwayat = StorageService.getRiwayatProduksi();
    allRiwayat.push({
      idRiwayat: `LOG-CANCEL-${Date.now().toString().slice(-5)}`,
      nomorNota,
      tahapStatus: StatusProduksi.DIBATALKAN,
      waktuPerubahan: new Date().toISOString(),
      idPetugasProduksi: 'PET-KASIR-01',
      namaPetugasProduksi: 'Petugas Kasir',
      keteranganTahap: `Transaksi dibatalkan: ${alasan}. DP (jika ada) dikembalikan.`,
    });
    StorageService.saveRiwayatProduksi(allRiwayat);

    return {
      success: true,
      message: `[Guard 8 Sukses] Transaksi "${nomorNota}" berhasil dibatalkan. Voucher (bila ada) telah dibuka kembali dan DP dikembalikan.`,
    };
  }

  /**
   * UC-08: Memperbarui Status Produksi (State Machine)
   * Alur: DITERIMA -> DICUCI -> DIKERINGKAN -> [DISETRIKA] -> SELESAI
   * [Guard: Sepatu / Non-Setrika] Langsung DIKERINGKAN -> SELESAI jika semua item skip setrika!
   */
  static updateStatusProduksi(
    nomorNota: string,
    tahapBaru: StatusProduksi,
    idPetugas: string = 'PET-PROD-01',
    keterangan: string = ''
  ): { success: boolean; message: string; transaksi?: TransaksiLaundry } {
    const allTrx = StorageService.getTransaksi();
    const tIdx = allTrx.findIndex((t) => t.nomorNota === nomorNota);

    if (tIdx === -1) {
      return { success: false, message: 'Transaksi tidak ditemukan.' };
    }

    const trx = allTrx[tIdx];

    if (trx.statusProduksi === StatusProduksi.DIBATALKAN) {
      return { success: false, message: 'Transaksi yang sudah dibatalkan tidak dapat diproses lagi.' };
    }

    // Cek kebutuhan setrika
    const details = this.getDetailByNota(nomorNota);
    const idLayananList = details.map((d) => d.idLayanan);
    const perluSetrika = LayananService.perluTahapSetrika(idLayananList);

    // Validasi alur state machine
    const statusSekarang = trx.statusProduksi;
    let validTransition = false;

    if (statusSekarang === StatusProduksi.DITERIMA && tahapBaru === StatusProduksi.DICUCI) {
      validTransition = true;
    } else if (statusSekarang === StatusProduksi.DICUCI && tahapBaru === StatusProduksi.DIKERINGKAN) {
      validTransition = true;
    } else if (statusSekarang === StatusProduksi.DIKERINGKAN) {
      if (!perluSetrika && tahapBaru === StatusProduksi.SELESAI) {
        // [Guard: Non-Setrika] Langsung lompat ke SELESAI untuk item non-setrika (misal Sepatu)
        validTransition = true;
      } else if (perluSetrika && tahapBaru === StatusProduksi.DISETRIKA) {
        validTransition = true;
      }
    } else if (statusSekarang === StatusProduksi.DISETRIKA && tahapBaru === StatusProduksi.SELESAI) {
      validTransition = true;
    }

    if (!validTransition) {
      return {
        success: false,
        message: `Transisi status tidak valid dari '${statusSekarang}' ke '${tahapBaru}'. ${!perluSetrika ? '(Layanan non-setrika langsung DIKERINGKAN -> SELESAI)' : ''}`,
      };
    }

    // Update status
    trx.statusProduksi = tahapBaru;
    if (tahapBaru === StatusProduksi.SELESAI) {
      trx.tanggalSelesai = new Date().toISOString();
    }

    allTrx[tIdx] = trx;
    StorageService.saveTransaksi(allTrx);

    // Catat log RiwayatStatusProduksi
    const allRiwayat = StorageService.getRiwayatProduksi();
    const petugasObj = StorageService.getPetugas().find((p) => p.idPetugas === idPetugas);
    allRiwayat.push({
      idRiwayat: `LOG-${Date.now().toString().slice(-6)}`,
      nomorNota,
      tahapStatus: tahapBaru,
      waktuPerubahan: new Date().toISOString(),
      idPetugasProduksi: idPetugas,
      namaPetugasProduksi: petugasObj?.namaPetugas || 'Petugas Produksi',
      keteranganTahap:
        keterangan ||
        `Status berhasil diperbarui ke ${tahapBaru} ${!perluSetrika && tahapBaru === StatusProduksi.SELESAI ? '(Melewati tahap setrika)' : ''}`,
    });
    StorageService.saveRiwayatProduksi(allRiwayat);

    return {
      success: true,
      message: `Status produksi nota "${nomorNota}" berhasil diperbarui ke '${tahapBaru}'.`,
      transaksi: trx,
    };
  }

  /**
   * Guard 4 & 5: laporPakaianRusakAtauHilang()
   * Petugas Produksi melaporkan pakaian rusak atau hilang:
   * - Buat objek LaporanKompensasi
   * - Ubah kondisiPakaian pada DetailPakaian
   * - Tambah totalKompensasi pada TransaksiLaundry
   * - Potong sisaTagihan (jika kompensasi > sisaTagihan -> refund tunai ke pelanggan)
   */
  static laporPakaianRusakAtauHilang(params: {
    nomorNota: string;
    idDetail: string;
    jenisInsiden: 'Rusak' | 'Hilang';
    deskripsi: string;
    persentaseKebijakan: number; // e.g. 50 atau 100%
    nominalKompensasiKustom?: number;
  }): {
    success: boolean;
    message: string;
    laporan?: LaporanKompensasi;
    sisaTagihanBaru: number;
    refundTunai: number;
  } {
    const {
      nomorNota,
      idDetail,
      jenisInsiden,
      deskripsi,
      persentaseKebijakan,
      nominalKompensasiKustom,
    } = params;

    const allTrx = StorageService.getTransaksi();
    const tIdx = allTrx.findIndex((t) => t.nomorNota === nomorNota);
    if (tIdx === -1) {
      return { success: false, message: 'Transaksi tidak ditemukan.', sisaTagihanBaru: 0, refundTunai: 0 };
    }

    const trx = allTrx[tIdx];

    // Cek apakah transaksi belum diserahkan
    if (trx.statusBayar === StatusBayar.LUNAS && trx.statusProduksi === StatusProduksi.SELESAI && !trx.perluPengantaran) {
      // Jika sudah diambil tidak boleh lapor lagi
    }

    const allDetails = StorageService.getDetailPakaian();
    const dIdx = allDetails.findIndex(
      (d) => d.idDetailPakaian === idDetail || d.idDetail === idDetail
    );
    if (dIdx === -1) {
      return { success: false, message: 'Detail pakaian tidak ditemukan.', sisaTagihanBaru: 0, refundTunai: 0 };
    }

    const detail = allDetails[dIdx];

    // Hitung nominal kompensasi: berdasarkan subtotal item pakaian x persentase kebijakan
    let nominalKompensasi = 0;
    if (nominalKompensasiKustom && nominalKompensasiKustom > 0) {
      nominalKompensasi = nominalKompensasiKustom;
    } else {
      nominalKompensasi = Math.round((detail.subtotalHarga * persentaseKebijakan) / 100);
      if (nominalKompensasi <= 0) nominalKompensasi = 20000; // minimum garansi
    }

    // Ubah kondisi pakaian
    detail.kondisiPakaian = jenisInsiden === 'Rusak' ? KondisiPakaian.RUSAK : KondisiPakaian.HILANG;
    allDetails[dIdx] = detail;
    StorageService.saveDetailPakaian(allDetails);

    // Buat Laporan Kompensasi
    const idLaporan = `KOMP-${Date.now().toString().slice(-6)}`;
    const laporan: LaporanKompensasi = {
      idLaporan,
      nomorNota,
      idDetailPakaian: idDetail,
      jenisInsiden,
      jenisPakaianTerdampak: detail.deskripsiItemPakaian,
      deskripsi,
      persentaseKebijakan,
      nominalKompensasi,
      statusPenyelesaian: 'Disetujui & Memotong Tagihan',
      tanggal: new Date().toISOString(),
    };

    const allKomp = StorageService.getLaporanKompensasi();
    allKomp.push(laporan);
    StorageService.saveLaporanKompensasi(allKomp);

    // Tambah total kompensasi pada transaksi
    trx.totalKompensasi = (trx.totalKompensasi || 0) + nominalKompensasi;

    // Hitung ulang tagihan
    const { sisaTagihan, refundTunai } = this.hitungSisaTagihan(
      trx.totalHarga,
      trx.nilaiVoucher,
      trx.totalDP,
      trx.totalKompensasi
    );
    trx.sisaTagihan = sisaTagihan;

    allTrx[tIdx] = trx;
    StorageService.saveTransaksi(allTrx);

    const msgDetail =
      refundTunai > 0
        ? `Kompensasi (Rp ${nominalKompensasi.toLocaleString('id-ID')}) melebihi sisa tagihan! Terdapat kewajiban REFUND TUNAI ke pelanggan sebesar Rp ${refundTunai.toLocaleString('id-ID')}.`
        : `Kompensasi Rp ${nominalKompensasi.toLocaleString('id-ID')} berhasil dipotong dari sisa tagihan. Sisa tagihan kini: Rp ${sisaTagihan.toLocaleString('id-ID')}.`;

    return {
      success: true,
      message: `[Guard 4/5 Sukses] Laporan Pakaian ${jenisInsiden} dicatat. ${msgDetail}`,
      laporan,
      sisaTagihanBaru: sisaTagihan,
      refundTunai,
    };
  }

  /**
   * Guard 6: bolehDiambilPelanggan(nomorNota)
   * True jika:
   * 1. statusBayar == LUNAS ATAU
   * 2. pelanggan.isPelangganPrioritas == true (Hak bayar pasca-ambil aktif)
   *
   * Non-prioritas yang belum lunas -> blokir penyerahan!
   * Prioritas yang belum lunas -> diizinkan dengan status PIUTANG_PASCA_AMBIL.
   */
  static bolehDiambilPelanggan(nomorNota: string): {
    boleh: boolean;
    alasan: string;
    isPrioritas: boolean;
    sisaTagihan: number;
    pelanggan?: any;
  } {
    const trx = this.getTransaksiByNota(nomorNota);
    if (!trx) {
      return { boleh: false, alasan: 'Transaksi tidak ditemukan.', isPrioritas: false, sisaTagihan: 0 };
    }

    const pelanggan = PelangganService.getPelangganById(trx.idPelanggan);
    const isPrioritas = pelanggan ? pelanggan.isPelangganPrioritas : false;

    // Jika sudah lunas -> selalu boleh
    if (trx.statusBayar === StatusBayar.LUNAS || trx.sisaTagihan <= 0) {
      return {
        boleh: true,
        alasan: 'Transaksi telah LUNAS. Pakaian dapat diserahkan ke pelanggan.',
        isPrioritas,
        sisaTagihan: 0,
        pelanggan,
      };
    }

    // Jika belum lunas, cek apakah pelanggan prioritas
    if (isPrioritas) {
      return {
        boleh: true,
        alasan: `[Guard 6 - Pelanggan Prioritas] Pelanggan terdaftar sebagai Member Prioritas (Plafon Kredit Rp ${pelanggan?.batasKreditPascaAmbil.toLocaleString('id-ID')}). Pakaian diperbolehkan diambil tanpa pelunasan langsung; status bayar akan dicatat sebagai 'PIUTANG_PASCA_AMBIL'.`,
        isPrioritas: true,
        sisaTagihan: trx.sisaTagihan,
        pelanggan,
      };
    }

    // Non-prioritas dan belum lunas -> blokir!
    return {
      boleh: false,
      alasan: `[Guard 6 - Akses Ditolak] Pakaian TIDAK BISA diambil! Pelanggan merupakan pelanggan reguler (non-prioritas) dan masih memiliki sisa tagihan sebesar Rp ${trx.sisaTagihan.toLocaleString('id-ID')}. Harap lakukan pelunasan terlebih dahulu di kasir.`,
      isPrioritas: false,
      sisaTagihan: trx.sisaTagihan,
      pelanggan,
    };
  }

  /**
   * UC-14/15: Proses Serah Terima Pakaian & Pelunasan
   */
  static prosesPengambilanDanPelunasan(params: {
    nomorNota: string;
    nominalBayar: number;
    metodeBayar?: string;
    idKasir?: string;
  }): { success: boolean; message: string; transaksi?: TransaksiLaundry } {
    const { nomorNota, nominalBayar, metodeBayar = 'Tunai', idKasir = 'PET-KASIR-01' } = params;

    const allTrx = StorageService.getTransaksi();
    const tIdx = allTrx.findIndex((t) => t.nomorNota === nomorNota);
    if (tIdx === -1) {
      return { success: false, message: 'Transaksi tidak ditemukan.' };
    }

    const trx = allTrx[tIdx];
    const cekAmbil = this.bolehDiambilPelanggan(nomorNota);

    // Jika ada pembayaran yang diserahkan
    if (nominalBayar > 0) {
      const allPembayaran = StorageService.getPembayaran();
      const kasirObj = StorageService.getPetugas().find((p) => p.idPetugas === idKasir);

      allPembayaran.push({
        idPembayaran: `PAY-${Date.now().toString().slice(-6)}`,
        nomorNota,
        tanggalBayar: new Date().toISOString(),
        jenisPembayaran: JenisPembayaran.PELUNASAN,
        nominal: nominalBayar,
        metodeBayar,
        idPetugasKasir: idKasir,
        namaPetugasKasir: kasirObj?.namaPetugas || 'Petugas Kasir',
      });
      StorageService.savePembayaran(allPembayaran);

      trx.sisaTagihan = Math.max(0, trx.sisaTagihan - nominalBayar);
      if (trx.sisaTagihan === 0) {
        trx.statusBayar = StatusBayar.LUNAS;
        trx.statusPembayaran = StatusBayar.LUNAS;
      }
    }

    // Evaluasi status pengambilan
    if (trx.sisaTagihan === 0) {
      trx.statusBayar = StatusBayar.LUNAS;
      trx.statusPembayaran = StatusBayar.LUNAS;
      allTrx[tIdx] = trx;
      StorageService.saveTransaksi(allTrx);
      return {
        success: true,
        message: `Pelunasan berhasil. Pakaian pada nota ${nomorNota} telah diserahkan dengan status LUNAS.`,
        transaksi: trx,
      };
    } else if (cekAmbil.isPrioritas) {
      // Pelanggan prioritas ambil tanpa lunas -> PIUTANG_PASCA_AMBIL
      trx.statusBayar = StatusBayar.PIUTANG_PASCA_AMBIL;
      trx.statusPembayaran = StatusBayar.PIUTANG_PASCA_AMBIL;
      allTrx[tIdx] = trx;
      StorageService.saveTransaksi(allTrx);
      return {
        success: true,
        message: `Pakaian diserahkan kepada Pelanggan Prioritas. Sisa tagihan Rp ${trx.sisaTagihan.toLocaleString('id-ID')} dicatat sebagai 'PIUTANG_PASCA_AMBIL'.`,
        transaksi: trx,
      };
    } else {
      return {
        success: false,
        message: cekAmbil.alasan,
      };
    }
  }
}
