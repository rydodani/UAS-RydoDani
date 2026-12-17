import React, { useState } from 'react';
import { TransaksiLaundry, DetailPakaian } from '../../models/types';
import { TransaksiService } from '../../services/transaksiService';
import { LayananService } from '../../services/layananService';
import { useAppStore } from '../../store/useAppStore';
import { Scale, X, AlertCircle } from 'lucide-react';

interface PenimbanganUlangModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaksi: TransaksiLaundry;
  detailPakaian: DetailPakaian;
}

export const PenimbanganUlangModal: React.FC<PenimbanganUlangModalProps> = ({
  isOpen,
  onClose,
  transaksi,
  detailPakaian,
}) => {
  const { refreshData, showNotification } = useAppStore();
  const [beratBaru, setBeratBaru] = useState<number>(
    detailPakaian.beratKgTimbangUlang ?? detailPakaian.beratKgAwal
  );

  if (!isOpen) return null;

  const lay = LayananService.getLayananById(detailPakaian.idLayanan);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = TransaksiService.updateBeratUlang(
      detailPakaian.idDetailPakaian,
      beratBaru
    );

    if (res.success) {
      showNotification('success', res.message, 'Timbang Ulang Berhasil [Guard 1]');
      refreshData();
      onClose();
    } else {
      showNotification('error', res.message, 'Timbang Ulang Ditolak [Guard 1]');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-brand-100 text-brand-700 rounded-lg">
              <Scale className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-slate-900">
              UC-09: Penimbangan Ulang Pakaian
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
            <p className="font-bold text-slate-900">{detailPakaian.deskripsiItemPakaian}</p>
            <p className="text-slate-600">Layanan: {lay?.namaLayanan}</p>
            <p className="text-slate-500 font-mono">
              Nota: {transaksi.nomorNota} | Status Saat Ini: <strong>{transaksi.statusProduksi}</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-100 rounded-xl">
              <span className="text-slate-500 block">Berat Awal:</span>
              <span className="font-bold font-mono text-sm text-slate-800">
                {detailPakaian.beratKgAwal} kg
              </span>
            </div>
            <div className="p-3 bg-brand-50 rounded-xl border border-brand-200">
              <span className="text-brand-700 block">Tarif Snapshot:</span>
              <span className="font-bold font-mono text-sm text-brand-900">
                Rp {detailPakaian.hargaSatuanSnapshot.toLocaleString('id-ID')} / kg
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Berat Hasil Timbang Ulang (Kg):
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              required
              value={beratBaru}
              onChange={(e) => setBeratBaru(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Subtotal baru dihitung: {beratBaru} kg × Rp {detailPakaian.hargaSatuanSnapshot} ={' '}
              <strong className="text-slate-700 font-mono">
                Rp {Math.round(beratBaru * detailPakaian.hargaSatuanSnapshot).toLocaleString('id-ID')}
              </strong>
            </p>
          </div>

          {/* Guard 1 Hint */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 text-xs leading-relaxed flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
            <span>
              <strong>Aturan Guard 1:</strong> Penimbangan ulang hanya diizinkan saat status masih{' '}
              <em>DITERIMA</em> atau sebelum selesai dicuci. Total transaksi dan sisa tagihan akan otomatis disesuaikan.
            </span>
          </div>

          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm"
            >
              Simpan Timbang Ulang
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
