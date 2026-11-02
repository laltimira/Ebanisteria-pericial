import React from 'react';
import {
  X,
  ShieldCheck,
  BookOpen,
  Globe,
  ExternalLink,
  HelpCircle,
  Eye,
  Brain,
  AlertTriangle,
  Clock,
  Layers,
  Database
} from 'lucide-react';
import { ClaimTraceability, SourceReference, EvidenceType } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';

interface ClaimTraceabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  claim: ClaimTraceability;
  language: Language;
}

export const ClaimTraceabilityModal: React.FC<ClaimTraceabilityModalProps> = ({
  isOpen,
  onClose,
  claim,
  language
}) => {
  if (!isOpen) return null;

  const formatEvidenceStatus = (status: EvidenceType) => {
    switch (status) {
      case 'OBSERVAT': return 'Observat';
      case 'DOCUMENTAT': return 'Documentat';
      case 'INFERIT': return 'Inferit';
      case 'HIPÒTESI': return 'Hipòtesi';
      case 'NO VERIFICAT': return 'No verificat';
      default: return status;
    }
  };

  const getStatusBadge = (status: EvidenceType) => {
    switch (status) {
      case 'OBSERVAT':
        return 'bg-slate-900 text-white';
      case 'DOCUMENTAT':
        return 'bg-slate-800 text-white';
      case 'INFERIT':
        return 'bg-slate-700 text-white';
      case 'HIPÒTESI':
        return 'bg-slate-200 text-slate-800 font-semibold';
      case 'NO VERIFICAT':
      default:
        return 'bg-slate-100 text-slate-600 font-semibold';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold tracking-wider text-slate-400">
                Auditoria de traçabilitat i cites • {claim.claimCategory}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium font-mono ${getStatusBadge(claim.evidenceStatus)}`}>
                {formatEvidenceStatus(claim.evidenceStatus)}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
              {claim.claimTitle}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tancar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Claim Summary & Reasoning */}
        <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 space-y-2 text-xs">
          <strong className="text-slate-900 dark:text-white block font-bold">
            Conclusió Tècnica Formulada:
          </strong>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            "{claim.claimSummary}"
          </p>

          <div className="pt-2 text-[11px] text-slate-400">
            <strong className="text-slate-600 dark:text-slate-300">Raonament inductiu:</strong> {claim.reasoning}
          </div>
        </div>

        {/* Confidence & Provenance metadata */}
        <div className="grid grid-cols-3 gap-2 bg-slate-100/70 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700 text-center text-xs">
          <div>
            <span className="text-[10px] text-slate-400 block font-semibold">Nivell de Certesa</span>
            <strong className="font-mono text-slate-900 dark:text-white text-sm">
              {claim.confidenceScore}/100
            </strong>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-semibold">Fonts internes</span>
            <strong className="font-mono text-blue-600 dark:text-blue-400 text-sm">
              {claim.internalSources.length} fonts
            </strong>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-semibold">Fonts web grounding</span>
            <strong className="font-mono text-purple-600 dark:text-purple-400 text-sm">
              {claim.webCitations.length} referències
            </strong>
          </div>
        </div>

        {/* SECTION A: CONOCIMIENTO INTERNO */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-500" />
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              A) Fonts de coneixement intern del taller ({claim.internalSources.length})
            </h4>
          </div>

          <div className="space-y-2">
            {claim.internalSources.length === 0 ? (
              <p className="text-xs text-slate-400 italic pl-6">
                Sense fons intern registrat per a aquest apartat específic.
              </p>
            ) : (
              claim.internalSources.map((src) => (
                <div
                  key={src.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.2 rounded font-mono font-bold text-[10px] bg-slate-900 text-white dark:bg-white dark:text-slate-900">
                        Nivell {src.level}
                      </span>
                      <strong className="text-slate-900 dark:text-white font-semibold">
                        {src.name}
                      </strong>
                    </div>
                    {src.url ? (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 text-[11px]"
                      >
                        <span>Obrir font</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-slate-400 italic text-[10px]">
                        Font sense enllaç disponible
                      </span>
                    )}
                  </div>
                  <p className="text-slate-500 text-[11px]">
                    {src.institution || src.author} • {src.description}
                  </p>
                  <div className="text-[10px] text-slate-400 pt-1 flex justify-between">
                    <span>Tipus: {src.type}</span>
                    <span>Consultat: {src.queryDate}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* SECTION B: INVESTIGACIÓN WEB / GOOGLE SEARCH GROUNDING */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-purple-500" />
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              B) Investigació web i cites grounding ({claim.webCitations.length})
            </h4>
          </div>

          <div className="space-y-2">
            {claim.webCitations.length === 0 ? (
              <p className="text-xs text-slate-400 italic pl-6">
                Sense citacions web externes en aquesta afirmació.
              </p>
            ) : (
              claim.webCitations.map((cite, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-900 dark:text-white font-semibold line-clamp-1">
                      {cite.title}
                    </strong>
                    {cite.url ? (
                      <a
                        href={cite.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 text-[11px] shrink-0"
                      >
                        <span>Font verificada</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-slate-400 italic text-[10px]">
                        Font sense enllaç disponible
                      </span>
                    )}
                  </div>

                  {cite.snippet && (
                    <blockquote className="p-2 rounded bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300 border-l-2 border-purple-500 italic">
                      "{cite.snippet}"
                    </blockquote>
                  )}

                  <div className="text-[10px] text-slate-400 flex flex-wrap justify-between gap-1 pt-0.5">
                    {cite.query && <span>Cerca: "{cite.query}"</span>}
                    {cite.timestamp && <span>Registrat: {cite.timestamp}</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 hover:bg-black dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-2xl cursor-pointer transition-colors shadow-xs"
          >
            Tancar Auditoria
          </button>
        </div>
      </div>
    </div>
  );
};
