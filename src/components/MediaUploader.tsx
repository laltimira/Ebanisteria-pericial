import React, { useState, useRef } from 'react';
import { Upload, Film, Image as ImageIcon, X, Video, Camera, Info, Tag, Sliders, Scissors, CheckCircle2, Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { MediaFile } from '../types/peritaje.ts';

const ANGLE_PRESETS = [
  'Vista general frontal',
  "Encaixos (cua d'oreneta / espiga)",
  'Ferratges / tiradors / panys',
  'Ramera o fons del moble',
  'Interior de calaix / guies',
  'Tapa superior / sobre / marbre',
  'Potes / faldó / desgast natural',
  'Segell o marca de fuster',
  'Estat (corc / esquerdes / vernís)'
];

interface MediaUploaderProps {
  mediaList: MediaFile[];
  setMediaList: React.Dispatch<React.SetStateAction<MediaFile[]>>;
  dimensions: { height: string; width: string; depth: string };
  setDimensions: React.Dispatch<React.SetStateAction<{ height: string; width: string; depth: string }>>;
  knownOrigin: string;
  setKnownOrigin: (val: string) => void;
  userNotes: string;
  setUserNotes: (val: string) => void;
  onStartAnalysis: () => void;
  isAnalyzing: boolean;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  mediaList,
  setMediaList,
  dimensions,
  setDimensions,
  knownOrigin,
  setKnownOrigin,
  userNotes,
  setUserNotes,
  onStartAnalysis,
  isAnalyzing
}) => {
  const [dragOver, setDragOver] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isExtractingFrames, setIsExtractingFrames] = useState(false);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const videoPlayerRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target?.result as string;
          const newMedia: MediaFile = {
            id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            url: base64,
            data: base64,
            mimeType: file.type,
            name: file.name,
            size: file.size,
            label: mediaList.length === 0 ? 'Vista general frontal' : 'Detalle de construcción'
          };
          setMediaList((prev) => [...prev, newMedia]);
        };
        reader.readAsDataURL(file);
      } else if (file.type.startsWith('video/')) {
        handleVideoSelected(file);
      }
    });
  };

  const handleVideoSelected = (file: File) => {
    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
  };

  // Capture current video frame
  const captureCurrentFrame = (label = 'Fotograma de inspección en vídeo') => {
    const video = videoPlayerRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64 = canvas.toDataURL('image/jpeg', 0.88);
    const seconds = Math.floor(video.currentTime);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const timeFormatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

    const newMedia: MediaFile = {
      id: `frame-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      url: base64,
      data: base64,
      mimeType: 'image/jpeg',
      name: `Fotograma (${timeFormatted}) - ${videoFile?.name || 'video.mp4'}`,
      size: base64.length,
      label: `${label} [${timeFormatted}]`,
      isVideo: true,
      timestamp: timeFormatted
    };

    setMediaList((prev) => [...prev, newMedia]);
  };

  // Auto extract keyframes (e.g. 4 equidistant points across video)
  const autoExtractKeyframes = async () => {
    const video = videoPlayerRef.current;
    if (!video || !videoDuration) return;

    setIsExtractingFrames(true);
    const timestamps = [
      videoDuration * 0.15,
      videoDuration * 0.40,
      videoDuration * 0.65,
      videoDuration * 0.90
    ];

    const labels = [
      'Vista panorámica en vídeo',
      'Detalle frontal y herrajes en vídeo',
      'Lateral / ensamble en vídeo',
      'Trasera o zona inferior en vídeo'
    ];

    for (let i = 0; i < timestamps.length; i++) {
      const targetTime = timestamps[i];
      video.currentTime = targetTime;
      // Wait for seeked event
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
      });

      captureCurrentFrame(labels[i]);
    }

    setIsExtractingFrames(false);
  };

  const removeMedia = (id: string) => {
    setMediaList((prev) => prev.filter((m) => m.id !== id));
  };

  const updateLabel = (id: string, label: string) => {
    setMediaList((prev) =>
      prev.map((m) => (m.id === id ? { ...m, label } : m))
    );
  };

  const setAsMainPhoto = (index: number) => {
    if (index === 0) return;
    setMediaList((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      return [item, ...copy];
    });
  };

  const moveMedia = (index: number, direction: 'prev' | 'next') => {
    const targetIndex = direction === 'prev' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= mediaList.length) return;
    setMediaList((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  return (
    <div className="space-y-6">
      {/* Upload Zone */}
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
        className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all ${
          dragOver
            ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20'
            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
        }`}
      >
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Upload className="w-6 h-6" />
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Afegeix fotos o un vídeo del teu moble
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Arrossega fotos del conjunt, dels detalls (encaixos, tiradors, veta de la fusta) o un vídeo curt mostrant el moble.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Pujar fotos</span>
            </button>

            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-semibold transition-all shadow-xs cursor-pointer"
            >
              <Film className="w-4 h-4" />
              <span>Pujar vídeo</span>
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
                handleVideoSelected(e.target.files[0]);
              }
            }}
          />

          <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-1">
            <Info className="w-3.5 h-3.5" />
            <span>Formats acceptats: JPG, PNG, WEBP, MP4, MOV, WEBM</span>
          </div>
        </div>
      </div>

      {/* Video Inspector & Keyframe Extractor Modal / Box if video loaded */}
      {videoUrl && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-amber-500" />
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Extractor d'imatges i detalls del moble
              </h4>
            </div>
            <button
              onClick={() => {
                setVideoFile(null);
                setVideoUrl(null);
              }}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 aspect-video">
              <video
                ref={videoPlayerRef}
                src={videoUrl}
                controls
                className="w-full h-full object-contain"
                onLoadedMetadata={(e) => {
                  const target = e.target as HTMLVideoElement;
                  setVideoDuration(target.duration);
                }}
                onTimeUpdate={(e) => {
                  const target = e.target as HTMLVideoElement;
                  setVideoCurrentTime(target.currentTime);
                }}
              />
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Pots capturar fotogrames del vídeo per analitzar detalls clau del moble: el tipus d'encaix, la fusta, els tiradors o l'estat del vernís.
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => captureCurrentFrame()}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-200 font-semibold transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                  <span>Capturar fotograma actual</span>
                </button>

                <button
                  type="button"
                  onClick={autoExtractKeyframes}
                  disabled={isExtractingFrames}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-700 dark:text-amber-300 font-bold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>
                    {isExtractingFrames ? 'Extraient fotogrames...' : 'Extracció automàtica (4 fotos)'}
                  </span>
                </button>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 font-mono">
                <span>Vídeo: {videoFile?.name} | Durada: {Math.floor(videoDuration)}s | Actual: {Math.floor(videoCurrentTime)}s</span>
              </div>
            </div>
          </div>
          {/* Hidden canvas for extraction */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      {/* Media Evidence Gallery & Categorization */}
      {mediaList.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-amber-500" />
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Imatges preparades del moble ({mediaList.length})
              </h4>
            </div>
            <span className="text-xs text-slate-400">
              Indica la zona del moble per ajudar a la guia
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {mediaList.map((item, idx) => (
              <div
                key={item.id}
                className={`group relative bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden flex flex-col transition-all shadow-2xs ${
                  idx === 0
                    ? 'border-amber-400 dark:border-amber-600 ring-2 ring-amber-400/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={item.url}
                    alt={item.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-[10px] text-white font-mono">
                      #{idx + 1} {item.isVideo ? '• VÍDEO' : ''}
                    </span>
                    {idx === 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-bold text-[10px] flex items-center gap-1 shadow-xs">
                        <Star className="w-3 h-3 fill-slate-950" />
                        <span>Principal</span>
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => removeMedia(item.id)}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-900/70 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="Eliminar imatge"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Part del moble / Detall
                    </label>
                    <select
                      value={item.label}
                      onChange={(e) => updateLabel(item.id, e.target.value)}
                      className="w-full mt-1 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500"
                    >
                      {ANGLE_PRESETS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                      <option value="Altre detall rellevant">Altre detall rellevant</option>
                    </select>
                  </div>

                  {/* Ordering & Main Photo controls */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1">
                    {idx !== 0 ? (
                      <button
                        type="button"
                        onClick={() => setAsMainPhoto(idx)}
                        className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        title="Fer aquesta foto la portada principal del moble"
                      >
                        <Star className="w-3 h-3" />
                        <span>Fer principal</span>
                      </button>
                    ) : (
                      <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Portada</span>
                      </span>
                    )}

                    <div className="flex items-center gap-1 ml-auto">
                      <button
                        type="button"
                        onClick={() => moveMedia(idx, 'prev')}
                        disabled={idx === 0}
                        className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-slate-600 dark:text-slate-300 cursor-pointer"
                        title="Moure cap a l'esquerra"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveMedia(idx, 'next')}
                        disabled={idx === mediaList.length - 1}
                        className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-slate-600 dark:text-slate-300 cursor-pointer"
                        title="Moure cap a la dreta"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Context, Dimensions and Historical Provenance */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-500" />
          <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Mesures i dades del moble
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Dimensions (cm)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Alç."
                value={dimensions.height}
                onChange={(e) => setDimensions({ ...dimensions, height: e.target.value })}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Ampl."
                value={dimensions.width}
                onChange={(e) => setDimensions({ ...dimensions, width: e.target.value })}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Fons"
                value={dimensions.depth}
                onChange={(e) => setDimensions({ ...dimensions, depth: e.target.value })}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Alçada, amplada i profunditat del moble.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              D'on prové o història coneguda
            </label>
            <input
              type="text"
              placeholder="Ex: Herència familiar, mercat de vell, trobat al carrer..."
              value={knownOrigin}
              onChange={(e) => setKnownOrigin(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:border-amber-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">
              Població, botiga, fuster o record d'origen si se sap.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Què t'agradaria fer amb aquest moble?
            </label>
            <input
              type="text"
              placeholder="Ex: Pintar a la tiza, treure el corc, saber si val la pena..."
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:border-amber-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">
              Idees, dubtes o estil que vols aconseguir.
            </span>
          </div>
        </div>

        {/* Start Analysis CTA Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>
              {mediaList.length === 0
                ? 'Afegeix almenys una fotografia del moble per començar.'
                : `${mediaList.length} imatge(s) a punt per analitzar.`}
            </span>
          </div>

          <button
            type="button"
            disabled={mediaList.length === 0 || isAnalyzing}
            onClick={onStartAnalysis}
            className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs sm:text-sm tracking-wide rounded-xl shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-white dark:border-slate-900 border-t-transparent rounded-full animate-spin"></div>
                <span>Analitzant moble i preparant guia...</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                <span>Descobrir estil i crear guia de restauració</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
