import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { NavLink } from 'react-router-dom';
import { PengantaranService } from '../../services/pengantaranService';
import {
  Truck,
  PlusSquare,
  Calendar,
  Clock,
  MapPin,
  Package,
  ArrowRight,
  Eye,
  CheckCircle,
} from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';

export const ManifestListPage: React.FC = () => {
  const { pengantaranList, detailPengantaranList, refreshData } = useAppStore();

  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const filtered = pengantaranList.filter((trip) => {
    if (filterStatus !== 'ALL' && trip.statusTrip !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <Truck className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              UC-11 & 12: Manifest & Trip Pengantaran Kurir
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Daftar keberangkatan kurir (1 kurir membawa pakaian banyak pelanggan dalam 1 rute perjalanan).
          </p>
        </div>

        <NavLink
          to="/kurir/buat-manifest"
          className="inline-flex items-center px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition active:scale-95"
        >
          <PlusSquare className="w-4 h-4 mr-2" />
          Buat Manifest Trip Baru
        </NavLink>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-slate-500">Filter Status Trip:</span>
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterStatus === 'ALL'
                ? 'bg-slate-800 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Semua ({pengantaranList.length})
          </button>
          <button
            onClick={() => setFilterStatus('Berjalan')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterStatus === 'Berjalan'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Sedang Berjalan
          </button>
          <button
            onClick={() => setFilterStatus('Selesai')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterStatus === 'Selesai'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Selesai
          </button>
        </div>
      </div>

      {/* Trip Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((trip) => {
          const details = detailPengantaranList.filter(
            (d) => d.idPengantaran === trip.idPengantaran
          );
          const selesaiCount = details.filter((d) => d.statusPengantaran === 'DITERIMA').length;
          const gagalCount = details.filter((d) => d.statusPengantaran === 'GAGAL').length;

          return (
            <div
              key={trip.idPengantaran}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="font-mono font-bold text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {trip.idPengantaran}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      trip.statusTrip === 'Berjalan'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                        : trip.statusTrip === 'Selesai'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {trip.statusTrip}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-2 text-slate-400" />
                    <span>
                      {trip.tanggalPengantaran} — <strong>Sesi {trip.sesiKeberangkatan}</strong>
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Truck className="w-3.5 h-3.5 mr-2 text-slate-400" />
                    <span>Kurir: {trip.namaPetugasKurir}</span>
                  </div>
                  <div className="flex items-center">
                    <MapPin className="w-3.5 h-3.5 mr-2 text-slate-400" />
                    <span>Rute: {trip.ruteWilayah}</span>
                  </div>
                  <div className="flex items-center text-slate-800 font-semibold pt-1">
                    <Package className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    <span>Muatan: {details.length} Paket Nota Pelanggan</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>
                      Selesai: {selesaiCount}/{details.length}
                    </span>
                    {gagalCount > 0 && (
                      <span className="text-rose-600 font-bold">
                        {gagalCount} Gagal & Jadwal Ulang
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                    <div
                      className="bg-emerald-500 h-full"
                      style={{
                        width: `${details.length > 0 ? (selesaiCount / details.length) * 100 : 0}%`,
                      }}
                    />
                    <div
                      className="bg-rose-500 h-full"
                      style={{
                        width: `${details.length > 0 ? (gagalCount / details.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100">
                <NavLink
                  to={`/kurir/manifest/${trip.idPengantaran}`}
                  className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Buka Lembar Kerja Pengantaran</span>
                </NavLink>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
