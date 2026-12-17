import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { VoucherService } from '../../services/voucherService';
import { Voucher } from '../../models/types';
import { StatusVoucher } from '../../models/enums';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  Ticket,
  PlusCircle,
  Calendar,
  Lock,
  CheckCircle,
  X,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const KelolaVoucherPage: React.FC = () => {
  const { voucherList, refreshData, showNotification } = useAppStore();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [nomorVoucher, setNomorVoucher] = useState('');
  const [nilaiPotongan, setNilaiPotongan] = useState<number>(15000);
  const [mulai, setMulai] = useState(new Date().toISOString().slice(0, 10));
  const [sampai, setSampai] = useState('2026-12-31');

  const handleAddVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomorVoucher.trim()) {
      showNotification('error', 'Nomor/kode voucher wajib diisi!');
      return;
    }

    const res = VoucherService.tambahVoucher({
      nomorVoucher: nomorVoucher.trim(),
      nilaiPotongan,
      masaBerlakuMulai: mulai,
      masaBerlakuSampai: sampai,
      statusPenggunaan: StatusVoucher.TERSEDIA,
    });

    if (res.success) {
      showNotification('success', res.message, 'Voucher Ditambahkan');
      refreshData();
      setIsAddModalOpen(false);
      setNomorVoucher('');
    } else {
      showNotification('error', res.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-brand-100 text-brand-700 rounded-xl">
              <Ticket className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Kelola Voucher Diskon (UC-05)
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Validasi masa berlaku [Guard 3], penguncian penggunaan tunggal (single-use lock), & audit pemakaian pada nota.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-md transition active:scale-95"
        >
          <PlusCircle className="w-4 h-4 mr-2" />
          Tambah Voucher Baru
        </button>
      </div>

      {/* Info Card Guard 3 */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-start space-x-3 text-xs text-slate-600">
        <Sparkles className="w-5 h-5 text-brand-600 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-slate-900 mb-0.5">
            Mekanisme Guard 3 & Single-Use Lock UML
          </h4>
          <p>
            Voucher hanya dapat digunakan 1 kali. Begitu transaksi dibuat, voucher dikunci menjadi status{' '}
            <span className="font-semibold text-slate-800">DIGUNAKAN</span> dan dicatat foreign key{' '}
            <code className="bg-slate-100 px-1 rounded font-mono">digunakanPadaNota</code>. Jika transaksi melewati tanggal batas akhir, voucher otomatis berstatus{' '}
            <span className="font-semibold text-rose-700">KEDALUWARSA</span> dan diskon ditolak.
          </p>
        </div>
      </div>

      {/* Voucher Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {voucherList.map((voucher) => {
          const isDigunakan = voucher.statusPenggunaan === StatusVoucher.DIGUNAKAN;
          const isKedaluwarsa = voucher.statusPenggunaan === StatusVoucher.KEDALUWARSA;

          return (
            <div
              key={voucher.nomorVoucher}
              className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between transition ${
                isDigunakan
                  ? 'border-slate-200 bg-slate-50/50 opacity-80'
                  : isKedaluwarsa
                  ? 'border-rose-200 bg-rose-50/30'
                  : 'border-brand-200 ring-2 ring-brand-50'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Kupon Diskon
                    </span>
                    <h3 className="text-xl font-black font-mono tracking-tight text-slate-900 mt-0.5">
                      {voucher.nomorVoucher}
                    </h3>
                  </div>
                  <StatusBadge type="voucher" value={voucher.statusPenggunaan} />
                </div>

                <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200/70 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Nilai Potongan:</span>
                  <span className="text-base font-black font-mono text-emerald-700">
                    Rp {voucher.nilaiPotongan.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <div className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                    <span>
                      Berlaku: {voucher.masaBerlakuMulai} s/d {voucher.masaBerlakuSampai}
                    </span>
                  </div>
                  {isDigunakan && (
                    <div className="flex items-center text-slate-700 font-semibold pt-1">
                      <Lock className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                      <span>Terkunci pada Nota: {voucher.digunakanPadaNota || '-'}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Aturan: 1x Pakai</span>
                {voucher.statusPenggunaan === StatusVoucher.TERSEDIA && (
                  <span className="text-emerald-700 font-bold">✓ Siap Digunakan</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Tambah Voucher */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Tambah Voucher Baru</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddVoucher} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kode / Nomor Voucher
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: CWDISKON25"
                  value={nomorVoucher}
                  onChange={(e) => setNomorVoucher(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 text-xs font-mono uppercase rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nilai Potongan Diskon (Rp)
                </label>
                <input
                  type="number"
                  step="5000"
                  min="5000"
                  required
                  value={nilaiPotongan}
                  onChange={(e) => setNilaiPotongan(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Mulai Berlaku
                  </label>
                  <input
                    type="date"
                    required
                    value={mulai}
                    onChange={(e) => setMulai(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Berlaku Sampai
                  </label>
                  <input
                    type="date"
                    required
                    value={sampai}
                    onChange={(e) => setSampai(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm"
                >
                  Simpan Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
