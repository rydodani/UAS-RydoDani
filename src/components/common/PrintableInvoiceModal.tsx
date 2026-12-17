import React from 'react';
import { TransaksiLaundry, DetailPakaian, Pelanggan, Pembayaran, LaporanKompensasi } from '../../models/types';
import { LayananService } from '../../services/layananService';
import { Printer, X, Sparkles, AlertCircle } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface PrintableInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaksi: TransaksiLaundry | null;
  pelanggan: Pelanggan | null;
  items: DetailPakaian[];
  pembayaranList?: Pembayaran[];
  kompensasiList?: LaporanKompensasi[];
}

export const PrintableInvoiceModal: React.FC<PrintableInvoiceModalProps> = ({
  isOpen,
  onClose,
  transaksi,
  pelanggan,
  items,
  pembayaranList = [],
  kompensasiList = [],
}) => {
  if (!isOpen || !transaksi) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col my-8 border border-slate-200">
        {/* Modal Toolbar (hidden during print) */}
        <div className="no-print p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-2xl">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-brand-100 text-brand-700 rounded-lg">
              <Printer className="w-4 h-4" />
            </span>
            <span className="font-bold text-slate-800 text-sm">
              Pratinjau Nota Transaksi ({transaksi.nomorNota})
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow transition active:scale-95"
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" />
              Cetak Nota Sekarang
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="p-8 overflow-y-auto font-mono text-sm leading-tight text-slate-800 space-y-6">
          {/* Header Toko & UTS */}
          <div className="text-center border-b-2 border-dashed border-slate-300 pb-4">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <Sparkles className="w-5 h-5 text-brand-600" />
              <h1 className="text-2xl font-black font-sans tracking-tight text-brand-700">
                CleanWash Laundry
              </h1>
            </div>
            <p className="text-xs font-sans text-slate-600">
              Sistem Manajemen Operasional & Pengantaran Laundry Modern
            </p>
            <p className="text-[11px] font-sans text-slate-500">
              Jl. Mayor Bismo No. 27 & Jl. Lingkar Maskumambang, Kota Kediri | Telp: (0354) 6023869
            </p>
            <div className="mt-2 text-[10px] font-sans bg-slate-100 text-slate-700 px-3 py-1 rounded-full inline-block border border-slate-200 font-semibold">
              Tugas UTS Ganjil 2026/2027 — RYDO DANI ALBARU SALMAN (NIM: 243107030019 / Kelas 3C)
            </div>
          </div>

          {/* Metadata Nota */}
          <div className="grid grid-cols-2 gap-4 text-xs font-sans">
            <div>
              <p className="text-slate-500">Nomor Nota:</p>
              <p className="font-bold text-slate-900 font-mono text-sm">{transaksi.nomorNota}</p>
              <p className="text-slate-500 mt-2">Waktu Penerimaan:</p>
              <p className="font-medium text-slate-800">
                {new Date(transaksi.tanggalPenerimaan).toLocaleString('id-ID', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
              <p className="text-slate-500 mt-2">Metode Penyerahan:</p>
              <p className="font-semibold text-slate-800">
                {transaksi.perluPengantaran ? 'Diantar Kurir ke Rumah' : 'Ambil Sendiri di Outlet'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-slate-500">Pelanggan:</p>
              <div className="flex items-center justify-end space-x-1.5">
                <span className="font-bold text-slate-900">
                  {pelanggan?.namaPelanggan || 'Pelanggan'}
                </span>
                {pelanggan?.isPelangganPrioritas && (
                  <StatusBadge type="prioritas" value={true} />
                )}
              </div>
              <p className="text-slate-600 text-[11px] mt-0.5">{pelanggan?.noTelepon}</p>
              <p className="text-slate-500 text-[11px] mt-0.5 max-w-xs ml-auto leading-tight">
                {pelanggan?.alamatLengkap}
              </p>
              <div className="mt-2 flex justify-end">
                <StatusBadge type="bayar" value={transaksi.statusBayar} />
              </div>
            </div>
          </div>

          {/* Rincian Pakaian / Items */}
          <div className="border-t-2 border-dashed border-slate-300 pt-4">
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-500 mb-2">
              Daftar Layanan & Pakaian (Snapshot Tarif Master UML):
            </h3>
            <table className="w-full text-xs font-sans">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-1">No</th>
                  <th className="py-1">Layanan / Item</th>
                  <th className="py-1 text-right">Kuantitas</th>
                  <th className="py-1 text-right">Tarif (Snapshot)</th>
                  <th className="py-1 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => {
                  const lay = LayananService.getLayananById(item.idLayanan);
                  const isKg = lay?.satuanHitung === 'BERAT_KG';
                  const beratAktual = item.beratKgTimbangUlang ?? item.beratKgAwal;
                  const qtyStr = isKg
                    ? `${beratAktual} kg${item.beratKgTimbangUlang ? ' (timbang ulang)' : ''}`
                    : `${item.jumlahPcs} pcs`;

                  return (
                    <tr key={item.idDetailPakaian || idx}>
                      <td className="py-2 text-slate-400">{idx + 1}</td>
                      <td className="py-2">
                        <p className="font-bold text-slate-900">{lay?.namaLayanan || 'Layanan'}</p>
                        <p className="text-[11px] text-slate-500">{item.deskripsiItemPakaian}</p>
                        {item.kondisiPakaian !== 'NORMAL' && (
                          <StatusBadge type="kondisi" value={item.kondisiPakaian} className="mt-0.5" />
                        )}
                      </td>
                      <td className="py-2 text-right font-medium text-slate-700">{qtyStr}</td>
                      <td className="py-2 text-right text-slate-600">
                        Rp {item.hargaSatuanSnapshot.toLocaleString('id-ID')}
                      </td>
                      <td className="py-2 text-right font-bold text-slate-900">
                        Rp {item.subtotalHarga.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Rincian Finansial UML */}
          <div className="border-t-2 border-dashed border-slate-300 pt-3 space-y-1 text-xs font-sans">
            <div className="flex justify-between text-slate-600">
              <span>Total Harga Layanan:</span>
              <span className="font-semibold text-slate-900">
                Rp {transaksi.totalHarga.toLocaleString('id-ID')}
              </span>
            </div>

            {transaksi.nilaiVoucher > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Voucher Diskon ({transaksi.kodeVoucher}):</span>
                <span>- Rp {transaksi.nilaiVoucher.toLocaleString('id-ID')}</span>
              </div>
            )}

            {transaksi.totalKompensasi > 0 && (
              <div className="flex justify-between text-rose-700 font-semibold">
                <span>Kompensasi Kerusakan/Kehilangan:</span>
                <span>- Rp {transaksi.totalKompensasi.toLocaleString('id-ID')}</span>
              </div>
            )}

            {transaksi.totalDP > 0 && (
              <div className="flex justify-between text-blue-700 font-semibold">
                <span>Uang Muka (DP) Terbayar:</span>
                <span>- Rp {transaksi.totalDP.toLocaleString('id-ID')}</span>
              </div>
            )}

            <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-sm font-bold">
              <span>Sisa Tagihan Pelunasan:</span>
              <span
                className={`text-base font-mono ${
                  transaksi.sisaTagihan === 0 ? 'text-emerald-700' : 'text-brand-700'
                }`}
              >
                Rp {transaksi.sisaTagihan.toLocaleString('id-ID')}
              </span>
            </div>

            {/* Refund Alert if compensation exceeds */}
            {transaksi.totalKompensasi >
              transaksi.totalHarga - transaksi.nilaiVoucher - transaksi.totalDP && (
              <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-2 text-emerald-800 text-xs flex items-center space-x-2 mt-2">
                <AlertCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>
                  <strong>REFUND TUNAI KE PELANGGAN:</strong> Sebesar Rp{' '}
                  {(
                    transaksi.totalKompensasi -
                    (transaksi.totalHarga - transaksi.nilaiVoucher - transaksi.totalDP)
                  ).toLocaleString('id-ID')}{' '}
                  (Kompensasi melebihi sisa tagihan).
                </span>
              </div>
            )}
          </div>

          {/* Histori Pembayaran */}
          {pembayaranList.length > 0 && (
            <div className="border-t border-slate-200 pt-3 text-xs font-sans">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Histori Pembayaran Tercatat:
              </span>
              <div className="mt-1 space-y-1">
                {pembayaranList.map((p) => (
                  <div key={p.idPembayaran} className="flex justify-between text-slate-600">
                    <span>
                      {p.jenisPembayaran} ({p.metodeBayar}) -{' '}
                      {new Date(p.tanggalBayar).toLocaleDateString('id-ID')}
                    </span>
                    <span className="font-mono font-medium">
                      Rp {p.nominal.toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Catatan Khusus */}
          {transaksi.catatanKhusus && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-sans text-slate-700">
              <span className="font-bold text-slate-900">Catatan Khusus:</span>{' '}
              {transaksi.catatanKhusus}
            </div>
          )}

          {/* Footer & Tanda Tangan */}
          <div className="border-t-2 border-dashed border-slate-300 pt-4 text-center font-sans space-y-2">
            <p className="text-xs text-slate-600">
              Terima kasih atas kepercayaan Anda mencuci di CleanWash!
            </p>
            <p className="text-[10px] text-slate-400">
              Harap simpan nota ini saat pengambilan pakaian atau verifikasi pengantaran.
            </p>
            <div className="flex justify-between pt-6 text-xs text-slate-600 px-8">
              <div>
                <p className="border-t border-slate-300 pt-1 w-28 text-center">Pelanggan</p>
              </div>
              <div>
                <p className="border-t border-slate-300 pt-1 w-28 text-center">Petugas Kasir</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
