import React from 'react';
import { StatusProduksi } from '../../models/enums';
import { RiwayatStatusProduksi } from '../../models/types';
import { Check, Clock, XCircle, ArrowRight } from 'lucide-react';

interface StepperTimelineProps {
  currentStatus: StatusProduksi;
  perluSetrika?: boolean;
  riwayatList?: RiwayatStatusProduksi[];
  onAdvanceStatus?: (nextStatus: StatusProduksi) => void;
  canAdvance?: boolean;
}

export const StepperTimeline: React.FC<StepperTimelineProps> = ({
  currentStatus,
  perluSetrika = true,
  riwayatList = [],
  onAdvanceStatus,
  canAdvance = false,
}) => {
  // Susun langkah berdasarkan flag melewatiTahapSetrika
  const steps: { key: StatusProduksi; label: string; desc: string }[] = perluSetrika
    ? [
        { key: StatusProduksi.DITERIMA, label: 'Diterima', desc: 'Penerimaan pakaian & cek fisik' },
        { key: StatusProduksi.DICUCI, label: 'Dicuci', desc: 'Pencucian mesin / manual' },
        { key: StatusProduksi.DIKERINGKAN, label: 'Dikeringkan', desc: 'Tumble drying / jemur' },
        { key: StatusProduksi.DISETRIKA, label: 'Disetrika', desc: 'Steam press & lipat' },
        { key: StatusProduksi.SELESAI, label: 'Selesai', desc: 'Siap diambil / diantar' },
      ]
    : [
        { key: StatusProduksi.DITERIMA, label: 'Diterima', desc: 'Penerimaan sepatu & cek fisik' },
        { key: StatusProduksi.DICUCI, label: 'Dicuci', desc: 'Deep clean & sikat khusus' },
        { key: StatusProduksi.DIKERINGKAN, label: 'Dikeringkan', desc: 'UV Dry (Tanpa Setrika)' },
        { key: StatusProduksi.SELESAI, label: 'Selesai', desc: 'Finishing & packaging' },
      ];

  if (currentStatus === StatusProduksi.DIBATALKAN) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rose-100 text-rose-600 mb-2">
          <XCircle className="w-6 h-6" />
        </div>
        <h4 className="font-bold text-rose-900">Transaksi Dibatalkan</h4>
        <p className="text-xs text-rose-700 mt-1">
          Nota ini telah dibatalkan saat status Diterima. Tidak ada proses produksi lebih lanjut.
        </p>
      </div>
    );
  }

  // Tentukan index tahapan saat ini
  const currentStepIdx = steps.findIndex((s) => s.key === currentStatus);

  // Tentukan tahapan berikutnya
  const nextStep =
    currentStepIdx >= 0 && currentStepIdx < steps.length - 1
      ? steps[currentStepIdx + 1]
      : null;

  return (
    <div className="w-full">
      {/* Alert info jika non-setrika */}
      {!perluSetrika && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs text-amber-800 flex items-center justify-between">
          <span>
            👟 <strong>Layanan Non-Setrika (Sepatu/Karpet Khusus):</strong> Tahap <em>Disetrika</em> otomatis dilewati sesuai aturan bisnis UML [Guard: Non-Setrika].
          </span>
          <span className="font-semibold text-amber-900 bg-amber-200 px-2 py-0.5 rounded text-[10px]">
            Skip Setrika
          </span>
        </div>
      )}

      {/* Stepper Grid */}
      <div className="relative">
        <div className="flex items-center justify-between w-full">
          {steps.map((step, idx) => {
            const isCompleted = idx < currentStepIdx || currentStatus === StatusProduksi.SELESAI;
            const isCurrent = idx === currentStepIdx && currentStatus !== StatusProduksi.SELESAI;
            const isUpcoming = idx > currentStepIdx;

            // Cari riwayat log untuk tahap ini
            const log = riwayatList.find((r) => r.tahapStatus === step.key);

            return (
              <React.Fragment key={step.key}>
                {/* Step Node */}
                <div className="flex flex-col items-center text-center relative z-10 min-w-[70px]">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-200 shadow-sm ${
                      isCompleted
                        ? 'bg-emerald-500 text-white'
                        : isCurrent
                        ? 'bg-brand-600 text-white ring-4 ring-brand-100 animate-pulse'
                        : 'bg-slate-100 text-slate-400 border-2 border-slate-200'
                    }`}
                  >
                    {isCompleted ? <Check className="w-5 h-5 stroke-[2.5]" /> : idx + 1}
                  </div>
                  <span
                    className={`mt-2 text-xs font-semibold ${
                      isCurrent
                        ? 'text-brand-700'
                        : isCompleted
                        ? 'text-emerald-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="text-[10px] text-slate-400 hidden sm:block max-w-[90px] leading-tight">
                    {step.desc}
                  </span>
                  {log && (
                    <span className="text-[9px] text-slate-500 mt-0.5 bg-slate-50 px-1 py-0.5 rounded border border-slate-200">
                      {new Date(log.waktuPerubahan).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>

                {/* Connecting Line */}
                {idx < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 transition-all duration-300 rounded ${
                      idx < currentStepIdx ? 'bg-emerald-400' : 'bg-slate-200'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Action Advance (Jika Petugas Produksi) */}
      {canAdvance && nextStep && onAdvanceStatus && (
        <div className="mt-5 p-3 bg-brand-50 border border-brand-200 rounded-xl flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-brand-900">
            <Clock className="w-4 h-4 text-brand-600 animate-spin" />
            <span>
              Tahap berikutnya: <strong>{nextStep.label}</strong> ({nextStep.desc})
            </span>
          </div>
          <button
            onClick={() => onAdvanceStatus(nextStep.key)}
            className="inline-flex items-center px-3 py-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 transition rounded-lg shadow-sm"
          >
            Lanjut ke {nextStep.label}
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </button>
        </div>
      )}
    </div>
  );
};
