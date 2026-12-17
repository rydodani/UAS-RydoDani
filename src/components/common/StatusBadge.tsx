import React from 'react';
import {
  StatusProduksi,
  StatusBayar,
  StatusPengantaran,
  KondisiPakaian,
  StatusVoucher,
} from '../../models/enums';

interface StatusBadgeProps {
  type: 'produksi' | 'bayar' | 'pengantaran' | 'kondisi' | 'voucher' | 'prioritas';
  value: string | boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, value, className = '' }) => {
  if (type === 'prioritas') {
    const isPrioritas = Boolean(value);
    return isPrioritas ? (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 ${className}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse"></span>
        PRIORITAS
      </span>
    ) : (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200 ${className}`}
      >
        Reguler
      </span>
    );
  }

  const strValue = String(value);

  // Status Produksi
  if (type === 'produksi') {
    switch (strValue) {
      case StatusProduksi.DITERIMA:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200 ${className}`}>
            Diterima
          </span>
        );
      case StatusProduksi.DICUCI:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-100 text-cyan-800 border border-cyan-200 ${className}`}>
            Dicuci
          </span>
        );
      case StatusProduksi.DIKERINGKAN:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200 ${className}`}>
            Dikeringkan
          </span>
        );
      case StatusProduksi.DISETRIKA:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200 ${className}`}>
            Disetrika
          </span>
        );
      case StatusProduksi.SELESAI:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 ${className}`}>
            Selesai
          </span>
        );
      case StatusProduksi.DIBATALKAN:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200 ${className}`}>
            Dibatalkan
          </span>
        );
      default:
        return <span className="text-xs text-slate-500">{strValue}</span>;
    }
  }

  // Status Pembayaran
  if (type === 'bayar') {
    switch (strValue) {
      case StatusBayar.LUNAS:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 ${className}`}>
            ✓ LUNAS
          </span>
        );
      case StatusBayar.BELUM_LUNAS:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200 ${className}`}>
            Belum Lunas
          </span>
        );
      case StatusBayar.PIUTANG_PASCA_AMBIL:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-900 border border-indigo-300 shadow-sm ${className}`}>
            ★ Piutang Pasca-Ambil
          </span>
        );
      default:
        return <span className="text-xs text-slate-500">{strValue}</span>;
    }
  }

  // Status Pengantaran
  if (type === 'pengantaran') {
    switch (strValue) {
      case StatusPengantaran.MENUNGGU:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-300 ${className}`}>
            Menunggu Trip
          </span>
        );
      case StatusPengantaran.DIAMBIL:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-100 text-sky-800 border border-sky-200 ${className}`}>
            Diambil Kurir
          </span>
        );
      case StatusPengantaran.DALAM_PERJALANAN:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse ${className}`}>
            Dalam Perjalanan
          </span>
        );
      case StatusPengantaran.DITERIMA:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 ${className}`}>
            ✓ Diterima
          </span>
        );
      case StatusPengantaran.GAGAL:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 ${className}`}>
            ✕ Gagal Antar
          </span>
        );
      case StatusPengantaran.DIJADWALKAN_ULANG:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 border border-orange-200 ${className}`}>
            Dijadwalkan Ulang
          </span>
        );
      default:
        return <span className="text-xs text-slate-500">{strValue}</span>;
    }
  }

  // Kondisi Pakaian
  if (type === 'kondisi') {
    switch (strValue) {
      case KondisiPakaian.NORMAL:
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 ${className}`}>
            Normal
          </span>
        );
      case KondisiPakaian.RUSAK:
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-700 border border-rose-300 ${className}`}>
            ⚠️ Rusak (Ada Kompensasi)
          </span>
        );
      case KondisiPakaian.HILANG:
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-red-200 text-red-900 border border-red-400 ${className}`}>
            🚨 Hilang (Ada Kompensasi)
          </span>
        );
      default:
        return <span className="text-xs text-slate-500">{strValue}</span>;
    }
  }

  // Status Voucher
  if (type === 'voucher') {
    switch (strValue) {
      case StatusVoucher.TERSEDIA:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 ${className}`}>
            Tersedia
          </span>
        );
      case StatusVoucher.DIGUNAKAN:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-200 text-slate-700 ${className}`}>
            Telah Digunakan
          </span>
        );
      case StatusVoucher.KEDALUWARSA:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 border border-rose-200 ${className}`}>
            Kedaluwarsa
          </span>
        );
      default:
        return <span className="text-xs text-slate-500">{strValue}</span>;
    }
  }

  return <span className={`text-xs ${className}`}>{strValue}</span>;
};
