import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { TransaksiService } from '../../services/transaksiService';
import { VoucherService } from '../../services/voucherService';
import { PrintableInvoiceModal } from '../../components/common/PrintableInvoiceModal';
import { TransaksiLaundry, DetailPakaian } from '../../models/types';
import { SatuanLayanan, StatusProduksi } from '../../models/enums';
import {
  PlusCircle,
  Trash2,
  Ticket,
  Truck,
  CreditCard,
  Printer,
  Sparkles,
  AlertCircle,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';

interface FormRowItem {
  id: string;
  idLayanan: string;
  deskripsiItemPakaian: string;
  beratKg: number;
  jumlahPcs: number;
}

export const TransaksiBaruPage: React.FC = () => {
  const { pelangganList, layananList, refreshData, showNotification } = useAppStore();

  // Form Fields
  const [selectedPelangganId, setSelectedPelangganId] = useState<string>(
    pelangganList[0]?.idPelanggan || ''
  );
  const [perluPengantaran, setPerluPengantaran] = useState<boolean>(false);
  const [catatanKhusus, setCatatanKhusus] = useState<string>('');

  // Items State (UC-03)
  const [items, setItems] = useState<FormRowItem[]>([
    {
      id: '1',
      idLayanan: layananList[1]?.idLayanan || 'LAY-02', // Cuci Setrika Reguler default
      deskripsiItemPakaian: 'Pakaian Harian Campur',
      beratKg: 4,
      jumlahPcs: 0,
    },
  ]);

  // Voucher State (UC-05)
  const [kodeVoucherInput, setKodeVoucherInput] = useState<string>('');
  const [appliedVoucher, setAppliedVoucher] = useState<{
    kode: string;
    potongan: number;
  } | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  // Pembayaran DP (UC-07)
  const [nominalDP, setNominalDP] = useState<number>(0);
  const [metodeBayarDP, setMetodeBayarDP] = useState<string>('Tunai');

  // Modal Cetak Nota
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [lastCreatedTrx, setLastCreatedTrx] = useState<TransaksiLaundry | null>(null);
  const [lastCreatedDetails, setLastCreatedDetails] = useState<DetailPakaian[]>([]);

  // Selected Pelanggan Object
  const selectedPelanggan = pelangganList.find((p) => p.idPelanggan === selectedPelangganId);

  // Add Item Row
  const handleAddItem = () => {
    const defaultLayanan = layananList[0] || null;
    const isKg = defaultLayanan?.satuanHitung === SatuanLayanan.BERAT_KG;
    setItems((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        idLayanan: defaultLayanan?.idLayanan || 'LAY-01',
        deskripsiItemPakaian: '',
        beratKg: isKg ? 2 : 0,
        jumlahPcs: isKg ? 0 : 1,
      },
    ]);
  };

  // Remove Item Row
  const handleRemoveItem = (id: string) => {
    if (items.length === 1) {
      showNotification('warning', 'Transaksi harus memiliki minimal 1 rincian pakaian.');
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Update Item Row
  const handleUpdateItem = (id: string, updates: Partial<FormRowItem>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = { ...item, ...updates };
          // If layanan changed, adjust default qty
          if (updates.idLayanan) {
            const lay = layananList.find((l) => l.idLayanan === updates.idLayanan);
            if (lay?.satuanHitung === SatuanLayanan.BERAT_KG) {
              updated.beratKg = updated.beratKg || 2;
              updated.jumlahPcs = 0;
            } else {
              updated.jumlahPcs = updated.jumlahPcs || 1;
              updated.beratKg = 0;
            }
          }
          return updated;
        }
        return item;
      })
    );
  };

  // Kalkulasi Harga Real-time (UC-04)
  const calculateItemSubtotal = (item: FormRowItem) => {
    const lay = layananList.find((l) => l.idLayanan === item.idLayanan);
    if (!lay) return 0;
    const rate = lay.tarifMasterSaatIni;
    if (lay.satuanHitung === SatuanLayanan.BERAT_KG) {
      return Math.round(item.beratKg * rate);
    } else {
      return Math.round(item.jumlahPcs * rate);
    }
  };

  const totalHargaAwal = items.reduce((sum, item) => sum + calculateItemSubtotal(item), 0);
  const nilaiPotongan = appliedVoucher ? Math.min(appliedVoucher.potongan, totalHargaAwal) : 0;
  const totalSetelahVoucher = Math.max(0, totalHargaAwal - nilaiPotongan);
  const sisaTagihan = Math.max(0, totalSetelahVoucher - nominalDP);

  // Handle Apply Voucher (Guard 3)
  const handleApplyVoucher = () => {
    if (!kodeVoucherInput.trim()) {
      setVoucherError('Masukkan kode voucher terlebih dahulu.');
      return;
    }

    setVoucherError(null);
    const result = VoucherService.cekValiditas(kodeVoucherInput.trim());

    if (!result.valid) {
      setAppliedVoucher(null);
      setVoucherError(result.message);
      showNotification('error', result.message, 'Validasi Voucher Ditolak');
    } else if (result.voucher) {
      setAppliedVoucher({
        kode: result.voucher.nomorVoucher,
        potongan: result.voucher.nilaiPotongan,
      });
      showNotification('success', result.message, 'Voucher Berhasil Diterapkan');
    }
  };

  const handleCancelVoucher = () => {
    setAppliedVoucher(null);
    setKodeVoucherInput('');
    setVoucherError(null);
  };

  // Submit Transaksi
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPelangganId) {
      showNotification('error', 'Silakan pilih pelanggan terlebih dahulu.');
      return;
    }

    // Validate items
    for (const item of items) {
      const lay = layananList.find((l) => l.idLayanan === item.idLayanan);
      if (lay?.satuanHitung === SatuanLayanan.BERAT_KG && item.beratKg <= 0) {
        showNotification('error', 'Berat pakaian harus lebih besar dari 0 kg.');
        return;
      }
      if (lay?.satuanHitung === SatuanLayanan.JUMLAH_PCS && item.jumlahPcs <= 0) {
        showNotification('error', 'Jumlah pcs harus lebih besar dari 0.');
        return;
      }
      if (!item.deskripsiItemPakaian.trim()) {
        showNotification('error', 'Harap isi deskripsi pakaian pada tiap baris.');
        return;
      }
    }

    const payload = {
      idPelanggan: selectedPelangganId,
      items: items.map((i) => ({
        idLayanan: i.idLayanan,
        deskripsiItemPakaian: i.deskripsiItemPakaian.trim(),
        beratKgAwal: i.beratKg,
        jumlahPcs: i.jumlahPcs,
      })),
      kodeVoucher: appliedVoucher ? appliedVoucher.kode : undefined,
      nominalDP,
      metodeBayarDP,
      metodePenyerahan: (perluPengantaran ? 'Jemput' : 'Langsung') as 'Langsung' | 'Jemput',
      perluPengantaran,
      catatanKhusus: catatanKhusus.trim(),
    };

    const res = TransaksiService.buatTransaksiBaru(payload);

    if (res.success && res.transaksi && res.items) {
      showNotification('success', res.message, 'Penerimaan Berhasil');
      refreshData();
      setLastCreatedTrx(res.transaksi);
      setLastCreatedDetails(res.items);
      setIsInvoiceModalOpen(true);

      // Reset Form to initial clean state
      setItems([
        {
          id: Date.now().toString(),
          idLayanan: layananList[1]?.idLayanan || 'LAY-02',
          deskripsiItemPakaian: '',
          beratKg: 3,
          jumlahPcs: 0,
        },
      ]);
      setAppliedVoucher(null);
      setKodeVoucherInput('');
      setNominalDP(0);
      setCatatanKhusus('');
      setPerluPengantaran(false);
    } else {
      showNotification('error', res.message, 'Gagal Membuat Transaksi');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="p-2 bg-brand-100 text-brand-700 rounded-xl">
            <PlusCircle className="w-5 h-5" />
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            UC-02 s/d UC-07: Penerimaan Transaksi Laundry Baru
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Form terpadu mencatat pelanggan, multi-layanan (berat vs jumlah), snapshot harga master, voucher, opsi antar, & uang muka (DP).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Pilih Pelanggan */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center">
                  <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold inline-flex items-center justify-center mr-2">
                    1
                  </span>
                  Data Pelanggan (UC-01 & UC-02)
                </h3>
                {selectedPelanggan && (
                  <StatusBadge type="prioritas" value={selectedPelanggan.isPelangganPrioritas} />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pilih Pelanggan Terdaftar
                  </label>
                  <select
                    value={selectedPelangganId}
                    onChange={(e) => setSelectedPelangganId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 bg-white"
                  >
                    {pelangganList.map((p) => (
                      <option key={p.idPelanggan} value={p.idPelanggan}>
                        {p.namaPelanggan} ({p.isPelangganPrioritas ? '★ Prioritas' : 'Reguler'}) — {p.noTelepon}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedPelanggan && (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                    <p className="font-semibold text-slate-800">{selectedPelanggan.namaPelanggan}</p>
                    <p className="text-slate-500 text-[11px] mt-0.5">{selectedPelanggan.alamatLengkap}</p>
                    {selectedPelanggan.isPelangganPrioritas && (
                      <p className="text-amber-800 font-bold text-[11px] mt-1">
                        ★ Hak Bayar Pasca-Ambil Aktif (Plafon: Rp{' '}
                        {selectedPelanggan.batasKreditPascaAmbil.toLocaleString('id-ID')})
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Step 2: Daftar Pakaian & Layanan (UC-03 & UC-04) */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center">
                  <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold inline-flex items-center justify-center mr-2">
                    2
                  </span>
                  Rincian Layanan & Pakaian (UC-03 & UC-04)
                </h3>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="inline-flex items-center text-xs font-bold text-brand-600 hover:text-brand-800 bg-brand-50 px-3 py-1.5 rounded-xl border border-brand-200"
                >
                  <PlusCircle className="w-4 h-4 mr-1.5" />
                  Tambah Baris Cucian
                </button>
              </div>

              <div className="space-y-3">
                {items.map((item, index) => {
                  const currentLayanan = layananList.find((l) => l.idLayanan === item.idLayanan);
                  const isKg = currentLayanan?.satuanHitung === SatuanLayanan.BERAT_KG;
                  const itemSubtotal = calculateItemSubtotal(item);

                  return (
                    <div
                      key={item.id}
                      className="p-4 bg-slate-50/70 border border-slate-200 rounded-2xl space-y-3 relative group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-500">
                          Item #{index + 1}{' '}
                          {!currentLayanan?.melewatiTahapSetrika && (
                            <span className="text-amber-700 bg-amber-100 text-[10px] font-bold px-2 py-0.5 rounded-full ml-1">
                              👟 Skip Setrika
                            </span>
                          )}
                        </span>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-slate-400 hover:text-rose-600 transition"
                            title="Hapus baris ini"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        {/* Jenis Layanan */}
                        <div className="sm:col-span-5">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Jenis Layanan
                          </label>
                          <select
                            value={item.idLayanan}
                            onChange={(e) => handleUpdateItem(item.id, { idLayanan: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 bg-white"
                          >
                            {layananList.map((l) => (
                              <option key={l.idLayanan} value={l.idLayanan}>
                                {l.namaLayanan} ({l.satuanHitung === SatuanLayanan.BERAT_KG ? 'Kg' : 'Pcs'} - Rp{' '}
                                {l.tarifMasterSaatIni.toLocaleString('id-ID')})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Deskripsi Pakaian */}
                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Keterangan Item / Pakaian
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Misal: Kemeja kantor / Sepatu sneaker"
                            value={item.deskripsiItemPakaian}
                            onChange={(e) =>
                              handleUpdateItem(item.id, { deskripsiItemPakaian: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 bg-white"
                          />
                        </div>

                        {/* Kuantitas (Berat vs Jumlah Pcs) */}
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            {isKg ? 'Berat Awal (Kg)' : 'Jumlah (Pcs)'}
                          </label>
                          <div className="flex items-center space-x-2">
                            {isKg ? (
                              <input
                                type="number"
                                step="0.5"
                                min="0.5"
                                required
                                value={item.beratKg}
                                onChange={(e) =>
                                  handleUpdateItem(item.id, { beratKg: parseFloat(e.target.value) || 0 })
                                }
                                className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 bg-white font-mono"
                              />
                            ) : (
                              <input
                                type="number"
                                min="1"
                                required
                                value={item.jumlahPcs}
                                onChange={(e) =>
                                  handleUpdateItem(item.id, {
                                    jumlahPcs: parseInt(e.target.value, 10) || 0,
                                  })
                                }
                                className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 bg-white font-mono"
                              />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Baris Subtotal Item */}
                      <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200/60">
                        <span className="text-slate-500 text-[11px]">
                          Tarif Master Snapshot: Rp{' '}
                          {currentLayanan?.tarifMasterSaatIni.toLocaleString('id-ID')} /{' '}
                          {isKg ? 'kg' : 'pcs'}
                        </span>
                        <span className="font-bold text-slate-900 font-mono">
                          Subtotal: Rp {itemSubtotal.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Opsi Pengantaran & Catatan (UC-06) */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center">
                <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold inline-flex items-center justify-center mr-2">
                  3
                </span>
                Opsi Pengantaran & Catatan (UC-06)
              </h3>

              <div className="space-y-3">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-start space-x-3">
                  <input
                    type="checkbox"
                    id="antarCheck"
                    checked={perluPengantaran}
                    onChange={(e) => setPerluPengantaran(e.target.checked)}
                    className="w-4 h-4 mt-0.5 text-brand-600 rounded focus:ring-brand-500"
                  />
                  <label htmlFor="antarCheck" className="text-xs text-slate-700 cursor-pointer">
                    <span className="font-bold text-slate-900 block">
                      Perlu Pengantaran Kurir (Antar ke Alamat Pelanggan)
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      Jika dicentang, nota ini akan otomatis muncul pada antrean pembuatan manifest pengantaran kurir setelah statusnya <strong>SELESAI</strong>.
                    </span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Catatan Khusus Cucian (Opsional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Contoh: Pisahkan kemeja putih, jangan terlalu panas saat setrika, dll."
                    value={catatanKhusus}
                    onChange={(e) => setCatatanKhusus(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Summary Column: Voucher, DP, & Final Checkout (UC-05 & UC-07) */}
          <div className="space-y-6">
            {/* Voucher Section (UC-05 & Guard 3) */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center space-x-2">
                <Ticket className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">Voucher Diskon (UC-05)</h3>
              </div>
              <p className="text-[11px] text-slate-500">
                Gunakan kode voucher promo. Sistem akan memvalidasi masa berlaku & single-use lock [Guard 3].
              </p>

              {!appliedVoucher ? (
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Contoh: CWPROMO10"
                      value={kodeVoucherInput}
                      onChange={(e) => setKodeVoucherInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs font-mono uppercase rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500"
                    />
                    <button
                      type="button"
                      onClick={handleApplyVoucher}
                      className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl transition"
                    >
                      Terapkan
                    </button>
                  </div>
                  {voucherError && (
                    <div className="p-2 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-[11px] leading-tight flex items-start space-x-1.5">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <span>{voucherError}</span>
                    </div>
                  )}
                  <div className="text-[10px] text-slate-400 bg-slate-50 p-2 rounded-lg">
                    💡 Kode demo: <strong>CWPROMO10</strong> (Rp10rb), <strong>CWHEMAT20</strong> (Rp20rb), <strong>CWEXPIRED5</strong> (Uji Kedaluwarsa).
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                      Voucher Terpasang
                    </span>
                    <span className="text-xs font-bold text-emerald-950 font-mono">
                      {appliedVoucher.kode} (-Rp {appliedVoucher.potongan.toLocaleString('id-ID')})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelVoucher}
                    className="text-xs text-rose-600 font-bold hover:underline"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>

            {/* Ringkasan Biaya & DP (UC-07) */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Ringkasan Biaya Transaksi
              </h3>

              <div className="space-y-2 text-xs border-b border-slate-100 pb-3">
                <div className="flex justify-between text-slate-600">
                  <span>Total Harga Awal:</span>
                  <span className="font-bold text-slate-900 font-mono">
                    Rp {totalHargaAwal.toLocaleString('id-ID')}
                  </span>
                </div>

                {appliedVoucher && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Diskon Voucher ({appliedVoucher.kode}):</span>
                    <span className="font-mono">- Rp {nilaiPotongan.toLocaleString('id-ID')}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-900 font-bold pt-1 border-t border-slate-100">
                  <span>Net Setelah Diskon:</span>
                  <span className="font-mono">Rp {totalSetelahVoucher.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Input Uang Muka (DP) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Pembayaran Uang Muka (DP) (UC-07)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="5000"
                    min="0"
                    max={totalSetelahVoucher}
                    value={nominalDP}
                    onChange={(e) => setNominalDP(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 font-mono"
                  />
                  <select
                    value={metodeBayarDP}
                    onChange={(e) => setMetodeBayarDP(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Tunai">Tunai</option>
                    <option value="Transfer QRIS">Transfer QRIS</option>
                    <option value="Transfer Bank">Transfer Bank</option>
                  </select>
                </div>
                <div className="flex gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setNominalDP(0)}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600"
                  >
                    Tanpa DP
                  </button>
                  <button
                    type="button"
                    onClick={() => setNominalDP(Math.round(totalSetelahVoucher / 2))}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600"
                  >
                    DP 50%
                  </button>
                  <button
                    type="button"
                    onClick={() => setNominalDP(totalSetelahVoucher)}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600"
                  >
                    Bayar Lunas
                  </button>
                </div>
              </div>

              {/* Sisa Tagihan */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-700">Sisa Tagihan Pelunasan:</span>
                  <span
                    className={`text-base font-black font-mono ${
                      sisaTagihan === 0 ? 'text-emerald-700' : 'text-brand-700'
                    }`}
                  >
                    Rp {sisaTagihan.toLocaleString('id-ID')}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500">
                  {sisaTagihan === 0 ? '✓ Transaksi dibayar Lunas di awal.' : 'Sisa dilunasi saat pakaian diambil / diantar.'}
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition active:scale-95 flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Simpan Transaksi & Cetak Nota</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Printable Invoice Modal */}
      <PrintableInvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        transaksi={lastCreatedTrx}
        pelanggan={selectedPelanggan || null}
        items={lastCreatedDetails}
      />
    </div>
  );
};
