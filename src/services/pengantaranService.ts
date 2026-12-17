import { Pengantaran, DetailPengantaran, TransaksiLaundry } from '../models/types';
import { StatusPengantaran, StatusProduksi, SesiPengantaran } from '../models/enums';
import { StorageService } from './storage';

export class PengantaranService {
  static getAllPengantaran(): Pengantaran[] {
    return StorageService.getPengantaran();
  }

  static getPengantaranById(idPengantaran: string): Pengantaran | undefined {
    return StorageService.getPengantaran().find((p) => p.idPengantaran === idPengantaran);
  }

  static getAllDetailPengantaran(): DetailPengantaran[] {
    return StorageService.getDetailPengantaran();
  }

  static getDetailByPengantaranId(idPengantaran: string): DetailPengantaran[] {
    return StorageService.getDetailPengantaran().filter(
      (d) => d.idPengantaran === idPengantaran
    );
  }

  static getDetailByNota(nomorNota: string): DetailPengantaran[] {
    return StorageService.getDetailPengantaran().filter((d) => d.nomorNota === nomorNota);
  }

  /**
   * Rule: Pengantaran opsional.
   * Hanya nota berstatus SELESAI dengan perluPengantaran == true yang muncul
   * di antrean untuk dimasukkan ke manifest kurir.
   * Tidak boleh memasukkan nota yang sedang DALAM_PERJALANAN atau sudah DITERIMA.
   */
  static getAntreanSiapAntar(): TransaksiLaundry[] {
    const transaksiList = StorageService.getTransaksi();
    const detailAntarList = StorageService.getDetailPengantaran();

    return transaksiList.filter((trx) => {
      // Wajib selesai dan meminta antar
      if (trx.statusProduksi !== StatusProduksi.SELESAI || !trx.perluPengantaran) {
        return false;
      }

      // Cek histori pengantaran untuk nota ini
      const history = detailAntarList.filter((d) => d.nomorNota === trx.nomorNota);
      if (history.length === 0) {
        // Belum pernah dibuat manifest sama sekali -> siap antar
        return true;
      }

      // Cari status pengantaran terakhir
      const lastDetail = history[history.length - 1];

      // Jika yang terakhir DITERIMA -> tidak perlu diantar lagi
      if (lastDetail.statusPengantaran === StatusPengantaran.DITERIMA) {
        return false;
      }

      // Jika yang terakhir DALAM_PERJALANAN atau DIAMBIL -> sedang berjalan
      if (
        lastDetail.statusPengantaran === StatusPengantaran.DALAM_PERJALANAN ||
        lastDetail.statusPengantaran === StatusPengantaran.DIAMBIL
      ) {
        return false;
      }

      // Jika statusnya MENUNGGU atau DIJADWALKAN_ULANG -> siap dimasukkan manifest
      return true;
    });
  }

