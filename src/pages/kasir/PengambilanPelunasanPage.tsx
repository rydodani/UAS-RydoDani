import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { TransaksiService } from '../../services/transaksiService';
import { PelangganService } from '../../services/pelangganService';
import { TransaksiLaundry } from '../../models/types';
import { StatusProduksi, StatusBayar } from '../../models/enums';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrintableInvoiceModal } from '../../components/common/PrintableInvoiceModal';
import {
  CheckCircle,
  Search,
  AlertTriangle,
  CreditCard,
  Printer,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Info,
} from 'lucide-react';

export const PengambilanPelunasanPage: React.FC = () => {
  const {
    transaksiList,
    pelangganList,
    detailPakaianList,
    pembayaranList,
    laporanKompensasiList,
    refreshData,
    showNotification,
  } = useAppStore();

  const [searchNota, setSearchNota] = useState('');
  const [selectedTrx, setSelectedTrx] = useState<TransaksiLaundry | null>(null);

  // Form Pelunasan
  const [nominalBayar, setNominalBayar] = useState<number>(0);
  const [metodeBayar, setMetodeBayar] = useState<string>('Tunai');

  // Cetak Modal
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Filter nota yang sudah SELESAI
  const notaSiapAmbil = transaksiList.filter(
    (t) => t.statusProduksi === StatusProduksi.SELESAI && !t.perluPengantaran
  );

  const handleSelectNota = (trx: TransaksiLaundry) => {
    setSelectedTrx(trx);
    setNominalBayar(trx.sisaTagihan);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchNota.trim()) return;

    const found = transaksiList.find(
      (t) =>
        t.nomorNota.toLowerCase().includes(searchNota.trim().toLowerCase()) ||
        pelangganList
          .find((p) => p.idPelanggan === t.idPelanggan)
          ?.namaPelanggan.toLowerCase()
          .includes(searchNota.trim().toLowerCase())
    );

    if (found) {
      handleSelectNota(found);
    } else {
      showNotification('error', `Nota "${searchNota}" tidak ditemukan.`);
    }
  };

  // Evaluasi Guard 6
  const guardStatus = selectedTrx
    ? TransaksiService.bolehDiambilPelanggan(selectedTrx.nomorNota)
    : null;

  const handleProsesPengambilan = () => {
    if (!selectedTrx) return;

    const res = TransaksiService.prosesPengambilanDanPelunasan({
      nomorNota: selectedTrx.nomorNota,
      nominalBayar,
      metodeBayar,
    });

    if (res.success) {
      showNotification('success', res.message, 'Serah Terima Pakaian Berhasil');
      refreshData();
      const updated = TransaksiService.getTransaksiByNota(selectedTrx.nomorNota);
      setSelectedTrx(updated || null);
    } else {
      showNotification('error', res.message, 'Serah Terima Ditolak [Guard 6]');
    }
  };

  const selectedCust = selectedTrx
    ? pelangganList.find((p) => p.idPelanggan === selectedTrx.idPelanggan)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="p-2 bg-brand-100 text-brand-700 rounded-xl">
            <CheckCircle className="w-5 h-5" />
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            UC-14 & UC-15: Pengambilan Pakaian & Pelunasan
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Verifikasi kesiapan cucian, pelunasan sisa tagihan, dan validasi hak bayar pasca-ambil pelanggan prioritas (Guard 6).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Cari & Antrean Siap Ambil */}
        <div className="space-y-4">
          {/* Quick Search */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <form onSubmit={handleSearch} className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Cari Nomor Nota / Nama Pelanggan:
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Contoh: CW-20261118-0004"
                  value={searchNota}
                  onChange={(e) => setSearchNota(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl transition"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Antrean Siap Ambil (SELESAI & Ambil Sendiri) */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Antrean Cucian Selesai
              </h3>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                {notaSiapAmbil.length} Nota
              </span>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {notaSiapAmbil.map((trx) => {
                const cust = pelangganList.find((p) => p.idPelanggan === trx.idPelanggan);
                const isSelected = selectedTrx?.nomorNota === trx.nomorNota;
                return (
                  <div
                    key={trx.nomorNota}
                    onClick={() => handleSelectNota(trx)}
                    className={`p-3 rounded-xl border cursor-pointer transition text-xs ${
                      isSelected
                        ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-100'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-mono font-bold text-brand-700">{trx.nomorNota}</span>
                      <StatusBadge type="bayar" value={trx.statusBayar} />
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-semibold text-slate-800">
                        {cust?.namaPelanggan || 'Pelanggan'}
                      </span>
                      {cust?.isPelangganPrioritas && (
                        <StatusBadge type="prioritas" value={true} />
                      )}
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] text-slate-500 font-mono">
                      <span>Total: Rp {trx.totalHarga.toLocaleString('id-ID')}</span>
                      <span className={trx.sisaTagihan === 0 ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                        Sisa: Rp {trx.sisaTagihan.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Detail Verifikasi Ambil & Form Pelunasan (2 Cols) */}
        <div className="lg:col-span-2">
          {selectedTrx ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
              {/* Header Box */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                    Nota Terpilih
                  </span>
                  <h3 className="text-xl font-black text-slate-900 font-mono">
                    {selectedTrx.nomorNota}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Pelanggan: <strong>{selectedCust?.namaPelanggan}</strong> ({selectedCust?.noTelepon})
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <StatusBadge type="produksi" value={selectedTrx.statusProduksi} />
                  <StatusBadge type="bayar" value={selectedTrx.statusBayar} />
                  <button
                    onClick={() => setIsPrintModalOpen(true)}
                    className="p-2 text-slate-600 hover:text-brand-600 bg-slate-100 rounded-xl"
                    title="Cetak Nota"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Rincian Finansial Box */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block">Total Biaya:</span>
                  <span className="font-bold text-slate-900 font-mono text-sm">
                    Rp {selectedTrx.totalHarga.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block">Voucher / Kompensasi:</span>
                  <span className="font-bold text-emerald-700 font-mono text-sm">
                    - Rp {(selectedTrx.nilaiVoucher + selectedTrx.totalKompensasi).toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block">DP Terbayar:</span>
                  <span className="font-bold text-blue-700 font-mono text-sm">
                    Rp {selectedTrx.totalDP.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="p-3 bg-brand-50/60 rounded-xl border border-brand-200">
                  <span className="text-brand-800 font-semibold block">Sisa Tagihan:</span>
                  <span
                    className={`font-black font-mono text-base ${
                      selectedTrx.sisaTagihan === 0 ? 'text-emerald-700' : 'text-brand-700'
                    }`}
                  >
                    Rp {selectedTrx.sisaTagihan.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Guard 6 Status Banner */}
              {guardStatus && (
                <div
                  className={`p-4 rounded-xl border flex items-start space-x-3 text-xs leading-relaxed ${
                    guardStatus.boleh
                      ? guardStatus.isPrioritas && selectedTrx.sisaTagihan > 0
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  {guardStatus.boleh ? (
                    <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-600" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600" />
                  )}
                  <div>
                    <h4 className="font-bold">
                      {guardStatus.boleh
                        ? guardStatus.isPrioritas && selectedTrx.sisaTagihan > 0
                          ? 'Pelanggan Prioritas: Hak Bayar Pasca-Ambil Sah (Guard 6)'
                          : 'Verifikasi Lunas: Pakaian Siap Diserahkan'
                        : 'Penyerahan Diblokir: Belum Lunas (Guard 6)'}
                    </h4>
                    <p className="mt-1">{guardStatus.alasan}</p>
                  </div>
                </div>
              )}

              {/* Form Input Pelunasan (Jika ada sisa tagihan) */}
              {selectedTrx.sisaTagihan > 0 && (
                <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200 space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                    Proses Pembayaran Pelunasan di Kasir (UC-14)
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nominal Bayar Pelunasan (Rp)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max={selectedTrx.sisaTagihan}
                        value={nominalBayar}
                        onChange={(e) => setNominalBayar(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Metode Pembayaran
                      </label>
                      <select
                        value={metodeBayar}
                        onChange={(e) => setMetodeBayar(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="Tunai">Tunai</option>
                        <option value="Transfer QRIS">Transfer QRIS</option>
                        <option value="Transfer Bank">Transfer Bank</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setNominalBayar(selectedTrx.sisaTagihan)}
                      className="text-xs px-3 py-1 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 font-semibold text-slate-700"
                    >
                      Bayar Penuh Sisa Tagihan (Rp {selectedTrx.sisaTagihan.toLocaleString('id-ID')})
                    </button>
                    {selectedCust?.isPelangganPrioritas && (
                      <button
                        type="button"
                        onClick={() => setNominalBayar(0)}
                        className="text-xs px-3 py-1 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-700 font-bold"
                      >
                        Ambil Dulu Tanpa Bayar (Piutang Pasca-Ambil)
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Action Button Serah Terima */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleProsesPengambilan}
                  disabled={!guardStatus?.boleh && nominalBayar < selectedTrx.sisaTagihan}
                  className={`px-6 py-3 rounded-xl font-bold text-xs flex items-center space-x-2 transition shadow-md active:scale-95 ${
                    guardStatus?.boleh || nominalBayar >= selectedTrx.sisaTagihan
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>
                    {nominalBayar >= selectedTrx.sisaTagihan
                      ? 'Lunasi & Serahkan Pakaian ke Pelanggan'
                      : selectedCust?.isPelangganPrioritas
                      ? 'Serahkan Pakaian (Catat Piutang Pasca-Ambil)'
                      : 'Serahkan Pakaian (Wajib Lunas)'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Info className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                Pilih Nota Cucian untuk Diproses
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Pilih salah satu nota selesai dari antrean di sebelah kiri atau lakukan pencarian nomor nota untuk memulai verifikasi serah terima pakaian.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Printable Invoice Modal */}
      {selectedTrx && (
        <PrintableInvoiceModal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
          transaksi={selectedTrx}
          pelanggan={selectedCust || null}
          items={detailPakaianList.filter((d) => d.nomorNota === selectedTrx.nomorNota)}
          pembayaranList={pembayaranList.filter((p) => p.nomorNota === selectedTrx.nomorNota)}
          kompensasiList={laporanKompensasiList.filter((k) => k.nomorNota === selectedTrx.nomorNota)}
        />
      )}
    </div>
  );
};
