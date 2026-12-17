import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { TransaksiService } from '../../services/transaksiService';
import { LayananService } from '../../services/layananService';
import { TransaksiLaundry, DetailPakaian } from '../../models/types';
import { StatusProduksi, StatusBayar } from '../../models/enums';
import { StatusBadge } from '../../components/common/StatusBadge';
import { StepperTimeline } from '../../components/common/StepperTimeline';
import { PrintableInvoiceModal } from '../../components/common/PrintableInvoiceModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import {
  FileText,
  Search,
  Filter,
  Eye,
  Printer,
  XCircle,
  Clock,
  Layers,
  CreditCard,
  Truck,
  AlertTriangle,
  X,
  Edit,
} from 'lucide-react';

export const TransaksiListPage: React.FC = () => {
  const {
    transaksiList,
    pelangganList,
    detailPakaianList,
    layananList,
    pembayaranList,
    riwayatProduksiList,
    laporanKompensasiList,
    detailPengantaranList,
    refreshData,
    showNotification,
  } = useAppStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterProduksi, setFilterProduksi] = useState<string>('ALL');
  const [filterBayar, setFilterBayar] = useState<string>('ALL');

  // Detail Modal / Drawer
  const [selectedTrx, setSelectedTrx] = useState<TransaksiLaundry | null>(null);
  const [activeTab, setActiveTab] = useState<
    'items' | 'bayar' | 'riwayat' | 'kompensasi' | 'antar'
  >('items');

  // Cetak Nota Modal
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [trxToPrint, setTrxToPrint] = useState<TransaksiLaundry | null>(null);

  // Dialog Batalkan Transaksi (Guard 8)
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [trxToCancel, setTrxToCancel] = useState<TransaksiLaundry | null>(null);
  const [alasanBatalInput, setAlasanBatalInput] = useState('Permintaan pelanggan');

  // Modal Ubah Layanan Sebelum Cuci (Guard 2)
  const [isUbahLayananModalOpen, setIsUbahLayananModalOpen] = useState(false);
  const [detailToUbah, setDetailToUbah] = useState<DetailPakaian | null>(null);
  const [selectedLayananBaru, setSelectedLayananBaru] = useState<string>('');

  // Filtered transactions
  const filtered = transaksiList.filter((t) => {
    const cust = pelangganList.find((p) => p.idPelanggan === t.idPelanggan);
    const matchesSearch =
      t.nomorNota.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cust?.namaPelanggan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cust?.noTelepon.includes(searchTerm);

    if (!matchesSearch) return false;
    if (filterProduksi !== 'ALL' && t.statusProduksi !== filterProduksi) return false;
    if (filterBayar !== 'ALL' && t.statusBayar !== filterBayar) return false;
    return true;
  });

  const handleOpenPrint = (trx: TransaksiLaundry) => {
    setTrxToPrint(trx);
    setIsPrintModalOpen(true);
  };

  const handleOpenCancel = (trx: TransaksiLaundry) => {
    setTrxToCancel(trx);
    setIsCancelDialogOpen(true);
  };

  // Guard 8: Batalkan Transaksi
  const handleConfirmCancel = () => {
    if (!trxToCancel) return;
    const res = TransaksiService.batalkanTransaksi(trxToCancel.nomorNota, alasanBatalInput);
    if (res.success) {
      showNotification('success', res.message, 'Transaksi Dibatalkan');
      refreshData();
      if (selectedTrx?.nomorNota === trxToCancel.nomorNota) {
        setSelectedTrx(TransaksiService.getTransaksiByNota(trxToCancel.nomorNota) || null);
      }
    } else {
      showNotification('error', res.message, 'Gagal Membatalkan Transaksi');
    }
    setIsCancelDialogOpen(false);
    setTrxToCancel(null);
  };

  // Guard 2: Ubah Layanan Sebelum Cuci
  const handleOpenUbahLayanan = (item: DetailPakaian) => {
    setDetailToUbah(item);
    setSelectedLayananBaru(item.idLayanan);
    setIsUbahLayananModalOpen(true);
  };

  const handleConfirmUbahLayanan = () => {
    if (!detailToUbah || !selectedLayananBaru) return;
    const res = TransaksiService.ubahLayananSebelumCuci(
      detailToUbah.idDetailPakaian,
      selectedLayananBaru
    );
    if (res.success) {
      showNotification('success', res.message, 'Layanan Diperbarui');
      refreshData();
      if (selectedTrx) {
        setSelectedTrx(TransaksiService.getTransaksiByNota(selectedTrx.nomorNota) || null);
      }
    } else {
      showNotification('error', res.message, 'Perubahan Layanan Ditolak');
    }
    setIsUbahLayananModalOpen(false);
    setDetailToUbah(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="p-2 bg-brand-100 text-brand-700 rounded-xl">
            <FileText className="w-5 h-5" />
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Daftar Seluruh Transaksi Laundry
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Pencarian, pemfilteran status produksi & bayar, pembatalan (Guard 8), serta detail multi-tab komprehensif.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari No. Nota atau nama pelanggan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Produksi Filter */}
          <select
            value={filterProduksi}
            onChange={(e) => setFilterProduksi(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
          >
            <option value="ALL">Semua Status Produksi</option>
            <option value="DITERIMA">Diterima</option>
            <option value="DICUCI">Dicuci</option>
            <option value="DIKERINGKAN">Dikeringkan</option>
            <option value="DISETRIKA">Disetrika</option>
            <option value="SELESAI">Selesai</option>
            <option value="DIBATALKAN">Dibatalkan</option>
          </select>

          {/* Status Bayar Filter */}
          <select
            value={filterBayar}
            onChange={(e) => setFilterBayar(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
          >
            <option value="ALL">Semua Status Bayar</option>
            <option value="LUNAS">Lunas</option>
            <option value="BELUM_LUNAS">Belum Lunas</option>
            <option value="PIUTANG_PASCA_AMBIL">Piutang Pasca-Ambil</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200/60">
              <tr>
                <th className="py-3 px-4">No. Nota</th>
                <th className="py-3 px-4">Pelanggan</th>
                <th className="py-3 px-4">Tanggal Terima</th>
                <th className="py-3 px-4">Status Produksi</th>
                <th className="py-3 px-4">Total Biaya</th>
                <th className="py-3 px-4">Sisa Tagihan</th>
                <th className="py-3 px-4">Status Bayar</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                filtered.map((trx) => {
                  const cust = pelangganList.find((p) => p.idPelanggan === trx.idPelanggan);
                  return (
                    <tr key={trx.nomorNota} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-brand-700">
                        {trx.nomorNota}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-semibold text-slate-900">
                            {cust?.namaPelanggan || 'Pelanggan'}
                          </span>
                          {cust?.isPelangganPrioritas && (
                            <StatusBadge type="prioritas" value={true} />
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {new Date(trx.tanggalPenerimaan).toLocaleDateString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge type="produksi" value={trx.statusProduksi} />
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        Rp {trx.totalHarga.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span
                          className={
                            trx.sisaTagihan === 0 ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'
                          }
                        >
                          Rp {trx.sisaTagihan.toLocaleString('id-ID')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge type="bayar" value={trx.statusBayar} />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center space-x-1.5">
                          <button
                            onClick={() => setSelectedTrx(trx)}
                            className="p-1.5 text-slate-600 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition"
                            title="Buka Detail & Riwayat"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenPrint(trx)}
                            className="p-1.5 text-slate-600 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition"
                            title="Cetak Nota Transaksi"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          {trx.statusProduksi === StatusProduksi.DITERIMA && (
                            <button
                              onClick={() => handleOpenCancel(trx)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                              title="Batalkan Transaksi (Guard 8)"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal / Drawer */}
      {selectedTrx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col border border-slate-100">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  Detail Transaksi Laundry
                </span>
                <div className="flex items-center space-x-2 mt-0.5">
                  <h3 className="text-lg font-black text-slate-900 font-mono">
                    {selectedTrx.nomorNota}
                  </h3>
                  <StatusBadge type="produksi" value={selectedTrx.statusProduksi} />
                  <StatusBadge type="bayar" value={selectedTrx.statusBayar} />
                </div>
              </div>
              <button
                onClick={() => setSelectedTrx(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stepper Timeline Visual */}
            <div className="p-5 border-b border-slate-100 bg-white">
              {(() => {
                const itemsTrx = detailPakaianList.filter(
                  (d) => d.nomorNota === selectedTrx.nomorNota
                );
                const perluSetrika = LayananService.perluTahapSetrika(
                  itemsTrx.map((i) => i.idLayanan)
                );
                const riwayatTrx = riwayatProduksiList.filter(
                  (r) => r.nomorNota === selectedTrx.nomorNota
                );

                return (
                  <StepperTimeline
                    currentStatus={selectedTrx.statusProduksi}
                    perluSetrika={perluSetrika}
                    riwayatList={riwayatTrx}
                  />
                );
              })()}
            </div>

            {/* Tabs Navigation */}
            <div className="flex border-b border-slate-200 px-5 bg-slate-50/50 text-xs font-bold text-slate-600 space-x-4">
              <button
                onClick={() => setActiveTab('items')}
                className={`py-3 border-b-2 transition ${
                  activeTab === 'items'
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                1. Rincian Pakaian & Snapshot ({detailPakaianList.filter((d) => d.nomorNota === selectedTrx.nomorNota).length})
              </button>
              <button
                onClick={() => setActiveTab('bayar')}
                className={`py-3 border-b-2 transition ${
                  activeTab === 'bayar'
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                2. Pembayaran & DP
              </button>
              <button
                onClick={() => setActiveTab('riwayat')}
                className={`py-3 border-b-2 transition ${
                  activeTab === 'riwayat'
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                3. Riwayat Status Produksi
              </button>
              <button
                onClick={() => setActiveTab('kompensasi')}
                className={`py-3 border-b-2 transition ${
                  activeTab === 'kompensasi'
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                4. Kompensasi (Rusak/Hilang)
              </button>
              <button
                onClick={() => setActiveTab('antar')}
                className={`py-3 border-b-2 transition ${
                  activeTab === 'antar'
                    ? 'border-brand-600 text-brand-700'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                5. Pengantaran Kurir
              </button>
            </div>

            {/* Tab Contents */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Tab 1: Items */}
              {activeTab === 'items' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-700 uppercase tracking-wider">
                      Item Cucian Terdaftar
                    </span>
                    {selectedTrx.statusProduksi === StatusProduksi.DITERIMA && (
                      <span className="text-[11px] text-brand-700 bg-brand-50 px-2 py-0.5 rounded-lg border border-brand-200">
                        💡 Guard 2 Aktif: Perubahan layanan diizinkan saat status DITERIMA
                      </span>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {detailPakaianList
                      .filter((d) => d.nomorNota === selectedTrx.nomorNota)
                      .map((item) => {
                        const lay = layananList.find((l) => l.idLayanan === item.idLayanan);
                        return (
                          <div
                            key={item.idDetailPakaian}
                            className="p-3.5 bg-white flex items-center justify-between"
                          >
                            <div>
                              <p className="font-bold text-slate-900">
                                {lay?.namaLayanan || 'Layanan'}{' '}
                                {!lay?.melewatiTahapSetrika && (
                                  <span className="text-amber-800 bg-amber-100 text-[10px] px-1.5 py-0.2 rounded font-bold">
                                    Skip Setrika
                                  </span>
                                )}
                              </p>
                              <p className="text-slate-500 text-[11px]">
                                {item.deskripsiItemPakaian}
                              </p>
                              <div className="mt-1 flex items-center space-x-2">
                                <StatusBadge type="kondisi" value={item.kondisiPakaian} />
                                <span className="text-slate-400">|</span>
                                <span className="text-slate-600">
                                  {lay?.satuanHitung === 'BERAT_KG'
                                    ? `${item.beratKgTimbangUlang ?? item.beratKgAwal} kg`
                                    : `${item.jumlahPcs} pcs`}
                                </span>
                                {item.beratKgTimbangUlang && (
                                  <span className="text-amber-700 font-semibold bg-amber-50 px-1 rounded">
                                    (Timbang Ulang)
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-right flex items-center space-x-3">
                              <div>
                                <p className="font-mono text-slate-500 text-[11px]">
                                  Snapshot: Rp {item.hargaSatuanSnapshot.toLocaleString('id-ID')}
                                </p>
                                <p className="font-mono font-bold text-slate-900 text-sm">
                                  Rp {item.subtotalHarga.toLocaleString('id-ID')}
                                </p>
                              </div>
                              {/* Tombol Uji Guard 2 */}
                              {selectedTrx.statusProduksi === StatusProduksi.DITERIMA && (
                                <button
                                  onClick={() => handleOpenUbahLayanan(item)}
                                  className="p-1.5 text-brand-600 hover:bg-brand-50 rounded-lg border border-brand-200"
                                  title="Ubah Jenis Layanan (Guard 2)"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Tab 2: Pembayaran */}
              {activeTab === 'bayar' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-slate-500">Total Harga Layanan:</p>
                      <p className="font-bold text-sm text-slate-900 font-mono">
                        Rp {selectedTrx.totalHarga.toLocaleString('id-ID')}
                      </p>
                      {selectedTrx.nilaiVoucher > 0 && (
                        <p className="text-emerald-700 mt-1">
                          Voucher ({selectedTrx.kodeVoucher}): -Rp{' '}
                          {selectedTrx.nilaiVoucher.toLocaleString('id-ID')}
                        </p>
                      )}
                      {selectedTrx.totalKompensasi > 0 && (
                        <p className="text-rose-700 mt-1">
                          Kompensasi Rusak/Hilang: -Rp{' '}
                          {selectedTrx.totalKompensasi.toLocaleString('id-ID')}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-slate-500">Total Uang Muka (DP):</p>
                      <p className="font-bold text-sm text-blue-700 font-mono">
                        Rp {selectedTrx.totalDP.toLocaleString('id-ID')}
                      </p>
                      <p className="text-slate-500 mt-1">Sisa Tagihan:</p>
                      <p className="font-black text-base text-brand-700 font-mono">
                        Rp {selectedTrx.sisaTagihan.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  <h4 className="font-bold text-slate-800">Catatan Histori Pembayaran:</h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {pembayaranList
                      .filter((p) => p.nomorNota === selectedTrx.nomorNota)
                      .map((pay) => (
                        <div key={pay.idPembayaran} className="p-3 bg-white flex justify-between">
                          <div>
                            <span className="font-bold text-slate-900">
                              {pay.jenisPembayaran} ({pay.metodeBayar})
                            </span>
                            <p className="text-slate-400 text-[11px]">
                              Oleh {pay.namaPetugasKasir} pada{' '}
                              {new Date(pay.tanggalBayar).toLocaleString('id-ID')}
                            </p>
                          </div>
                          <span className="font-mono font-bold text-slate-900 text-sm">
                            Rp {pay.nominal.toLocaleString('id-ID')}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Riwayat Produksi */}
              {activeTab === 'riwayat' && (
                <div className="space-y-3">
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {riwayatProduksiList
                      .filter((r) => r.nomorNota === selectedTrx.nomorNota)
                      .map((log) => (
                        <div key={log.idRiwayat} className="p-3.5 bg-white flex items-start space-x-3">
                          <Clock className="w-4 h-4 text-brand-600 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <StatusBadge type="produksi" value={log.tahapStatus} />
                              <span className="text-[11px] text-slate-400">
                                {new Date(log.waktuPerubahan).toLocaleString('id-ID')}
                              </span>
                            </div>
                            <p className="text-slate-700 mt-1 font-medium">{log.keteranganTahap}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Petugas: {log.namaPetugasProduksi || log.idPetugasProduksi}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Tab 4: Kompensasi */}
              {activeTab === 'kompensasi' && (
                <div className="space-y-3">
                  {laporanKompensasiList.filter((k) => k.nomorNota === selectedTrx.nomorNota)
                    .length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      Tidak ada laporan insiden kerusakan atau kehilangan pada nota ini. Pakaian dalam kondisi normal.
                    </div>
                  ) : (
                    laporanKompensasiList
                      .filter((k) => k.nomorNota === selectedTrx.nomorNota)
                      .map((komp) => (
                        <div
                          key={komp.idLaporan}
                          className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-rose-900">
                              Laporan {komp.jenisInsiden}: {komp.jenisPakaianTerdampak}
                            </span>
                            <span className="font-bold font-mono text-rose-800 text-sm">
                              Potongan: Rp {komp.nominalKompensasi.toLocaleString('id-ID')}
                            </span>
                          </div>
                          <p className="text-slate-700 text-xs">{komp.deskripsi}</p>
                          <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-rose-200/60">
                            <span>Kebijakan: {komp.persentaseKebijakan}% ganti rugi</span>
                            <span>{new Date(komp.tanggal).toLocaleDateString('id-ID')}</span>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              )}

              {/* Tab 5: Pengantaran */}
              {activeTab === 'antar' && (
                <div className="space-y-3">
                  {!selectedTrx.perluPengantaran ? (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-slate-500">
                      Transaksi ini tidak menggunakan fasilitas antar kurir (Pelanggan mengambil sendiri di outlet).
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="p-3 bg-brand-50 border border-brand-200 rounded-xl text-brand-900">
                        <Truck className="w-4 h-4 inline mr-1.5" />
                        <span>Fasilitas Pengantaran Aktif</span>
                      </div>

                      <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                        {detailPengantaranList
                          .filter((d) => d.nomorNota === selectedTrx.nomorNota)
                          .map((detail, idx) => (
                            <div key={detail.idDetailAntar} className="p-3.5 bg-white space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-800">
                                  Percobaan Pengantaran #{idx + 1}
                                </span>
                                <StatusBadge type="pengantaran" value={detail.statusPengantaran} />
                              </div>
                              <p className="text-slate-600 text-[11px]">
                                Alamat: {detail.alamatTujuan}
                              </p>
                              {detail.namaPenerima && (
                                <p className="text-emerald-700 text-[11px] font-semibold">
                                  Diterima oleh: {detail.namaPenerima}
                                </p>
                              )}
                              {detail.alasanGagal && (
                                <p className="text-rose-700 text-[11px] font-semibold">
                                  Alasan Gagal: {detail.alasanGagal}
                                </p>
                              )}
                              {detail.catatan && (
                                <p className="text-slate-400 text-[10px] italic">
                                  {detail.catatan}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-between items-center">
              <div>
                {selectedTrx.statusProduksi === StatusProduksi.DITERIMA && (
                  <button
                    onClick={() => handleOpenCancel(selectedTrx)}
                    className="inline-flex items-center text-rose-600 hover:text-rose-800 font-bold text-xs"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Batalkan Transaksi Ini (Guard 8)
                  </button>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleOpenPrint(selectedTrx)}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
                >
                  <Printer className="w-3.5 h-3.5 inline mr-1" />
                  Cetak Nota
                </button>
                <button
                  onClick={() => setSelectedTrx(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dialog Batalkan Transaksi (Guard 8) */}
      {isCancelDialogOpen && trxToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100">
            <h3 className="text-base font-bold text-slate-900">
              Batalkan Transaksi ({trxToCancel.nomorNota})
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              [Guard 8] Pembatalan hanya sah dilakukan saat status masih <strong>DITERIMA</strong>.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Alasan Pembatalan:
              </label>
              <textarea
                rows={2}
                value={alasanBatalInput}
                onChange={(e) => setAlasanBatalInput(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>

            <div className="mt-5 flex justify-end space-x-2">
              <button
                onClick={() => setIsCancelDialogOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmCancel}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl"
              >
                Konfirmasi Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ubah Layanan Sebelum Cuci (Guard 2) */}
      {isUbahLayananModalOpen && detailToUbah && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100">
            <h3 className="text-base font-bold text-slate-900">
              Ubah Jenis Layanan (Guard 2)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Mengubah jenis layanan pada item "{detailToUbah.deskripsiItemPakaian}". Hanya diizinkan saat status DITERIMA.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pilih Layanan Baru:
              </label>
              <select
                value={selectedLayananBaru}
                onChange={(e) => setSelectedLayananBaru(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                {layananList.map((l) => (
                  <option key={l.idLayanan} value={l.idLayanan}>
                    {l.namaLayanan} (Tarif: Rp {l.tarifMasterSaatIni.toLocaleString('id-ID')})
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 flex justify-end space-x-2">
              <button
                onClick={() => setIsUbahLayananModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmUbahLayanan}
                className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Modal */}
      {trxToPrint && (
        <PrintableInvoiceModal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
          transaksi={trxToPrint}
          pelanggan={
            pelangganList.find((p) => p.idPelanggan === trxToPrint.idPelanggan) || null
          }
          items={detailPakaianList.filter((d) => d.nomorNota === trxToPrint.nomorNota)}
          pembayaranList={pembayaranList.filter((p) => p.nomorNota === trxToPrint.nomorNota)}
          kompensasiList={laporanKompensasiList.filter((k) => k.nomorNota === trxToPrint.nomorNota)}
        />
      )}
    </div>
  );
};