  /**
   * UC-11: Buat Manifest/Trip Pengantaran Baru (1 Kurir membawa banyak nota dari beberapa pelanggan)
   */
  static buatManifestTrip(
    tanggalPengantaran: string,
    sesiKeberangkatan: SesiPengantaran,
    idPetugasKurir: string,
    ruteWilayah: string,
    nomorNotaList: string[]
  ): { success: boolean; message: string; pengantaran?: Pengantaran } {
    if (nomorNotaList.length === 0) {
      return { success: false, message: 'Pilih minimal satu nota transaksi untuk manifest pengantaran.' };
    }

    const pengantaranList = StorageService.getPengantaran();
    const kurirList = StorageService.getPetugas();
    const kurir = kurirList.find((p) => p.idPetugas === idPetugasKurir);

    const idPengantaran = `TRIP-${tanggalPengantaran.replace(/-/g, '')}-${String(
      pengantaranList.length + 1
    ).padStart(2, '0')}`;

    const newTrip: Pengantaran = {
      idPengantaran,
      idPetugasKurir,
      namaPetugasKurir: kurir?.namaPetugas || 'Kurir',
      tanggalPengantaran,
      sesiKeberangkatan,
      ruteWilayah,
      statusTrip: 'Direncanakan',
      jumlahNotaDibawa: nomorNotaList.length,
    };

    pengantaranList.push(newTrip);
    StorageService.savePengantaran(pengantaranList);

    // Buat detail pengantaran untuk masing-masing nota
    const detailAntarList = StorageService.getDetailPengantaran();
    const pelangganList = StorageService.getPelanggan();
    const transaksiList = StorageService.getTransaksi();

    nomorNotaList.forEach((noNota, idx) => {
      const trx = transaksiList.find((t) => t.nomorNota === noNota);
      const cust = pelangganList.find((p) => p.idPelanggan === trx?.idPelanggan);

      const detail: DetailPengantaran = {
        idDetailAntar: `DLV-${Date.now().toString().slice(-4)}-${idx + 1}`,
        idPengantaran,
        nomorNota: noNota,
        alamatTujuan: cust?.alamatLengkap || 'Alamat tidak ditemukan',
        statusPengantaran: StatusPengantaran.MENUNGGU,
        waktuUpdateStatus: new Date().toISOString(),
        namaPenerima: null,
        alasanGagal: null,
        jadwalUlangKeTripId: null,
        catatan: `Manifest sesi ${sesiKeberangkatan} kurir ${kurir?.namaPetugas}`,
      };
      detailAntarList.push(detail);
    });

    StorageService.saveDetailPengantaran(detailAntarList);

    return {
      success: true,
      message: `Manifest trip "${idPengantaran}" berhasil dibuat dengan ${nomorNotaList.length} paket nota pakaian.`,
      pengantaran: newTrip,
    };
  }

  /**
   * UML: mulaiPerjalananKurir(idPengantaran)
   * Mengubah status trip menjadi 'Berjalan' dan status paket menjadi 'DALAM_PERJALANAN'
   */
  static mulaiPerjalananKurir(idPengantaran: string): { success: boolean; message: string } {
    const pengantaranList = StorageService.getPengantaran();
    const tripIdx = pengantaranList.findIndex((p) => p.idPengantaran === idPengantaran);

    if (tripIdx === -1) {
      return { success: false, message: 'Manifest trip tidak ditemukan.' };
    }

    pengantaranList[tripIdx].statusTrip = 'Berjalan';
    StorageService.savePengantaran(pengantaranList);

    const detailList = StorageService.getDetailPengantaran();
    let updatedCount = 0;
    detailList.forEach((item) => {
      if (item.idPengantaran === idPengantaran && item.statusPengantaran === StatusPengantaran.MENUNGGU) {
        item.statusPengantaran = StatusPengantaran.DALAM_PERJALANAN;
        item.waktuUpdateStatus = new Date().toISOString();
        updatedCount++;
      }
    });

    StorageService.saveDetailPengantaran(detailList);

    return {
      success: true,
      message: `Perjalanan pengantaran trip "${idPengantaran}" dimulai! ${updatedCount} paket berstatus DALAM_PERJALANAN.`,
    };
  }

  /**
   * UML: updateStatusAntar(idDetailAntar, status, namaPenerima)
   * Mengubah status pengantaran suatu nota (misal: DITERIMA)
   */
  static updateStatusAntar(
    idDetailAntar: string,
    status: StatusPengantaran,
    namaPenerima?: string
  ): { success: boolean; message: string } {
    const detailList = StorageService.getDetailPengantaran();
    const idx = detailList.findIndex((d) => d.idDetailAntar === idDetailAntar);

    if (idx === -1) {
      return { success: false, message: 'Data detail pengantaran tidak ditemukan.' };
    }

    detailList[idx].statusPengantaran = status;
    detailList[idx].waktuUpdateStatus = new Date().toISOString();
    if (namaPenerima) {
      detailList[idx].namaPenerima = namaPenerima;
    }

    StorageService.saveDetailPengantaran(detailList);

    // Cek apakah seluruh paket di trip ini sudah selesai
    this.cekDanSelesaikanTrip(detailList[idx].idPengantaran);

    return {
      success: true,
      message: `Status pengantaran nota ${detailList[idx].nomorNota} berhasil diubah ke ${status}.`,
    };
  }

