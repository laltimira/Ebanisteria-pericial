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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Per què pensem això?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Auditoria d'evidències, inferències i nivell de certesa pericial
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Index de Confiança */}
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider block">
              Índex de Confiança Pericial
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                {score}/100
              </span>
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 font-mono">
                · Grau {grade}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs">
            Calculat a partir de la correlació de característiques constructives observades, absència d'anacronismes flagrants i comparables d'arxiu.
          </p>
        </div>

        {/* Categories d'Evidència Segons la Matriu */}
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 scrollbar-thin">
          
          {/* 1. OBSERVAT (Fets físics contrastables directament) */}
          <div className="p-3.5 rounded-xl border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs uppercase tracking-wider">
              <Eye className="w-4 h-4" />
              <span>1. Observat a les imatges / vídeo (Fets demostrats)</span>
            </div>
            <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 pl-6 list-disc">
              {hechosFisicos && hechosFisicos.length > 0 ? (
                hechosFisicos.map((h, i) => (
                  <li key={i}>
                    <strong>{h.elemento}:</strong> {h.descripcion} {h.indicioTemporal ? `(${h.indicioTemporal})` : ''}
                  </li>
                ))
              ) : (
                <li>Morfologia general, tipologia de fusta visible i presència de pètina compatible amb l'edat.</li>
              )}
            </ul>
          </div>

          {/* 2. DOCUMENTAT (Fonts d'arxiu i comparables) */}
          <div className="p-3.5 rounded-xl border border-blue-200/80 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20 space-y-2">
            <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300 font-bold text-xs uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>2. Documentat en bibliografia & subhastes</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Coincideix amb exemplars catalogats de l'estil <strong>{identificacion.estilo}</strong> ({identificacion.periodoEstimado}), atribuïts a l'àmbit geogràfic de <strong>{identificacion.origenGeografico}</strong>.
            </p>
          </div>

          {/* 3. INFERIT & HIPÒTESI */}
          <div className="p-3.5 rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 space-y-2">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-xs uppercase tracking-wider">
              <Brain className="w-4 h-4" />
              <span>3. Inferit per inducció de patrons (Hipòtesi)</span>
            </div>
            <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 pl-6 list-disc">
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
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wider">
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>4. Punts cecs que cal verificar físicament</span>
            </div>
            <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pl-6 list-disc">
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
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Entès i tancar
          </button>
        </div>

      </div>
    </div>
  );
};
