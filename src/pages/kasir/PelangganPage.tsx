import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { PelangganService } from '../../services/pelangganService';
import { Pelanggan } from '../../models/types';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  Users,
  UserPlus,
  Search,
  Star,
  Phone,
  MapPin,
  CreditCard,
  Edit2,
  X,
  Check,
} from 'lucide-react';

export const PelangganPage: React.FC = () => {
  const { pelangganList, refreshData, showNotification } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPrioritas, setFilterPrioritas] = useState<'ALL' | 'PRIORITAS' | 'REGULER'>('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPelanggan, setEditingPelanggan] = useState<Pelanggan | null>(null);

  // Form State
  const [nama, setNama] = useState('');
  const [noTelp, setNoTelp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [isPrioritas, setIsPrioritas] = useState(false);
  const [batasKredit, setBatasKredit] = useState(500000);

  const handleOpenModal = (pelanggan?: Pelanggan) => {
    if (pelanggan) {
      setEditingPelanggan(pelanggan);
      setNama(pelanggan.namaPelanggan);
      setNoTelp(pelanggan.noTelepon);
      setAlamat(pelanggan.alamatLengkap);
      setIsPrioritas(pelanggan.isPelangganPrioritas);
      setBatasKredit(pelanggan.batasKreditPascaAmbil);
    } else {
      setEditingPelanggan(null);
      setNama('');
      setNoTelp('');
      setAlamat('');
      setIsPrioritas(false);
      setBatasKredit(500000);
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !noTelp.trim() || !alamat.trim()) {
      showNotification('error', 'Semua bidang data pelanggan wajib diisi!');
      return;
    }

    if (editingPelanggan) {
      const res = PelangganService.updatePelanggan({
        ...editingPelanggan,
        namaPelanggan: nama.trim(),
        noTelepon: noTelp.trim(),
        alamatLengkap: alamat.trim(),
        isPelangganPrioritas: isPrioritas,
        batasKreditPascaAmbil: isPrioritas ? batasKredit : 0,
      });
      if (res.success) {
        showNotification('success', res.message);
        refreshData();
        setIsModalOpen(false);
      }
    } else {
      const res = PelangganService.tambahPelanggan({
        namaPelanggan: nama.trim(),
        noTelepon: noTelp.trim(),
        alamatLengkap: alamat.trim(),
        isPelangganPrioritas: isPrioritas,
        batasKreditPascaAmbil: isPrioritas ? batasKredit : 0,
      });
      if (res.success) {
        showNotification('success', res.message);
        refreshData();
        setIsModalOpen(false);
      }
    }
  };

  const handleTogglePrioritas = (id: string) => {
    const res = PelangganService.togglePrioritas(id);
    showNotification(res.success ? 'success' : 'error', res.message);
    refreshData();
  };

  // Filtered list
  const filtered = pelangganList.filter((p) => {
    const matchesSearch =
      p.namaPelanggan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.noTelepon.includes(searchTerm) ||
      p.alamatLengkap.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (filterPrioritas === 'PRIORITAS') return p.isPelangganPrioritas;
    if (filterPrioritas === 'REGULER') return !p.isPelangganPrioritas;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-brand-100 text-brand-700 rounded-xl">
              <Users className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              UC-01: Mengelola Data Pelanggan
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Data identitas pelanggan, kontak antar-jemput, dan status hak bayar pasca-ambil (Prioritas).
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-md transition active:scale-95"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Tambah Pelanggan Baru
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, telepon, atau alamat..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs font-medium text-slate-500">Filter:</span>
          <button
            onClick={() => setFilterPrioritas('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterPrioritas === 'ALL'
                ? 'bg-slate-800 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Semua ({pelangganList.length})
          </button>
          <button
            onClick={() => setFilterPrioritas('PRIORITAS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterPrioritas === 'PRIORITAS'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Prioritas
          </button>
          <button
            onClick={() => setFilterPrioritas('REGULER')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterPrioritas === 'REGULER'
                ? 'bg-slate-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Reguler
          </button>
        </div>
      </div>

      {/* Pelanggan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((pelanggan) => (
          <div
            key={pelanggan.idPelanggan}
            className={`bg-white rounded-2xl border p-5 transition hover:shadow-md ${
              pelanggan.isPelangganPrioritas
                ? 'border-amber-300 ring-2 ring-amber-100'
                : 'border-slate-200/80'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400">
                  {pelanggan.idPelanggan}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {pelanggan.namaPelanggan}
                </h3>
              </div>
              <StatusBadge type="prioritas" value={pelanggan.isPelangganPrioritas} />
            </div>

            <div className="mt-4 space-y-2 text-xs text-slate-600">
              <div className="flex items-center">
                <Phone className="w-3.5 h-3.5 text-slate-400 mr-2 flex-shrink-0" />
                <span>{pelanggan.noTelepon}</span>
              </div>
              <div className="flex items-start">
                <MapPin className="w-3.5 h-3.5 text-slate-400 mr-2 mt-0.5 flex-shrink-0" />
                <span className="leading-snug">{pelanggan.alamatLengkap}</span>
              </div>
              {pelanggan.isPelangganPrioritas && (
                <div className="flex items-center text-amber-800 font-semibold bg-amber-50 p-2 rounded-lg border border-amber-200">
                  <CreditCard className="w-3.5 h-3.5 mr-2 flex-shrink-0 text-amber-600" />
                  <span>
                    Batas Piutang Pasca-Ambil: Rp{' '}
                    {pelanggan.batasKreditPascaAmbil.toLocaleString('id-ID')}
                  </span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleTogglePrioritas(pelanggan.idPelanggan)}
                className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition ${
                  pelanggan.isPelangganPrioritas
                    ? 'text-slate-600 bg-slate-50 hover:bg-slate-100 border-slate-200'
                    : 'text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-300'
                }`}
              >
                {pelanggan.isPelangganPrioritas ? 'Cabut Prioritas' : 'Jadikan Prioritas'}
              </button>

              <button
                onClick={() => handleOpenModal(pelanggan)}
                className="inline-flex items-center text-xs font-semibold text-brand-600 hover:text-brand-800"
              >
                <Edit2 className="w-3.5 h-3.5 mr-1" />
                Edit Data
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Tambah / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingPelanggan ? 'Edit Data Pelanggan' : 'Pendaftaran Pelanggan Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap Pelanggan
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Contoh: 081234567890"
                  value={noTelp}
                  onChange={(e) => setNoTelp(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alamat Lengkap (Untuk Antar-Jemput Kurir)
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Jl. Mayor Bismo No. 27, Kel. Semampir, Kota Kediri"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              {/* Status Prioritas Toggle */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Star
                      className={`w-4 h-4 ${
                        isPrioritas ? 'text-amber-500 fill-amber-500' : 'text-slate-400'
                      }`}
                    />
                    <span className="text-xs font-bold text-slate-800">
                      Hak Bayar Pasca-Ambil (Prioritas)
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPrioritas}
                    onChange={(e) => setIsPrioritas(e.target.checked)}
                    className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500"
                  />
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Jika aktif, pelanggan diperbolehkan mengambil pakaian meskipun belum lunas
                  (status otomatis dicatat sebagai <em>Piutang Pasca-Ambil</em>).
                </p>

                {isPrioritas && (
                  <div className="pt-2 border-t border-slate-200 mt-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Plafon / Batas Kredit Pasca-Ambil (Rp)
                    </label>
                    <input
                      type="number"
                      step={50000}
                      min={100000}
                      value={batasKredit}
                      onChange={(e) => setBatasKredit(Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200"
                    />
                  </div>
                )}
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm"
                >
                  Simpan Pelanggan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
