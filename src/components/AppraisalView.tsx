import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  Wrench,
  DollarSign,
  Calculator,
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
  Pencil,
  Video,
  ExternalLink,
  Truck,
  Box,
  Receipt,
  Tag,
  Info,
  Bug,
  Hammer,
  Sliders,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import {
  AppraisalDossier,
  TechnicalInterventionAssessment,
  FurniturePartAssessment,
  PlannedExpense,
  RealExpense,
  ShippingCalculation
} from '../types/peritaje.ts';
import {
  ClaimTraceability,
  StyleVisualRecord
} from '../types/crm.ts';
import { EvidenceExplainerModal } from './views/EvidenceExplainerModal.tsx';
import { StyleComparisonModal } from './views/StyleComparisonModal.tsx';
import { ClaimTraceabilityModal } from './views/ClaimTraceabilityModal.tsx';
import { PartEditModal } from './technical/PartEditModal.tsx';
import { getTutorialsForIndication } from '../utils/workshopTutorials.ts';
import {
  buildDefaultTechnicalIntervention,
  generateAdvertisingKit
} from '../utils/technicalAssessmentGenerator.ts';
import { optimizeImageForAnalysis } from '../utils/imageOptimizer.ts';
import { VISUAL_STYLES_LIBRARY, HISTORICAL_STYLES } from '../server/knowledgeBase.ts';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';
import { getSettings } from '../db/storage.ts';

