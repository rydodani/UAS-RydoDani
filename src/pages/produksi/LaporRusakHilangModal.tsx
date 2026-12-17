import React, { useState } from 'react';
import { TransaksiLaundry, DetailPakaian } from '../../models/types';
import { TransaksiService } from '../../services/transaksiService';
import { LayananService } from '../../services/layananService';
import { useAppStore } from '../../store/useAppStore';
import { AlertTriangle, X, ShieldAlert, Sparkles } from 'lucide-react';

interface LaporRusakHilangModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaksi: TransaksiLaundry;
  detailPakaian: DetailPakaian;
}

export const LaporRusakHilangModal: React.FC<LaporRusakHilangModalProps> = ({
  isOpen,
  onClose,
  transaksi,
  detailPakaian,
}) => {
  const { refreshData, showNotification } = useAppStore();

  const [jenisInsiden, setJenisInsiden] = useState<'Rusak' | 'Hilang'>('Rusak');
  const [persentase, setPersentase] = useState<number>(50); // 50% untuk rusak, 100% untuk hilang
  const [deskripsi, setDeskripsi] = useState<string>('');
  const [nominalKustom, setNominalKustom] = useState<number>(0);

  if (!isOpen) return null;

  const lay = LayananService.getLayananById(detailPakaian.idLayanan);
  const calculatedNominal =
    nominalKustom > 0
      ? nominalKustom
      : Math.round((detailPakaian.subtotalHarga * persentase) / 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskripsi.trim()) {
      showNotification('error', 'Keterangan insiden kerusakan/kehilangan wajib diisi.');
      return;
    }

    const res = TransaksiService.laporPakaianRusakAtauHilang({
      nomorNota: transaksi.nomorNota,
      idDetail: detailPakaian.idDetailPakaian,
      jenisInsiden,
      deskripsi: deskripsi.trim(),
      persentaseKebijakan: persentase,
      nominalKompensasiKustom: nominalKustom > 0 ? nominalKustom : undefined,
    });

    if (res.success) {
      showNotification('warning', res.message, `Laporan ${jenisInsiden} Tercatat [Guard 4/5]`);
      refreshData();
      onClose();
    } else {
      showNotification('error', res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-rose-100 text-rose-700 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-slate-900">
              UC-10: Lapor Pakaian Rusak / Hilang
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
            <p className="font-bold text-slate-900">{detailPakaian.deskripsiItemPakaian}</p>
            <p className="text-slate-600">
              Layanan: {lay?.namaLayanan} | Subtotal: Rp{' '}
              {detailPakaian.subtotalHarga.toLocaleString('id-ID')}
            </p>
            <p className="text-slate-500 font-mono">Nota: {transaksi.nomorNota}</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Jenis Insiden:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setJenisInsiden('Rusak');
                  setPersentase(50);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                  jenisInsiden === 'Rusak'
                    ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                ⚠️ Pakaian Rusak (Guard 5)
              </button>
              <button
                type="button"
                onClick={() => {
                  setJenisInsiden('Hilang');
                  setPersentase(100);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                  jenisInsiden === 'Hilang'
                    ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                🚨 Pakaian Hilang (Guard 4)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Kebijakan Ganti Rugi (% dari Subtotal Item):
            </label>
            <div className="flex items-center space-x-2">
              <select
                value={persentase}
                onChange={(e) => setPersentase(Number(e.target.value))}
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value={25}>25% Ganti Rugi (Kerusakan Ringan)</option>
                <option value={50}>50% Ganti Rugi (Kerusakan Sedang / Standar)</option>
                <option value={75}>75% Ganti Rugi (Kerusakan Berat)</option>
                <option value={100}>100% Ganti Rugi (Pakaian Hilang / Rusak Total)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nominal Kompensasi Dihitung:
            </label>
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between">
              <span className="text-xs text-rose-800">Potongan Tagihan:</span>
              <span className="font-mono font-black text-rose-900 text-base">
                Rp {calculatedNominal.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Keterangan Insiden Kerusakan / Kehilangan:
            </label>
            <textarea
              required
              rows={2}
              placeholder="Contoh: Kancing kemeja lepas saat dicuci mesin putar cepat..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Sisa Tagihan Impact */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
            <p>
              Sisa Tagihan Saat Ini: <strong>Rp {transaksi.sisaTagihan.toLocaleString('id-ID')}</strong>
            </p>
            <p>
              Sisa Setelah Kompensasi:{' '}
              <strong className="text-slate-900 font-mono">
                Rp {Math.max(0, transaksi.sisaTagihan - calculatedNominal).toLocaleString('id-ID')}
              </strong>
            </p>
            {calculatedNominal > transaksi.sisaTagihan && (
              <p className="text-emerald-700 font-bold">
                ★ Catatan: Kompensasi melebihi sisa tagihan, timbul kewajiban Refund Tunai ke pelanggan sebesar Rp{' '}
                {(calculatedNominal - transaksi.sisaTagihan).toLocaleString('id-ID')}.
              </p>
            )}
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
              className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm"
            >
              Simpan Laporan Kompensasi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
