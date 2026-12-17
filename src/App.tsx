import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { PeranPetugas } from './models/enums';

// Layout
import { AppLayout } from './components/layout/AppLayout';
import { RoleGuard } from './components/layout/RoleGuard';

// Pages
import { RoleSelectPage } from './pages/auth/RoleSelectPage';
import { KasirDashboard } from './pages/kasir/KasirDashboard';
import { PelangganPage } from './pages/kasir/PelangganPage';
import { TransaksiBaruPage } from './pages/kasir/TransaksiBaruPage';
import { TransaksiListPage } from './pages/kasir/TransaksiListPage';
import { PengambilanPelunasanPage } from './pages/kasir/PengambilanPelunasanPage';
import { KelolaLayananPage } from './pages/kasir/KelolaLayananPage';
import { KelolaVoucherPage } from './pages/kasir/KelolaVoucherPage';
import { ProduksiAntreanPage } from './pages/produksi/ProduksiAntreanPage';
import { ManifestListPage } from './pages/kurir/ManifestListPage';
import { BuatManifestPage } from './pages/kurir/BuatManifestPage';
import { ManifestDetailPage } from './pages/kurir/ManifestDetailPage';
import { PelangganPortalPage } from './pages/pelanggan/PelangganPortalPage';
import { PetaUmlPage } from './pages/info/PetaUmlPage';

export function App() {
  const { init } = useAppStore();

  useEffect(() => {
    init();
  }, [init]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Role Selection / Demo Landing */}
        <Route path="/pilih-peran" element={<RoleSelectPage />} />

        {/* Main Application with AppLayout */}
        <Route path="/" element={<AppLayout />}>
          {/* Default redirect to Kasir Dashboard */}
          <Route index element={<Navigate to="/kasir/dashboard" replace />} />

          {/* 1. Routes Peran Kasir */}
          <Route
            path="kasir/dashboard"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KASIR]}>
                <KasirDashboard />
              </RoleGuard>
            }
          />
          <Route
            path="kasir/pelanggan"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KASIR]}>
                <PelangganPage />
              </RoleGuard>
            }
          />
          <Route
            path="kasir/transaksi-baru"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KASIR]}>
                <TransaksiBaruPage />
              </RoleGuard>
            }
          />
          <Route
            path="kasir/transaksi"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KASIR]}>
                <TransaksiListPage />
              </RoleGuard>
            }
          />
          <Route
            path="kasir/pengambilan"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KASIR]}>
                <PengambilanPelunasanPage />
              </RoleGuard>
            }
          />
          <Route
            path="kasir/layanan"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KASIR]}>
                <KelolaLayananPage />
              </RoleGuard>
            }
          />
          <Route
            path="kasir/voucher"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KASIR]}>
                <KelolaVoucherPage />
              </RoleGuard>
            }
          />

          {/* 2. Routes Peran Produksi */}
          <Route
            path="produksi/antrean"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.PRODUKSI]}>
                <ProduksiAntreanPage />
              </RoleGuard>
            }
          />

          {/* 3. Routes Peran Kurir */}
          <Route
            path="kurir/manifest"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KURIR]}>
                <ManifestListPage />
              </RoleGuard>
            }
          />
          <Route
            path="kurir/buat-manifest"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KURIR]}>
                <BuatManifestPage />
              </RoleGuard>
            }
          />
          <Route
            path="kurir/manifest/:idPengantaran"
            element={
              <RoleGuard allowedRoles={[PeranPetugas.KURIR]}>
                <ManifestDetailPage />
              </RoleGuard>
            }
          />

          {/* 4. Routes Portal Pelanggan */}
          <Route path="pelanggan/portal" element={<PelangganPortalPage />} />

          {/* 5. Info & Peta UML */}
          <Route path="peta-uml" element={<PetaUmlPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/kasir/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
