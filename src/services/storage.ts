import {
  Pelanggan,
  TransaksiLaundry,
  DetailPakaian,
  JenisLayanan,
  Voucher,
  Pembayaran,
  RiwayatStatusProduksi,
  LaporanKompensasi,
  Pengantaran,
  DetailPengantaran,
  Petugas,
} from '../models/types';
import {
  SEED_PELANGGAN,
  SEED_TRANSAKSI,
  SEED_DETAIL_PAKAIAN,
  SEED_LAYANAN,
  SEED_VOUCHER,
  SEED_PEMBAYARAN,
  SEED_RIWAYAT_PRODUKSI,
  SEED_LAPORAN_KOMPENSASI,
  SEED_PENGANTARAN,
  SEED_DETAIL_PENGANTARAN,
  SEED_PETUGAS,
} from './seedData';

const KEYS = {
  PELANGGAN: 'cw_pelanggan',
  TRANSAKSI: 'cw_transaksi',
  DETAIL_PAKAIAN: 'cw_detail_pakaian',
  LAYANAN: 'cw_layanan',
  VOUCHER: 'cw_voucher',
  PEMBAYARAN: 'cw_pembayaran',
  RIWAYAT_PRODUKSI: 'cw_riwayat_produksi',
  LAPORAN_KOMPENSASI: 'cw_laporan_kompensasi',
  PENGANTARAN: 'cw_pengantaran',
  DETAIL_PENGANTARAN: 'cw_detail_pengantaran',
  PETUGAS: 'cw_petugas',
  ACTIVE_ROLE: 'cw_active_role',
  ACTIVE_USER_ID: 'cw_active_user_id',
};

// Memory fallback for Node environments / testing
const memoryStore: Record<string, string> = {};

function getItem<T>(key: string, fallback: T): T {
  try {
    let raw: string | null = null;
    if (typeof localStorage !== 'undefined') {
      raw = localStorage.getItem(key);
    } else {
      raw = memoryStore[key] || null;
    }
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    const serialized = JSON.stringify(value);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, serialized);
    } else {
      memoryStore[key] = serialized;
    }
  } catch (e) {
    console.error(`Error writing ${key} to storage:`, e);
  }
}

export const StorageService = {
  initStorage(forceReset = false) {
    const hasTrx = typeof localStorage !== 'undefined'
      ? localStorage.getItem(KEYS.TRANSAKSI)
      : memoryStore[KEYS.TRANSAKSI];

    if (forceReset || !hasTrx) {
      this.resetToSeedData();
    }
  },

  resetToSeedData() {
    setItem(KEYS.PELANGGAN, SEED_PELANGGAN);
    setItem(KEYS.TRANSAKSI, SEED_TRANSAKSI);
    setItem(KEYS.DETAIL_PAKAIAN, SEED_DETAIL_PAKAIAN);
    setItem(KEYS.LAYANAN, SEED_LAYANAN);
    setItem(KEYS.VOUCHER, SEED_VOUCHER);
    setItem(KEYS.PEMBAYARAN, SEED_PEMBAYARAN);
    setItem(KEYS.RIWAYAT_PRODUKSI, SEED_RIWAYAT_PRODUKSI);
    setItem(KEYS.LAPORAN_KOMPENSASI, SEED_LAPORAN_KOMPENSASI);
    setItem(KEYS.PENGANTARAN, SEED_PENGANTARAN);
    setItem(KEYS.DETAIL_PENGANTARAN, SEED_DETAIL_PENGANTARAN);
    setItem(KEYS.PETUGAS, SEED_PETUGAS);
  },

  // Pelanggan
  getPelanggan(): Pelanggan[] {
    return getItem(KEYS.PELANGGAN, SEED_PELANGGAN);
  },
  savePelanggan(data: Pelanggan[]) {
    setItem(KEYS.PELANGGAN, data);
  },

  // Transaksi
  getTransaksi(): TransaksiLaundry[] {
    return getItem(KEYS.TRANSAKSI, SEED_TRANSAKSI);
  },
  saveTransaksi(data: TransaksiLaundry[]) {
    setItem(KEYS.TRANSAKSI, data);
  },

  // Detail Pakaian
  getDetailPakaian(): DetailPakaian[] {
    return getItem(KEYS.DETAIL_PAKAIAN, SEED_DETAIL_PAKAIAN);
  },
  saveDetailPakaian(data: DetailPakaian[]) {
    setItem(KEYS.DETAIL_PAKAIAN, data);
  },

  // Jenis Layanan
  getLayanan(): JenisLayanan[] {
    return getItem(KEYS.LAYANAN, SEED_LAYANAN);
  },
  saveLayanan(data: JenisLayanan[]) {
    setItem(KEYS.LAYANAN, data);
  },

  // Voucher
  getVoucher(): Voucher[] {
    return getItem(KEYS.VOUCHER, SEED_VOUCHER);
  },
  saveVoucher(data: Voucher[]) {
    setItem(KEYS.VOUCHER, data);
  },

  // Pembayaran
  getPembayaran(): Pembayaran[] {
    return getItem(KEYS.PEMBAYARAN, SEED_PEMBAYARAN);
  },
  savePembayaran(data: Pembayaran[]) {
    setItem(KEYS.PEMBAYARAN, data);
  },

  // Riwayat Status Produksi
  getRiwayatProduksi(): RiwayatStatusProduksi[] {
    return getItem(KEYS.RIWAYAT_PRODUKSI, SEED_RIWAYAT_PRODUKSI);
  },
  saveRiwayatProduksi(data: RiwayatStatusProduksi[]) {
    setItem(KEYS.RIWAYAT_PRODUKSI, data);
  },

  // Laporan Kompensasi
  getLaporanKompensasi(): LaporanKompensasi[] {
    return getItem(KEYS.LAPORAN_KOMPENSASI, SEED_LAPORAN_KOMPENSASI);
  },
  saveLaporanKompensasi(data: LaporanKompensasi[]) {
    setItem(KEYS.LAPORAN_KOMPENSASI, data);
  },

  // Pengantaran
  getPengantaran(): Pengantaran[] {
    return getItem(KEYS.PENGANTARAN, SEED_PENGANTARAN);
  },
  savePengantaran(data: Pengantaran[]) {
    setItem(KEYS.PENGANTARAN, data);
  },

  // Detail Pengantaran
  getDetailPengantaran(): DetailPengantaran[] {
    return getItem(KEYS.DETAIL_PENGANTARAN, SEED_DETAIL_PENGANTARAN);
  },
  saveDetailPengantaran(data: DetailPengantaran[]) {
    setItem(KEYS.DETAIL_PENGANTARAN, data);
  },

  // Petugas
  getPetugas(): Petugas[] {
    return getItem(KEYS.PETUGAS, SEED_PETUGAS);
  },
  savePetugas(data: Petugas[]) {
    setItem(KEYS.PETUGAS, data);
  },
};
