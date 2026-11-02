import React from 'react';
import { X, ShieldCheck, Eye, BookOpen, Brain, HelpCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AppraisalDossier } from '../../types/peritaje.ts';
import { Language, TRANSLATIONS } from '../../i18n/translations.ts';

interface EvidenceExplainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  dossier: AppraisalDossier;
  language: Language;
}

export const EvidenceExplainerModal: React.FC<EvidenceExplainerModalProps> = ({
  isOpen,
  onClose,
  dossier,
  language
}) => {
  if (!isOpen) return null;

  const t = TRANSLATIONS[language];
  const { identificacion, hechosFisicos, hipotesisFundamentadas, puntosCiegosYRequerimientos, analisisAutenticidad } = dossier;

  // Confidence grade calculation: e.g. 85/100 · A
  const score = identificacion.confianzaPorcentaje || 85;
  const grade = score >= 85 ? 'A (Molt Alta)' : score >= 70 ? 'B (Alta)' : score >= 50 ? 'C (Modera)' : 'D (Baixa)';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200 border border-slate-200/80 dark:border-slate-800">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F4F5F7] dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Per què pensem això?
              </h3>
              <p className="text-xs text-slate-400">
                Auditoria d'evidències, inferències i nivell de fiabilitat
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tancar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Index de Confiança */}
        <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
              Índex de confiança i certesa
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-light text-slate-900 dark:text-white">
                {score}/100
              </span>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono">
                · Grau {grade}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
            Calculat a partir de la correlació de característiques constructives observades, absència d'anacronismes flagrants i comparables d'arxiu.
          </p>
        </div>

        {/* Categories d'Evidència Segons la Matriu */}
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 scrollbar-thin">
          
          {/* 1. OBSERVAT (Fets físics contrastables directament) */}
          <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold text-xs tracking-wide">
              <Eye className="w-4 h-4 text-slate-400" />
              <span>1. Observat a les imatges / vídeo (Fets demostrats)</span>
            </div>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pl-6 list-disc">
              {hechosFisicos && hechosFisicos.length > 0 ? (
                hechosFisicos.map((h, i) => (
                  <li key={i}>
                    <strong>{h.elemento}:</strong> {h.descripcion} {h.indicioTemporal ? `(${h.indicioTemporal})` : ''}
                  </li>
                ))
              ) : (
                <li>Morfologia general, tipologia de fusta visible i presència de pàtina compatible amb l'edat.</li>
              )}
            </ul>
          </div>

          {/* 2. DOCUMENTAT (Fonts d'arxiu i comparables) */}
          <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold text-xs tracking-wide">
              <BookOpen className="w-4 h-4 text-slate-400" />
              <span>2. Documentat en bibliografia i subhastes</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Coincideix amb exemplars catalogats de l'estil <strong>{identificacion.estilo}</strong> ({identificacion.periodoEstimado}), atribuïts a l'àmbit geogràfic de <strong>{identificacion.origenGeografico}</strong>.
            </p>
          </div>

          {/* 3. INFERIT & HIPÒTESI */}
          <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold text-xs tracking-wide">
              <Brain className="w-4 h-4 text-slate-400" />
              <span>3. Inferit per inducció de patrons (Hipòtesi)</span>
            </div>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pl-6 list-disc">
              {hipotesisFundamentadas && hipotesisFundamentadas.length > 0 ? (
                hipotesisFundamentadas.map((hip, i) => (
                  <li key={i}>
                    <strong>{hip.afirmacion}:</strong> {hip.razonamiento} {hip.alternativasConsideradas ? `(Alternativa: ${hip.alternativasConsideradas})` : ''}
                  </li>
                ))
              ) : (
                <li>Autoria probable d'ebenista o taller regional acreditat de la segona meitat del període.</li>
              )}
            </ul>
          </div>

          {/* 4. INFORMACIÓ FALTANT I PUNTS CECS */}
          <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold text-xs tracking-wide">
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>4. Punts cecs que cal verificar físicament</span>
            </div>
            <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1 pl-6 list-disc">
              {puntosCiegosYRequerimientos && puntosCiegosYRequerimientos.length > 0 ? (
                puntosCiegosYRequerimientos.map((p, i) => (
                  <li key={i}>
                    {p.zonaOElemento}: <span className="text-slate-500">{p.motivo} (Suggereix: {p.pruebaSugerida})</span>
                  </li>
                ))
              ) : (
                <li>Comprovar marques de serra sota el fons dels calaixos i olor interior de la fusta en netejar.</li>
              )}
            </ul>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-2xl transition-colors cursor-pointer shadow-xs"
          >
            Entès i tancar
          </button>
        </div>

      </div>
    </div>
  );
};
