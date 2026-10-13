import React, { useState, useRef } from 'react';
import { Upload, Film, Image as ImageIcon, X, Video, Camera, Info, Tag, Sliders, Scissors, CheckCircle2 } from 'lucide-react';
import { MediaFile } from '../types/peritaje.ts';

const ANGLE_PRESETS = [
  'Vista general frontal',
  'Ensamble (Cola de milano / Espiga)',
  'Herraje / Cerradura / Bocallave',
  'Trasera / Fondo (marcas de corte)',
  'Interior de cajón / Guías',
  'Tapa superior / Chapa / Mármol',
  'Pata / Faldón / Desgaste',
  'Sello / Marca de taller / Inscripción',
  'Patología (Carcoma / Grieta / Barniz)'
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
            ? 'border-[#c49746] bg-[#c49746]/10'
            : 'border-[#3a3227] hover:border-[#5a4d3b] bg-[#161410]'
        }`}
      >
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#272119] border border-[#443828] flex items-center justify-center text-[#c49746]">
            <Upload className="w-7 h-7" />
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#f0e6d5] font-serif-title">
              Cargue Fotografías o Vídeo de la Pieza
            </h3>
            <p className="text-xs sm:text-sm text-[#9c8e78] mt-1">
              Arrastre y suelte fotos de vista general, uniones de cajones, traseras, tornillos, o un vídeo de recorrido completo.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-[#2a2318] hover:bg-[#382f21] border border-[#52442e] rounded-xl text-xs sm:text-sm text-[#f4ede1] font-medium transition-all shadow-sm"
            >
              <ImageIcon className="w-4 h-4 text-[#c49746]" />
              <span>Seleccionar Fotos</span>
            </button>

            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-[#2a2318] hover:bg-[#382f21] border border-[#52442e] rounded-xl text-xs sm:text-sm text-[#f4ede1] font-medium transition-all shadow-sm"
            >
              <Film className="w-4 h-4 text-[#c49746]" />
              <span>Importar Vídeo</span>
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

          <div className="flex items-center justify-center gap-2 text-[11px] text-[#786b59] pt-1">
            <Info className="w-3.5 h-3.5" />
            <span>Formatos aceptados: JPG, PNG, WEBP, MP4, MOV, WEBM</span>
          </div>
        </div>
      </div>

      {/* Video Inspector & Keyframe Extractor Modal / Box if video loaded */}
      {videoUrl && (
        <div className="bg-[#191612] border border-[#3b3225] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-[#c49746]" />
              <h4 className="text-sm font-semibold text-[#f0e6d5] font-serif-title">
                Inspector de Vídeo & Extracción de Evidencias
              </h4>
            </div>
            <button
              onClick={() => {
                setVideoFile(null);
                setVideoUrl(null);
              }}
              className="text-xs text-[#9c8e78] hover:text-[#f0e6d5] p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="relative rounded-xl overflow-hidden bg-black border border-[#2a241b] aspect-video">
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
              <p className="text-xs text-[#a99c87] leading-relaxed">
                El peritaje científico se beneficia de analizar detalles específicos congelados del vídeo: uniones de cola de milano, marcas de corte de sierra en la trasera y cabezas de tornillos.
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => captureCurrentFrame()}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-[#2d251a] hover:bg-[#3d3224] border border-[#5a482e] rounded-xl text-xs text-[#f5ebd9] font-medium transition-colors"
                >
                  <Camera className="w-3.5 h-3.5 text-[#c49746]" />
                  <span>Capturar Fotograma Actual</span>
                </button>

                <button
                  type="button"
                  onClick={autoExtractKeyframes}
                  disabled={isExtractingFrames}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-[#c49746]/20 hover:bg-[#c49746]/30 border border-[#c49746]/40 rounded-xl text-xs text-[#e2b55f] font-semibold transition-colors disabled:opacity-50"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>
                    {isExtractingFrames ? 'Extrayendo 4 puntos...' : 'Extracción Inteligente (4 Claves)'}
                  </span>
                </button>
              </div>

              <div className="p-2.5 rounded-lg bg-[#14120f] border border-[#2d261c] text-[11px] text-[#8e816e]">
                <span>Vídeo: {videoFile?.name} | Duración: {Math.floor(videoDuration)}s | Actual: {Math.floor(videoCurrentTime)}s</span>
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
              <Tag className="w-4 h-4 text-[#c49746]" />
              <h4 className="text-xs sm:text-sm font-semibold text-[#f0e6d5] font-serif-title uppercase tracking-wider">
                Evidencias Gráficas Listas para Peritaje ({mediaList.length})
              </h4>
            </div>
            <span className="text-xs text-[#9c8e78]">
              Indique la zona anatómica para guiar el análisis
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {mediaList.map((item, idx) => (
              <div
                key={item.id}
                className="group relative bg-[#171511] border border-[#312a20] rounded-xl overflow-hidden flex flex-col transition-all hover:border-[#635136]"
              >
                <div className="relative aspect-[4/3] bg-[#0f0e0c] overflow-hidden">
                  <img
                    src={item.url}
                    alt={item.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 backdrop-blur-sm text-[10px] text-[#e0d4c0] font-mono-code border border-white/10">
                    #{idx + 1} {item.isVideo ? '• VÍDEO' : ''}
                  </div>

                  <button
                    onClick={() => removeMedia(item.id)}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/75 hover:bg-rose-900/80 text-white/80 hover:text-white flex items-center justify-center transition-colors border border-white/10"
                    title="Eliminar evidencia"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-2.5 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <label className="text-[10px] font-semibold text-[#8a7b68] uppercase tracking-wider block">
                      Zona Anatómica / Detalle
                    </label>
                    <select
                      value={item.label}
                      onChange={(e) => updateLabel(item.id, e.target.value)}
                      className="w-full mt-1 bg-[#100f0c] text-xs text-[#e8dfcf] border border-[#3d3425] rounded-lg px-2 py-1 focus:outline-none focus:border-[#c49746]"
                    >
                      {ANGLE_PRESETS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                      <option value="Otro detalle relevante">Otro detalle relevante</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Context, Dimensions and Historical Provenance */}
      <div className="bg-[#171410] border border-[#312a20] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#c49746]" />
          <h4 className="text-sm font-semibold text-[#f0e6d5] font-serif-title uppercase tracking-wider">
            Documentación, Dimensiones & Datos de Procedencia
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#9c8e78] mb-1">
              Dimensiones (cm)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Alto"
                value={dimensions.height}
                onChange={(e) => setDimensions({ ...dimensions, height: e.target.value })}
                className="bg-[#100e0b] border border-[#3d3426] rounded-lg px-2.5 py-1.5 text-xs text-[#ede4d6] focus:border-[#c49746] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Ancho"
                value={dimensions.width}
                onChange={(e) => setDimensions({ ...dimensions, width: e.target.value })}
                className="bg-[#100e0b] border border-[#3d3426] rounded-lg px-2.5 py-1.5 text-xs text-[#ede4d6] focus:border-[#c49746] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Fondo"
                value={dimensions.depth}
                onChange={(e) => setDimensions({ ...dimensions, depth: e.target.value })}
                className="bg-[#100e0b] border border-[#3d3426] rounded-lg px-2.5 py-1.5 text-xs text-[#ede4d6] focus:border-[#c49746] focus:outline-none"
              />
            </div>
            <span className="text-[10px] text-[#736655] mt-1 block">
              Esencial para verificar proporciones áureas y estilo.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9c8e78] mb-1">
              Procedencia / Historia Conocida
            </label>
            <input
              type="text"
              placeholder="Ej: Herencia familiar en Segovia, subasta en 1980..."
              value={knownOrigin}
              onChange={(e) => setKnownOrigin(e.target.value)}
              className="w-full bg-[#100e0b] border border-[#3d3426] rounded-lg px-3 py-1.5 text-xs text-[#ede4d6] focus:border-[#c49746] focus:outline-none"
            />
            <span className="text-[10px] text-[#736655] mt-1 block">
              Lugar geográfico, testimonios o sellos conocidos.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9c8e78] mb-1">
              Observaciones o Dudas Específicas
            </label>
            <input
              type="text"
              placeholder="Ej: ¿El mármol es original? ¿Se restauró el faldón?"
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              className="w-full bg-[#100e0b] border border-[#3d3426] rounded-lg px-3 py-1.5 text-xs text-[#ede4d6] focus:border-[#c49746] focus:outline-none"
            />
            <span className="text-[10px] text-[#736655] mt-1 block">
              Inquietudes particulares para que el perito las aborde.
            </span>
          </div>
        </div>

        {/* Start Analysis CTA Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#2d261c]">
          <div className="flex items-center gap-2 text-xs text-[#a99c87]">
            <CheckCircle2 className="w-4 h-4 text-[#c49746]" />
            <span>
              {mediaList.length === 0
                ? 'Cargue al menos una fotografía o fotograma para iniciar.'
                : `${mediaList.length} evidencia(s) lista(s) para dictamen pericial.`}
            </span>
          </div>

          <button
            type="button"
            disabled={mediaList.length === 0 || isAnalyzing}
            onClick={onStartAnalysis}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-[#d6ab54] via-[#c49746] to-[#a2772a] hover:from-[#e2b962] hover:to-[#b38535] text-[#12100d] font-bold text-sm tracking-wide rounded-xl shadow-lg shadow-[#c49746]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase font-serif-title"
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-[#12100d] border-t-transparent rounded-full animate-spin"></div>
                <span>Procesando Peritaje Científico...</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                <span>Ejecutar Peritaje & Datación Oficial</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