  /**
   * Guard 7: prosesGagalDanReschedule()
   * Terjadi saat status DALAM_PERJALANAN -> pelanggan tidak di tempat.
   * Status DetailPengantaran saat ini diubah ke GAGAL.
   * Sistem otomatis membuat entri DetailPengantaran baru berstatus MENUNGGU
   * untuk trip berikutnya. Histori lama TIDAK ditimpa!
   */
  static prosesGagalDanReschedule(
    idDetailAntar: string,
    alasanGagal: string
  ): { success: boolean; message: string; newDetailAntar?: DetailPengantaran } {
    const detailList = StorageService.getDetailPengantaran();
    const idx = detailList.findIndex((d) => d.idDetailAntar === idDetailAntar);

    if (idx === -1) {
      return { success: false, message: 'Detail pengantaran tidak ditemukan.' };
    }

    const currentDetail = detailList[idx];

    // Validasi state guard: hanya bisa gagal saat dalam perjalanan
    if (currentDetail.statusPengantaran !== StatusPengantaran.DALAM_PERJALANAN) {
      return {
        success: false,
        message: `[Guard 7] Gagal antar hanya dapat dilaporkan saat paket berstatus DALAM_PERJALANAN (status saat ini: ${currentDetail.statusPengantaran}).`,
      };
    }

    // 1. Update entri lama menjadi GAGAL
    currentDetail.statusPengantaran = StatusPengantaran.GAGAL;
    currentDetail.alasanGagal = alasanGagal;
    currentDetail.waktuUpdateStatus = new Date().toISOString();
    detailList[idx] = currentDetail;

    // 2. Buat entri baru berstatus MENUNGGU untuk trip berikutnya (Histori lama tetap utuh!)
    const newDetailAntar: DetailPengantaran = {
      idDetailAntar: `DLV-RETRY-${Date.now().toString().slice(-5)}`,
      idPengantaran: '', // Belum masuk trip baru
      nomorNota: currentDetail.nomorNota,
      alamatTujuan: currentDetail.alamatTujuan,
      statusPengantaran: StatusPengantaran.MENUNGGU,
      waktuUpdateStatus: new Date().toISOString(),
      namaPenerima: null,
      alasanGagal: null,
      jadwalUlangKeTripId: null,
      catatan: `Penjadwalan ulang otomatis pasca gagal: "${alasanGagal}"`,
    };

    detailList.push(newDetailAntar);
    StorageService.saveDetailPengantaran(detailList);

    // Cek status manifest
    this.cekDanSelesaikanTrip(currentDetail.idPengantaran);

    return {
      success: true,
      message: `[Guard 7 Sukses] Pengantaran nota ${currentDetail.nomorNota} ditandai GAGAL ("${alasanGagal}"). Entri baru berstatus MENUNGGU telah dibuat untuk dimasukkan ke manifest berikutnya. Histori kegagalan pertama tetap tersimpan rapi.`,
      newDetailAntar,
    };
  }

  private static cekDanSelesaikanTrip(idPengantaran: string) {
    if (!idPengantaran) return;
    const allDetail = StorageService.getDetailPengantaran().filter(
      (d) => d.idPengantaran === idPengantaran
    );
    const semuasudahSelesai = allDetail.every(
      (d) =>
        d.statusPengantaran === StatusPengantaran.DITERIMA ||
        d.statusPengantaran === StatusPengantaran.GAGAL
    );

    if (semuasudahSelesai && allDetail.length > 0) {
      const allTrip = StorageService.getPengantaran();
      const tripIdx = allTrip.findIndex((t) => t.idPengantaran === idPengantaran);
      if (tripIdx !== -1) {
        allTrip[tripIdx].statusTrip = 'Selesai';
        StorageService.savePengantaran(allTrip);
      }
    }
  }
}
