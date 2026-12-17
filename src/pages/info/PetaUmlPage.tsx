import React from 'react';
import {
  BookOpen,
  ShieldCheck,
  CheckCircle,
  Sparkles,
  GitBranch,
  Layers,
  GraduationCap,
  ExternalLink,
} from 'lucide-react';

export const PetaUmlPage: React.FC = () => {
  const useCaseList = [
    {
      code: 'UC-01',
      name: 'Mengelola Data Pelanggan',
      actor: 'Petugas Kasir',
      location: '/kasir/pelanggan (PelangganPage.tsx)',
      desc: 'Mencatat identitas pelanggan, alamat antar-jemput, batas kredit, dan flag isPelangganPrioritas untuk hak bayar pasca-ambil.',
    },
    {
      code: 'UC-02',
      name: 'Mencatat Penerimaan Transaksi',
      actor: 'Pelanggan, Kasir',
      location: '/kasir/transaksi-baru (TransaksiBaruPage.tsx)',
      desc: 'Use case utama penerimaan cucian dan penerbitan nomor nota otomatis CW-YYYYMMDD-XXXX (include UC-03 & UC-04).',
    },
    {
      code: 'UC-03',
      name: 'Mencatat Daftar & Rincian Pakaian',
      actor: 'Petugas Kasir',
      location: '/kasir/transaksi-baru (DetailPakaian row input)',
      desc: 'Mencatat multi-layanan dan multi-item pakaian: berat (kg) vs jumlah (pcs), deskripsi, dan snapshot harga satuan.',
    },
    {
      code: 'UC-04',
      name: 'Menghitung Total Harga Layanan',
      actor: 'Sistem CleanWash',
      location: 'transaksiService.ts & TransaksiBaruPage.tsx',
      desc: 'Kalkulasi otomatis subtotal per baris dan akumulasi total harga sesuai satuan hitung (kg/pcs) dan tingkat kecepatan.',
    },
    {
      code: 'UC-05',
      name: 'Memvalidasi & Gunakan Voucher',
      actor: 'Pelanggan, Kasir',
      location: 'voucherService.ts & /kasir/voucher',
      desc: 'Validasi masa berlaku voucher [Guard 3] dan penguncian single-use lock pada transaksi (digunakanPadaNota).',
    },
    {
      code: 'UC-06',
      name: 'Memilih Layanan Antar-Jemput',
      actor: 'Pelanggan, Kasir',
      location: '/kasir/transaksi-baru (perluPengantaran toggle)',
      desc: 'Menandai apakah cucian memerlukan penjemputan atau pengantaran kurir setelah status SELESAI.',
    },
    {
      code: 'UC-07',
      name: 'Memproses Pembayaran Uang Muka (DP)',
      actor: 'Pelanggan, Kasir',
      location: '/kasir/transaksi-baru & pembayaranService.ts',
      desc: 'Mencatat pembayaran DP saat penyerahan pakaian awal dan mencetak nota resmi kasir.',
    },
    {
      code: 'UC-08',
      name: 'Memperbarui Status Produksi',
      actor: 'Petugas Produksi',
      location: '/produksi/antrean (ProduksiAntreanPage.tsx)',
      desc: 'State machine alur produksi: Diterima → Dicuci → Dikeringkan → [Disetrika] → Selesai. Layanan Sepatu otomatis skip setrika.',
    },
    {
      code: 'UC-09',
      name: 'Mencatat Penimbangan Ulang',
      actor: 'Petugas Produksi',
      location: 'PenimbanganUlangModal.tsx (Guard 1)',
      desc: 'Menimbang ulang pakaian saat status DITERIMA / sebelum dicuci; sistem otomatis menghitung ulang subtotal dan sisa tagihan.',
    },
    {
      code: 'UC-10',
      name: 'Lapor Rusak/Hilang & Kompensasi',
      actor: 'Petugas Produksi',
      location: 'LaporRusakHilangModal.tsx (Guard 4/5)',
      desc: 'Mencatat insiden kerusakan/kehilangan, menghitung ganti rugi kebijakan, dan memotong sisa tagihan (atau refund tunai).',
    },
    {
      code: 'UC-11',
      name: 'Mengelola Pengantaran (Manifest)',
      actor: 'Petugas Kurir',
      location: '/kurir/buat-manifest (BuatManifestPage.tsx)',
      desc: 'Mengelompokkan banyak nota SELESAI dari beberapa pelanggan berbeda ke dalam 1 trip pengantaran per sesi.',
    },
    {
      code: 'UC-12',
      name: 'Update Status Antar',
      actor: 'Petugas Kurir',
      location: '/kurir/manifest/:id (ManifestDetailPage.tsx)',
      desc: 'Memperbarui status pengantaran: Menunggu → Diambil → Dalam Perjalanan → Diterima (dengan nama penerima).',
    },
    {
      code: 'UC-13',
      name: 'Menjadwalkan Ulang Gagal Antar',
      actor: 'Petugas Kurir',
      location: 'pengantaranService.ts & ManifestDetailPage.tsx',
      desc: 'Mencatat status GAGAL saat pelanggan tidak di tempat, dan otomatis membuat entri MENUNGGU baru untuk trip berikutnya [Guard 7].',
    },
    {
      code: 'UC-14',
      name: 'Pengambilan & Pelunasan Pakaian',
      actor: 'Pelanggan, Kasir',
      location: '/kasir/pengambilan (PengambilanPelunasanPage.tsx)',
      desc: 'Proses serah terima pakaian di kasir, pelunasan sisa tagihan, dan pencatatan status LUNAS.',
    },
    {
      code: 'UC-15',
      name: 'Verifikasi Hak Bayar Pasca-Ambil',
      actor: 'Sistem, Kasir',
      location: 'transaksiService.ts (Guard 6)',
      desc: 'Pengecekan bolehDiambilPelanggan(): pelanggan non-prioritas wajib lunas; pelanggan prioritas diizinkan ambil dengan status PIUTANG_PASCA_AMBIL.',
    },
  ];

  const guardList = [
    {
      no: 'Guard 1',
      nama: 'Timbang Ulang Sebelum Selesai Cuci',
      aturan: 'updateBeratUlang() hanya valid saat status DITERIMA / sebelum selesai dicuci.',
      lokasi: 'transaksiService.ts: updateBeratUlang() & PenimbanganUlangModal.tsx',
      dampak: 'Disimpan di beratKgTimbangUlang, otomatis hitung ulang subtotalHarga, totalHarga, dan sisaTagihan.',
    },
    {
      no: 'Guard 2',
      nama: 'Ubah Layanan Hanya Sebelum Cuci',
      aturan: 'ubahLayananSebelumCuci() ditolak jika statusProduksi sudah >= DICUCI.',
      lokasi: 'transaksiService.ts: ubahLayananSebelumCuci() & TransaksiListPage.tsx',
      dampak: 'Hanya valid saat status DITERIMA. Mencegah perubahan biaya deterjen/air yang sudah terpakai.',
    },
    {
      no: 'Guard 3',
      nama: 'Voucher Kedaluwarsa & Single-Use Lock',
      aturan: 'Voucher ditolak jika status != TERSEDIA atau tanggal > masaBerlakuSampai.',
      lokasi: 'voucherService.ts: cekValiditas() & gunakanVoucher()',
      dampak: 'Status otomatis diubah ke KEDALUWARSA; voucher yang sudah dipakai dikunci pada nomorNota terkait.',
    },
    {
      no: 'Guard 4',
      nama: 'Pakaian Hilang Selama Produksi',
      aturan: 'Dapat dilaporkan saat tahap DICUCI, DIKERINGKAN, atau DISETRIKA.',
      lokasi: 'transaksiService.ts: laporPakaianRusakAtauHilang() & LaporRusakHilangModal.tsx',
      dampak: 'Buat objek LaporanKompensasi (Hilang), kondisiPakaian=HILANG, totalKompensasi bertambah memotong sisa tagihan (atau refund tunai).',
    },
    {
      no: 'Guard 5',
      nama: 'Pakaian Rusak Selama Produksi',
      aturan: 'Dapat dilaporkan sebelum cucian diserahkan ke pelanggan.',
      lokasi: 'transaksiService.ts: laporPakaianRusakAtauHilang()',
      dampak: 'kondisiPakaian=RUSAK, kompensasi memotong sisa tagihan.',
    },
    {
      no: 'Guard 6',
      nama: 'Hak Ambil Pakaian (Prioritas vs Lunas)',
      aturan: 'bolehDiambilPelanggan() = statusBayar == LUNAS || isPelangganPrioritas == true.',
      lokasi: 'transaksiService.ts: bolehDiambilPelanggan() & PengambilanPelunasanPage.tsx',
      dampak: 'Non-prioritas belum lunas diblokir. Prioritas diizinkan ambil dengan statusBayar = PIUTANG_PASCA_AMBIL.',
    },
    {
      no: 'Guard 7',
      nama: 'Pengantaran Gagal & Reschedule Otomatis',
      aturan: 'Terjadi saat DALAM_PERJALANAN -> pelanggan tidak di tempat.',
      lokasi: 'pengantaranService.ts: prosesGagalDanReschedule()',
      dampak: 'DetailPengantaran saat ini diubah ke GAGAL. Sistem membuat entri baru status MENUNGGU untuk trip berikutnya (histori lama utuh).',
    },
    {
      no: 'Guard 8',
      nama: 'Pembatalan Hanya Saat Diterima',
      aturan: 'batalkanTransaksi() hanya sah saat statusProduksi == DITERIMA.',
      lokasi: 'transaksiService.ts: batalkanTransaksi() & TransaksiListPage.tsx',
      dampak: 'Jika sudah DICUCI/DIKERINGKAN/DISETRIKA -> ditolak karena proses operasional telah berjalan. Voucher dilepas jika batal.',
    },
    {
      no: 'Guard 9',
      nama: 'Snapshot Tarif Master Tidak Mengubah Nota Lama',
      aturan: 'hargaSatuanSnapshot disalin permanen dari JenisLayanan.tarifMasterSaatIni saat nota dibuat.',
      lokasi: 'layananService.ts: ubahTarifMaster() & /kasir/layanan (KelolaLayananPage.tsx)',
      dampak: 'Perubahan tarif master di katalog layanan TIDAK PERNAH mengubah nilai nota yang sudah diterbitkan.',
    },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Info Mahasiswa */}
      <div className="bg-gradient-to-r from-blue-900 via-brand-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-amber-400 text-amber-950 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-2">
              <GraduationCap className="w-4 h-4" />
              <span>Dokumentasi Ujian Tengah Semester (UTS) Ganjil 2026/2027</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Peta Pemodelan UML & Implementasi Sistem CleanWash
            </h1>
            <p className="text-blue-200 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Mata Kuliah: Analisis & Pemodelan Perangkat Lunak (UML 2.5) — Program Studi D3 Manajemen Informatika PSDKU Kediri, Politeknik Negeri Malang.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-xs space-y-1">
            <p className="text-blue-200">Nama Mahasiswa:</p>
            <p className="font-bold text-white text-sm">RYDO DANI ALBARU SALMAN</p>
            <p className="text-blue-200 mt-2">Nomor Induk Mahasiswa (NIM):</p>
            <p className="font-mono font-bold text-amber-300 text-sm">243107030019</p>
            <p className="text-blue-200 mt-2">Kelas / Angkatan:</p>
            <p className="font-semibold text-white">3C — Manajemen Informatika (PSDKU Kediri)</p>
          </div>
        </div>
      </div>

      {/* Bagian 1: Pemetaan Use Case Diagram */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <span className="p-2 bg-brand-100 text-brand-700 rounded-xl">
            <BookOpen className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Bagian 1: Pemetaan 15 Use Case UML (UC-01 s/d UC-15) ke Aplikasi
            </h2>
            <p className="text-xs text-slate-500">
              Sesuai dengan Use Case Diagram Sistem Informasi Manajemen Laundry "CleanWash" (Gambar 3.1)
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200/60">
                <tr>
                  <th className="py-3 px-4 w-20">Kode</th>
                  <th className="py-3 px-4">Nama Use Case</th>
                  <th className="py-3 px-4">Aktor Utama</th>
                  <th className="py-3 px-4">Halaman UI / Komponen</th>
                  <th className="py-3 px-4">Deskripsi Fungsional UML</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {useCaseList.map((uc) => (
                  <tr key={uc.code} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-brand-700">
                      {uc.code}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">{uc.name}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {uc.actor}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-indigo-700 font-semibold">
                      {uc.location}
                    </td>
                    <td className="py-3 px-4 text-slate-600 leading-snug">{uc.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bagian 2: Pemetaan 9 Kondisi Khusus Guard UML */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Bagian 2: Pemetaan 9 Kondisi Khusus Guard UML & Lokasi Kode
            </h2>
            <p className="text-xs text-slate-500">
              Implementasi business rules, validasi transisi status, serta penanganan exception di sistem
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200/60">
                <tr>
                  <th className="py-3 px-4 w-24">Nomor Guard</th>
                  <th className="py-3 px-4">Nama Kondisi Khusus</th>
                  <th className="py-3 px-4">Aturan Validasi Sistem (System Guard)</th>
                  <th className="py-3 px-4">Lokasi Method / Kode</th>
                  <th className="py-3 px-4">Solusi & Dampak Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {guardList.map((g) => (
                  <tr key={g.no} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-700">
                      {g.no}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{g.nama}</td>
                    <td className="py-3.5 px-4 text-slate-700 leading-snug">{g.aturan}</td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-brand-700 font-semibold">
                      {g.lokasi}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 leading-snug">{g.dampak}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bagian 3: Ringkasan Model Kelas & Kardinalitas */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <span className="p-2 bg-purple-100 text-purple-700 rounded-xl">
            <Layers className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Bagian 3: Arsitektur 10 Class & Multiplicity UML (Gambar 3.4)
            </h2>
            <p className="text-xs text-slate-500">
              Relasi asosiasi, komposisi (◆), dan kardinalitas antar entitas basis data
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
            <span className="font-bold text-slate-900 block text-sm">
              1. Pelanggan → TransaksiLaundry (1 : 0..*)
            </span>
            <p className="text-slate-600 leading-relaxed">
              Satu pelanggan dapat memiliki banyak transaksi. Menyimpan flag <code>isPelangganPrioritas</code> untuk hak bayar pasca-ambil.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
            <span className="font-bold text-slate-900 block text-sm">
              2. TransaksiLaundry ◆→ DetailPakaian (1 : 1..*)
            </span>
            <p className="text-slate-600 leading-relaxed">
              Komposisi (Composition ◆): 1 nota terdiri dari minimal 1 baris pakaian, menyimpan <code>hargaSatuanSnapshot</code> dari master JenisLayanan.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
            <span className="font-bold text-slate-900 block text-sm">
              3. TransaksiLaundry ↔ Voucher (0..1 : 0..1)
            </span>
            <p className="text-slate-600 leading-relaxed">
              Relasi opsional 1-to-1. Status dikunci menjadi <code>DIGUNAKAN</code> saat diterapkan untuk mencegah pemakaian ulang.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
            <span className="font-bold text-slate-900 block text-sm">
              4. TransaksiLaundry ◆→ Pembayaran (1 : 0..*)
            </span>
            <p className="text-slate-600 leading-relaxed">
              Komposisi pencatatan pembayaran bertahap: pembayaran Uang Muka (DP) di awal dan Pelunasan Akhir saat pakaian diambil.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
            <span className="font-bold text-slate-900 block text-sm">
              5. TransaksiLaundry → RiwayatStatusProduksi (1 : 1..*)
            </span>
            <p className="text-slate-600 leading-relaxed">
              Log audit trail setiap transisi tahapan cuci, lengkap dengan waktu (timestamp) dan identitas petugas produksi.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
            <span className="font-bold text-slate-900 block text-sm">
              6. DetailPakaian → LaporanKompensasi (1 : 0..1)
            </span>
            <p className="text-slate-600 leading-relaxed">
              Pencatatan insiden rusak atau hilang pada potong pakaian spesifik beserta persentase ganti rugi kebijakan laundry.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
            <span className="font-bold text-slate-900 block text-sm">
              7. Pengantaran → DetailPengantaran (1 : 1..*)
            </span>
            <p className="text-slate-600 leading-relaxed">
              1 Manifest trip membawa banyak paket nota milik beberapa pelanggan sekaligus dalam satu perjalanan rute kurir.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
            <span className="font-bold text-slate-900 block text-sm">
              8. Petugas (Kurir) → Pengantaran (1 : 0..*)
            </span>
            <p className="text-slate-600 leading-relaxed">
              Satu orang kurir dapat menangani beberapa sesi pengantaran dalam satu hari (Pagi, Siang, dan Sore).
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5">
            <span className="font-bold text-slate-900 block text-sm">
              9. TransaksiLaundry → DetailPengantaran (1 : 0..*)
            </span>
            <p className="text-slate-600 leading-relaxed">
              Mendukung histori percobaan pengantaran gagal (0..*) tanpa menghapus riwayat saat pengantaran dijadwalkan ulang.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
