import React from 'react';
import { X, Sparkles, ArrowRight } from 'lucide-react';
import { SAMPLE_CASES, SampleCase } from '../server/sampleCases.ts';
import { AppraisalDossier } from '../types/peritaje.ts';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';

interface SampleCasesModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  onSelectCase: (caseItem: SampleCase) => void;
  savedDossiers: AppraisalDossier[];
  onSelectSavedDossier: (dossier: AppraisalDossier) => void;
}

export const SampleCasesModal: React.FC<SampleCasesModalProps> = ({
  language,
  isOpen,
  onClose,
  onSelectCase,
  savedDossiers,
  onSelectSavedDossier
}) => {
  if (!isOpen) return null;
  const t = TRANSLATIONS[language];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-xl">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {t.samplesTitle}
              </h3>
              <p className="text-xs text-slate-500">
                {t.samplesSubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5 scrollbar-thin">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {SAMPLE_CASES.map((sample) => (
              <div
                key={sample.id}
                onClick={() => {
                  onSelectCase(sample);
                  onClose();
                }}
                className="group bg-slate-50 hover:bg-slate-100/80 border border-slate-200 hover:border-slate-300 rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all shadow-2xs"
              >
                <div className="relative aspect-video overflow-hidden bg-slate-200">
                  <img
                    src={sample.previewImage}
                    alt={sample.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[10px] font-bold text-slate-800 shadow-2xs">
                    {sample.tag}
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                      {sample.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">{sample.subtitle}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500 font-mono">
                      ~{sample.precomputedAnalysis.valoracionEconomica.valorEstimadoAnticuario.toLocaleString()} €
                    </span>
                    <span className="text-amber-600 font-bold text-[11px] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      {t.btnLoadSample} <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* User's Previously Saved Evaluations */}
          {savedDossiers.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-700 block">
                Historial de Peces Avaluades ({savedDossiers.length})
              </span>

              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {savedDossiers.map((saved, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      onSelectSavedDossier(saved);
                      onClose();
                    }}
                    className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-between cursor-pointer transition-colors text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-800">
                        {saved.identificacion.nombre}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {saved.identificacion.estilo} • {saved.identificacion.periodoEstimado}
                      </div>
                    </div>
                    <span className="text-amber-600 font-medium">Obrir →</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
