import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  ExternalLink,
  RefreshCw,
  TrendingUp,
  Tag,
  MapPin,
  Calendar,
  AlertCircle,
  Plus,
  Sparkles,
  Layers,
  Wrench,
  DollarSign,
  Maximize2,
  X,
  Check,
  Globe,
  Radio,
  FileText,
  Trash2,
  Undo2,
  Info,
  ShieldCheck,
  CheckCircle2,
  CameraOff,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  AlertTriangle
} from 'lucide-react';
import {
  SecondHandComparable,
  SecondHandSearchFilters,
  ItemConditionCategory,
  SecondHandMarketSummary,
  SecondHandArchiveExtract,
  VisualComparisonReport,
  UniversalVerificationStatus,
  ComparableClassification
} from '../../types/secondHand.ts';

function cleanMarketImageUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes('wallapop')) {
      parsed.search = '';
      return parsed.toString();
    }
    return trimmed;
  } catch {
    return trimmed.replace(/\?pictureSize=[^&]+/g, '').replace(/\?.*$/, '');
  }
}

interface SecondHandMarketSearchProps {
  initialQuery?: string;
  dossierId?: string;
  pieceType?: string;
  detectedCondition?: string;
  pieceImageData?: string;
  pieceSpecs?: {
    tipologia?: string;
    estil?: string;
    materials?: string;
    estat?: string;
    dimensions?: { height?: string; width?: string; depth?: string };
  };
}

