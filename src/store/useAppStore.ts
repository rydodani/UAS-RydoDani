import { create } from 'zustand';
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
import { PeranPetugas } from '../models/enums';
import { StorageService } from '../services/storage';

export type AppRole = PeranPetugas | 'PELANGGAN';

interface NotificationState {
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
}

interface AppState {
  activeRole: AppRole;
  activeUserId: string;
  pelangganList: Pelanggan[];
  transaksiList: TransaksiLaundry[];
  detailPakaianList: DetailPakaian[];
  layananList: JenisLayanan[];
  voucherList: Voucher[];
  pembayaranList: Pembayaran[];
  riwayatProduksiList: RiwayatStatusProduksi[];
  laporanKompensasiList: LaporanKompensasi[];
  pengantaranList: Pengantaran[];
  detailPengantaranList: DetailPengantaran[];
  petugasList: Petugas[];
  notification: NotificationState | null;

  // Actions
  init: () => void;
  refreshData: () => void;
  resetDemoData: () => void;
  setActiveRole: (role: AppRole) => void;
  showNotification: (type: 'success' | 'error' | 'info' | 'warning', message: string, title?: string) => void;
  clearNotification: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  activeRole: PeranPetugas.KASIR,
  activeUserId: 'PET-KASIR-01',
  pelangganList: [],
  transaksiList: [],
  detailPakaianList: [],
  layananList: [],
  voucherList: [],
  pembayaranList: [],
  riwayatProduksiList: [],
  laporanKompensasiList: [],
  pengantaranList: [],
  detailPengantaranList: [],
  petugasList: [],
  notification: null,

  init: () => {
    StorageService.initStorage();
    get().refreshData();
  },

  refreshData: () => {
    set({
      pelangganList: StorageService.getPelanggan(),
      transaksiList: StorageService.getTransaksi(),
      detailPakaianList: StorageService.getDetailPakaian(),
      layananList: StorageService.getLayanan(),
      voucherList: StorageService.getVoucher(),
      pembayaranList: StorageService.getPembayaran(),
      riwayatProduksiList: StorageService.getRiwayatProduksi(),
      laporanKompensasiList: StorageService.getLaporanKompensasi(),
      pengantaranList: StorageService.getPengantaran(),
      detailPengantaranList: StorageService.getDetailPengantaran(),
      petugasList: StorageService.getPetugas(),
    });
  },

  resetDemoData: () => {
    StorageService.resetToSeedData();
    get().refreshData();
    get().showNotification(
      'success',
      'Seluruh data demo sistem CleanWash telah berhasil di-reset ke kondisi awal UTS!',
      'Reset Data Sukses'
    );
  },

  setActiveRole: (role: AppRole) => {
    let newUserId = 'PELANGGAN';
    if (role === PeranPetugas.KASIR) newUserId = 'PET-KASIR-01';
    else if (role === PeranPetugas.PRODUKSI) newUserId = 'PET-PROD-01';
    else if (role === PeranPetugas.KURIR) newUserId = 'PET-KURIR-01';

    set({ activeRole: role, activeUserId: newUserId });
    get().showNotification(
      'info',
      `Beralih ke peran: ${role === 'PELANGGAN' ? 'Pelanggan (Portal Publik)' : 'Petugas ' + role}`,
      'Peran Aktif Diperbarui'
    );
  },

  showNotification: (type, message, title) => {
    set({ notification: { type, message, title } });
  },

  clearNotification: () => {
    set({ notification: null });
  },
}));
