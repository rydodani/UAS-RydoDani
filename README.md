# CleanWash — Sistem Informasi Manajemen Operasional & Pengantaran Laundry

Aplikasi web modern berbasis **React, TypeScript, Tailwind CSS, Zustand, Recharts, dan Lucide-React** yang mengimplementasikan secara presisi spesifikasi dan diagram UML pada Tugas Tengah Semester (UTS) Ganjil 2026/2027.

---

## 🎓 Identitas Mahasiswa & Studi Kasus UTS

| Atribut Identitas | Keterangan |
|---|---|
| **Nama Mahasiswa** | **RYDO DANI ALBARU SALMAN** |
| **Nomor Induk Mahasiswa (NIM)** | **243107030019** |
| **Kelas / Program Studi** | **3C** — **D3 Manajemen Informatika** |
| **Perguruan Tinggi** | **PSDKU Kota Kediri, Politeknik Negeri Malang** |
| **Kampus** | Kampus 1: Jl. Mayor Bismo No. 27, Kediri \| Kampus 2: Jl. Lingkar Maskumambang, Kediri |
| **Mata Kuliah** | Analisis & Pemodelan Perangkat Lunak (UML 2.5) |
| **Studi Kasus** | Sistem Informasi Manajemen Operasional & Pengantaran Laundry "CleanWash" |

---

## 🚀 Panduan Instalasi & Menjalankan Aplikasi

Pastikan di komputer Anda telah terinstal **Node.js** (versi 18+ disarankan):

```bash
# 1. Masuk ke folder proyek
cd "d:/Sistem Informasi"

# 2. Instal seluruh dependensi
npm install

# 3. Jalankan server pengembang (development server)
npm run dev

# 4. Bangun versi produksi (production build & type check)
npm run build
```

Setelah server aktif, buka browser di alamat:
👉 **`http://localhost:5173/`**

---

## 👥 Akun & Peran Demo (Role Switcher 1-Klik)

Aplikasi dilengkapi tombol cepat pergantian peran (Role Switcher) di bagian atas navbar tanpa perlu memasukkan password:

1. **💼 Petugas Kasir / Penerimaan (`KASIR`)**:
   - ID Petugas: `PET-KASIR-01` (Siti Aminah)
   - Hak Akses: Kelola pelanggan (UC-01), Buat transaksi baru & multi-item (UC-02..07), Cetak nota, Daftar transaksi, Pengambilan & Pelunasan (UC-14/15), Kelola Master Layanan, dan Kelola Voucher.
2. **⚙️ Petugas Produksi (`PRODUKSI`)**:
   - ID Petugas: `PET-PROD-01` (Joko Prasetyo)
   - Hak Akses: Kanban antrean tahapan cuci (UC-08), Penimbangan ulang (UC-09), Laporan pakaian rusak/hilang & kompensasi (UC-10).
3. **🚚 Petugas Pengantaran / Kurir (`KURIR`)**:
   - ID Petugas: `PET-KURIR-01` (Hendra Wijaya)
   - Hak Akses: Buat Manifest/Trip multi-pelanggan (UC-11), Lembar kerja antar & update Diterima (UC-12), Reschedule gagal kirim (UC-13).
4. **👤 Pelanggan (Portal Publik / Mandiri)**:
   - Akses: Lacak status cucian berdasarkan Nomor Nota (`CW-...`) atau Nomor Telepon, stepper progres visual non-setrika, rincian biaya & sisa tagihan.

> **💡 Tombol Reset Data Demo**:
> Di pojok kanan atas terdapat tombol **"Reset Demo"**. Kapan saja Anda mengklik tombol ini, sistem akan mengembalikan seluruh data di `localStorage` ke kondisi *seed* awal UTS.

---

## 📊 Pemetaan Fitur ke 15 Use Case UML (UC-01 s/d UC-15)

