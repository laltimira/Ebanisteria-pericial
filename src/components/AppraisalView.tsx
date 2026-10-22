import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  Wrench,
  DollarSign,
  ScrollText,
  FileText,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Eye,
  BookOpen,
  Layers,
  Clock,
  ChevronLeft,
  ChevronRight,
  Camera,
  Trash2,
  Share2,
  Copy,
  CheckCheck,
  Plus,
  Maximize2,
  X,
  ArrowUpRight,
  Calendar,
  Check,
  Pencil
} from 'lucide-react';
import { AppraisalDossier, TechnicalInterventionAssessment, FurniturePartAssessment } from '../types/peritaje.ts';
import {
  ClaimTraceability,
  StyleVisualRecord
} from '../types/crm.ts';
import { InvestmentCard } from './InvestmentCard.tsx';
import { EvidenceExplainerModal } from './views/EvidenceExplainerModal.tsx';
import { StyleComparisonModal } from './views/StyleComparisonModal.tsx';
import { ClaimTraceabilityModal } from './views/ClaimTraceabilityModal.tsx';
<<<<<<< Updated upstream
import { SecondHandMarketSearch } from './comparables/SecondHandMarketSearch.tsx';
import { TechnicalAssessmentWizardModal } from './technical/TechnicalAssessmentWizardModal.tsx';
import { PartEditModal } from './technical/PartEditModal.tsx';
import {
  buildDefaultTechnicalIntervention,
  generateAdvertisingKit
} from '../utils/technicalAssessmentGenerator.ts';
import { VISUAL_STYLES_LIBRARY } from '../server/knowledgeBase.ts';
=======
import { VISUAL_STYLES_LIBRARY, HISTORICAL_STYLES } from '../server/knowledgeBase.ts';
>>>>>>> Stashed changes
import { Language, TRANSLATIONS } from '../i18n/translations.ts';

export type AppraisalTab =
  | 'tecnica_intervencio'
  | 'viabilitat_economica'
  | 'publicitat_venda'
  | 'catalogacio_historica';

interface AppraisalViewProps {
  dossier: AppraisalDossier;
  language: Language;
  onSaveDossier?: (updatedDossier: AppraisalDossier) => void;
  onOpenDossierPrint?: () => void;
  onOpenChatWithQuery?: (initialPrompt: string) => void;
  onNavigateToStyle?: (styleId: string) => void;
  onDeleteDossier?: (dossier: AppraisalDossier) => void;
  initialTab?: AppraisalTab;
  isWizardOpen?: boolean;
  onCloseWizard?: () => void;
}

