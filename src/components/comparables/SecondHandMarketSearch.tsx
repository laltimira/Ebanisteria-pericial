import React, { useState, useMemo, useEffect } from 'react';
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
  CameraOff
} from 'lucide-react';
import {
  SecondHandComparable,
  SecondHandSearchFilters,
  ItemConditionCategory,
  SecondHandMarketSummary,
  SecondHandArchiveExtract
} from '../../types/secondHand.ts';

interface SecondHandMarketSearchProps {
  initialQuery?: string;
  dossierId?: string;
  pieceType?: string;
  detectedCondition?: string;
  targetProfile?: import('../../types/secondHand.ts').ComparableTargetProfile;
}

export const SecondHandMarketSearch: React.FC<SecondHandMarketSearchProps> = ({
  initialQuery = 'Aparador',
  dossierId,
  pieceType = 'Aparador',
  targetProfile
}) => {
  // 1. Cerca senzilla - Estat de filtres
  const [query, setQuery] = useState(initialQuery);
  const [translatedSpanishQuery, setTranslatedSpanishQuery] = useState('aparador');
  const [conditionFilter, setConditionFilter] = useState<'all' | 'raw' | 'upcycled'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'wallapop' | 'ebay' | 'etsy' | 'todocoleccion' | 'milanuncios'>('all');
  const [onlyActiveAds, setOnlyActiveAds] = useState(false);
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');

  // 2. Resultats i testimonis descartats
  const [activeItems, setActiveItems] = useState<SecondHandComparable[]>([]);
  const [discardedItems, setDiscardedItems] = useState<SecondHandComparable[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [isLiveScraping, setIsLiveScraping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sourceInfo, setSourceInfo] = useState<string>('');
  const [sourceStatus, setSourceStatus] = useState<Array<{ source: string; status: string; detail: string; candidates: number }>>([]);

  // 3. Modals per a fotos i extractes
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

  // 4. Afegir testimoni manual
  const [showAddModal, setShowAddModal] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualPrice, setManualPrice] = useState<number | ''>('');
  const [manualCondition, setManualCondition] = useState<ItemConditionCategory>('upcycled');
  const [manualSource, setManualSource] = useState<'Wallapop' | 'Etsy' | 'Vinted' | 'Milanuncios'>('Wallapop');
  const [manualUrl, setManualUrl] = useState('');
  const [manualCity, setManualCity] = useState('');
  const [auditRecords, setAuditRecords] = useState<Array<{ id?: string; url?: string; title?: string; reason: string }>>([]);
  const [manualImage, setManualImage] = useState('');

  // Executar cerca
  const executeSearch = async (searchTerm = query) => {
    setLoading(true);
    setIsLiveScraping(true);
    setError(null);
    setSourceInfo('');
    setSourceStatus([]);

    try {
      const response = await fetch('/api/peritaje/second-hand-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({
          filters: {
            query: searchTerm,
            // Retrieve a broad candidate set once; these controls filter the
            // retained results locally and must not trigger an empty non-live
            // request or another paid Actor run.
            condition: 'all',
            source: 'all',
            sortBy: 'newest',
            onlyActiveAds: false,
            targetProfile: { ...targetProfile, typology: targetProfile?.typology || pieceType }
          },
          includeLiveApify: true,
          includeWallapop: false
        })
      });

      if (!response.ok || !response.body) throw new Error(`Error en iniciar la cerca (HTTP ${response.status}).`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let data: any;
      const handleEvent = (rawEvent: string) => {
        const payload = rawEvent.split('\n').find((line) => line.startsWith('data: '))?.slice(6);
        if (!payload) return;
        const event = JSON.parse(payload);
        if (event.type === 'progress' && event.status) {
          setSourceStatus((current) => {
            const next = current.filter((entry) => entry.source !== event.status.source);
            return [...next, event.status];
          });
        } else if (event.type === 'result') data = event.result;
        else if (event.type === 'error') throw new Error(event.error || 'Error en cercar testimonis de mercat.');
      };
      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';
        for (const event of events) handleEvent(event);
        if (done) break;
      }
      if (buffer.trim()) handleEvent(buffer);
      if (!data?.success) throw new Error(data?.error || data?.sourceInfo || 'La cerca no ha retornat cap resultat final.');

      setSourceInfo(data.sourceInfo || '');
      setSourceStatus(data.sourceStatus || []);
      setAuditRecords(data.audit || []);
      setTranslatedSpanishQuery(data.translatedSpanishQuery || searchTerm);

      // Tots els anuncis rebuts s'inclouen per defecte a la llista activa
      const fetched: SecondHandComparable[] = (data.items || []).map((item: SecondHandComparable) => item);

      setActiveItems(fetched);
      setDiscardedItems([]);
      setHasSearched(true);
    } catch (err: any) {
      console.error('Error al cercador de segona mà:', err);
      setError(err?.message || 'Error en carregar anuncis');
    } finally {
      setLoading(false);
      setIsLiveScraping(false);
    }
  };

  // Fetch live comparables once when the appraisal section opens. Later filter
  // changes are applied to this retained result set instead of clearing it.
  useEffect(() => {
    void executeSearch();
  }, []);

  const matchesFilters = (item: SecondHandComparable) => {
      if (conditionFilter !== 'all' && item.conditionCategory !== conditionFilter) return false;
      if (sourceFilter !== 'all' && item.source.toLowerCase() !== sourceFilter.toLowerCase()) return false;
      if (onlyActiveAds && item.availability !== 'Disponible verificat') return false;
      if (minPrice !== '' && item.price < Number(minPrice)) return false;
      if (maxPrice !== '' && item.price > Number(maxPrice)) return false;
      return true;
  };

  const filteredActiveItems = useMemo(() => {
    const filtered = activeItems.filter(matchesFilters);
    if (sortBy === 'price_asc') filtered.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') filtered.sort((a, b) => b.price - a.price);
    else filtered.sort((a, b) => Number(b.availability === 'Disponible verificat') - Number(a.availability === 'Disponible verificat'));
    return filtered;
  }, [activeItems, conditionFilter, sourceFilter, onlyActiveAds, minPrice, maxPrice, sortBy]);

  const visibleItems = useMemo(() => filteredActiveItems.filter((item) =>
    item.admissionStatus === 'admitted' && item.includedInCalculation === true &&
    item.availability === 'Disponible verificat' && item.similarity?.accepted === true
  ), [filteredActiveItems]);

  const searchCounters = useMemo(() => ({
    examined: activeItems.length + discardedItems.length + auditRecords.length,
    admitted: activeItems.filter((item) => item.admissionStatus === 'admitted' && item.includedInCalculation === true).length,
    pending: activeItems.filter((item) => item.admissionStatus === 'pending' || !item.admissionStatus).length,
    excluded: activeItems.filter((item) => item.admissionStatus === 'excluded').length + auditRecords.length,
    manuallyRemoved: discardedItems.length
  }), [activeItems, discardedItems, auditRecords]);

  const admissionReasonCounts = useMemo(() => {
    const labels: Record<string, string> = {
      availability_unverified: 'Disponibilitat no verificada',
      unavailable: 'Anunci no disponible',
      unsupported_currency: 'Moneda no compatible',
      scale_mismatch: 'Miniatura o moble a escala',
      text_typology_mismatch: 'Tipologia textual incompatible',
      text_similarity_low: 'Similitud textual baixa',
      visual_set_inconsistent: 'Fotos contradictòries',
      visual_typology_mismatch: 'Tipologia visual incompatible',
      visual_inconclusive: 'Anàlisi visual no concloent',
      missing_target_profile: 'Falta el perfil de la peça'
    };
    const counts = new Map<string, number>();
    activeItems.forEach((item) => {
      const key = item.admissionReasonCode;
      if (key && item.admissionStatus) {
        const statusKey = `${item.admissionStatus}:${key}`;
        counts.set(statusKey, (counts.get(statusKey) || 0) + 1);
      }
    });
    if (auditRecords.length) counts.set('invalid_source_data', auditRecords.length);
    const auditLabel = 'Dades mínimes o URL invàlides';
    return [...counts.entries()]
      .map(([key, count]) => {
        if (key === 'invalid_source_data') return { label: auditLabel, count };
        const [status, reason] = key.split(':');
        const statusLabel = status === 'pending' ? 'Pendent' : 'Exclòs';
        return { label: `${statusLabel} — ${labels[reason] || 'Altres motius'}`, count };
      })
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [activeItems, auditRecords]);

  // REGLE CLAU: NO MOSTRAR TESTIMONIS NO TINGUTS EN COMPTE EN L'ESTIMACIÓ
  // Si l'usuari descarta un anunci, s'elimina immediatament de la llista visible
  const discardItem = (id: string) => {
    const itemToDiscard = activeItems.find((it) => it.id === id);
    if (!itemToDiscard) return;

    setActiveItems((prev) => prev.filter((it) => it.id !== id));
    setDiscardedItems((prev) => [{ ...itemToDiscard, includedInCalculation: false }, ...prev]);
  };

  // Recuperar un anunci descartat
  const restoreDiscardedItem = (id: string) => {
    const itemToRestore = discardedItems.find((it) => it.id === id);
    if (!itemToRestore) return;

    setDiscardedItems((prev) => prev.filter((it) => it.id !== id));
    setActiveItems((prev) => [{
      ...itemToRestore,
      includedInCalculation: itemToRestore.admissionStatus === 'admitted' &&
        itemToRestore.availability === 'Disponible verificat' && itemToRestore.similarity?.accepted === true
    }, ...prev]);
  };

  // Recuperar tots els anuncis descartats
  const restoreAllDiscarded = () => {
    const restored = discardedItems.map((item) => ({
      ...item,
      includedInCalculation: item.admissionStatus === 'admitted' &&
        item.availability === 'Disponible verificat' && item.similarity?.accepted === true
    }));
    setActiveItems((prev) => [...prev, ...restored]);
    setDiscardedItems([]);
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
      url: manualUrl,
      imageUrl: manualImage.trim(),
      source: manualSource,
      channelType: manualCondition === 'upcycled' ? 'craft_upcycling' : 'particular',
      conditionCategory: manualCondition,
      conditionLabel: manualCondition === 'upcycled' ? 'Upcycling acabat / Transformat' : 'En brut / Per restaurar',
      description: 'Testimoni afegit manualment per l\'usuari per al contrast directe.',
      city: manualCity || undefined,
      isActiveAd: false,
      availability: 'No verificat',
      admissionReason: 'Descartat del càlcul: un testimoni manual no està verificat fins a comprovar-ne la URL i comparabilitat.',
      includedInCalculation: false
    };

    setActiveItems((prev) => [newItem, ...prev]);
    setShowAddModal(false);
    setManualTitle('');
    setManualPrice('');
    setManualUrl('');
    setManualImage('');
  };

  // 4. CÀLCUL TRANSPARENT SENSE FILTRES OPACS
  // Les mètriques econòmiques es calculen exclusivament amb testimonis admesos.
  const marketSummary: SecondHandMarketSummary = useMemo(() => {
    if (visibleItems.length === 0) {
      return {
        totalWitnesses: searchCounters.examined,
        includedWitnesses: 0,
        minPrice: 0,
        maxPrice: 0,
        averagePrice: 0,
        rawCount: 0,
        rawAveragePrice: 0,
        upcycledCount: 0,
        upcycledAveragePrice: 0,
        estimatedTransformationMargin: 0
      };
    }

    const includedItems = visibleItems.filter((it) => it.includedInCalculation === true && it.availability === 'Disponible verificat' && it.similarity?.accepted === true);
    if (includedItems.length === 0) {
      return { totalWitnesses: searchCounters.examined, includedWitnesses: 0, minPrice: 0, maxPrice: 0,
        averagePrice: 0, rawCount: 0, rawAveragePrice: 0, upcycledCount: 0, upcycledAveragePrice: 0,
        estimatedTransformationMargin: 0 };
    }
    const prices = includedItems.map((it) => it.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const sum = prices.reduce((acc, val) => acc + val, 0);
    const averagePrice = Math.round(sum / includedItems.length);

    const rawItems = includedItems.filter((it) => it.conditionCategory === 'raw');
    const rawSum = rawItems.reduce((acc, it) => acc + it.price, 0);
    const rawAveragePrice = rawItems.length > 0 ? Math.round(rawSum / rawItems.length) : 0;

    const upcycledItems = includedItems.filter((it) => it.conditionCategory === 'upcycled');
    const upcycledSum = upcycledItems.reduce((acc, it) => acc + it.price, 0);
    const upcycledAveragePrice = upcycledItems.length > 0 ? Math.round(upcycledSum / upcycledItems.length) : 0;

    const estimatedTransformationMargin =
      upcycledAveragePrice > 0 && rawAveragePrice > 0
        ? Math.max(0, upcycledAveragePrice - rawAveragePrice)
        : 0;

    return {
      totalWitnesses: searchCounters.examined,
      includedWitnesses: includedItems.length,
      minPrice,
      maxPrice,
      averagePrice,
      rawCount: rawItems.length,
      rawAveragePrice,
      upcycledCount: upcycledItems.length,
      upcycledAveragePrice,
      estimatedTransformationMargin
    };
  }, [visibleItems, searchCounters.examined]);

  return (
    <div className="space-y-6">
      {(sourceInfo || loading || sourceStatus.length > 0) && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 space-y-1"><p>{loading ? 'Evolució de la cerca en directe:' : sourceInfo}</p>{sourceStatus.length > 0 && <ul className="list-disc pl-4">{sourceStatus.map((source) => <li key={source.source}>{source.source}: {source.detail}</li>)}</ul>}</div>}
      {/* CAPÇALERA DE LA SECCIÓ */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Cerca multicriteri de mercat de segona mà
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
                Prova actual: Etsy. eBay i Wallapop estan pausats.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
            <button
              onClick={() => executeSearch()}
              disabled={loading || isLiveScraping}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
              title="Consulta les fonts de mercat configurades en directe"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLiveScraping ? 'animate-spin' : ''}`} />
              <span>{isLiveScraping ? 'Consultant fonts...' : 'Cercar a diverses fonts'}</span>
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Afegir anunci manual</span>
            </button>
          </div>
        </div>

        {/* DEFINICIÓ DE LA CERCA SENZILLA */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
          {/* 1. Formulari de cerca en català amb traducció automàtica al castellà */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeSearch();
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ex. Aparador fusta, aparador per restaurar, còmoda vintage..."
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{loading ? 'Cercant...' : 'Cercar testimonis'}</span>
            </button>
          </form>

          {/* Traducció automàtica al castellà per a Wallapop i Milanuncios */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Terme cercat a Wallapop i Milanuncios en castellà:{' '}
                <strong className="text-emerald-700 dark:text-emerald-300 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800 font-mono">
                  {translatedSpanishQuery}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              <a
                href={`https://es.wallapop.com/app/search?keywords=${encodeURIComponent(translatedSpanishQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:underline"
              >
                <span>Cerca directa a Wallapop</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-slate-300">·</span>
              <a
                href={`https://www.milanuncios.com/anuncios/?s=${encodeURIComponent(translatedSpanishQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:underline"
              >
                <span>Cerca a Milanuncios</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Suggeriments ràpids per tipologia */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <span className="text-[11px] font-semibold text-slate-400">Suggeriments ràpids:</span>
            {['Aparador', 'Aparador upcycling', 'Aparador per restaurar', 'Còmoda vintage', 'Taula de fusta'].map(
              (tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setQuery(tag);
                    void executeSearch(tag);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] transition-colors border ${
                    query.toLowerCase() === tag.toLowerCase()
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 font-bold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {tag}
                </button>
              )
            )}
          </div>

          {/* 2. Selecció d'Estat del Moble (Criteri clau per a restauradores) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setConditionFilter('raw')}
              className={`p-3 rounded-xl border text-left transition-all flex items-start gap-3 ${
                conditionFilter === 'raw'
                  ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30 ring-2 ring-amber-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  🟡 En brut / Per restaurar
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Preu d'adquisició base abans de treballar-hi (habitual: 50€ – 110€)
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setConditionFilter('upcycled')}
              className={`p-3 rounded-xl border text-left transition-all flex items-start gap-3 ${
                conditionFilter === 'upcycled'
                  ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  🟢 Upcycling / Transformat
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Preu de venda del moble modificat o pintat (habitual: 220€ – 380€)
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setConditionFilter('all')}
              className={`p-3 rounded-xl border text-left transition-all flex items-start gap-3 ${
                conditionFilter === 'all'
                  ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/30 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                <Layers className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  ⚪ Tots els estats
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Mostra tant peces en brut com acabades per contrastar el marge
                </p>
              </div>
            </button>
          </div>

          {/* 3. Filtres secundaris: Portal, Només anuncis actius i Ordenació */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-slate-400">Portal:</span>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-800">
                {(['all', 'wallapop', 'ebay', 'etsy', 'todocoleccion', 'milanuncios'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSourceFilter(s)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      sourceFilter === s
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    {s === 'all' ? 'Tots' : s === 'wallapop' ? 'Wallapop' : s === 'ebay' ? 'eBay' : s === 'etsy' ? 'Etsy' : s === 'todocoleccion' ? 'Todocoleccion' : 'Milanuncios'}
                  </button>
                ))}
              </div>
            </div>

            {/* Toggle de priorització d'anuncis actius */}
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={onlyActiveAds}
                  onChange={(e) => setOnlyActiveAds(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-semibold">Només anuncis actius en directe</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">Ordre:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden"
              >
                <option value="newest">Més recents / Prioritat actius</option>
                <option value="price_asc">Preu: de menor a major</option>
                <option value="price_desc">Preu: de major a menor</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* RESULTAT DIRECTE SENSE FILTRES OPACS: QUADRE DE CÀLCUL TRANSPARENT */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </span>
              <h4 className="font-bold text-base text-slate-900 dark:text-white">
                Preu de referència calculat de forma transparent
              </h4>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {marketSummary.includedWitnesses > 0
                ? 'Mitjana de preus anunciats dels testimonis disponibles i comparables. No representa preus de venda efectius.'
                : 'Sense testimonis comparables suficients'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>{marketSummary.includedWitnesses} anuncis verificats i comparables</span>
            </span>
          </div>
        </div>

        {/* Mètriques matemàtiques clares */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
              Preu anunciat mitjà
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {marketSummary.averagePrice > 0 ? `${marketSummary.averagePrice} €` : '—'}
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {marketSummary.includedWitnesses > 0
                ? `Mitjana dels ${marketSummary.includedWitnesses} anuncis`
                : 'Cap anunci seleccionat'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
              Ventall de preus anunciats
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {marketSummary.minPrice > 0 ? `${marketSummary.minPrice} – ${marketSummary.maxPrice} €` : '—'}
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">Mínim i màxim reals d'anunci</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <span>Base en brut ({marketSummary.rawCount})</span>
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {marketSummary.rawAveragePrice > 0 ? `${marketSummary.rawAveragePrice} €` : '—'}
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">Adquisició per restaurar</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Transformats ({marketSummary.upcycledCount})</span>
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {marketSummary.upcycledAveragePrice > 0 ? `${marketSummary.upcycledAveragePrice} €` : '—'}
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">Venda moble transformat</span>
          </div>
        </div>

        {/* Desglossament del marge de transformació si hi ha ambdós tipus */}
        {marketSummary.rawAveragePrice > 0 && marketSummary.upcycledAveragePrice > 0 && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-medium">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Marge estimat d'intervenció (mà d'obra + pintura/materials):</strong> aproximadament{' '}
                <strong className="underline decoration-emerald-500 decoration-2 font-bold">
                  +{marketSummary.estimatedTransformationMargin} €
                </strong>{' '}
                respecte al moble en brut.
              </span>
            </div>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-mono">
              ({marketSummary.upcycledAveragePrice}€ - {marketSummary.rawAveragePrice}€)
            </span>
          </div>
        )}
      </div>

      {/* LLISTAT DE TESTIMONIS REALS (CARD GRID) - NOMÉS MOSTRA ELS INCLOSOS AL CÀLCUL */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Anuncis examinats i testimonis avaluats</span>
            <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono font-bold">
              {searchCounters.examined} examinats
            </span>
          </h4>

          <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">{searchCounters.admitted} admesos</span>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">{searchCounters.pending} pendents</span>
            <span className="rounded-full bg-slate-200 px-2.5 py-1 text-slate-700">{searchCounters.excluded} exclosos</span>
            {searchCounters.manuallyRemoved > 0 && <span className="rounded-full bg-rose-100 px-2.5 py-1 text-rose-800">{searchCounters.manuallyRemoved} retirats manualment</span>}
          </div>

          {discardedItems.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 text-[11px]">
                {discardedItems.length} testimonis retirats manualment
              </span>
              <button
                onClick={restoreAllDiscarded}
                className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1"
              >
                <Undo2 className="w-3 h-3" />
                <span>Recuperar testimonis retirats</span>
              </button>
            </div>
          )}
        </div>

        {!loading && hasSearched && admissionReasonCounts.length > 0 && (
          <section aria-label="Motius agregats de revisió" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3">
            <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">Motius agregats de pendents i descartats</h5>
            <div className="flex flex-wrap gap-2">
              {admissionReasonCounts.map(({ label, count }) => (
                <span key={label} className="rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[10px] text-slate-600 dark:text-slate-300">
                  {label}: <strong>{count}</strong>
                </span>
              ))}
            </div>
            <p className="mt-2 text-[10px] text-slate-500">Només es mostren totals; els anuncis pendents i exclosos continuen ocults i no entren al càlcul.</p>
          </section>
        )}

        {loading && (
          <div className="p-12 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
            <RefreshCw className="w-6 h-6 animate-spin text-emerald-600 mx-auto" />
            <p className="text-xs text-slate-500">Cercant anuncis reals de compravenda...</p>
          </div>
        )}

        {!loading && !hasSearched && activeItems.length === 0 && (
          <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
            <Search className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Inicia una cerca en directe per carregar testimonis actuals.</p>
          </div>
        )}

        {!loading && hasSearched && visibleItems.length === 0 && (
          <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
            <AlertCircle className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Sense testimonis comparables suficients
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
                Cal una URL d'article verificable i evidència suficient que coincideixi amb la tipologia de la peça.
              </p>
            )}
          </div>
        )}

        {!loading && visibleItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleItems.map((item) => {
              const isUpcycled = item.conditionCategory === 'upcycled';

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden flex flex-col justify-between transition-all hover:shadow-xs"
                >
                  {/* Foto de l'anunci i badges */}
                  <div className="relative aspect-4/3 bg-slate-100 dark:bg-slate-800/80 overflow-hidden group flex items-center justify-center">
                    {item.imageUrl && !failedImages.has(item.id) ? (
                      <>
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          onError={() => {
                            // En cap cas carregar cap imatge de recanvi o stock si falla l'original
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
                              url: item.imageUrl,
                              title: item.title,
                              directUrl: item.url,
                              source: item.source
                            })
                          }
                          className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-xs transition-colors z-10"
                          title="Ampliar fotografia original"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      /* Si la fotografia original no està disponible: NO carregar cap imatge */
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

                    {/* Font de l'anunci i estat actiu */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold shadow-xs ${
                          item.source === 'Wallapop'
                            ? 'bg-emerald-600 text-white'
                            : item.source === 'Etsy'
                            ? 'bg-amber-600 text-white'
                            : 'bg-blue-600 text-white'
                        }`}
                      >
                        {item.isDemoData ? `${item.source} · mostra` : item.source}
                      </span>

                      {item.isDemoData ? (
                        <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-amber-950/85 text-amber-200 border border-amber-400/30 backdrop-blur-xs flex items-center gap-1">
                          <Info className="w-2.5 h-2.5" />
                          <span>Dada de mostra · no verificada</span>
                        </span>
                      ) : item.availability ? (
                        <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-emerald-950/85 text-emerald-300 border border-emerald-400/30 backdrop-blur-xs flex items-center gap-1">
                          <Radio className="w-2.5 h-2.5 text-emerald-400" />
                          <span>{item.availability}</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-slate-900/85 text-slate-300 border border-slate-600/30 backdrop-blur-xs flex items-center gap-1">
                          <FileText className="w-2.5 h-2.5 text-amber-400" />
                          <span>Arxiu / Venut</span>
                        </span>
                      )}
                    </div>

                    {/* Badge d'Estat del moble */}
                    <div className="absolute bottom-2.5 left-2.5">
                      <span
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md shadow-xs flex items-center gap-1 ${
                          isUpcycled
                            ? 'bg-emerald-900/85 text-emerald-200 border border-emerald-400/30'
                            : 'bg-amber-900/85 text-amber-200 border border-amber-400/30'
                        }`}
                      >
                        {isUpcycled ? <Sparkles className="w-3 h-3 text-emerald-400" /> : <Wrench className="w-3 h-3 text-amber-400" />}
                        <span>{item.conditionLabel}</span>
                      </span>
                    </div>
                  </div>

                  {/* Informació de l'anunci */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h5 className="font-bold text-xs text-slate-900 dark:text-white leading-snug line-clamp-2">
                          {item.title}
                        </h5>
                        <div title="Preu anunciat; no és un preu de venda efectiu" className="text-base font-black text-emerald-600 dark:text-emerald-400 shrink-0">
                          {item.price} {item.currency}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 text-[9px]">
                        <span className={`rounded px-1.5 py-0.5 font-bold ${item.admissionStatus === 'admitted' ? 'bg-emerald-100 text-emerald-800' : item.admissionStatus === 'excluded' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                          {item.admissionStatus === 'admitted' ? 'ADMÈS' : item.admissionStatus === 'excluded' ? 'EXCLÒS' : 'PENDENT'}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">{item.sourceType === 'active_asking_price' ? `${item.source} · preu demanat` : 'Tipus de font no verificat'}</span>
                        {item.sourceLanguage && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">Idioma detectat: {item.sourceLanguage}</span>}
                        {item.canonicalTypology && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">Tipologia canònica: {item.canonicalTypology.replaceAll('_', ' ')}</span>}
                        {item.consultedAt && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">Consultat: {new Date(item.consultedAt).toLocaleString('ca-ES')}</span>}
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
                      {item.similarity && (
                        <div className="text-[10px] text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2 space-y-1">
                          <div className="font-semibold">Similitud {item.similarity.score}/100 · evidència {item.similarity.evidenceCoverage}%</div>
                          {item.similarity.factors.filter((factor) => factor.score !== null).map((factor) => (
                            <div key={factor.name}>{factor.name}: {factor.score}/100 — {factor.evidence}</div>
                          ))}
                          <div className={item.includedInCalculation ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}>{item.admissionReason}</div>
                        </div>
                      )}
                      {item.visualReview && (
                        <div className="text-[10px] text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2 space-y-1">
                          <div className="font-semibold">Revisió visual: {item.visualReview.status === 'conclusive' ? 'concloent' : item.visualReview.status === 'failed' ? 'error' : 'no concloent'} · {item.visualReview.analyzedListingImageCount}/{item.visualReview.listingImageCount} fotos de l’anunci{item.visualReview.photoSetSampled ? ' (mostra)' : ''} i {item.visualReview.evaluatedImageCount} de la peça avaluada{item.visualReview.modelUsed ? ` · ${item.visualReview.modelUsed}` : ''}</div>
                          <div>Tipologia visual: {item.visualReview.detectedTypology || 'indeterminada'} · coincidència: {item.visualReview.typologyMatch === true ? 'sí' : item.visualReview.typologyMatch === false ? 'no' : 'no concloent'} · confiança: {item.visualReview.confidence || 'no determinada'}</div>
                          <div>Coherència entre fotos de l’anunci: {item.visualReview.imageSetConsistent === true ? 'mateix moble' : item.visualReview.imageSetConsistent === false ? 'possibles mobles diferents' : 'no concloent'}</div>
                          {(item.visualReview.views || []).map((view, index) => <div key={`view-${index}`}>Vista: {view}</div>)}
                          {item.visualReview.observations.map((observation, index) => <div key={`obs-${index}`}>Observació visual: {observation}</div>)}
                          {item.visualReview.discrepancies.map((discrepancy, index) => <div key={`disc-${index}`} className="text-rose-700 dark:text-rose-300">Discrepància: {discrepancy}</div>)}
                          <div>{item.visualReview.reason}</div>
                        </div>
                      )}
                      {!item.similarity && item.admissionReason && <p className="text-[10px] text-rose-700 dark:text-rose-300">{item.admissionReason}</p>}
                    </div>

                    {/* Accions d'auditoria: Enllaç actiu o Extracte literal */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      {/* Botó per descartar del càlcul */}
                      <button
                        type="button"
                        onClick={() => discardItem(item.id)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2 py-1 rounded-lg transition-colors"
                        title="Eliminar de l'estimació de preu i ocultar de la llista"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Descartar de la valoració</span>
                      </button>

                      {/* Gestió d'enllaç actiu vs extracte d'arxiu */}
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 shadow-2xs"
                          title={`Obre directament l'anunci original a ${item.source}`}
                        >
                          <span>{item.availability === 'Disponible verificat' ? 'Veure anunci' : 'Obrir URL de l’anunci'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : item.archiveExtract ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (item.archiveExtract) {
                              setSelectedExtract({ item, extract: item.archiveExtract });
                            }
                          }}
                          className="flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-800 dark:text-amber-300 transition-colors bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-800"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Veure extracte</span>
                        </button>
                      ) : <span className="text-[10px] text-slate-500">Sense URL individual</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL PER MOSTRAR L'EXTRACTE DOCUMENTAL AUDITABLE D'UN ANUNCI ARXIVAT */}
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
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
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
                  <span className="font-semibold text-slate-500">Preu efectiu d'anunci:</span>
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
                    className="inline-flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 font-semibold"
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
                  className="px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs"
                >
                  Tancar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PER AMPLIAR FOTOGRAFIA */}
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
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-lg transition-colors shadow-xs"
                    title="Obre la fitxa de l'anunci original en una pestanya nova"
                  >
                    <span>Obrir anunci original</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-3 flex items-center justify-center bg-black/40">
              <img
                src={selectedPhoto.url}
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
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddManualItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Títol de l'anunci *
                </label>
                <input
                  type="text"
                  required
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="Ex. Aparador vintage fusta restaurat amb chalk paint"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Preu (€) *
                  </label>
                  <input
                    type="number"
                    required
                    value={manualPrice}
                    onChange={(e) => setManualPrice(e.target.value ? Number(e.target.value) : '')}
                    placeholder="250"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Portal
                  </label>
                  <select
                    value={manualSource}
                    onChange={(e) => setManualSource(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Wallapop">Wallapop</option>
                    <option value="Etsy">Etsy</option>
                    <option value="Milanuncios">Milanuncios</option>
                    <option value="Vinted">Vinted</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Estat del moble
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setManualCondition('raw')}
                    className={`py-2 px-2.5 rounded-xl border text-center font-bold ${
                      manualCondition === 'raw'
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    🟡 En brut
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualCondition('upcycled')}
                    className={`py-2 px-2.5 rounded-xl border text-center font-bold ${
                      manualCondition === 'upcycled'
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    🟢 Upcycled
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Enllaç URL de l'anunci (opcional)
                </label>
                <input
                  type="url"
                  value={manualUrl}
                  onChange={(e) => setManualUrl(e.target.value)}
                  placeholder="https://es.wallapop.com/item/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Enllaç de la imatge (opcional)
                </label>
                <input
                  type="url"
                  value={manualImage}
                  onChange={(e) => setManualImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-semibold"
                >
                  Cancel·lar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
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
