import React, { useEffect, useMemo, useState } from 'react';
import {
  Radar,
  Sparkles,
  TrendingDown,
  Search,
  Bookmark,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
  Plus,
  AlertTriangle,
  HelpCircle,
  SlidersHorizontal,
  DollarSign,
  TrendingUp,
  MessageSquare,
  Calendar,
  Clock,
  Radio,
  FileText,
  ArrowDownUp,
  ArrowDown,
  ArrowUp,
  MapPin,
  Image as ImageIcon,
  RefreshCw,
  XCircle,
  Globe,
  Layers,
  Info,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Trash2
} from 'lucide-react';
import { RadarOpportunity, WatchlistItem } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';
import { OpportunityDetailModal } from '../opportunities/OpportunityDetailModal.tsx';
import {
  OpportunitySortOption,
  sortOpportunitiesList,
  formatOrUnavailable
} from '../../utils/dateUtils.ts';
import {
  RADAR_PROVIDERS,
  RADAR_COUNTRIES,
  getCoordinatesForLocation,
  matchesProductLocation,
  convertApifyItemToOpportunity,
  mergeRefreshedRadarOpportunities,
} from '../../data/radarProviders.ts';

interface WallapopCategoryNode {
  id: number;
  name: string;
  path?: string;
  subcategories?: WallapopCategoryNode[];
}

interface WallapopProductOption extends WallapopCategoryNode { parentName: string; parentId: number }

function isFreshlyVerifiedWallapop(op: RadarOpportunity): boolean {
  if (op.availability !== 'Disponible verificat' || !op.availabilityVerifiedAt) return false;
  const timestamp = Date.parse(op.availabilityVerifiedAt);
  return Number.isFinite(timestamp) && Date.now() - timestamp >= 0 && Date.now() - timestamp < 6 * 60 * 60 * 1000;
}

function getFinalDescendants(node: WallapopCategoryNode, parentName: string, parentId: number): WallapopProductOption[] {
  const children = node.subcategories || [];
  if (!children.length) return [{ ...node, parentName, parentId }];
  return children.flatMap((child) => getFinalDescendants(child, parentName, parentId));
}

function visibleTree(nodes: WallapopCategoryNode[], selectedIds?: number[]): WallapopCategoryNode[] {
  if (selectedIds === undefined) return nodes;
  return nodes.flatMap((node) => {
    const children = visibleTree(node.subcategories || [], selectedIds);
    return selectedIds.includes(node.id) || children.length ? [{ ...node, subcategories: children }] : [];
  });
}

async function fetchWallapopCatalog(language: Language) {
  const response = await fetch(`/api/wallapop/categories?language=${language}`);
  const data = await response.json();
  if (!response.ok || !Array.isArray(data.categories)) {
    throw new Error(data.error || 'No s’ha pogut carregar el catàleg de Wallapop.');
  }
  return data;
}

const catalogLabels: Record<Language, { category: string; subcategory: string; typology: string; product: string; chooseCategory: string; chooseSubcategory: string; chooseTypology: string; chooseProduct: string }> = {
  ca: { category: 'Categoria', subcategory: 'Subcategoria', typology: 'Tipologia', product: 'Producte', chooseCategory: 'Tria una categoria', chooseSubcategory: 'Tria una subcategoria', chooseTypology: 'Tria una o més tipologies', chooseProduct: 'Tria un o més productes' },
  es: { category: 'Categoría', subcategory: 'Subcategoría', typology: 'Tipología', product: 'Producto', chooseCategory: 'Elige una categoría', chooseSubcategory: 'Elige una subcategoría', chooseTypology: 'Elige una o más tipologías', chooseProduct: 'Elige uno o más productos' },
  en: { category: 'Category', subcategory: 'Subcategory', typology: 'Typology', product: 'Product', chooseCategory: 'Choose a category', chooseSubcategory: 'Choose a subcategory', chooseTypology: 'Choose one or more typologies', chooseProduct: 'Choose one or more products' }
};

interface RadarViewProps {
  opportunities: RadarOpportunity[];
  discardedOpportunities: Array<{ id: string; listingId?: string; title: string; source: string; url: string; imageUrl: string; discardedAt: string }>;
  visibleWallapopCategoryIds?: number[];
  watchlist: WatchlistItem[];
  onEvaluateOpportunity: (op: RadarOpportunity) => void;
  onAddToInventory: (op: RadarOpportunity) => void;
  onToggleWatchlist: (op: RadarOpportunity) => void;
  onDiscardOpportunity: (op: RadarOpportunity) => void;
  onUpdateOpportunity?: (op: RadarOpportunity) => void;
  language: Language;
  initialSubTab?: 'oportunitats' | 'novetats' | 'baixades' | 'cerques';
}

