import { Voucher } from '../models/types';
import { StatusVoucher } from '../models/enums';
import { StorageService } from './storage';

export class VoucherService {
  /**
   * Mengambil seluruh data voucher
   */
  static getAllVoucher(): Voucher[] {
    return StorageService.getVoucher();
  }

  /**
   * Menemukan voucher berdasarkan nomor/kode
   */
  static getVoucherByNomor(nomorVoucher: string): Voucher | undefined {
    return StorageService.getVoucher().find(
      (v) => v.nomorVoucher.toUpperCase() === nomorVoucher.trim().toUpperCase()
    );
  }

  /**
   * Guard 3: cekValiditas(tanggalTransaksi)
   * Voucher ditolak jika statusPenggunaan != TERSEDIA atau tanggal > masaBerlakuSampai.
   * Jika lewat masa berlaku -> status otomatis diubah ke KEDALUWARSA, diskon ditolak.
   * Single-use lock: jika status == DIGUNAKAN, tolak pemakaian ulang.
   */
  static cekValiditas(
    nomorVoucher: string,
    tanggalTransaksi: string = new Date().toISOString()
  ): { valid: boolean; message: string; voucher?: Voucher } {
    const vouchers = StorageService.getVoucher();
    const cleanKode = nomorVoucher.trim().toUpperCase();
    const index = vouchers.findIndex((v) => v.nomorVoucher.toUpperCase() === cleanKode);

    if (index === -1) {
      return {
        valid: false,
        message: `Voucher dengan kode "${cleanKode}" tidak ditemukan di sistem.`,
      };
    }

    const voucher = vouchers[index];
    const tglTransaksiDate = new Date(tanggalTransaksi.split('T')[0]);
    const masaBerlakuSampaiDate = new Date(voucher.masaBerlakuSampai);
    const masaBerlakuMulaiDate = new Date(voucher.masaBerlakuMulai);

    // Cek apakah tanggal transaksi mendahului tanggal mulai berlaku
    if (tglTransaksiDate < masaBerlakuMulaiDate) {
      return {
        valid: false,
        message: `Voucher "${cleanKode}" belum aktif. Masa berlaku baru dimulai pada ${voucher.masaBerlakuMulai}.`,
      };
    }

    // Cek apakah sudah kedaluwarsa
    if (tglTransaksiDate > masaBerlakuSampaiDate) {
      // Auto-update status ke KEDALUWARSA jika belum
      if (voucher.statusPenggunaan !== StatusVoucher.KEDALUWARSA) {
        voucher.statusPenggunaan = StatusVoucher.KEDALUWARSA;
        vouchers[index] = voucher;
        StorageService.saveVoucher(vouchers);
      }
      return {
        valid: false,
        message: `[Guard 3] Voucher "${cleanKode}" telah KEDALUWARSA pada tanggal ${voucher.masaBerlakuSampai}. Diskon ditolak dan status voucher diperbarui menjadi KEDALUWARSA. Transaksi berlanjut dengan harga normal.`,
      };
    }

    // Cek status penggunaan
    if (voucher.statusPenggunaan === StatusVoucher.DIGUNAKAN) {
      return {
        valid: false,
        message: `[Single-Use Lock] Voucher "${cleanKode}" sudah DIGUNAKAN pada nota "${voucher.digunakanPadaNota || 'Lain'}". Voucher hanya berlaku untuk 1 kali penggunaan.`,
      };
    }

    if (voucher.statusPenggunaan === StatusVoucher.KEDALUWARSA) {
      return {
        valid: false,
        message: `[Guard 3] Voucher "${cleanKode}" berstatus KEDALUWARSA. Diskon tidak dapat diterapkan.`,
      };
    }

    return {
      valid: true,
      message: `Voucher "${cleanKode}" valid! Potongan harga Rp ${voucher.nilaiPotongan.toLocaleString('id-ID')}.`,
      voucher,
    };
  }

  /**
   * Mengunci penggunaan voucher saat transaksi disimpan:
   * statusPenggunaan = DIGUNAKAN, digunakanPadaNota = nomorNota
   */
  static gunakanVoucher(nomorVoucher: string, nomorNota: string): { success: boolean; message: string } {
    const vouchers = StorageService.getVoucher();
    const cleanKode = nomorVoucher.trim().toUpperCase();
    const index = vouchers.findIndex((v) => v.nomorVoucher.toUpperCase() === cleanKode);

    if (index === -1) {
      return { success: false, message: `Voucher "${cleanKode}" tidak ditemukan.` };
    }

    const voucher = vouchers[index];
    if (voucher.statusPenggunaan === StatusVoucher.DIGUNAKAN) {
      return {
        success: false,
        message: `Voucher "${cleanKode}" sudah pernah digunakan pada nota ${voucher.digunakanPadaNota}.`,
      };
    }

    voucher.statusPenggunaan = StatusVoucher.DIGUNAKAN;
    voucher.digunakanPadaNota = nomorNota;
    vouchers[index] = voucher;
    StorageService.saveVoucher(vouchers);

    return {
      success: true,
      message: `Voucher "${cleanKode}" berhasil dikunci untuk nota "${nomorNota}".`,
    };
  }

  /**
   * Membuka kembali kunci voucher jika transaksi berstatus DITERIMA dibatalkan
   */
  static lepasKunciVoucher(nomorVoucher: string): void {
    const vouchers = StorageService.getVoucher();
    const cleanKode = nomorVoucher.trim().toUpperCase();
    const index = vouchers.findIndex((v) => v.nomorVoucher.toUpperCase() === cleanKode);

    if (index !== -1) {
      vouchers[index].statusPenggunaan = StatusVoucher.TERSEDIA;
      vouchers[index].digunakanPadaNota = null;
      StorageService.saveVoucher(vouchers);
    }
  }

  /**
   * Menambah voucher baru
   */
  static tambahVoucher(baru: Omit<Voucher, 'digunakanPadaNota'>): { success: boolean; message: string } {
    const vouchers = StorageService.getVoucher();
    const exists = vouchers.some(
      (v) => v.nomorVoucher.toUpperCase() === baru.nomorVoucher.trim().toUpperCase()
    );

    if (exists) {
      return { success: false, message: `Voucher "${baru.nomorVoucher}" sudah ada.` };
    }

    vouchers.push({
      ...baru,
      nomorVoucher: baru.nomorVoucher.trim().toUpperCase(),
      digunakanPadaNota: null,
    });
    StorageService.saveVoucher(vouchers);

    return { success: true, message: `Voucher "${baru.nomorVoucher}" berhasil ditambahkan.` };
  }
}