export const AppraisalView: React.FC<AppraisalViewProps> = ({
  dossier,
  language,
  onSaveDossier,
  onOpenDossierPrint,
  onOpenChatWithQuery,
  onNavigateToStyle,
  onDeleteDossier,
  initialTab = 'tecnica_intervencio',
  isWizardOpen,
  onCloseWizard
}) => {
  const t = TRANSLATIONS[language];

  // Active Tab State
  const [activeTab, setActiveTab] = useState<AppraisalTab>(initialTab);

  // Technical Assessment data
  const [technicalAssessment, setTechnicalAssessment] = useState<TechnicalInterventionAssessment>(() => {
    return dossier.technicalIntervention || buildDefaultTechnicalIntervention(dossier);
  });

  // Advertising kit data
  const [advertisingKit, setAdvertisingKit] = useState(() => {
    return dossier.advertisingKit || generateAdvertisingKit(dossier, technicalAssessment.approach || 'conservation');
  });

  // Workshop checklist of completed step IDs
  const [completedStepIds, setCompletedStepIds] = useState<Set<string>>(() => {
    return new Set(technicalAssessment.completedStepIds || []);
  });

  // Modals state
  const [isExplainerOpen, setIsExplainerOpen] = useState(false);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [selectedStyleForModal, setSelectedStyleForModal] = useState<StyleVisualRecord | null>(null);
  const [selectedClaimForTraceability, setSelectedClaimForTraceability] = useState<ClaimTraceability | null>(null);
  const [internalWizardOpen, setInternalWizardOpen] = useState(false);
  const isWizardModalOpen = isWizardOpen !== undefined ? isWizardOpen : internalWizardOpen;

  const handleCloseWizard = () => {
    setInternalWizardOpen(false);
    onCloseWizard?.();
  };
  const [zoomedPhoto, setZoomedPhoto] = useState<{ url: string; label?: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sync scroll to top on dossier change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [dossier?.id, dossier?.expedienteNumero]);

  // Sync state if dossier prop changes
  useEffect(() => {
    const updated = dossier.technicalIntervention || buildDefaultTechnicalIntervention(dossier);
    setTechnicalAssessment(updated);
    setCompletedStepIds(new Set(updated.completedStepIds || []));
    setAdvertisingKit(dossier.advertisingKit || generateAdvertisingKit(dossier, updated.approach || 'conservation'));
  }, [dossier]);

  // Handle saving new technical intervention from wizard
  const handleSaveAssessmentFromWizard = (newAssessment: TechnicalInterventionAssessment, newPieceName?: string) => {
    setTechnicalAssessment(newAssessment);
    const updatedKit = generateAdvertisingKit(dossier, newAssessment.approach);
    setAdvertisingKit(updatedKit);

    if (onSaveDossier) {
      const updatedDossier: AppraisalDossier = {
        ...dossier,
        identificacion: {
          ...dossier.identificacion,
          nombre: newPieceName || dossier.identificacion.nombre,
          tipologia: newAssessment.furnitureType || dossier.identificacion.tipologia
        },
        technicalIntervention: newAssessment,
        advertisingKit: updatedKit
      };
      onSaveDossier(updatedDossier);
    }
  };

  // Part Modal & Deletion State
  const [isPartModalOpen, setIsPartModalOpen] = useState(false);
  const [partModalMode, setPartModalMode] = useState<'add' | 'edit'>('add');
  const [editingPartIndex, setEditingPartIndex] = useState<number | null>(null);
  const [partToEdit, setPartToEdit] = useState<FurniturePartAssessment | null>(null);
  const [partToDelete, setPartToDelete] = useState<{ part: FurniturePartAssessment; index: number } | null>(null);

  const handleOpenAddPartModal = () => {
    setPartToEdit(null);
    setPartModalMode('add');
    setEditingPartIndex(null);
    setIsPartModalOpen(true);
  };

  const handleOpenEditPartModal = (part: FurniturePartAssessment, index: number) => {
    setPartToEdit(part);
    setPartModalMode('edit');
    setEditingPartIndex(index);
    setIsPartModalOpen(true);
  };

  const updatePartsAndSave = (newParts: FurniturePartAssessment[]) => {
    const totalHours = Math.round(newParts.reduce((acc, p) => acc + (Number(p.estimatedHours) || 0), 0) * 10) / 10;
    const totalCost = Math.round(newParts.reduce((acc, p) => acc + (Number(p.estimatedCost) || 0), 0));

    const updatedAssessment: TechnicalInterventionAssessment = {
      ...technicalAssessment,
      parts: newParts,
      diagnosis: {
        ...technicalAssessment.diagnosis,
        totalEstimatedHours: totalHours,
        totalEstimatedCost: totalCost
      }
    };

    setTechnicalAssessment(updatedAssessment);

    if (onSaveDossier) {
      const updatedDossier: AppraisalDossier = {
        ...dossier,
        technicalIntervention: updatedAssessment
      };
      onSaveDossier(updatedDossier);
    }
  };

  const handleSavePartFromModal = (part: FurniturePartAssessment) => {
    let updatedParts = [...technicalAssessment.parts];
    if (partModalMode === 'edit' && editingPartIndex !== null && editingPartIndex >= 0) {
      updatedParts[editingPartIndex] = part;
    } else {
      updatedParts.push(part);
    }
    updatePartsAndSave(updatedParts);
  };

  const handleConfirmDeletePart = () => {
    if (partToDelete === null) return;
    const updatedParts = technicalAssessment.parts.filter((_, idx) => idx !== partToDelete.index);
    updatePartsAndSave(updatedParts);
    setPartToDelete(null);
  };

  const handleToggleStepCompleted = (stepId: string) => {
    setCompletedStepIds((prev) => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);

      const nextArr = Array.from(next);
      const updatedAssessment = {
        ...technicalAssessment,
        completedStepIds: nextArr
      };
      setTechnicalAssessment(updatedAssessment);

      if (onSaveDossier) {
        onSaveDossier({
          ...dossier,
          technicalIntervention: updatedAssessment
        });
      }

      return next;
    });
  };

  const handleSwitchApproach = (approach: 'conservation' | 'upcycling') => {
    const updated = {
      ...technicalAssessment,
      approach
    };
    setTechnicalAssessment(updated);
    const updatedKit = generateAdvertisingKit(dossier, approach);
    setAdvertisingKit(updatedKit);

    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        technicalIntervention: updated,
        advertisingKit: updatedKit
      });
    }
  };

  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Real photos of the evaluated piece
  const pieceImages = React.useMemo(() => {
    const list: Array<{ url: string; label?: string }> = [];

    if (dossier.clientMetadata?.mediaList && dossier.clientMetadata.mediaList.length > 0) {
      for (const m of dossier.clientMetadata.mediaList) {
        const src = m.data
          ? m.data.startsWith('data:') ? m.data : `data:${m.mimeType || 'image/jpeg'};base64,${m.data}`
          : m.url;
        if (src && !list.some((item) => item.url === src)) {
          list.push({ url: src, label: m.label || m.name });
        }
      }
    }

    if ((dossier as any).images && Array.isArray((dossier as any).images)) {
      for (const img of (dossier as any).images) {
        const src = typeof img === 'string' ? img : img?.url;
        if (src && !list.some((item) => item.url === src)) {
          list.push({ url: src, label: typeof img === 'object' ? img.label : undefined });
        }
      }
    }

    const single = (dossier as any).previewImage || (dossier as any).imageUrl;
    if (single && !list.some((item) => item.url === single)) {
      list.push({ url: single, label: dossier.identificacion?.nombre });
    }

    return list;
  }, [dossier]);

  const [currentPhotoIdx, setCurrentPhotoIdx] = useState(0);
  const safePhotoIdx = Math.min(currentPhotoIdx, Math.max(0, pieceImages.length - 1));

  const {
    identificacion,
    analisisInversion,
    hechosFisicos,
    hipotesisFundamentadas,
    puntosCiegosYRequerimientos,
    analisisAutenticidad,
    materialesYTecnicas,
    estadoYRestauracion,
    valoracionEconomica,
    comparablesDocumentados,
    resumenEjecutivo
  } = dossier;

  const confidenceScore = identificacion.confianzaPorcentaje || 85;

  const detectedCandidateStyles = dossier.detectedCandidateStyles || [
    {
      name: identificacion.estilo || 'Modernisme Català',
      percentage: Math.min(94, Math.max(68, confidenceScore)),
      styleId: 'modernisme-catala'
    }
  ];

  const traceabilityClaims: ClaimTraceability[] = dossier.claimsTraceability || [];

  const handleOpenStyleModal = (styleId?: string) => {
    const found = VISUAL_STYLES_LIBRARY.find((s) => s.id === styleId) || VISUAL_STYLES_LIBRARY[0];
    setSelectedStyleForModal(found);
    setIsComparisonModalOpen(true);
  };

  const activePhases =
    technicalAssessment.approach === 'upcycling'
      ? technicalAssessment.guidelines.upcyclingPhases
      : technicalAssessment.guidelines.conservationPhases;

  const totalStepsCount = activePhases.reduce((s, p) => s + p.steps.length, 0);
  const completedStepsCount = activePhases.reduce(
    (s, p) => s + p.steps.filter((st) => completedStepIds.has(st.id)).length,
    0
  );
  const progressPercent = totalStepsCount > 0 ? Math.round((completedStepsCount / totalStepsCount) * 100) : 0;

  const totalDefectsCount = technicalAssessment.parts.reduce((s, p) => s + p.defects.length, 0);

  return (
    <div className="space-y-7 max-w-7xl mx-auto">
      {/* Modals */}
      <EvidenceExplainerModal
        isOpen={isExplainerOpen}
        onClose={() => setIsExplainerOpen(false)}
        dossier={dossier}
        language={language}
      />

      {selectedStyleForModal && (
        <StyleComparisonModal
          isOpen={isComparisonModalOpen}
          onClose={() => setIsComparisonModalOpen(false)}
          styleRecord={selectedStyleForModal}
          userDossier={dossier}
          userMedia={dossier.clientMetadata?.mediaList}
          language={language}
        />
      )}

      {selectedClaimForTraceability && (
        <ClaimTraceabilityModal
          isOpen={!!selectedClaimForTraceability}
          onClose={() => setSelectedClaimForTraceability(null)}
          claim={selectedClaimForTraceability}
          language={language}
        />
      )}

      <TechnicalAssessmentWizardModal
        isOpen={isWizardModalOpen}
        onClose={handleCloseWizard}
        initialDossier={dossier}
        onSaveAssessment={handleSaveAssessmentFromWizard}
      />

      {/* Modal per afegir o modificar una peça individual del moble */}
      <PartEditModal
        isOpen={isPartModalOpen}
        onClose={() => setIsPartModalOpen(false)}
        mode={partModalMode}
        initialPart={partToEdit}
        onSavePart={handleSavePartFromModal}
      />

      {/* Modal de confirmació per eliminar una peça del moble */}
      {partToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Eliminar peça
                </h3>
                <p className="text-xs text-slate-400">
                  Desglossament del moble
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Segur que vols eliminar la peça <strong className="text-slate-900 dark:text-white font-semibold">"{partToDelete.part.name}"</strong>? Aquesta acció recalcularà automàticament les hores de taller i el cost total de la intervenció.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPartToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                Cancel·lar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeletePart}
                className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer shadow-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar peça</span>
              </button>
            </div>
          </div>
        </div>
      )}

