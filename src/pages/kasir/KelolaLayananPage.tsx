import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { LayananService } from '../../services/layananService';
import { JenisLayanan } from '../../models/types';
import { SatuanLayanan, KategoriKecepatan } from '../../models/enums';
import {
  Tags,
  Edit2,
  CheckCircle,
  ShieldCheck,
  AlertCircle,
  Clock,
  Sparkles,
  X,
} from 'lucide-react';

export const KelolaLayananPage: React.FC = () => {
  const { layananList, detailPakaianList, transaksiList, refreshData, showNotification } =
    useAppStore();

  const [editingLayanan, setEditingLayanan] = useState<JenisLayanan | null>(null);
  const [tarifBaruInput, setTarifBaruInput] = useState<number>(0);

  const handleOpenEdit = (layanan: JenisLayanan) => {
    setEditingLayanan(layanan);
    setTarifBaruInput(layanan.tarifMasterSaatIni);
  };

  const handleSaveTarif = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLayanan) return;

    const res = LayananService.ubahTarifMaster(editingLayanan.idLayanan, tarifBaruInput);

    if (res.success) {
      showNotification('success', res.message, 'Tarif Master Berhasil Diperbarui [Guard 9]');
      refreshData();
      setEditingLayanan(null);
    } else {
      showNotification('error', res.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="p-2 bg-brand-100 text-brand-700 rounded-xl">
            <Tags className="w-5 h-5" />
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Kelola Master Jenis Layanan & Pembuktian Guard 9
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Katalog master harga, estimasi durasi, dan verifikasi snapshot tarif (perubahan harga master tidak mempengaruhi nota lama).
        </p>
      </div>

      {/* Guard 9 Explanation Box */}
      <div className="bg-gradient-to-r from-brand-50 to-indigo-50 border border-brand-200 rounded-2xl p-5">
        <div className="flex items-start space-x-3">
          <ShieldCheck className="w-6 h-6 text-brand-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-slate-700">
            <h4 className="font-bold text-sm text-brand-950 mb-1">
              Aturan Rekayasa UML Guard 9: Snapshot Harga Layanan
            </h4>
            <p>
              Setiap kali transaksi baru dibuat, nilai tarif dari{' '}
              <code className="bg-white px-1.5 py-0.5 rounded font-mono text-brand-800 border">
                JenisLayanan.tarifMasterSaatIni
              </code>{' '}
              disalin permanen ke{' '}
              <code className="bg-white px-1.5 py-0.5 rounded font-mono text-brand-800 border">
                DetailPakaian.hargaSatuanSnapshot
              </code>
              . Anda dapat mengubah tarif master di bawah ini kapan saja, dan sistem menjamin nota lama tetap memiliki harga asli saat dicetak!
            </p>
          </div>
        </div>
      </div>

      {/* Katalog Layanan Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {layananList.map((lay) => {
          const isKg = lay.satuanHitung === SatuanLayanan.BERAT_KG;
          const isExpress = lay.tingkatKecepatan === KategoriKecepatan.EXPRESS;

          return (
            <div
              key={lay.idLayanan}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-400">
                    {lay.idLayanan}
                  </span>
                  <div className="flex space-x-1">
                    {isExpress && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 rounded-full">
                        ⚡ Express
                      </span>
                    )}
                    {!lay.melewatiTahapSetrika && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-100 text-purple-800 rounded-full">
                        👟 Non-Setrika
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 mt-1">{lay.namaLayanan}</h3>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Satuan Hitung:</span>
                    <span className="font-semibold text-slate-800">{isKg ? 'Berat (Kilogram)' : 'Jumlah (Pcs)'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimasi Durasi:</span>
                    <span className="font-semibold text-slate-800 flex items-center">
                      <Clock className="w-3 h-3 mr-1 text-slate-400" />
                      {lay.estimasiDurasiJam} Jam
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tahap Setrika:</span>
                    <span className="font-semibold text-slate-800">
                      {lay.melewatiTahapSetrika ? 'Ya (Disetrika)' : 'Dilewati (Skip)'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Tarif Master:
                  </span>
                  <span className="text-lg font-black font-mono text-brand-700">
                    Rp {lay.tarifMasterSaatIni.toLocaleString('id-ID')}{' '}
                    <span className="text-xs text-slate-400 font-normal">/ {isKg ? 'kg' : 'pcs'}</span>
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100">
                <button
                  onClick={() => handleOpenEdit(lay)}
                  className="w-full py-2 bg-slate-50 hover:bg-brand-50 hover:text-brand-700 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Ubah Tarif Master</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabel Pembuktian Snapshot Guard 9 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">
            Tabel Pembuktian Snapshot Harga pada Nota Transaksi
          </h3>
          <p className="text-xs text-slate-500">
            Bandingkan harga satuan snapshot pada nota yang sudah tersimpan dengan tarif master saat ini
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200/60">
              <tr>
                <th className="py-3 px-4">No. Nota</th>
                <th className="py-3 px-4">Layanan</th>
                <th className="py-3 px-4">Item Pakaian</th>
                <th className="py-3 px-4">Harga Snapshot di Nota</th>
                <th className="py-3 px-4">Tarif Master Terkini</th>
                <th className="py-3 px-4 text-center">Status Integritas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {detailPakaianList.slice(0, 8).map((detail) => {
                const lay = layananList.find((l) => l.idLayanan === detail.idLayanan);
                const isDifferent = lay && lay.tarifMasterSaatIni !== detail.hargaSatuanSnapshot;

                return (
                  <tr key={detail.idDetailPakaian} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-brand-700">
                      {detail.nomorNota}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {lay?.namaLayanan || detail.idLayanan}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{detail.deskripsiItemPakaian}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      Rp {detail.hargaSatuanSnapshot.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      Rp {lay?.tarifMasterSaatIni.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isDifferent ? (
                        <span className="inline-flex items-center text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                          ✓ Snapshot Terlindungi (Tarif Berubah)
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                          Sesuai Master
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Edit Tarif */}
      {editingLayanan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Ubah Tarif Master</h3>
              <button
                onClick={() => setEditingLayanan(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTarif} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Layanan Terpilih:
                </label>
                <p className="text-xs font-semibold text-brand-700">
                  {editingLayanan.namaLayanan} ({editingLayanan.idLayanan})
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tarif Master Baru (Rp):
                </label>
                <input
                  type="number"
                  step="1000"
                  min="1000"
                  required
                  value={tarifBaruInput}
                  onChange={(e) => setTarifBaruInput(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-500">
                💡 Nota yang sudah dibuat sebelumnya tidak akan terpengaruh karena harga sudah disalin secara snapshot.
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingLayanan(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm"
                >
                  Simpan Tarif Master
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
