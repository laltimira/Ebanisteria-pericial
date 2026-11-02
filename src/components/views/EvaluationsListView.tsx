import React, { useState, useMemo } from 'react';
import {
  FileCheck2,
  Bookmark,
  Search,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Trash2,
  ExternalLink,
  ShieldCheck,
  LayoutGrid,
  List,
  ArrowUpDown,
  X,
  AlertTriangle,
  Plus,
  Wrench,
  MapPin,
  User,
  Image as ImageIcon,
  Upload,
  Link as LinkIcon,
  Tag,
  Sparkles
} from 'lucide-react';
import { AppraisalDossier } from '../../types/peritaje.ts';
import { WatchlistItem } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';
import { optimizeImageForAnalysis } from '../../utils/imageOptimizer.ts';

function parseUrlDetails(urlStr: string): {
  source: string;
  suggestedTitle: string;
} {
  try {
    const parsed = new URL(urlStr);
    const host = parsed.hostname.toLowerCase();
    let source = 'Web externa';
    if (host.includes('wallapop')) source = 'Wallapop';
    else if (host.includes('todocoleccion')) source = 'Todocolección';
    else if (host.includes('ebay')) source = 'eBay';
    else if (host.includes('milanuncios')) source = 'Milanuncios';
    else if (host.includes('etsy')) source = 'Etsy';
    else if (host.includes('anticuario') || host.includes('antic')) source = 'Antiquari';
    else source = host.replace(/^www\./, '');

    const pathParts = parsed.pathname.split('/').filter(Boolean);
    let slug = pathParts[pathParts.length - 1] || '';
    if (/^\d+$/.test(slug) && pathParts.length > 1) {
      slug = pathParts[pathParts.length - 2];
    }
    slug = slug.replace(/-\d+$/, '').replace(/[-_]+/g, ' ').trim();
    const suggestedTitle = slug
      ? slug.charAt(0).toUpperCase() + slug.slice(1)
      : '';

    return { source, suggestedTitle };
  } catch {
    return { source: 'Web externa', suggestedTitle: '' };
  }
}

interface PiecePhoto {
  url: string;
  label?: string;
}

const extractPiecePhotos = (dossier: AppraisalDossier): PiecePhoto[] => {
  const list: PiecePhoto[] = [];

  // 1. From clientMetadata.mediaList
  if (dossier.clientMetadata?.mediaList && Array.isArray(dossier.clientMetadata.mediaList)) {
    for (const m of dossier.clientMetadata.mediaList) {
      const src = m.url || m.data;
      if (src && !list.some((item) => item.url === src)) {
        list.push({ url: src, label: m.label || m.name });
      }
    }
  }

  // 2. From images array on dossier
  if ((dossier as any).images && Array.isArray((dossier as any).images)) {
    for (const img of (dossier as any).images) {
      const src = typeof img === 'string' ? img : img?.url;
      if (src && !list.some((item) => item.url === src)) {
        list.push({ url: src, label: typeof img === 'object' ? img.label : undefined });
      }
    }
  }

  // 3. From previewImage / imageUrl
  const single = (dossier as any).previewImage || (dossier as any).imageUrl;
  if (single && !list.some((item) => item.url === single)) {
    list.push({ url: single, label: dossier.identificacion?.nombre });
  }

  return list;
};

const parseDossierDate = (dateStr?: string): number => {
  if (!dateStr) return 0;
  const slashParts = dateStr.split('/');
  if (slashParts.length === 3) {
    const day = parseInt(slashParts[0], 10);
    const month = parseInt(slashParts[1], 10) - 1;
    const year = parseInt(slashParts[2], 10);
    return new Date(year, month, day).getTime() || 0;
  }
  return new Date(dateStr).getTime() || 0;
};

