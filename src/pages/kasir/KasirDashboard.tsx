import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { NavLink } from 'react-router-dom';
import {
  FileText,
  Clock,
  DollarSign,
  AlertCircle,
  PlusCircle,
  CheckCircle,
  Truck,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { StatusBadge } from '../../components/common/StatusBadge';

export const KasirDashboard: React.FC = () => {
  const { transaksiList, pelangganList } = useAppStore();

  // Metrics calculation
  const totalNota = transaksiList.length;
  const dalamProses = transaksiList.filter(
    (t) => t.statusProduksi !== 'SELESAI' && t.statusProduksi !== 'DIBATALKAN'
  ).length;

  const totalPendapatan = transaksiList.reduce((acc, t) => {
    // Total uang masuk = DP + Pelunasan
    const lunas = t.statusBayar === 'LUNAS' ? t.totalHarga - t.nilaiVoucher - t.totalKompensasi : t.totalDP;
    return acc + Math.max(0, lunas);
  }, 0);

  const totalPiutang = transaksiList.reduce((acc, t) => acc + t.sisaTagihan, 0);

  // Status produksi breakdown for bar chart
  const statusCounts = [
    { name: 'Diterima', count: transaksiList.filter((t) => t.statusProduksi === 'DITERIMA').length },
    { name: 'Dicuci', count: transaksiList.filter((t) => t.statusProduksi === 'DICUCI').length },
    { name: 'Dikeringkan', count: transaksiList.filter((t) => t.statusProduksi === 'DIKERINGKAN').length },
    { name: 'Disetrika', count: transaksiList.filter((t) => t.statusProduksi === 'DISETRIKA').length },
    { name: 'Selesai', count: transaksiList.filter((t) => t.statusProduksi === 'SELESAI').length },
    { name: 'Dibatalkan', count: transaksiList.filter((t) => t.statusProduksi === 'DIBATALKAN').length },
  ];

  // Status pembayaran breakdown for pie chart
  const bayarCounts = [
    {
      name: 'Lunas',
      value: transaksiList.filter((t) => t.statusBayar === 'LUNAS').length,
      color: '#10b981',
    },
    {
      name: 'Belum Lunas',
      value: transaksiList.filter((t) => t.statusBayar === 'BELUM_LUNAS').length,
      color: '#f43f5e',
    },
    {
      name: 'Piutang Prioritas',
      value: transaksiList.filter((t) => t.statusBayar === 'PIUTANG_PASCA_AMBIL').length,
      color: '#6366f1',
    },
  ];

  const recentTransactions = transaksiList.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Welcome Card */}
      <div className="bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 transform skew-x-12 pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-white">
            Dashboard Kasir & Penerimaan
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-2">
            Selamat Datang di Sistem Operasional CleanWash
          </h2>
          <p className="text-brand-100 text-sm mt-2 leading-relaxed">
            Kelola penerimaan cucian, timbang ulang, voucher diskon, pelunasan, hingga verifikasi hak bayar pasca-ambil pelanggan prioritas sesuai spesifikasi UML 2.5.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <NavLink
              to="/kasir/transaksi-baru"
              className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white text-brand-700 font-bold text-xs shadow-md hover:bg-brand-50 transition active:scale-95"
            >
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Buat Transaksi Baru
            </NavLink>
            <NavLink
              to="/kasir/pengambilan"
              className="inline-flex items-center px-4 py-2.5 rounded-xl bg-brand-500/30 hover:bg-brand-500/50 text-white font-bold text-xs border border-white/20 transition active:scale-95"
            >
              <CheckCircle className="w-4 h-4 mr-1.5" />
              Pengambilan & Pelunasan
            </NavLink>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Nota */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Nota</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{totalNota}</h3>
            <span className="text-[11px] text-slate-400">Semua riwayat transaksi</span>
          </div>
        </div>

        {/* Dalam Produksi */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dalam Proses</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{dalamProses}</h3>
            <span className="text-[11px] text-amber-600 font-semibold">Dicuci / Kering / Setrika</span>
          </div>
        </div>

        {/* Omzet / Pendapatan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Uang Masuk</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">
              Rp {totalPendapatan.toLocaleString('id-ID')}
            </h3>
            <span className="text-[11px] text-emerald-600 font-semibold">DP + Pelunasan Kasir</span>
          </div>
        </div>

        {/* Total Piutang */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Piutang</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">
              Rp {totalPiutang.toLocaleString('id-ID')}
            </h3>
            <span className="text-[11px] text-indigo-700 font-semibold">Termasuk Pasca-Ambil</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart: Status Produksi */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Distribusi Status Produksi Laundry</h3>
              <p className="text-xs text-slate-500">Jumlah pakaian pada tiap tahapan proses</p>
            </div>
            <TrendingUp className="w-5 h-5 text-brand-600" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusCounts}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#0284c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Status Pembayaran */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">Proporsi Pembayaran</h3>
          <p className="text-xs text-slate-500 mb-4">Lunas vs Belum Lunas vs Piutang Pasca-Ambil</p>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bayarCounts}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {bayarCounts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Legend verticalAlign="bottom" height={36} iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Transaksi Terbaru</h3>
            <p className="text-xs text-slate-500">Daftar penerimaan nota terkini di kasir</p>
          </div>
          <NavLink
            to="/kasir/transaksi"
            className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center"
          >
            Lihat Semua Transaksi
            <ArrowUpRight className="w-4 h-4 ml-1" />
          </NavLink>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200/60">
              <tr>
                <th className="py-3 px-4">No. Nota</th>
                <th className="py-3 px-4">Pelanggan</th>
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status Produksi</th>
                <th className="py-3 px-4">Status Bayar</th>
                <th className="py-3 px-4 text-center">Pengantaran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTransactions.map((trx) => {
                const pelanggan = pelangganList.find((p) => p.idPelanggan === trx.idPelanggan);
                return (
                  <tr key={trx.nomorNota} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-700">
                      {trx.nomorNota}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-semibold text-slate-900">
                          {pelanggan?.namaPelanggan || 'Pelanggan'}
                        </span>
                        {pelanggan?.isPelangganPrioritas && (
                          <StatusBadge type="prioritas" value={true} />
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(trx.tanggalPenerimaan).toLocaleDateString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">
                      Rp {trx.totalHarga.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge type="produksi" value={trx.statusProduksi} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge type="bayar" value={trx.statusBayar} />
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {trx.perluPengantaran ? (
                        <span className="inline-flex items-center text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <Truck className="w-3 h-3 mr-1" />
                          Antar
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">Ambil Mandiri</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
