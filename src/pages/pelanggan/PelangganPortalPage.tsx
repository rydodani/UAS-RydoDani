import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { TransaksiService } from '../../services/transaksiService';
import { LayananService } from '../../services/layananService';
import { TransaksiLaundry, DetailPakaian } from '../../models/types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { StepperTimeline } from '../../components/common/StepperTimeline';
import {
  Search,
  Sparkles,
  Shirt,
  Calendar,
  Clock,
  Truck,
  CreditCard,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

export const PelangganPortalPage: React.FC = () => {
  const {
    transaksiList,
    pelangganList,
    detailPakaianList,
    riwayatProduksiList,
    detailPengantaranList,
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrx, setSelectedTrx] = useState<TransaksiLaundry | null>(
    transaksiList[0] || null
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const query = searchQuery.trim().toLowerCase();
    const found = transaksiList.find((t) => {
      const cust = pelangganList.find((p) => p.idPelanggan === t.idPelanggan);
      return (
        t.nomorNota.toLowerCase().includes(query) ||
        cust?.noTelepon.includes(query) ||
        cust?.namaPelanggan.toLowerCase().includes(query)
      );
    });

    if (found) {
      setSelectedTrx(found);
    }
  };

  const currentCust = selectedTrx
    ? pelangganList.find((p) => p.idPelanggan === selectedTrx.idPelanggan)
    : null;

  const currentDetails = selectedTrx
    ? detailPakaianList.filter((d) => d.nomorNota === selectedTrx.nomorNota)
    : [];

  const currentRiwayat = selectedTrx
    ? riwayatProduksiList.filter((r) => r.nomorNota === selectedTrx.nomorNota)
    : [];

  const currentPengantaran = selectedTrx
    ? detailPengantaranList.filter((d) => d.nomorNota === selectedTrx.nomorNota)
    : [];

  const perluSetrika = LayananService.perluTahapSetrika(
    currentDetails.map((d) => d.idLayanan)
  );

  return (
    <div className="space-y-6">
      {/* Hero Welcome Card */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg">
        <div className="max-w-2xl">
          <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-white">
            Portal Mandiri Pelanggan CleanWash
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-2">
            Lacak Status Cucian & Rincian Tagihan Anda
          </h2>
          <p className="text-indigo-100 text-xs sm:text-sm mt-2 leading-relaxed">
            Pantau tahapan cuci secara real-time, riwayat audit produksi, konfirmasi pengantaran kurir, serta kejelasan tagihan & kompensasi.
          </p>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="mt-5 flex max-w-lg gap-2">
            <input
              type="text"
              placeholder="Masukkan Nomor Nota (CW-...) atau No. Telepon..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl text-xs sm:text-sm text-slate-800 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400 shadow-sm"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-md active:scale-95 flex items-center"
            >
              <Search className="w-4 h-4 mr-1.5" />
              Lacak
            </button>
          </form>
        </div>
      </div>

      {/* Main Track Display */}
      {selectedTrx ? (
        <div className="space-y-6">
          {/* Status Tracker Box */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Nomor Nota Resmi
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-mono">
                  {selectedTrx.nomorNota}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pemilik: <strong>{currentCust?.namaPelanggan}</strong> | Diterima:{' '}
                  {new Date(selectedTrx.tanggalPenerimaan).toLocaleString('id-ID', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                {currentCust?.isPelangganPrioritas && (
                  <StatusBadge type="prioritas" value={true} />
                )}
                <StatusBadge type="produksi" value={selectedTrx.statusProduksi} />
                <StatusBadge type="bayar" value={selectedTrx.statusBayar} />
              </div>
            </div>

            {/* Stepper Timeline Visual */}
            <div className="py-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">
                Progres Tahapan Laundry:
              </h4>
              <StepperTimeline
                currentStatus={selectedTrx.statusProduksi}
                perluSetrika={perluSetrika}
                riwayatList={currentRiwayat}
              />
            </div>
          </div>

          {/* Details 2 Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Rincian Pakaian & Layanan */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
                <Shirt className="w-4 h-4 mr-2 text-brand-600" />
                Rincian Pakaian Terdaftar
              </h4>

              <div className="divide-y divide-slate-100">
                {currentDetails.map((item, idx) => {
                  const lay = LayananService.getLayananById(item.idLayanan);
                  const isKg = lay?.satuanHitung === 'BERAT_KG';
                  return (
                    <div key={item.idDetailPakaian || idx} className="py-3 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{lay?.namaLayanan}</p>
                        <p className="text-slate-500 text-[11px]">{item.deskripsiItemPakaian}</p>
                        <div className="mt-1 flex items-center space-x-2">
                          <span className="text-slate-600 font-mono font-medium">
                            {isKg
                              ? `${item.beratKgTimbangUlang ?? item.beratKgAwal} kg`
                              : `${item.jumlahPcs} pcs`}
                          </span>
                          {item.kondisiPakaian !== 'NORMAL' && (
                            <StatusBadge type="kondisi" value={item.kondisiPakaian} />
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          Rp {item.subtotalHarga.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ringkasan Tagihan */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
                <CreditCard className="w-4 h-4 mr-2 text-brand-600" />
                Rincian Pembayaran
              </h4>

              <div className="space-y-2 text-xs border-b border-slate-100 pb-3">
                <div className="flex justify-between text-slate-600">
                  <span>Total Harga Layanan:</span>
                  <span className="font-mono font-semibold text-slate-900">
                    Rp {selectedTrx.totalHarga.toLocaleString('id-ID')}
                  </span>
                </div>

                {selectedTrx.nilaiVoucher > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Diskon Voucher ({selectedTrx.kodeVoucher}):</span>
                    <span className="font-mono">- Rp {selectedTrx.nilaiVoucher.toLocaleString('id-ID')}</span>
                  </div>
                )}

                {selectedTrx.totalKompensasi > 0 && (
                  <div className="flex justify-between text-rose-700 font-semibold">
                    <span>Kompensasi Kerusakan/Kehilangan:</span>
                    <span className="font-mono">- Rp {selectedTrx.totalKompensasi.toLocaleString('id-ID')}</span>
                  </div>
                )}

                {selectedTrx.totalDP > 0 && (
                  <div className="flex justify-between text-blue-700 font-semibold">
                    <span>Uang Muka (DP) Terbayar:</span>
                    <span className="font-mono">- Rp {selectedTrx.totalDP.toLocaleString('id-ID')}</span>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
                <div>
                  <span className="text-xs font-bold text-slate-700 block">Sisa Tagihan Pelunasan:</span>
                  <span className="text-[11px] text-slate-400">
                    {selectedTrx.sisaTagihan === 0 ? 'Sudah Lunas' : 'Dilunasi saat serah terima'}
                  </span>
                </div>
                <span
                  className={`text-xl font-black font-mono ${
                    selectedTrx.sisaTagihan === 0 ? 'text-emerald-700' : 'text-brand-700'
                  }`}
                >
                  Rp {selectedTrx.sisaTagihan.toLocaleString('id-ID')}
                </span>
              </div>

              {/* Delivery Info if requested */}
              {selectedTrx.perluPengantaran && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start space-x-2">
                  <Truck className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
                  <div>
                    <strong>Layanan Antar Kurir Aktif:</strong> Paket pakaian Anda akan diantar langsung ke{' '}
                    <em>{currentCust?.alamatLengkap}</em> setelah status Selesai.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-slate-200/80 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">Tidak ada nota yang dipilih.</p>
          <p className="text-xs text-slate-400">
            Ketik nomor nota transaksi atau nomor telepon pada kotak pencarian di atas.
          </p>
        </div>
      )}
    </div>
  );
};