<<<<<<< Updated upstream
      {zoomedPhoto && (
=======
      {/* 1. CANDIDATE STYLES & COMPARISON CONNECTION */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Corrents estilístics detectats a la peça
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Identificació morfomètrica comparada amb la Base de Coneixement de l'Ebanisteria
          </p>
        </div>

        {/* Style Comparison Button under the title */}
        <div>
          <button
            onClick={() => handleOpenStyleModal(detectedCandidateStyles[0]?.styleId)}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
            <span>Comparar la meva peça amb exemples</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {detectedCandidateStyles.map((cs, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {cs.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                    {cs.percentage}%
                  </span>
                </div>

                <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-500 h-full rounded-full transition-all"
                    style={{ width: `${cs.percentage}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => handleOpenStyleModal(cs.styleId)}
                  className="flex-1 py-1.5 px-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 rounded-lg text-[11px] font-semibold text-slate-700 dark:text-slate-300 transition-colors flex items-center justify-center gap-1"
                >
                  <Eye className="w-3 h-3 text-slate-400" />
                  <span>Veure exemples</span>
                </button>

                <button
                  onClick={() => {
                    if (onNavigateToStyle) {
                      onNavigateToStyle(cs.styleId || 'modernisme-catala');
                    } else {
                      handleOpenStyleModal(cs.styleId);
                    }
                  }}
                  className="flex-1 py-1.5 px-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 hover:bg-amber-100 text-amber-900 dark:text-amber-300 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center gap-1"
                >
                  <BookOpen className="w-3 h-3 text-amber-600" />
                  <span>Comparar amb guia d'estil</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. VEREDICTE D'INVERSIÓ (INCLOU EL DIAGNÒSTIC D'OPORTUNITAT DE COMPRA) */}
      {analisisInversion && (
        <div className="space-y-4">
          <InvestmentCard
            analysis={analisisInversion}
            language={language}
            resumenEjecutivo={resumenEjecutivo}
            valoracionEconomica={valoracionEconomica}
            groundingCitations={dossier.groundingCitations || []}
            hechosFisicos={hechosFisicos}
            hipotesisFundamentadas={hipotesisFundamentadas}
            puntosCiegos={puntosCiegosYRequerimientos}
            onOpenChatWithQuery={onOpenChatWithQuery}
          />
        </div>
      )}

      {/* 3. PAUTES DE RESTAURACIÓ I PROTOCOL D'INTERVENCIÓ (BLOC APART SOTA VEREDICTE D'INVERSIÓ) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xs space-y-6">
>>>>>>> Stashed changes
        <div
          onClick={() => setZoomedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs cursor-zoom-out"
        >
          <div className="relative max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl overflow-hidden p-2 shadow-2xl">
            <button
              onClick={() => setZoomedPhoto(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={zoomedPhoto.url}
              alt={zoomedPhoto.label || 'Detall'}
              className="max-h-[82vh] w-auto mx-auto object-contain rounded-2xl"
            />
            {zoomedPhoto.label && (
              <div className="p-3 text-center text-xs text-slate-700 dark:text-slate-300 font-medium">
                {zoomedPhoto.label}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOP HEADER: Clean minimalist format matching reference image */}
      <div className="pt-1 space-y-1">
        <div className="text-xs text-slate-400 font-medium tracking-wide">
          {identificacion.tipologia} · {identificacion.periodoEstimado} · {dossier.expedienteNumero}
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
          {identificacion.nombre}
        </h1>
      </div>

      {/* MINIMALIST PILL TABS SWITCHER: Ultra-clean, zero noise */}
      <div className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 p-1.5 rounded-2xl sm:rounded-full inline-flex flex-wrap gap-1 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab('tecnica_intervencio')}
          className={`px-4 sm:px-5 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'tecnica_intervencio'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Avaluació tècnica i intervenció
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('viabilitat_economica')}
          className={`px-4 sm:px-5 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'viabilitat_economica'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Viabilitat econòmica i mercat
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('publicitat_venda')}
          className={`px-4 sm:px-5 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'publicitat_venda'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Publicitat i venda
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('catalogacio_historica')}
          className={`px-4 sm:px-5 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'catalogacio_historica'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Catalogació històrica i fonts
        </button>
      </div>

      {/* ========================================================================= */}
      {/* PESTANYA 1: AVALUACIÓ TÈCNICA I INTERVENCIÓ (RESTAURACIÓ / UPCYCLING)       */}
      {/* ========================================================================= */}
      {activeTab === 'tecnica_intervencio' && (
        <div className="space-y-7">
          {/* ACTIVITIES-STYLE METRICS: Inspired directly by the user reference image */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Mètriques d'intervenció i taller
              </h3>
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-medium">
                <button
                  type="button"
                  onClick={() => handleSwitchApproach('conservation')}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                    technicalAssessment.approach === 'conservation'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  🌿 Conservació
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchApproach('upcycling')}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                    technicalAssessment.approach === 'upcycling'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  ✨ Upcycling
                </button>
              </div>
            </div>

            {/* 4 Cards Grid - Matches screenshot exact layout */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
              {/* Box 1 */}
              <div className="p-5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 flex flex-col justify-between min-h-[110px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl sm:text-4xl font-light text-slate-900 dark:text-white tracking-tight">
                    {technicalAssessment.diagnosis.totalEstimatedHours}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                </div>
                <div className="text-xs text-slate-400 font-medium mt-2">
                  Hores de taller estimades
                </div>
              </div>

              {/* Box 2 */}
              <div className="p-5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 flex flex-col justify-between min-h-[110px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl sm:text-4xl font-light text-slate-900 dark:text-white tracking-tight">
                    {technicalAssessment.diagnosis.totalEstimatedCost}€
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                </div>
                <div className="text-xs text-slate-400 font-medium mt-2">
                  Cost de materials i coles
                </div>
              </div>

              {/* Box 3 */}
              <div className="p-5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 flex flex-col justify-between min-h-[110px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl sm:text-4xl font-light text-slate-900 dark:text-white tracking-tight">
                    {technicalAssessment.parts.length}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                </div>
                <div className="text-xs text-slate-400 font-medium mt-2">
                  Peces catalogades al moble
                </div>
              </div>

              {/* Box 4 */}
              <div className="p-5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 flex flex-col justify-between min-h-[110px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl sm:text-4xl font-light text-slate-900 dark:text-white tracking-tight">
                    {totalDefectsCount}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                </div>
                <div className="text-xs text-slate-400 font-medium mt-2">
                  Patologies o danys detectats
                </div>
              </div>
            </div>

            {/* Approach Subtitle */}
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 leading-relaxed">
              {technicalAssessment.approach === 'conservation' ? (
                <>
                  <strong className="text-slate-800 dark:text-slate-200">Protocol Patrimonial (ICOM-CC):</strong> Mínima intervenció, respecte de la pàtina original secular, coles animals reversibles i cera microcristal·lina.
                </>
              ) : (
                <>
                  <strong className="text-slate-800 dark:text-slate-200">Protocol Upcycling de Valor Afegit:</strong> Tapa en fusta nua natural hidròfuga contrastada amb esmalt mineral contemporani a la tisa (Chalk Paint) per a ràpida comercialització.
                </>
              )}
            </p>
          </div>

          {/* TASKS-STYLE LIST: Peces del moble i fotos de cada part */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                  Peces del moble i fotografies de detall
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Estat individual, patologies observades i tractament de taller
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenAddPartModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-semibold transition-all cursor-pointer shadow-xs"
                title="Afegir una peça al moble"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Afegir peça</span>
              </button>
            </div>

            {/* List of parts in clean horizontal rows */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {technicalAssessment.parts.map((part, pIdx) => {
                const conditionText =
                  part.condition === 'impeccable'
                    ? 'Estat correcte'
                    : part.condition === 'wear'
                    ? 'Desgast d\'ús'
                    : part.condition === 'damaged'
                    ? 'Danys estructurals'
                    : part.condition === 'critical'
                    ? 'Crític'
                    : 'Manca peça';

                return (
                  <div
                    key={part.id || pIdx}
                    className="py-4.5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      {/* Photo Thumbnail or Placeholder */}
                      {part.photos.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setZoomedPhoto(part.photos[0])}
                          className="w-13 h-13 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 relative group cursor-zoom-in"
                          title="Veure fotografia"
                        >
                          <img
                            src={part.photos[0].url}
                            alt={part.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                            <Maximize2 className="w-3.5 h-3.5" />
                          </div>
                        </button>
                      ) : (
                        <div className="w-13 h-13 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 flex items-center justify-center text-slate-400 shrink-0 font-mono text-xs font-semibold">
                          {pIdx + 1}
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {part.name}
                          </h4>
                          <span className="text-[11px] font-medium text-slate-400">
                            · {conditionText}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {part.interventionNeeded}
                        </p>

                        {/* Defect Chips */}
                        {part.defects.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {part.defects.map((def, dIdx) => (
                              <span
                                key={def.id || dIdx}
                                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-medium"
                              >
                                {def.title}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right side metrics, photos and actions */}
                    <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4 shrink-0 pl-16 md:pl-0">
                      {part.photos.length > 1 && (
                        <div className="flex items-center gap-1.5">
                          {part.photos.slice(1, 3).map((ph, phIdx) => (
                            <button
                              key={ph.id || phIdx}
                              type="button"
                              onClick={() => setZoomedPhoto(ph)}
                              className="w-8 h-8 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:border-slate-400 cursor-zoom-in"
                            >
                              <img src={ph.url} alt="" className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="text-right">
                        <div className="text-xs font-mono font-semibold text-slate-900 dark:text-white">
                          ~{part.estimatedHours} h
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          ~{part.estimatedCost} €
                        </div>
                      </div>

                      {/* Botons de modificació i eliminació de la peça a la fila */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEditPartModal(part, pIdx)}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                          title="Modificar peça"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Modificar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPartToDelete({ part, index: pIdx })}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-colors cursor-pointer"
                          title="Eliminar peça"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STEP-BY-STEP WORKSHOP PROTOCOL: Clean, elegant */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                  Pautes de taller per fases
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Procediments minuciosos, eines i productes professionals
                </p>
              </div>

              {/* Minimal Progress indicator */}
              <div className="flex items-center gap-3 self-start sm:self-auto">
                <span className="text-xs font-mono text-slate-500">
                  {completedStepsCount} de {totalStepsCount} passos completats ({progressPercent}%)
                </span>
                <div className="w-24 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-slate-900 dark:bg-white h-full rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Phases List */}
            <div className="space-y-4">
              {activePhases.map((phase) => (
                <div
                  key={phase.phaseNumber}
                  className="rounded-3xl p-5 sm:p-6 space-y-3.5 bg-[#F4F6F9] dark:bg-slate-800/40 border-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-mono text-[11px] font-bold flex items-center justify-center">
                        {phase.phaseNumber}
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {phase.phaseName}
                      </h4>
                    </div>

                    <span className="text-xs font-mono text-slate-400">
                      ~{phase.estimatedHours} h · ~{phase.estimatedCost} €
                    </span>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    {phase.steps.map((step) => {
                      const isCompleted = completedStepIds.has(step.id);
                      return (
                        <div
                          key={step.id}
                          className={`p-4 rounded-2xl transition-all border-0 ${
                            isCompleted
                              ? 'bg-slate-200/50 dark:bg-slate-800/60 opacity-60'
                              : 'bg-white dark:bg-slate-900 shadow-2xs'
                          } space-y-2.5`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 flex-1">
                              <button
                                type="button"
                                onClick={() => handleToggleStepCompleted(step.id)}
                                className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors cursor-pointer border-0 ${
                                  isCompleted
                                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                                    : 'bg-slate-200/80 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-transparent'
                                }`}
                                aria-label={step.title}
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </button>
                              <div className="space-y-1">
                                <h5 className={`text-xs font-bold ${
                                  isCompleted ? 'text-slate-500 line-through' : 'text-slate-900 dark:text-white'
                                }`}>
                                  {step.title}
                                </h5>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                  {step.detailedProcedure}
                                </p>
                              </div>
                            </div>

                            <span className="text-[11px] font-mono text-slate-400 shrink-0">
                              ~{step.estimatedMinutes}m
                            </span>
                          </div>

                          <div className="pl-8 flex flex-wrap gap-x-6 gap-y-1 text-[11px] text-slate-400 pt-1">
                            <div>
                              <strong className="text-slate-600 dark:text-slate-300 font-medium">Eines:</strong> {step.tools}
                            </div>
                            <div>
                              <strong className="text-slate-600 dark:text-slate-300 font-medium">Productes:</strong> {step.productsRecommended.join(', ')}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Clean Deontological Warnings */}
            <div className="p-5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 space-y-2 text-xs">
              <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-slate-500" />
                <span>Advertències deontològiques (ICOM-CC / Carta de Venècia)</span>
              </div>
              <ul className="space-y-1 text-slate-500 dark:text-slate-400 list-disc list-inside leading-relaxed text-[11px]">
                {technicalAssessment.criticalWarnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

<<<<<<< Updated upstream
      {/* ========================================================================= */}
      {/* PESTANYA 2: VIABILITAT ECONÒMICA I TESTIMONIS DE MERCAT                     */}
      {/* ========================================================================= */}
      {activeTab === 'viabilitat_economica' && (
        <div className="space-y-6">
          {/* Investment & Viability Analysis Card */}
          {analisisInversion && (
            <InvestmentCard
              analysis={analisisInversion}
              language={language}
              resumenEjecutivo={resumenEjecutivo}
              valoracionEconomica={valoracionEconomica}
              hechosFisicos={hechosFisicos}
              hipotesisFundamentadas={hipotesisFundamentadas}
              puntosCiegos={puntosCiegosYRequerimientos}
              onOpenChatWithQuery={onOpenChatWithQuery}
            />
          )}
=======
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
        <strong>Orientació econòmica generada per IA</strong>
        <p className="mt-1 text-xs leading-relaxed">
          És una estimació orientativa basada en la informació disponible de la peça. Aquesta avaluació no ha contrastat testimonis de venda verificats; no s’ha d’interpretar com un preu de mercat comprovat.
        </p>
      </div>
>>>>>>> Stashed changes

          {/* Testimonis i Comparables de mercat de 2a mà (5 portals) */}
          <SecondHandMarketSearch
            initialQuery={identificacion.tipologia || identificacion.nombre || 'Aparador'}
            pieceType={identificacion.tipologia || identificacion.nombre || 'Aparador'}
            dossierId={dossier.expedienteNumero}
            detectedCondition={dossier.identificacion?.estilo}
            targetProfile={{
              name: identificacion.nombre,
              typology: identificacion.tipologia,
              materials: [dossier.materialesYTecnicas?.maderaPrincipal, dossier.materialesYTecnicas?.maderasSecundarias].filter(Boolean).join(', '),
              style: identificacion.estilo,
              period: identificacion.periodoEstimado,
              dimensions: dossier.hechosFisicos.filter((fact) => /\d+\s*(?:cm|mm|m)\b/i.test(fact.descripcion)).map((fact) => fact.descripcion).join('; '),
              condition: dossier.estadoYRestauracion?.diagnosticoPatologias?.join(', '),
              restoration: dossier.estadoYRestauracion?.intervencionesPrevias?.join(', ')
            }}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTANYA 3: PUBLICITAT, VENDA I MÀRQUETING (KIT D'ANUNCIS)                 */}
      {/* ========================================================================= */}
      {activeTab === 'publicitat_venda' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                  Kit de publicitat i anuncis multicanal
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Textos persuasius llestos per copiar a Wallapop, Milanuncios i eBay
                </p>
              </div>

              <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3.5 py-1.5 rounded-full">
                Preu de sortida: {advertisingKit.suggestedPrice} €
              </span>
            </div>

            {/* Platform Titles */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Títols optimitzats per plataforma:
              </label>

              <div className="space-y-2">
                <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/50 border border-slate-150/80 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="font-bold text-slate-400 block mb-0.5 text-[10px] uppercase tracking-wider">
                      Wallapop i Milanuncios
                    </span>
                    <span className="text-slate-900 dark:text-white font-medium">
                      {advertisingKit.titleWallapop}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyText(advertisingKit.titleWallapop, 'title-wallapop')}
                    className="p-2 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                    title="Copiar títol"
                  >
                    {copiedKey === 'title-wallapop' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/50 border border-slate-150/80 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="font-bold text-slate-400 block mb-0.5 text-[10px] uppercase tracking-wider">
                      eBay Internacional
                    </span>
                    <span className="text-slate-900 dark:text-white font-medium">
                      {advertisingKit.titleEbay}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyText(advertisingKit.titleEbay, 'title-ebay')}
                    className="p-2 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                    title="Copiar títol"
                  >
                    {copiedKey === 'title-ebay' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Sales Description with One-Click Copy */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Descripció comercial completa:
                </label>
                <button
                  type="button"
                  onClick={() => handleCopyText(advertisingKit.description, 'description')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-medium transition-all cursor-pointer shadow-xs"
                >
                  {copiedKey === 'description' ? (
                    <>
                      <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copiat!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar descripció</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/50 border border-slate-150/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed font-sans">
                {advertisingKit.description}
              </div>
            </div>

            {/* Keywords */}
            <div className="pt-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                Etiquetes recomanades:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {advertisingKit.keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300 font-medium"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTANYA 4: CATALOGACIÓ HISTÒRICA I EVIDÈNCIES (TRAÇABILITAT)              */}
      {/* ========================================================================= */}
      {activeTab === 'catalogacio_historica' && (
        <div className="space-y-6">
          {/* Slider de fotografies generals de la peça */}
          {pieceImages.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Fotografies generals de la peça
                </h3>
                {pieceImages.length > 1 && (
                  <span className="text-xs font-mono text-slate-400">
                    {safePhotoIdx + 1} / {pieceImages.length}
                  </span>
                )}
              </div>

              <div className="relative bg-[#F9FAFC] dark:bg-slate-950/40 rounded-2xl overflow-hidden flex items-center justify-center p-3 sm:p-6 min-h-[260px] max-h-[440px]">
                <img
                  src={pieceImages[safePhotoIdx].url}
                  alt={pieceImages[safePhotoIdx].label || identificacion.nombre}
                  className="max-h-[380px] w-auto max-w-full object-contain mx-auto rounded-xl select-none"
                />

                {pieceImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPhotoIdx((prev) =>
                          prev > 0 ? prev - 1 : pieceImages.length - 1
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPhotoIdx((prev) =>
                          prev < pieceImages.length - 1 ? prev + 1 : 0
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Candidate styles */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Corrents estilístics detectats
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Identificació morfomètrica comparada amb la base de coneixement de l'ebanisteria
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleOpenStyleModal(detectedCandidateStyles[0]?.styleId)}
                className="px-4 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-medium cursor-pointer shadow-xs"
              >
                Comparar amb exemples
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {detectedCandidateStyles.map((cs, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/40 border border-slate-150/70 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {cs.name}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                      {cs.percentage}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-1 rounded-full overflow-hidden">
                    <div
                      className="bg-slate-900 dark:bg-white h-full rounded-full transition-all"
                      style={{ width: `${cs.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