export const RadarView: React.FC<RadarViewProps> = ({
  opportunities,
  discardedOpportunities,
  visibleWallapopCategoryIds,
  watchlist,
  onEvaluateOpportunity,
  onAddToInventory,
  onToggleWatchlist,
  onDiscardOpportunity,
  onUpdateOpportunity,
  language,
  initialSubTab = 'oportunitats'
}) => {
  // Navigation Sub-Tabs (Strictly 4 tabs, no separate wallapop tab)
  const [subTab, setSubTab] = useState<'oportunitats' | 'novetats' | 'baixades' | 'cerques'>(
    initialSubTab === 'cerques'
      ? 'cerques'
      : initialSubTab === 'novetats'
      ? 'novetats'
      : initialSubTab === 'baixades'
      ? 'baixades'
      : 'oportunitats'
  );

  // 1. Providers Selection (Where ads are fetched from)
  const [selectedProviders, setSelectedProviders] = useState<string[]>(['wallapop']);
  const [isProviderMenuOpen, setIsProviderMenuOpen] = useState(false);

  // 2. Independent Location Selection (Hierarchy: País -> Província)
  const [selectedCountry, setSelectedCountry] = useState<string>('ES');
  const [selectedProvince, setSelectedProvince] = useState<string>('all');

  // 3. Search parameters
  const [searchQuery, setSearchQuery] = useState('');
  const [wallapopCategories, setWallapopCategories] = useState<WallapopCategoryNode[]>([]);
  const [selectedWallapopRootId, setSelectedWallapopRootId] = useState('');
  const [selectedSecondLevelId, setSelectedSecondLevelId] = useState('');
  const [selectedTypologyIds, setSelectedTypologyIds] = useState<string[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [selectedRisk, setSelectedRisk] = useState<string>('all');
  const [minScore, setMinScore] = useState<number>(0);
  const [maxResults, setMaxResults] = useState<number>(10);
  const [orderBy, setOrderBy] = useState<string>('newest');

  // 4. Execution State
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showDiscarded, setShowDiscarded] = useState(false);
  const [imageIndexes, setImageIndexes] = useState<Record<string, number>>({});
  const [verifyingListingIds, setVerifyingListingIds] = useState<Set<string>>(new Set());

  // Opportunities retrieved via live search runs (kept across tab switches, never re-fetched on tab navigation)
  const [liveOpportunities, setLiveOpportunities] = useState<RadarOpportunity[]>([]);
  // Null means the Radar is showing its saved collection; an array means an
  // explicit live search has been run and only its returned listings are shown.
  const [activeSearchListingIds, setActiveSearchListingIds] = useState<string[] | null>(null);

  // Sorting
  const [sortOption, setSortOption] = useState<OpportunitySortOption>('recents');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Modals
  const [negotiatingOpportunity, setNegotiatingOpportunity] = useState<RadarOpportunity | null>(null);
  const [detailedOpportunity, setDetailedOpportunity] = useState<RadarOpportunity | null>(null);

  // Active country definition for provinces
  const currentCountryDef = RADAR_COUNTRIES.find((c) => c.code === selectedCountry);

  useEffect(() => {
    let active = true;
    fetchWallapopCatalog(language).then((data) => {
      if (!active) return;
      setWallapopCategories(data.categories);
      setSelectedWallapopRootId((current) => current || String(data.categories[0]?.id || ''));
      setSelectedSecondLevelId('');
      setSelectedTypologyIds([]);
      setSelectedProductIds([]);
    }).catch((error) => {
      if (active) setSearchError(error.message);
    });
    return () => { active = false; };
  }, [language]);

  const visibleWallapopCategories = useMemo(() => visibleTree(wallapopCategories, visibleWallapopCategoryIds), [wallapopCategories, visibleWallapopCategoryIds]);
  const selectedWallapopRoot = visibleWallapopCategories.find((category) => String(category.id) === selectedWallapopRootId);
  const secondLevelOptions = selectedWallapopRoot?.subcategories || [];
  const selectedSecondLevel = secondLevelOptions.find((category) => String(category.id) === selectedSecondLevelId);
  const typologyOptions = selectedSecondLevel?.subcategories || [];
  const productOptions = selectedTypologyIds.flatMap((id) => {
    const typology = typologyOptions.find((item) => String(item.id) === id);
    return typology ? getFinalDescendants(typology, typology.name, typology.id).filter((item) => item.id !== typology.id) : [];
  });

  useEffect(() => {
    if (visibleWallapopCategories.length && !visibleWallapopCategories.some((category) => String(category.id) === selectedWallapopRootId)) {
      setSelectedWallapopRootId(String(visibleWallapopCategories[0].id));
      setSelectedSecondLevelId('');
      setSelectedTypologyIds([]);
      setSelectedProductIds([]);
    }
  }, [visibleWallapopCategories, selectedWallapopRootId]);

  // Toggle provider selection
  const toggleProvider = (providerId: string) => {
    setSelectedProviders((prev) =>
      prev.includes(providerId)
        ? prev.filter((p) => p !== providerId)
        : [...prev, providerId]
    );
  };

  /**
   * EXPLICIT SEARCH EXECUTION
   * Crucial rule: ONLY executes when user explicitly clicks this button.
   * Does NOT run on mount.
   * Does NOT run on tab navigation.
   * Does NOT run on route changes.
   */
  const handleExecuteSearch = async () => {
    if (selectedProviders.length === 0) {
      setSearchError('Cal seleccionar almenys una font o proveïdor per executar la cerca.');
      return;
    }

    if (!selectedProviders.includes('wallapop')) {
      setSearchError('Els proveïdors addicionals seleccionats estan en fase d\'integració. Activa Wallapop / Apify per realitzar cerques en directe.');
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    try {
      // Coordinates mapped strictly from the selected product location filter
      const coords = getCoordinatesForLocation(selectedCountry, selectedProvince);
      if (!selectedWallapopRoot) throw new Error('Selecciona una categoria.');

      // Cerca al nivell més profund escollit. Si un nivell no té descendents,
      // es pot cercar directament amb el seu ID.
      let searchCategoryId = selectedWallapopRoot.id;
      let finalCategoryIds: number[] = [];
      let selectedLabels: string[] = [];
      if (!secondLevelOptions.length) {
        selectedLabels = [selectedWallapopRoot.name];
      } else {
        if (!selectedSecondLevel) throw new Error('Selecciona una subcategoria.');
        searchCategoryId = selectedWallapopRoot.id;
        if (!selectedTypologyIds.length) {
          // La tipologia és opcional: sense selecció, cerca a tota la subcategoria.
          finalCategoryIds = [selectedSecondLevel.id];
          selectedLabels = [selectedSecondLevel.name];
        } else {
          // Si no es trien productes concrets, les tipologies seleccionades són el filtre final.
          finalCategoryIds = selectedProductIds.length
            ? Array.from(new Set(selectedProductIds)).map(Number)
            : selectedTypologyIds.map(Number);
          selectedLabels = finalCategoryIds.map((id) => productOptions.find((item) => item.id === id)?.name || typologyOptions.find((item) => item.id === id)?.name).filter(Boolean) as string[];
        }
      }

      const payload = {
        mode: 'search',
        categoriesJson: JSON.stringify([{
          alias: selectedLabels.join(', ') || selectedSecondLevel?.name || selectedWallapopRoot.name,
          categoryId: Number(searchCategoryId),
          subcategoryIds: finalCategoryIds
        }]),
        keywords: searchQuery.trim(),
        orderBy: orderBy || 'newest',
        maxResults: maxResults || 10,
        latitude: coords.latitude,
        longitude: coords.longitude
      };

      const response = await fetch('/api/apify/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || `Error del servidor (${response.status})`);
      }

      const rawItems = Array.isArray(data.items) ? data.items : [];
      const validRawItems = rawItems.filter((item: any) => {
        if (!item?.title || !Number.isFinite(Number(item.price_eur ?? item.price_amount)) || !(item.currency === 'EUR' || item.price_eur != null)) return false;
        try {
          const url = new URL(item.listing_url);
          return url.protocol === 'https:' && ['wallapop.com', 'www.wallapop.com', 'es.wallapop.com'].includes(url.hostname.toLowerCase()) && /^\/item\/[^/]+\/?$/.test(url.pathname);
        } catch {
          return false;
        }
      });
      if (validRawItems.length !== rawItems.length) {
        setSearchError(`${rawItems.length - validRawItems.length} resultat(s) descartat(s): Apify no ha retornat títol, preu en EUR o URL individual vàlida.`);
      }
      const transformedOps: RadarOpportunity[] = validRawItems.map((item: any) =>
        convertApifyItemToOpportunity(item)
      );

      // Si l'usuari era a 'baixades', canviar a 'oportunitats' per no amagar els resultats Live que no tenen historial de baixada
      if (subTab === 'baixades') {
        setSubTab('oportunitats');
      }

      // Do not re-import listings explicitly discarded by the user.
      const discardedIds = new Set(discardedOpportunities.flatMap((item) => [item.id, item.listingId].filter(Boolean)));
      const eligibleOps = transformedOps.filter((op) => !discardedIds.has(op.listing_id || op.id));
      setActiveSearchListingIds(eligibleOps.map((op) => op.listing_id || op.id));
      setImageIndexes({});
      // The Apify run is temporary; persist each imported result in the app's
      // local Radar store so it remains available after navigation/session expiry.
      eligibleOps.forEach((op) => onUpdateOpportunity?.(op));
      setLiveOpportunities((prev) => {
        return mergeRefreshedRadarOpportunities(prev, eligibleOps);
      });
    } catch (err: any) {
      console.error('Error al executar la cerca del Radar:', err);
      setSearchError(err?.message || 'Error en connectar amb el servei de cerca');
    } finally {
      setIsSearching(false);
    }
  };

  const verifyOpportunityUrl = async (op: RadarOpportunity) => {
    const key = op.listing_id || op.id;
    setVerifyingListingIds((current) => new Set(current).add(key));
    try {
      const response = await fetch('/api/peritaje/wallapop/verify-listing', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: op.url, title: op.title })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No s’ha pogut verificar l’anunci.');
      const verified = { ...op, availability: data.availability || 'No verificat', availabilityVerifiedAt: data.availabilityVerifiedAt,
        ...(data.availability === 'Disponible verificat' ? {} : {
          isAnalyzed: false, conservativeValue: undefined, probableValue: undefined, optimisticValue: undefined,
          totalInvestment: undefined, potentialNetMargin: undefined, estimatedROI: undefined, opportunityScore: undefined
        }) };
      setLiveOpportunities((current) => current.map((item) => (item.listing_id || item.id) === key ? verified : item));
      onUpdateOpportunity?.(verified);
    } catch (err: any) {
      setSearchError(err?.message || 'Error en verificar la URL de l’anunci.');
    } finally {
      setVerifyingListingIds((current) => { const next = new Set(current); next.delete(key); return next; });
    }
  };

  // Combine live opportunities with base opportunities
  const allOpportunities = React.useMemo(() => {
    const discardedIds = new Set(discardedOpportunities.flatMap((item) => [item.id, item.listingId].filter(Boolean)));
    const map = new Map<string, RadarOpportunity>();
    // First insert live opportunities
    liveOpportunities.forEach((op) => {
      const key = op.listing_id || op.id;
      if (!discardedIds.has(key)) map.set(key, op);
    });
    // Then add base opportunities if not present
    opportunities.forEach((op) => {
      const key = op.listing_id || op.id;
      if (!discardedIds.has(key) && !map.has(key)) {
        map.set(key, op);
      }
    });
    return Array.from(map.values());
  }, [liveOpportunities, opportunities, discardedOpportunities]);

  // Unified Filter logic
  const filtered = allOpportunities.filter((op) => {
    if (activeSearchListingIds !== null && !activeSearchListingIds.includes(op.listing_id || op.id)) return false;

    // 1. Sub-tab filtering
    if (subTab === 'novetats' && op.stage !== 'nou') return false;
    // Només s'exclouen si l'usuari ha seleccionat explícitament la sub-pestanya 'baixades'
    if (subTab === 'baixades' && !op.priceDrop) return false;

    // 2. Provider Filter (De dónde se obtienen los anuncios)
    if (selectedProviders.length > 0) {
      const opProvider = (op.provider || op.source || '').toLowerCase();
      const matchesAnyProvider = selectedProviders.some((p) => {
        if (p === 'wallapop') return opProvider.includes('wallapop');
        if (p === 'todocoleccion') return opProvider.includes('todocoleccion');
        if (p === 'subhastes') return opProvider.includes('subhasta') || opProvider.includes('balclis') || opProvider.includes('setdart');
        if (p === 'milanuncios') return opProvider.includes('milanuncios');
        return true;
      });
      // If op is explicitly marked with a provider, it must match one of the selected providers
      if (!matchesAnyProvider) {
        return false;
      }
    }

    // 3. Independent Location Filter (País -> Província)
    // Strictly matches product location data recovered from provider, NEVER user location
    if (!matchesProductLocation(op, selectedCountry, selectedProvince)) {
      return false;
    }

    // 4. Risk
    if (selectedRisk !== 'all' && op.riskLevel !== selectedRisk) return false;

    // 7. Min Score (aplica només si minScore > 0 i l'anunci està analitzat)
    if (minScore > 0 && op.opportunityScore !== undefined && op.opportunityScore < minScore) return false;

    return true;
  });

  // Sorting
  const { sorted: sortedOpportunities, fallbackUsedMap } = sortOpportunitiesList(
    filtered,
    sortOption,
    sortOrder
  );

  return (
    <div className="space-y-6">
      {/* Header & Sub-Navigation Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Radar className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Radar de Mercat
              </h2>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Buscador unificat multiproveïdor per trobar peces infravalorades amb filtres d'ubicació independents
            </p>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setSubTab('oportunitats')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'oportunitats'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Totes ({allOpportunities.length})
            </button>
            <button
              onClick={() => setSubTab('novetats')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'novetats'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Novetats ({allOpportunities.filter((o) => o.stage === 'nou').length})
            </button>
            <button
              onClick={() => setSubTab('baixades')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'baixades'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Baixades Preu ({allOpportunities.filter((o) => Boolean(o.priceDrop)).length})
            </button>
            <button
              onClick={() => setSubTab('cerques')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'cerques'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Cerques Guardades
            </button>
            <button type="button" onClick={() => setShowDiscarded((show) => !show)} className={`px-3 py-1.5 rounded-lg transition-all ${showDiscarded ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}>
              Descartats ({discardedOpportunities.length})
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 1. BUSCADOR MULTIPROVEÏDOR (PANELL CENTRAL DE CERCA)          */}
        {/* ============================================================== */}
        <div className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Search className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Buscador multiproveïdor
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">
              Cerca sota demanda · Només s'executa quan prems el botó
            </span>
          </div>

          {/* 1. FONT DE CONTINGUT */}
          <div className="relative max-w-xl space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-500" />
              Font de contingut
            </label>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={isProviderMenuOpen}
              onClick={() => setIsProviderMenuOpen((open) => !open)}
              className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-left text-slate-900 dark:text-white flex items-center justify-between gap-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <span className="truncate">
                {selectedProviders.length === 0
                  ? 'Selecciona una o més fonts'
                  : selectedProviders.length === RADAR_PROVIDERS.length
                  ? 'Totes les fonts'
                  : RADAR_PROVIDERS.filter((provider) => selectedProviders.includes(provider.id))
                      .map((provider) => provider.name)
                      .join(', ')}
              </span>
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isProviderMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {isProviderMenuOpen && (
              <div
                role="listbox"
                aria-multiselectable="true"
                aria-label="Fonts de contingut"
                className="absolute left-0 right-0 top-full z-30 mt-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-xl"
              >
                {RADAR_PROVIDERS.map((provider) => {
                  const isSelected = selectedProviders.includes(provider.id);
                  return (
                    <button
                      key={provider.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => toggleProvider(provider.id)}
                      className="w-full rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between gap-3"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center ${isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent'}`}>
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-slate-900 dark:text-white">{provider.name}</span>
                          <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate">{provider.description}</span>
                        </span>
                      </span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${provider.isAvailable ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'}`}>
                        {provider.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <h3 className="pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300">Filtres</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="space-y-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">País d'origen
              <select value={selectedCountry} onChange={(e) => { setSelectedCountry(e.target.value); setSelectedProvince('all'); }} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white">
                <option value="all">Tots els països</option>{RADAR_COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">Província o regió
              <select value={selectedProvince} onChange={(e) => setSelectedProvince(e.target.value)} disabled={selectedCountry === 'all'} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white disabled:opacity-50">
                <option value="all">{selectedCountry === 'all' ? 'Totes les províncies' : `Totes les províncies de ${currentCountryDef?.name || ''}`}</option>{currentCountryDef?.provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <div className="space-y-1"><span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Àmbit de cobertura</span><div className="mt-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-amber-500" />{selectedProvince !== 'all' ? currentCountryDef?.provinces.find((p) => p.id === selectedProvince)?.name : selectedCountry !== 'all' ? currentCountryDef?.name : 'Internacional'}</div></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <label className="space-y-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">{catalogLabels[language].category}
              <select value={selectedWallapopRootId} onChange={(event) => { setSelectedWallapopRootId(event.target.value); setSelectedSecondLevelId(''); setSelectedTypologyIds([]); setSelectedProductIds([]); }} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white">
                <option value="">{catalogLabels[language].chooseCategory}</option>
                {visibleWallapopCategories.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">{catalogLabels[language].subcategory}
              <select value={selectedSecondLevelId} onChange={(event) => { setSelectedSecondLevelId(event.target.value); setSelectedTypologyIds([]); setSelectedProductIds([]); }} disabled={!selectedWallapopRoot || !secondLevelOptions.length} className="w-full mt-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white disabled:opacity-50">
                <option value="">{catalogLabels[language].chooseSubcategory}</option>
                {secondLevelOptions.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">{catalogLabels[language].typology}
              <details className="relative mt-1" aria-disabled={!selectedSecondLevel || !typologyOptions.length}>
                <summary onClick={(event) => { if (!selectedSecondLevel || !typologyOptions.length) event.preventDefault(); }} className={`list-none flex items-center justify-between w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-normal text-slate-900 dark:text-white ${selectedSecondLevel && typologyOptions.length ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}>{selectedTypologyIds.length ? `${selectedTypologyIds.length} seleccionades` : catalogLabels[language].chooseTypology}<ChevronDown className="w-3.5 h-3.5" /></summary>
                {selectedSecondLevel && typologyOptions.length > 0 && <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-56 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-xl">{typologyOptions.map((node) => <label key={node.id} className="flex items-center gap-2 px-2 py-1.5 text-xs font-normal text-slate-700 dark:text-slate-200"><input type="checkbox" checked={selectedTypologyIds.includes(String(node.id))} onChange={(event) => { setSelectedTypologyIds((current) => event.target.checked ? [...current, String(node.id)] : current.filter((id) => id !== String(node.id))); setSelectedProductIds([]); }} />{node.name}</label>)}</div>}
              </details>
            </label>
            <label className="space-y-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">{catalogLabels[language].product}
              <details className="relative mt-1" aria-disabled={!selectedTypologyIds.length}>
                <summary onClick={(event) => { if (!selectedTypologyIds.length || !productOptions.length) event.preventDefault(); }} className={`list-none flex items-center justify-between w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-normal text-slate-900 dark:text-white ${selectedTypologyIds.length && productOptions.length ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}>{selectedProductIds.length ? `${selectedProductIds.length} seleccionats` : catalogLabels[language].chooseProduct}<ChevronDown className="w-3.5 h-3.5" /></summary>
                {selectedTypologyIds.length > 0 && <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-xl">{selectedTypologyIds.map((id) => { const typology = typologyOptions.find((node) => String(node.id) === id); const products = productOptions.filter((product) => product.parentId === Number(id)); return typology && products.length ? <fieldset key={id} className="mb-2"><legend className="px-2 py-1 text-[11px] font-semibold text-slate-500">{typology.name}</legend>{products.map((product) => <label key={product.id} className="flex items-center gap-2 px-2 py-1.5 text-xs font-normal text-slate-700 dark:text-slate-200"><input type="checkbox" checked={selectedProductIds.includes(String(product.id))} onChange={(event) => setSelectedProductIds((current) => event.target.checked ? [...current, String(product.id)] : current.filter((productId) => productId !== String(product.id)))} />{product.name}</label>)}</fieldset> : null; })}</div>}
              </details>
            </label>
          </div>

          {/* Cerca text, max results and explicit search button */}
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="space-y-1"><label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Paraula clau a Wallapop</label><div className="relative"><Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" /><input type="text" value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); setActiveSearchListingIds(null); }} placeholder="ex. restaurar, nogal, Rococó..." className="w-full pl-8 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400" /></div></div>
            <div className="space-y-1"><label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Límit d'anuncis a recuperar</label><select value={maxResults} onChange={(event) => setMaxResults(Number(event.target.value))} className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"><option value={10}>10 anuncis</option><option value={25}>25 anuncis</option><option value={50}>50 anuncis</option></select></div>
            <button type="button" onClick={handleExecuteSearch} disabled={isSearching} className="w-full px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl flex items-center justify-center gap-2 h-[36px]"><RefreshCw className={`w-3.5 h-3.5 ${isSearching ? 'animate-spin' : ''}`} /><span>{isSearching ? 'Executant cerca...' : 'Cercar / Actualitzar'}</span></button>
          </div>

          {/* BANNER D'ESTAT / NOTIFICACIONS DE CERCA */}

          {searchError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 flex items-center justify-between gap-3 animate-in fade-in">
              <div className="flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{searchError}</span>
              </div>
              <button
                onClick={() => setSearchError(null)}
                className="text-rose-600 hover:text-rose-800 dark:hover:text-rose-200 font-bold text-xs"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* FILTRES SECUNDARIS I ORDENACIÓ AUDITADA DE DATES */}
        {subTab !== 'cerques' && (
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 overflow-x-auto">
            <div className="flex items-center gap-2 flex-nowrap shrink-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                <ArrowDownUp className="w-4 h-4 text-amber-500" />
                <span>Ordenar per:</span>
              </div>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as OpportunitySortOption)}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="recents">Més recents</option>
                <option value="adPublishedDate">Data de publicació de l'anunci</option>
                <option value="adUpdatedDate">Data d'actualització de l'anunci</option>
                <option value="detectedDate">Data de detecció</option>
                <option value="recordCreatedAt">Data de creació del registre</option>
                <option value="recordUpdatedAt">Data d'actualització del registre</option>
                <option value="score">Opportunity Score</option>
                <option value="margin">Marge net estimat</option>
              </select>

              <button
                type="button"
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title={sortOrder === 'desc' ? 'Ordre Descendent (Més recents primer)' : 'Ordre Ascendent (Més antics primer)'}
              >
                {sortOrder === 'desc' ? (
                  <>
                    <ArrowDown className="w-3.5 h-3.5 text-amber-600" />
                    <span>Descendent</span>
                  </>
                ) : (
                  <>
                    <ArrowUp className="w-3.5 h-3.5 text-amber-600" />
                    <span>Ascendent</span>
                  </>
                )}
              </button>

              {/* Slider Min Score */}
              <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                <span className="text-slate-400 text-[11px] whitespace-nowrap">Score &gt;</span>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="5"
                  value={minScore}
                  onChange={(e) => setMinScore(Number(e.target.value))}
                  className="w-16 accent-amber-500"
                />
                <span className="font-mono font-bold text-slate-700 dark:text-slate-300 w-5 text-right text-[11px]">
                  {minScore}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                {sortedOpportunities.length} anuncis / oportunitats
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 2. GRAELLA DE RESULTATS D'OPORTUNITATS UNIFICADES               */}
      {/* ============================================================== */}
      {showDiscarded ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Anuncis descartats</h3>
          {discardedOpportunities.length === 0 ? <p className="text-xs text-slate-500">Encara no has descartat cap anunci.</p> : discardedOpportunities.map((item) => <div key={item.id} className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-3"><img src={item.imageUrl} alt="" className="w-12 h-12 object-cover rounded-lg" /><div className="min-w-0 flex-1"><p className="text-xs font-semibold truncate">{item.title}</p><p className="text-[11px] text-slate-500">{item.source} · {new Date(item.discardedAt).toLocaleDateString()}</p></div><a href={item.url} target="_blank" rel="noreferrer" className="text-xs text-indigo-600">Veure anunci</a></div>)}
        </div>
      ) : subTab !== 'cerques' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {allOpportunities.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Radar className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-slate-800 dark:text-white">
                Cap anunci al Radar
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                No hi ha anuncis carregats actualment. Selecciona els teus proveïdors (ex. <strong>Wallapop</strong>) i prem el botó <strong>Cercar / Actualitzar</strong> per recuperar anuncis reals en directe.
              </p>
            </div>
          ) : sortedOpportunities.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Radar className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Cap anunci coincideix amb els filtres seleccionats
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Ajusta els filtres d'ubicació, paraula clau o proveïdor, o prem el botó <strong>Cercar / Actualitzar</strong>.
              </p>
            </div>
          ) : (
            sortedOpportunities.map((op) => {
              const isListingVerified = isFreshlyVerifiedWallapop(op);
              const displayAvailability = op.availability === 'Disponible verificat' && !isListingVerified ? 'No verificat' : op.availability || 'No verificat';
              // Real primary image strictly from item images (never generic)
              const listingImageUrls = (op.images || []).map((image: any) => typeof image === 'string' ? image : image?.big || image?.original || image?.urls?.big || image?.medium || image?.urls?.medium || image?.small || image?.urls?.small || image?.url).filter((url: unknown): url is string => typeof url === 'string' && Boolean(url));
              const imageUrls = Array.from(new Set(listingImageUrls.length ? listingImageUrls : [op.imageUrl].filter(Boolean)));
              const imageIndex = Math.min(imageIndexes[op.id] || 0, Math.max(imageUrls.length - 1, 0));
              const displayImage = imageUrls[imageIndex] || '';

              const imageCount =
                op.image_count !== undefined
                  ? op.image_count
                  : op.images && op.images.length > 0
                  ? op.images.length
                  : displayImage
                  ? 1
                  : 0;

              return (
                <div
                  key={op.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs flex flex-col justify-between"
                >
                  <div>
                    {/* Contenidor de Fotografia Real */}
                    <div
                      onClick={() => setDetailedOpportunity(op)}
                      className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer group"
                      title="Clica per veure la fitxa completa i historial de canvis"
                    >
                      {displayImage ? (
                        <img
                          src={displayImage}
                          alt={op.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                          <ImageIcon className="w-6 h-6 mr-1" /> Sense imatge
                        </div>
                      )}
                      {imageUrls.length > 1 && <>
                        <button type="button" aria-label="Fotografia anterior" onClick={(event) => { event.stopPropagation(); setImageIndexes((current) => ({ ...current, [op.id]: (imageIndex - 1 + imageUrls.length) % imageUrls.length })); }} className="absolute z-20 left-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/70 hover:bg-slate-950 p-1.5 text-white pointer-events-auto"><ChevronLeft className="w-4 h-4" /></button>
                        <button type="button" aria-label="Fotografia següent" onClick={(event) => { event.stopPropagation(); setImageIndexes((current) => ({ ...current, [op.id]: (imageIndex + 1) % imageUrls.length })); }} className="absolute z-20 right-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/70 hover:bg-slate-950 p-1.5 text-white pointer-events-auto"><ChevronRight className="w-4 h-4" /></button>
                      </>}

                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                        {/* Font / Proveïdor */}
                        <span className="px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[10px] font-semibold backdrop-blur-xs">
                          {op.source || 'Wallapop'}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold backdrop-blur-xs ${displayAvailability === 'Disponible verificat' ? 'bg-emerald-700 text-white' : displayAvailability === 'No disponible' ? 'bg-rose-700 text-white' : displayAvailability === 'Error de verificació' ? 'bg-rose-950 text-rose-200' : 'bg-amber-700 text-white'}`}>
                          {displayAvailability}
                        </span>
                        {op.isPossibleMispricing && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-bold shadow-xs flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            <span>Preu Anòmal</span>
                          </span>
                        )}
                        {op.priceDrop && (
                          <span className="px-2 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-bold shadow-xs flex items-center gap-0.5">
                            <TrendingDown className="w-3 h-3" />
                            <span>-{op.priceDrop.dropPercentage}%</span>
                          </span>
                        )}
                      </div>

                      {/* Contador d'imatges i Watchlist */}
                      <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {imageCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-950/60 backdrop-blur-xs text-white text-[10px] font-mono flex items-center gap-1">
                            <ImageIcon className="w-3 h-3" />
                            <span>{imageCount}</span>
                          </span>
                        )}
                        <button
                          onClick={() => onToggleWatchlist(op)}
                          className="p-1.5 rounded-lg bg-slate-950/60 hover:bg-slate-950 text-white transition-colors"
                          title="Guardar a la watchlist"
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Detalls de la Targeta */}
                    <div className="p-4 space-y-3">
                      {/* Categoria i Ubicació Real del Producte */}
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="text-amber-700 dark:text-amber-400 font-semibold text-[11px] truncate">
                          {op.providerCategory || op.category} {op.style && op.style !== 'No disponible' && op.style !== 'Pendent de catalogar' ? `• ${op.style}` : ''}
                        </span>
                        {/* Ubicació real: ciutat i codi postal si existeix */}
                        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-[11px] font-medium shrink-0">
                          <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                          <span className="truncate">{op.city || op.location || 'No disponible'}</span>
                          {op.postal_code && (
                            <span className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-600 dark:text-slate-300">
                              CP {op.postal_code}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Títol de l'anunci */}
                      <h3
                        onClick={() => setDetailedOpportunity(op)}
                        className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2 cursor-pointer hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                        title="Clica per veure la fitxa completa i historial de canvis"
                      >
                        {op.title}
                      </h3>

                      {/* Matriu Financiera / Preu de venda */}
                      <div className="grid grid-cols-3 gap-1.5 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 text-center">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Preu Anunci</span>
                          <strong className="text-xs font-mono text-slate-900 dark:text-white">
                            {op.askingPrice} {op.currency === 'EUR' ? '€' : op.currency || ''}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Estimat</span>
                          <strong className="text-xs font-mono text-slate-700 dark:text-slate-300">
                            {isListingVerified && op.isAnalyzed && op.probableValue !== undefined ? `${op.probableValue} €` : 'Pendent'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-semibold">
                            Marge Net
                          </span>
                          <strong className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                            {isListingVerified && op.isAnalyzed && op.potentialNetMargin !== undefined ? `+${op.potentialNetMargin} €` : '—'}
                          </strong>
                        </div>
                      </div>

                      {/* Opportunity Score Bar */}
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            Score:
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                            {isListingVerified && op.isAnalyzed && op.opportunityScore !== undefined ? `${op.opportunityScore}/100` : 'Pendent'}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            !isListingVerified || !op.isAnalyzed || op.opportunityScore === undefined
                              ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              : op.opportunityScore >= 75
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : op.opportunityScore >= 50
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {!isListingVerified || !op.isAnalyzed || op.opportunityScore === undefined
                            ? 'Sense analitzar'
                            : op.opportunityScore >= 75
                            ? 'Alta Oportunitat'
                            : op.opportunityScore >= 50
                            ? 'Negociable'
                            : 'Revisar'}
                        </span>
                      </div>

                      {/* Visualització neta i compacta de dates */}
                      <div className="bg-slate-50/90 dark:bg-slate-800/60 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-800 text-[11px] space-y-1">
                        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                          <span className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>Publicat:</span>
                          </span>
                          <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                            {op.adPublishedDate || 'No indicada'}
                          </span>
                        </div>

                        {op.adUpdatedDate && op.adUpdatedDate !== op.adPublishedDate && (
                          <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                            <span className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-1.5">
                              <Clock className="w-3 h-3 text-amber-500 shrink-0" />
                              <span>Actualitzat:</span>
                            </span>
                            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                              {op.adUpdatedDate}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                          <span className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-1.5">
                            <Radio className="w-3 h-3 text-indigo-500 shrink-0" />
                            <span>Detectat:</span>
                          </span>
                          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {op.detectedDate || op.discoveredDate || 'Recent'}
                          </span>
                        </div>

                        {/* Fallback note for 'recents' */}
                        {sortOption === 'recents' && fallbackUsedMap[op.id] && (
                          <div className="pt-1 mt-0.5 border-t border-slate-200 dark:border-slate-700/60 flex items-center gap-1 text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span>Ordenat per data de detecció</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Accions Inferiors de la Targeta */}
                  <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5 mt-2 flex-wrap">
                    <div className="flex items-center gap-1">
                      {/* Botó "Veure anunci a Wallapop" / Proveïdor amb EXACTAMENT listing_url */}
                      {isListingVerified && op.url ? (
                        <a href={op.url} target="_blank" rel="noreferrer" className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 border border-emerald-200 dark:border-emerald-800/60" title="Obrir la URL original de l’anunci verificat">
                          <ExternalLink className="w-3.5 h-3.5" /><span>Veure anunci</span>
                        </a>
                      ) : (
                        <button type="button" onClick={() => verifyOpportunityUrl(op)} disabled={verifyingListingIds.has(op.listing_id || op.id) || !(op.provider || op.source || '').toLowerCase().includes('wallapop') || !op.url} className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-300 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 border border-amber-200 dark:border-amber-800/60" title="Comprovar l’estat de la fitxa original">
                          <RefreshCw className={`w-3.5 h-3.5 ${verifyingListingIds.has(op.listing_id || op.id) ? 'animate-spin' : ''}`} /><span>{verifyingListingIds.has(op.listing_id || op.id) ? 'Verificant…' : 'Verificar URL'}</span>
                        </button>
                      )}

                      <button
                        onClick={() => setDetailedOpportunity(op)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                        title="Veure fitxa completa de dates i historial"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Fitxa</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onAddToInventory(op)}
                        disabled={!isListingVerified}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Inventari</span>
                      </button>

                      <button
                        onClick={() => onEvaluateOpportunity(op)}
                        disabled={!isListingVerified}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span>Avaluar</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => onDiscardOpportunity(op)} className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1" title="Descartar aquest anunci definitivament">
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Descartar</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Pestaña Cerques Guardades */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Cerques Guardades & Alertes Automàtiques
            </h3>
            <button className="px-3 py-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              <span>Nova Cerca Automàtica</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Còmodes i calaixeres de noguera (s. XVIII - XIX)
                </h4>
                <p className="text-xs text-slate-400">
                  Pressupost màx: 400 € • ROI mínim: 80% • Zones: Barcelona, Girona • Font: Wallapop / Apify
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                Activa
              </span>
            </div>

            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Paraigüers, penjadors i miralls Art Déco / Vintage
                </h4>
                <p className="text-xs text-slate-400">
                  Pressupost màx: 120 € • ROI mínim: 120% • Fonts: Wallapop, Todocolección
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-semibold">
                Pausada
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Detall Pericial & Historial de l'Anunci */}
      {detailedOpportunity && (
        <OpportunityDetailModal
          opportunity={detailedOpportunity}
          onClose={() => setDetailedOpportunity(null)}
          onEvaluate={(op) => {
            setDetailedOpportunity(null);
            onEvaluateOpportunity(op);
          }}
          onAddToInventory={(op) => {
            setDetailedOpportunity(null);
            onAddToInventory(op);
          }}
          onUpdateOpportunity={(updated) => {
            if (onUpdateOpportunity) {
              onUpdateOpportunity(updated);
            }
            setDetailedOpportunity(updated);
          }}
        />
      )}

      {/* Modal de Negociació Ràpida */}
      {negotiatingOpportunity && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-amber-500" />
                <span>Simulador de Negociació d'Adquisició</span>
              </h3>
              <button
                onClick={() => setNegotiatingOpportunity(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1 text-xs">
              <div className="font-bold text-slate-900 dark:text-white">
                {negotiatingOpportunity.title}
              </div>
              <div className="text-slate-500">
                Preu demanat: <strong className="text-slate-900 dark:text-white">{negotiatingOpportunity.askingPrice} €</strong>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Estratègia de primera oferta recomanada pel sistema:
              </label>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 rounded-xl text-slate-800 dark:text-slate-200">
                «Bona tarda. He revisat la còmoda i veig que necessita intervenció en guies i envernissat. Estaria disposat a passar a recollir-la avui mateix per <strong>{Math.round(negotiatingOpportunity.askingPrice * 0.7)} €</strong> en efectiu. Li sembla bé?»
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setNegotiatingOpportunity(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
              >
                Tancar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
