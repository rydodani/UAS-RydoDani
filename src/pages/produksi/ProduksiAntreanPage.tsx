import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { TransaksiService } from '../../services/transaksiService';
import { LayananService } from '../../services/layananService';
import { TransaksiLaundry, DetailPakaian } from '../../models/types';
import { StatusProduksi } from '../../models/enums';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PenimbanganUlangModal } from './PenimbanganUlangModal';
import { LaporRusakHilangModal } from './LaporRusakHilangModal';
import {
  Factory,
  ArrowRight,
  Scale,
  AlertTriangle,
  Sparkles,
  Clock,
  Shirt,
  Info,
} from 'lucide-react';

export const ProduksiAntreanPage: React.FC = () => {
  const {
    transaksiList,
    pelangganList,
    detailPakaianList,
    refreshData,
    showNotification,
  } = useAppStore();

  // Modals
  const [timbangModalData, setTimbangModalData] = useState<{
    trx: TransaksiLaundry;
    detail: DetailPakaian;
  } | null>(null);

  const [rusakModalData, setRusakModalData] = useState<{
    trx: TransaksiLaundry;
    detail: DetailPakaian;
  } | null>(null);

  // Filter out cancelled transactions
  const activeTrx = transaksiList.filter(
    (t) => t.statusProduksi !== StatusProduksi.DIBATALKAN
  );

  const columns: { status: StatusProduksi; title: string; color: string; badgeColor: string }[] = [
    { status: StatusProduksi.DITERIMA, title: '1. Diterima', color: 'border-blue-400 bg-blue-50/20', badgeColor: 'bg-blue-100 text-blue-800' },
    { status: StatusProduksi.DICUCI, title: '2. Dicuci', color: 'border-cyan-400 bg-cyan-50/20', badgeColor: 'bg-cyan-100 text-cyan-800' },
    { status: StatusProduksi.DIKERINGKAN, title: '3. Dikeringkan', color: 'border-amber-400 bg-amber-50/20', badgeColor: 'bg-amber-100 text-amber-800' },
    { status: StatusProduksi.DISETRIKA, title: '4. Disetrika', color: 'border-purple-400 bg-purple-50/20', badgeColor: 'bg-purple-100 text-purple-800' },
    { status: StatusProduksi.SELESAI, title: '5. Selesai', color: 'border-emerald-400 bg-emerald-50/20', badgeColor: 'bg-emerald-100 text-emerald-800' },
  ];

  // Advance Status
  const handleAdvance = (trx: TransaksiLaundry) => {
    const items = detailPakaianList.filter((d) => d.nomorNota === trx.nomorNota);
    const idLayananList = items.map((i) => i.idLayanan);
    const perluSetrika = LayananService.perluTahapSetrika(idLayananList);

    let nextStatus: StatusProduksi | null = null;
    let keterangan = '';

    if (trx.statusProduksi === StatusProduksi.DITERIMA) {
      nextStatus = StatusProduksi.DICUCI;
      keterangan = 'Pakaian dimasukkan ke mesin cuci';
    } else if (trx.statusProduksi === StatusProduksi.DICUCI) {
      nextStatus = StatusProduksi.DIKERINGKAN;
      keterangan = 'Pakaian selesai dicuci dan masuk tahap pengeringan';
    } else if (trx.statusProduksi === StatusProduksi.DIKERINGKAN) {
      if (!perluSetrika) {
        // [Guard: Non-Setrika] Langsung lompat ke SELESAI
        nextStatus = StatusProduksi.SELESAI;
        keterangan = 'Pakaian non-setrika selesai dikeringkan & finishing (melewati tahap setrika)';
      } else {
        nextStatus = StatusProduksi.DISETRIKA;
        keterangan = 'Pakaian kering masuk ke meja penyetrikaan uap';
      }
    } else if (trx.statusProduksi === StatusProduksi.DISETRIKA) {
      nextStatus = StatusProduksi.SELESAI;
      keterangan = 'Penyetrikaan selesai, pakaian dilipat rapi & siap diambil/diantar';
    }

    if (nextStatus) {
      const res = TransaksiService.updateStatusProduksi(
        trx.nomorNota,
        nextStatus,
        'PET-PROD-01',
        keterangan
      );
      if (res.success) {
        showNotification('success', res.message, 'Status Produksi Diperbarui');
        refreshData();
      } else {
        showNotification('error', res.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <Factory className="w-5 h-5" />
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            UC-08: Antrean Produksi Laundry (Kanban State Machine)
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Alur kerja mesin cuci: Diterima → Dicuci → Dikeringkan → [Disetrika] → Selesai. Layanan Sepatu (non-setrika) otomatis melewati tahap Disetrika [Guard UML].
        </p>
      </div>

      {/* Kanban Board Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
        {columns.map((col) => {
          const cards = activeTrx.filter((t) => t.statusProduksi === col.status);

          return (
            <div
              key={col.status}
              className={`rounded-2xl border ${col.color} bg-white p-3.5 shadow-xs flex flex-col min-h-[480px]`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <span className="font-bold text-xs text-slate-800 tracking-tight">
                  {col.title}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${col.badgeColor}`}
                >
                  {cards.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-3 flex-1 overflow-y-auto">
                {cards.length === 0 ? (
                  <div className="text-center py-10 text-[11px] text-slate-400">
                    Tidak ada antrean
                  </div>
                ) : (
                  cards.map((trx) => {
                    const cust = pelangganList.find((p) => p.idPelanggan === trx.idPelanggan);
                    const items = detailPakaianList.filter((d) => d.nomorNota === trx.nomorNota);
                    const idLayananList = items.map((i) => i.idLayanan);
                    const perluSetrika = LayananService.perluTahapSetrika(idLayananList);

                    return (
                      <div
                        key={trx.nomorNota}
                        className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs hover:shadow-md transition space-y-3 group"
                      >
                        {/* Card Header */}
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="font-mono font-bold text-xs text-brand-700 block">
                              {trx.nomorNota}
                            </span>
                            <span className="font-semibold text-slate-900 text-xs">
                              {cust?.namaPelanggan || 'Pelanggan'}
                            </span>
                          </div>
                          {!perluSetrika && (
                            <span
                              className="text-[9px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded"
                              title="Guard non-setrika: Langsung Dikeringkan -> Selesai"
                            >
                              👟 Non-Setrika
                            </span>
                          )}
                        </div>

                        {/* Items preview */}
                        <div className="bg-slate-50 p-2 rounded-lg text-[11px] text-slate-600 space-y-1">
                          {items.map((it) => (
                            <div key={it.idDetailPakaian} className="flex justify-between items-center">
                              <span className="truncate max-w-[130px]">
                                {it.deskripsiItemPakaian}
                              </span>
                              <span className="font-mono text-slate-400">
                                {it.beratKgTimbangUlang ?? it.beratKgAwal > 0
                                  ? `${it.beratKgTimbangUlang ?? it.beratKgAwal} kg`
                                  : `${it.jumlahPcs} pcs`}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Special Actions for Produksi */}
                        <div className="pt-2 border-t border-slate-100 space-y-1.5">
                          {/* Tombol Timbang Ulang (UC-09 & Guard 1) */}
                          {(trx.statusProduksi === StatusProduksi.DITERIMA ||
                            trx.statusProduksi === StatusProduksi.DICUCI) && (
                            <button
                              type="button"
                              onClick={() => {
                                const itemKg = items.find((i) => i.beratKgAwal > 0);
                                if (itemKg) {
                                  setTimbangModalData({ trx, detail: itemKg });
                                } else {
                                  showNotification('info', 'Transaksi ini tidak memiliki item berbasis berat (kg).');
                                }
                              }}
                              className="w-full py-1 text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-brand-50 hover:text-brand-700 rounded-lg transition flex items-center justify-center space-x-1"
                            >
                              <Scale className="w-3 h-3" />
                              <span>Timbang Ulang (UC-09)</span>
                            </button>
                          )}

                          {/* Tombol Lapor Rusak/Hilang (UC-10 & Guard 4/5) */}
                          {trx.statusProduksi !== StatusProduksi.SELESAI && (
                            <button
                              type="button"
                              onClick={() => {
                                const targetItem = items[0];
                                if (targetItem) {
                                  setRusakModalData({ trx, detail: targetItem });
                                }
                              }}
                              className="w-full py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition flex items-center justify-center space-x-1"
                            >
                              <AlertTriangle className="w-3 h-3 text-rose-600" />
                              <span>Lapor Rusak/Hilang (UC-10)</span>
                            </button>
                          )}

                          {/* Tombol Lanjut Tahap Berikutnya */}
                          {col.status !== StatusProduksi.SELESAI && (
                            <button
                              type="button"
                              onClick={() => handleAdvance(trx)}
                              className="w-full mt-1 py-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-lg shadow-xs transition flex items-center justify-center space-x-1 active:scale-95"
                            >
                              <span>
                                {col.status === StatusProduksi.DIKERINGKAN && !perluSetrika
                                  ? 'Selesai (Skip Setrika)'
                                  : 'Lanjut Tahap'}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Timbang Ulang */}
      {timbangModalData && (
        <PenimbanganUlangModal
          isOpen={true}
          onClose={() => setTimbangModalData(null)}
          transaksi={timbangModalData.trx}
          detailPakaian={timbangModalData.detail}
        />
      )}

      {/* Modal Lapor Rusak/Hilang */}
      {rusakModalData && (
        <LaporRusakHilangModal
          isOpen={true}
          onClose={() => setRusakModalData(null)}
          transaksi={rusakModalData.trx}
          detailPakaian={rusakModalData.detail}
        />
      )}
    </div>
  );
};