// -------------------------------------------------------------
// MODE CARD: TARGETA D'AVALUACIÓ AMB SLIDER I CERTESA SOTA L'ESTIL
// -------------------------------------------------------------
const EvaluationCard: React.FC<{
  dossier: AppraisalDossier;
  onSelect: (dossier: AppraisalDossier) => void;
  onRequestDelete?: (dossier: AppraisalDossier) => void;
}> = ({ dossier, onSelect, onRequestDelete }) => {
  const photos = useMemo(() => extractPiecePhotos(dossier), [dossier]);
  const [currentIdx, setCurrentIdx] = useState(0);

  const safeIdx = Math.min(currentIdx, Math.max(0, photos.length - 1));
  const currentPhoto = photos[safeIdx];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRequestDelete) {
      onRequestDelete(dossier);
    }
  };

  const buyPrice =
    dossier.analisisInversion?.precioCompraIngresado ||
    dossier.clientMetadata?.purchasePrice ||
    0;
  const sellPrice =
    dossier.analisisInversion?.precioVentaRealista ||
    dossier.valoracionEconomica?.valorEstimadoAnticuario ||
    0;

  return (
    <div
      onClick={() => onSelect(dossier)}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between group"
    >
      {/* 1. Fotografies de l'article avaluat a mode d'slider */}
      {currentPhoto ? (
        <div className="h-44 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center relative select-none">
          <img
            src={currentPhoto.url}
            alt={currentPhoto.label || dossier.identificacion.nombre}
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
          />

          {/* Slider Controls: Únicament si hi ha més d'una fotografia */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-xs transition-all cursor-pointer shadow-md opacity-85 hover:opacity-100"
                title="Fotografia anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-xs transition-all cursor-pointer shadow-md opacity-85 hover:opacity-100"
                title="Fotografia següent"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Indicador 1/n */}
              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-slate-900/80 text-white font-mono text-[10px] font-semibold backdrop-blur-xs shadow-xs">
                {safeIdx + 1} / {photos.length}
              </div>

              {/* Indicadors de punts (dots) */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1">
                {photos.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIdx(i);
                    }}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === safeIdx ? 'bg-amber-400 w-3' : 'bg-white/60 hover:bg-white w-1.5'
                    }`}
                    title={`Veure fotografia ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="h-28 w-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
          <FileCheck2 className="w-8 h-8 opacity-40" />
        </div>
      )}

      {/* 2. Cos de la card */}
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div>
          {/* Títol de l'article */}
          <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
            {dossier.identificacion.nombre}
          </h3>

          {/* Descripció de l'estil */}
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
            {dossier.identificacion.estilo} ({dossier.identificacion.periodoEstimado}) • {dossier.identificacion.origenGeografico}
          </p>

          {/* REQUISIT: L'expedient i el % de certesa SOTA la descripció de l'estil */}
          <div className="flex items-center justify-between py-1.5 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800/80 my-2.5 text-xs">
            <span className="font-mono text-slate-500 dark:text-slate-400 font-semibold text-[11px]">
              {dossier.expedienteNumero}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold font-mono text-[11px] border border-amber-200/70 dark:border-amber-900/50">
              {dossier.identificacion.confianzaPorcentaje}% certesa
            </span>
          </div>
        </div>

        {/* 3. Dades econòmiques i accions */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">Preu de compra</span>
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                {buyPrice} €
              </strong>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">Venda realista</span>
              <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                {sellPrice} €
              </strong>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5">
              {onRequestDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-colors cursor-pointer"
                  title="Eliminar peça de l'històric"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <span>{dossier.fechaCreacion}</span>
            </div>
            <div className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              <span>Veure expedient</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// MODE LLISTA: TAULA NETA I VISUAL PER A L'HISTÒRIC
// -------------------------------------------------------------
const EvaluationListRow: React.FC<{
  dossier: AppraisalDossier;
  onSelect: (dossier: AppraisalDossier) => void;
  onRequestDelete?: (dossier: AppraisalDossier) => void;
}> = ({ dossier, onSelect, onRequestDelete }) => {
  const photos = useMemo(() => extractPiecePhotos(dossier), [dossier]);
  const thumbnail = photos[0]?.url;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRequestDelete) {
      onRequestDelete(dossier);
    }
  };

  const buyPrice =
    dossier.analisisInversion?.precioCompraIngresado ||
    dossier.clientMetadata?.purchasePrice ||
    0;
  const sellPrice =
    dossier.analisisInversion?.precioVentaRealista ||
    dossier.valoracionEconomica?.valorEstimadoAnticuario ||
    0;
  const netMargin =
    dossier.analisisInversion?.margenNetoEstimado ?? (sellPrice - buyPrice);

  return (
    <tr
      onClick={() => onSelect(dossier)}
      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group text-xs"
    >
      {/* Miniatura */}
      <td className="py-3 px-3 w-16">
        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center shrink-0">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={dossier.identificacion.nombre}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <FileCheck2 className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </td>

      {/* Nom i Expedient */}
      <td className="py-3 px-3">
        <div className="font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
          {dossier.identificacion.nombre}
        </div>
        <div className="font-mono text-[11px] text-slate-400 mt-0.5">
          {dossier.expedienteNumero}
        </div>
      </td>

      {/* Estil i Període */}
      <td className="py-3 px-3 hidden md:table-cell text-slate-600 dark:text-slate-300">
        <div className="font-medium line-clamp-1">{dossier.identificacion.estilo}</div>
        <div className="text-[11px] text-slate-400">{dossier.identificacion.periodoEstimado}</div>
      </td>

      {/* % de certesa */}
      <td className="py-3 px-3">
        <span className="inline-flex px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold font-mono text-[11px] border border-amber-200/70 dark:border-amber-900/50">
          {dossier.identificacion.confianzaPorcentaje}%
        </span>
      </td>

      {/* Preu Compra */}
      <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 hidden sm:table-cell">
        {buyPrice} €
      </td>

      {/* Venda Realista */}
      <td className="py-3 px-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
        {sellPrice} €
      </td>

      {/* Marge Net */}
      <td className="py-3 px-3 font-mono text-[11px] hidden lg:table-cell">
        <span className={netMargin >= 0 ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
          {netMargin >= 0 ? `+${netMargin}` : netMargin} €
        </span>
      </td>

      {/* Data */}
      <td className="py-3 px-3 text-slate-400 font-mono text-[11px] whitespace-nowrap hidden sm:table-cell">
        {dossier.fechaCreacion}
      </td>

      {/* Acció */}
      <td className="py-3 px-3 text-right">
        <div className="inline-flex items-center gap-2">
          {onRequestDelete && (
            <button
              type="button"
              onClick={handleDelete}
              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-colors cursor-pointer"
              title="Eliminar peça de l'històric"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <div className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
            <span className="hidden xl:inline text-[11px]">Veure</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </td>
    </tr>
  );
};

// -------------------------------------------------------------
// COMPONENT PRINCIPAL
// -------------------------------------------------------------
interface EvaluationsListViewProps {
  evaluations: AppraisalDossier[];
  watchlist: WatchlistItem[];
  onSelectEvaluation: (dossier: AppraisalDossier) => void;
  onDeleteEvaluation?: (id: string) => void;
  onClearAllEvaluations?: () => void;
  onStartNewEvaluation?: () => void;
  onRemoveWatchlist: (id: string) => void;
  onAddWatchlistItem?: (item: WatchlistItem) => void;
  onEvaluateWatchlistItem?: (item: WatchlistItem) => void;
  onOpenSampleCases?: () => void;
  language: Language;
  activeSection: 'historic' | 'watchlist';
}

type SortOption =
  | 'date_desc'
  | 'date_asc'
  | 'confidence_desc'
  | 'confidence_asc'
  | 'buy_price_desc'
  | 'buy_price_asc'
  | 'sell_price_desc'
  | 'sell_price_asc';

export const EvaluationsListView: React.FC<EvaluationsListViewProps> = ({
  evaluations,
  watchlist,
  onSelectEvaluation,
  onDeleteEvaluation,
  onClearAllEvaluations,
  onStartNewEvaluation,
  onRemoveWatchlist,
  onAddWatchlistItem,
  onEvaluateWatchlistItem,
  onOpenSampleCases,
  activeSection
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');
  const [dossierToDelete, setDossierToDelete] = useState<AppraisalDossier | null>(null);
  const [showClearAllModal, setShowClearAllModal] = useState<boolean>(false);

  // URL registration modal state
  const [isAddUrlModalOpen, setIsAddUrlModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [priceInput, setPriceInput] = useState<number | ''>('');
  const [sourceInput, setSourceInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Còmoda / Xifonier');
  const [styleInput, setStyleInput] = useState('Artesanal clàssic');
  const [periodInput, setPeriodInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [sellerInput, setSellerInput] = useState('');
  const [conditionInput, setConditionInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [isExtractingListing, setIsExtractingListing] = useState(false);

  const extractListingData = async (targetUrl: string) => {
    if (!targetUrl.trim() || !targetUrl.startsWith('http')) return;
    setIsExtractingListing(true);
    try {
      const res = await fetch('/api/peritaje/extract-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl.trim() })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.listing) {
          if (data.listing.source) setSourceInput(data.listing.source);
          if (data.listing.title && (!titleInput || titleInput.startsWith('Moble publicat'))) {
            setTitleInput(data.listing.title);
          }
          if (data.listing.imageUrl) {
            setImageUrlInput(data.listing.imageUrl);
          }
          if (data.listing.price && (priceInput === '' || priceInput === 0)) {
            setPriceInput(data.listing.price);
          }
          if (data.listing.description && !notesInput) {
            setNotesInput(data.listing.description);
          }
          if (data.listing.location && !locationInput) {
            setLocationInput(data.listing.location);
          }
          if (data.listing.sellerName && !sellerInput) {
            setSellerInput(data.listing.sellerName);
          }
        }
      }
    } catch (err) {
      console.warn('Error extracting listing data:', err);
    } finally {
      setIsExtractingListing(false);
    }
  };

  const handleUrlChange = (val: string) => {
    setUrlInput(val);
    if (val.trim()) {
      const { source, suggestedTitle } = parseUrlDetails(val.trim());
      setSourceInput(source);
      if (!titleInput && suggestedTitle) {
        setTitleInput(suggestedTitle);
      }
      if (val.trim().startsWith('http')) {
        extractListingData(val.trim());
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessingPhoto(true);
    try {
      const optimized = await optimizeImageForAnalysis(file);
      setImageUrlInput(optimized.dataUrl);
    } catch (err) {
      console.error('Error processing photo:', err);
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleSaveUrlItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !urlInput.trim() || priceInput === '') return;

    const numPrice = Number(priceInput) || 0;
    const nowStr = new Date().toLocaleDateString('ca-ES');
    const { source: detectedSource } = parseUrlDetails(urlInput.trim());

    const newItem: WatchlistItem = {
      id: `watch-url-${Date.now()}`,
      title: titleInput.trim(),
      source: sourceInput.trim() || detectedSource,
      url: urlInput.trim(),
      imageUrl: imageUrlInput.trim() || '',
      initialPrice: numPrice,
      currentPrice: numPrice,
      firstDetectedDate: nowStr,
      lastCheckedDate: 'Avui',
      priceHistory: [{ date: nowStr, price: numPrice }],
      score: 85,
      probableValue: Math.round(numPrice * 1.5),
      alerts: [],
      category: categoryInput.trim() || undefined,
      style: styleInput.trim() || undefined,
      period: periodInput.trim() || undefined,
      location: locationInput.trim() || undefined,
      sellerName: sellerInput.trim() || undefined,
      conditionDescription: conditionInput.trim() || undefined,
      notes: notesInput.trim() || undefined
    };

    if (onAddWatchlistItem) {
      onAddWatchlistItem(newItem);
    }

    setIsAddUrlModalOpen(false);
    setUrlInput('');
    setTitleInput('');
    setPriceInput('');
    setSourceInput('');
    setImageUrlInput('');
    setPeriodInput('');
    setLocationInput('');
    setSellerInput('');
    setConditionInput('');
    setNotesInput('');
  };

  const handleConfirmDeleteSingle = () => {
    if (dossierToDelete && onDeleteEvaluation) {
      const id = dossierToDelete.id || dossierToDelete.expedienteNumero || '';
      onDeleteEvaluation(id);
      setDossierToDelete(null);
    }
  };

  const handleConfirmClearAll = () => {
    if (onClearAllEvaluations) {
      onClearAllEvaluations();
      setShowClearAllModal(false);
    }
  };

  // Filtrar expedients segons cerca
  const filteredEvaluations = useMemo(() => {
    if (!searchQuery.trim()) return evaluations;
    const q = searchQuery.toLowerCase().trim();
    return evaluations.filter((d) => {
      return (
        (d.identificacion?.nombre || '').toLowerCase().includes(q) ||
        (d.expedienteNumero || '').toLowerCase().includes(q) ||
        (d.identificacion?.estilo || '').toLowerCase().includes(q) ||
        (d.identificacion?.periodoEstimado || '').toLowerCase().includes(q) ||
        (d.identificacion?.origenGeografico || '').toLowerCase().includes(q)
      );
    });
  }, [evaluations, searchQuery]);

  // Ordenar segons criteri sol·licitat (% certesa, preu compra, preu venda, data d'anàlisi)
  const sortedEvaluations = useMemo(() => {
    return [...filteredEvaluations].sort((a, b) => {
      const buyA =
        a.analisisInversion?.precioCompraIngresado ||
        a.clientMetadata?.purchasePrice ||
        0;
      const buyB =
        b.analisisInversion?.precioCompraIngresado ||
        b.clientMetadata?.purchasePrice ||
        0;

      const sellA =
        a.analisisInversion?.precioVentaRealista ||
        a.valoracionEconomica?.valorEstimadoAnticuario ||
        0;
      const sellB =
        b.analisisInversion?.precioVentaRealista ||
        b.valoracionEconomica?.valorEstimadoAnticuario ||
        0;

      const confA = a.identificacion?.confianzaPorcentaje || 0;
      const confB = b.identificacion?.confianzaPorcentaje || 0;

      switch (sortBy) {
        case 'confidence_desc':
          return confB - confA;
        case 'confidence_asc':
          return confA - confB;
        case 'buy_price_desc':
          return buyB - buyA;
        case 'buy_price_asc':
          return buyA - buyB;
        case 'sell_price_desc':
          return sellB - sellA;
        case 'sell_price_asc':
          return sellA - sellB;
        case 'date_asc':
          return parseDossierDate(a.fechaCreacion) - parseDossierDate(b.fechaCreacion);
        case 'date_desc':
        default:
          return parseDossierDate(b.fechaCreacion) - parseDossierDate(a.fechaCreacion);
      }
    });
  }, [filteredEvaluations, sortBy]);

  // Filtrar watchlist si s'està veient aquesta secció
  const filteredWatchlist = useMemo(() => {
    if (!searchQuery.trim()) return watchlist;
    const q = searchQuery.toLowerCase().trim();
    return watchlist.filter(
      (w) =>
        (w.title || '').toLowerCase().includes(q) ||
        (w.source || '').toLowerCase().includes(q)
    );
  }, [watchlist, searchQuery]);

  return (
    <div className="space-y-6">
      {/* 1. CAPÇALERA INFORMATIVA AMB ACCIÓ PER BUIDAR TOT L'HISTÒRIC */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {activeSection === 'historic' ? (
              <FileCheck2 className="w-5 h-5 text-amber-500" />
            ) : (
              <Bookmark className="w-5 h-5 text-amber-500" />
            )}
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {activeSection === 'historic'
                ? "Els teus mobles registrats"
                : 'Mobles preferits (Watchlist)'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {activeSection === 'historic'
              ? "Guies de restauració, diagnòstics i projectes que has guardat"
              : 'Troballes guardades des del radar de mercat per fer seguiment de preu i evolució'}
          </p>
        </div>

        {activeSection === 'historic' && evaluations.length > 0 && onClearAllEvaluations && (
          <button
            type="button"
            onClick={() => setShowClearAllModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 text-rose-600 dark:text-rose-400 hover:text-white hover:bg-rose-600 dark:hover:bg-rose-600 border border-rose-200 dark:border-rose-900/60 hover:border-transparent rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs self-start sm:self-auto"
            title="Esborra totes les avaluacions i comparacions de l'històric"
          >
            <Trash2 className="w-4 h-4" />
            <span>Esborrar totes les avaluacions</span>
          </button>
        )}

        {activeSection === 'watchlist' && (
          <button
            type="button"
            onClick={() => setIsAddUrlModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Afegir moble per URL</span>
          </button>
        )}
      </div>

      {/* 2. BARRA DE FILTRES I ORDENACIÓ SITUADA JUST A SOBRE DEL CONTINGUT */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Cerca */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeSection === 'historic'
                ? "Cerca per títol, expedient, estil o època..."
                : "Cerca peces en seguiment..."
            }
            className="w-full pl-9 pr-8 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Controls d'ordenació i mode de visualització (Només per a històric) */}
        {activeSection === 'historic' && (
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Selector d'ordenació */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-slate-700 dark:text-slate-200 text-xs font-medium focus:outline-none cursor-pointer"
              >
                <option value="date_desc">Data: més recent</option>
                <option value="date_asc">Data: més antiga</option>
                <option value="confidence_desc">% Certesa: més alta</option>
                <option value="confidence_asc">% Certesa: més baixa</option>
                <option value="buy_price_desc">Preu compra: més alt</option>
                <option value="buy_price_asc">Preu compra: més baix</option>
                <option value="sell_price_desc">Preu venda: més alt</option>
                <option value="sell_price_asc">Preu venda: més baix</option>
              </select>
            </div>

            {/* Toggle de Mode: Cards vs Llista */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Mode targetes amb slider fotogràfic"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Mode llista tabular"
              >
                <List className="w-3.5 h-3.5" />
                <span>Llista</span>
              </button>
            </div>

            {/* Comptador */}
            <span className="text-[11px] font-mono text-slate-400 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {sortedEvaluations.length} {sortedEvaluations.length === 1 ? 'peça' : 'peces'}
            </span>
          </div>
        )}
      </div>

      {/* 3. CONTINGUT DE L'HISTÒRIC D'AVALUACIONS */}
      {activeSection === 'historic' && (
        <>
          {evaluations.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 sm:p-14 text-center space-y-4 shadow-xs">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex items-center justify-center text-amber-600">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <div className="max-w-md mx-auto space-y-1.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  No hi ha cap avaluació a l'històric
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  S'han suprimit totes les avaluacions i comparacions prèvies. Pots començar un nou estudi de moble o projecte de taller quan vulguis.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                {onStartNewEvaluation && (
                  <button
                    type="button"
                    onClick={onStartNewEvaluation}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    <span>Començar nova avaluació</span>
                  </button>
                )}
                {onOpenSampleCases && (
                  <button
                    type="button"
                    onClick={onOpenSampleCases}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white dark:text-slate-950 font-bold rounded-xl text-xs transition-all shadow-xs cursor-pointer"
                  >
                    <span>Explorar casos de mostra</span>
                  </button>
                )}
              </div>
            </div>
          ) : sortedEvaluations.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
              Cap expedient coincideix amb els criteris de cerca
            </div>
          ) : viewMode === 'cards' ? (
            /* Mode Cards amb carrusel fotogràfic */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sortedEvaluations.map((dossier) => (
                <EvaluationCard
                  key={dossier.id}
                  dossier={dossier}
                  onSelect={onSelectEvaluation}
                  onRequestDelete={setDossierToDelete}
                />
              ))}
            </div>
          ) : (
            /* Mode Llista tabular */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <th className="py-3 px-3 w-16">Foto</th>
                      <th className="py-3 px-3">Peça i expedient</th>
                      <th className="py-3 px-3 hidden md:table-cell">Estil i període</th>
                      <th className="py-3 px-3">Certesa</th>
                      <th className="py-3 px-3 hidden sm:table-cell">Compra</th>
                      <th className="py-3 px-3">Venda realista</th>
                      <th className="py-3 px-3 hidden lg:table-cell">Marge</th>
                      <th className="py-3 px-3 hidden sm:table-cell">Data</th>
                      <th className="py-3 px-3 text-right">Acció</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedEvaluations.map((dossier) => (
                      <EvaluationListRow
                        key={dossier.id}
                        dossier={dossier}
                        onSelect={onSelectEvaluation}
                        onRequestDelete={setDossierToDelete}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* 4. CONTINGUT DE LA WATCHLIST */}
      {activeSection === 'watchlist' && (
        <div className="space-y-3">
          {filteredWatchlist.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
              {watchlist.length === 0
                ? "La teva watchlist està buida. Pots desar peces des del radar de mercat fent clic a la icona de marcador."
                : "Cap peça en seguiment coincideix amb la cerca."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWatchlist.map((item) => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Fotografia amb insígnia d'origen i preu */}
                    <div className="h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 relative select-none">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5">
                          <ImageIcon className="w-8 h-8 opacity-40" />
                          <span className="text-[11px]">Sense fotografia</span>
                        </div>
                      )}

                      {/* Insígnia d'Origen (Wallapop, Todocolección, eBay, etc.) */}
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/85 text-white font-medium text-[11px] backdrop-blur-xs shadow-xs flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                        <span>{item.source || 'Web externa'}</span>
                      </div>

                      {/* Insígnia de Preu */}
                      <div className="absolute top-2.5 right-2.5 px-3 py-1 rounded-lg bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white font-mono font-bold text-xs shadow-xs border border-slate-200/60 dark:border-slate-700">
                        {item.currentPrice || item.initialPrice} €
                      </div>
                    </div>

                    {/* Cos de la targeta resum */}
                    <div className="p-4 space-y-2.5">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug">
                        {item.title}
                      </h4>

                      {/* Metadades rellevants extretes */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        {item.category && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                            {item.category}
                          </span>
                        )}
                        {item.style && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {item.style}
                          </span>
                        )}
                        {item.period && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono text-[10px]">
                            {item.period}
                          </span>
                        )}
                      </div>

                      {/* Ubicació i venedor */}
                      {(item.location || item.sellerName) && (
                        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                          {item.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span className="truncate max-w-[130px]">{item.location}</span>
                            </span>
                          )}
                          {item.sellerName && (
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3 text-slate-400" />
                              <span className="truncate max-w-[130px]">{item.sellerName}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Notes / Estat */}
                      {(item.conditionDescription || item.notes) && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 italic pt-0.5">
                          "{item.conditionDescription || item.notes}"
                        </p>
                      )}

                      {/* Alerta de preu */}
                      {item.alerts && item.alerts.length > 0 && (
                        <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-200 font-medium">
                          {item.alerts.join(' • ')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Barra inferior d'accions */}
                  <div className="p-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onRemoveWatchlist(item.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl cursor-pointer transition-colors"
                      title="Eliminar de la watchlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      {onEvaluateWatchlistItem && (
                        <button
                          type="button"
                          onClick={() => onEvaluateWatchlistItem(item)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                          title="Obre el peritatge d'aquest moble al taller"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                          <span>Avaluar al taller</span>
                        </button>
                      )}

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                        title="Obrir l'anunci a la web original"
                      >
                        <span>Veure anunci</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓ PER ELIMINAR UNA PEÇA DE L'HISTÒRIC */}
      {dossierToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-rose-50/40 dark:bg-rose-950/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    Eliminar peça de l'històric
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Guia i registre del moble
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDossierToDelete(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Segur que vols eliminar definitivament aquesta peça de l'històric d'anàlisis?
              </p>

              {/* Fitxa resum de la peça */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <div className="font-bold text-sm text-slate-900 dark:text-white">
                  {dossierToDelete.identificacion?.nombre}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 dark:text-slate-400 text-[11px]">
                  <span><strong>Expedient:</strong> {dossierToDelete.expedienteNumero || 'S/N'}</span>
                  <span>•</span>
                  <span><strong>Estil:</strong> {dossierToDelete.identificacion?.estilo || 'No indicat'}</span>
                </div>
                {dossierToDelete.fechaCreacion && (
                  <div className="text-[11px] text-slate-400">
                    Data d'avaluació: {dossierToDelete.fechaCreacion}
                  </div>
                )}
              </div>

              {/* Avís deontològic */}
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-[11px] text-amber-900 dark:text-amber-300 space-y-1">
                <strong>Atenció:</strong> S'esborrarà la valoració, les dades de contrastació i els comparables assignats a aquest expedient a la memòria local. Aquesta acció no es pot desfer.
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDossierToDelete(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
              >
                Cancel·lar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteSingle}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 cursor-pointer shadow-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar definitivament</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓ PER ESBORRAR TOT L'HISTÒRIC */}
      {showClearAllModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-rose-50/40 dark:bg-rose-950/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    Esborrar tot l'històric d'avaluacions
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Operació d'esborrat complet
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowClearAllModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-3 text-xs">
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Segur que vols esborrar totes les <strong>{evaluations.length}</strong> avaluacions i comparacions de l'històric?
              </p>
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-[11px] text-rose-800 dark:text-rose-300">
                Aquesta acció buidarà completament l'arxiu d'expedients guardats i les calibracions de compravenda. No es podrà desfer.
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowClearAllModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
              >
                Cancel·lar
              </button>
              <button
                type="button"
                onClick={handleConfirmClearAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 cursor-pointer shadow-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Esborrar-ho tot definitivament</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PER DONAR D'ALTA MOBLES PER URL */}
      {isAddUrlModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-6">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 flex items-center justify-center shrink-0">
                  <LinkIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    Donar d'alta moble per URL
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Enganxa l'enllaç de Wallapop, Todocolección, eBay, Milanuncios o qualsevol web
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddUrlModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSaveUrlItem}>
              <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
                {/* 1. URL */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      Enllaç web de l'anunci (URL) *
                    </label>
                    {isExtractingListing && (
                      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1.5 animate-pulse">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                        <span>Extraient foto i dades de l'anunci...</span>
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        required
                        value={urlInput}
                        onChange={(e) => handleUrlChange(e.target.value)}
                        placeholder="https://es.wallapop.com/item/... o todocoleccion.net/..."
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={!urlInput.trim() || isExtractingListing}
                      onClick={() => extractListingData(urlInput.trim())}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black dark:bg-white dark:text-slate-900 text-white text-xs font-bold disabled:opacity-40 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
                      <span>Extreure dades</span>
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Extreu automàticament la foto real publicada, el preu, títol i descripció de l'anunci
                  </p>
                </div>

                {/* 2. Origen detectat & Preu */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Origen / Plataforma *
                    </label>
                    <input
                      type="text"
                      required
                      value={sourceInput}
                      onChange={(e) => setSourceInput(e.target.value)}
                      placeholder="Wallapop, Todocolección, eBay..."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Preu anunciat (€) *
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      required
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="0.00"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold"
                    />
                  </div>
                </div>

                {/* 3. Títol del moble */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Títol o descripció del moble *
                  </label>
                  <input
                    type="text"
                    required
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="ex: Còmoda antiga de noguera amb tapa de marbre"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  />
                </div>

                {/* 4. Fotografia: URL o Pujada directa */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Fotografia del moble (URL o fitxer)
                  </label>

                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="https://... o clica penjar fitxer"
                        className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                      />

                      <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl cursor-pointer transition-colors shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Penjar foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {isProcessingPhoto && (
                      <span className="text-[11px] text-amber-600 animate-pulse block">
                        Processant i optimitzant imatge...
                      </span>
                    )}

                    {imageUrlInput && (
                      <div className="h-28 w-44 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 relative">
                        <img
                          src={imageUrlInput}
                          alt="Vista prèvia"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setImageUrlInput('')}
                          className="absolute top-1 right-1 p-1 rounded-md bg-black/60 text-white hover:bg-black cursor-pointer"
                          title="Eliminar foto"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 5. Categoria & Estil */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Tipologia de moble
                    </label>
                    <select
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <option value="Còmoda / Xifonier">Còmoda / Xifonier</option>
                      <option value="Taula (Menjador o Centre)">Taula (Menjador o Centre)</option>
                      <option value="Cadira / Butaca">Cadira / Butaca</option>
                      <option value="Aparador / Bufet">Aparador / Bufet</option>
                      <option value="Vitrina / Llibreria">Vitrina / Llibreria</option>
                      <option value="Bagul / Arca">Bagul / Arca</option>
                      <option value="Altres">Altres</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Estil
                    </label>
                    <select
                      value={styleInput}
                      onChange={(e) => setStyleInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <option value="Modernisme Català">Modernisme Català</option>
                      <option value="Art Déco">Art Déco</option>
                      <option value="Rústic / Popular Català">Rústic / Popular Català</option>
                      <option value="Isabellí">Isabellí</option>
                      <option value="Mid-Century Modern">Mid-Century Modern</option>
                      <option value="Artesanal clàssic">Artesanal clàssic</option>
                    </select>
                  </div>
                </div>

                {/* 6. Època estimada & Ubicació */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Època estimada
                    </label>
                    <input
                      type="text"
                      value={periodInput}
                      onChange={(e) => setPeriodInput(e.target.value)}
                      placeholder="ex: c. 1890, anys 50, principis s. XX"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Ubicació / Ciutat
                    </label>
                    <input
                      type="text"
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      placeholder="ex: Barcelona, Girona, Reus..."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>
                </div>

                {/* 7. Venedor & Estat o desperfectes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Venedor / Botiga
                    </label>
                    <input
                      type="text"
                      value={sellerInput}
                      onChange={(e) => setSellerInput(e.target.value)}
                      placeholder="ex: Particular Jordi, Antiquari Gràcia"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Estat declarat
                    </label>
                    <input
                      type="text"
                      value={conditionInput}
                      onChange={(e) => setConditionInput(e.target.value)}
                      placeholder="ex: Bon estat, cal encerar, falta clau..."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>
                </div>

                {/* 8. Notes personals */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Notes personals de seguiment
                  </label>
                  <textarea
                    rows={2}
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Motius d'interès, marge negociable, peces a substituir..."
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs resize-none"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddUrlModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                >
                  Cancel·lar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-black cursor-pointer shadow-xs transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Guardar a mobles preferits</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
