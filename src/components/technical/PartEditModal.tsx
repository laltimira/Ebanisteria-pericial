import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Trash2, Camera, ShieldAlert, Upload } from 'lucide-react';
import { FurniturePartAssessment, PartDefect } from '../../types/peritaje.ts';
import { optimizeImageForAnalysis } from '../../utils/imageOptimizer.ts';

interface PartEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'add' | 'edit';
  initialPart?: Partial<FurniturePartAssessment> | null;
  onSavePart: (part: FurniturePartAssessment) => void;
  availableDossierPhotos?: Array<{ url: string; label?: string }>;
}

const CATEGORIES = [
  { value: 'estructura', label: 'Estructura i bastidor' },
  { value: 'sobre', label: 'Sobre / Tapa' },
  { value: 'calaixos', label: 'Calaixos' },
  { value: 'portes', label: 'Portes' },
  { value: 'potes', label: 'Potes i suports' },
  { value: 'ferratges', label: 'Ferratges i panys' },
  { value: 'acabat', label: 'Acabat i pàtina' },
  { value: 'altres', label: 'Altres elements' },
];

const CONDITIONS = [
  { value: 'impeccable', label: 'Estat correcte / Impecable', desc: 'Sense danys significatius' },
  { value: 'wear', label: 'Desgast d\'ús', desc: 'Pàtina normal i petits frecs' },
  { value: 'damaged', label: 'Danys estructurals o acabat', desc: 'Requereix intervenció directa' },
  { value: 'critical', label: 'Estat crític', desc: 'Risc de ruptura o pèrdua greu' },
  { value: 'missing', label: 'Manca la peça', desc: 'Cal reposició o reintegració' },
];

const COMMON_DEFECTS = [
  'Xilòfags / corc antic',
  'Xilòfags actius',
  'Fissura o esquerda de fusta',
  'Desencolatge o mobilitat',
  'Pèrdua de material / estellat',
  'Vernís oxidat o tacat',
  'Deformació per humitat',
  'Ferratge incomplet o rovellat',
];

