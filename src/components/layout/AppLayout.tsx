import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAppStore, AppRole } from '../../store/useAppStore';
import { PeranPetugas } from '../../models/enums';
import {
  Sparkles,
  LayoutDashboard,
  PlusCircle,
  FileText,
  Users,
  CheckCircle,
  Tags,
  Ticket,
  Factory,
  Truck,
  PlusSquare,
  Search,
  BookOpen,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { NotificationToast } from '../common/NotificationToast';
import { ConfirmDialog } from '../common/ConfirmDialog';

export const AppLayout: React.FC = () => {
  const { activeRole, setActiveRole, resetDemoData, transaksiList, pengantaranList } =
    useAppStore();
  const navigate = useNavigate();
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Counter metrics for sidebar badges
  const antreanProduksiCount = transaksiList.filter(
    (t) => t.statusProduksi !== 'SELESAI' && t.statusProduksi !== 'DIBATALKAN'
  ).length;

  const antreanKirimCount = transaksiList.filter(
    (t) => t.statusProduksi === 'SELESAI' && t.perluPengantaran
  ).length;

  const handleRoleChange = (role: AppRole) => {
    setActiveRole(role);
    setMobileMenuOpen(false);
    if (role === PeranPetugas.KASIR) navigate('/kasir/dashboard');
    else if (role === PeranPetugas.PRODUKSI) navigate('/produksi/antrean');
    else if (role === PeranPetugas.KURIR) navigate('/kurir/manifest');
    else navigate('/pelanggan/portal');
  };

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <NotificationToast />

      {/* Header Banner Identitas Mahasiswa UTS */}
      <div className="bg-gradient-to-r from-blue-900 via-brand-900 to-indigo-950 text-white px-4 py-2 text-xs font-medium border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
          <div className="flex items-center space-x-2">
            <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded tracking-wide uppercase">
              UTS Ganjil 2026/2027
            </span>
            <span className="font-bold tracking-tight">CleanWash UML Implementation</span>
            <span className="text-blue-300 hidden md:inline">|</span>
            <span className="text-slate-200 font-normal hidden md:inline">
              Analisis & Pemodelan UML Sistem Informasi Laundry
            </span>
          </div>
          <div className="text-blue-200 text-[11px]">
            Mahasiswa: <strong className="text-white">RYDO DANI ALBARU SALMAN</strong> (NIM:{' '}
            <span className="font-mono text-amber-300">243107030019</span> / Kelas 3C — D3 Manajemen
            Informatika PSDKU Kediri)
          </div>
        </div>
      </div>

      {/* Main Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-500 hover:text-slate-900 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div
              onClick={() => handleRoleChange(activeRole)}
              className="flex items-center space-x-2.5 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-brand-500/30 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-slate-900 flex items-center">
                  Clean<span className="text-brand-600">Wash</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block -mt-1">
                  UML 2.5 Architecture
                </span>
              </div>
            </div>
          </div>

          {/* Role Switcher Toolbar */}
          <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 space-x-1">
            <button
              onClick={() => handleRoleChange(PeranPetugas.KASIR)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                activeRole === PeranPetugas.KASIR
                  ? 'bg-white text-brand-700 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
              <span>1. Kasir</span>
            </button>

            <button
              onClick={() => handleRoleChange(PeranPetugas.PRODUKSI)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                activeRole === PeranPetugas.PRODUKSI
                  ? 'bg-white text-amber-700 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Factory className="w-3.5 h-3.5 text-amber-600" />
              <span>2. Produksi</span>
              {antreanProduksiCount > 0 && (
                <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {antreanProduksiCount}
                </span>
              )}
            </button>

            <button
              onClick={() => handleRoleChange(PeranPetugas.KURIR)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                activeRole === PeranPetugas.KURIR
                  ? 'bg-white text-emerald-700 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Truck className="w-3.5 h-3.5 text-emerald-600" />
              <span>3. Kurir</span>
              {antreanKirimCount > 0 && (
                <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {antreanKirimCount}
                </span>
              )}
            </button>

            <button
              onClick={() => handleRoleChange('PELANGGAN')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                activeRole === 'PELANGGAN'
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>4. Pelanggan</span>
            </button>
          </div>

          {/* Quick Actions & Reset Demo */}
          <div className="flex items-center space-x-2">
            <NavLink
              to="/peta-uml"
              className="inline-flex items-center px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition"
              title="Lihat Pemetaan Use Case & 9 Kondisi Khusus Guard UML"
            >
              <BookOpen className="w-3.5 h-3.5 mr-1.5 text-brand-600" />
              <span className="hidden sm:inline">Peta UML</span>
            </NavLink>

            <button
              onClick={() => setIsResetDialogOpen(true)}
              className="inline-flex items-center px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition active:scale-95"
              title="Reset seluruh data ke kondisi awal seed UTS"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:mr-1.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>

        {/* Mobile Role Switcher */}
        {mobileMenuOpen && (
          <div className="lg:hidden p-4 border-t border-slate-200 bg-slate-50 space-y-2">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Pilih Peran Demo:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleRoleChange(PeranPetugas.KASIR)}
                className="p-2 text-xs font-bold bg-white rounded-lg border text-left flex items-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4 text-brand-600" />
                <span>Kasir</span>
              </button>
              <button
                onClick={() => handleRoleChange(PeranPetugas.PRODUKSI)}
                className="p-2 text-xs font-bold bg-white rounded-lg border text-left flex items-center space-x-2"
              >
                <Factory className="w-4 h-4 text-amber-600" />
                <span>Produksi ({antreanProduksiCount})</span>
              </button>
              <button
                onClick={() => handleRoleChange(PeranPetugas.KURIR)}
                className="p-2 text-xs font-bold bg-white rounded-lg border text-left flex items-center space-x-2"
              >
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>Kurir ({antreanKirimCount})</span>
              </button>
              <button
                onClick={() => handleRoleChange('PELANGGAN')}
                className="p-2 text-xs font-bold bg-white rounded-lg border text-left flex items-center space-x-2"
              >
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <span>Pelanggan</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Body Layout: Sidebar + Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex gap-6">
        {/* Sidebar Nav */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-24 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-6">
            {/* Role Header Info */}
            <div className="p-3 bg-gradient-to-br from-slate-50 to-brand-50/40 rounded-xl border border-slate-200/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Peran Aktif Saat Ini:
              </span>
              <p className="font-extrabold text-sm text-slate-900 mt-0.5 flex items-center">
                {activeRole === 'KASIR' && '💼 Petugas Kasir'}
                {activeRole === 'PRODUKSI' && '⚙️ Petugas Produksi'}
                {activeRole === 'KURIR' && '🚚 Petugas Pengantaran'}
                {activeRole === 'PELANGGAN' && '👤 Portal Pelanggan'}
              </p>
            </div>

            {/* Nav Links berdasarkan Peran Aktif */}
            <nav className="space-y-1.5">
              {activeRole === PeranPetugas.KASIR && (
                <>
                  <NavLink to="/kasir/dashboard" className={navItemClass}>
                    <LayoutDashboard className="w-4 h-4 mr-3" />
                    Dashboard
                  </NavLink>
                  <NavLink to="/kasir/transaksi-baru" className={navItemClass}>
                    <PlusCircle className="w-4 h-4 mr-3" />
                    Transaksi Baru
                  </NavLink>
                  <NavLink to="/kasir/transaksi" className={navItemClass}>
                    <FileText className="w-4 h-4 mr-3" />
                    Daftar Transaksi
                  </NavLink>
                  <NavLink to="/kasir/pelanggan" className={navItemClass}>
                    <Users className="w-4 h-4 mr-3" />
                    Data Pelanggan
                  </NavLink>
                  <NavLink to="/kasir/pengambilan" className={navItemClass}>
                    <CheckCircle className="w-4 h-4 mr-3" />
                    Pengambilan & Pelunasan
                  </NavLink>
                  <div className="pt-3 pb-1 border-t border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Master & Konfigurasi
                  </div>
                  <NavLink to="/kasir/layanan" className={navItemClass}>
                    <Tags className="w-4 h-4 mr-3" />
                    Kelola Layanan
                  </NavLink>
                  <NavLink to="/kasir/voucher" className={navItemClass}>
                    <Ticket className="w-4 h-4 mr-3" />
                    Kelola Voucher
                  </NavLink>
                </>
              )}

              {activeRole === PeranPetugas.PRODUKSI && (
                <>
                  <NavLink to="/produksi/antrean" className={navItemClass}>
                    <Factory className="w-4 h-4 mr-3" />
                    Antrean Produksi
                    {antreanProduksiCount > 0 && (
                      <span className="ml-auto bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                        {antreanProduksiCount}
                      </span>
                    )}
                  </NavLink>
                </>
              )}

              {activeRole === PeranPetugas.KURIR && (
                <>
                  <NavLink to="/kurir/manifest" className={navItemClass}>
                    <Truck className="w-4 h-4 mr-3" />
                    Manifest & Trip
                  </NavLink>
                  <NavLink to="/kurir/buat-manifest" className={navItemClass}>
                    <PlusSquare className="w-4 h-4 mr-3" />
                    Buat Trip Baru
                    {antreanKirimCount > 0 && (
                      <span className="ml-auto bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                        {antreanKirimCount} Siap
                      </span>
                    )}
                  </NavLink>
                </>
              )}

              {activeRole === 'PELANGGAN' && (
                <>
                  <NavLink to="/pelanggan/portal" className={navItemClass}>
                    <Search className="w-4 h-4 mr-3" />
                    Lacak Status Cucian
                  </NavLink>
                </>
              )}

              {/* Shared Links */}
              <div className="pt-4 border-t border-slate-100">
                <NavLink to="/peta-uml" className={navItemClass}>
                  <BookOpen className="w-4 h-4 mr-3 text-brand-600" />
                  Peta Model UML
                </NavLink>
              </div>
            </nav>
          </div>
        </aside>

        {/* Dynamic Outlet Area */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="font-bold text-slate-700">
              CleanWash — Sistem Informasi Manajemen Operasional & Pengantaran Laundry
            </p>
            <p className="mt-0.5">
              Program Studi D3 Manajemen Informatika PSDKU Kota Kediri, Politeknik Negeri Malang
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-slate-700">
              RYDO DANI ALBARU SALMAN | NIM 243107030019 (Kelas 3C)
            </p>
            <p className="text-[11px] text-slate-400">
              Implementasi Lengkap Model UML (Class, State Machine, Sequence, & Guards)
            </p>
          </div>
        </div>
      </footer>

      {/* Confirm Reset Dialog */}
      <ConfirmDialog
        isOpen={isResetDialogOpen}
        title="Reset Data Demo ke Kondisi Awal?"
        message="Aksi ini akan mengembalikan seluruh data transaksi, pelanggan, layanan, voucher, dan manifest pengantaran kembali ke data seed awal UTS. Seluruh perubahan transaksi baru akan di-reset."
        confirmLabel="Ya, Reset Data Demo"
        cancelLabel="Batal"
        isDestructive={true}
        onConfirm={() => {
          resetDemoData();
          setIsResetDialogOpen(false);
        }}
        onCancel={() => setIsResetDialogOpen(false)}
      />
    </div>
  );
};