export type AppraisalTab =
  | 'identificacio_estils'
  | 'peces_desperfectes'
  | 'diagnostics_restauracio'
  | 'viabilitat_economica'
  | 'publicitat_venda';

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
  initialTab = 'identificacio_estils'
}) => {
  const t = TRANSLATIONS[language];

  // Active Tab State (Aligned to 5 clear steps)
  const [activeTab, setActiveTab] = useState<AppraisalTab>(initialTab);

  // Technical Assessment data
  const [technicalAssessment, setTechnicalAssessment] = useState<TechnicalInterventionAssessment>(() => {
    return dossier.technicalIntervention || buildDefaultTechnicalIntervention(dossier);
  });

  // Advertising kit data
  const [advertisingKit, setAdvertisingKit] = useState(() => {
    return dossier.advertisingKit || generateAdvertisingKit(dossier, technicalAssessment.approach || 'conservation');
  });

  // Planned Expenses state (càlcul estimatori amb possibilitat d'edició)
  const [plannedExpenses, setPlannedExpenses] = useState<PlannedExpense[]>(() => {
    if (dossier.plannedExpenses && dossier.plannedExpenses.length > 0) {
      return dossier.plannedExpenses;
    }
    const initialTotal = technicalAssessment.diagnosis.totalEstimatedCost || 45;
    return [
      {
        id: 'plan-1',
        concept: 'Productes de consolidació i fustes de reposició',
        category: 'materials',
        amount: Math.round(initialTotal * 0.55) || 25
      },
      {
        id: 'plan-2',
        concept: 'Vernissos, coles orgàniques i ceres d’acabat',
        category: 'quimics_ceres',
        amount: Math.round(initialTotal * 0.45) || 20
      }
    ];
  });

  // Planned expense editing state
  const [editingPlannedId, setEditingPlannedId] = useState<string | null>(null);
  const [editingPlannedConcept, setEditingPlannedConcept] = useState('');
  const [editingPlannedCategory, setEditingPlannedCategory] = useState<PlannedExpense['category']>('materials');
  const [editingPlannedAmount, setEditingPlannedAmount] = useState<number | ''>('');
  const [showAddPlannedForm, setShowAddPlannedForm] = useState(false);
  const [newPlannedConcept, setNewPlannedConcept] = useState('');
  const [newPlannedCategory, setNewPlannedCategory] = useState<PlannedExpense['category']>('materials');
  const [newPlannedAmount, setNewPlannedAmount] = useState<number | ''>('');

  // Real Expenses state
  const [realExpenses, setRealExpenses] = useState<RealExpense[]>(() => {
    return dossier.realExpenses || [];
  });

  // Shipping calculation state
  const [shippingCalc, setShippingCalc] = useState<ShippingCalculation>(() => {
    return (
      dossier.shippingCalculation || {
        widthCm: 110,
        heightCm: 95,
        depthCm: 52,
        calculatedVolumeM3: 0.54,
        selectedOption: 'recollida',
        estimatedCostEur: 0
      }
    );
  });

  // Shipping covered by buyer toggle
  const [shippingPaidByBuyer, setShippingPaidByBuyer] = useState(true);

  // Hourly workshop rate (from profile or custom)
  const defaultHourlyRate = getSettings().profile?.defaultHourlyRateEur || 32;
  const [hourlyRate, setHourlyRate] = useState<number>(defaultHourlyRate);

  // New real expense form state
  const [newExpenseConcept, setNewExpenseConcept] = useState('');
  const [newExpenseCategory, setNewExpenseCategory] = useState<RealExpense['category']>('materials');
  const [newExpenseAmount, setNewExpenseAmount] = useState<number | ''>('');
  const [newExpenseDate, setNewExpenseDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [showAddExpenseForm, setShowAddExpenseForm] = useState(false);

  // Workshop checklist of completed step IDs
  const [completedStepIds, setCompletedStepIds] = useState<Set<string>>(() => {
    return new Set(technicalAssessment.completedStepIds || []);
  });

  // Restoration After-Photos state (Abans / Després)
  const [restorationAfterPhotos, setRestorationAfterPhotos] = useState<
    Array<{ id: string; url: string; label?: string; date?: string }>
  >(() => {
    return dossier.restorationAfterPhotos || [];
  });
  const [isUploadingAfterPhoto, setIsUploadingAfterPhoto] = useState(false);
  const [newAfterPhotoLabel, setNewAfterPhotoLabel] = useState('');
  const [afterComparisonMode, setAfterComparisonMode] = useState<'split' | 'slider'>('split');
  const [sliderPosition, setSliderPosition] = useState(50);

  // Modals state
  const [isExplainerOpen, setIsExplainerOpen] = useState(false);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [selectedStyleForModal, setSelectedStyleForModal] = useState<StyleVisualRecord | null>(null);
  const [selectedClaimForTraceability, setSelectedClaimForTraceability] = useState<ClaimTraceability | null>(null);
  const [zoomedPhoto, setZoomedPhoto] = useState<{ url: string; label?: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Part Modal & Deletion State
  const [isPartModalOpen, setIsPartModalOpen] = useState(false);
  const [partModalMode, setPartModalMode] = useState<'add' | 'edit'>('add');
  const [editingPartIndex, setEditingPartIndex] = useState<number | null>(null);
  const [partToEdit, setPartToEdit] = useState<FurniturePartAssessment | null>(null);
  const [partToDelete, setPartToDelete] = useState<{ part: FurniturePartAssessment; index: number } | null>(null);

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
    setRealExpenses(dossier.realExpenses || []);
    if (dossier.plannedExpenses && dossier.plannedExpenses.length > 0) {
      setPlannedExpenses(dossier.plannedExpenses);
    }
    if (dossier.shippingCalculation) {
      setShippingCalc(dossier.shippingCalculation);
    }
    if (dossier.restorationAfterPhotos) {
      setRestorationAfterPhotos(dossier.restorationAfterPhotos);
    }
  }, [dossier]);

  // Update parts and persist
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
    const targetPhases =
      approach === 'upcycling'
        ? technicalAssessment.guidelines.upcyclingPhases
        : technicalAssessment.guidelines.conservationPhases;

    const recalculatedHours =
      Math.round(targetPhases.reduce((acc, ph) => acc + (Number(ph.estimatedHours) || 0), 0) * 10) / 10;
    const recalculatedMaterialsCost =
      Math.round(targetPhases.reduce((acc, ph) => acc + (Number(ph.estimatedCost) || 0), 0));

    const updated: TechnicalInterventionAssessment = {
      ...technicalAssessment,
      approach,
      diagnosis: {
        ...technicalAssessment.diagnosis,
        totalEstimatedHours: recalculatedHours,
        totalEstimatedCost: recalculatedMaterialsCost
      }
    };
    setTechnicalAssessment(updated);

    const updatedKit = generateAdvertisingKit(dossier, approach);
    setAdvertisingKit(updatedKit);

    // Sync planned expenses with the recalculated materials cost if default items exist
    const updatedPlanned = plannedExpenses.map((p) => {
      if (p.id === 'plan-1') {
        return {
          ...p,
          amount: Math.max(10, Math.round(recalculatedMaterialsCost * 0.55))
        };
      }
      if (p.id === 'plan-2') {
        return {
          ...p,
          amount: Math.max(10, Math.round(recalculatedMaterialsCost * 0.45))
        };
      }
      return p;
    });
    setPlannedExpenses(updatedPlanned);

    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        technicalIntervention: updated,
        advertisingKit: updatedKit,
        plannedExpenses: updatedPlanned
      });
    }
  };

  const handleUploadAfterPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingAfterPhoto(true);
    try {
      const newItems: Array<{ id: string; url: string; label?: string; date?: string }> = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const optimized = await optimizeImageForAnalysis(file);
        newItems.push({
          id: `after-${Date.now()}-${i}`,
          url: optimized.dataUrl,
          label: newAfterPhotoLabel.trim() || `Resultat final #${restorationAfterPhotos.length + i + 1}`,
          date: new Date().toLocaleDateString('ca-ES')
        });
      }
      const updatedPhotos = [...restorationAfterPhotos, ...newItems];
      setRestorationAfterPhotos(updatedPhotos);
      setNewAfterPhotoLabel('');

      if (onSaveDossier) {
        onSaveDossier({
          ...dossier,
          restorationAfterPhotos: updatedPhotos
        });
      }
    } catch (err) {
      console.error('Error uploading after photo:', err);
    } finally {
      setIsUploadingAfterPhoto(false);
      e.target.value = '';
    }
  };

  const handleDeleteAfterPhoto = (id: string) => {
    const updated = restorationAfterPhotos.filter((p) => p.id !== id);
    setRestorationAfterPhotos(updated);
    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        restorationAfterPhotos: updated
      });
    }
  };

  // Real Expenses Handlers
  const handleAddRealExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpenseConcept.trim() || newExpenseAmount === '' || Number(newExpenseAmount) <= 0) return;

    const newExpense: RealExpense = {
      id: `exp-${Date.now()}`,
      concept: newExpenseConcept.trim(),
      category: newExpenseCategory,
      amount: Number(newExpenseAmount),
      date: newExpenseDate
    };

    const updated = [newExpense, ...realExpenses];
    setRealExpenses(updated);
    setNewExpenseConcept('');
    setNewExpenseAmount('');
    setShowAddExpenseForm(false);

    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        realExpenses: updated
      });
    }
  };

  const handleDeleteRealExpense = (id: string) => {
    const updated = realExpenses.filter((e) => e.id !== id);
    setRealExpenses(updated);
    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        realExpenses: updated
      });
    }
  };

  // Planned Expenses Handlers (estimatory calculation with inline editability)
  const handleAddPlannedExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlannedConcept.trim() || newPlannedAmount === '' || Number(newPlannedAmount) <= 0) return;

    const newItem: PlannedExpense = {
      id: `plan-${Date.now()}`,
      concept: newPlannedConcept.trim(),
      category: newPlannedCategory,
      amount: Number(newPlannedAmount)
    };

    const updated = [...plannedExpenses, newItem];
    setPlannedExpenses(updated);
    setNewPlannedConcept('');
    setNewPlannedAmount('');
    setShowAddPlannedForm(false);

    const newPlannedTotal = updated.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const updatedAssessment: TechnicalInterventionAssessment = {
      ...technicalAssessment,
      diagnosis: {
        ...technicalAssessment.diagnosis,
        totalEstimatedCost: newPlannedTotal
      }
    };
    setTechnicalAssessment(updatedAssessment);

    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        plannedExpenses: updated,
        technicalIntervention: updatedAssessment
      });
    }
  };

  const handleStartEditPlannedExpense = (item: PlannedExpense) => {
    setEditingPlannedId(item.id);
    setEditingPlannedConcept(item.concept);
    setEditingPlannedCategory(item.category);
    setEditingPlannedAmount(item.amount);
  };

  const handleSaveEditPlannedExpense = (id: string) => {
    if (!editingPlannedConcept.trim() || editingPlannedAmount === '' || Number(editingPlannedAmount) <= 0) {
      setEditingPlannedId(null);
      return;
    }

    const updated = plannedExpenses.map((item) =>
      item.id === id
        ? {
            ...item,
            concept: editingPlannedConcept.trim(),
            category: editingPlannedCategory,
            amount: Number(editingPlannedAmount)
          }
        : item
    );

    setPlannedExpenses(updated);
    setEditingPlannedId(null);

    const newPlannedTotal = updated.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const updatedAssessment: TechnicalInterventionAssessment = {
      ...technicalAssessment,
      diagnosis: {
        ...technicalAssessment.diagnosis,
        totalEstimatedCost: newPlannedTotal
      }
    };
    setTechnicalAssessment(updatedAssessment);

    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        plannedExpenses: updated,
        technicalIntervention: updatedAssessment
      });
    }
  };

  const handleDeletePlannedExpense = (id: string) => {
    const updated = plannedExpenses.filter((item) => item.id !== id);
    setPlannedExpenses(updated);

    const newPlannedTotal = updated.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const updatedAssessment: TechnicalInterventionAssessment = {
      ...technicalAssessment,
      diagnosis: {
        ...technicalAssessment.diagnosis,
        totalEstimatedCost: newPlannedTotal
      }
    };
    setTechnicalAssessment(updatedAssessment);

    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        plannedExpenses: updated,
        technicalIntervention: updatedAssessment
      });
    }
  };

  const handleApplySuggestedPrice = (newPrice: number) => {
    const updatedKit = {
      ...advertisingKit,
      suggestedPrice: newPrice
    };
    setAdvertisingKit(updatedKit);
    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        advertisingKit: updatedKit
      });
    }
  };

  // Shipping Calculations Handlers
  const handleUpdateShipping = (key: keyof ShippingCalculation, val: any) => {
    const updated = { ...shippingCalc, [key]: val };
    const w = key === 'widthCm' ? Number(val) : shippingCalc.widthCm;
    const h = key === 'heightCm' ? Number(val) : shippingCalc.heightCm;
    const d = key === 'depthCm' ? Number(val) : shippingCalc.depthCm;
    const opt = key === 'selectedOption' ? val : shippingCalc.selectedOption;

    const volumeM3 = Math.round(((w * h * d) / 1000000) * 100) / 100;
    let cost = 0;
    if (opt === 'comarcal') cost = 35;
    else if (opt === 'nacional_palet') cost = 110;

    const finalShipping: ShippingCalculation = {
      ...updated,
      widthCm: w,
      heightCm: h,
      depthCm: d,
      calculatedVolumeM3: volumeM3,
      selectedOption: opt,
      estimatedCostEur: cost
    };

    setShippingCalc(finalShipping);
    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        shippingCalculation: finalShipping
      });
    }
  };

  const handleCopyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2200);
    } catch (err) {
      console.warn('Clipboard write failed:', err);
    }
  };

  // Images of the piece
  const pieceImages = useMemo(() => {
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

  const activePhases =
    technicalAssessment.approach === 'upcycling'
      ? technicalAssessment.guidelines.upcyclingPhases
      : technicalAssessment.guidelines.conservationPhases;

  const totalStepsCount = activePhases.reduce((s, p) => s + p.steps.length, 0);
  const completedStepsCount = activePhases.reduce(
    (s, p) => s + p.steps.filter((st) => completedStepIds.has(st.id)).length,
    0
  );

  const totalDefectsCount = technicalAssessment.parts.reduce((s, p) => s + p.defects.length, 0);

  // Financial calculations for Tab 4
  const purchaseCost = Number(dossier.clientMetadata?.purchasePrice) || Number(analisisInversion?.costesRestauracionEstimados) || 65;
  const estimatedHours = technicalAssessment.diagnosis.totalEstimatedHours || 8.5;
  const laborCost = Math.round(estimatedHours * hourlyRate);
  const plannedMaterialsCost = plannedExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const realExpensesTotal = realExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const shippingExpense = shippingPaidByBuyer ? 0 : (shippingCalc.estimatedCostEur || 0);

  // Active expenses: if real expenses are registered, they reflect real project spend; otherwise estimated plan is used
  const activeMaterialsAndExpensesCost = realExpensesTotal > 0 ? realExpensesTotal : plannedMaterialsCost;
  const totalCostOfProject = purchaseCost + laborCost + activeMaterialsAndExpensesCost + shippingExpense;
  const suggestedSalePrice = advertisingKit.suggestedPrice || valoracionEconomica?.valorEstimadoAnticuario || 480;
  const netMarginEur = suggestedSalePrice - totalCostOfProject;
  const roiPercent = totalCostOfProject > 0 ? Math.round((netMarginEur / totalCostOfProject) * 100) : 0;

  const handleOpenStyleModal = (styleId?: string) => {
    const found = VISUAL_STYLES_LIBRARY.find((s) => s.id === styleId) || VISUAL_STYLES_LIBRARY[0];
    setSelectedStyleForModal(found);
    setIsComparisonModalOpen(true);
  };

  return (
    <div className="space-y-7 max-w-7xl mx-auto">
      {/* Evidence and Comparison Modals */}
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
          language={language}
        />
      )}

      {selectedClaimForTraceability && (
        <ClaimTraceabilityModal
          isOpen={Boolean(selectedClaimForTraceability)}
          onClose={() => setSelectedClaimForTraceability(null)}
          claim={selectedClaimForTraceability}
          language={language}
        />
      )}

      {/* Part Edit / Add Modal */}
      <PartEditModal
        isOpen={isPartModalOpen}
        onClose={() => setIsPartModalOpen(false)}
        mode={partModalMode}
        initialPart={partToEdit}
        onSavePart={handleSavePartFromModal}
      />

      {/* Confirm Part Delete Modal */}
      {partToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40">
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
              Segur que vols eliminar la peça <strong className="text-slate-900 dark:text-white font-semibold">"{partToDelete.part.name}"</strong>? Es recalcularan les hores de taller i el cost de la intervenció.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPartToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel·lar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeletePart}
                className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar peça</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Zoom Modal */}
      {zoomedPhoto && (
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

      {/* HEADER: Modern Minimalist Style */}
      <div className="pt-1 space-y-1">
        <div className="text-xs text-slate-400 font-medium tracking-wide flex items-center gap-2">
          <span>{technicalAssessment.furnitureType || identificacion.tipologia || 'Moble'}</span>
          <span>•</span>
          <span>{identificacion.periodoEstimado || 'Època estimada'}</span>
          <span>•</span>
          <span className="font-mono">{dossier.expedienteNumero}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
          {identificacion.nombre}
        </h1>
      </div>

      {/* Botons individuals per a cadascun dels passos (sense barra contenidora ni enumeració) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('identificacio_estils')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'identificacio_estils'
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          Moble, fotos i estils
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('peces_desperfectes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'peces_desperfectes'
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          Peces, desperfectes i dubtes
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('diagnostics_restauracio')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'diagnostics_restauracio'
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          Diagnòstic i pautes de taller
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('viabilitat_economica')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'viabilitat_economica'
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          Viabilitat i despeses
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('publicitat_venda')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeTab === 'publicitat_venda'
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          Anunci i venda
        </button>
      </div>

      {/* ========================================================================= */}
      {/* PESTANYA 1 (PAS 0 & 1): MOBLE, FOTOS PRINCIPALS I IDENTIFICACIÓ D'ESTILS   */}
      {/* ========================================================================= */}
      {activeTab === 'identificacio_estils' && (
        <div className="space-y-6">
          {/* Main Photo Viewer */}
          {pieceImages.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Fotografies generals del moble
                  </h3>
                </div>
                {pieceImages.length > 1 && (
                  <span className="text-xs font-mono text-slate-400">
                    {safePhotoIdx + 1} de {pieceImages.length}
                  </span>
                )}
              </div>

              <div className="relative bg-[#F9FAFC] dark:bg-slate-950/40 rounded-2xl overflow-hidden flex items-center justify-center p-3 sm:p-6 min-h-[300px] max-h-[460px] group">
                <img
                  src={pieceImages[safePhotoIdx].url}
                  alt={pieceImages[safePhotoIdx].label || identificacion.nombre}
                  onClick={() => setZoomedPhoto(pieceImages[safePhotoIdx])}
                  className="max-h-[400px] w-auto max-w-full object-contain mx-auto rounded-xl select-none cursor-zoom-in transition-transform duration-200 hover:scale-101"
                />

                {pieceImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPhotoIdx((prev) => (prev > 0 ? prev - 1 : pieceImages.length - 1))
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPhotoIdx((prev) => (prev < pieceImages.length - 1 ? prev + 1 : 0))
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails row */}
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 pt-1">
                {pieceImages.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentPhotoIdx(i)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      i === safePhotoIdx
                        ? 'border-amber-500 scale-105 shadow-xs'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Style and Movement Identification */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Identificació d’estil i corrents decoratius
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Anàlisi morfomètrica comparada amb la base de coneixement d'ebanisteria històrica
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleOpenStyleModal(detectedCandidateStyles[0]?.styleId)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Comparar amb biblioteca d’estils</span>
              </button>
            </div>

            {/* Candidate Styles Match Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {detectedCandidateStyles.map((cs, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {cs.name}
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                      {cs.percentage}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${cs.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Fustes i Materials Detectats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                  Fusta massissa principal
                </span>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {materialesYTecnicas?.maderaPrincipal || 'Noguera espanyola massissa'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Veta noble i pàtina natural conservada
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                  Fustes secundàries i interiors
                </span>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {materialesYTecnicas?.maderasSecundarias || 'Pi de Flandes (interiors de calaixos)'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tècnica tradicional de construcció d'època
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTANYA 2 (PAS 2): PECES, DESPERFECTES, ESTAT I DUBTES D'INSPECCIÓ        */}
      {/* ========================================================================= */}
      {activeTab === 'peces_desperfectes' && (
        <div className="space-y-6">
          {/* PARTS CATALOG & INTERACTIVE BREAKDOWN */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Peces catalogades del moble ({technicalAssessment.parts.length})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Fes clic a qualsevol component per editar el seu estat o registrar fotos de detall
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenAddPartModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Afegir peça</span>
              </button>
            </div>

            {/* Parts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {technicalAssessment.parts.map((part, idx) => {
                const conditionDot =
                  part.condition === 'impeccable'
                    ? 'bg-emerald-500'
                    : part.condition === 'wear'
                    ? 'bg-amber-500'
                    : 'bg-rose-500';

                return (
                  <div
                    key={part.id || idx}
                    className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                          {part.name}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${conditionDot}`} />
                          <span>
                            {part.condition === 'impeccable'
                              ? 'Impecable'
                              : part.condition === 'wear'
                              ? 'Desgast'
                              : 'Requereix taller'}
                          </span>
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                        {part.interventionNeeded || 'Conservar pàtina i aplicar cera protectora.'}
                      </p>

                      {/* Defects tags */}
                      {part.defects && part.defects.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {part.defects.map((d, dIdx) => (
                            <span
                              key={d.id || dIdx}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300"
                            >
                              • {d.title}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
                      <span className="font-mono text-slate-400 text-[11px]">
                        ~{part.estimatedHours}h taller
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEditPartModal(part, idx)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                          title="Editar peça"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPartToDelete({ part, index: idx })}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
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

          {/* DETECTED DEFECTS & DUBTES D'INSPECCIÓ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Desperfectes generals */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Desperfectes i patologies identificades
                </h4>
              </div>

              <div className="space-y-2 pt-1">
                {(estadoYRestauracion?.diagnosticoPatologias || [
                  'Atac passat de xilòfags (corc) a les potes inferiors (inactiu)',
                  'Unions de cua d’oreneta lleugerament desajustades al calaix superior',
                  'Despreniment puntual de xapa de noguera al cantó dret'
                ]).map((pat, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                    <span>{pat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Dubtes tècnics / Punts a comprovar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-slate-400" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Dubtes d’inspecció i verificació al taller
                </h4>
              </div>

              <div className="space-y-2 pt-1">
                {(puntosCiegosYRequerimientos?.map((p) => `${p.zonaOElemento}: ${p.motivo}`) || [
                  'Verificar tipus de cola original abans de desencolar (cola orgànica reversible vs sintètica)',
                  'Comprovar si el pany del calaix central conserva el mecanisme original de clau'
                ]).map((doubt, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                    <span>{doubt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTANYA 3 (PAS 3): DIAGNÒSTIC I PAUTES DE RESTAURACIÓ AMB MÈTRIQUES       */}
      {/* ========================================================================= */}
      {activeTab === 'diagnostics_restauracio' && (
        <div className="space-y-6">
          {/* MÈTRIQUES D'INTERVENCIÓ I TALLER: Realment relacionades amb el moble */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                  Mètriques d'intervenció i hores de taller
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Càlcul proporcional a l'escala del moble ({technicalAssessment.furnitureType || 'Moble'}) i severitat dels desperfectes
                </p>
              </div>

              {/* Approach selector */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-medium self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => handleSwitchApproach('conservation')}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                    technicalAssessment.approach === 'conservation'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  🌿 Conservació històrica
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
                  ✨ Upcycling contemporani
                </button>
              </div>
            </div>

            {/* 4 Cards Grid with coherent hours */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
              <div className="p-5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 flex flex-col justify-between min-h-[110px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl sm:text-4xl font-light text-slate-900 dark:text-white tracking-tight">
                    {technicalAssessment.diagnosis.totalEstimatedHours}h
                  </span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-xs text-slate-400 font-medium mt-2">
                  Hores de taller totals
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 flex flex-col justify-between min-h-[110px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl sm:text-4xl font-light text-slate-900 dark:text-white tracking-tight">
                    {technicalAssessment.diagnosis.totalEstimatedCost}€
                  </span>
                  <DollarSign className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-xs text-slate-400 font-medium mt-2">
                  Cost de materials previst
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 flex flex-col justify-between min-h-[110px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl sm:text-4xl font-light text-slate-900 dark:text-white tracking-tight">
                    {completedStepsCount}/{totalStepsCount}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-xs text-slate-400 font-medium mt-2">
                  Passos completats
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/40 border-0 flex flex-col justify-between min-h-[110px]">
                <div className="flex items-start justify-between">
                  <span className="text-xl sm:text-2xl font-bold capitalize text-slate-900 dark:text-white tracking-tight">
                    {technicalAssessment.diagnosis.interventionFeasibility.replace('_', ' ')}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-indigo-500" />
                </div>
                <div className="text-xs text-slate-400 font-medium mt-2">
                  Viabilitat d'intervenció
                </div>
              </div>
            </div>

            {/* Explicació transparent de la lògica de càlcul d'hores i cost */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Info className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Com es calculen les hores i el cost de cada intervenció?</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Les hores estimades ({technicalAssessment.diagnosis.totalEstimatedHours}h) es calculen sumant de forma dinàmica cadascuna de les fases del protocol actiu:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {technicalAssessment.approach === 'upcycling' ? 'Upcycling contemporani' : 'Conservació històrica'}
                </strong>.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="font-sans font-bold text-slate-800 dark:text-slate-200">🌿 Fases de Conservació:</div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {technicalAssessment.guidelines.conservationPhases.map((p) => `• F${p.phaseNumber}: ${p.estimatedHours}h (${p.phaseName.split(',')[0]})`).join('\n')}
                  </div>
                  <div className="text-amber-600 dark:text-amber-400 font-bold pt-0.5">
                    Total: {Math.round(technicalAssessment.guidelines.conservationPhases.reduce((s, p) => s + p.estimatedHours, 0) * 10) / 10}h
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="font-sans font-bold text-slate-800 dark:text-slate-200">✨ Fases d'Upcycling:</div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {technicalAssessment.guidelines.upcyclingPhases.map((p) => `• F${p.phaseNumber}: ${p.estimatedHours}h (${p.phaseName.split(',')[0]})`).join('\n')}
                  </div>
                  <div className="text-indigo-600 dark:text-indigo-400 font-bold pt-0.5">
                    Total: {Math.round(technicalAssessment.guidelines.upcyclingPhases.reduce((s, p) => s + p.estimatedHours, 0) * 10) / 10}h
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                En canviar l'enfocament a la part superior, el sistema actualitza automàticament les hores totals, el cost previst de materials ({technicalAssessment.diagnosis.totalEstimatedCost}€) i la mà d'obra de taller ({Math.round((technicalAssessment.diagnosis.totalEstimatedHours || 0) * hourlyRate)}€ a {hourlyRate}€/h).
              </p>
            </div>
          </div>

          {/* PAUTES DE RESTAURACIÓ PAS A PAS */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Pautes de restauració pas a pas ({activePhases.length} fases)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Marca els passos a mesura que avancis al banc de treball
              </p>
            </div>

            <div className="space-y-6">
              {activePhases.map((phase) => (
                <div
                  key={phase.phaseNumber}
                  className="p-5 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold text-xs flex items-center justify-center">
                        {phase.phaseNumber}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {phase.phaseName}
                      </h4>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      ~{phase.estimatedHours}h
                    </span>
                  </div>

                  <div className="space-y-3">
                    {phase.steps.map((step) => {
                      const isCompleted = completedStepIds.has(step.id);
                      return (
                        <div
                          key={step.id}
                          className={`p-3.5 rounded-xl border transition-all ${
                            isCompleted
                              ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40'
                              : 'bg-white dark:bg-slate-800/80 border-slate-200/60 dark:border-slate-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={() => handleToggleStepCompleted(step.id)}
                                className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors cursor-pointer ${
                                  isCompleted
                                    ? 'bg-emerald-500 text-white'
                                    : 'border border-slate-300 dark:border-slate-600 hover:border-slate-400'
                                }`}
                              >
                                {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </button>
                              <div className="space-y-1">
                                <h5 className={`text-xs font-bold ${
                                  isCompleted ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'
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

                          <div className="pl-8 flex flex-wrap gap-x-6 gap-y-1 text-[11px] text-slate-400 pt-1.5">
                            <div><strong>Eines:</strong> {step.tools}</div>
                            <div><strong>Productes:</strong> {step.productsRecommended.join(', ')}</div>
                          </div>

                          {/* Tutorials recomanats */}
                          {(() => {
                            const tuts = getTutorialsForIndication(`${step.title} ${step.detailedProcedure}`);
                            if (!tuts || tuts.length === 0) return null;
                            return (
                              <div className="pl-8 pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
                                {tuts.map((t, idx) => (
                                  <a
                                    key={idx}
                                    href={t.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 text-[10px] text-amber-600 dark:text-amber-400 hover:underline font-semibold"
                                  >
                                    <Video className="w-3 h-3" />
                                    <span>{t.title}</span>
                                  </a>
                                ))}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTANYA 4 (PAS 4): VIABILITAT ECONÒMICA, DESPESES REALS I ENVIAMENT       */}
      {/* ========================================================================= */}
      {activeTab === 'viabilitat_economica' && (
        <div className="space-y-6">
          {/* 1. CÀLCUL TRANSPARENT DEL PREU DE VENDA SUGGERIT */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Càlcul detallat del preu de venda suggerit
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Fórmula transparent de costos acumulats de taller i marge comercial artesanal
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Preu suggerit actual:</span>
                <span className="text-base font-bold font-mono text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700">
                  {suggestedSalePrice} €
                </span>
              </div>
            </div>

            {/* Fórmula explicativa gràfica */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Fórmula matemàtica aplicada
              </div>
              <div className="text-xs sm:text-sm font-mono font-semibold text-slate-800 dark:text-slate-200 flex flex-wrap items-center gap-1.5 leading-relaxed">
                <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">Preu compra ({purchaseCost} €)</span>
                <span className="text-slate-400">+</span>
                <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">Mà d'obra ({laborCost} €)</span>
                <span className="text-slate-400">+</span>
                <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">Despeses ({activeMaterialsAndExpensesCost} €)</span>
                <span className="text-slate-400">+</span>
                <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">Enviament ({shippingExpense} €)</span>
                <span className="text-slate-400">+</span>
                <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">Marge net ({netMarginEur} €)</span>
                <span className="text-slate-400">=</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold">{suggestedSalePrice} €</span>
              </div>
            </div>

            {/* Desglossament per blocs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">1. Preu de compra</span>
                <span className="text-lg font-bold text-slate-900 dark:text-white">{purchaseCost} €</span>
                <div className="text-[10px] text-slate-400">Adquisició inicial</div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">2. Mà d'obra</span>
                  <span className="text-[10px] text-slate-500 font-mono">@{hourlyRate}€/h</span>
                </div>
                <span className="text-lg font-bold text-slate-900 dark:text-white">{laborCost} €</span>
                <div className="text-[10px] text-slate-400">{estimatedHours}h de taller</div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">3. Despeses</span>
                <span className="text-lg font-bold text-slate-900 dark:text-white">{activeMaterialsAndExpensesCost} €</span>
                <div className="text-[10px] text-slate-400">
                  {realExpensesTotal > 0 ? `${realExpenses.length} reals registrades` : `${plannedExpenses.length} previstes`}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">4. Enviament</span>
                <span className="text-lg font-bold text-slate-900 dark:text-white">{shippingExpense} €</span>
                <div className="text-[10px] text-slate-400">
                  {shippingPaidByBuyer ? 'Paga comprador' : 'Assumit pel taller'}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 block">Subtotal cost</span>
                <span className="text-lg font-bold text-slate-900 dark:text-white">{totalCostOfProject} €</span>
                <div className="text-[10px] text-slate-500">Cost directe total</div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 space-y-1 shadow-xs">
                <span className="text-xs font-medium text-slate-300 dark:text-slate-600 block">5. Marge comercial</span>
                <span className="text-xl font-bold block">{netMarginEur} €</span>
                <div className="text-[10px] text-emerald-400 dark:text-emerald-700 font-semibold">
                  {roiPercent}% sobre costos
                </div>
              </div>
            </div>

            {/* Ajust ràpid de tarifa horària i marge comercial */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Ajustar tarifa horària per a aquest moble:
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="10"
                    max="200"
                    step="1"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(Math.max(1, Number(e.target.value)))}
                    className="w-16 px-2.5 py-1 text-right font-mono font-bold text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                  <span className="font-medium text-slate-500">€/h</span>
                </div>
                {hourlyRate !== defaultHourlyRate && (
                  <button
                    type="button"
                    onClick={() => setHourlyRate(defaultHourlyRate)}
                    className="text-[11px] text-slate-500 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
                  >
                    Restablir a valor de configuració ({defaultHourlyRate} €/h)
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Aplicar marge suggerit:
                </span>
                {[
                  { label: '15% mínim', pct: 0.15 },
                  { label: '25% estàndard', pct: 0.25 },
                  { label: '35% recomanat', pct: 0.35 },
                  { label: '50% alta artesania', pct: 0.5 }
                ].map((m) => {
                  const targetPrice = Math.round(totalCostOfProject * (1 + m.pct));
                  const isCurrent = Math.abs(suggestedSalePrice - targetPrice) <= 5;
                  return (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => handleApplySuggestedPrice(targetPrice)}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xs'
                          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {m.label} ({targetPrice} €)
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. GESTIÓ DE DESPESES: PREVISTES (CÀLCUL ESTIMATORI EDITABLE) I REALS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* 2A. DESPESES PREVISTES EN EL CÀLCUL ESTIMATORI (EDITABLES) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                    <Pencil className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Despeses previstes (càlcul estimatori)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Materials, fustes i tractaments pressupostats inicialment
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700">
                    Total previst: {plannedMaterialsCost} €
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddPlannedForm(!showAddPlannedForm)}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold cursor-pointer shadow-2xs"
                    title="Afegir partida prevista"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Formulari per afegir despesa prevista */}
              {showAddPlannedForm && (
                <form onSubmit={handleAddPlannedExpense} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Concepte estimat
                      </label>
                      <input
                        type="text"
                        required
                        value={newPlannedConcept}
                        onChange={(e) => setNewPlannedConcept(e.target.value)}
                        placeholder="Ex: Xapa de noguera per restaurar sobre"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Import estimat (€)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        required
                        value={newPlannedAmount}
                        onChange={(e) => setNewPlannedAmount(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="0.00"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddPlannedForm(false)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      Cancel·lar
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
                    >
                      Afegir partida
                    </button>
                  </div>
                </form>
              )}

              {/* Llistat de partides previstes amb edició inline */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {plannedExpenses.map((plan) => {
                  const isEditing = editingPlannedId === plan.id;
                  if (isEditing) {
                    return (
                      <div key={plan.id} className="py-2.5 space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={editingPlannedConcept}
                            onChange={(e) => setEditingPlannedConcept(e.target.value)}
                            className="sm:col-span-2 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium"
                          />
                          <input
                            type="number"
                            step="0.5"
                            value={editingPlannedAmount}
                            onChange={(e) => setEditingPlannedAmount(e.target.value === '' ? '' : Number(e.target.value))}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold font-mono text-right"
                          />
                        </div>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingPlannedId(null)}
                            className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Cancel·lar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEditPlannedExpense(plan.id)}
                            className="px-3 py-0.5 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-[11px] font-bold cursor-pointer"
                          >
                            Desar
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={plan.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {plan.concept}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 font-medium">
                          {plan.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {plan.amount.toFixed(2)} €
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStartEditPlannedExpense(plan)}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          title="Editar partida prevista"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePlannedExpense(plan.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Eliminar partida prevista"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2B. REGISTRE DE DESPESES REALS INCORREGUDES */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                    <Receipt className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Registre de despeses reals incorregudes
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Tiquets i factures de fusteria, productes i ferreteria ja pagats
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700">
                    Total real: {realExpensesTotal.toFixed(2)} €
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddExpenseForm(!showAddExpenseForm)}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold cursor-pointer shadow-2xs"
                    title="Registrar nova despesa real"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Add real expense inline form */}
              {showAddExpenseForm && (
                <form onSubmit={handleAddRealExpense} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Concepte
                      </label>
                      <input
                        type="text"
                        required
                        value={newExpenseConcept}
                        onChange={(e) => setNewExpenseConcept(e.target.value)}
                        placeholder="Ex: Cola de conill, antixilòfags, tiradors llautó..."
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Categoria
                      </label>
                      <select
                        value={newExpenseCategory}
                        onChange={(e) => setNewExpenseCategory(e.target.value as any)}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      >
                        <option value="materials">Materials / Coles</option>
                        <option value="ferreteria">Ferreteria / Claus</option>
                        <option value="fusta">Fusta massissa / Xapa</option>
                        <option value="quimics_ceres">Químics / Ceres / Tint</option>
                        <option value="transport">Transport / Furgoneta</option>
                        <option value="altres">Altres despeses</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Import (€)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        required
                        value={newExpenseAmount}
                        onChange={(e) => setNewExpenseAmount(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="0.00"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddExpenseForm(false)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      Cancel·lar
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
                    >
                      Guardar despesa
                    </button>
                  </div>
                </form>
              )}

              {/* Llistat de despeses reals */}
              {realExpenses.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                  Encara no hi ha despeses reals registrades. Afegeix les compres a mesura que compris materials al taller.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {realExpenses.map((exp) => (
                    <div key={exp.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] font-mono text-slate-400">{exp.date}</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{exp.concept}</span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-400 font-medium">
                          {exp.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-bold text-slate-900 dark:text-white font-mono">
                          {exp.amount.toFixed(2)} €
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteRealExpense(exp.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Eliminar despesa"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 2C. BALANÇ COMPARATIU PREVIST VS REAL */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <span className="text-slate-400 font-medium">Balanç de despeses del projecte:</span>
              <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">
                Previst: <strong className="text-slate-900 dark:text-white">{plannedMaterialsCost} €</strong>
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">
                Real: <strong className="text-slate-900 dark:text-white">{realExpensesTotal.toFixed(2)} €</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">Desviació:</span>
              <span className={`px-2.5 py-0.5 rounded-lg font-mono font-bold text-xs ${
                realExpensesTotal <= plannedMaterialsCost
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
              }`}>
                {realExpensesTotal <= plannedMaterialsCost
                  ? `- ${(plannedMaterialsCost - realExpensesTotal).toFixed(2)} € (dins del pressupost)`
                  : `+ ${(realExpensesTotal - plannedMaterialsCost).toFixed(2)} € (sobrepressupost)`}
              </span>
            </div>
          </div>

          {/* 3. CALCULADORA D'ENVIAMENT I LOGÍSTICA */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                <Truck className="w-3.5 h-3.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Calculadora d'enviament i logística de taller
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Estima el volum cúbic, pes i tarifes de transport local o nacional paletitzat
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Dimensions */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Mides del moble (cm)
                </h4>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">Ample</label>
                    <input
                      type="number"
                      value={shippingCalc.widthCm}
                      onChange={(e) => handleUpdateShipping('widthCm', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">Alt</label>
                    <input
                      type="number"
                      value={shippingCalc.heightCm}
                      onChange={(e) => handleUpdateShipping('heightCm', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">Fons</label>
                    <input
                      type="number"
                      value={shippingCalc.depthCm}
                      onChange={(e) => handleUpdateShipping('depthCm', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 text-xs flex items-center justify-between">
                  <span className="text-slate-400">Volum calculat:</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">
                    {shippingCalc.calculatedVolumeM3} m³
                  </span>
                </div>
              </div>

              {/* Shipping Option */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 md:col-span-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Modalitat de lliurament
                  </h4>

                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shippingPaidByBuyer}
                      onChange={(e) => setShippingPaidByBuyer(e.target.checked)}
                      className="rounded text-slate-900 focus:ring-slate-900/20"
                    />
                    <span className="text-slate-600 dark:text-slate-300 font-medium">
                      Enviament a càrrec del comprador
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'recollida', label: 'Recollida taller', desc: 'Sense cost', cost: 0 },
                    { id: 'comarcal', label: 'Furgoneta local', desc: 'A peu de carrer', cost: 35 },
                    { id: 'nacional_palet', label: 'Palet nacional', desc: 'Assegurança inclosa', cost: 110 }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleUpdateShipping('selectedOption', opt.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        shippingCalc.selectedOption === opt.id
                          ? 'bg-white dark:bg-slate-900 border-slate-900 dark:border-white shadow-xs'
                          : 'bg-white/60 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{opt.label}</span>
                        <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                          {opt.cost}€
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTANYA 5 (PAS 5): PUBLICITAT I VENDA A PARTICULARS (SENSE TO PERICIAL)   */}
      {/* ========================================================================= */}
      {activeTab === 'publicitat_venda' && (
        <div className="space-y-6">
          {/* BLOC ABANS / DESPRÉS I FOTOGRAFIES DEL RESULTAT FINAL */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Camera className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                  <span>Fotografies del resultat final i comparador «Abans / Després»</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Puja les fotos del moble intervingut per contrastar visualment la transformació i utilitzar-les als anuncis
                </p>
              </div>

              {restorationAfterPhotos.length > 0 && (
                <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setAfterComparisonMode('split')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      afterComparisonMode === 'split'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Costat a costat
                  </button>
                  <button
                    type="button"
                    onClick={() => setAfterComparisonMode('slider')}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      afterComparisonMode === 'slider'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Sliders className="w-3 h-3" />
                    <span>Lliscat interactiu</span>
                  </button>
                </div>
              )}
            </div>

            {/* COMPARADOR VISUAL (Si hi ha almenys 1 foto del resultat) */}
            {restorationAfterPhotos.length > 0 && pieceImages.length > 0 ? (
              <div className="space-y-4">
                {afterComparisonMode === 'split' ? (
                  /* VISTA COSTAT A COSTAT */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* ABANS */}
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-800/40 flex flex-col">
                      <div className="p-3 bg-slate-100/70 dark:bg-slate-800/70 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                          <span>Abans de la intervenció</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">Estat inicial</span>
                      </div>
                      <div className="h-64 sm:h-80 w-full overflow-hidden bg-slate-900/10 dark:bg-slate-950 flex items-center justify-center">
                        <img
                          src={pieceImages[safePhotoIdx]?.url || pieceImages[0]?.url}
                          alt="Abans de la restauració"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                        Pàtina oxidada, desperfectes d'ús i necessitat d'ajustament estructural.
                      </div>
                    </div>

                    {/* DESPRÉS */}
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-800/40 flex flex-col">
                      <div className="p-3 bg-slate-100/70 dark:bg-slate-800/70 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          <span>Després de la intervenció</span>
                        </span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800 font-mono">
                          Completat al taller
                        </span>
                      </div>
                      <div className="h-64 sm:h-80 w-full overflow-hidden bg-slate-900/10 dark:bg-slate-950 flex items-center justify-center relative">
                        <img
                          src={restorationAfterPhotos[0].url}
                          alt="Després de la intervenció"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3 text-[11px] text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 font-medium">
                        {restorationAfterPhotos[0].label || 'Acabat artesanal regenerat, polit i protegit a punt per a venda.'}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* VISTA LLISCAT INTERACTIU (SLIDER) */
                  <div className="space-y-3">
                    <div className="relative h-72 sm:h-96 w-full rounded-2xl overflow-hidden select-none border border-slate-200 dark:border-slate-800 bg-slate-900 shadow-inner">
                      {/* Imatge de DESPRÉS (fons complet) */}
                      <img
                        src={restorationAfterPhotos[0].url}
                        alt="Després"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-xs text-white text-[11px] font-bold z-10">
                        Després ✨
                      </div>

                      {/* Imatge d'ABANS (retallada dinàmicament pel slider) */}
                      <div
                        className="absolute inset-0 h-full overflow-hidden border-r-2 border-white shadow-2xl"
                        style={{ width: `${sliderPosition}%` }}
                      >
                        <img
                          src={pieceImages[safePhotoIdx]?.url || pieceImages[0]?.url}
                          alt="Abans"
                          className="absolute inset-0 w-full h-full object-cover max-w-none"
                          style={{
                            width: '100%',
                            minWidth: '100%',
                            height: '100%'
                          }}
                        />
                        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-xs text-white text-[11px] font-bold z-10">
                          Abans 🔍
                        </div>
                      </div>

                      {/* Línia separadora i mànec de control */}
                      <div
                        className="absolute top-0 bottom-0 -ml-3.5 z-20 flex items-center pointer-events-none"
                        style={{ left: `${sliderPosition}%` }}
                      >
                        <div className="w-7 h-7 rounded-full bg-white text-slate-900 shadow-xl border border-slate-300 flex items-center justify-center text-[10px] font-bold">
                          ⮜⮞
                        </div>
                      </div>
                    </div>

                    {/* Barra de control del lliscat */}
                    <div className="flex items-center gap-3 px-2">
                      <span className="text-xs font-bold text-slate-500">Abans</span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={sliderPosition}
                        onChange={(e) => setSliderPosition(Number(e.target.value))}
                        className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-ew-resize accent-slate-900 dark:accent-white"
                      />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Després</span>
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            {/* ZONA DE PUJADA DE FOTOGRAFIES DEL RESULTAT */}
            <div className="p-5 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-slate-500" />
                  <span>Pujar fotografies del moble acabat ({restorationAfterPhotos.length} afegides)</span>
                </span>
                {isUploadingAfterPhoto && (
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold animate-pulse">
                    OptimitAttributes...
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={newAfterPhotoLabel}
                  onChange={(e) => setNewAfterPhotoLabel(e.target.value)}
                  placeholder="Etiqueta opcional (ex: Vista frontal amb llum natural, veta del sobre, calaixos oberts...)"
                  className="flex-1 px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />

                <label className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl cursor-pointer shadow-xs transition-colors shrink-0">
                  <Camera className="w-3.5 h-3.5" />
                  <span>Seleccionar fotos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={isUploadingAfterPhoto}
                    onChange={handleUploadAfterPhoto}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Llistat de fotografies del resultat */}
              {restorationAfterPhotos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                  {restorationAfterPhotos.map((photo, pIdx) => (
                    <div
                      key={photo.id || pIdx}
                      className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xs"
                    >
                      <div className="h-28 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={photo.url}
                          alt={photo.label || 'Resultat final'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>
                      <div className="p-2 space-y-1">
                        <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {photo.label || `Foto #${pIdx + 1}`}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                          <span>{photo.date || 'Avui'}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteAfterPhoto(photo.id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Eliminar fotografia"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Textos de venda orientats directament a particulars
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Abandonem el to pericial i judicial per connectar amb qui vol una peça única i càlida per a la seva llar
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Preu suggerit:</span>
                <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                  {advertisingKit.suggestedPrice} €
                </span>
              </div>
            </div>

            {/* Platform Titles */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Títols persuasius per a plataformes:
              </label>

              <div className="space-y-2">
                <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="text-xs space-y-1">
                    <span className="font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      <span>Wallapop / Milanuncios / Vinted</span>
                    </span>
                    <span className="text-slate-900 dark:text-white font-medium text-sm block">
                      {advertisingKit.titleWallapop}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyText(advertisingKit.titleWallapop, 'title-wallapop')}
                    className="p-2.5 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                    title="Copiar títol"
                  >
                    {copiedKey === 'title-wallapop' ? <CheckCheck className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="text-xs space-y-1">
                    <span className="font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                      <span>Instagram / Xarxes socials del taller</span>
                    </span>
                    <span className="text-slate-900 dark:text-white font-medium text-sm block">
                      {advertisingKit.titleInstagram || advertisingKit.titleEbay}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyText(advertisingKit.titleInstagram || advertisingKit.titleEbay, 'title-insta')}
                    className="p-2.5 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                    title="Copiar títol"
                  >
                    {copiedKey === 'title-insta' ? <CheckCheck className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Private Buyer Description */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Descripció acollidora per a particulars:
                </label>
                <button
                  type="button"
                  onClick={() => handleCopyText(advertisingKit.description, 'description')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-semibold transition-all cursor-pointer shadow-xs"
                >
                  {copiedKey === 'description' ? (
                    <>
                      <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copiat al porta-retalls!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar anunci complet</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed font-sans">
                {advertisingKit.description}
              </div>
            </div>

            {/* Value Points for Private Buyers */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-900 dark:bg-white"></span>
                <span>Arguments que connecten amb els compradors particulars:</span>
              </h4>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                <li>Fusta massissa autèntica per a tota la vida (sense aglomerats sintètics ni mobles d'un sol ús).</li>
                <li>Calaixos nets i ajustats que llisquen suaument sense encallar-se.</li>
                <li>Acabat artesà a la cera d'abelles natural, aromàtic, no tòxic i segur per a la llar.</li>
                <li>Facilitat de recollida o transport coordinat en furgoneta fins a peu de carrer o domicili.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