| Kode UC | Nama Use Case | Aktor Terkait | Halaman & Komponen Implementasi | Keterangan & Business Rule UML |
|---|---|---|---|---|
| **UC-01** | Mengelola Data Pelanggan | Petugas Kasir | `/kasir/pelanggan` (`PelangganPage.tsx`) | CRUD identitas pelanggan, nomor telepon antar-jemput, alamat, serta status hak bayar pasca-ambil (`isPelangganPrioritas`). |
| **UC-02** | Mencatat Penerimaan Transaksi | Pelanggan, Kasir | `/kasir/transaksi-baru` (`TransaksiBaruPage.tsx`) | Use case induk penerimaan cucian; generate nomor nota otomatis format `CW-YYYYMMDD-XXXX`. |
| **UC-03** | Mencatat Daftar & Rincian Pakaian | Petugas Kasir | `/kasir/transaksi-baru` (Tabel Multi-Baris) | «include» UC-02: input jenis layanan, berat (kg) atau jumlah (pcs), deskripsi, dan snapshot harga. |
| **UC-04** | Menghitung Total Harga Layanan | Sistem / Kasir | `transaksiService.ts: hitungTotalHarga()` | «include» UC-02: kalkulasi subtotal item = `berat * hargaSnapshot` atau `jumlah * hargaSnapshot`. |
| **UC-05** | Memvalidasi & Gunakan Voucher | Pelanggan, Kasir | `voucherService.ts` & `/kasir/voucher` | «extend» UC-02: cek tanggal berlaku & kunci status `DIGUNAKAN` (single-use lock). |
| **UC-06** | Memilih Layanan Antar-Jemput | Pelanggan, Kasir | `/kasir/transaksi-baru` (Toggle Antar) | «extend» UC-02: menandai `perluPengantaran = true` agar otomatis masuk antrean manifest kurir saat selesai. |
| **UC-07** | Memproses Pembayaran Uang Muka | Pelanggan, Kasir | `/kasir/transaksi-baru` & `pembayaranService.ts` | «extend» UC-02: mencatat nominal DP, metode bayar (Tunai/QRIS/Bank), dan cetak nota kasir. |
| **UC-08** | Memperbarui Status Produksi | Petugas Produksi | `/produksi/antrean` (`ProduksiAntreanPage.tsx`) | State machine: `DITERIMA → DICUCI → DIKERINGKAN → [DISETRIKA] → SELESAI`. Layanan Sepatu skip setrika. |
| **UC-09** | Mencatat Penimbangan Ulang | Petugas Produksi | `PenimbanganUlangModal.tsx` | «extend» UC-08 [Guard 1]: hanya sah saat status `DITERIMA` / sebelum selesai dicuci. |
| **UC-10** | Lapor Rusak/Hilang & Kompensasi | Petugas Produksi | `LaporRusakHilangModal.tsx` | «extend» UC-08 [Guard 4/5]: lapor insiden rusak/hilang, hitung ganti rugi kebijakan, potong sisa tagihan. |
| **UC-11** | Mengelola Pengantaran (Manifest) | Petugas Kurir | `/kurir/buat-manifest` (`BuatManifestPage.tsx`) | Mengelompokkan $\ge 2$ nota pelanggan berbeda yang berstatus `SELESAI` ke dalam 1 trip pengantaran. |
| **UC-12** | Update Status Antar | Petugas Kurir | `/kurir/manifest/:id` (`ManifestDetailPage.tsx`) | Ubah status: `MENUNGGU → DIAMBIL → DALAM_PERJALANAN → DITERIMA` (mencatat nama penerima). |
| **UC-13** | Menjadwalkan Ulang Gagal Antar | Petugas Kurir | `pengantaranService.ts: prosesGagalDanReschedule()` | «extend» UC-12 [Guard 7]: catat status `GAGAL`, otomatis buat entri `MENUNGGU` baru untuk trip berikutnya. |
| **UC-14** | Pengambilan & Pelunasan Pakaian | Pelanggan, Kasir | `/kasir/pengambilan` (`PengambilanPelunasanPage.tsx`) | Pelunasan tagihan di kasir dan serah terima pakaian dengan status `LUNAS`. |
| **UC-15** | Verifikasi Hak Bayar Pasca-Ambil | Sistem, Kasir | `transaksiService.ts: bolehDiambilPelanggan()` | «extend» UC-14 [Guard 6]: verifikasi pelanggan prioritas boleh ambil cucian dengan status `PIUTANG_PASCA_AMBIL`. |

---

## 🛡️ Implementasi 9 Kondisi Khusus & State Guard UML