export const SecondHandMarketSearch: React.FC<SecondHandMarketSearchProps> = ({
  initialQuery = 'Aparador',
  dossierId,
  pieceType = 'Aparador',
  detectedCondition,
  pieceImageData,
  pieceSpecs
}) => {
  // 1. Estat de filtres i cerca
  const [query, setQuery] = useState(initialQuery);
  const [translatedSpanishQuery, setTranslatedSpanishQuery] = useState('aparador');
  const [conditionFilter, setConditionFilter] = useState<'all' | 'raw' | 'upcycled'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'wallapop' | 'ebay' | 'etsy' | 'milanuncios' | 'todocoleccion'>('all');
  const [verificationFilter, setVerificationFilter] = useState<'all' | 'only_verified' | 'only_available' | 'only_historical'>('all');
  const [classificationFilter, setClassificationFilter] = useState<'all' | 'directe' | 'parcial' | 'descartat'>('all');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'similarity_desc'>('newest');

  // 2. Resultats i testimonis descartats
  const [activeItems, setActiveItems] = useState<SecondHandComparable[]>([]);
  const [discardedItems, setDiscardedItems] = useState<SecondHandComparable[]>([]);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [isLiveScraping, setIsLiveScraping] = useState(false);
  const [isComparingVisualBatch, setIsComparingVisualBatch] = useState(false);
  const [analyzingItemIds, setAnalyzingItemIds] = useState<Set<string>>(new Set());
  const [verifyingItemIds, setVerifyingItemIds] = useState<Set<string>>(new Set());
  const [expandedBreakdownIds, setExpandedBreakdownIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  // 3. Modals per a fotos, extractes i detalls visuals
  const [selectedPhoto, setSelectedPhoto] = useState<{
    url: string;
    title: string;
    directUrl?: string;
    source?: string;
  } | null>(null);
  const [selectedExtract, setSelectedExtract] = useState<{
    item: SecondHandComparable;
    extract: SecondHandArchiveExtract;
  } | null>(null);
  const [selectedVisualReport, setSelectedVisualReport] = useState<{
    item: SecondHandComparable;
    report: VisualComparisonReport;
  } | null>(null);

  // 4. Afegir testimoni manual
  const [showAddModal, setShowAddModal] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualPrice, setManualPrice] = useState<number | ''>('');
  const [manualCondition, setManualCondition] = useState<ItemConditionCategory>('upcycled');
  const [manualSource, setManualSource] = useState<'Wallapop' | 'eBay' | 'Etsy' | 'Vinted' | 'Milanuncios' | 'Todocoleccion'>('Wallapop');
  const [manualUrl, setManualUrl] = useState('');
  const [manualCity, setManualCity] = useState('Barcelona');
  const [manualImage, setManualImage] = useState('');

  // Executar cerca multicriteri
  const executeSearch = async (includeLive = false, runVisual = false) => {
    setLoading(true);
    if (includeLive) setIsLiveScraping(true);
    if (runVisual) setIsComparingVisualBatch(true);
    setError(null);

    try {
      const response = await fetch('/api/peritaje/second-hand-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters: {
            query,
            condition: conditionFilter,
            source: sourceFilter,
            verificationFilter,
            classificationFilter,
            minPrice: minPrice !== '' ? Number(minPrice) : undefined,
            maxPrice: maxPrice !== '' ? Number(maxPrice) : undefined,
            sortBy
          },
          includeLiveApify: includeLive,
          enableVisualComparison: runVisual,
          evaluatedPiece: {
            imageData: pieceImageData,
            tipologia: pieceSpecs?.tipologia || pieceType || query,
            estil: pieceSpecs?.estil || detectedCondition,
            materials: pieceSpecs?.materials,
            estat: pieceSpecs?.estat,
            dimensions: pieceSpecs?.dimensions
          }
        })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Error en cercar al mercat de segona mà');
      }

      setTranslatedSpanishQuery(data.translatedSpanishQuery || query);

      const fetched: SecondHandComparable[] = (data.items || []).map((item: SecondHandComparable) => ({
        ...item,
        includedInCalculation: item.expertScore ? item.expertScore.classification === 'directe' : true
      }));

      setActiveItems(fetched);
      setDiscardedItems([]);
    } catch (err: any) {
      console.error('Error al cercador de testimonis:', err);
      setError(err?.message || 'Error en carregar anuncis');
    } finally {
      setLoading(false);
      setIsLiveScraping(false);
      setIsComparingVisualBatch(false);
    }
  };

  useEffect(() => {
    executeSearch(false, false);
  }, [conditionFilter, sourceFilter, verificationFilter, classificationFilter, sortBy]);

  // Executar anàlisi visual Gemini per a un testimoni concret
  const runVisualComparisonForItem = async (item: SecondHandComparable) => {
    if (!item.imageUrl) return;

    setAnalyzingItemIds((prev) => new Set(prev).add(item.id));
    try {
      const response = await fetch('/api/peritaje/compare-visual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          evaluatedPiece: {
            imageData: pieceImageData,
            tipologia: pieceSpecs?.tipologia || pieceType || query,
            estil: pieceSpecs?.estil || detectedCondition,
            materials: pieceSpecs?.materials,
            estat: pieceSpecs?.estat,
            dimensions: pieceSpecs?.dimensions
          },
          witness: {
            id: item.id,
            title: item.title,
            description: item.description,
            price: item.price,
            imageUrl: cleanMarketImageUrl(item.imageUrl),
            source: item.source,
            conditionCategory: item.conditionCategory
          }
        })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Error en comparar visualment');
      }

      setActiveItems((prev) =>
        prev.map((it) => {
          if (it.id === item.id) {
            const isDirect = data.expertScore?.classification === 'directe';
            return {
              ...it,
              visualComparison: data.visualComparison,
              expertScore: data.expertScore,
              includedInCalculation: isDirect
            };
          }
          return it;
        })
      );
    } catch (err: any) {
      console.error('Error en comparació visual individual:', err);
    } finally {
      setAnalyzingItemIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  // Verificar la URL directa d'un anunci en temps real
  const verifyListingLive = async (item: SecondHandComparable) => {
    setVerifyingItemIds((prev) => new Set(prev).add(item.id));
    try {
      const response = await fetch('/api/peritaje/verify-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: item.url, id: item.id })
      });
      const data = await response.json();
      if (data.success && data.verification) {
        setActiveItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? {
                  ...it,
                  verificationStatus: data.verification.status,
                  verificationDate: data.verification.lastChecked,
                  verificationNotes: data.verification.notes,
                  isActiveAd: data.verification.isAvailable
                }
              : it
          )
        );
      }
    } catch (err) {
      console.error('Error en verificar URL:', err);
    } finally {
      setVerifyingItemIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  // Descartar testimoni (regla: no mostrar testimonis no tinguts en compte)
  const discardItem = (id: string) => {
    const itemToDiscard = activeItems.find((it) => it.id === id);
    if (!itemToDiscard) return;

    setActiveItems((prev) => prev.filter((it) => it.id !== id));
    setDiscardedItems((prev) => [{ ...itemToDiscard, includedInCalculation: false }, ...prev]);
  };

  const restoreDiscardedItem = (id: string) => {
    const itemToRestore = discardedItems.find((it) => it.id === id);
    if (!itemToRestore) return;

    setDiscardedItems((prev) => prev.filter((it) => it.id !== id));
    setActiveItems((prev) => [{ ...itemToRestore, includedInCalculation: true }, ...prev]);
  };

  const restoreAllDiscarded = () => {
    setActiveItems((prev) => [...prev, ...discardedItems.map((it) => ({ ...it, includedInCalculation: true }))]);
    setDiscardedItems([]);
  };

  const toggleBreakdown = (id: string) => {
    setExpandedBreakdownIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Afegir testimoni manualment
  const handleAddManualItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle || manualPrice === '') return;

    const newItem: SecondHandComparable = {
      id: `manual-${Date.now()}`,
      title: manualTitle,
      price: Number(manualPrice),
      currency: 'EUR',
      url: manualUrl || 'https://es.wallapop.com',
      imageUrl: cleanMarketImageUrl(manualImage.trim()),
      source: manualSource,
      channelType: manualCondition === 'upcycled' ? 'craft_upcycling' : 'particular',
      conditionCategory: manualCondition,
      conditionLabel: manualCondition === 'upcycled' ? 'Upcycling acabat / Transformat' : 'En brut / Per restaurar',
      description: 'Testimoni afegit manualment per l\'usuari per al contrast directe.',
      city: manualCity,
      region: 'Catalunya',
      publishedAt: 'Afegit avui',
      isActiveAd: true,
      verificationStatus: 'no_verificat',
      priceType: 'anunciat',
      includedInCalculation: true
    };

    setActiveItems((prev) => [newItem, ...prev]);
    setShowAddModal(false);
    setManualTitle('');
    setManualPrice('');
    setManualUrl('');
    setManualImage('');
  };

  // 4. CÀLCUL RIGORÓS: DISTINGEIX PREUS ANUNCIATS DE VENDA EFECTIVA I SEPARA DIRECTES DE PARCIALS
  const marketSummary: SecondHandMarketSummary = useMemo(() => {
    // 1. Filtrar només els testimonis que participen efectivament al càlcul directe
    // Si tenen avaluació pericial, només els directes (>=65). Si no en tenen, els marcats com a inclosos.
    const directItems = activeItems.filter((it) => {
      if (it.includedInCalculation === false) return false;
      if (it.expertScore) {
        return it.expertScore.classification === 'directe';
      }
      return true;
    });

    const partialItems = activeItems.filter((it) => it.expertScore?.classification === 'parcial_orientatiu');
    const discardedCount = discardedItems.length + activeItems.filter((it) => it.expertScore?.classification === 'descartat').length;

    if (directItems.length === 0) {
      return {
        totalWitnesses: activeItems.length,
        includedWitnesses: 0,
        minPrice: 0,
        maxPrice: 0,
        averagePrice: 0,
        medianPrice: 0,
        rawCount: 0,
        rawAveragePrice: 0,
        upcycledCount: 0,
        upcycledAveragePrice: 0,
        estimatedTransformationMargin: 0,
        directComparablesCount: 0,
        partialComparablesCount: partialItems.length,
        discardedComparablesCount: discardedCount,
        isSufficientBasis: false,
        basisReliabilityWarning: 'No hi ha cap testimoni directe admès per calcular la valoració econòmica.'
      };
    }

    const prices = directItems.map((it) => it.price).sort((a, b) => a - b);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const sum = prices.reduce((acc, val) => acc + val, 0);
    const averagePrice = Math.round(sum / directItems.length);

    // Mediana robusta
    const mid = Math.floor(prices.length / 2);
    const medianPrice = prices.length % 2 !== 0 ? prices[mid] : Math.round((prices[mid - 1] + prices[mid]) / 2);

    // Coeficient de variació per a comprovació d'heterogeneïtat
    const variance = prices.reduce((acc, p) => acc + Math.pow(p - averagePrice, 2), 0) / prices.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = averagePrice > 0 ? stdDev / averagePrice : 0;

    const isSufficient = directItems.length >= 2 && coefficientOfVariation <= 0.45;
    let warning: string | undefined;

    if (directItems.length < 2) {
      warning = 'Base de testimonis directes insuficient (< 2 comparables admesos). Els preus tenen caràcter provisional i orientatiu.';
    } else if (coefficientOfVariation > 0.45) {
      warning = `Dispersió de preus elevada entre testimonis directes (variació del ${Math.round(coefficientOfVariation * 100)}%). Es recomana ampliar testimonis o aplicar rang cautelar.`;
    }

    const rawItems = directItems.filter((it) => it.conditionCategory === 'raw');
    const rawSum = rawItems.reduce((acc, it) => acc + it.price, 0);
    const rawAveragePrice = rawItems.length > 0 ? Math.round(rawSum / rawItems.length) : 0;

    const upcycledItems = directItems.filter((it) => it.conditionCategory === 'upcycled');
    const upcycledSum = upcycledItems.reduce((acc, it) => acc + it.price, 0);
    const upcycledAveragePrice = upcycledItems.length > 0 ? Math.round(upcycledSum / upcycledItems.length) : 0;

    const estimatedTransformationMargin =
      upcycledAveragePrice > 0 && rawAveragePrice > 0
        ? Math.max(0, upcycledAveragePrice - rawAveragePrice)
        : 0;

    return {
      totalWitnesses: activeItems.length,
      includedWitnesses: directItems.length,
      minPrice,
      maxPrice,
      averagePrice,
      medianPrice,
      rawCount: rawItems.length,
      rawAveragePrice,
      upcycledCount: upcycledItems.length,
      upcycledAveragePrice,
      estimatedTransformationMargin,
      directComparablesCount: directItems.length,
      partialComparablesCount: partialItems.length,
      discardedComparablesCount: discardedCount,
      isSufficientBasis: isSufficient,
      basisReliabilityWarning: warning
    };
  }, [activeItems, discardedItems]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xs space-y-6">
      {/* CAPÇALERA DEL MÒDUL */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Cerca i selecció de testimonis de mercat pericial
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Motor multicanal (Wallapop, eBay, Etsy, Todocoleccion, Milanuncios) amb comparació visual morfològica per Gemini AI, enllaços directes i puntuació d'admissió auditable.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => executeSearch(false, true)}
            disabled={loading || isComparingVisualBatch}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            title="Executa contrast visual morfològic amb Gemini 3.8 Flash per a tots els testimonis"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isComparingVisualBatch ? 'animate-spin' : ''}`} />
            <span>{isComparingVisualBatch ? 'Comparant visualment...' : 'Comparar fotos amb Gemini'}</span>
          </button>

          <button
            type="button"
            onClick={() => executeSearch(true, false)}
            disabled={loading || isLiveScraping}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            title="Cerca en directe a través de l'actor d'Apify per a Wallapop"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLiveScraping ? 'animate-spin' : ''}`} />
            <span>{isLiveScraping ? 'Cercant en directe...' : 'Wallapop en directe'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Afegir manual</span>
          </button>
        </div>
      </div>

      {/* 1. BARRA DE CERCA SENZILLA I FILTRES TRANSPARENTS */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-4">
        {/* Formulari de cerca de text */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeSearch(false, false);
          }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex: Aparador antic de fusta massissa, Taula auxiliar, Còmoda..."
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
          >
            Cercar
          </button>
        </form>

        {/* Indicador de traducció al castellà per a portals espanyols */}
        {translatedSpanishQuery && (
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
            <Globe className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>
              Cerca traduïda per a Wallapop, eBay i Milanuncios:{' '}
              <strong className="text-slate-700 dark:text-slate-300 font-mono">
                "{translatedSpanishQuery}"
              </strong>
            </span>
          </div>
        )}

        {/* Panell de filtres multicriteri */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800">
          {/* Filtre de portal */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Portal / Font
            </label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value="all">Tots els portals</option>
              <option value="wallapop">Wallapop</option>
              <option value="ebay">eBay</option>
              <option value="etsy">Etsy</option>
              <option value="todocoleccion">Todocoleccion</option>
              <option value="milanuncios">Milanuncios</option>
            </select>
          </div>

          {/* Filtre d'estat del moble */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Estat del moble
            </label>
            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value="all">Tots els estats</option>
              <option value="raw">🟡 En brut / Per restaurar</option>
              <option value="upcycled">🟢 Upcycled / Restaurat</option>
            </select>
          </div>

          {/* Filtre de verificació */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Estat verificació
            </label>
            <select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value="all">Tots els estats</option>
              <option value="only_verified">✓ Disponible verificat</option>
              <option value="only_historical">Arxiu / Venut</option>
            </select>
          </div>

          {/* Filtre de classificació pericial */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Classificació
            </label>
            <select
              value={classificationFilter}
              onChange={(e) => setClassificationFilter(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value="all">Totes les categories</option>
              <option value="directe">Comparable directe (&gt;=65)</option>
              <option value="parcial">Parcial / Orientatiu (45-64)</option>
              <option value="descartat">Descartats (&lt;45)</option>
            </select>
          </div>

          {/* Ordenació */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Ordenació
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value="similarity_desc">Per similitud pericial ↓</option>
              <option value="newest">Més recents primer</option>
              <option value="price_asc">Preu més baix</option>
              <option value="price_desc">Preu més alt</option>
            </select>
          </div>

          {/* Rang de preu */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Rang de preu (€)
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-1/2 px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-900 dark:text-white"
              />
              <span className="text-slate-400 text-xs">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-1/2 px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. CÀLCUL RIGORÓS I AUDITABLE DEL VALOR PERICIAL */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h4 className="font-bold text-base text-slate-900 dark:text-white">
                Valoració econòmica calculada exclusivament sobre testimonis directes
              </h4>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Càlcul pericial que aïlla els comparables directes ({marketSummary.directComparablesCount}) dels orientatius ({marketSummary.partialComparablesCount}) sense barrejar-los artificialment.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{marketSummary.directComparablesCount} comparables directes incorporats</span>
            </span>
          </div>
        </div>

        {/* Avís de suficiència o heterogeneïtat pericial */}
        {marketSummary.basisReliabilityWarning && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold block">Observació pericial sobre la base mostral:</span>
              <p>{marketSummary.basisReliabilityWarning}</p>
            </div>
          </div>
        )}

        {/* Mètriques clares */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
              Mediana Robusta Directa
            </span>
            <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {marketSummary.medianPrice > 0 ? `${marketSummary.medianPrice} €` : '—'}
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {marketSummary.directComparablesCount > 0 ? `Mitjana: ${marketSummary.averagePrice} €` : 'Sense dades directes'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
              Ventall Directe Observat
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
              {marketSummary.minPrice > 0 ? `${marketSummary.minPrice} – ${marketSummary.maxPrice} €` : '—'}
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">Mínim i màxim de testimonis directes</span>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400 block">
              🟡 Base en brut ({marketSummary.rawCount})
            </span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
              {marketSummary.rawAveragePrice > 0 ? `${marketSummary.rawAveragePrice} €` : '—'}
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">Preu mitjà peça per restaurar</span>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-600 dark:text-emerald-400 block">
              🟢 Upcycled / Restaurat ({marketSummary.upcycledCount})
            </span>
            <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {marketSummary.upcycledAveragePrice > 0 ? `${marketSummary.upcycledAveragePrice} €` : '—'}
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">Preu mitjà peça transformada</span>
          </div>
        </div>

        {/* Marge de transformació si coexisteixen ambdós tipus */}
        {marketSummary.rawAveragePrice > 0 && marketSummary.upcycledAveragePrice > 0 && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-medium">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Marge estimat de transformació / artesania:</strong> aproximadament{' '}
                <strong className="underline decoration-emerald-500 decoration-2 font-bold">
                  +{marketSummary.estimatedTransformationMargin} €
                </strong>{' '}
                respecte a l'adquisició en brut.
              </span>
            </div>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-mono">
              ({marketSummary.upcycledAveragePrice}€ - {marketSummary.rawAveragePrice}€)
            </span>
          </div>
        )}
      </div>

      {/* 3. LLISTAT DE TARGETES DE TESTIMONIS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Testimonis de mercat analitzats</span>
            <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono font-bold">
              {activeItems.length} visibles
            </span>
          </h4>

          {discardedItems.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 text-[11px]">
                {discardedItems.length} anuncis exclosos
              </span>
              <button
                onClick={restoreAllDiscarded}
                className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Undo2 className="w-3 h-3" />
                <span>Recuperar tots els exclosos</span>
              </button>
            </div>
          )}
        </div>

        {loading && (
          <div className="p-12 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
            <RefreshCw className="w-6 h-6 animate-spin text-emerald-600 mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Recuperant i verificant testimonis multicanal...</p>
          </div>
        )}

        {!loading && activeItems.length === 0 && (
          <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
            <AlertCircle className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              No hi ha cap testimoni que compleixi els filtres actius
            </p>
            {discardedItems.length > 0 ? (
              <button
                onClick={restoreAllDiscarded}
                className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                Restablir els {discardedItems.length} anuncis descartats
              </button>
            ) : (
              <p className="text-[11px] text-slate-500">
                Prova d'ampliar el terme de cerca o desactivar els filtres de portal o classificació.
              </p>
            )}
          </div>
        )}

        {!loading && activeItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeItems.map((item) => {
              const isUpcycled = item.conditionCategory === 'upcycled';
              const classification = item.expertScore?.classification || (item.includedInCalculation ? 'directe' : 'parcial_orientatiu');
              const isAnalyzingVisual = analyzingItemIds.has(item.id);
              const isVerifying = verifyingItemIds.has(item.id);
              const isExpandedBreakdown = expandedBreakdownIds.has(item.id);

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border bg-white dark:bg-slate-900 shadow-2xs overflow-hidden flex flex-col justify-between transition-all hover:shadow-xs ${
                    classification === 'directe'
                      ? 'border-emerald-200 dark:border-emerald-800/80 ring-1 ring-emerald-500/10'
                      : classification === 'parcial_orientatiu'
                      ? 'border-amber-200 dark:border-amber-800/80'
                      : 'border-slate-200 dark:border-slate-800 opacity-80'
                  }`}
                >
                  {/* FOTOGRAFIA ORIGINAL I BADGES */}
                  <div>
                    <div className="relative aspect-4/3 bg-slate-100 dark:bg-slate-800/80 overflow-hidden group flex items-center justify-center">
                      {item.imageUrl && !failedImages.has(item.id) ? (
                        <>
                          <img
                            src={cleanMarketImageUrl(item.imageUrl)}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            onError={() => {
                              setFailedImages((prev) => {
                                const next = new Set(prev);
                                next.add(item.id);
                                return next;
                              });
                            }}
                          />

                          {/* Botó per veure foto gran */}
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedPhoto({
                                url: cleanMarketImageUrl(item.imageUrl),
                                title: item.title,
                                directUrl: item.url,
                                source: item.source
                              })
                            }
                            className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-xs transition-colors z-10 cursor-pointer"
                            title="Ampliar fotografia original"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-100 dark:bg-slate-800/60 text-slate-400 select-none">
                          <CameraOff className="w-7 h-7 text-slate-400 dark:text-slate-500 mb-1.5 stroke-[1.5]" />
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            Sense fotografia original disponible
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 max-w-[190px]">
                            L'anunci no disposa d'imatge original accessible
                          </span>
                        </div>
                      )}

                      {/* BADGES SUPERIORS: FONT I ESTAT DE VERIFICACIÓ UNIVERSAL */}
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap z-10">
                        {/* Font */}
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold shadow-xs ${
                            item.source === 'Wallapop'
                              ? 'bg-emerald-600 text-white'
                              : item.source === 'eBay'
                              ? 'bg-blue-600 text-white'
                              : item.source === 'Etsy'
                              ? 'bg-amber-600 text-white'
                              : item.source === 'Todocoleccion'
                              ? 'bg-rose-600 text-white'
                              : 'bg-indigo-600 text-white'
                          }`}
                        >
                          {item.source}
                        </span>

                        {/* Estat de verificació universal */}
                        {item.verificationStatus === 'disponible_verificat' && (
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-emerald-950/85 text-emerald-300 border border-emerald-400/30 backdrop-blur-xs flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                            <span>Disponible verificat</span>
                          </span>
                        )}

                        {item.verificationStatus === 'no_disponible' && (
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-slate-900/85 text-amber-300 border border-amber-400/30 backdrop-blur-xs flex items-center gap-1">
                            <FileText className="w-2.5 h-2.5 text-amber-400" />
                            <span>Arxiu / Venut</span>
                          </span>
                        )}

                        {item.verificationStatus === 'no_verificat' && (
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-slate-900/85 text-slate-300 border border-slate-600/30 backdrop-blur-xs flex items-center gap-1">
                            <Radio className="w-2.5 h-2.5 text-slate-400" />
                            <span>No verificat</span>
                          </span>
                        )}

                        {item.verificationStatus === 'error_verificacio' && (
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-rose-950/85 text-rose-300 border border-rose-400/30 backdrop-blur-xs flex items-center gap-1">
                            <AlertCircle className="w-2.5 h-2.5 text-rose-400" />
                            <span>Error verificació</span>
                          </span>
                        )}
                      </div>

                      {/* BADGE INFERIOR: CLASSIFICACIÓ PERICIAL */}
                      <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1.5 flex-wrap">
                        {item.expertScore && (
                          <span
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md shadow-xs flex items-center gap-1 ${
                              classification === 'directe'
                                ? 'bg-emerald-900/90 text-emerald-200 border border-emerald-400/40'
                                : classification === 'parcial_orientatiu'
                                ? 'bg-amber-900/90 text-amber-200 border border-amber-400/40'
                                : 'bg-rose-900/90 text-rose-200 border border-rose-400/40'
                            }`}
                          >
                            <ShieldCheck className="w-3 h-3" />
                            <span>
                              {classification === 'directe'
                                ? `Comparable Directe · ${item.expertScore.totalScore}/100`
                                : classification === 'parcial_orientatiu'
                                ? `Orientatiu · ${item.expertScore.totalScore}/100`
                                : `Descartat · ${item.expertScore.totalScore}/100`}
                            </span>
                          </span>
                        )}

                        <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-black/70 text-slate-200 backdrop-blur-xs">
                          {item.priceType === 'vendut' ? 'Venda efectiva' : 'Preu anunciat'}
                        </span>
                      </div>
                    </div>

                    {/* DADES DE L'ANUNCI */}
                    <div className="p-4 space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-bold text-xs text-slate-900 dark:text-white leading-snug line-clamp-2">
                            {item.title}
                          </h5>
                          <div className="text-right shrink-0">
                            <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
                              {item.price} {item.currency}
                            </div>
                            {item.realizedPrice && item.realizedPrice !== item.price && (
                              <span className="text-[10px] text-slate-400 block">
                                Remat: {item.realizedPrice} €
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                          {item.city && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span>{item.city}</span>
                            </span>
                          )}
                          {item.publishedAt && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <span>{item.publishedAt}</span>
                            </span>
                          )}
                        </div>

                        {item.description && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed pt-1 border-t border-slate-100 dark:border-slate-800">
                            {item.description}
                          </p>
                        )}
                      </div>

                      {/* SECCIÓ DE COMPARACIÓ VISUAL GEMINI */}
                      {item.visualComparison && item.visualComparison.analyzable ? (
                        <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/50 space-y-2">
                          <div className="flex items-center justify-between text-xs font-semibold text-purple-900 dark:text-purple-200">
                            <div className="flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                              <span>Similitud visual Gemini:</span>
                            </div>
                            <span className="font-black text-purple-700 dark:text-purple-300">
                              {item.visualComparison.score}%
                            </span>
                          </div>

                          <div className="w-full bg-purple-200 dark:bg-purple-900/50 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-purple-600 h-full rounded-full transition-all"
                              style={{ width: `${item.visualComparison.score}%` }}
                            />
                          </div>

                          {/* Trets coincidents i discrepàncies */}
                          <div className="text-[10px] space-y-1 pt-1">
                            {item.visualComparison.observations.slice(0, 2).map((obs, idx) => (
                              <div key={idx} className="flex items-start gap-1 text-emerald-800 dark:text-emerald-300 font-medium">
                                <Check className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                                <span className="line-clamp-1">{obs}</span>
                              </div>
                            ))}
                            {item.visualComparison.discrepancies.slice(0, 1).map((disc, idx) => (
                              <div key={idx} className="flex items-start gap-1 text-amber-800 dark:text-amber-300 font-medium">
                                <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                                <span className="line-clamp-1">{disc}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between pt-1">
                          <button
                            type="button"
                            onClick={() => runVisualComparisonForItem(item)}
                            disabled={isAnalyzingVisual || !item.imageUrl}
                            className="flex items-center gap-1 text-[11px] font-bold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer disabled:opacity-40"
                          >
                            <Sparkles className={`w-3 h-3 ${isAnalyzingVisual ? 'animate-spin' : ''}`} />
                            <span>{isAnalyzingVisual ? 'Analitzant imatges...' : 'Analitzar amb Gemini AI (Visió)'}</span>
                          </button>
                          {!item.imageUrl && (
                            <span className="text-[10px] text-slate-400">Sense foto per contrast</span>
                          )}
                        </div>
                      )}

                      {/* DESGLOSSAMENT DE PUNTUACIÓ AUDITABLE */}
                      {item.expertScore && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => toggleBreakdown(item.id)}
                            className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                          >
                            <span>Desglossament de barem pericial</span>
                            {isExpandedBreakdown ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>

                          {isExpandedBreakdown && (
                            <div className="mt-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-[10px] space-y-1 font-mono text-slate-600 dark:text-slate-300">
                              <div className="flex justify-between">
                                <span>Tipologia obligatòria (max 25):</span>
                                <span className="font-bold text-emerald-600">{item.expertScore.scoringBreakdown.typology}/25</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Silueta visual morfològica (max 25):</span>
                                <span>{item.expertScore.scoringBreakdown.visualSilhouette}/25</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Materials i fusta (max 18):</span>
                                <span>{item.expertScore.scoringBreakdown.materials}/18</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Estil i època (max 15):</span>
                                <span>{item.expertScore.scoringBreakdown.style}/15</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Estat i restauració (max 14):</span>
                                <span>{item.expertScore.scoringBreakdown.condition}/14</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Dimensions i escala (max 8):</span>
                                <span>{item.expertScore.scoringBreakdown.dimensions}/8</span>
                              </div>
                              <div className="pt-1 border-t border-slate-200 dark:border-slate-700 flex justify-between font-bold text-slate-900 dark:text-white">
                                <span>Puntuació Total Pericial:</span>
                                <span>{item.expertScore.totalScore} / 100</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ACCIONS INFERIORS */}
                  <div className="p-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      {/* Descartar de la valoració */}
                      <button
                        type="button"
                        onClick={() => discardItem(item.id)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                        title="Eliminar de l'estimació de preu i ocultar de la llista"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Descartar</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        {/* Botó comprovar URL en directe */}
                        <button
                          type="button"
                          onClick={() => verifyListingLive(item)}
                          disabled={isVerifying}
                          className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer disabled:opacity-50"
                          title="Comprova l'estat HTTP actiu de l'anunci"
                        >
                          <RefreshCw className={`w-3 h-3 ${isVerifying ? 'animate-spin' : ''}`} />
                          <span>{isVerifying ? 'Verificant...' : 'Verificar URL'}</span>
                        </button>

                        {/* Enllaç directe individual a l'anunci */}
                        {item.isActiveAd ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 shadow-2xs cursor-pointer"
                            title={`Obre directament l'anunci original a ${item.source}`}
                          >
                            <span>Veure anunci directe</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (item.archiveExtract) {
                                setSelectedExtract({ item, extract: item.archiveExtract });
                              }
                            }}
                            className="flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 dark:text-amber-300 transition-colors bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800 shadow-2xs cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Extracte d'arxiu</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL PER MOSTRAR EXTRACTE D'ARXIU DOCUMENTAL */}
      {selectedExtract && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-500" />
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Extracte literal d'anunci arxivat / venut
                  </h4>
                </div>
                <p className="text-[11px] text-slate-500">
                  Comprovació de fidelitat per a anuncis retirats del portal
                </p>
              </div>
              <button
                onClick={() => setSelectedExtract(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-500">Portal d'origen:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {selectedExtract.extract.source}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-500">Preu efectiu / remat:</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">
                    {selectedExtract.extract.originalPrice} {selectedExtract.extract.originalCurrency}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-500">Data de registre:</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {selectedExtract.extract.originalDate}
                  </span>
                </div>
                {selectedExtract.extract.sellerCity && (
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-500">Localització:</span>
                    <span className="text-slate-700 dark:text-slate-300">
                      {selectedExtract.extract.sellerCity}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-700 dark:text-slate-300 block">
                  Títol literal de l'anunci:
                </span>
                <p className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium">
                  {selectedExtract.extract.originalTitle}
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-700 dark:text-slate-300 block">
                  Transcripció íntegra de la descripció del venedor:
                </span>
                <p className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed whitespace-pre-wrap">
                  {selectedExtract.extract.fullDescription}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-300 space-y-1">
                <span className="font-bold block">Motiu de conservació documental:</span>
                <p>{selectedExtract.extract.archiveReason}</p>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2">
                {selectedExtract.item.url ? (
                  <a
                    href={selectedExtract.item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 font-semibold cursor-pointer"
                  >
                    <span>Fitxa original de l'anunci</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => setSelectedExtract(null)}
                  className="px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs cursor-pointer"
                >
                  Tancar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PER AMPLIAR FOTOGRAFIA ORIGINAL */}
      {selectedPhoto && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl space-y-3">
            <div className="p-3 border-b border-slate-800 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-300 font-semibold truncate flex-1">
                {selectedPhoto.title}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {selectedPhoto.directUrl && (
                  <a
                    href={selectedPhoto.directUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-lg transition-colors shadow-xs cursor-pointer"
                    title="Obre la fitxa de l'anunci original en una pestanya nova"
                  >
                    <span>Obrir anunci original</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-3 flex items-center justify-center bg-black/40">
              <img
                src={cleanMarketImageUrl(selectedPhoto.url)}
                alt={selectedPhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}

      {/* MODAL PER AFEGIR ANUNCI MANUAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Afegir testimoni de compravenda manual
              </h4>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddManualItem} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Títol de l'anunci:</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Aparador fusta massissa 2 portes"
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Preu (€):</label>
                  <input
                    type="number"
                    required
                    placeholder="Ex: 85"
                    value={manualPrice}
                    onChange={(e) => setManualPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Estat:</label>
                  <select
                    value={manualCondition}
                    onChange={(e) => setManualCondition(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="raw">En brut / Per restaurar</option>
                    <option value="upcycled">Upcycling / Transformat</option>
                    <option value="vintage">Vintage original</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Portal font:</label>
                  <select
                    value={manualSource}
                    onChange={(e) => setManualSource(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="Wallapop">Wallapop</option>
                    <option value="eBay">eBay</option>
                    <option value="Etsy">Etsy</option>
                    <option value="Todocoleccion">Todocoleccion</option>
                    <option value="Milanuncios">Milanuncios</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Ciutat:</label>
                  <input
                    type="text"
                    placeholder="Ex: Sabadell"
                    value={manualCity}
                    onChange={(e) => setManualCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">URL directa de l'anunci:</label>
                <input
                  type="url"
                  placeholder="https://es.wallapop.com/item/..."
                  value={manualUrl}
                  onChange={(e) => setManualUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">URL fotografia original (opcional):</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={manualImage}
                  onChange={(e) => setManualImage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-slate-400">Si no disposa de fotografia original, deixar en blanc.</span>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-xl text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Cancel·lar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Afegir testimoni
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
