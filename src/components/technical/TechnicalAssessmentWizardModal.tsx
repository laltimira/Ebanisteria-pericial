import React, { useState, useRef } from 'react';
import {
  X,
  Wrench,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Camera,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Archive,
  LayoutGrid,
  Armchair,
  Boxes,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Clock,
  Euro
} from 'lucide-react';
import {
  FurniturePartAssessment,
  PartDefect,
  TechnicalInterventionAssessment,
  AppraisalDossier
} from '../../types/peritaje.ts';
import {
  FURNITURE_TYPES,
  generateComprehensiveGuidelines,
  buildDefaultTechnicalIntervention
} from '../../utils/technicalAssessmentGenerator.ts';
import { optimizeImageForAnalysis } from '../../utils/imageOptimizer.ts';

interface TechnicalAssessmentWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDossier?: AppraisalDossier | null;
  onSaveAssessment: (assessment: TechnicalInterventionAssessment, pieceName: string) => void;
}

export const TechnicalAssessmentWizardModal: React.FC<TechnicalAssessmentWizardModalProps> = ({
  isOpen,
  onClose,
  initialDossier,
  onSaveAssessment
}) => {
  if (!isOpen) return null;

  // Step 1 to 4
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [selectedFurnitureTypeId, setSelectedFurnitureTypeId] = useState<string>(() => {
    const defaultAssessment = initialDossier ? buildDefaultTechnicalIntervention(initialDossier) : null;
    const typeStr = (defaultAssessment?.furnitureType || initialDossier?.identificacion?.tipologia || '').toLowerCase();
    const found = FURNITURE_TYPES.find((ft) => typeStr.includes(ft.id) || ft.name.toLowerCase().includes(typeStr));
    return found ? found.id : 'comoda';
  });

  const [pieceName, setPieceName] = useState<string>(
    initialDossier?.identificacion?.nombre || 'Nova peça per a intervenció'
  );

  const [approach, setApproach] = useState<'conservation' | 'upcycling' | 'hybrid'>(
    initialDossier?.technicalIntervention?.approach || 'conservation'
  );

  // Parts list
  const [parts, setParts] = useState<FurniturePartAssessment[]>(() => {
    if (initialDossier?.technicalIntervention?.parts && initialDossier.technicalIntervention.parts.length > 0) {
      return initialDossier.technicalIntervention.parts;
    }
    const defaultData = initialDossier ? buildDefaultTechnicalIntervention(initialDossier) : null;
    if (defaultData?.parts && defaultData.parts.length > 0) {
      return defaultData.parts;
    }
    // Fallback to default parts of first type
    const defType = FURNITURE_TYPES[0];
    return defType.defaultParts.map((dp, idx) => ({
      id: `p-${Date.now()}-${idx}`,
      name: dp.name,
      category: dp.category,
      condition: idx === 0 ? 'wear' : 'impeccable',
      defects: idx === 0 ? [{ id: `d-${idx}-1`, title: dp.suggestedDefects[0] || 'Desgast per ús', severity: 'lleu' }] : [],
      photos: [],
      interventionNeeded: idx === 0 ? 'Neteja i regeneració' : 'Inspecció preventiva',
      estimatedHours: idx === 0 ? 1.5 : 0.5,
      estimatedCost: idx === 0 ? 15 : 5
    }));
  });

  // Selected active part for defect & photo editing in step 3
  const [activePartIndex, setActivePartIndex] = useState<number>(0);
  const [customPartName, setCustomPartName] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // When furniture type changes in step 1, offer to reload template parts
  const handleSelectFurnitureType = (typeId: string) => {
    setSelectedFurnitureTypeId(typeId);
    const defType = FURNITURE_TYPES.find((ft) => ft.id === typeId);
    if (!defType) return;

    // Reset default parts for the chosen furniture type
    const newParts: FurniturePartAssessment[] = defType.defaultParts.map((dp, idx) => ({
      id: `p-${Date.now()}-${idx}`,
      name: dp.name,
      category: dp.category,
      condition: idx < 2 ? 'wear' : 'impeccable',
      defects: idx < 2 ? [{ id: `d-${idx}-1`, title: dp.suggestedDefects[0] || 'Desgast superficial', severity: 'lleu' }] : [],
      photos: [],
      interventionNeeded: idx < 2 ? 'Neteja química i tractament puntual' : 'Inspecció de conservació',
      estimatedHours: idx < 2 ? 1.5 : 0.5,
      estimatedCost: idx < 2 ? 18 : 5
    }));
    setParts(newParts);
    setActivePartIndex(0);
  };

  const handleAddCustomPart = () => {
    if (!customPartName.trim()) return;
    const newPart: FurniturePartAssessment = {
      id: `p-${Date.now()}`,
      name: customPartName.trim(),
      category: 'altres',
      condition: 'wear',
      defects: [],
      photos: [],
      interventionNeeded: 'Reparació artesanal',
      estimatedHours: 1.0,
      estimatedCost: 15
    };
    setParts((prev) => [...prev, newPart]);
    setCustomPartName('');
    setActivePartIndex(parts.length);
  };

  const handleRemovePart = (index: number) => {
    setParts((prev) => prev.filter((_, i) => i !== index));
    if (activePartIndex >= index && activePartIndex > 0) {
      setActivePartIndex((prev) => prev - 1);
    }
  };

  const handleUpdatePartCondition = (index: number, condition: FurniturePartAssessment['condition']) => {
    setParts((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        condition,
        estimatedHours: condition === 'critical' ? 3.5 : condition === 'damaged' ? 2.5 : condition === 'wear' ? 1.5 : 0.5,
        estimatedCost: condition === 'critical' ? 45 : condition === 'damaged' ? 30 : condition === 'wear' ? 15 : 5
      };
      return next;
    });
  };

  const handleToggleDefect = (partIndex: number, defectTitle: string) => {
    setParts((prev) => {
      const next = [...prev];
      const part = next[partIndex];
      const existingIdx = part.defects.findIndex((d) => d.title === defectTitle);
      let updatedDefects: PartDefect[];
      if (existingIdx >= 0) {
        updatedDefects = part.defects.filter((_, i) => i !== existingIdx);
      } else {
        updatedDefects = [
          ...part.defects,
          {
            id: `def-${Date.now()}`,
            title: defectTitle,
            severity: 'mitjana'
          }
        ];
      }
      next[partIndex] = {
        ...part,
        defects: updatedDefects,
        condition: updatedDefects.length > 0 && part.condition === 'impeccable' ? 'wear' : part.condition
      };
      return next;
    });
  };

  // Upload photo specifically for active part
  const handlePartPhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploadingPhoto(true);
    try {
      const currentPart = parts[activePartIndex];
      if (!currentPart) return;

      const newPhotos: Array<{ id: string; url: string; label?: string }> = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith('image/')) {
          const optimized = await optimizeImageForAnalysis(file);
          newPhotos.push({
            id: `photo-${Date.now()}-${i}`,
            url: optimized.dataUrl,
            label: `Detall: ${currentPart.name}`
          });
        }
      }

      setParts((prev) => {
        const next = [...prev];
        next[activePartIndex] = {
          ...next[activePartIndex],
          photos: [...next[activePartIndex].photos, ...newPhotos]
        };
        return next;
      });
    } catch (err) {
      console.error('Error pujant fotografia de la part:', err);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleRemovePartPhoto = (partIndex: number, photoId: string) => {
    setParts((prev) => {
      const next = [...prev];
      next[partIndex] = {
        ...next[partIndex],
        photos: next[partIndex].photos.filter((p) => p.id !== photoId)
      };
      return next;
    });
  };

  // Calculations for Step 4
  const totalEstimatedHours = parts.reduce((s, p) => s + p.estimatedHours, 0);
  const totalEstimatedCost = parts.reduce((s, p) => s + p.estimatedCost, 0);
  const totalDefectsCount = parts.reduce((s, p) => s + p.defects.length, 0);
  const totalPhotosCount = parts.reduce((s, p) => s + p.photos.length, 0);

  const selectedDefType = FURNITURE_TYPES.find((ft) => ft.id === selectedFurnitureTypeId) || FURNITURE_TYPES[0];

  const handleFinish = () => {
    const guidelines = generateComprehensiveGuidelines(
      pieceName,
      selectedDefType.name,
      parts,
      initialDossier?.materialesYTecnicas?.maderaPrincipal
    );

    const hasCritical = parts.some((p) => p.condition === 'critical');
    const hasDamaged = parts.some((p) => p.condition === 'damaged');

    const diagnosis = {
      furnitureType: selectedDefType.name,
      structuralIntegrity: hasCritical ? ('compromesa_greu' as const) : hasDamaged ? ('compromesa_lleu' as const) : ('bona' as const),
      biologicalRisk: parts.some((p) => p.defects.some((d) => d.title.toLowerCase().includes('corc')))
        ? ('corc_actiu' as const)
        : ('corc_passat' as const),
      surfaceCondition: approach === 'upcycling' ? ('repintat_no_original' as const) : ('vernis_oxidat' as const),
      patrimonialValueRisk:
        'Intervenció estructurada per fases que garanteix la preservació o revalorització màxima de la peça sense pèrdua de valor comercial.',
      interventionFeasibility: hasCritical ? ('moderada' as const) : ('molt_alta' as const),
      totalEstimatedHours,
      totalEstimatedCost,
      requiredSkillLevel: totalEstimatedHours > 8 ? ('mestre_artesa' as const) : ('avancat' as const)
    };

    const finalAssessment: TechnicalInterventionAssessment = {
      furnitureType: selectedDefType.name,
      approach,
      parts,
      diagnosis,
      guidelines,
      criticalWarnings: guidelines.criticalWarnings,
      recommendedProducts: guidelines.recommendedProducts,
      completedStepIds: initialDossier?.technicalIntervention?.completedStepIds || []
    };

    onSaveAssessment(finalAssessment, pieceName);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Assistent d'avaluació tècnica de la intervenció
              </h2>
              <p className="text-xs text-slate-400">
                Donar d'alta per tipus de moble, desglossament per peces, desperfectes i fotos de detall
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar & Stepper */}
        <div className="px-6 pt-4 pb-2 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className={currentStep === 1 ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-400 font-normal'}>
              1. Tipus i enfocament
            </span>
            <span className={currentStep === 2 ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-400 font-normal'}>
              2. Desglossament de peces
            </span>
            <span className={currentStep === 3 ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-400 font-normal'}>
              3. Desperfectes i fotos
            </span>
            <span className={currentStep === 4 ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-400 font-normal'}>
              4. Diagnòstic final
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-slate-900 dark:bg-white h-full rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* STEP 1: TIPUS DE MOBLE & ENFOCAMENT */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Nom o referència de la peça
                </label>
                <input
                  type="text"
                  value={pieceName}
                  onChange={(e) => setPieceName(e.target.value)}
                  placeholder="Ex: Còmoda catalana de 3 calaixos amb sobre de marbre"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                  Selecciona el tipus de moble per carregar la seva plantilla de peces:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {FURNITURE_TYPES.map((ft) => {
                    const isSelected = selectedFurnitureTypeId === ft.id;
                    return (
                      <button
                        key={ft.id}
                        type="button"
                        onClick={() => handleSelectFurnitureType(ft.id)}
                        className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-slate-900 dark:border-white bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                            : 'border-slate-150 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`p-2 rounded-xl ${isSelected ? 'bg-white/10 text-white dark:bg-slate-900/10 dark:text-slate-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                            <Archive className="w-4 h-4" />
                          </span>
                          {isSelected && <CheckCircle2 className="w-4 h-4" />}
                        </div>
                        <div>
                          <div className="text-xs font-bold leading-snug">{ft.name}</div>
                          <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-white/70 dark:text-slate-600' : 'text-slate-400'}`}>
                            {ft.defaultParts.length} peces d'origen
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Approach selector */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                  Objectiu i enfocament de la intervenció:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div
                    onClick={() => setApproach('conservation')}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      approach === 'conservation'
                        ? 'border-slate-900 dark:border-white bg-[#F4F6F9] dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'border-slate-150 dark:border-slate-800 bg-white dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold flex items-center gap-1.5 text-slate-900 dark:text-white">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Conservació patrimonial (Carta de Venècia i ICOM-CC)</span>
                      </span>
                      {approach === 'conservation' && <CheckCircle2 className="w-4 h-4 text-slate-900 dark:text-white" />}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Mínima intervenció, respecte escrupulós per la pàtina de dos segles, coles animals reversibles i cera microcristal·lina. Preserva el 100% del valor històric i de col·lecció.
                    </p>
                  </div>

                  <div
                    onClick={() => setApproach('upcycling')}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      approach === 'upcycling'
                        ? 'border-slate-900 dark:border-white bg-[#F4F6F9] dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'border-slate-150 dark:border-slate-800 bg-white dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold flex items-center gap-1.5 text-slate-900 dark:text-white">
                        <Sparkles className="w-4 h-4" />
                        <span>Upcycling creatiu i disseny comercial</span>
                      </span>
                      {approach === 'upcycling' && <CheckCircle2 className="w-4 h-4 text-slate-900 dark:text-white" />}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Redisseny contemporani d'alt valor comercial: sobre en fusta nua natural hidròfuga combinat amb esmalt mineral a la tisa (Chalk Paint) i estilisme per a compradors actuals.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: DESGLOSSAMENT DE PECES DEL MOBLE */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Peces identificades per al moble: {selectedDefType.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Indica l'estat general de cadascuna per prioritzar la intervenció de taller.
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-500 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start sm:self-auto">
                  {parts.length} peces registrades
                </span>
              </div>

              {/* Parts list */}
              <div className="space-y-3">
                {parts.map((part, idx) => (
                  <div
                    key={part.id}
                    className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-mono text-xs font-semibold">
                          {idx + 1}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {part.name}
                        </h4>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2">
                        <span>Categoria: {part.category}</span>
                        <span>•</span>
                        <span>{part.defects.length} desperfectes</span>
                        <span>•</span>
                        <span>{part.photos.length} fotos</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                      {(['impeccable', 'wear', 'damaged', 'critical', 'missing'] as const).map((cond) => {
                        const isSelected = part.condition === cond;
                        const labels: Record<string, string> = {
                          impeccable: 'Correcte',
                          wear: 'Desgast',
                          damaged: 'Danys',
                          critical: 'Crític',
                          missing: 'Manca'
                        };
                        return (
                          <button
                            key={cond}
                            type="button"
                            onClick={() => handleUpdatePartCondition(idx, cond)}
                            className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer border-0 ${
                              isSelected
                                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xs font-semibold'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 hover:bg-slate-200/70'
                            }`}
                          >
                            {labels[cond]}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => handleRemovePart(idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer ml-1"
                        title="Eliminar peça"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add custom part input */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  value={customPartName}
                  onChange={(e) => setCustomPartName(e.target.value)}
                  placeholder="Afegir una altra peça personalitzada (ex: Balustre tornat, Mirall basculant)..."
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-hidden focus:border-slate-900"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCustomPart()}
                />
                <button
                  type="button"
                  onClick={handleAddCustomPart}
                  className="px-4 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Afegir Peça</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DESPERFECTES ESPECÍFICS I FOTOS PER PEÇA */}
          {currentStep === 3 && (
            <div className="space-y-6">
              {/* Part selector tabs */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                  Selecciona la peça per assignar-li desperfectes i fotos de detall:
                </label>
                <div className="flex items-center gap-2 overflow-x-auto pb-2">
                  {parts.map((p, idx) => {
                    const isActive = activePartIndex === idx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActivePartIndex(idx)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span>{p.name}</span>
                        {p.photos.length > 0 && (
                          <span className="w-4 h-4 rounded-full bg-white/25 text-[9px] flex items-center justify-center font-mono">
                            {p.photos.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Part Detail Editor */}
              {parts[activePartIndex] && (
                <div className="bg-[#F4F6F9] dark:bg-slate-800/40 border-0 rounded-3xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700/60 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {parts[activePartIndex].name}
                      </h4>
                      <p className="text-xs text-slate-400">
                        Estat individual assignat: <span className="font-semibold text-slate-700 dark:text-slate-300">{parts[activePartIndex].condition}</span>
                      </p>
                    </div>
                  </div>

                  {/* Frequent defects chips */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                      Desperfectes freqüents (fes clic per activar o desactivar):
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(selectedDefType.defaultParts.find((dp) => dp.category === parts[activePartIndex].category)?.suggestedDefects || [
                        'Atac de corc (xilòfags)',
                        'Fissura o esquerda a la fusta',
                        'Xapa despresa o bufada',
                        'Vernís degradat o clivellat',
                        'Peça o ornament solt',
                        'Taques d\'humitat o calor'
                      ]).map((defect) => {
                        const isSelected = parts[activePartIndex].defects.some((d) => d.title === defect);
                        return (
                          <button
                            key={defect}
                            type="button"
                            onClick={() => handleToggleDefect(activePartIndex, defect)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 border-0 ${
                              isSelected
                                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold shadow-2xs'
                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 shadow-2xs'
                            }`}
                          >
                            <span>{defect}</span>
                            {isSelected && <X className="w-3 h-3" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Photos for this part */}
                  <div className="space-y-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Camera className="w-4 h-4 text-slate-400" />
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Fotos de detall d'aquesta peça ({parts[activePartIndex].photos.length})
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingPhoto}
                        className="px-4 py-1.5 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Pujar foto de detall</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => handlePartPhotoUpload(e.target.files)}
                      />
                    </div>

                    {parts[activePartIndex].photos.length === 0 ? (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="p-6 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer hover:border-slate-400 transition-colors bg-white/60 dark:bg-slate-900/40"
                      >
                        <Camera className="w-7 h-7 text-slate-300 mb-2" />
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Cap foto de detall per a aquesta peça encara
                        </span>
                        <span className="text-[11px] text-slate-400 mt-0.5">
                          Fes clic per pujar una fotografia de l'esquerda, el corc o el detall constructiu
                        </span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {parts[activePartIndex].photos.map((photo) => (
                          <div
                            key={photo.id}
                            className="relative group rounded-2xl overflow-hidden aspect-square bg-slate-900 shadow-2xs"
                          >
                            <img
                              src={photo.url}
                              alt={photo.label || 'Detall'}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemovePartPhoto(activePartIndex, photo.id)}
                              className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition-opacity cursor-pointer shadow-sm"
                              title="Eliminar foto"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: DIAGNÒSTIC & PAUTES FINALS */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="p-5 bg-[#F4F6F9] dark:bg-slate-800/40 border-0 rounded-3xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-slate-900 dark:text-white shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1">
                  <p className="font-bold text-slate-900 dark:text-white">
                    Diagnòstic tècnic de taller calculat amb èxit!
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    A partir de les {parts.length} peces i els {totalDefectsCount} desperfectes introduïts, s'han estructurat les pautes operatives i hores de taller per a una intervenció professional de màxima rendibilitat.
                  </p>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/50 border-0">
                  <span className="text-[11px] text-slate-400 block font-medium">Hores de taller</span>
                  <span className="text-2xl font-light text-slate-900 dark:text-white mt-1 block">
                    {totalEstimatedHours}h
                  </span>
                  <span className="text-[10px] text-slate-400">Mà d'obra artesana</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/50 border-0">
                  <span className="text-[11px] text-slate-400 block font-medium">Cost de materials</span>
                  <span className="text-2xl font-light text-slate-900 dark:text-white mt-1 block">
                    {totalEstimatedCost}€
                  </span>
                  <span className="text-[10px] text-slate-400">Ceres, coles, dissolvents</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/50 border-0">
                  <span className="text-[11px] text-slate-400 block font-medium">Desperfectes</span>
                  <span className="text-2xl font-light text-slate-900 dark:text-white mt-1 block">
                    {totalDefectsCount}
                  </span>
                  <span className="text-[10px] text-slate-400">Patologies catalogades</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/50 border-0">
                  <span className="text-[11px] text-slate-400 block font-medium">Fotos de detall</span>
                  <span className="text-2xl font-light text-slate-900 dark:text-white mt-1 block">
                    {totalPhotosCount}
                  </span>
                  <span className="text-[10px] text-slate-400">Evidències gràfiques</span>
                </div>
              </div>

              {/* Protocol preview */}
              <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xs space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>Protocol d'intervenció seleccionat: {approach === 'upcycling' ? 'Upcycling Creatiu Comercial' : 'Conservació Patrimonial (ICOM-CC)'}</span>
                </h4>
                <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-800 dark:text-slate-200" />
                    <span>Fase 1: Neteja química suau i desinsectació preventiva/curativa</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-800 dark:text-slate-200" />
                    <span>Fase 2: Consolidació mecànica de fusteria i unions tradicionals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-800 dark:text-slate-200" />
                    <span>Fase 3: {approach === 'upcycling' ? 'Esmaltat mineral Chalk Paint i tractament de fusta nua' : 'Regeneració de pàtina històrica i encerat microcristal·lí'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-800 dark:text-slate-200" />
                    <span>Fase 4: Neteja i ajust de ferratges i tiradors originals</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={() => setCurrentStep((prev) => (prev > 1 ? ((prev - 1) as any) : 1))}
              className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Pas anterior</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              Cancel·lar
            </button>
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={() => setCurrentStep((prev) => (prev < 4 ? ((prev + 1) as any) : 4))}
              className="px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-slate-900 hover:bg-black inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <span>Següent pas</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-full text-xs font-semibold text-white bg-slate-900 hover:bg-black inline-flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Guardar i Aplicar a la Fitxa Tècnica</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
