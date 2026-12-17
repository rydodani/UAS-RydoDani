import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useNavigate } from 'react-router-dom';
import { PengantaranService } from '../../services/pengantaranService';
import { SesiPengantaran, PeranPetugas } from '../../models/enums';
import {
  Truck,
  PlusSquare,
  Calendar,
  Clock,
  MapPin,
  Check,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const BuatManifestPage: React.FC = () => {
  const { pelangganList, petugasList, refreshData, showNotification } = useAppStore();
  const navigate = useNavigate();

  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [sesi, setSesi] = useState<SesiPengantaran>(SesiPengantaran.SORE);
  const [kurirId, setKurirId] = useState<string>('PET-KURIR-01');
  const [rute, setRute] = useState<string>('Kediri Kota - Rute Gabungan');

  // List of eligible orders
  const antreanSiap = PengantaranService.getAntreanSiapAntar();
  const [selectedNota, setSelectedNota] = useState<string[]>([]);

  const handleToggleNota = (noNota: string) => {
    setSelectedNota((prev) =>
      prev.includes(noNota) ? prev.filter((n) => n !== noNota) : [...prev, noNota]
    );
  };

  const handleSelectAll = () => {
    if (selectedNota.length === antreanSiap.length) {
      setSelectedNota([]);
    } else {
      setSelectedNota(antreanSiap.map((t) => t.nomorNota));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedNota.length === 0) {
      showNotification('error', 'Pilih minimal satu nota pakaian untuk trip pengantaran.');
      return;
    }

    const res = PengantaranService.buatManifestTrip(
      tanggal,
      sesi,
      kurirId,
      rute.trim(),
      selectedNota
    );

    if (res.success && res.pengantaran) {
      showNotification('success', res.message, 'Manifest Trip Dibuat');
      refreshData();
      navigate(`/kurir/manifest/${res.pengantaran.idPengantaran}`);
    } else {
      showNotification('error', res.message);
    }
  };

  const listKurir = petugasList.filter((p) => p.peranPetugas === PeranPetugas.KURIR);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
            <PlusSquare className="w-5 h-5" />
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            UC-11: Buat Manifest / Trip Pengantaran Baru
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Kumpulkan paket pakaian selesai dari beberapa pelanggan sekaligus ke dalam 1 rute keberangkatan kurir (Multiplicity 1 Kurir → 1 Manifest → 1..* Nota).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Metadata Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Informasi Keberangkatan Trip
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tanggal Pengantaran
              </label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Sesi Keberangkatan
              </label>
              <select
                value={sesi}
                onChange={(e) => setSesi(e.target.value as SesiPengantaran)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value={SesiPengantaran.PAGI}>Sesi Pagi (08:00 - 11:30)</option>
                <option value={SesiPengantaran.SIANG}>Sesi Siang (12:30 - 15:00)</option>
                <option value={SesiPengantaran.SORE}>Sesi Sore (15:30 - 18:00)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Petugas Kurir Bertugas
              </label>
              <select
                value={kurirId}
                onChange={(e) => setKurirId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                {listKurir.map((k) => (
                  <option key={k.idPetugas} value={k.idPetugas}>
                    {k.namaPetugas} ({k.noTeleponPetugas})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Rute Wilayah / Catatan Jalur
              </label>
              <input
                type="text"
                required
                placeholder="Misal: Kediri Kota - Mojoroto - Semampir"
                value={rute}
                onChange={(e) => setRute(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="pt-2">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs">
                <strong>Terpilih:</strong> {selectedNota.length} paket nota pakaian.
              </div>
            </div>

            <button
              type="submit"
              disabled={selectedNota.length === 0}
              className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition shadow-md active:scale-95 ${
                selectedNota.length > 0
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>Terbitkan Manifest & Muat Kendaraan</span>
            </button>
          </div>

          {/* Antrean Nota Siap Antar (Checklist) */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Daftar Nota Cucian Selesai yang Membutuhkan Pengantaran
                </h3>
                <p className="text-xs text-slate-500">
                  Hanya nota berstatus <strong>SELESAI</strong> dan opsi <strong>Perlu Pengantaran = Ya</strong> yang muncul di antrean ini.
                </p>
              </div>

              {antreanSiap.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-xs font-bold text-emerald-700 hover:underline"
                >
                  {selectedNota.length === antreanSiap.length ? 'Batal Pilih Semua' : 'Pilih Semua'}
                </button>
              )}
            </div>

            {antreanSiap.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Tidak ada paket pakaian selesai yang menunggu pengantaran saat ini.
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {antreanSiap.map((trx) => {
                  const cust = pelangganList.find((p) => p.idPelanggan === trx.idPelanggan);
                  const isChecked = selectedNota.includes(trx.nomorNota);

                  return (
                    <div
                      key={trx.nomorNota}
                      onClick={() => handleToggleNota(trx.nomorNota)}
                      className={`p-4 rounded-xl border cursor-pointer transition flex items-start space-x-3.5 ${
                        isChecked
                          ? 'border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-100'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by div click
                        className="w-4 h-4 mt-1 text-emerald-600 rounded focus:ring-emerald-500 pointer-events-none"
                      />
                      <div className="flex-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-slate-900 text-sm">
                            {trx.nomorNota}
                          </span>
                          <span className="font-mono font-bold text-slate-700">
                            Rp {trx.totalHarga.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center space-x-2">
                          <span className="font-bold text-emerald-800">
                            {cust?.namaPelanggan}
                          </span>
                          <span className="text-slate-400">({cust?.noTelepon})</span>
                        </div>
                        <p className="text-slate-600 mt-1">{cust?.alamatLengkap}</p>
                        {trx.catatanKhusus && (
                          <p className="text-[11px] text-amber-800 mt-1 italic">
                            Catatan: "{trx.catatanKhusus}"
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
