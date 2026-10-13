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
  Euro,
  HelpCircle,
  Scissors,
  Check
} from 'lucide-react';
import { MediaFile, DetectedPieceInfo } from '../types/peritaje.ts';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';
import { optimizeImageForAnalysis } from '../utils/imageOptimizer.ts';

interface GuidedWizardProps {
  language: Language;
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
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const videoPlayerRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Handle files with automatic canvas compression & instant detection
  const handleFiles = async (files: FileList | null) => {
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
            label: mediaList.length + newMediaItems.length === 0 ? 'Vista general' : 'Detall de la peça'
          };
          newMediaItems.push(newMedia);
        } catch (err) {
          console.error('Error optimizing image:', err);
        }
      } else if (file.type.startsWith('video/')) {
        setVideoFile(file);
        setVideoUrl(URL.createObjectURL(file));
      }
    }

    setIsOptimizing(false);

    if (newMediaItems.length > 0) {
      setMediaList((prev) => [...prev, ...newMediaItems]);

      // If we don't have detectedInfo yet, run auto-detection on the first image!
      if (!detectedInfo) {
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
      label: `Fotograma de vídeo [${timeFormatted}]`,
      isVideo: true,
      timestamp: timeFormatted
    };

    setMediaList((prev) => [...prev, newMedia]);
    if (!detectedInfo) {
      runAutoDetection(newMedia);
    }
  };

  return (
    <div className="space-y-6">
      {/* Wizard Progress Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentStep(1)}
            className={`flex items-center gap-2 text-xs sm:text-sm font-semibold pb-1 transition-all ${
              currentStep === 1
                ? 'text-slate-900 border-b-2 border-slate-900 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                mediaList.length > 0
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {mediaList.length > 0 ? <Check className="w-3 h-3" /> : '1'}
            </span>
            <span>{t.step1Title}</span>
          </button>

          <span className="text-slate-300">/</span>

          <button
            onClick={() => mediaList.length > 0 && setCurrentStep(2)}
            disabled={mediaList.length === 0}
            className={`flex items-center gap-2 text-xs sm:text-sm font-semibold pb-1 transition-all ${
              currentStep === 2
                ? 'text-slate-900 border-b-2 border-slate-900 font-bold'
                : mediaList.length > 0
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-300 cursor-not-allowed'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs">
              2
            </span>
            <span>{t.step2Title}</span>
          </button>
        </div>

        {mediaList.length > 0 && currentStep === 1 && (
          <button
            onClick={() => setCurrentStep(2)}
            className="flex items-center gap-1 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-colors"
          >
            <span>Següent pas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* STEP 1: UPLOAD & AUTO-DETECTION */}
      {currentStep === 1 && (
        <div className="space-y-6">
          {/* Minimalist White Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-all bg-white shadow-xs ${
              dragOver
                ? 'border-amber-500 bg-amber-50/50'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
            }`}
          >
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600">
                <Upload className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  {t.dropzoneTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  {t.dropzoneSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium rounded-xl transition-all shadow-xs"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{t.btnSelectPhotos}</span>
                </button>

                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium rounded-xl transition-all shadow-xs"
                >
                  <Film className="w-4 h-4 text-slate-600" />
                  <span>{t.btnSelectVideo}</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />

              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleFiles(e.target.files);
                  }
                }}
              />

              <p className="text-[11px] text-slate-400 pt-1">
                {t.dropzoneHelp} (les fotos es redimensionen automàticament sense pèrdua de detall)
              </p>
            </div>
          </div>

          {/* Optimizing notice */}
          {isOptimizing && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
              <div className="w-3.5 h-3.5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Processant i optimitzant les fotografies per a una càrrega instantània...</span>
            </div>
          )}

          {/* INSTANT AUTO-DETECTION BADGE / CARD */}
          {(isDetecting || detectedInfo) && (
            <div className="p-5 bg-white border border-emerald-200 rounded-2xl shadow-xs space-y-3 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-700">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {isDetecting ? t.detectingPiece : t.detectedTitle}
                  </span>
                </div>
                {detectedInfo && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {detectedInfo.confidence}% {t.detectedConfidence}
                  </span>
                )}
              </div>

              {isDetecting ? (
                <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                  <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                  <span>Reconeixent estil, fusta i tipologia a partir de les fotos...</span>
                </div>
              ) : detectedInfo ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h4 className="text-lg font-bold text-slate-900">
                      {detectedInfo.name}
                    </h4>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {detectedInfo.periodHint}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      ({detectedInfo.category})
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {detectedInfo.keyFeatures?.map((f, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600"
                      >
                        ✓ {f}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Video preview & capture if video loaded */}
          {videoUrl && (
            <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-amber-500" />
                  <span>Vídeo d'inspecció carregat</span>
                </span>
                <button
                  onClick={() => setVideoUrl(null)}
                  className="text-xs text-slate-400 hover:text-slate-600"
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
                  <p className="text-xs text-slate-500">
                    Atura el vídeo en qualsevol detall interessant (unions, calaix, herratges) i prem el botó per afegir-lo a l'anàlisi:
                  </p>
                  <button
                    type="button"
                    onClick={captureVideoFrame}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-medium transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Capturar aquest fotograma</span>
                  </button>
                </div>
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}

          {/* Thumbnails of loaded photos */}
          {mediaList.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Fotos preparades per avaluar ({mediaList.length})
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-amber-600 hover:text-amber-700 font-medium"
                >
                  + Afegir més fotos
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {mediaList.map((item, idx) => (
                  <div
                    key={item.id}
                    className="relative group bg-slate-100 rounded-xl overflow-hidden border border-slate-200 aspect-square shadow-2xs"
                  >
                    <img
                      src={item.url}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/60 text-[9px] text-white font-mono">
                      #{idx + 1}
                    </div>
                    <button
                      onClick={() => removeMedia(item.id)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center text-[10px] transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Continue to Step 2 Button */}
              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-sm"
                >
                  <span>Continuar a Dades de Compra</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: GUIDED INVESTMENT INFORMATION */}
      {currentStep === 2 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="space-y-1 pb-4 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">
              {t.step2Title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              {t.step2Subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Purchase price input */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide">
                {t.purchasePriceLabel}
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder={t.purchasePricePlaceholder}
                  value={purchasePrice}
                  onChange={(e) =>
                    setPurchasePrice(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white"
                />
                <span className="absolute right-3.5 top-2.5 text-sm font-bold text-slate-400">
                  €
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {t.purchasePriceHelp}
              </p>
            </div>

            {/* Where did you find it? */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide">
                {t.locationLabel}
              </label>
              <select
                value={foundLocation}
                onChange={(e) => setFoundLocation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white"
              >
                <option value="wallapop">{t.locationOptions.wallapop}</option>
                <option value="fleaMarket">{t.locationOptions.fleaMarket}</option>
                <option value="auction">{t.locationOptions.auction}</option>
                <option value="estate">{t.locationOptions.estate}</option>
                <option value="other">{t.locationOptions.other}</option>
              </select>
            </div>

            {/* Condition pills */}
            <div className="md:col-span-2 space-y-2">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide">
                {t.conditionLabel}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: 'excellent', text: t.conditionOptions.excellent },
                  { id: 'good', text: t.conditionOptions.good },
                  { id: 'fair', text: t.conditionOptions.fair },
                  { id: 'heavy', text: t.conditionOptions.heavy }
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setPerceivedCondition(opt.id)}
                    className={`text-left p-3 rounded-xl border text-xs transition-all ${
                      perceivedCondition === opt.id
                        ? 'border-slate-900 bg-slate-900 text-white font-medium shadow-xs'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>

            {/* Specific questions / doubts */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide">
                {t.notesLabel}
              </label>
              <input
                type="text"
                placeholder={t.notesPlaceholder}
                value={userNotes}
                onChange={(e) => setUserNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              ← Tornar a les fotografies
            </button>

            <button
              type="button"
              disabled={isAnalyzing || mediaList.length === 0}
              onClick={onStartAnalysis}
              className="w-full sm:w-auto px-7 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{t.btnAnalyzing}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.btnAnalyzeViability}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
