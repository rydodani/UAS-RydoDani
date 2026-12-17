import React, { useState } from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { PengantaranService } from '../../services/pengantaranService';
import { StatusPengantaran } from '../../models/enums';
import { DetailPengantaran } from '../../models/types';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  Truck,
  ArrowLeft,
  Play,
  CheckCircle,
  XCircle,
  MapPin,
  Phone,
  User,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';

export const ManifestDetailPage: React.FC = () => {
  const { idPengantaran } = useParams<{ idPengantaran: string }>();
  const {
    pengantaranList,
    detailPengantaranList,
    transaksiList,
    pelangganList,
    refreshData,
    showNotification,
  } = useAppStore();

  const trip = pengantaranList.find((p) => p.idPengantaran === idPengantaran);
  const details = detailPengantaranList.filter((d) => d.idPengantaran === idPengantaran);

  // Modal Diterima
  const [modalDiterimaItem, setModalDiterimaItem] = useState<DetailPengantaran | null>(null);
  const [namaPenerimaInput, setNamaPenerimaInput] = useState('');

  // Modal Gagal & Reschedule (Guard 7)
  const [modalGagalItem, setModalGagalItem] = useState<DetailPengantaran | null>(null);
  const [alasanGagalInput, setAlasanGagalInput] = useState('Rumah kosong / tidak ada orang di tempat');

  if (!trip) {
    return (
      <div className="bg-white p-12 rounded-2xl border text-center space-y-3">
        <h3 className="text-base font-bold text-slate-800">Manifest Tidak Ditemukan</h3>
        <NavLink to="/kurir/manifest" className="text-xs text-brand-600 font-bold hover:underline">
          Kembali ke Daftar Manifest
        </NavLink>
      </div>
    );
  }

  // Mulai Perjalanan Trip
  const handleMulaiPerjalanan = () => {
    const res = PengantaranService.mulaiPerjalananKurir(trip.idPengantaran);
    if (res.success) {
      showNotification('success', res.message, 'Trip Dimulai');
      refreshData();
    } else {
      showNotification('error', res.message);
    }
  };

  // Konfirmasi Diterima
  const handleConfirmDiterima = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalDiterimaItem) return;

    const res = PengantaranService.updateStatusAntar(
      modalDiterimaItem.idDetailAntar,
      StatusPengantaran.DITERIMA,
      namaPenerimaInput.trim() || 'Pelanggan Sendiri'
    );

    if (res.success) {
      showNotification('success', res.message, 'Paket Sukses Diterima');
      refreshData();
      setModalDiterimaItem(null);
      setNamaPenerimaInput('');
    } else {
      showNotification('error', res.message);
    }
  };

  // Gagal & Reschedule (Guard 7)
  const handleConfirmGagal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalGagalItem) return;

    const res = PengantaranService.prosesGagalDanReschedule(
      modalGagalItem.idDetailAntar,
      alasanGagalInput.trim()
    );

    if (res.success) {
      showNotification('warning', res.message, 'Pengantaran Gagal & Dijadwalkan Ulang [Guard 7]');
      refreshData();
      setModalGagalItem(null);
    } else {
      showNotification('error', res.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <NavLink
          to="/kurir/manifest"
          className="inline-flex items-center text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Kembali ke Daftar Manifest
        </NavLink>

        <span
          className={`text-xs font-bold px-3 py-1 rounded-full ${
            trip.statusTrip === 'Berjalan'
              ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
              : trip.statusTrip === 'Selesai'
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          Status Trip: {trip.statusTrip}
        </span>
      </div>

      {/* Trip Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            {trip.idPengantaran}
          </span>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            Rute: {trip.ruteWilayah}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tanggal: {trip.tanggalPengantaran} — Sesi {trip.sesiKeberangkatan} | Kurir Penanggung Jawab: <strong>{trip.namaPetugasKurir}</strong>
          </p>
        </div>

        {trip.statusTrip === 'Direncanakan' && (
          <button
            onClick={handleMulaiPerjalanan}
            className="inline-flex items-center px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition active:scale-95"
          >
            <Play className="w-4 h-4 mr-1.5 fill-white" />
            Mulai Perjalanan Kurir Sekarang
          </button>
        )}
      </div>

      {/* Guard 7 Explanatory Alert */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 text-xs text-amber-900">
        <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600" />
        <div>
          <h4 className="font-bold">Mekanisme Reschedule Guard 7 UML:</h4>
          <p className="mt-0.5">
            Jika pelanggan tidak berada di tempat saat kurir tiba di alamat tujuan, klik tombol{' '}
            <strong>"Gagal & Jadwalkan Ulang"</strong>. Sistem akan menandai entri saat ini sebagai{' '}
            <code className="bg-amber-100 px-1 rounded font-bold">GAGAL</code>, dan secara otomatis membuat entri baru berstatus{' '}
            <code className="bg-amber-100 px-1 rounded font-bold">MENUNGGU</code> untuk trip berikutnya. Seluruh histori percobaan pengantaran pertama tetap terjaga!
          </p>
        </div>
      </div>

      {/* Packages Run Sheet */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Daftar Paket Nota yang Diantar ({details.length} Pelanggan)
        </h3>

        <div className="space-y-3">
          {details.map((detail, idx) => {
            const trx = transaksiList.find((t) => t.nomorNota === detail.nomorNota);
            const cust = pelangganList.find((p) => p.idPelanggan === trx?.idPelanggan);

            const isDalamPerjalanan =
              detail.statusPengantaran === StatusPengantaran.DALAM_PERJALANAN;
            const isDiterima = detail.statusPengantaran === StatusPengantaran.DITERIMA;
            const isGagal = detail.statusPengantaran === StatusPengantaran.GAGAL;

            return (
              <div
                key={detail.idDetailAntar}
                className={`bg-white rounded-2xl border p-5 transition ${
                  isDiterima
                    ? 'border-emerald-200 bg-emerald-50/20'
                    : isGagal
                    ? 'border-rose-200 bg-rose-50/20'
                    : 'border-slate-200/80 shadow-xs'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="w-6 h-6 rounded-full bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-mono font-bold text-sm text-slate-900">
                        {detail.nomorNota}
                      </span>
                      <StatusBadge type="pengantaran" value={detail.statusPengantaran} />
                    </div>

                    <div className="mt-2 text-xs text-slate-700 space-y-1 pl-8">
                      <p className="font-bold text-slate-900 flex items-center">
                        <User className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                        {cust?.namaPelanggan}{' '}
                        {cust?.isPelangganPrioritas && (
                          <span className="text-[10px] text-amber-700 bg-amber-100 font-bold px-1.5 py-0.2 rounded ml-1.5">
                            Prioritas
                          </span>
                        )}
                      </p>
                      <p className="flex items-center text-slate-600">
                        <Phone className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                        {cust?.noTelepon}
                      </p>
                      <p className="flex items-start text-slate-600">
                        <MapPin className="w-3.5 h-3.5 mr-1.5 mt-0.5 text-slate-400 flex-shrink-0" />
                        <span className="leading-snug">{detail.alamatTujuan}</span>
                      </p>
                    </div>

                    {/* Result info if finished */}
                    {isDiterima && (
                      <div className="mt-2 pl-8 text-xs font-semibold text-emerald-800">
                        ✓ Diserahkan kepada: <strong>{detail.namaPenerima}</strong> pada{' '}
                        {new Date(detail.waktuUpdateStatus).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    )}

                    {isGagal && (
                      <div className="mt-2 pl-8 text-xs font-semibold text-rose-800">
                        ✕ Pengantaran Gagal: "{detail.alasanGagal}" — Pakaian dibawa kembali ke outlet untuk dijadwalkan ulang.
                      </div>
                    )}
                  </div>

                  {/* Actions for Courier */}
                  {isDalamPerjalanan && (
                    <div className="flex flex-col sm:flex-row gap-2 self-end sm:self-center">
                      <button
                        onClick={() => {
                          setModalDiterimaItem(detail);
                          setNamaPenerimaInput(cust?.namaPelanggan || '');
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition active:scale-95 flex items-center justify-center space-x-1.5"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Terkirim / Diterima</span>
                      </button>

                      <button
                        onClick={() => {
                          setModalGagalItem(detail);
                          setAlasanGagalInput('Rumah kosong / tidak ada orang di tempat');
                        }}
                        className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
                      >
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <span>Gagal & Reschedule (Guard 7)</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Konfirmasi Diterima */}
      {modalDiterimaItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-100">
            <h3 className="text-base font-bold text-slate-900">Konfirmasi Serah Terima Paket</h3>
            <p className="text-xs text-slate-500 mt-1">Nota: {modalDiterimaItem.nomorNota}</p>

            <form onSubmit={handleConfirmDiterima} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Orang yang Menerima:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso (Sendiri) / Ibu Rina (Istri)"
                  value={namaPenerimaInput}
                  onChange={(e) => setNamaPenerimaInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalDiterimaItem(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl"
                >
                  Simpan Konfirmasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Gagal & Reschedule (Guard 7) */}
      {modalGagalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100">
            <h3 className="text-base font-bold text-slate-900">
              Pengantaran Gagal & Reschedule (Guard 7)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Catat alasan tidak tersampaikannya paket pada nota {modalGagalItem.nomorNota}.
            </p>

            <form onSubmit={handleConfirmGagal} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alasan Gagal Kirim:
                </label>
                <select
                  value={alasanGagalInput}
                  onChange={(e) => setAlasanGagalInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Rumah kosong / tidak ada orang di tempat">
                    Rumah kosong / tidak ada orang di tempat
                  </option>
                  <option value="Pelanggan meminta reschedule ke sesi berikutnya">
                    Pelanggan meminta reschedule ke sesi berikutnya
                  </option>
                  <option value="Alamat tujuan tidak dapat diakses / gerbang terkunci">
                    Alamat tujuan tidak dapat diakses / gerbang terkunci
                  </option>
                  <option value="Nomor telepon pelanggan tidak dapat dihubungi">
                    Nomor telepon pelanggan tidak dapat dihubungi
                  </option>
                </select>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 leading-snug">
                Pakaian akan dibawa kembali ke outlet. Entri baru berstatus <strong>MENUNGGU</strong> otomatis dibuat dan siap dimuat ke manifest trip berikutnya.
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalGagalItem(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm"
                >
                  Konfirmasi Gagal & Buat Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
