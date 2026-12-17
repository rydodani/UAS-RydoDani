import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore, AppRole } from '../../store/useAppStore';
import { PeranPetugas } from '../../models/enums';
import {
  Sparkles,
  ShieldCheck,
  Factory,
  Truck,
  UserCheck,
  ArrowRight,
  BookOpen,
} from 'lucide-react';

export const RoleSelectPage: React.FC = () => {
  const { setActiveRole } = useAppStore();
  const navigate = useNavigate();

  const handleSelect = (role: AppRole, path: string) => {
    setActiveRole(role);
    navigate(path);
  };

  const roles = [
    {
      role: PeranPetugas.KASIR,
      name: '1. Petugas Kasir / Penerimaan',
      path: '/kasir/dashboard',
      color: 'from-blue-600 to-brand-700',
      icon: <ShieldCheck className="w-8 h-8 text-white" />,
      desc: 'Mencatat transaksi baru, snapshot tarif master, voucher diskon, DP, kelola pelanggan, hingga pengambilan & pelunasan.',
      badges: ['UC-01 s/d UC-07', 'UC-14/15', 'Guard 2, 3, 6, 8, 9'],
    },
    {
      role: PeranPetugas.PRODUKSI,
      name: '2. Petugas Produksi (Cuci / Kering / Setrika)',
      path: '/produksi/antrean',
      color: 'from-amber-600 to-orange-700',
      icon: <Factory className="w-8 h-8 text-white" />,
      desc: 'Memperbarui tahapan kanban produksi, penimbangan ulang pakaian, & pembuatan laporan insiden rusak/hilang (kompensasi).',
      badges: ['UC-08', 'UC-09', 'UC-10', 'Guard 1, 4, 5', 'Skip Setrika Sepatu'],
    },
    {
      role: PeranPetugas.KURIR,
      name: '3. Petugas Pengantaran (Kurir)',
      path: '/kurir/manifest',
      color: 'from-emerald-600 to-teal-700',
      icon: <Truck className="w-8 h-8 text-white" />,
      desc: 'Membuat manifest trip multi-pelanggan per sesi, update status antar (Diterima), serta penanganan gagal kirim & jadwal ulang.',
      badges: ['UC-11', 'UC-12', 'UC-13', 'Guard 7 (Reschedule)'],
    },
    {
      role: 'PELANGGAN' as AppRole,
      name: '4. Pelanggan (Portal Publik)',
      path: '/pelanggan/portal',
      color: 'from-indigo-600 to-purple-700',
      icon: <UserCheck className="w-8 h-8 text-white" />,
      desc: 'Portal mandiri melacak status cucian berdasarkan nomor nota / no. telepon, melihat timeline visual, & rincian tagihan.',
      badges: ['Lacak Nota', 'Visual Stepper', 'Cek Sisa Tagihan'],
    },
  ];

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-8">
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center space-x-2 bg-brand-50 text-brand-700 text-xs font-bold px-3 py-1 rounded-full border border-brand-200">
          <Sparkles className="w-4 h-4" />
          <span>Sistem Informasi Manajemen Operasional & Pengantaran Laundry</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Pilih Peran Demo Pengguna
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          Sesuai dengan 4 Aktor utama pada model UML CleanWash. Anda dapat berganti peran kapan saja melalui tombol navigasi di bagian atas.
        </p>
      </div>

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {roles.map((item) => (
          <div
            key={item.name}
            onClick={() => handleSelect(item.role, item.path)}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl transition transform hover:-translate-y-1 cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${item.color} flex items-center justify-center shadow-md mb-4`}
              >
                {item.icon}
              </div>

              <h3 className="text-lg font-black text-slate-900 group-hover:text-brand-600 transition">
                {item.name}
              </h3>

              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                {item.desc}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.badges.map((b) => (
                  <span
                    key={b}
                    className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-brand-600">
              <span>Masuk Sebagai {item.role}</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>

      {/* Quick link to UML Documentation */}
      <div className="text-center pt-4">
        <button
          onClick={() => navigate('/peta-uml')}
          className="inline-flex items-center text-xs font-bold text-slate-600 hover:text-brand-600"
        >
          <BookOpen className="w-4 h-4 mr-1.5" />
          Lihat Peta Pemodelan UML Lengkap (UC-01 s/d UC-15 & 9 Guard Conditions)
        </button>
      </div>
    </div>
  );
};
