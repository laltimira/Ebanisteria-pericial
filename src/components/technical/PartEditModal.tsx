import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Camera, ShieldAlert } from 'lucide-react';
import { FurniturePartAssessment, PartDefect } from '../../types/peritaje.ts';

interface PartEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'add' | 'edit';
  initialPart?: Partial<FurniturePartAssessment> | null;
  onSavePart: (part: FurniturePartAssessment) => void;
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
  { value: 'damaged', label: 'Danys estructurals o d\'acabat', desc: 'Requereix intervenció directa' },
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

  const handleAddPhoto = () => {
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

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleToggleCommonDefect = (defectTitle: string) => {
    setDefects((prev) => {
      const exists = prev.some((d) => d.title.toLowerCase() === defectTitle.toLowerCase());
      if (exists) {
        return prev.filter((d) => d.title.toLowerCase() !== defectTitle.toLowerCase());
      } else {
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
      id: initialPart?.id || `part-${Date.now()}`,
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
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
              {mode === 'add' ? 'Afegir peça al moble' : 'Modificar peça'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Fitxa individual de components, patologies i intervenció de taller
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] dark:bg-slate-800 border-0 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white text-xs font-medium"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] dark:bg-slate-800 border-0 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white text-xs font-medium cursor-pointer"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CONDITIONS.map((cond) => {
                const isSelected = condition === cond.value;
                return (
                  <button
                    key={cond.value}
                    type="button"
                    onClick={() => setCondition(cond.value as any)}
                    className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-[#F4F6F9]/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-semibold text-xs">{cond.label}</div>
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
              placeholder="Descriu el tractament: neteja, reencolatge, consolidació, poliment o vernissat..."
              rows={2}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] dark:bg-slate-800 border-0 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white text-xs leading-relaxed"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] dark:bg-slate-800 border-0 text-slate-900 dark:text-white font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Cost estimat (€)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={estimatedCost}
                onChange={(e) =>
                  setEstimatedCost(e.target.value === '' ? '' : parseFloat(e.target.value))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] dark:bg-slate-800 border-0 text-slate-900 dark:text-white font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
              />
            </div>
          </div>

          {/* Desperfectes habituals */}
          <div className="space-y-2">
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
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                      isChecked
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                        : 'bg-[#F4F6F9] dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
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
                placeholder="Afegeix una altra patologia..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-[#F4F6F9] dark:bg-slate-800 border-0 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
              />
              <button
                type="button"
                onClick={handleAddCustomDefect}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs cursor-pointer transition-colors"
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
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px]"
                  >
                    <span>{def.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDefect(idx)}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Fotografies de detall */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-700 dark:text-slate-300 block">
              Fotografies de detall de la peça (URL)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={newPhotoUrl}
                onChange={(e) => setNewPhotoUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPhoto();
                  }
                }}
                placeholder="https://... o enllaç de la foto"
                className="flex-1 px-3 py-2 rounded-xl bg-[#F4F6F9] dark:bg-slate-800 border-0 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
              />
              <button
                type="button"
                onClick={handleAddPhoto}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Afegir foto</span>
              </button>
            </div>

            {photos.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {photos.map((ph, idx) => (
                  <div
                    key={ph.id || idx}
                    className="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 group"
                  >
                    <img src={ph.url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      className="absolute inset-0 bg-rose-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Eliminar foto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer buttons */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              Cancel·lar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-black dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 shadow-xs cursor-pointer transition-colors"
            >
              {mode === 'add' ? 'Afegir peça' : 'Desar canvis'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