export const PartEditModal: React.FC<PartEditModalProps> = ({
  isOpen,
  onClose,
  mode,
  initialPart,
  onSavePart,
  availableDossierPhotos = [],
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('estructura');
  const [condition, setCondition] = useState<FurniturePartAssessment['condition']>('wear');
  const [interventionNeeded, setInterventionNeeded] = useState('');
  const [estimatedHours, setEstimatedHours] = useState<number | ''>(2);
  const [estimatedCost, setEstimatedCost] = useState<number | ''>(45);
  const [photos, setPhotos] = useState<Array<{ id: string; url: string; label?: string }>>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [defects, setDefects] = useState<PartDefect[]>([]);
  const [newDefectInput, setNewDefectInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  useEffect(() => {
    if (initialPart) {
      setName(initialPart.name || '');
      setCategory(initialPart.category || 'estructura');
      setCondition(initialPart.condition || 'wear');
      setInterventionNeeded(initialPart.interventionNeeded || '');
      setEstimatedHours(initialPart.estimatedHours !== undefined ? initialPart.estimatedHours : 2);
      setEstimatedCost(initialPart.estimatedCost !== undefined ? initialPart.estimatedCost : 45);
      setPhotos(initialPart.photos ? [...initialPart.photos] : []);
      setDefects(initialPart.defects ? [...initialPart.defects] : []);
    } else {
      setName('');
      setCategory('estructura');
      setCondition('wear');
      setInterventionNeeded('');
      setEstimatedHours(2);
      setEstimatedCost(45);
      setPhotos([]);
      setDefects([]);
    }
    setNewPhotoUrl('');
    setNewDefectInput('');
    setError(null);
  }, [initialPart, isOpen]);

  if (!isOpen) return null;

  const handleAddPhotoUrl = () => {
    const trimmed = newPhotoUrl.trim();
    if (!trimmed) return;
    setPhotos((prev) => [
      ...prev,
      {
        id: `ph-${Date.now()}-${prev.length}`,
        url: trimmed,
        label: name || 'Detall de la peça',
      },
    ]);
    setNewPhotoUrl('');
  };

  const processUploadedFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const newPhotos: Array<{ id: string; url: string; label?: string }> = [];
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
          newPhotos.push({
            id: `ph-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
            url: dataUrl,
            label: name ? `${name} - Detall` : file.name || 'Detall de la peça'
          });
        }
      }
      if (newPhotos.length > 0) {
        setPhotos((prev) => [...prev, ...newPhotos]);
      }
    } catch (err) {
      console.error('Error pujant fotos de peça:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await processUploadedFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleDropFiles = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processUploadedFiles(e.dataTransfer.files);
    }
  };

  const handleSelectExistingPhoto = (p: { url: string; label?: string }) => {
    // Toggle photo selection
    if (photos.some((item) => item.url === p.url)) {
      setPhotos((prev) => prev.filter((item) => item.url !== p.url));
      return;
    }
    setPhotos((prev) => [
      ...prev,
      {
        id: `ph-exist-${Date.now()}-${prev.length}`,
        url: p.url,
        label: p.label || name || 'Detall de la peça'
      }
    ]);
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSelectCondition = (newCond: FurniturePartAssessment['condition']) => {
    setCondition(newCond);
    if (newCond === 'impeccable') {
      setEstimatedHours(0.25);
      setEstimatedCost(5);
      setDefects([]);
      setInterventionNeeded('Conservació preventiva: Neteja suau i protecció superficial amb cera noble.');
    } else if (newCond === 'wear') {
      setEstimatedHours(1.0);
      setEstimatedCost(18);
      setDefects((prev) => {
        const filtered = prev.filter(
          (d) =>
            !d.title.toLowerCase().includes('actiu') &&
            !d.title.toLowerCase().includes('crític') &&
            !d.title.toLowerCase().includes('fissura greu')
        );
        return filtered.length > 0
          ? filtered
          : [{ id: `def-${Date.now()}`, title: "Desgast d'ús superficial", severity: 'lleu' }];
      });
      setInterventionNeeded('Manteniment i nutrició: Neteja tècnica superficial i aplicació de cera o oli.');
    } else if (newCond === 'damaged') {
      setEstimatedHours(3.0);
      setEstimatedCost(40);
      setDefects((prev) => {
        if (prev.length === 0) {
          return [{ id: `def-${Date.now()}`, title: 'Desencolatge o mobilitat', severity: 'mitjana' }];
        }
        return prev;
      });
      setInterventionNeeded('Restauració correctiva: Desmuntatge selectiu, reencolat de metxes i correcció de vernís.');
    } else if (newCond === 'critical') {
      setEstimatedHours(5.5);
      setEstimatedCost(75);
      setDefects((prev) => {
        if (prev.length === 0) {
          return [{ id: `def-${Date.now()}`, title: 'Fissura o esquerda de fusta', severity: 'greu' }];
        }
        return prev;
      });
      setInterventionNeeded('Restauració urgent: Consolidació profunda, empelts de fusta massissa i sanejament integral.');
    } else if (newCond === 'missing') {
      setEstimatedHours(4.0);
      setEstimatedCost(60);
      setDefects([{ id: `def-${Date.now()}`, title: 'Pèrdua de material / estellat', severity: 'greu' }]);
      setInterventionNeeded('Reintegració artesanal: Reproducció de la peça segons model original d\'època.');
    }
  };

  const handleToggleCommonDefect = (defectTitle: string) => {
    setDefects((prev) => {
      const exists = prev.some((d) => d.title.toLowerCase() === defectTitle.toLowerCase());
      if (exists) {
        const remaining = prev.filter((d) => d.title.toLowerCase() !== defectTitle.toLowerCase());
        if (remaining.length === 0 && condition !== 'impeccable') {
          // If no defects left, can be impeccable or light wear
        }
        return remaining;
      } else {
        // If adding a defect while in impeccable condition, escalate to wear or damaged
        if (condition === 'impeccable') {
          const isSevere =
            defectTitle.toLowerCase().includes('xilòfag') ||
            defectTitle.toLowerCase().includes('corc') ||
            defectTitle.toLowerCase().includes('desencolatge') ||
            defectTitle.toLowerCase().includes('fissura');
          setCondition(isSevere ? 'damaged' : 'wear');
          if (estimatedHours === '' || Number(estimatedHours) <= 0.5) {
            setEstimatedHours(isSevere ? 3.0 : 1.0);
          }
          if (estimatedCost === '' || Number(estimatedCost) <= 10) {
            setEstimatedCost(isSevere ? 40 : 18);
          }
        }
        return [
          ...prev,
          {
            id: `def-${Date.now()}-${prev.length}`,
            title: defectTitle,
            severity: 'mitjana',
          },
        ];
      }
    });
  };

  const handleAddCustomDefect = () => {
    const trimmed = newDefectInput.trim();
    if (!trimmed) return;
    setDefects((prev) => [
      ...prev,
      {
        id: `def-${Date.now()}-${prev.length}`,
        title: trimmed,
        severity: 'mitjana',
      },
    ]);
    setNewDefectInput('');
  };

  const handleRemoveDefect = (index: number) => {
    setDefects((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Cal indicar un nom per a la peça.');
      return;
    }

    const part: FurniturePartAssessment = {
      id: initialPart?.id || `part-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      category,
      condition,
      interventionNeeded:
        interventionNeeded.trim() ||
        'Revisió detallada d\'estabilitat i neteja superficial a taller.',
      estimatedHours: typeof estimatedHours === 'number' ? Math.max(0, estimatedHours) : 0,
      estimatedCost: typeof estimatedCost === 'number' ? Math.max(0, estimatedCost) : 0,
      photos,
      defects,
    };

    onSavePart(part);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header - Nordic Clean */}
        <div className="p-6 sm:p-7 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight">
              {mode === 'add' ? 'Afegir peça al moble' : 'Modificar peça'}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Fitxa individual de components, patologies i intervenció de taller
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tancar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Nom i Categoria */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Nom de la peça *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Ex: Tapa superior de caoba"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F4F5F7] dark:bg-slate-800/80 border-0 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white text-xs font-medium"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Categoria constructiva
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F4F5F7] dark:bg-slate-800/80 border-0 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white text-xs font-medium cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Estat de conservació */}
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              Estat de conservació
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CONDITIONS.map((cond) => {
                const isSelected = condition === cond.value;
                return (
                  <button
                    key={cond.value}
                    type="button"
                    onClick={() => handleSelectCondition(cond.value as any)}
                    className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                        : 'border-slate-200/80 dark:border-slate-800 bg-[#F4F5F7]/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-bold text-xs">{cond.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        isSelected ? 'text-slate-300 dark:text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {cond.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Intervenció requerida */}
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              Intervenció de taller recomanada
            </label>
            <textarea
              value={interventionNeeded}
              onChange={(e) => setInterventionNeeded(e.target.value)}
              placeholder="Descriu el tractament: neteja selectiva, reencolatge, consolidació estructural, poliment o vernissat..."
              rows={2}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#F4F5F7] dark:bg-slate-800/80 border-0 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white text-xs leading-relaxed font-medium"
            />
          </div>

          {/* Estimació d'hores i cost */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Hores estimades de taller (h)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={estimatedHours}
                onChange={(e) =>
                  setEstimatedHours(e.target.value === '' ? '' : parseFloat(e.target.value))
                }
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F4F5F7] dark:bg-slate-800/80 border-0 text-slate-900 dark:text-white font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white font-medium"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Cost materials estimat (€)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={estimatedCost}
                onChange={(e) =>
                  setEstimatedCost(e.target.value === '' ? '' : parseFloat(e.target.value))
                }
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F4F5F7] dark:bg-slate-800/80 border-0 text-slate-900 dark:text-white font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white font-medium"
              />
            </div>
          </div>

          {/* Desperfectes habituals */}
          <div className="space-y-2.5">
            <label className="font-semibold text-slate-700 dark:text-slate-300 block">
              Desperfectes i patologies
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_DEFECTS.map((defTitle) => {
                const isChecked = defects.some(
                  (d) => d.title.toLowerCase() === defTitle.toLowerCase()
                );
                return (
                  <button
                    key={defTitle}
                    type="button"
                    onClick={() => handleToggleCommonDefect(defTitle)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                      isChecked
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold'
                        : 'bg-[#F4F5F7] dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isChecked ? '✓ ' : '+ '}
                    {defTitle}
                  </button>
                );
              })}
            </div>

            {/* Input per afegir desperfecte personalitzat */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={newDefectInput}
                onChange={(e) => setNewDefectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomDefect();
                  }
                }}
                placeholder="Afegeix una altra patologia específica..."
                className="flex-1 px-4 py-2 rounded-2xl bg-[#F4F5F7] dark:bg-slate-800/80 border-0 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white font-medium"
              />
              <button
                type="button"
                onClick={handleAddCustomDefect}
                className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs cursor-pointer transition-colors"
              >
                Afegir
              </button>
            </div>

            {/* Llista de desperfectes seleccionats */}
            {defects.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {defects.map((def, idx) => (
                  <span
                    key={def.id || idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/80 dark:bg-slate-700/80 text-slate-800 dark:text-slate-200 text-[11px] font-medium"
                  >
                    <span>{def.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDefect(idx)}
                      className="hover:text-rose-600 cursor-pointer font-bold text-xs"
                      aria-label="Treure defecte"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Fotografies de detall */}
          <div className="space-y-3.5 pt-1">
            <div className="flex items-center justify-between">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block text-xs">
                  Fotografies de la peça ({photos.length})
                </label>
                <p className="text-[11px] text-slate-400">
                  Aporta primers plans de l'estat, unions, vetes o desperfectes
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-4 py-2 rounded-2xl bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <Upload className="w-3.5 h-3.5 text-white" />
                <span>{isUploading ? 'Pujant...' : 'Pujar fotos'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleFilesUpload}
                className="hidden"
              />
            </div>

            {/* Dropzone àrea */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={handleDropFiles}
              onClick={() => fileInputRef.current?.click()}
              className={`p-4 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all ${
                isDraggingOver
                  ? 'border-slate-900 bg-slate-100/60 dark:bg-slate-800/80'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 bg-[#F4F5F7]/50 dark:bg-slate-800/30'
              }`}
            >
              <div className="flex flex-col items-center justify-center gap-1.5">
                <Camera className="w-6 h-6 text-slate-400" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Arrossega aquí les fotos de la peça o fes clic per seleccionar-les
                </span>
                <span className="text-[10px] text-slate-400">
                  Suporta càrrega simultània de múltiples imatges (JPEG, PNG, WebP)
                </span>
              </div>
            </div>

            {/* Seleccionar fotos existents del moble */}
            {availableDossierPhotos.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-[#F4F5F7] dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                  O tria entre les fotos ja pujades del moble al Pas 1:
                </span>
                <div className="flex flex-wrap gap-2">
                  {availableDossierPhotos.map((item, pIdx) => {
                    const isAlreadyAdded = photos.some((p) => p.url === item.url);
                    return (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => handleSelectExistingPhoto(item)}
                        className={`relative w-14 h-14 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                          isAlreadyAdded
                            ? 'border-slate-900 ring-2 ring-slate-900/20'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                        title={isAlreadyAdded ? 'Fes clic per treure' : 'Fes clic per afegir'}
                      >
                        <img src={item.url} alt="" className="w-full h-full object-cover" />
                        {isAlreadyAdded && (
                          <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center text-white text-xs font-bold">
                            ✓
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* O enganxar URL */}
            <div className="flex gap-2">
              <input
                type="url"
                value={newPhotoUrl}
                onChange={(e) => setNewPhotoUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPhotoUrl();
                  }
                }}
                placeholder="O enganxa un enllaç de la foto (https://...)"
                className="flex-1 px-4 py-2 rounded-2xl bg-[#F4F5F7] dark:bg-slate-800/80 border-0 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white font-medium"
              />
              <button
                type="button"
                onClick={handleAddPhotoUrl}
                className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Afegir URL</span>
              </button>
            </div>

            {/* Galeria de fotos de la peça */}
            {photos.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                  Fotos associades a aquesta peça:
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {photos.map((ph, idx) => (
                    <div
                      key={ph.id || idx}
                      className="relative w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 group shadow-2xs"
                    >
                      <img src={ph.url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        className="absolute inset-0 bg-rose-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Eliminar foto d'aquesta peça"
                        aria-label="Eliminar foto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              Cancel·lar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-slate-900 hover:bg-black dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 shadow-xs cursor-pointer transition-all"
            >
              {mode === 'add' ? 'Afegir peça' : 'Desar canvis'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
