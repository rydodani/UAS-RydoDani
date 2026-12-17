import { JenisLayanan } from '../models/types';
import { SatuanLayanan, StatusProduksi } from '../models/enums';
import { StorageService } from './storage';

export class LayananService {
  /**
   * Menghitung subtotal berdasarkan satuan hitung dan kuantitas
   * Rumus UML:
   * Subtotal BERAT_KG = berat * tarif
   * Subtotal JUMLAH_PCS = jumlah * tarif
   */
  static hitungSubtotal(
    satuanHitung: SatuanLayanan,
    kuantitas: number,
    hargaSatuanSnapshot: number
  ): number {
    if (kuantitas <= 0 || hargaSatuanSnapshot <= 0) return 0;
    return Math.round(kuantitas * hargaSatuanSnapshot);
  }

  /**
   * Mengambil semua jenis layanan dari database
   */
  static getAllLayanan(): JenisLayanan[] {
    return StorageService.getLayanan();
  }

  /**
   * Mengambil layanan berdasarkan ID
   */
  static getLayananById(idLayanan: string): JenisLayanan | undefined {
    return StorageService.getLayanan().find((l) => l.idLayanan === idLayanan);
  }

  /**
   * Mendapatkan tahapan wajib produksi untuk suatu layanan
   * [Guard: non-setrika] Layanan dengan melewatiTahapSetrika == false
   * (contoh: Sepatu) melewati tahap: DITERIMA -> DICUCI -> DIKERINGKAN -> SELESAI (tanpa DISETRIKA)
   */
  static getTahapWajib(layanan: JenisLayanan): StatusProduksi[] {
    if (!layanan.melewatiTahapSetrika) {
      return [
        StatusProduksi.DITERIMA,
        StatusProduksi.DICUCI,
        StatusProduksi.DIKERINGKAN,
        StatusProduksi.SELESAI,
      ];
    }
    return [
      StatusProduksi.DITERIMA,
      StatusProduksi.DICUCI,
      StatusProduksi.DIKERINGKAN,
      StatusProduksi.DISETRIKA,
      StatusProduksi.SELESAI,
    ];
  }

  /**
   * Cek apakah transaksi dengan sekumpulan detail pakaian memerlukan tahap setrika
   * Jika SEMUA item dalam nota memiliki melewatiTahapSetrika == false, maka transaksi skip setrika.
   */
  static perluTahapSetrika(idLayananList: string[]): boolean {
    const semuaLayanan = StorageService.getLayanan();
    return idLayananList.some((id) => {
      const lay = semuaLayanan.find((l) => l.idLayanan === id);
      return lay ? lay.melewatiTahapSetrika : true;
    });
  }

  /**
   * Guard 9: Mengubah tarif master saat ini pada JenisLayanan.
   * Perubahan ini TIDAK BOLEH mengubah hargaSatuanSnapshot pada nota transaksi yang sudah tersimpan.
   */
  static ubahTarifMaster(idLayanan: string, tarifBaru: number): { success: boolean; message: string; updatedLayanan?: JenisLayanan } {
    if (tarifBaru <= 0) {
      return { success: false, message: 'Tarif layanan baru harus lebih besar dari Rp 0.' };
    }

    const daftarLayanan = StorageService.getLayanan();
    const index = daftarLayanan.findIndex((l) => l.idLayanan === idLayanan);
    if (index === -1) {
      return { success: false, message: `Layanan dengan ID ${idLayanan} tidak ditemukan.` };
    }

    const oldTarif = daftarLayanan[index].tarifMasterSaatIni;
    daftarLayanan[index].tarifMasterSaatIni = tarifBaru;
    StorageService.saveLayanan(daftarLayanan);

    return {
      success: true,
      message: `Tarif master "${daftarLayanan[index].namaLayanan}" berhasil diubah dari Rp ${oldTarif.toLocaleString('id-ID')} menjadi Rp ${tarifBaru.toLocaleString('id-ID')}. Nota-nota sebelumnya tetap mempertahankan harga snapshot asli.`,
      updatedLayanan: daftarLayanan[index],
    };
  }
}
