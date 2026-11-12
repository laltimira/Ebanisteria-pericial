import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Image as ImageIcon,
  LayoutGrid,
  List,
  Star,
  ArrowLeft
} from 'lucide-react';
import {
  AppraisalDossier,
  TechnicalInterventionAssessment,
  FurniturePartAssessment,
  PlannedExpense,
  RealExpense,
  ShippingCalculation,
  WorkSessionLog,
  MediaFile,
  WorkshopCustomMaterial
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
  generateAdvertisingKit,
  generateUpcyclingTrendOptions,
  generateCoherentPlannedExpenses,
  generateComprehensiveGuidelines,
  deriveDiagnosisFromParts,
  sanitizeFurnitureTitle
} from '../utils/technicalAssessmentGenerator.ts';
import { optimizeImageForAnalysis } from '../utils/imageOptimizer.ts';
import { VISUAL_STYLES_LIBRARY, HISTORICAL_STYLES } from '../server/knowledgeBase.ts';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';
import { getSettings, getWorkshopCustomMaterials, saveWorkshopCustomMaterial } from '../db/storage.ts';
import {
  getWorkshopTables,
  calculateWorkshopInterventionHours,
  calculateResaleViabilityMetrics,
  calculateUnifiedPricing,
  calculateWorkshopMaterialsCost,
  generateUnifiedWorkshopPhases,
  mapTypologyToPieceId,
  mapMaterialToMaterialId,
  mapConditionToDamageId
} from '../utils/workshopCalculationEngine.ts';

