export enum StatusProduksi {
  DITERIMA = 'DITERIMA',
  DICUCI = 'DICUCI',
  DIKERINGKAN = 'DIKERINGKAN',
  DISETRIKA = 'DISETRIKA',
  SELESAI = 'SELESAI',
  DIBATALKAN = 'DIBATALKAN',
}

export enum SatuanLayanan {
  BERAT_KG = 'BERAT_KG',
  JUMLAH_PCS = 'JUMLAH_PCS',
}

export enum KategoriKecepatan {
  REGULER = 'REGULER',
  EXPRESS = 'EXPRESS',
}

export enum StatusVoucher {
  TERSEDIA = 'TERSEDIA',
  DIGUNAKAN = 'DIGUNAKAN',
  KEDALUWARSA = 'KEDALUWARSA',
}

export enum StatusBayar {
  BELUM_LUNAS = 'BELUM_LUNAS',
  LUNAS = 'LUNAS',
  PIUTANG_PASCA_AMBIL = 'PIUTANG_PASCA_AMBIL',
}

export enum KondisiPakaian {
  NORMAL = 'NORMAL',
  RUSAK = 'RUSAK',
  HILANG = 'HILANG',
}

export enum StatusPengantaran {
  MENUNGGU = 'MENUNGGU',
  DIAMBIL = 'DIAMBIL',
  DALAM_PERJALANAN = 'DALAM_PERJALANAN',
  DITERIMA = 'DITERIMA',
  GAGAL = 'GAGAL',
  DIJADWALKAN_ULANG = 'DIJADWALKAN_ULANG',
}

export enum JenisPembayaran {
  UANG_MUKA = 'UANG_MUKA',
  PELUNASAN = 'PELUNASAN',
}

export enum PeranPetugas {
  KASIR = 'KASIR',
  PRODUKSI = 'PRODUKSI',
  KURIR = 'KURIR',
}

export enum SesiPengantaran {
  PAGI = 'Pagi',
  SIANG = 'Siang',
  SORE = 'Sore',
}