| No | Kondisi Khusus UML | Aturan Validasi Sistem (System Guard) | Lokasi Method & Komponen |
|---|---|---|---|
| **Guard 1** | Berat pakaian berubah setelah timbang ulang | Hanya diizinkan saat status `DITERIMA` atau sebelum selesai dicuci. | `transaksiService.ts: updateBeratUlang()` & `PenimbanganUlangModal.tsx` |
| **Guard 2** | Pelanggan meminta ubah jenis layanan | Ditolak jika status produksi sudah $\ge$ `DICUCI`. Hanya boleh saat `DITERIMA`. | `transaksiService.ts: ubahLayananSebelumCuci()` & `TransaksiListPage.tsx` |
| **Guard 3** | Voucher kedaluwarsa & single-use | Ditolak jika status $\neq$ `TERSEDIA` atau `tanggal > masaBerlakuSampai`. Status auto-update ke `KEDALUWARSA`. | `voucherService.ts: cekValiditas()` & `gunakanVoucher()` |
| **Guard 4** | Pakaian hilang selama proses | Dilaporkan pada tahap cuci/kering/setrika $\to$ buat `LaporanKompensasi`, potong tagihan (refund tunai jika > sisa). | `transaksiService.ts: laporPakaianRusakAtauHilang()` & `LaporRusakHilangModal.tsx` |
| **Guard 5** | Pakaian rusak selama proses | Dilaporkan sebelum serah terima $\to$ ubah `kondisiPakaian = RUSAK`, hitung ganti rugi kebijakan memotong sisa tagihan. | `transaksiService.ts: laporPakaianRusakAtauHilang()` |
| **Guard 6** | Pelanggan belum lunas ingin ambil pakaian | Non-prioritas belum lunas diblokir. Prioritas diizinkan ambil dengan status `PIUTANG_PASCA_AMBIL`. | `transaksiService.ts: bolehDiambilPelanggan()` & `PengambilanPelunasanPage.tsx` |
| **Guard 7** | Pengantaran gagal (pelanggan tidak di tempat) | Status diubah menjadi `GAGAL`, sistem otomatis membuat entri `MENUNGGU` baru untuk trip berikutnya (histori lama tidak ditimpa). | `pengantaranService.ts: prosesGagalDanReschedule()` & `ManifestDetailPage.tsx` |
| **Guard 8** | Batal setelah pencucian dimulai | Ditolak jika status $\neq$ `DITERIMA`. Transaksi berstatus $\ge$ `DICUCI` tidak dapat dibatalkan. | `transaksiService.ts: batalkanTransaksi()` & `TransaksiListPage.tsx` |
| **Guard 9** | Perubahan tarif master layanan | `hargaSatuanSnapshot` disalin saat nota dibuat. Mengubah tarif master di katalog tidak mengubah nota lama. | `layananService.ts: ubahTarifMaster()` & `KelolaLayananPage.tsx` |

---

## 🏛️ Arsitektur Direktori Kode

```
d:\Sistem Informasi\
├── src/
│   ├── models/            # 10 Class Interfaces & 8 Enums UML murni
│   │   ├── enums.ts       # StatusProduksi, StatusBayar, StatusPengantaran, dll.
│   │   ├── types.ts       # Pelanggan, TransaksiLaundry, DetailPakaian, Voucher, dll.
│   │   └── index.ts
│   ├── services/          # Business logic, state guards, & repository localStorage
│   │   ├── storage.ts     # LocalStorage persistence & database keys
│   │   ├── seedData.ts    # Seed data lengkap UTS
│   │   ├── pelangganService.ts
│   │   ├── transaksiService.ts
│   │   ├── layananService.ts
│   │   ├── voucherService.ts
│   │   ├── pengantaranService.ts
│   │   └── pembayaranService.ts
│   ├── store/             # Zustand global state management
│   │   └── useAppStore.ts
│   ├── components/        # Reusable UI components
│   │   ├── layout/        # AppLayout, RoleGuard
│   │   └── common/        # StatusBadge, StepperTimeline, PrintableInvoiceModal, ConfirmDialog
│   ├── pages/             # View per peran aktor & modul fitur
│   │   ├── auth/          # RoleSelectPage
│   │   ├── kasir/         # Dashboard, TransaksiBaru, TransaksiList, Pengambilan, Layanan, Voucher
│   │   ├── produksi/      # Kanban Antrean, Modal Timbang Ulang, Modal Lapor Rusak
│   │   ├── kurir/         # ManifestList, BuatManifest, ManifestDetail
│   │   ├── pelanggan/     # PelangganPortalPage
│   │   └── info/          # PetaUmlPage (Dokumentasi lengkap UTS)
│   ├── App.tsx            # Routing & Role Guards
│   ├── main.tsx
│   └── index.css
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

Dibuat dengan bangga untuk pemenuhan **Tugas Tengah Semester (UTS) Ganjil 2026/2027** — **RYDO DANI ALBARU SALMAN (NIM 243107030019)**, Program Studi D3 Manajemen Informatika PSDKU Kota Kediri, Politeknik Negeri Malang.
