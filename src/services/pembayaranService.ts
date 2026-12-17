import { Pembayaran } from '../models/types';
import { JenisPembayaran, StatusBayar } from '../models/enums';
import { StorageService } from './storage';

export class PembayaranService {
  static getPembayaranByNota(nomorNota: string): Pembayaran[] {
    return StorageService.getPembayaran().filter((p) => p.nomorNota === nomorNota);
  }

  /**
   * UML: validasiPembayaran(nomorNota, nominal)
   * Memvalidasi pembayaran terhadap sisa tagihan transaksi
   */
  static validasiPembayaran(
    nomorNota: string,
    nominal: number
  ): { valid: boolean; message: string; sisaTagihanSaatIni: number } {
    const transaksiList = StorageService.getTransaksi();
    const trx = transaksiList.find((t) => t.nomorNota === nomorNota);

    if (!trx) {
      return { valid: false, message: `Transaksi ${nomorNota} tidak ditemukan.`, sisaTagihanSaatIni: 0 };
    }

    if (nominal <= 0) {
      return { valid: false, message: 'Nominal pembayaran harus lebih besar dari Rp 0.', sisaTagihanSaatIni: trx.sisaTagihan };
    }

    if (nominal > trx.sisaTagihan) {
      return {
        valid: false,
        message: `Nominal Rp ${nominal.toLocaleString('id-ID')} melebihi sisa tagihan (Rp ${trx.sisaTagihan.toLocaleString('id-ID')}).`,
        sisaTagihanSaatIni: trx.sisaTagihan,
      };
    }

    return { valid: true, message: 'Validasi pembayaran sukses.', sisaTagihanSaatIni: trx.sisaTagihan };
  }

  /**
   * Mencatat pembayaran baru (UANG_MUKA atau PELUNASAN)
   */
  static catatPembayaran(
    nomorNota: string,
    jenisPembayaran: JenisPembayaran,
    nominal: number,
    metodeBayar: string,
    idKasir: string = 'PET-KASIR-01'
  ): { success: boolean; message: string; pembayaran?: Pembayaran } {
    const transaksiList = StorageService.getTransaksi();
    const trxIdx = transaksiList.findIndex((t) => t.nomorNota === nomorNota);

    if (trxIdx === -1) {
      return { success: false, message: `Transaksi ${nomorNota} tidak ditemukan.` };
    }

    const trx = transaksiList[trxIdx];
    const petugasList = StorageService.getPetugas();
    const kasir = petugasList.find((p) => p.idPetugas === idKasir);

    const idPembayaran = `PAY-${Date.now().toString().slice(-6)}`;
    const pembayaranBaru: Pembayaran = {
      idPembayaran,
      nomorNota,
      tanggalBayar: new Date().toISOString(),
      jenisPembayaran,
      nominal,
      metodeBayar,
      idPetugasKasir: idKasir,
      namaPetugasKasir: kasir?.namaPetugas || 'Kasir',
    };

    // Update transaksi
    if (jenisPembayaran === JenisPembayaran.UANG_MUKA) {
      trx.totalDP = (trx.totalDP || 0) + nominal;
      trx.totalUangMuka = trx.totalDP;
    }

    // Hitung ulang sisa tagihan
    trx.sisaTagihan = Math.max(0, trx.sisaTagihan - nominal);

    // Update status pembayaran
    if (trx.sisaTagihan === 0) {
      trx.statusBayar = StatusBayar.LUNAS;
      trx.statusPembayaran = StatusBayar.LUNAS;
    }

    // Simpan ke storage
    const allPembayaran = StorageService.getPembayaran();
    allPembayaran.push(pembayaranBaru);
    StorageService.savePembayaran(allPembayaran);

    transaksiList[trxIdx] = trx;
    StorageService.saveTransaksi(transaksiList);

    return {
      success: true,
      message: `Pembayaran ${jenisPembayaran} sebesar Rp ${nominal.toLocaleString('id-ID')} berhasil dicatat. Sisa tagihan: Rp ${trx.sisaTagihan.toLocaleString('id-ID')}.`,
      pembayaran: pembayaranBaru,
    };
  }
}
