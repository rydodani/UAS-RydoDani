import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppStore, AppRole } from '../../store/useAppStore';

interface RoleGuardProps {
  allowedRoles: AppRole[];
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children }) => {
  const { activeRole } = useAppStore();

  if (!allowedRoles.includes(activeRole)) {
    // Redirect ke halaman default sesuai peran aktif
    if (activeRole === 'KASIR') return <Navigate to="/kasir/dashboard" replace />;
    if (activeRole === 'PRODUKSI') return <Navigate to="/produksi/antrean" replace />;
    if (activeRole === 'KURIR') return <Navigate to="/kurir/manifest" replace />;
    return <Navigate to="/pelanggan/portal" replace />;
  }

  return <>{children}</>;
};