export type AppraisalTab =
  | 'identificacio_estils'
  | 'peces_desperfectes'
  | 'diagnostics_restauracio'
  | 'viabilitat_economica'
  | 'despeses_taller'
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

  // Planned Expenses state (càlcul estimatori amb possibilitat d'edició i coherència de materials)
  const [plannedExpenses, setPlannedExpenses] = useState<PlannedExpense[]>(() => {
    if (dossier.plannedExpenses && dossier.plannedExpenses.length > 0) {
      return dossier.plannedExpenses;
    }
    return generateCoherentPlannedExpenses(
      technicalAssessment.approach || 'conservation',
      technicalAssessment.selectedUpcyclingTrendId,
      technicalAssessment.furnitureType
    );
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
  const [partsViewMode, setPartsViewMode] = useState<'grid' | 'list'>('grid');

  // Preu de compra editable
  const initialPurchasePrice = Number(dossier.clientMetadata?.purchasePrice) || Number(dossier.analisisInversion?.costesRestauracionEstimados) || Number(dossier.analisisInversion?.precioCompraIngresado) || 65;
  const [purchasePriceState, setPurchasePriceState] = useState<number>(initialPurchasePrice);
  const [isEditingPurchasePrice, setIsEditingPurchasePrice] = useState(false);
  const [tempPurchasePrice, setTempPurchasePrice] = useState<number | ''>(initialPurchasePrice);

  const handleSavePurchasePrice = (newVal: number) => {
    const cleanVal = Math.max(0, newVal);
    setPurchasePriceState(cleanVal);
    setIsEditingPurchasePrice(false);
    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        clientMetadata: {
          ...dossier.clientMetadata,
          purchasePrice: cleanVal
        },
        analisisInversion: dossier.analisisInversion ? {
          ...dossier.analisisInversion,
          precioCompraIngresado: cleanVal
        } : undefined
      });
    }
  };

  // Criteris de càlcul integrats (taules de taller i multiplicadors d'«El precio justo»)
  const workshopTables = useMemo(() => getWorkshopTables(), []);

  const defaultPieceId = mapTypologyToPieceId(dossier.identificacion?.tipologia, dossier.identificacion?.nombre);
  const defaultMaterialId = mapMaterialToMaterialId(dossier.materialesYTecnicas?.maderaPrincipal, dossier.materialesYTecnicas?.tipoDeAcabado);
  const defaultDamageId = mapConditionToDamageId(technicalAssessment?.diagnosis?.structuralIntegrity || (dossier.estadoYRestauracion?.diagnosticoPatologias || []).join(' '));

  const savedParams = technicalAssessment?.workshopParams;

  const [pieceMultiplierId, setPieceMultiplierId] = useState<string>(savedParams?.pieceMultiplierId || defaultPieceId);
  const [materialMultiplierId, setMaterialMultiplierId] = useState<string>(savedParams?.materialMultiplierId || defaultMaterialId);
  const [damageMultiplierId, setDamageMultiplierId] = useState<string>(savedParams?.damageMultiplierId || defaultDamageId);

  const [selectedWorkshopInterventions, setSelectedWorkshopInterventions] = useState<string[]>(() => {
    if (savedParams?.selectedInterventionIds && savedParams.selectedInterventionIds.length > 0) {
      return savedParams.selectedInterventionIds;
    }
    const list = ['pulizia', 'carteggiatura', 'stuccatura', 'incastri'];
    const pat = (dossier.estadoYRestauracion?.diagnosticoPatologias || []).join(' ').toLowerCase();
    if (pat.includes('corc') || technicalAssessment?.diagnosis?.biologicalRisk?.includes('corc')) {
      list.push('tarlo');
    }
    const tipo = (dossier.identificacion?.tipologia || '').toLowerCase();
    if (tipo.includes('comoda') || tipo.includes('calaix')) {
      list.push('cassetti');
    }
    if (defaultMaterialId === 'impiall') {
      list.push('impiallaccio');
    }
    list.push('ceraolio');
    return list;
  });

  const [appliedFeedback, setAppliedFeedback] = useState<{
    isApplied: boolean;
    hours: number;
    stepsCount: number;
    laborCost: number;
  } | null>(null);

  const [resaleChannel, setResaleChannel] = useState<'directe' | 'wallapop_envio' | 'vinted' | 'etsy'>('directe');
  const channelCommissionPercent = resaleChannel === 'directe' ? 0 : resaleChannel === 'wallapop_envio' ? 5 : resaleChannel === 'vinted' ? 5 : 10;

  const workshopInterventionsCalc = useMemo(() => {
    return calculateWorkshopInterventionHours(
      selectedWorkshopInterventions,
      pieceMultiplierId,
      materialMultiplierId,
      damageMultiplierId,
      workshopTables
    );
  }, [selectedWorkshopInterventions, pieceMultiplierId, materialMultiplierId, damageMultiplierId, workshopTables]);

  const handleUploadPhotoForPart = async (partIdx: number, files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      const newPartPhotos: Array<{ id: string; url: string; label?: string }> = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        let dataUrl = '';
        try {
          const optimized = await optimizeImageForAnalysis(file);
          dataUrl = optimized.dataUrl;
        } catch {
          dataUrl = await new Promise<string>((res) => {
            const r = new FileReader();
            r.onload = () => res((r.result as string) || '');
            r.onerror = () => res('');
            r.readAsDataURL(file);
          });
        }
        if (dataUrl) {
          newPartPhotos.push({
            id: `ph-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
            url: dataUrl,
            label: technicalAssessment.parts[partIdx]?.name || 'Detall de la peça'
          });
        }
      }
      if (newPartPhotos.length > 0) {
        const updatedParts = technicalAssessment.parts.map((p, idx) => {
          if (idx === partIdx) {
            return {
              ...p,
              photos: [...(p.photos || []), ...newPartPhotos]
            };
          }
          return p;
        });
        updatePartsAndSave(updatedParts);
      }
    } catch (err) {
      console.error('Error pujant foto de peça:', err);
    }
  };

  // Track loaded dossier ID to prevent overwriting user edits on internal re-renders
  const loadedDossierIdRef = useRef<string | null>(dossier.id || null);

  // Sync scroll to top on dossier change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [dossier?.id, dossier?.expedienteNumero]);

  // Sync state if dossier prop changes
  useEffect(() => {
    const isNewDossier = loadedDossierIdRef.current !== dossier.id;
    loadedDossierIdRef.current = dossier.id;

    if (isNewDossier) {
      // Switched to a different piece entirely
      let updated = dossier.technicalIntervention;
      if (!updated || !updated.parts || updated.parts.length === 0) {
        updated = buildDefaultTechnicalIntervention(dossier, dossier.identificacion?.tipologia);
      }
      setTechnicalAssessment(updated);
      setCompletedStepIds(new Set(updated.completedStepIds || []));
      setAdvertisingKit(dossier.advertisingKit || generateAdvertisingKit(dossier, updated.approach || 'conservation'));
      setRealExpenses(dossier.realExpenses || []);
      setWorkLogs(dossier.workLogs || []);
      setActualHoursWorked((dossier as any).actualHoursWorked !== undefined ? (dossier as any).actualHoursWorked : '');
      if (dossier.plannedExpenses && dossier.plannedExpenses.length > 0) {
        setPlannedExpenses(dossier.plannedExpenses);
      } else {
        setPlannedExpenses(generateCoherentPlannedExpenses(updated.approach || 'conservation', updated.selectedUpcyclingTrendId, updated.furnitureType));
      }
      if (dossier.shippingCalculation) {
        setShippingCalc(dossier.shippingCalculation);
      }
      if (dossier.restorationAfterPhotos) {
        setRestorationAfterPhotos(dossier.restorationAfterPhotos);
      }
      const curPPrice = Number(dossier.clientMetadata?.purchasePrice) || Number(dossier.analisisInversion?.costesRestauracionEstimados) || Number(dossier.analisisInversion?.precioCompraIngresado) || 65;
      setPurchasePriceState(curPPrice);
      setTempPurchasePrice(curPPrice);
    } else {
      // Same dossier updated in place: preserve custom parts and sync non-breaking fields
      if (dossier.technicalIntervention) {
        setTechnicalAssessment(dossier.technicalIntervention);
      }
      if (dossier.plannedExpenses && dossier.plannedExpenses.length > 0) {
        setPlannedExpenses(dossier.plannedExpenses);
      }
      if (dossier.realExpenses) {
        setRealExpenses(dossier.realExpenses);
      }
      if (dossier.workLogs) {
        setWorkLogs(dossier.workLogs);
      }
    }
  }, [dossier]);

  // Update parts and persist
  const updatePartsAndSave = (newParts: FurniturePartAssessment[]) => {
    const furnitureName = dossier.identificacion?.nombre || 'Moble';
    const furnitureType = dossier.identificacion?.tipologia || 'Moble';
    const woodType = dossier.materialesYTecnicas?.maderaPrincipal || 'Fusta massissa';

    const newGuidelines = generateComprehensiveGuidelines(
      furnitureName,
      furnitureType,
      newParts,
      woodType
    );

    const newDiagnosis = deriveDiagnosisFromParts(
      furnitureType,
      newParts,
      newGuidelines,
      technicalAssessment.approach
    );

    const updatedAssessment: TechnicalInterventionAssessment = {
      ...technicalAssessment,
      parts: newParts,
      diagnosis: newDiagnosis,
      guidelines: newGuidelines,
    };

    setTechnicalAssessment(updatedAssessment);

    // Recalculate planned expenses based on the new parts condition and defects
    const newPlannedExpenses = generateCoherentPlannedExpenses(
      technicalAssessment.approach || 'conservation',
      technicalAssessment.selectedUpcyclingTrendId,
      furnitureType,
      newParts
    );
    setPlannedExpenses(newPlannedExpenses);

    // Recalculate advertising kit with updated parts & pricing
    const dummyDossier: AppraisalDossier = {
      ...dossier,
      technicalIntervention: updatedAssessment,
      plannedExpenses: newPlannedExpenses,
    };
    const updatedKit = generateAdvertisingKit(
      dummyDossier,
      technicalAssessment.approach || 'conservation'
    );
    setAdvertisingKit(updatedKit);

    if (onSaveDossier) {
      const updatedDossier: AppraisalDossier = {
        ...dossier,
        technicalIntervention: updatedAssessment,
        plannedExpenses: newPlannedExpenses,
        advertisingKit: updatedKit,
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
    const currentParts = Array.isArray(technicalAssessment?.parts) ? [...technicalAssessment.parts] : [];
    let updatedParts = [...currentParts];
    if (partModalMode === 'edit' && editingPartIndex !== null && editingPartIndex >= 0 && editingPartIndex < updatedParts.length) {
      updatedParts[editingPartIndex] = part;
    } else {
      updatedParts.push(part);
    }
    updatePartsAndSave(updatedParts);
    setIsPartModalOpen(false);
  };

  // Actual hours worked state and handler for Tab 4
  const [actualHoursWorked, setActualHoursWorked] = useState<number | ''>(() => {
    return (dossier as any).actualHoursWorked !== undefined ? (dossier as any).actualHoursWorked : '';
  });

  // Work Session Logs (Base de coneixement de taller)
  const [workLogs, setWorkLogs] = useState<WorkSessionLog[]>(() => {
    return dossier.workLogs || [];
  });
  const [isAddingWorkSession, setIsAddingWorkSession] = useState(false);
  const [newWorkDate, setNewWorkDate] = useState(() => new Date().toLocaleDateString('ca-ES'));
  const [newWorkTask, setNewWorkTask] = useState('');
  const [newWorkCategory, setNewWorkCategory] = useState<WorkSessionLog['category']>('fusteria_encolat');
  const [newWorkHours, setNewWorkHours] = useState<number | ''>(1.5);
  const [newWorkNotes, setNewWorkNotes] = useState('');

  const handleAddWorkSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkTask.trim() || newWorkHours === '' || Number(newWorkHours) <= 0) return;
    const newSession: WorkSessionLog = {
      id: `wlog-${Date.now()}`,
      date: newWorkDate || new Date().toLocaleDateString('ca-ES'),
      task: newWorkTask.trim(),
      category: newWorkCategory,
      hours: Number(newWorkHours),
      notes: newWorkNotes.trim() || undefined
    };
    const updated = [newSession, ...workLogs];
    setWorkLogs(updated);
    const sum = Math.round(updated.reduce((acc, item) => acc + (Number(item.hours) || 0), 0) * 10) / 10;
    setActualHoursWorked(sum);
    setIsAddingWorkSession(false);
    setNewWorkTask('');
    setNewWorkHours(1.5);
    setNewWorkNotes('');

    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        workLogs: updated,
        actualHoursWorked: sum
      });
    }
  };

  const handleDeleteWorkSession = (id: string) => {
    const updated = workLogs.filter((w) => w.id !== id);
    setWorkLogs(updated);
    const sum = updated.length > 0 ? Math.round(updated.reduce((acc, item) => acc + (Number(item.hours) || 0), 0) * 10) / 10 : '';
    setActualHoursWorked(sum);
    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        workLogs: updated,
        actualHoursWorked: sum === '' ? undefined : sum
      });
    }
  };

  const handleUpdateActualHours = (val: number | '') => {
    setActualHoursWorked(val);
    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        actualHoursWorked: val === '' ? undefined : val
      } as any);
    }
  };

  // Gestió integral de fotografies del moble (Pestanya 1: Moble i detalls)
  const [isUploadingPiecePhotos, setIsUploadingPiecePhotos] = useState(false);
  const [isAddingPhotoByUrl, setIsAddingPhotoByUrl] = useState(false);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [photoUrlLabel, setPhotoUrlLabel] = useState('');
  const [photoToDeleteIdx, setPhotoToDeleteIdx] = useState<number | null>(null);

  const getEffectiveMediaList = (): MediaFile[] => {
    if (dossier.clientMetadata?.mediaList && dossier.clientMetadata.mediaList.length > 0) {
      return [...dossier.clientMetadata.mediaList];
    }
    return pieceImages.map((img, idx) => ({
      id: `img-migrated-${idx}-${Date.now()}`,
      url: img.url,
      data: img.url,
      mimeType: 'image/jpeg',
      name: img.label || `Foto ${idx + 1}`,
      size: 0,
      label: img.label || `Foto ${idx + 1}`
    }));
  };

  const handleAddNewPiecePhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploadingPiecePhotos(true);
    try {
      const currentList = getEffectiveMediaList();
      const newMediaItems: MediaFile[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        let dataUrl = '';
        try {
          const optimized = await optimizeImageForAnalysis(file);
          dataUrl = optimized.dataUrl;
        } catch {
          dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve((reader.result as string) || '');
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
          });
        }

        if (dataUrl) {
          newMediaItems.push({
            id: `img-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
            url: dataUrl,
            data: dataUrl,
            mimeType: file.type || 'image/jpeg',
            name: file.name,
            size: file.size,
            label: file.name.replace(/\.[^/.]+$/, '') || `Foto ${currentList.length + i + 1}`
          });
        }
      }

      if (newMediaItems.length > 0) {
        const updatedMediaList = [...currentList, ...newMediaItems];
        const updatedDossier: AppraisalDossier = {
          ...dossier,
          clientMetadata: {
            ...dossier.clientMetadata,
            mediaList: updatedMediaList
          },
          images: updatedMediaList.map((m) => m.url),
          previewImage: updatedMediaList[0]?.url || (dossier as any).previewImage
        };

        if (onSaveDossier) {
          onSaveDossier(updatedDossier);
        }
        setCurrentPhotoIdx(updatedMediaList.length - 1);
      }
    } catch (err) {
      console.error('Error afegint fotografies al moble:', err);
    } finally {
      setIsUploadingPiecePhotos(false);
    }
  };

  const handleAddPhotoByUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = photoUrlInput.trim();
    if (!cleanUrl) return;

    const currentList = getEffectiveMediaList();
    const newMedia: MediaFile = {
      id: `img-url-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url: cleanUrl,
      data: cleanUrl,
      mimeType: 'image/jpeg',
      name: photoUrlLabel.trim() || `Foto ${currentList.length + 1}`,
      size: 0,
      label: photoUrlLabel.trim() || `Foto ${currentList.length + 1}`
    };

    const updatedMediaList = [...currentList, newMedia];
    const updatedDossier: AppraisalDossier = {
      ...dossier,
      clientMetadata: {
        ...dossier.clientMetadata,
        mediaList: updatedMediaList
      },
      images: updatedMediaList.map((m) => m.url),
      previewImage: updatedMediaList[0]?.url || (dossier as any).previewImage
    };

    if (onSaveDossier) {
      onSaveDossier(updatedDossier);
    }
    setPhotoUrlInput('');
    setPhotoUrlLabel('');
    setIsAddingPhotoByUrl(false);
    setCurrentPhotoIdx(updatedMediaList.length - 1);
  };

  const handleDeletePiecePhoto = (photoIdx: number) => {
    const currentList = getEffectiveMediaList();
    if (photoIdx < 0 || photoIdx >= currentList.length) return;

    const updatedMediaList = currentList.filter((_, i) => i !== photoIdx);
    const updatedDossier: AppraisalDossier = {
      ...dossier,
      clientMetadata: {
        ...dossier.clientMetadata,
        mediaList: updatedMediaList
      },
      images: updatedMediaList.map((m) => m.url),
      previewImage: updatedMediaList[0]?.url || undefined
    };

    if (onSaveDossier) {
      onSaveDossier(updatedDossier);
    }
    setCurrentPhotoIdx(Math.max(0, photoIdx - 1));
    setPhotoToDeleteIdx(null);
  };

  const handleSetMainPhoto = (photoIdx: number) => {
    if (photoIdx === 0) return;
    const mediaList = getEffectiveMediaList();
    if (photoIdx < mediaList.length) {
      const [item] = mediaList.splice(photoIdx, 1);
      const newMediaList = [item, ...mediaList];
      const updatedDossier: AppraisalDossier = {
        ...dossier,
        clientMetadata: {
          ...dossier.clientMetadata,
          mediaList: newMediaList
        },
        images: newMediaList.map((m) => m.url),
        previewImage: newMediaList[0]?.url || (dossier as any).previewImage
      };
      if (onSaveDossier) onSaveDossier(updatedDossier);
      setCurrentPhotoIdx(0);
    }
  };

  const handleMovePhoto = (photoIdx: number, direction: 'prev' | 'next') => {
    const targetIdx = direction === 'prev' ? photoIdx - 1 : photoIdx + 1;
    const mediaList = getEffectiveMediaList();
    if (targetIdx < 0 || targetIdx >= mediaList.length) return;
    const temp = mediaList[photoIdx];
    mediaList[photoIdx] = mediaList[targetIdx];
    mediaList[targetIdx] = temp;
    const updatedDossier: AppraisalDossier = {
      ...dossier,
      clientMetadata: {
        ...dossier.clientMetadata,
        mediaList
      },
      images: mediaList.map((m) => m.url),
      previewImage: mediaList[0]?.url || (dossier as any).previewImage
    };
    if (onSaveDossier) onSaveDossier(updatedDossier);
    setCurrentPhotoIdx(targetIdx);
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

    // Generate coherent planned expenses for the new approach reflecting actual parts
    const updatedPlanned = generateCoherentPlannedExpenses(
      approach,
      updated.selectedUpcyclingTrendId,
      updated.furnitureType,
      updated.parts
    );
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

  const handleApplyWorkshopHoursToDossier = () => {
    const hours = workshopInterventionsCalc.totalRoundedHours;
    const materialsCost = calculateWorkshopMaterialsCost(selectedWorkshopInterventions);
    const laborCost = Math.round(hours * hourlyRate);

    // Genera les fases i passos estructurats directament a partir de les tasques de taller seleccionades
    const unifiedPhases = generateUnifiedWorkshopPhases(
      selectedWorkshopInterventions,
      workshopTables,
      workshopInterventionsCalc.combinedMultiplier
    );

    const totalSteps = unifiedPhases.reduce((acc, p) => acc + p.steps.length, 0);

    const feasibility: 'molt_alta' | 'alta' | 'moderada' | 'desaconsellada' =
      hours <= 12 ? 'molt_alta' : hours <= 25 ? 'alta' : hours <= 45 ? 'moderada' : 'desaconsellada';

    const updatedAssessment: TechnicalInterventionAssessment = {
      ...technicalAssessment,
      diagnosis: {
        ...technicalAssessment.diagnosis,
        totalEstimatedHours: hours,
        totalEstimatedCost: materialsCost,
        interventionFeasibility: feasibility
      },
      guidelines: {
        ...technicalAssessment.guidelines,
        phases: unifiedPhases,
        conservationPhases: unifiedPhases,
        upcyclingPhases: unifiedPhases
      },
      workshopParams: {
        selectedInterventionIds: selectedWorkshopInterventions,
        pieceMultiplierId,
        materialMultiplierId,
        damageMultiplierId,
        totalHours: hours,
        appliedAt: new Date().toISOString()
      }
    };
    setTechnicalAssessment(updatedAssessment);

    // Sincronitza coherentment les despeses previstes de materials al dossier
    let updatedPlanned = plannedExpenses.map((exp) => {
      const concept = (exp.concept || '').toLowerCase();
      if (concept.includes('material') || concept.includes('químic') || concept.includes('consumible')) {
        return {
          ...exp,
          amount: materialsCost,
          concept: `Materials d'intervenció i consumibles de taller`
        };
      }
      return exp;
    });

    const hasMaterials = updatedPlanned.some((e) => (e.concept || '').toLowerCase().includes('material'));
    if (!hasMaterials) {
      updatedPlanned.push({
        id: `exp-mat-${Date.now()}`,
        category: 'materials',
        concept: `Materials d'intervenció i consumibles de taller`,
        amount: materialsCost,
        notes: `Calculat per a ${selectedWorkshopInterventions.length} operacions de taller`
      });
    }

    setPlannedExpenses(updatedPlanned);

    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        technicalIntervention: updatedAssessment,
        plannedExpenses: updatedPlanned
      });
    }

    // Feedback visual confirmat
    setAppliedFeedback({
      isApplied: true,
      hours,
      stepsCount: totalSteps,
      laborCost
    });

    setTimeout(() => {
      setAppliedFeedback(null);
    }, 4500);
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

    // Guardar o actualitzar a la biblioteca de materials habituals de taller
    saveWorkshopCustomMaterial({
      id: `custom-mat-${Date.now()}`,
      concept: newItem.concept,
      category: newItem.category,
      amount: newItem.amount,
      notes: 'Guardat des de despeses de taller habituals'
    });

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

    // Actualitzar a la biblioteca de materials habituals de taller
    saveWorkshopCustomMaterial({
      id: `custom-mat-${id}`,
      concept: editingPlannedConcept.trim(),
      category: editingPlannedCategory,
      amount: Number(editingPlannedAmount),
      notes: 'Preu habitual de taller actualitzat'
    });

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

  const activePhases = useMemo(() => {
    if (technicalAssessment.guidelines?.phases && technicalAssessment.guidelines.phases.length > 0) {
      return technicalAssessment.guidelines.phases;
    }
    if (selectedWorkshopInterventions && selectedWorkshopInterventions.length > 0) {
      return generateUnifiedWorkshopPhases(
        selectedWorkshopInterventions,
        workshopTables,
        workshopInterventionsCalc.combinedMultiplier
      );
    }
    return technicalAssessment.guidelines.conservationPhases || [];
  }, [
    technicalAssessment.guidelines,
    selectedWorkshopInterventions,
    workshopTables,
    workshopInterventionsCalc.combinedMultiplier
  ]);

  const totalStepsCount = activePhases.reduce((s, p) => s + p.steps.length, 0);
  const completedStepsCount = activePhases.reduce(
    (s, p) => s + p.steps.filter((st) => completedStepIds.has(st.id)).length,
    0
  );

  const totalDefectsCount = technicalAssessment.parts.reduce((s, p) => s + p.defects.length, 0);

  // Financial calculations for Tab 4 & Tab 5 (linked data amb multiplicadors de taller)
  const purchaseCost = purchasePriceState;
  const calculatedWorkshopHours =
    workshopInterventionsCalc.totalRoundedHours > 0
      ? workshopInterventionsCalc.totalRoundedHours
      : typeof technicalAssessment.diagnosis?.totalEstimatedHours === 'number'
      ? technicalAssessment.diagnosis.totalEstimatedHours
      : 8.5;
  const hoursDedicated =
    typeof actualHoursWorked === 'number' && actualHoursWorked > 0
      ? actualHoursWorked
      : calculatedWorkshopHours;
  const laborCost = Math.round(hoursDedicated * hourlyRate);
  const plannedMaterialsCost = plannedExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const realExpensesTotal = realExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const shippingExpense = shippingPaidByBuyer ? 0 : (shippingCalc.estimatedCostEur || 0);

  // Active expenses: if real expenses are registered, they reflect real project spend; otherwise estimated plan is used
  const activeMaterialsAndExpensesCost = realExpensesTotal > 0 ? realExpensesTotal : plannedMaterialsCost;
  const totalCostOfProject = purchaseCost + laborCost + activeMaterialsAndExpensesCost + shippingExpense;

  // Multi-concept upcycling trend options
  const upcyclingTrendOptions = useMemo(() => {
    if (technicalAssessment.guidelines?.upcyclingTrendOptions && technicalAssessment.guidelines.upcyclingTrendOptions.length > 0) {
      return technicalAssessment.guidelines.upcyclingTrendOptions;
    }
    return generateUpcyclingTrendOptions(
      technicalAssessment.furnitureType,
      identificacion.nombre,
      materialesYTecnicas?.maderaPrincipal
    );
  }, [technicalAssessment, identificacion.nombre, materialesYTecnicas?.maderaPrincipal]);

  const activeUpcyclingTrendId = technicalAssessment.selectedUpcyclingTrendId || upcyclingTrendOptions[0]?.id || 'trend-japandi';
  const activeUpcyclingTrend = upcyclingTrendOptions.find((t) => t.id === activeUpcyclingTrendId) || upcyclingTrendOptions[0];

  const handleSelectUpcyclingTrend = (trendId: string) => {
    const selected = upcyclingTrendOptions.find((t) => t.id === trendId);
    if (!selected) return;

    const updatedAssessment: TechnicalInterventionAssessment = {
      ...technicalAssessment,
      selectedUpcyclingTrendId: trendId,
      guidelines: {
        ...technicalAssessment.guidelines,
        upcyclingPhases: selected.phases.length > 0 ? selected.phases : technicalAssessment.guidelines.upcyclingPhases
      },
      diagnosis: {
        ...technicalAssessment.diagnosis,
        totalEstimatedHours: selected.estimatedHours,
        totalEstimatedCost: selected.estimatedCost
      }
    };
    setTechnicalAssessment(updatedAssessment);

    const updatedKit = generateAdvertisingKit(dossier, 'upcycling');
    setAdvertisingKit(updatedKit);

    if (onSaveDossier) {
      onSaveDossier({
        ...dossier,
        technicalIntervention: updatedAssessment,
        advertisingKit: updatedKit
      });
    }
  };

  // FONT UNIFICADA DE CÀLCUL PER A PREUS DE VENDA I MARGES (CONSERVACIÓ I UPCYCLING)
  const baseValuation = valoracionEconomica?.valorEstimadoAnticuario || analisisInversion?.precioVentaRealista || 450;

  const unifiedPricing = useMemo(() => {
    return calculateUnifiedPricing({
      purchaseCost,
      hoursDedicated,
      hourlyRate,
      materialsCost: activeMaterialsAndExpensesCost,
      shippingExpense,
      baseValuation,
      savedSuggestedPriceConservation: advertisingKit.suggestedPriceConservation,
      savedSuggestedPriceUpcycling: advertisingKit.suggestedPriceUpcycling,
      approach: technicalAssessment.approach,
      channelCommissionPercent
    });
  }, [
    purchaseCost,
    hoursDedicated,
    hourlyRate,
    activeMaterialsAndExpensesCost,
    shippingExpense,
    baseValuation,
    advertisingKit.suggestedPriceConservation,
    advertisingKit.suggestedPriceUpcycling,
    technicalAssessment.approach,
    channelCommissionPercent
  ]);

  const {
    suggestedPriceConservation,
    suggestedPriceUpcycling,
    suggestedSalePrice,
    netMarginEur,
    roiPercent,
    resaleViabilityMetrics,
    isUpcycling
  } = unifiedPricing;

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

      {/* Selector de passos / pestanyes (estil Guia d'Estil: contenidor suau amb botons nets) */}
      <div className="bg-[#EAECEF] dark:bg-slate-800/80 p-1.5 rounded-2xl flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('identificacio_estils')}
          className={`px-3.5 py-2 rounded-xl text-xs transition-all cursor-pointer ${
            activeTab === 'identificacio_estils'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          1. Moble i detalls
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('peces_desperfectes')}
          className={`px-3.5 py-2 rounded-xl text-xs transition-all cursor-pointer ${
            activeTab === 'peces_desperfectes'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          2. Peces i desperfectes
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('diagnostics_restauracio')}
          className={`px-3.5 py-2 rounded-xl text-xs transition-all cursor-pointer ${
            activeTab === 'diagnostics_restauracio'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          3. Diagnòstic i pautes
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('viabilitat_economica')}
          className={`px-3.5 py-2 rounded-xl text-xs transition-all cursor-pointer ${
            activeTab === 'viabilitat_economica'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          4. Viabilitat econòmica
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('despeses_taller')}
          className={`px-3.5 py-2 rounded-xl text-xs transition-all cursor-pointer ${
            activeTab === 'despeses_taller'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          5. Despeses i taller
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('publicitat_venda')}
          className={`px-3.5 py-2 rounded-xl text-xs transition-all cursor-pointer ${
            activeTab === 'publicitat_venda'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          6. Anunci i venda
        </button>
      </div>

      {/* ========================================================================= */}
      {/* PESTANYA 1 (PAS 0 & 1): MOBLE I DETALLS, FOTOS PRINCIPALS I IDENTIFICACIÓ D'ESTILS */}
      {/* ========================================================================= */}
      {activeTab === 'identificacio_estils' && (
        <div className="space-y-6">
          {/* Main Photo Viewer Card amb alta de noves fotos */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Fotografies generals del moble
                </h3>
                {pieceImages.length > 0 && (
                  <span className="text-xs font-mono text-slate-400">
                    ({safePhotoIdx + 1} de {pieceImages.length})
                  </span>
                )}
              </div>

              {/* Botons d'acció per afegir noves fotos */}
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white dark:bg-white dark:text-slate-900 text-xs font-semibold cursor-pointer transition-all shadow-xs">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={isUploadingPiecePhotos}
                    onChange={(e) => {
                      handleAddNewPiecePhotos(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  {isUploadingPiecePhotos ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Processant...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Afegir fotos</span>
                    </>
                  )}
                </label>

                <button
                  type="button"
                  onClick={() => setIsAddingPhotoByUrl(!isAddingPhotoByUrl)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium cursor-pointer transition-colors"
                  title="Afegir fotografia mitjançant enllaç web"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Per URL</span>
                </button>
              </div>
            </div>

            {/* Formulari inline per afegir foto per URL */}
            {isAddingPhotoByUrl && (
              <form
                onSubmit={handleAddPhotoByUrl}
                className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between font-bold text-amber-900 dark:text-amber-300">
                  <span className="flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Afegir fotografia des d'un enllaç URL</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAddingPhotoByUrl(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="url"
                    required
                    placeholder="https://exemple.com/foto-moble.jpg"
                    value={photoUrlInput}
                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                    className="sm:col-span-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <input
                    type="text"
                    placeholder="Etiqueta opcional (ex: Frontal, Lateral...)"
                    value={photoUrlLabel}
                    onChange={(e) => setPhotoUrlLabel(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setIsAddingPhotoByUrl(false)}
                    className="px-3 py-1 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium cursor-pointer"
                  >
                    Cancel·lar
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1 rounded-xl bg-slate-900 hover:bg-black text-white dark:bg-white dark:text-slate-900 font-bold cursor-pointer transition-all shadow-xs"
                  >
                    Afegir foto
                  </button>
                </div>
              </form>
            )}

            {pieceImages.length > 0 ? (
              <>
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
                        title="Foto anterior"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPhotoIdx((prev) => (prev < pieceImages.length - 1 ? prev + 1 : 0))
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-xs transition-colors cursor-pointer"
                        title="Foto següent"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnails row amb casella ràpida per afegir més fotos */}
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
                      {i === 0 && (
                        <span className="absolute bottom-1 right-1 p-0.5 rounded-full bg-amber-500 text-slate-950 shadow-xs" title="Foto principal">
                          <Star className="w-2.5 h-2.5 fill-slate-950" />
                        </span>
                      )}
                    </button>
                  ))}

                  {/* Casella directa d'afegir foto a la tira de miniatures */}
                  <label
                    className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-500 bg-slate-50 hover:bg-amber-50/40 dark:bg-slate-800/50 dark:hover:bg-amber-950/20 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer transition-all shadow-2xs group"
                    title="Pujar noves fotografies del moble"
                  >
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={isUploadingPiecePhotos}
                      onChange={(e) => {
                        handleAddNewPiecePhotos(e.target.files);
                        e.target.value = '';
                      }}
                    />
                    <Plus className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span className="text-[9px] font-bold">+ Foto</span>
                  </label>
                </div>

                {/* Photo order, main photo and deletion bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    {safePhotoIdx === 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/20">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>Fotografia principal (portada del dossier)</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetMainPhoto(safePhotoIdx)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 text-amber-900 dark:text-amber-200 font-bold border border-amber-200 dark:border-amber-800 cursor-pointer transition-colors shadow-2xs"
                        title="Definir aquesta imatge com a foto principal de portada"
                      >
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        <span>Definir com a foto principal</span>
                      </button>
                    )}

                    {/* Botó eliminar foto activa */}
                    {pieceImages.length > 1 && (
                      photoToDeleteIdx === safePhotoIdx ? (
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-[11px] text-rose-800 dark:text-rose-300">
                          <span>Confirmar eliminació?</span>
                          <button
                            type="button"
                            onClick={() => handleDeletePiecePhoto(safePhotoIdx)}
                            className="px-2 py-0.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                          >
                            Sí, esborrar
                          </button>
                          <button
                            type="button"
                            onClick={() => setPhotoToDeleteIdx(null)}
                            className="px-1.5 py-0.5 text-slate-500 hover:text-slate-700 cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPhotoToDeleteIdx(safePhotoIdx)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer text-xs font-medium"
                          title="Eliminar aquesta foto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Eliminar foto</span>
                        </button>
                      )
                    )}
                  </div>

                  {pieceImages.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-400 mr-1">Reordenar:</span>
                      <button
                        type="button"
                        onClick={() => handleMovePhoto(safePhotoIdx, 'prev')}
                        disabled={safePhotoIdx === 0}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1 cursor-pointer transition-colors"
                        title="Moure cap a l'esquerra"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Anterior</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMovePhoto(safePhotoIdx, 'next')}
                        disabled={safePhotoIdx === pieceImages.length - 1}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1 cursor-pointer transition-colors"
                        title="Moure cap a la dreta"
                      >
                        <span>Següent</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Estat buit: Cap foto */
              <div className="p-8 rounded-2xl bg-[#F9FAFC] dark:bg-slate-950/40 border-2 border-dashed border-slate-200 dark:border-slate-800 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Encara no hi ha fotografies d'aquest moble
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                    Introdueix fotografies des del teu dispositiu o enganxa un enllaç per documentar la peça i generar el catàleg.
                  </p>
                </div>
                <div className="pt-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white dark:bg-white dark:text-slate-900 text-xs font-bold cursor-pointer transition-all shadow-xs">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={isUploadingPiecePhotos}
                      onChange={(e) => {
                        handleAddNewPiecePhotos(e.target.files);
                        e.target.value = '';
                      }}
                    />
                    <Plus className="w-4 h-4" />
                    <span>+ Pujar fotografies</span>
                  </label>
                </div>
              </div>
            )}
          </div>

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

              <div className="flex items-center gap-2.5 self-start sm:self-auto">
                {/* View switcher: Targetes vs Llistat */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setPartsViewMode('grid')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      partsViewMode === 'grid'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title="Mode targetes"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Targetes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPartsViewMode('list')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      partsViewMode === 'list'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title="Mode llistat"
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Llistat</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAddPartModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Afegir peça</span>
                </button>
              </div>
            </div>

            {/* Visualització MODE TARGETES */}
            {partsViewMode === 'grid' ? (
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

                        {/* Part detail photos */}
                        {part.photos && part.photos.length > 0 ? (
                          <div className="pt-1">
                            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                              {part.photos.map((ph, phIdx) => (
                                <div
                                  key={ph.id || phIdx}
                                  onClick={() => setZoomedPhoto({ url: ph.url, label: ph.label || part.name })}
                                  className="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 cursor-zoom-in group/img shadow-2xs"
                                  title={`${ph.label || part.name} (clic per ampliar)`}
                                >
                                  <img src={ph.url} alt="" className="w-full h-full object-cover group-hover/img:scale-105 transition-transform" />
                                  <span className="absolute bottom-1 right-1 p-0.5 rounded bg-slate-900/80 text-white text-[9px] font-mono leading-none">
                                    #{phIdx + 1}
                                  </span>
                                </div>
                              ))}
                              <label
                                className="w-14 h-14 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-slate-500 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer transition-colors text-[10px]"
                                title="Pujar directament una foto per a aquesta peça"
                              >
                                <input
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  className="hidden"
                                  onChange={(e) => handleUploadPhotoForPart(idx, e.target.files)}
                                />
                                <Upload className="w-3.5 h-3.5 text-amber-500" />
                                <span>Pujar</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => handleOpenEditPartModal(part, idx)}
                                className="w-14 h-14 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer transition-colors text-[10px]"
                                title="Gestionar fotos o triar-ne de l'expedient"
                              >
                                <Camera className="w-3.5 h-3.5" />
                                <span>Tria</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="pt-1 flex items-center gap-2">
                            <label
                              className="flex-1 py-1.5 px-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-slate-500 text-slate-600 dark:text-slate-300 hover:text-slate-900 flex items-center justify-center gap-1.5 text-[11px] transition-colors cursor-pointer bg-white/60 dark:bg-slate-900/40"
                              title="Pujar directament una foto per a aquesta peça des del dispositiu"
                            >
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) => handleUploadPhotoForPart(idx, e.target.files)}
                              />
                              <Upload className="w-3.5 h-3.5 text-amber-500" />
                              <span className="font-medium">Pujar foto peça</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => handleOpenEditPartModal(part, idx)}
                              className="py-1.5 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white text-[11px] cursor-pointer flex items-center gap-1"
                              title="Triar foto de l'expedient"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Tria</span>
                            </button>
                          </div>
                        )}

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
            ) : (
              /* Visualització MODE LLISTAT */
              <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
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
                      className="p-3.5 sm:p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 font-mono font-bold text-xs border border-slate-200 dark:border-slate-700">
                          {idx + 1}
                        </div>

                        {/* Piece photo thumbnail in list */}
                        {part.photos && part.photos.length > 0 ? (
                          <div
                            onClick={() => setZoomedPhoto({ url: part.photos[0].url, label: part.photos[0].label || part.name })}
                            className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 cursor-zoom-in group/img shadow-2xs"
                            title={`${part.name} (clic per ampliar)`}
                          >
                            <img src={part.photos[0].url} alt="" className="w-full h-full object-cover group-hover/img:scale-105 transition-transform" />
                            {part.photos.length > 1 && (
                              <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-slate-900/80 text-white text-[9px] font-mono leading-none">
                                +{part.photos.length}
                              </span>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenEditPartModal(part, idx)}
                            className="w-12 h-12 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 hover:border-slate-400 text-slate-300 hover:text-slate-500 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                            title="Afegir foto de la peça"
                          >
                            <Camera className="w-4 h-4" />
                          </button>
                        )}
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900 dark:text-white text-sm">
                              {part.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                              <span className={`w-1.5 h-1.5 rounded-full ${conditionDot}`} />
                              <span>
                                {part.condition === 'impeccable'
                                  ? 'Impecable'
                                  : part.condition === 'wear'
                                  ? 'Desgast'
                                  : 'Requereix taller'}
                              </span>
                            </span>
                            <span className="text-[10px] text-slate-400 capitalize">
                              ({part.category})
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                            {part.interventionNeeded || 'Conservar pàtina i aplicar cera protectora.'}
                          </p>
                          {part.defects && part.defects.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {part.defects.map((d, dIdx) => (
                                <span
                                  key={d.id || dIdx}
                                  className="text-[10px] px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900"
                                >
                                  • {d.title}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                        <span className="font-mono text-slate-500 dark:text-slate-400 text-xs font-semibold">
                          ~{part.estimatedHours}h
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditPartModal(part, idx)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                            title="Editar peça"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPartToDelete({ part, index: idx })}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer transition-colors"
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
            )}
          </div>

          {/* DETECTED DEFECTS & DUBTES D'INSPECCIÓ */}
          <div className={partsViewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 gap-5" : "space-y-4"}>
            {/* Desperfectes generals */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Desperfectes i patologies identificades
                  </h4>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {(estadoYRestauracion?.diagnosticoPatologias || []).length} observacions
                </span>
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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-slate-400" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Dubtes d’inspecció i verificació al taller
                  </h4>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {(puntosCiegosYRequerimientos || []).length} punts clau
                </span>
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
          {/* CRITERIS D'HORES D'INTERVENCIÓ: SISTEMA ÚNIC DE CÀLCUL, REPRESENTACIÓ I PAUTES */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center font-bold">
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Criteris d'hores d'intervenció
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sistema unificat de diagnòstic, hores de taller i pautes d'execució adaptades a la peça
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                  {selectedWorkshopInterventions.length} operacions seleccionades
                </span>
              </div>
            </div>

            {/* MÈTRIQUES UNIFICADES D'INTERVENCIÓ I TALLER */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex flex-col justify-between min-h-[105px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl font-light text-slate-900 dark:text-white tracking-tight">
                    {workshopInterventionsCalc.totalRoundedHours} h
                  </span>
                  <Clock className="w-4 h-4 text-slate-500" />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Hores de taller totals
                </div>
              </div>

              <div className="p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex flex-col justify-between min-h-[105px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl font-light text-slate-900 dark:text-white tracking-tight">
                    {Math.round(workshopInterventionsCalc.totalRoundedHours * hourlyRate)} €
                  </span>
                  <DollarSign className="w-4 h-4 text-slate-500" />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Mà d'obra (@{hourlyRate} €/h)
                </div>
              </div>

              <div className="p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex flex-col justify-between min-h-[105px]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl font-light text-slate-900 dark:text-white tracking-tight">
                    {technicalAssessment.diagnosis.totalEstimatedCost || 45} €
                  </span>
                  <Wrench className="w-4 h-4 text-slate-500" />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Cost de materials previst
                </div>
              </div>

              <div className="p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex flex-col justify-between min-h-[105px]">
                <div className="flex items-start justify-between">
                  <span className="text-xl font-bold capitalize text-slate-900 dark:text-white tracking-tight">
                    {technicalAssessment.diagnosis.interventionFeasibility.replace('_', ' ')}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-slate-500" />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {completedStepsCount}/{totalStepsCount} passos completats
                </div>
              </div>
            </div>

            {/* Selectors de la peça: llenguatge natural d'artesà sense nomenclatura tècnica "kx" */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs pt-1">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  1. Tipologia de moble
                </label>
                <select
                  value={pieceMultiplierId}
                  onChange={(e) => setPieceMultiplierId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                >
                  {workshopTables.pezzi.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  2. Material o fusta
                </label>
                <select
                  value={materialMultiplierId}
                  onChange={(e) => setMaterialMultiplierId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                >
                  {workshopTables.materiali.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  3. Estat de conservació
                </label>
                <select
                  value={damageMultiplierId}
                  onChange={(e) => setDamageMultiplierId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                >
                  {workshopTables.danni.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Checklist d'operacions i tasques de taller */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Operacions i tasques necessàries en aquest moble:</span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {selectedWorkshopInterventions.length} de {workshopTables.interventi.length} seleccionades
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {workshopTables.interventi.map((op) => {
                  const isChecked = selectedWorkshopInterventions.includes(op.id);
                  const effectiveHours = Math.round(op.ore * workshopInterventionsCalc.combinedMultiplier * 10) / 10;
                  return (
                    <label
                      key={op.id}
                      className={`p-3 rounded-2xl border text-xs cursor-pointer transition-all flex items-start gap-2.5 select-none ${
                        isChecked
                          ? 'border-slate-900 dark:border-white bg-slate-100/90 dark:bg-slate-800/90 ring-1 ring-slate-900/10 dark:ring-white/10'
                          : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          setSelectedWorkshopInterventions((prev) =>
                            isChecked ? prev.filter((id) => id !== op.id) : [...prev, op.id]
                          );
                        }}
                        className="mt-0.5 rounded text-slate-900 focus:ring-slate-900"
                      />
                      <div className="flex-1 min-w-0">
                        <strong className="block text-slate-900 dark:text-white font-semibold leading-tight truncate" title={op.nome}>
                          {op.nome}
                        </strong>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono font-medium">
                          {effectiveHours} h de taller
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Barra inferior amb hores totals i sincronització */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Hores brutes</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300 text-sm">
                    {workshopInterventionsCalc.totalRawHours.toFixed(1)} h
                  </span>
                </div>
                <div className="h-7 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Hores de taller (arrodonit a 0,5 h)</span>
                  <strong className="font-mono font-bold text-slate-900 dark:text-white text-base">
                    {workshopInterventionsCalc.totalRoundedHours} h
                  </strong>
                </div>
                <div className="h-7 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Mà d'obra (@{hourlyRate} €/h)</span>
                  <strong className="font-mono font-bold text-slate-900 dark:text-white text-base">
                    {Math.round(workshopInterventionsCalc.totalRoundedHours * hourlyRate)} €
                  </strong>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
                <button
                  type="button"
                  onClick={handleApplyWorkshopHoursToDossier}
                  className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs shrink-0 ${
                    appliedFeedback?.isApplied
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white ring-2 ring-emerald-500/30'
                      : 'bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900'
                  }`}
                >
                  <Check className={`w-3.5 h-3.5 ${appliedFeedback?.isApplied ? 'text-white' : 'text-emerald-400 dark:text-emerald-600'}`} />
                  <span>{appliedFeedback?.isApplied ? 'Aplicat al diagnòstic i pautes!' : 'Aplicar al diagnòstic i pautes'}</span>
                </button>
              </div>
            </div>

            {/* Confirmació d'actualització de pautes i diagnòstic */}
            {appliedFeedback?.isApplied && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2.5 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  S'han sincronitzat <strong>{appliedFeedback.hours} h de taller</strong> ({appliedFeedback.laborCost} € mà d'obra) i <strong>{appliedFeedback.stepsCount} passos d'intervenció</strong> amb el diagnòstic, el dossier i la viabilitat econòmica.
                </span>
              </div>
            )}
          </div>

          {/* PAUTES DE RESTAURACIÓ PAS A PAS */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Pautes de restauració pas a pas ({activePhases.length} fases)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Marca els passos a mesura que avancis al banc de treball
                </p>
              </div>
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

              <div className="flex flex-wrap items-center gap-3">
                <div className="px-4 py-3 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-900 dark:bg-white shrink-0" />
                  <div>
                    <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                      Preu recomanat de venda
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white leading-tight">
                      {suggestedSalePrice} €
                    </div>
                  </div>
                </div>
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
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">1. Preu de compra</span>
                  <button
                    type="button"
                    onClick={() => {
                      setTempPurchasePrice(purchaseCost);
                      setIsEditingPurchasePrice(!isEditingPurchasePrice);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                    title="Editar preu de compra d'adquisició"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>
                {isEditingPurchasePrice ? (
                  <div className="space-y-1 pt-0.5">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={tempPurchasePrice}
                      onChange={(e) => setTempPurchasePrice(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full px-2 py-0.5 rounded-lg border border-slate-300 dark:border-slate-600 font-mono font-bold text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none"
                      autoFocus
                    />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleSavePurchasePrice(Number(tempPurchasePrice) || 0)}
                        className="px-2 py-0.5 rounded bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-[10px] font-bold cursor-pointer"
                      >
                        Desar
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingPurchasePrice(false)}
                        className="px-1.5 py-0.5 text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        Cancel·la
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-bold text-slate-900 dark:text-white font-mono">{purchaseCost} €</span>
                    <button
                      type="button"
                      onClick={() => {
                        setTempPurchasePrice(purchaseCost);
                        setIsEditingPurchasePrice(true);
                      }}
                      className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Modificar
                    </button>
                  </div>
                )}
                <div className="text-[10px] text-slate-400">Adquisició inicial</div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">2. Mà d'obra</span>
                  <span className="text-[10px] text-slate-500 font-mono">@{hourlyRate}€/h</span>
                </div>
                <span className="text-lg font-bold text-slate-900 dark:text-white">{laborCost} €</span>
                <div className="text-[10px] text-slate-400">
                  {hoursDedicated}h {typeof actualHoursWorked === 'number' && actualHoursWorked > 0 ? 'reals dedicades' : 'estimades'}
                </div>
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

            {/* Selector de marge comercial */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Aplicar marge comercial al càlcul:</span>
              <div className="flex flex-wrap items-center gap-1.5">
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
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xs'
                          : 'bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {m.label} ({targetPrice} €)
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* SIMULACIÓ DE CANAL I RENDIBILITAT DE REVENDA (COMPRA I REVENDA / UPCYCLING) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Simulació de canal i rendibilitat de revenda (Compra i revenda)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Càlcul de rendibilitat líquida descomptant comissions de plataforma i cobriment d'hores de taller
                  </p>
                </div>
              </div>

              {/* Selector de canal */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setResaleChannel('directe')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    resaleChannel === 'directe'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Directe / Taller (0%)
                </button>
                <button
                  type="button"
                  onClick={() => setResaleChannel('wallapop_envio')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    resaleChannel === 'wallapop_envio'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Wallapop Enviaments (5%)
                </button>
                <button
                  type="button"
                  onClick={() => setResaleChannel('vinted')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    resaleChannel === 'vinted'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Vinted (5%)
                </button>
                <button
                  type="button"
                  onClick={() => setResaleChannel('etsy')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    resaleChannel === 'etsy'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Etsy / Galeries (10%)
                </button>
              </div>
            </div>

            {/* Mètriques clau de revenda */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Despeses directes</span>
                <strong className="text-base font-mono text-slate-900 dark:text-white">
                  {resaleViabilityMetrics.totalDirectExpenses} €
                </strong>
                <p className="text-[10px] text-slate-500">Compra ({purchaseCost}€) + Materials ({activeMaterialsAndExpensesCost}€)</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Comissió de canal</span>
                <strong className="text-base font-mono text-amber-600 dark:text-amber-400">
                  {resaleViabilityMetrics.commissionEur} €
                </strong>
                <p className="text-[10px] text-slate-500">{channelCommissionPercent}% del PVP de venda</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Benefici net líquid</span>
                <strong className={`text-base font-mono ${resaleViabilityMetrics.netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                  {resaleViabilityMetrics.netProfit > 0 ? `+${resaleViabilityMetrics.netProfit}` : resaleViabilityMetrics.netProfit} €
                </strong>
                <p className="text-[10px] text-slate-500">Després de cobrar mà d'obra</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Rendiment real hora</span>
                <strong className={`text-base font-mono ${resaleViabilityMetrics.effectiveHourlyReturn >= hourlyRate ? 'text-emerald-600' : resaleViabilityMetrics.effectiveHourlyReturn > 0 ? 'text-amber-600' : 'text-rose-600'}`}>
                  {resaleViabilityMetrics.effectiveHourlyReturn} €/h
                </strong>
                <p className="text-[10px] text-slate-500">Tarifa objectiu: {hourlyRate} €/h</p>
              </div>
            </div>

            {/* Llindars i semàfor de viabilitat */}
            <div className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              resaleViabilityMetrics.isViable
                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : suggestedSalePrice >= resaleViabilityMetrics.minPriceToCoverExpenses
                ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                : 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            }`}>
              <div className="flex items-center gap-2.5">
                <span className="text-base">
                  {resaleViabilityMetrics.isViable ? '✅' : suggestedSalePrice >= resaleViabilityMetrics.minPriceToCoverExpenses ? '⚠️' : '❌'}
                </span>
                <div>
                  <strong className="block font-bold">
                    {resaleViabilityMetrics.isViable
                      ? 'Operació de compra i revenda altament viable'
                      : suggestedSalePrice >= resaleViabilityMetrics.minPriceToCoverExpenses
                      ? 'Marge ajustat sobre la retribució horària de taller'
                      : 'Risc de pèrdua directa en la revenda'}
                  </strong>
                  <span className="text-[11px] opacity-90">
                    Preu mínim per cobrir despeses: <strong>{resaleViabilityMetrics.minPriceToCoverExpenses} €</strong> • Preu per cobrir hores de taller: <strong>{resaleViabilityMetrics.minPriceToBreakEven} €</strong>
                  </span>
                </div>
              </div>

              <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/80 shrink-0">
                PVP suggerit: {suggestedSalePrice} €
              </span>
            </div>
          </div>

          {/* 1B. LÒGICA MATEMÀTICA I ARGUMENTS DEL PREU SUGGERIT: DINÀMICA PER A LA PEÇA AVALUADA */}
          {(() => {
            const partsList = technicalAssessment?.parts || [];
            const isAllImpeccable =
              partsList.length > 0 && partsList.every((p) => p.condition === 'impeccable');
            const damagedOrCriticalParts = partsList.filter(
              (p) => p.condition === 'damaged' || p.condition === 'critical'
            );
            const damagedCount = damagedOrCriticalParts.length;
            const wearCount = partsList.filter((p) => p.condition === 'wear').length;
            const totalDefectsCount = partsList.reduce(
              (acc, p) => acc + (p.defects?.length || 0),
              0
            );
            const hasCorcInParts = partsList.some((p) =>
              p.defects?.some(
                (d) =>
                  d.title.toLowerCase().includes('corc') ||
                  d.title.toLowerCase().includes('xilòfag')
              )
            );

            let dynamicConditionBadge = '';
            let dynamicConditionClass = '';
            let dynamicSubtitle = '';

            if (isAllImpeccable) {
              dynamicConditionBadge = 'Estat impecable · Conservació preventiva (0 patologies)';
              dynamicConditionClass =
                'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800';
              dynamicSubtitle =
                'Peça íntegra sense danys estructurals: hores i despeses adaptades a neteja tècnica i protecció noble.';
            } else if (damagedCount > 0) {
              dynamicConditionBadge = `${damagedCount} ${damagedCount === 1 ? 'peça requerint' : 'peces requerint'} intervenció estructural (${totalDefectsCount} defectes)`;
              dynamicConditionClass =
                'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-800';
              dynamicSubtitle = `Intervenció correctiva focalitzada en: ${damagedOrCriticalParts.map((p) => p.name).slice(0, 2).join(', ')}${damagedCount > 2 ? ' i altres' : ''}.`;
            } else if (wearCount > 0) {
              dynamicConditionBadge = `Desgast d'ús moderat (${wearCount} peces amb pàtina històrica)`;
              dynamicConditionClass =
                'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800';
              dynamicSubtitle =
                'Estructura ferma amb pàtina secular: manteniment, rehidratació i protecció d\'acabats.';
            } else {
              dynamicConditionBadge = `${dossier.identificacion?.tipologia || 'Moble'} · ${dossier.identificacion?.estilo || 'Artesanal'}`;
              dynamicConditionClass =
                'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800';
              dynamicSubtitle =
                'Arguments matemàtics, tècnics i de mercat adaptats específicament a aquest expedient';
            }

            return (
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-sm">
                      📜
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          Lògica del preu de venda suggerit: {sanitizeFurnitureTitle(dossier.identificacion?.tipologia || 'Moble', dossier.identificacion?.nombre || 'Moble vintage')}
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${dynamicConditionClass}`}>
                          {dynamicConditionBadge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {dynamicSubtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    <div className="text-right px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">🌿 Conservació</span>
                      <span className="text-sm sm:text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
                        {suggestedPriceConservation} €
                      </span>
                    </div>
                    <div className="text-right px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">✨ Upcycling (+20%)</span>
                      <span className="text-sm sm:text-base font-bold font-mono text-indigo-600 dark:text-indigo-400">
                        {suggestedPriceUpcycling} €
                      </span>
                    </div>
                  </div>
                </div>

                {/* Avís explícit de reparació estructural coherent amb l'estat */}
                {isAllImpeccable ? (
                  <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50 flex items-start sm:items-center gap-3 text-xs text-emerald-900 dark:text-emerald-200">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                    <span>
                      <strong>Estat de conservació òptim:</strong> Totes les peces del moble estan en estat impecable. El càlcul de viabilitat no carrega feines estructurals fictícies ni productes desinsectants innecessaris, centrant la valorització en l'autenticitat i la conservació preventiva.
                    </span>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/50 flex items-start sm:items-center gap-3 text-xs text-indigo-900 dark:text-indigo-200">
                    <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5 sm:mt-0" />
                    <span>
                      <strong>Coherència de taller garantida:</strong> Tant la conservació com l'upcycling inclouen la consolidació estructural de les {damagedCount > 0 ? `${damagedCount} peces danyades` : 'peces amb folgança o desgast'} ({damagedOrCriticalParts.map((p) => p.name).slice(0, 2).join(', ') || 'bastidor'}) abans de qualsevol procediment estètic.
                    </span>
                  </div>
                )}

                {/* Desglossament matemàtic pas a pas per a aquest moble */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                      <span>1. Preu d'adquisició</span>
                      <span className="font-mono text-amber-600 dark:text-amber-400">{purchaseCost} €</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {isAllImpeccable
                        ? `Adquisició d'ocasió en estat impecable (${dossier.materialesYTecnicas?.maderaPrincipal || 'fusta noble'}). El preu d'entrada de ${purchaseCost} € sense necessitat de desmuntatge ni reintegracions mecàniques garanteix el màxim rendiment líquid del taller.`
                        : damagedCount > 0
                        ? `Adquisició com a projecte de taller (${purchaseCost} €). El preu assumit compensa les hores necessàries per reencolar i reparar les ${damagedCount} peces compromeses (${damagedOrCriticalParts.map((p) => p.name).slice(0, 2).join(', ')}).`
                        : `Adquisició d'ocasió a particular o mercat vintage (${purchaseCost} €). Peça amb fusta de ${dossier.materialesYTecnicas?.maderaPrincipal || 'fusta noble'} amb ampli marge per a la revalorització comercial.`}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                      <span>2. Mà d'obra de taller</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">{laborCost} €</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {isAllImpeccable ? (
                        <>
                          Sense reparacions estructurals pesades:{' '}
                          <strong className="text-slate-700 dark:text-slate-200">
                            {hoursDedicated}h a {hourlyRate} €/h
                          </strong>{' '}
                          dedicades exclusivament a despolsat tècnic, comprovació de solidesa i{' '}
                          {technicalAssessment.approach === 'upcycling'
                            ? 'acabat contemporani directe mineral mat'
                            : "reanimació no invasiva de pàtina i encerat noble Renaissance Wax"}
                          .
                        </>
                      ) : (
                        <>
                          <strong className="text-slate-700 dark:text-slate-200">
                            {hoursDedicated}h a {hourlyRate} €/h
                          </strong>
                          : Sanejament i consolidació estructural del bastidor i peces afectades (
                          {Math.round(hoursDedicated * 0.45 * 10) / 10}h) + procediment de taller (
                          {technicalAssessment.approach === 'upcycling'
                            ? 'decapat selectiu, imprimació i esmaltat mineral contemporani'
                            : 'desgreixat neutre, reanimació de pàtina original i encerat noble'}
                          ) ({Math.round(hoursDedicated * 0.55 * 10) / 10}h).
                        </>
                      )}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                      <span>3. Despeses i materials</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">{activeMaterialsAndExpensesCost} €</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {isAllImpeccable
                        ? `Materials mínims de manteniment (${activeMaterialsAndExpensesCost} €): ${technicalAssessment.approach === 'upcycling' ? 'esmalt mineral a la tisa, fons segellador i oli-cera Osmo mat' : 'cera microcristal·lina Renaissance Wax, draps de microfibra electroestàtics i sabó neutre no iònic (sense consum de coles estructurals ni biocides)'}.`
                        : `Materials de taller calculats segons patologies (${activeMaterialsAndExpensesCost} €): ${hasCorcInParts ? 'biocida Corpol antixilòfags, ' : ''}${damagedCount > 0 ? 'cola estructural de fuster d\'alta tracció, ' : ''}${technicalAssessment.approach === 'upcycling' ? 'esmalt mineral a la tisa, imprimació bloquejadora i oli-cera Osmo mat' : 'goma laca Lemon descerada, cera d\'abelles verge tradicional i solvents neutres'}.`}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 space-y-1.5 shadow-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span>4. Marge net ({roiPercent}%)</span>
                      <span className="font-mono text-emerald-400 dark:text-emerald-700">+{netMarginEur} €</span>
                    </div>
                    <p className="text-[11px] text-slate-300 dark:text-slate-600 leading-relaxed">
                      Remunera el risc comercial i amortització del banc de treball, generant un benefici net líquid de <strong>+{netMarginEur} €</strong> sobre un cost total de <strong>{totalCostOfProject} €</strong>.
                    </p>
                  </div>
                </div>

                {/* Arguments clau de mercat específics */}
                <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 space-y-2 text-xs">
                  <h4 className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-2">
                    <span>🎯 Justificació comercial per a {sanitizeFurnitureTitle(dossier.identificacion?.tipologia || 'Moble', dossier.identificacion?.nombre || 'Moble vintage')}:</span>
                  </h4>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc list-inside text-[11px] leading-relaxed">
                    <li>
                      <strong>Comparativa amb botigues d'antiquaris i decoració:</strong> Un moble de la tipologia {dossier.identificacion?.tipologia?.toLowerCase() || 'similar'} ({dossier.identificacion?.estilo || 'artesanal d\'època'}, fusta de {dossier.materialesYTecnicas?.maderaPrincipal?.toLowerCase() || 'fusta massissa'}) restaurat en botiga física a Barcelona o Girona es cotitza entre <strong>{Math.round(suggestedSalePrice * 1.5)} € i {Math.round(suggestedSalePrice * 2.1)} €</strong>.
                    </li>
                    <li>
                      <strong>Comparativa amb mobles industrials moderns:</strong> Un moble d'obra nova d'aglomerat sintètic de dimensions semblants té un PVP de <strong>{Math.round(suggestedSalePrice * 0.85)} € a {Math.round(suggestedSalePrice * 1.25)} €</strong> i es devalua ràpidament.
                    </li>
                    <li>
                      <strong>Percepció de valor a {suggestedSalePrice} €:</strong> El client particular obté una peça única de fusta massissa autèntica, consolidada estructuralment al taller i llesta per gaudir a casa, amb un preu altament competitiu que afavoreix una rotació ràpida a Wallapop o Instagram.
                    </li>
                  </ul>
                </div>
              </div>
            );
          })()}

          {/* 1C. RESUM DE VIABILITAT I ESTRATÈGIA GLOBAL DE TALLER */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold">
                  ⚖️
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Estratègia de taller i viabilitat global del projecte
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Balanç econòmic unificat basat en les hores dedicades, despeses directes i marge esperat
                  </p>
                </div>
              </div>

              <span className="text-xs font-mono font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                {selectedWorkshopInterventions.length} operacions assignades
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Mà d'obra de taller</span>
                <strong className="text-lg font-bold font-mono text-slate-900 dark:text-white block">
                  {Math.round(workshopInterventionsCalc.totalRoundedHours * hourlyRate)} €
                </strong>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {workshopInterventionsCalc.totalRoundedHours} h @ {hourlyRate} €/h
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Materials i consumibles</span>
                <strong className="text-lg font-bold font-mono text-slate-900 dark:text-white block">
                  {calculateWorkshopMaterialsCost(selectedWorkshopInterventions)} €
                </strong>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Productes i abrasius
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Cost total acumulat</span>
                <strong className="text-lg font-bold font-mono text-slate-900 dark:text-white block">
                  {purchaseCost + calculateWorkshopMaterialsCost(selectedWorkshopInterventions) + shippingExpense + Math.round(workshopInterventionsCalc.totalRoundedHours * hourlyRate)} €
                </strong>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Compra + taller + despeses
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Marge net previst</span>
                <strong className="text-lg font-bold font-mono text-slate-900 dark:text-white block">
                  +{netMarginEur} €
                </strong>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {roiPercent}% ROI sobre el cost
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
              <p>
                <strong>Criteri de taller artesanal:</strong> Les operacions escollides a la taula d'intervenció conformen el pla de treball íntegre per a aquesta peça. Tant si es tracta de treballs de sanejament i estructura com d'acabats fins, els costos i el preu es calculen de manera transparent sobre un únic sistema unificat.
              </p>
            </div>
          </div>

          {/* Enllaç directe a la nova pestanya de Despeses i Taller */}
          <div className="p-5 rounded-3xl bg-[#F4F5F7] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-700 flex items-center justify-center font-bold text-slate-800 dark:text-white shadow-2xs shrink-0">
                🛠️
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  Despeses reals, sessions de taller i càlcul logístic
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Dona d'alta tiquets de materials, sessions amb aprenentatges i calcula l'enviament a la pestanya <strong>5. Despeses i taller</strong>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('despeses_taller')}
              className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer shadow-xs shrink-0"
            >
              <span>Gestionar despeses i sessions</span>
              <span>↗</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PESTANYA 5: DESPESES DE TALLER, HORES REALS I LOGÍSTICA D'ENVIAMENT       */}
      {/* ========================================================================= */}
      {activeTab === 'despeses_taller' && (
        <div className="space-y-6">
          {/* Header de la pestanya de taller */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Gestió de taller, despeses i registre d'hores
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Control de sessions de treball, desviació pressupostària (previst vs real) i càlcul logístic
                  </p>
                </div>
              </div>

              {/* Indicador de dades vinculades */}
              <div className="flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Dades vinculades en temps real a Viabilitat</span>
              </div>
            </div>

            {/* Mètriques clau resum del taller seguint guia d'estil */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 pt-4">
              <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-start justify-between">
                  <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                    {hoursDedicated}h
                  </span>
                  <span className="text-slate-400 font-mono text-xs">↗</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Hores {typeof actualHoursWorked === 'number' && actualHoursWorked > 0 ? 'reals dedicades' : 'estimades'}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-start justify-between">
                  <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                    {hourlyRate} €/h
                  </span>
                  <span className="text-slate-400 font-mono text-xs">↗</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Tarifa horària de taller
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-start justify-between">
                  <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                    {laborCost} €
                  </span>
                  <span className="text-slate-400 font-mono text-xs">↗</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Mà d'obra total calculada
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F9FAFC] dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-start justify-between">
                  <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                    {activeMaterialsAndExpensesCost} €
                  </span>
                  <span className="text-slate-400 font-mono text-xs">↗</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {realExpensesTotal > 0 ? `${realExpenses.length} despeses reals` : 'Cost previst materials'}
                </div>
              </div>
            </div>
          </div>

          {/* REGISTRE INDIVIDUAL DE SESSIONS DE TREBALL I BASE DE CONEIXEMENT */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/60 dark:border-amber-900/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Registre de sessions de treball i base de coneixement ({workLogs.length})
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Dona d'alta les hores dedicades de manera individual per tasca i guarda aprenentatges per optimitzar següents avaluacions
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700">
                    Total dedicat: {typeof actualHoursWorked === 'number' && actualHoursWorked > 0 ? `${actualHoursWorked}h` : `0h`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAddingWorkSession(!isAddingWorkSession)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Donar d'alta sessió</span>
                  </button>
                </div>
              </div>

              {/* Formulari per donar d'alta una nova sessió individual */}
              {isAddingWorkSession && (
                <form onSubmit={handleAddWorkSession} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Nova sessió de treball de taller
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Aportació a la base de coneixement personal
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Data
                      </label>
                      <input
                        type="text"
                        required
                        value={newWorkDate}
                        onChange={(e) => setNewWorkDate(e.target.value)}
                        placeholder="DD/MM/AAAA"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Tasca realitzada *
                      </label>
                      <input
                        type="text"
                        required
                        value={newWorkTask}
                        onChange={(e) => setNewWorkTask(e.target.value)}
                        placeholder="Ex: Neteja i desmuntatge de ferratges d'època"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Hores dedicades *
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        min="0.25"
                        max="100"
                        required
                        value={newWorkHours}
                        onChange={(e) => setNewWorkHours(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold font-mono text-right"
                      />
                    </div>
                  </div>

                  {/* Quick task chips */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-semibold text-slate-500 block">
                      Selecció ràpida de tasques habituals:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Desmuntatge i catalogació',
                        'Neteja i desgreixatge inicial',
                        'Tractament antixilòfags i segellat',
                        'Reencolat d\'unions estructurals',
                        'Ajustament i anivellament de guies',
                        'Decapat suau / microescatat',
                        'Reintegració de xapa / fusta',
                        'Vernissat a monyeca / Goma laca',
                        'Encerat amb cera d\'abelles i poliment',
                        'Neteja química de ferratges i pàtina'
                      ].map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => setNewWorkTask(chip)}
                          className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          + {chip}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Notes & Learnings */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Notes i aprenentatges (per optimitzar pròximes avaluacions i memòria personal)
                    </label>
                    <textarea
                      rows={2}
                      value={newWorkNotes}
                      onChange={(e) => setNewWorkNotes(e.target.value)}
                      placeholder="Ex: La cua vella de conill va sortir fàcilment amb calor humit. Per a una peça similar cal preveure 30 minuts menys de neteja."
                      className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs leading-relaxed"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddingWorkSession(false)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      Cancel·lar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer shadow-xs"
                    >
                      Desar sessió al registre
                    </button>
                  </div>
                </form>
              )}

              {/* Llistat de sessions de treball registrades */}
              {workLogs.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {workLogs.map((log) => (
                    <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] text-slate-400">
                            {log.date}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {log.task}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[10px] font-medium">
                            {log.category.replace('_', ' ')}
                          </span>
                        </div>
                        {log.notes && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 italic flex items-start gap-1.5 pt-0.5">
                            <span className="text-amber-500 font-bold shrink-0">💡 Aprenentatge:</span>
                            <span>{log.notes}</span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span className="font-mono font-bold text-slate-900 dark:text-white px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                          {log.hours}h
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteWorkSession(log.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer transition-colors"
                          title="Eliminar sessió"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-center text-xs text-slate-400">
                  Encara no s'ha donat d'alta cap sessió individual. Fes clic a "+ Donar d'alta sessió" per començar a crear la base de coneixement del taller.
                </div>
              )}

              {/* Comparativa i tarifa de taller */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">Tarifa del taller:</span>
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 shadow-2xs">
                    <input
                      type="number"
                      min="10"
                      max="200"
                      step="1"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(Math.max(1, Number(e.target.value)))}
                      className="w-12 text-right font-mono font-bold text-xs bg-transparent text-slate-900 dark:text-white focus:outline-none"
                    />
                    <span className="text-slate-500">€/h</span>
                  </div>
                  {hourlyRate !== defaultHourlyRate && (
                    <button
                      type="button"
                      onClick={() => setHourlyRate(defaultHourlyRate)}
                      className="text-[11px] text-slate-400 hover:text-slate-700 dark:hover:text-white underline cursor-pointer"
                    >
                      Restablir ({defaultHourlyRate} €/h)
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-medium">Mà d'obra calculada:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                    {laborCost} €
                  </span>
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

                  {/* Materials habituals de taller */}
                  <div className="pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                        📦 Materials de compra habitual (clic per omplir ràpid):
                      </span>
                      <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium">
                        Preus habituals desats
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                      {getWorkshopCustomMaterials().slice(0, 8).map((mat) => (
                        <button
                          key={mat.id}
                          type="button"
                          onClick={() => {
                            setNewPlannedConcept(mat.concept);
                            setNewPlannedAmount(mat.amount);
                            setNewPlannedCategory(mat.category);
                          }}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-medium bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-400 text-slate-700 dark:text-slate-200 cursor-pointer transition-colors shadow-2xs"
                        >
                          {mat.concept.split('(')[0].trim().slice(0, 28)} ({mat.amount.toFixed(2)} €)
                        </button>
                      ))}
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
      {/* PESTANYA 6 (PAS 6): PUBLICITAT I VENDA A PARTICULARS                      */}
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
                <span className="text-xs font-semibold text-slate-500">Preu recomanat de l'anunci:</span>
                <span className="text-sm font-bold font-mono text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  {suggestedSalePrice} €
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

      {/* MODAL PER AFEGIR O EDITAR PEÇA CATALOGADA */}
      <PartEditModal
        isOpen={isPartModalOpen}
        onClose={() => setIsPartModalOpen(false)}
        mode={partModalMode}
        initialPart={partToEdit}
        availableDossierPhotos={pieceImages}
        onSavePart={handleSavePartFromModal}
      />

      {/* MODAL DE CONFIRMACIÓ PER ELIMINAR PEÇA */}
      {partToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-rose-50/40 dark:bg-rose-950/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    Eliminar peça catalogada
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Treure component del desglossament
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPartToDelete(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Segur que vols eliminar aquesta peça del catàleg del moble? Aquesta acció recalcularà les hores estimades i el pressupost del taller.
              </p>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                <div className="font-bold text-sm text-slate-900 dark:text-white">
                  {partToDelete.part.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Hores estimades: {partToDelete.part.estimatedHours}h • Cost materials: {partToDelete.part.estimatedCost}€
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPartToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
              >
                Cancel·lar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeletePart}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer shadow-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar peça</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
