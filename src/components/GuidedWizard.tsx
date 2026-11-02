import React, { useState, useRef } from 'react';
import {
  Upload,
  Camera,
  Image as ImageIcon,
  Film,
  X,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Euro,
  HelpCircle,
  Tag,
  Hammer,
  Bug,
  Compass,
  Check,
  AlertCircle,
  Layers,
  Star,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { MediaFile, DetectedPieceInfo } from '../types/peritaje.ts';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';
import { optimizeImageForAnalysis } from '../utils/imageOptimizer.ts';

const COMMON_FURNITURE_TYPES = [
  'Còmoda',
  'Aparador',
  'Taula de menjador',
  'Cadira / Butaca',
  'Escriptori / Buró',
  'Vitrina',
  'Tauleta de nit',
  'Banc / Arcó',
  'Consola',
  'Llibreria'
];

const HISTORICAL_MOVEMENTS = [
  { id: 'modernisme-catala', name: 'Modernisme Català (Art Nouveau)' },
  { id: 'art-deco', name: 'Art Déco' },
  { id: 'neoclassic', name: 'Neoclàssic (Carles IV / Ferran VII)' },
  { id: 'rococo', name: 'Rococó / Lluís XV' },
  { id: 'rustic-catala', name: 'Rústic / Popular Català' },
  { id: 'isabeli', name: 'Isabelí / Alfonsí' },
  { id: 'mid-century', name: 'Mid-Century / Disseny anys 50-60' }
];

const COMMON_DEFECTS = [
  { id: 'corc', label: 'Atac de corc / xilòfags (actiu o passat)', icon: Bug },
  { id: 'xapa', label: 'Despreniment o pèrdua de xapa de fusta noble', icon: Hammer },
  { id: 'unions', label: 'Unions o encaixos fluixos (requereix desencolar/encolar)', icon: Hammer },
  { id: 'vernis', label: 'Vernís oxidat, taques d’aigua o repintat no original', icon: Sparkles },
  { id: 'ferratges', label: 'Falta de tiradors, panys o claus originals', icon: Tag },
  { id: 'calaixos', label: 'Calaixos o portes que freguen / desajustats', icon: HelpCircle }
];

interface GuidedWizardProps {
  language: Language;
  furnitureType: string;
  setFurnitureType: (val: string) => void;
  mediaList: MediaFile[];
  setMediaList: React.Dispatch<React.SetStateAction<MediaFile[]>>;
  purchasePrice: number | '';
  setPurchasePrice: (val: number | '') => void;
  perceivedCondition: string;
  setPerceivedCondition: (val: string) => void;
  foundLocation: string;
  setFoundLocation: (val: string) => void;
  userNotes: string;
  setUserNotes: (val: string) => void;
  onStartAnalysis: () => void;
  isAnalyzing: boolean;
  detectedInfo: DetectedPieceInfo | null;
  setDetectedInfo: (info: DetectedPieceInfo | null) => void;
}

export const GuidedWizard: React.FC<GuidedWizardProps> = ({
  language,
  furnitureType,
  setFurnitureType,
  mediaList,
  setMediaList,
  purchasePrice,
  setPurchasePrice,
  perceivedCondition,
  setPerceivedCondition,
  foundLocation,
  setFoundLocation,
  userNotes,
  setUserNotes,
  onStartAnalysis,
  isAnalyzing,
  detectedInfo,
  setDetectedInfo
}) => {
  const t = TRANSLATIONS[language];
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [dragOver, setDragOver] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [selectedStyleMovement, setSelectedStyleMovement] = useState<string>('');
  const [selectedDefects, setSelectedDefects] = useState<string[]>([]);
  const [userDoubts, setUserDoubts] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const detailFileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const videoPlayerRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Handle files with automatic canvas compression & instant detection
  const handleFiles = async (files: FileList | null, isDetail = false) => {
    if (!files || files.length === 0) return;

    setIsOptimizing(true);
    const newMediaItems: MediaFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (file.type.startsWith('image/')) {
        try {
          const optimized = await optimizeImageForAnalysis(file);
          const newMedia: MediaFile = {
            id: `img-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
            url: optimized.dataUrl,
            data: optimized.dataUrl,
            mimeType: optimized.mimeType,
            name: file.name,
            size: optimized.sizeBytes,
            label: isDetail
              ? 'Detall de peça / desperfecte'
              : mediaList.length + newMediaItems.length === 0
              ? 'Vista general frontal'
              : 'Vista del moble'
          };
          newMediaItems.push(newMedia);
        } catch (err) {
          console.error('Error optimizing image:', err);
        }
      } else if (file.type.startsWith('video/')) {
        setVideoUrl(URL.createObjectURL(file));
      }
    }

    setIsOptimizing(false);

    if (newMediaItems.length > 0) {
      setMediaList((prev) => [...prev, ...newMediaItems]);

      // If we don't have detectedInfo yet and it's a general photo, run auto-detection!
      if (!detectedInfo && !isDetail) {
        runAutoDetection(newMediaItems[0]);
      }
    }
  };

  const runAutoDetection = async (firstImage: MediaFile) => {
    setIsDetecting(true);
    try {
      const res = await fetch('/api/peritaje/quick-detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: {
            data: firstImage.data,
            mimeType: firstImage.mimeType
          },
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.detected) {
          setDetectedInfo(data.detected);
          if (!furnitureType && data.detected.category) {
            setFurnitureType(data.detected.category);
          }
          if (data.detected.periodHint && !selectedStyleMovement) {
            setSelectedStyleMovement(data.detected.periodHint);
          }
        }
      }
    } catch (e) {
      console.warn('Auto-detection error:', e);
    } finally {
      setIsDetecting(false);
    }
  };

  const removeMedia = (id: string) => {
    setMediaList((prev) => {
      const remaining = prev.filter((m) => m.id !== id);
      if (remaining.length === 0) {
        setDetectedInfo(null);
      }
      return remaining;
    });
  };

  const setMainMedia = (index: number) => {
    if (index === 0) return;
    setMediaList((prev) => {
      if (index >= prev.length) return prev;
      const list = [...prev];
      const [item] = list.splice(index, 1);
      return [item, ...list];
    });
  };

  const moveMedia = (index: number, direction: 'prev' | 'next') => {
    const targetIdx = direction === 'prev' ? index - 1 : index + 1;
    setMediaList((prev) => {
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const list = [...prev];
      const temp = list[index];
      list[index] = list[targetIdx];
      list[targetIdx] = temp;
      return list;
    });
  };

  const [draggedPhotoIndex, setDraggedPhotoIndex] = useState<number | null>(null);

  const handleDragStart = (idx: number) => {
    setDraggedPhotoIndex(idx);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropPhoto = (idx: number) => {
    if (draggedPhotoIndex === null || draggedPhotoIndex === idx) return;
    setMediaList((prev) => {
      const list = [...prev];
      const [item] = list.splice(draggedPhotoIndex, 1);
      list.splice(idx, 0, item);
      return list;
    });
    setDraggedPhotoIndex(null);
  };

  const captureVideoFrame = () => {
    const video = videoPlayerRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = Math.min(1280, video.videoWidth || 1280);
    canvas.height = Math.round((canvas.width * (video.videoHeight || 720)) / (video.videoWidth || 1280));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    const seconds = Math.floor(video.currentTime);
    const timeFormatted = `${Math.floor(seconds / 60)}:${seconds % 60 < 10 ? '0' : ''}${seconds % 60}`;

    const newMedia: MediaFile = {
      id: `frame-${Date.now()}`,
      url: dataUrl,
      data: dataUrl,
      mimeType: 'image/jpeg',
      name: `Fotograma (${timeFormatted})`,
      size: dataUrl.length,
      label: `Detall vídeo [${timeFormatted}]`,
      isVideo: true,
      timestamp: timeFormatted
    };

    setMediaList((prev) => [...prev, newMedia]);
  };

  const toggleDefect = (defectId: string) => {
    setSelectedDefects((prev) =>
      prev.includes(defectId) ? prev.filter((d) => d !== defectId) : [...prev, defectId]
    );
  };

  // Compile full user notes including defects and doubts before launch
  const handleLaunchProject = () => {
    const defectLabels = selectedDefects
      .map((id) => COMMON_DEFECTS.find((d) => d.id === id)?.label)
      .filter(Boolean);

    const fullNotesParts: string[] = [];
    if (userNotes.trim()) fullNotesParts.push(userNotes.trim());
    if (selectedStyleMovement) fullNotesParts.push(`Estil / Corrent indicat: ${selectedStyleMovement}`);
    if (defectLabels.length > 0) fullNotesParts.push(`Desperfectes detectats pel taller: ${defectLabels.join('; ')}`);
    if (userDoubts.trim()) fullNotesParts.push(`Dubtes d'inspecció: ${userDoubts.trim()}`);

    setUserNotes(fullNotesParts.join('\n\n'));
    onStartAnalysis();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Step Buttons (independents, sense enumeració ni barra contenidora) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900 dark:bg-white"></span>
            <span>Nou projecte de taller</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
            {currentStep === 1
              ? 'Tipus de moble, fotografies i identificació d’estils'
              : 'Peces, desperfectes, estat i dubtes'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentStep(1)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              currentStep === 1
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            Moble, fotos i estils
          </button>

          <button
            type="button"
            onClick={() => mediaList.length > 0 && setCurrentStep(2)}
            disabled={mediaList.length === 0}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              currentStep === 2
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
                : mediaList.length > 0
                ? 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                : 'bg-slate-100 text-slate-400 dark:bg-slate-800/40 dark:text-slate-600 border-slate-200 dark:border-slate-800 cursor-not-allowed opacity-60'
            }`}
          >
            Detalls, estat i dubtes
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* STEP 1: PAS 0 (TIPUS DE MOBLE) + PAS 1 (FOTOS I IDENTIFICACIÓ D'ESTILS) */}
      {/* ===================================================================== */}
      {currentStep === 1 && (
        <div className="space-y-6">
          {/* INTRODUCCIÓ DE TIPUS DE MOBLE */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs border border-slate-200 dark:border-slate-700">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Tipus de moble
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Selecciona la tipologia o escriu-la lliurement per calcular les mètriques d'hores de taller
                </p>
              </div>
            </div>

            {/* Quick chips */}
            <div className="flex flex-wrap gap-2 pt-1">
              {COMMON_FURNITURE_TYPES.map((type) => {
                const isSelected = furnitureType.toLowerCase() === type.toLowerCase();
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFurnitureType(type)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>

            {/* Free text input */}
            <div className="pt-1">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                O indica un subtipus o descripció específica
              </label>
              <input
                type="text"
                value={furnitureType}
                onChange={(e) => setFurnitureType(e.target.value)}
                placeholder="Ex: Còmoda mallorquina de 3 calaixos, Taula tocinera amb calaix central..."
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400/20"
              />
            </div>
          </div>

          {/* INTRODUCCIÓ DE FOTOS I IDENTIFICACIÓ D'ESTILS */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs border border-slate-200 dark:border-slate-700">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Fotos generals i identificació d’estils
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aporta fotografies generals de la peça. L'assistent identificarà automàticament l'estil, època i fustes
                </p>
              </div>
            </div>

            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFiles(e.dataTransfer.files, false);
              }}
              className={`border-2 border-dashed rounded-3xl p-8 sm:p-10 text-center transition-all ${
                dragOver
                  ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="max-w-md mx-auto space-y-3.5">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/60 dark:border-amber-900/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <Upload className="w-6 h-6" />
                </div>

                <div className="space-y-1">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Arrossega les fotos generals aquí
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    O selecciona des del teu ordinador o mòbil
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-amber-500 hover:bg-slate-800 dark:hover:bg-amber-600 text-white dark:text-slate-950 text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Seleccionar fotos</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    <Film className="w-4 h-4 text-slate-500" />
                    <span>Vídeo d'inspecció</span>
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files, false)}
                />

                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      handleFiles(e.target.files, false);
                    }
                  }}
                />

                <p className="text-[11px] text-slate-400">
                  Les imatges s'optimitzen automàticament sense pèrdua de detall per a una anàlisi ultraràpida.
                </p>
              </div>
            </div>

            {/* Optimizing notice */}
            {isOptimizing && (
              <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-2xl text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2.5">
                <div className="w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Processant i optimitzant les fotografies...</span>
              </div>
            )}

            {/* Video preview & capture if video loaded */}
            {videoUrl && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                    <Film className="w-4 h-4 text-amber-500" />
                    <span>Vídeo d'inspecció carregat</span>
                  </span>
                  <button
                    onClick={() => setVideoUrl(null)}
                    className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
                    <video
                      ref={videoPlayerRef}
                      src={videoUrl}
                      controls
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Atura el vídeo en qualsevol detall interessant (unions, calaix, herratges) i prem el botó per afegir-lo com a foto del projecte:
                    </p>
                    <button
                      type="button"
                      onClick={captureVideoFrame}
                      className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Capturar aquest fotograma</span>
                    </button>
                  </div>
                </div>
                <canvas ref={canvasRef} className="hidden" />
              </div>
            )}

            {/* INSTANT AUTO-DETECTION BADGE / CARD */}
            {(isDetecting || detectedInfo) && (
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl space-y-3 shadow-2xs transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold">
                      {isDetecting ? 'Identificant estil i corrents decoratius...' : 'Estil i època identificats'}
                    </span>
                  </div>
                  {detectedInfo && (
                    <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                      {detectedInfo.confidence}% fiabilitat
                    </span>
                  )}
                </div>

                {isDetecting ? (
                  <div className="flex items-center gap-2.5 text-xs text-slate-500 py-1">
                    <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                    <span>Reconeixent estil històric, fusta noble i proporcions...</span>
                  </div>
                ) : detectedInfo ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {detectedInfo.name}
                      </h4>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {detectedInfo.periodHint}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {detectedInfo.keyFeatures?.map((f, i) => (
                        <span
                          key={i}
                          className="text-[11px] px-2.5 py-0.5 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                        >
                          ✓ {f}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {/* MANUAL STYLE MOVEMENT SELECTOR */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                Corrent decoratiu o estil principal:
              </label>
              <div className="flex flex-wrap gap-2">
                {HISTORICAL_MOVEMENTS.map((mov) => {
                  const isSelected = selectedStyleMovement.toLowerCase().includes(mov.name.toLowerCase()) ||
                    selectedStyleMovement.toLowerCase().includes(mov.id.toLowerCase());
                  return (
                    <button
                      key={mov.id}
                      type="button"
                      onClick={() => setSelectedStyleMovement(mov.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 text-white font-bold dark:bg-white dark:text-slate-900 shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {mov.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Thumbnails of loaded photos */}
            {mediaList.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Fotos carregades ({mediaList.length})
                      </span>
                      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                        (La foto #1 és la portada principal)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Arrossega les imatges o prem les fletxes per ordenar-les al teu gust
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs text-amber-600 dark:text-amber-400 hover:underline font-bold cursor-pointer"
                  >
                    + Afegir més fotografies
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {mediaList.map((item, idx) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={handleDragOver}
                      onDrop={() => handleDropPhoto(idx)}
                      className={`relative group bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden border transition-all aspect-square shadow-2xs flex flex-col justify-between cursor-move ${
                        idx === 0
                          ? 'border-amber-500 ring-2 ring-amber-500/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />

                      {/* Header overlay: Principal badge or order number */}
                      <div className="absolute top-1.5 left-1.5 flex items-center gap-1 z-10">
                        {idx === 0 ? (
                          <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[10px] shadow-xs flex items-center gap-1">
                            <Star className="w-2.5 h-2.5 fill-slate-950" />
                            <span>Principal</span>
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded-md bg-black/70 text-white font-mono text-[10px]">
                            #{idx + 1}
                          </span>
                        )}
                      </div>

                      {/* Delete button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeMedia(item.id);
                        }}
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center text-[10px] transition-colors cursor-pointer z-10"
                        title="Eliminar foto"
                      >
                        <X className="w-3 h-3" />
                      </button>

                      {/* Bottom action controls for reordering and setting main */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-1.5 flex items-center justify-between gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity z-10">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveMedia(idx, 'prev');
                            }}
                            disabled={idx === 0}
                            className="w-5 h-5 rounded-md bg-white/20 hover:bg-white/40 disabled:opacity-20 disabled:pointer-events-none text-white flex items-center justify-center cursor-pointer transition-colors"
                            title="Moure a l'esquerra"
                          >
                            <ChevronLeft className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveMedia(idx, 'next');
                            }}
                            disabled={idx === mediaList.length - 1}
                            className="w-5 h-5 rounded-md bg-white/20 hover:bg-white/40 disabled:opacity-20 disabled:pointer-events-none text-white flex items-center justify-center cursor-pointer transition-colors"
                            title="Moure a la dreta"
                          >
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>

                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMainMedia(idx);
                            }}
                            className="px-1.5 py-0.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[9px] flex items-center gap-0.5 cursor-pointer shadow-xs"
                            title="Definir com a foto principal"
                          >
                            <Star className="w-2.5 h-2.5" />
                            <span>Fer 1a</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Continue to Step 2 Button */}
            <div className="pt-4 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                disabled={mediaList.length === 0}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all shadow-xs cursor-pointer ${
                  mediaList.length > 0
                    ? 'bg-slate-900 dark:bg-amber-500 hover:bg-slate-800 dark:hover:bg-amber-600 text-white dark:text-slate-950'
                    : 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600 cursor-not-allowed'
                }`}
              >
                <span>Continuar a Peces, Desperfectes i Dubtes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STEP 2: PAS 2 (PECES, DESPERFECTES, ESTAT I DUBTES)                    */}
      {/* ===================================================================== */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs border border-slate-200 dark:border-slate-700">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Peces de detall, desperfectes i estat de conservació
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Aporta fotos de detalls de peces (calaixos, unions, herratges) i indica les patologies observades
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Tornar al Pas 1</span>
              </button>
            </div>

            {/* DETAIL PHOTOS SECTION */}
            <div className="space-y-3 p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white">
                    Fotos de detall de peces (opcional)
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Calaixos, unions en cua d'oreneta, tiradors, pètina, cantonades o forats de corc
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => detailFileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold shadow-2xs hover:bg-slate-50 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>+ Afegir foto de detall</span>
                </button>
              </div>

              <input
                ref={detailFileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files, true)}
              />

              {mediaList.filter((m) => m.label?.toLowerCase().includes('detall')).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {mediaList
                    .filter((m) => m.label?.toLowerCase().includes('detall'))
                    .map((item) => (
                      <div
                        key={item.id}
                        className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 group"
                      >
                        <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeMedia(item.id)}
                          className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/70 text-white flex items-center justify-center text-[8px] hover:bg-rose-600"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* DESPERFECTES I PATOLOGIES */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                Desperfectes i patologies visibles (marca totes les que apliquin):
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COMMON_DEFECTS.map((defect) => {
                  const isChecked = selectedDefects.includes(defect.id);
                  const Icon = defect.icon;
                  return (
                    <button
                      key={defect.id}
                      type="button"
                      onClick={() => toggleDefect(defect.id)}
                      className={`p-3 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 dark:border-white shadow-xs'
                          : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isChecked
                            ? 'bg-white/20 text-white dark:bg-slate-900/20 dark:text-slate-900 font-bold'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-400'
                        }`}
                      >
                        {isChecked ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Icon className="w-3 h-3" />}
                      </div>
                      <span className="text-xs font-medium leading-snug">{defect.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ESTAT GENERAL */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                Estat de conservació general
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'mint', label: 'Impecable', desc: 'Sense defectes estructurals' },
                  { id: 'good', label: 'Bo / Estable', desc: 'Desgast normal d’ús' },
                  { id: 'worn', label: 'Desgastat', desc: 'Cal intervenció de taller' },
                  { id: 'damaged', label: 'Danyat / Incomplet', desc: 'Restauració profunda' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPerceivedCondition(item.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      perceivedCondition === item.id
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 dark:border-white shadow-xs'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] opacity-75 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* DUBTES DE TALLER I OBSERVACIONS D'INSPECCIÓ */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                Dubtes d’inspecció o observacions del moble
              </label>
              <textarea
                value={userDoubts}
                onChange={(e) => setUserDoubts(e.target.value)}
                placeholder="Ex: Tinc dubtes sobre si la fusta del sobre és noguera massissa o xapat; m’agradaria saber si convé decapar o només netejar i nodrir a la cera..."
                rows={3}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </div>

            {/* DADES D'ADQUISICIÓ (PREU I PROCEDÈNCIA) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                  Preu de compra / cost d’adquisició (€)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="0"
                    className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                  <Euro className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                  Lloc / canal d’origen
                </label>
                <select
                  value={foundLocation}
                  onChange={(e) => setFoundLocation(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                >
                  <option value="wallapop">Wallapop / Plataforma particular</option>
                  <option value="mercat">Mercat dels Encants / Brocanter</option>
                  <option value="anticuari">Antiquari / Botiga vintage</option>
                  <option value="herencia">Herència / Moble familiar</option>
                  <option value="buidatge">Buidatge de pis / Oportunitat</option>
                  <option value="altres">Altres procedències</option>
                </select>
              </div>
            </div>

            {/* BOTÓ FINAL: CREAR PROJECTE I AVALUAR */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Es generarà el diagnòstic clínic, les mètriques d'hores de taller i el kit de venda per a particulars.
              </div>

              <button
                type="button"
                onClick={handleLaunchProject}
                disabled={isAnalyzing}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-slate-900 dark:bg-amber-500 hover:bg-black dark:hover:bg-amber-600 text-white dark:text-slate-950 font-bold text-sm rounded-2xl shadow-lg transition-all hover:scale-102 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Crear projecte i obrir fitxa de taller</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
