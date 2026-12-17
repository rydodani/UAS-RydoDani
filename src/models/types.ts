import {
  StatusProduksi,
  SatuanLayanan,
  KategoriKecepatan,
  StatusVoucher,
  StatusBayar,
  KondisiPakaian,
  StatusPengantaran,
  JenisPembayaran,
  PeranPetugas,
  SesiPengantaran,
} from './enums';

export interface Pelanggan {
  idPelanggan: string;
  namaPelanggan: string;
  noTelepon: string;
  alamatLengkap: string;
  isPelangganPrioritas: boolean;
  batasKreditPascaAmbil: number;
}

export interface TransaksiLaundry {
  nomorNota: string;
  idPelanggan: string;
  tanggalPenerimaan: string; // ISO date string
  tanggalTerima: string; // alias
  tanggalSelesai: string | null;
  metodePenyerahan: 'Langsung' | 'Jemput';
  perluPengantaran: boolean;
  catatanKhusus: string;
  statusProduksi: StatusProduksi;
  totalHargaAwal: number;
  totalHarga: number;
  nilaiPotonganVoucher: number;
  nilaiVoucher: number;
  totalKompensasi: number;
  totalUangMuka: number;
  totalDP: number;
  sisaTagihan: number;
  statusPembayaran: StatusBayar;
  statusBayar: StatusBayar;
  kodeVoucher: string | null;
  nomorVoucher: string | null;
  alasanBatal?: string;
}

export interface DetailPakaian {
  idDetailPakaian: string;
  idDetail: string; // alias
  nomorNota: string;
  idLayanan: string;
  deskripsiItemPakaian: string;
  deskripsiPakaian: string; // alias
  beratKgAwal: number;
  beratKgTimbangUlang: number | null;
  jumlahPcs: number;
  hargaSatuanSnapshot: number;
  subtotalHarga: number;
  subtotal: number; // alias
  kondisiPakaian: KondisiPakaian;
}

export interface JenisLayanan {
  idLayanan: string;
  namaLayanan: string;
  satuanHitung: SatuanLayanan;
  tingkatKecepatan: KategoriKecepatan;
  tarifMasterSaatIni: number;
  estimasiDurasiJam: number;
  melewatiTahapSetrika: boolean; // false for Sepatu
}

export interface Voucher {
  nomorVoucher: string;
  nilaiPotongan: number;
  masaBerlakuMulai: string; // YYYY-MM-DD
  masaBerlakuSampai: string; // YYYY-MM-DD
  statusPenggunaan: StatusVoucher;
  digunakanPadaNota: string | null;
}

export interface Pembayaran {
  idPembayaran: string;
  nomorNota: string;
  tanggalBayar: string;
  jenisPembayaran: JenisPembayaran;
  nominal: number;
  metodeBayar: string;
  idPetugasKasir: string;
  namaPetugasKasir?: string;
}

export interface RiwayatStatusProduksi {
  idRiwayat: string;
  nomorNota: string;
  tahapStatus: StatusProduksi;
  waktuPerubahan: string;
  idPetugasProduksi: string;
  namaPetugasProduksi?: string;
  keteranganTahap: string;
}

export interface LaporanKompensasi {
  idLaporan: string;
  nomorNota: string;
  idDetailPakaian: string;
  jenisInsiden: 'Rusak' | 'Hilang';
  jenisPakaianTerdampak: string;
  deskripsi: string;
  persentaseKebijakan: number;
  nominalKompensasi: number;
  statusPenyelesaian: string;
  tanggal: string;
}

export interface Pengantaran {
  idPengantaran: string;
  idPetugasKurir: string;
  namaPetugasKurir?: string;
  tanggalPengantaran: string;
  sesiKeberangkatan: SesiPengantaran;
  ruteWilayah: string;
  statusTrip: 'Direncanakan' | 'Berjalan' | 'Selesai';
  jumlahNotaDibawa: number;
}

export interface DetailPengantaran {
  idDetailAntar: string;
  idPengantaran: string;
  nomorNota: string;
  alamatTujuan: string;
  statusPengantaran: StatusPengantaran;
  waktuUpdateStatus: string;
  namaPenerima: string | null;
  alasanGagal: string | null;
  jadwalUlangKeTripId: string | null;
  catatan?: string;
}

export interface Petugas {
  idPetugas: string;
  namaPetugas: string;
  peranPetugas: PeranPetugas;
  noTeleponPetugas: string;
  statusAktif: boolean;
}
