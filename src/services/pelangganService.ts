import { Pelanggan } from '../models/types';
import { StorageService } from './storage';

export class PelangganService {
  static getAllPelanggan(): Pelanggan[] {
    return StorageService.getPelanggan();
  }

  static getPelangganById(idPelanggan: string): Pelanggan | undefined {
    return StorageService.getPelanggan().find((p) => p.idPelanggan === idPelanggan);
  }

  /**
   * Method UML: cekHakBayarSetelahAmbil()
   * Memeriksa apakah pelanggan memiliki hak bayar pasca-ambil (pelanggan prioritas).
   */
  static cekHakBayarSetelahAmbil(idPelanggan: string): boolean {
    const pelanggan = this.getPelangganById(idPelanggan);
    return pelanggan ? pelanggan.isPelangganPrioritas : false;
  }

  static tambahPelanggan(
    data: Omit<Pelanggan, 'idPelanggan'>
  ): { success: boolean; message: string; pelanggan?: Pelanggan } {
    const daftarPelanggan = StorageService.getPelanggan();
    const newId = `PEL-${String(daftarPelanggan.length + 1).padStart(2, '0')}`;

    const newPelanggan: Pelanggan = {
      ...data,
      idPelanggan: newId,
    };

    daftarPelanggan.push(newPelanggan);
    StorageService.savePelanggan(daftarPelanggan);

    return {
      success: true,
      message: `Pelanggan "${newPelanggan.namaPelanggan}" (${newPelanggan.isPelangganPrioritas ? 'Prioritas' : 'Reguler'}) berhasil didaftarkan.`,
      pelanggan: newPelanggan,
    };
  }

  static updatePelanggan(pelanggan: Pelanggan): { success: boolean; message: string } {
    const daftarPelanggan = StorageService.getPelanggan();
    const idx = daftarPelanggan.findIndex((p) => p.idPelanggan === pelanggan.idPelanggan);

    if (idx === -1) {
      return { success: false, message: 'Data pelanggan tidak ditemukan.' };
    }

    daftarPelanggan[idx] = pelanggan;
    StorageService.savePelanggan(daftarPelanggan);

    return {
      success: true,
      message: `Data pelanggan "${pelanggan.namaPelanggan}" berhasil diperbarui.`,
    };
  }

  static togglePrioritas(idPelanggan: string): { success: boolean; message: string; isPrioritas: boolean } {
    const daftarPelanggan = StorageService.getPelanggan();
    const idx = daftarPelanggan.findIndex((p) => p.idPelanggan === idPelanggan);

    if (idx === -1) {
      return { success: false, message: 'Pelanggan tidak ditemukan.', isPrioritas: false };
    }

    const current = daftarPelanggan[idx].isPelangganPrioritas;
    daftarPelanggan[idx].isPelangganPrioritas = !current;
    if (!current) {
      // Menjadi prioritas, berikan plafon kredit default jika 0
      if (daftarPelanggan[idx].batasKreditPascaAmbil <= 0) {
        daftarPelanggan[idx].batasKreditPascaAmbil = 500000;
      }
    }

    StorageService.savePelanggan(daftarPelanggan);

    return {
      success: true,
      message: `Status pelanggan ${daftarPelanggan[idx].namaPelanggan} diubah menjadi ${!current ? 'PRIORITAS (Hak Bayar Pasca-Ambil Aktif)' : 'REGULER (Wajib Lunas Saat Ambil)'}.`,
      isPrioritas: !current,
    };
  }
}
