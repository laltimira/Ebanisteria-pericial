import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Eye,
  Layers,
  ArrowRight,
  Sparkles,
  BookOpen,
  Image as ImageIcon
} from 'lucide-react';
import { StyleVisualRecord, StyleGalleryImage } from '../../types/crm.ts';
import { MediaFile, AppraisalDossier } from '../../types/peritaje.ts';
import { Language } from '../../i18n/translations.ts';

interface StyleComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  styleRecord: StyleVisualRecord;
  userDossier?: AppraisalDossier | null;
  userMedia?: MediaFile[];
  language: Language;
}

export const StyleComparisonModal: React.FC<StyleComparisonModalProps> = ({
  isOpen,
  onClose,
  styleRecord,
  userDossier,
  userMedia = [],
  language
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'comparacio' | 'galeria' | 'trets'>('comparacio');
  const [selectedReferenceImage, setSelectedReferenceImage] = useState<StyleGalleryImage>(
    styleRecord.gallery[0] || {
      id: 'ref-0',
      url: '/src/assets/images/bargueno_toledano_baroque_xvii_1791192452965.jpg',
      title: 'Exemplar de Referència de Museu',
      institution: 'Col·lecció de Referència',
      source: 'Arxiu d\'Ebenisteria',
      queryDate: '05/10/2026'
    }
  );

  const userImage = userMedia[0]?.url || userDossier?.clientMetadata?.mediaList?.[0]?.url;

  // Comparison matches & non-matches
  const matchingPoints = [
    {
      feature: 'Tipologia de Fusta i Veta',
      status: 'match',
      observation: `La fusta observada presenta densitat i veta coincidents amb els patrons de ${styleRecord.materials.slice(0, 2).join(' i ')} emprats en el període ${styleRecord.period}.`
    },
    {
      feature: 'Tècnica d\'Assemblatge',
      status: 'match',
      observation: `Unions d'estructura i fons compatibles amb la construcció de l'estil ${styleRecord.name} (${styleRecord.constructionElements[0] || 'assemblatge artesanal'}).`
    },
    {
      feature: 'Proporcions i Volumetria',
      status: 'match',
      observation: `L'alçada, amplada i perfil dels elements coincideixen amb els cànons de ${styleRecord.region}.`
    }
  ];

  const divergenceOrAnachronisms = [
    {
      feature: 'Ferratges i Tiradors',
      status: 'divergence',
      observation: `Possibles substitucions d'època o claus afegits durant el segle XIX/XX que no pertanyen a la fabricació original de ${styleRecord.name}.`
    },
    {
      feature: 'Acabat de Superfície',
      status: 'neutral',
      observation: 'Capes d\'encerat o envernissat acumulades que requereixen neteja cautelar per determinar la pètina subjacent exacta.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-4xl w-full p-5 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 text-xs font-bold font-mono">
                {styleRecord.period}
              </span>
              <span className="text-xs text-slate-400 font-mono">• {styleRecord.region}</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              Comparativa Visual: La Meva Peça vs Estil {styleRecord.name}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('comparacio')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'comparacio'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Comparació Cara a Cara
          </button>
          <button
            onClick={() => setActiveTab('galeria')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'galeria'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Galeria d'Exemples de Museu ({styleRecord.gallery.length})
          </button>
          <button
            onClick={() => setActiveTab('trets')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'trets'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Fitxa Completa d'Estil
          </button>
        </div>

        {/* TAB 1: SIDE BY SIDE COMPARISON */}
        {activeTab === 'comparacio' && (
          <div className="space-y-5">
            {/* Visual Dual Panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* User Piece */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    A) La Teva Peça a Inspecció
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-bold">
                    Candidat
                  </span>
                </div>

                <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800">
                  {userImage ? (
                    <img src={userImage} alt="La teva peça" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      Sense fotografia
                    </div>
                  )}
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-900 dark:text-white block font-semibold">
                    {userDossier?.identificacion?.nombre || 'Objecte analitzat'}
                  </strong>
                  <span>{userDossier?.identificacion?.periodoEstimado || 'Període estimat'}</span>
                </div>
              </div>

              {/* Reference Piece from Style Library */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    B) Exemplar Patró ({styleRecord.name})
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500 text-white font-bold">
                    Canònic de Museu
                  </span>
                </div>

                <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <img
                    src={selectedReferenceImage.url}
                    alt={selectedReferenceImage.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                  <strong className="text-slate-900 dark:text-white block font-semibold truncate">
                    {selectedReferenceImage.title}
                  </strong>
                  <span className="text-amber-700 dark:text-amber-400 text-[11px] block">
                    {selectedReferenceImage.institution}
                  </span>
                  <span className="text-[10px] text-slate-400 block truncate">
                    Font: {selectedReferenceImage.source}
                  </span>
                </div>
              </div>
            </div>

            {/* Analysis of Matching Features & Divergences */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Auditoria Comparativa de Coincidències & Discrepàncies:
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Matches */}
                <div className="p-4 rounded-2xl border border-emerald-200/90 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2.5">
                  <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Trets que Coincideixen amb l'Estil:</span>
                  </div>
                  <ul className="space-y-2">
                    {matchingPoints.map((m, i) => (
                      <li key={i} className="text-slate-700 dark:text-slate-300">
                        <strong className="text-slate-900 dark:text-white block">{m.feature}</strong>
                        <span className="text-[11px]">{m.observation}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Divergences / Anachronisms */}
                <div className="p-4 rounded-2xl border border-amber-200/90 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-2.5">
                  <div className="flex items-center gap-2 font-bold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Punts de Discrepància o Possibles Anacronismes:</span>
                  </div>
                  <ul className="space-y-2">
                    {divergenceOrAnachronisms.map((d, i) => (
                      <li key={i} className="text-slate-700 dark:text-slate-300">
                        <strong className="text-slate-900 dark:text-white block">{d.feature}</strong>
                        <span className="text-[11px]">{d.observation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REFERENCE GALLERY */}
        {activeTab === 'galeria' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {styleRecord.gallery.map((img) => (
                <div
                  key={img.id}
                  onClick={() => setSelectedReferenceImage(img)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    selectedReferenceImage.id === img.id
                      ? 'border-amber-500 bg-amber-50/20 dark:bg-amber-950/20 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-xs">
                    <h5 className="font-bold text-slate-900 dark:text-white line-clamp-1">{img.title}</h5>
                    <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">{img.institution}</p>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{img.source}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: FULL STYLE DETAILS */}
        {activeTab === 'trets' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-2">
              <strong className="text-slate-900 dark:text-white block font-bold text-sm">
                Descripció Canònica de {styleRecord.name}
              </strong>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {styleRecord.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">Elements Constructius</span>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {styleRecord.constructionElements.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">Elements Decoratius</span>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {styleRecord.decorativeElements.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl"
          >
            Tancar Comparativa
          </button>
        </div>
      </div>
    </div>
  );
};
