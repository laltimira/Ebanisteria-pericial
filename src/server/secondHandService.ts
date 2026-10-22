import { SecondHandComparable, SecondHandSearchFilters } from '../types/secondHand.ts';
import { runApifyActor } from './apify.ts';
import { verifyWallapopListing, isDirectWallapopListingUrl } from './wallapopVerification.ts';
import { canonicalizeTypology, detectComparableLanguage, scoreComparable } from '../utils/marketComparable.ts';
import { analyzeListingImageSet } from './visualComparisonService.ts';

async function mapWithConcurrency<T, R>(items: T[], limit: number, mapper: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      results[index] = await mapper(items[index], index);
    }
  }));
  return results;
}

const WALLAPOP_HOME_GARDEN_CATEGORY_ID = 12467;
const WALLAPOP_FURNITURE_SUBCATEGORIES: Record<string, number[]> = {
  auxiliary_table: [24211],
  coffee_table: [24210],
  dining_table: [24209],
  console_table: [24213],
  sideboard: [24213],
  dresser: [24214],
  bookcase: [10292],
  wardrobe: [10289],
  chair: [24221],
  desk: [24208],
  bed: [24204]
};
const WALLAPOP_DEFAULT_FURNITURE_SUBCATEGORIES = [
  10269, 10270, 24204, 24205, 10268, 24206, 24208, 24209, 24210, 24211,
  24212, 10288, 10292, 24268, 10289, 24213, 24214, 24215, 24217, 24218,
  24219, 24220, 24221, 24223, 24224, 24225, 24226, 24269, 10290, 24227,
  24228, 24229, 24230, 10285
];

export function getWallapopFurnitureSubcategoryIds(targetText?: string): number[] {
  const typology = canonicalizeTypology(targetText);
  return [...(typology ? WALLAPOP_FURNITURE_SUBCATEGORIES[typology] : undefined) || WALLAPOP_DEFAULT_FURNITURE_SUBCATEGORIES];
}

type LiveCandidate = Record<string, any> & { sourceName: 'Wallapop' | 'eBay' | 'Etsy' };
export type MarketSourceStatus = { source: string; status: 'searching' | 'processing' | 'consulted' | 'unavailable' | 'paused' | 'error'; detail: string; candidates: number };

async function verifyGenericMarketplaceListing(url: string): Promise<'Disponible verificat' | 'No disponible' | 'No verificat' | 'Error de verificació'> {
  try {
    const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(5000), redirect: 'follow' });
    const result = response.ok ? 'Disponible verificat' : response.status === 404 || response.status === 410 ? 'No disponible' : 'Error de verificació';
    console.info(`[MarketSearch][AvailabilityAudit] ${JSON.stringify({ url, method: 'HEAD', httpStatus: response.status, result })}`);
    return result;
  } catch (error) {
    console.info(`[MarketSearch][AvailabilityAudit] ${JSON.stringify({ url, method: 'HEAD', result: 'Error de verificació', error: error instanceof Error ? error.message : String(error) })}`);
    return 'Error de verificació';
  }
}

function directMarketplaceUrl(url: string, source: LiveCandidate['sourceName']): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const hosts: Record<LiveCandidate['sourceName'], string[]> = {
      Wallapop: ['wallapop.com', 'www.wallapop.com', 'es.wallapop.com'],
      eBay: ['ebay.es', 'www.ebay.es', 'ebay.com', 'www.ebay.com'],
      Etsy: ['etsy.com', 'www.etsy.com']
    };
    const pathValid = source === 'Wallapop' ? /^\/item\/[^/]+\/?$/.test(parsed.pathname)
      : source === 'eBay' ? /^\/itm\/[^/]+(?:\/[^/]+)*\/?$/.test(parsed.pathname)
        : /^(?:\/[a-z]{2})?\/listing\/\d+(?:\/[^/]*)?\/?$/.test(parsed.pathname);
    return hosts[source].includes(parsed.hostname.toLowerCase()) && pathValid;
  } catch { return false; }
}

const ebayFurnitureCategoryTreeIds = new Map<string, string>();

async function getEbayFurnitureCategoryIds(
  host: string,
  accessToken: string,
  query: string,
  signal: AbortSignal
): Promise<Array<{ id: string; name: string; path: string }>> {
  const marketplaceId = process.env.EBAY_MARKETPLACE_ID || 'EBAY_ES';
  const cacheKey = `${host}:${marketplaceId}`;
  let treeId = ebayFurnitureCategoryTreeIds.get(cacheKey);
  if (!treeId) {
    const treeResponse = await fetch(`${host}/commerce/taxonomy/v1/get_default_category_tree_id?marketplace_id=${encodeURIComponent(marketplaceId)}`, {
      signal, headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!treeResponse.ok) throw new Error(`eBay Taxonomy ha respost HTTP ${treeResponse.status} en obtenir l’arbre de categories.`);
    const treeData = await treeResponse.json() as { categoryTreeId?: string };
    if (!treeData.categoryTreeId) throw new Error('eBay Taxonomy no ha retornat l’arbre de categories del mercat.');
    treeId = treeData.categoryTreeId;
    ebayFurnitureCategoryTreeIds.set(cacheKey, treeId);
  }

  const suggestionParams = new URLSearchParams({ q: query });
  const suggestionsResponse = await fetch(`${host}/commerce/taxonomy/v1/category_tree/${encodeURIComponent(treeId)}/get_category_suggestions?${suggestionParams}`, {
    signal, headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!suggestionsResponse.ok) throw new Error(`eBay Taxonomy ha respost HTTP ${suggestionsResponse.status} en cercar categories de mobles.`);
  const suggestionsData = await suggestionsResponse.json() as { categorySuggestions?: Array<Record<string, any>> };
  const furniturePathPattern = /\b(furniture|muebles?|mobiliario|meubles?|möbel|mobles?)\b/i;
  const categories = (suggestionsData.categorySuggestions || []).flatMap((suggestion) => {
    const category = suggestion.category;
    const ancestors = Array.isArray(suggestion.categoryTreeNodeAncestors) ? suggestion.categoryTreeNodeAncestors : [];
    if (!category?.categoryId || !category?.categoryName) return [];
    const names = [...ancestors.map((ancestor: any) => ancestor?.categoryName), category.categoryName].filter(Boolean);
    if (!names.some((name) => furniturePathPattern.test(String(name)))) return [];
    if (/^(otros|muebles)$/i.test(String(category.categoryName)) || /\b(tv|multimedia|carritos? de bebidas)\b/i.test(String(category.categoryName))) return [];
    return [{ id: String(category.categoryId), name: String(category.categoryName), path: names.join(' > ') }];
  });
  const uniqueCategories = [...new Map(categories.map((category) => [category.id, category])).values()].slice(0, 5);
  console.info(`[MarketSearch][eBayCategories] ${JSON.stringify({ marketplaceId, query, suggestionCount: suggestionsData.categorySuggestions?.length || 0, furnitureCategories: uniqueCategories })}`);
  if (!uniqueCategories.length) throw new Error('eBay Taxonomy no ha trobat cap categoria de mobles aplicable; no s’executa una cerca sense categoria.');
  return uniqueCategories;
}

export async function searchEbayLive(query: string, signal: AbortSignal): Promise<LiveCandidate[]> {
  const clientId = process.env.EBAY_CLIENT_ID;
  const clientSecret = process.env.EBAY_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error('No configurat: cal EBAY_CLIENT_ID i EBAY_CLIENT_SECRET.');
  const ebayHost = (process.env.EBAY_ENVIRONMENT || (clientId.includes('SBX') ? 'sandbox' : 'production')).toLowerCase() === 'sandbox'
    ? 'https://api.sandbox.ebay.com'
    : 'https://api.ebay.com';
  const tokenResponse = await fetch(`${ebayHost}/identity/v1/oauth2/token`, {
    method: 'POST', signal,
    headers: { Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials&scope=https%3A%2F%2Fapi.ebay.com%2Foauth%2Fapi_scope'
  });
  if (!tokenResponse.ok) {
    const oauthError = await tokenResponse.json().catch(() => ({})) as { error?: string; error_description?: string };
    const detail = [oauthError.error, oauthError.error_description].filter(Boolean).join(': ').slice(0, 240);
    throw new Error(`eBay OAuth ha respost HTTP ${tokenResponse.status}${detail ? ` (${detail})` : ''}.`);
  }
  const tokenData = await tokenResponse.json() as { access_token?: string };
  if (!tokenData.access_token) throw new Error('eBay no ha retornat un token d’aplicació vàlid.');
  const marketplaceId = process.env.EBAY_MARKETPLACE_ID || 'EBAY_ES';
  const furnitureCategories = await getEbayFurnitureCategoryIds(ebayHost, tokenData.access_token, query, signal);
  const categoryErrors: string[] = [];
  const categoryResults = await mapWithConcurrency(furnitureCategories, 3, async (category) => {
    const params = new URLSearchParams({ q: query, category_ids: category.id, limit: '50', sort: 'newlyListed' });
    try {
      const response = await fetch(`${ebayHost}/buy/browse/v1/item_summary/search?${params}`, {
        signal, headers: { Authorization: `Bearer ${tokenData.access_token}`, 'X-EBAY-C-MARKETPLACE-ID': marketplaceId }
      });
      if (!response.ok) {
        const body = (await response.text()).slice(0, 600);
        const message = `HTTP ${response.status} categoria «${category.name}»${body ? `: ${body}` : ''}`;
        categoryErrors.push(message);
        console.warn(`[MarketSearch][eBayBrowse] ${JSON.stringify({ categoryId: category.id, categoryName: category.name, httpStatus: response.status, response: body })}`);
        return [];
      }
      const data = await response.json() as { itemSummaries?: Array<Record<string, any>> };
      return (data.itemSummaries || []).map((it) => ({
        sourceName: 'eBay' as const, listing_id: String(it.itemId || ''), listing_url: it.itemWebUrl || '',
        title: it.title || '', description: it.shortDescription || '', price_amount: it.price?.value,
        currency: it.price?.currency, images: [it.image?.imageUrl, ...(it.additionalImages || []).map((img: any) => img.imageUrl)].filter(Boolean).map((big: string) => ({ big })),
        created_at: it.itemCreationDate || undefined, state: 'active', item_end_date: it.itemEndDate || undefined,
        category_id: it.categories?.[0]?.categoryId || category.id,
        category_name: it.categories?.[0]?.categoryName || category.name,
        category_path: it.categories?.map((itemCategory: any) => itemCategory.categoryName).filter(Boolean).join(' > ') || category.path
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      categoryErrors.push(`Categoria «${category.name}»: ${message}`);
      console.warn(`[MarketSearch][eBayBrowse] ${JSON.stringify({ categoryId: category.id, categoryName: category.name, error: message })}`);
      return [];
    }
  });
  const uniqueItems = new Map<string, LiveCandidate>();
  for (const categoryItems of categoryResults) {
    for (const item of categoryItems) {
      const key = item.listing_id || item.listing_url;
      if (key && !uniqueItems.has(key)) uniqueItems.set(key, item);
    }
  }
  if (!uniqueItems.size && categoryErrors.length) throw new Error(`Totes les consultes Browse d’eBay han fallat: ${categoryErrors.join(' | ')}`);
  return [...uniqueItems.values()];
}

export async function searchEtsyLive(query: string, signal: AbortSignal): Promise<LiveCandidate[]> {
  const key = process.env.ETSY_API_KEY;
  if (!key) throw new Error('No configurat: cal ETSY_API_KEY amb accés autoritzat a Etsy Open API v3.');
  const params = new URLSearchParams({ keywords: query, limit: '50', sort_on: 'score', sort_order: 'desc' });
  const response = await fetch(`https://openapi.etsy.com/v3/application/listings/active?${params}`, {
    signal, headers: { 'x-api-key': key }
  });
  if (!response.ok) throw new Error(`Etsy Open API ha respost HTTP ${response.status}.`);
  const data = await response.json() as { results?: Array<Record<string, any>> };
  const searchListings = data.results || [];
  const listingIds = searchListings.map((it) => String(it.listing_id || '')).filter((id) => /^\d+$/.test(id));
  let detailsById = new Map<string, Record<string, any>>();
  if (listingIds.length) {
    const detailParams = new URLSearchParams({ listing_ids: listingIds.join(','), includes: 'Images' });
    try {
      const detailsResponse = await fetch(`https://openapi.etsy.com/v3/application/listings/batch?${detailParams}`, {
        signal, headers: { 'x-api-key': key }
      });
      if (!detailsResponse.ok) {
        console.warn(`[MarketSearch][EtsyImages] ${JSON.stringify({ status: 'unavailable', httpStatus: detailsResponse.status, requestedListings: listingIds.length })}`);
      } else {
        const details = await detailsResponse.json() as { results?: Array<Record<string, any>> };
        detailsById = new Map((details.results || []).map((it) => [String(it.listing_id || ''), it]));
        console.info(`[MarketSearch][EtsyImages] ${JSON.stringify({ status: 'loaded', requestedListings: listingIds.length, listingsWithImages: [...detailsById.values()].filter((it) => Array.isArray(it.images) || Array.isArray(it.Images)).length })}`);
      }
    } catch (error) {
      console.warn(`[MarketSearch][EtsyImages] ${JSON.stringify({ status: 'error', requestedListings: listingIds.length, error: error instanceof Error ? error.message : String(error) })}`);
    }
  }
  return searchListings.map((searchListing) => {
    const it = { ...searchListing, ...detailsById.get(String(searchListing.listing_id || '')) };
    return ({
    sourceName: 'Etsy', listing_id: String(it.listing_id || ''), listing_url: it.url || `https://www.etsy.com/listing/${it.listing_id}`,
    title: it.title || '', description: it.description || '', price_amount: it.price?.amount != null && it.price?.divisor ? Number(it.price.amount) / Number(it.price.divisor) : undefined,
    currency: it.price?.currency_code,
    images: (Array.isArray(it.images) ? it.images : Array.isArray(it.Images) ? it.Images : [])
      .map((img: any) => ({ big: img.url_fullxfull || img.url_570xN || img.url_170x135 }))
      .filter((img: any) => img.big),
    created_at: it.creation_timestamp ? new Date(Number(it.creation_timestamp) * 1000).toISOString() : undefined,
    updated_at: it.last_modified_timestamp ? new Date(Number(it.last_modified_timestamp) * 1000).toISOString() : undefined,
    state: it.state, quantity: it.quantity, taxonomy_id: it.taxonomy_id, tags: it.tags || [], materials: it.materials || [],
    shop_id: it.shop_id, who_made: it.who_made, when_made: it.when_made, is_supply: it.is_supply,
    shipping_profile_id: it.shipping_profile_id, processing_min: it.processing_min, processing_max: it.processing_max
    });
  });
}

export function cleanMarketImageUrl(url?: string): string {
  if (!url) return '';
  return url.trim();
}

/**
 * Tradueix automàticament termes de mobiliari i restauració del català al castellà
 * per a les cerques a portals com Wallapop i Milanuncios.
 */
export function translateCatalanToSpanishMarketQuery(
  catalanQuery: string,
  condition?: 'all' | 'raw' | 'upcycled'
): string {
  if (!catalanQuery.trim()) return condition === 'raw' ? 'para restaurar' : condition === 'upcycled' ? 'restaurado' : '';

  // Appraisal labels often include several UI synonyms separated by `/`.
  // Wallapop treats keywords as one query, not as alternative typologies, so
  // search using the first canonical label instead of sending the whole label.
  let term = catalanQuery.split(/[\/|;]/, 1)[0].toLowerCase().trim();

  const dictionary: Array<[RegExp, string]> = [
    // Tipologia de mobles
    [/\baparadors?\b/g, 'aparador'],
    [/\bcòmodes?|comodes?\b/g, 'cómoda'],
    [/\bcalaixeres?\b/g, 'cajonera'],
    [/\bbufets?|buffets?\b/g, 'aparador buffet'],
    [/\btaul(?:a|es)\b/g, 'mesa'],
    [/\bcadires?\b/g, 'silla'],
    [/\barmaris?\b/g, 'armario'],
    [/\bvitrines?\b/g, 'vitrina'],
    [/\bescriptoris?\b/g, 'escritorio'],
    [/\bbancs?\b/g, 'banco'],
    [/\bcapçals?\b/g, 'cabecero'],
    [/\bllits?\b/g, 'cama'],
    [/\bconsoles?\b/g, 'consola'],

    // Materials i fustes
    [/\bfusta massissa\b/g, 'madera maciza'],
    [/\bfusta\b/g, 'madera'],
    [/\bpi\b/g, 'pino'],
    [/\broure\b/g, 'roble'],
    [/\bnoguera\b/g, 'nogal'],
    [/\bcastanyer\b/g, 'castaño'],
    [/\bfaig\b/g, 'haya'],
    [/\bteca\b/g, 'teca'],
    [/\bferro\b/g, 'hierro'],
    [/\bllautó\b/g, 'latón'],

    // Estats i característiques de restauració
    [/\bper restaurar\b|\ben brut\b/g, 'para restaurar'],
    [/\brestaurats?|restaurades?\b/g, 'restaurado'],
    [/\bantics?|antigues?\b/g, 'antiguo'],
    [/\bmenjador\b/g, 'comedor'],
    [/\brústics?|rústiques?\b/g, 'rústico'],
    [/\bdecapats?|decapades?\b/g, 'decapado'],
    [/\bpintats?|pintades?\b/g, 'pintado'],
    [/\bsegona mà\b/g, 'segunda mano']
  ];

  for (const [pattern, replacement] of dictionary) {
    term = term.replace(pattern, replacement);
  }

  // Ajust de sufix segons estat
  if (condition === 'raw' && !term.includes('para restaurar') && !term.includes('antiguo')) {
    term += ' para restaurar';
  } else if (
    condition === 'upcycled' &&
    !term.includes('restaurado') &&
    !term.includes('chalk') &&
    !term.includes('reciclado') &&
    !term.includes('upcycling')
  ) {
    term += ' restaurado chalk paint';
  }

  return term.replace(/\s+/g, ' ').trim();
}

/**
 * Base de testimonis reals i verificats de mercat particular i segona mà
 * Cobrint casos "en brut / per restaurar" i peces "upcycled / modificades"
 * amb ENLLAÇOS DIRECTES A L'ANUNCI (no cerques amb keywords)
 * i FOTOGRAFIES ORIGINALS AUTÈNTIQUES (sense paràmetres CloudFront 400).
 * Si la foto original no està disponible, no es carrega cap foto.
 */
/**
 * Cerca multicriteri de testimonis de segona mà amb:
 * - Traducció automàtica del català al castellà per a Wallapop i Milanuncios
 * - Només cerca en viu; les dades de mostra locals no es reutilitzen com a comparables
 * - Conserva les URL i imatges d'origen exactes
 * - Verifica separadament disponibilitat, integritat i similitud
 */
export async function searchSecondHandMarket(
  filters: Partial<SecondHandSearchFilters> = {},
  options: { includeLiveApify?: boolean; verifyListing?: typeof verifyWallapopListing; runActor?: typeof runApifyActor;
    analyzeImages?: typeof analyzeListingImageSet; searchAdditionalSources?: boolean;
    additionalSourceSearchers?: Partial<Record<'eBay' | 'Etsy', (query: string, signal: AbortSignal) => Promise<LiveCandidate[]>>>;
    verifyAdditionalListing?: typeof verifyGenericMarketplaceListing;
    includeWallapop?: boolean; includeEbay?: boolean; includeEtsy?: boolean;
    onProgress?: (status: MarketSourceStatus) => void } = {}
): Promise<{
  success: boolean;
  items: SecondHandComparable[];
  total: number;
  translatedSpanishQuery: string;
  sourceInfo: string;
  sourceStatus: MarketSourceStatus[];
  audit: Array<{ id?: string; url?: string; title?: string; reason: string }>;
}> {
  const query = (filters.query || '').trim();
  const condition = filters.condition || 'all';
  const source = filters.source || 'all';
  const minPrice = filters.minPrice !== undefined ? Number(filters.minPrice) : undefined;
  const maxPrice = filters.maxPrice !== undefined ? Number(filters.maxPrice) : undefined;
  const sortBy = filters.sortBy || 'newest';
  const onlyActiveAds = Boolean(filters.onlyActiveAds);

  // Traducció al castellà per a Wallapop i Milanuncios
  const spanishQuery = translateCatalanToSpanishMarketQuery(query, condition);

  let results: SecondHandComparable[] = [];
  const audit: Array<{ id?: string; url?: string; title?: string; reason: string }> = [];
  const sourceStatus: MarketSourceStatus[] = [];
  const reportSourceStatus = (status: MarketSourceStatus) => {
    const existing = sourceStatus.findIndex((entry) => entry.source === status.source);
    if (existing >= 0) sourceStatus[existing] = status;
    else sourceStatus.push(status);
    console.info(`[MarketSearch] ${status.source}: ${status.status} — ${status.detail}`);
    options.onProgress?.(status);
  };
  const logCandidateAudit = (stage: string, candidate: LiveCandidate, details: Record<string, unknown> = {}) => {
    const description = typeof candidate.description === 'string' ? candidate.description : '';
    const images = Array.isArray(candidate.images) ? candidate.images.map((image: any) => image?.big || image?.medium || image?.small).filter(Boolean) : [];
    const record = {
      event: 'candidate_audit', stage, source: candidate.sourceName,
      listingId: candidate.listing_id == null ? undefined : String(candidate.listing_id),
      url: candidate.listing_url || undefined, title: candidate.title || undefined,
      description: description.slice(0, 10000), descriptionTruncated: description.length > 10000,
      price: { amount: candidate.price_eur ?? candidate.price_amount ?? null, currency: candidate.currency ?? null, type: 'asking' },
      createdAt: candidate.created_at ?? null, updatedAt: candidate.updated_at ?? null,
      location: { city: candidate.city ?? null, region: candidate.region ?? candidate.region2 ?? null },
      imageCount: images.length, imageUrls: images,
      sourceAttributes: {
        state: candidate.state ?? null, quantity: candidate.quantity ?? null, taxonomyId: candidate.taxonomy_id ?? null,
        categoryId: candidate.category_id ?? null, categoryName: candidate.category_name ?? null, categoryPath: candidate.category_path ?? null,
        itemEndDate: candidate.item_end_date ?? null,
        tags: candidate.tags ?? [], materials: candidate.materials ?? [], shopId: candidate.shop_id ?? null,
        whoMade: candidate.who_made ?? null, whenMade: candidate.when_made ?? null, isSupply: candidate.is_supply ?? null
      },
      ...details
    };
    console.info(`[MarketSearch][CandidateAudit] ${JSON.stringify(record)}`);
  };

  // Consulta en paral·lel fonts oficials configurades. Cada font falla de manera aïllada.
  if (options.includeLiveApify) {
    const targetQuery = filters.targetProfile?.typology || filters.targetProfile?.name || query;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    const sourceCalls: Array<Promise<{ source: string; items: LiveCandidate[]; error?: string }>> = [];
    if (options.includeWallapop !== false && (process.env.APIFY_API_TOKEN || options.runActor)) {
      sourceCalls.push((async () => {
        reportSourceStatus({ source: 'Wallapop', status: 'searching', detail: 'Consulta de Wallapop/Apify iniciada.', candidates: 0 });
        try {
          const result = await (options.runActor || runApifyActor)({
            categoriesJson: JSON.stringify([{ alias: 'Home & garden — furniture', categoryId: WALLAPOP_HOME_GARDEN_CATEGORY_ID,
              subcategoryIds: getWallapopFurnitureSubcategoryIds(targetQuery) }]),
            keywords: spanishQuery, orderBy: 'newest', maxResults: 50
          });
          if (result.success === false) throw new Error(result.error);
          const items = (result.items || []).map((item) => ({ ...item, sourceName: 'Wallapop' as const }));
          reportSourceStatus({ source: 'Wallapop', status: 'consulted', detail: `${items.length} candidats recuperats de Wallapop.`, candidates: items.length });
          return { source: 'Wallapop', items };
        } catch (error) {
          const detail = error instanceof Error ? error.message : 'Error de Wallapop/Apify.';
          reportSourceStatus({ source: 'Wallapop', status: 'error', detail, candidates: 0 });
          return { source: 'Wallapop', items: [], error: detail };
        }
      })());
    } else if (options.includeWallapop === false) {
      reportSourceStatus({ source: 'Wallapop', status: 'paused', detail: 'Consulta pausada temporalment per provar eBay i Etsy.', candidates: 0 });
    } else reportSourceStatus({ source: 'Wallapop', status: 'unavailable', detail: 'APIFY_API_TOKEN no està configurat.', candidates: 0 });
    if (options.includeEbay === false) {
      reportSourceStatus({ source: 'eBay', status: 'paused', detail: 'Consulta pausada temporalment per validar els resultats d’Etsy.', candidates: 0 });
    }
    if (options.includeEtsy === false) {
      reportSourceStatus({ source: 'Etsy', status: 'paused', detail: 'Consulta pausada temporalment per provar eBay.', candidates: 0 });
    }
    if (options.searchAdditionalSources !== false) {
      const additionalSources = [
        ...(options.includeEbay === false ? [] : [['eBay', searchEbayLive] as const]),
        ...(options.includeEtsy === false ? [] : [['Etsy', searchEtsyLive] as const])
      ];
      for (const [name, defaultSearch] of additionalSources) {
        const search = options.additionalSourceSearchers?.[name] || defaultSearch;
        if (!options.additionalSourceSearchers?.[name] && (name === 'eBay' ? !process.env.EBAY_CLIENT_ID || !process.env.EBAY_CLIENT_SECRET : !process.env.ETSY_API_KEY)) {
          reportSourceStatus({ source: name, status: 'unavailable', detail: name === 'eBay' ? 'Cal configurar EBAY_CLIENT_ID i EBAY_CLIENT_SECRET.' : 'Cal configurar ETSY_API_KEY i tenir accés autoritzat a Etsy Open API v3.', candidates: 0 });
          continue;
        }
        sourceCalls.push((async () => {
          reportSourceStatus({ source: name, status: 'searching', detail: `Consulta de ${name} iniciada.`, candidates: 0 });
          try {
            const items = await search(spanishQuery || targetQuery, controller.signal);
            reportSourceStatus({ source: name, status: 'consulted', detail: `${items.length} candidats recuperats de ${name}.`, candidates: items.length });
            return { source: name, items };
          } catch (error) {
            const detail = error instanceof Error ? error.message : 'Error en consultar la font.';
            reportSourceStatus({ source: name, status: 'error', detail, candidates: 0 });
            return { source: name, items: [], error: detail };
          }
        })());
      }
    }
    const candidatesBySource = await Promise.all(sourceCalls);
    clearTimeout(timeout);
    const candidates: LiveCandidate[] = [];
    for (const result of candidatesBySource) {
      candidates.push(...result.items);
    }
    console.info(`[MarketSearch][SearchAudit] ${JSON.stringify({ query, translatedQuery: spanishQuery, targetProfile: {
      name: filters.targetProfile?.name, typology: filters.targetProfile?.typology, materials: filters.targetProfile?.materials,
      style: filters.targetProfile?.style, period: filters.targetProfile?.period, dimensions: filters.targetProfile?.dimensions,
      condition: filters.targetProfile?.condition, restoration: filters.targetProfile?.restoration,
      evaluatedImageCount: filters.targetProfile?.imageUrls?.length || 0
    }, sources: candidatesBySource.map(({ source, items, error }) => ({ source, candidateCount: items.length, error: error || null })) })}`);
    const seenCandidateUrls = new Set<string>();
    const uniqueCandidates = candidates.filter((candidate) => {
      const key = typeof candidate.listing_url === 'string' ? candidate.listing_url.split('?')[0].replace(/\/$/, '').toLowerCase() : '';
      if (!key || seenCandidateUrls.has(key)) {
        logCandidateAudit('duplicate_or_invalid_url', candidate, { duplicateKey: key || null, reason: key ? 'Duplicate listing URL' : 'Missing listing URL' });
        return false;
      }
      seenCandidateUrls.add(key);
      return true;
    });
    if (uniqueCandidates.length) {
        reportSourceStatus({ source: 'Anàlisi dels candidats', status: 'processing', detail: `Verificant disponibilitat, tipologia i imatges de ${uniqueCandidates.length} candidats.`, candidates: 0 });
        let processedCandidates = 0;
        const liveItems = await mapWithConcurrency(uniqueCandidates, 3, async (it, idx) => {
          const numericPrice = Number(it.price_eur ?? it.price_amount);
          const hasPrice = it.price_eur != null || it.price_amount != null;
          const listingId = it.listing_id == null ? `row-${idx}` : String(it.listing_id);
          const listingUrl = typeof it.listing_url === 'string' ? it.listing_url : '';
          const title = typeof it.title === 'string' ? it.title : '';
          const desc = it.description || '';
          if (!title.trim() || !hasPrice || !Number.isFinite(numericPrice) || numericPrice <= 0 || typeof it.currency !== 'string' || !it.currency.trim() || !directMarketplaceUrl(listingUrl, it.sourceName)) {
            const missing = [!title.trim() ? 'títol' : '', !hasPrice || !Number.isFinite(numericPrice) || numericPrice <= 0 ? 'preu vàlid' : '', typeof it.currency !== 'string' || !it.currency.trim() ? 'moneda' : ''].filter(Boolean);
            const reason = !directMarketplaceUrl(listingUrl, it.sourceName) ? 'Descartat: manca una URL individual vàlida de la font.' : `Descartat: resposta incompleta (${missing.join(', ')} absent(s)).`;
            audit.push({ id: listingId, url: listingUrl || undefined, title: title || undefined, reason });
            logCandidateAudit('minimum_data_rejected', it, { decision: 'excluded', reason, missingFields: missing, directUrlValid: directMarketplaceUrl(listingUrl, it.sourceName) });
            processedCandidates += 1;
            reportSourceStatus({ source: 'Anàlisi dels candidats', status: 'processing', detail: `Revisats ${processedCandidates}/${uniqueCandidates.length}; alguns registres no tenen dades mínimes.`, candidates: processedCandidates });
            return null;
          }
          let availability: 'Disponible verificat' | 'No disponible' | 'No verificat' | 'Error de verificació';
          let availabilityCheckMethod: string;
          if (it.sourceName === 'Wallapop') {
            availability = await (options.verifyListing || verifyWallapopListing)(listingUrl, fetch, title);
            availabilityCheckMethod = 'Wallapop verifier';
          } else if (it.sourceName === 'Etsy' && typeof it.state === 'string') {
            availability = it.state === 'active' && Number(it.quantity) !== 0 ? 'Disponible verificat' : 'No disponible';
            availabilityCheckMethod = 'Etsy Open API listing state';
            console.info(`[MarketSearch][AvailabilityAudit] ${JSON.stringify({ url: listingUrl, method: availabilityCheckMethod, state: it.state, quantity: it.quantity ?? null, result: availability })}`);
          } else if (it.sourceName === 'eBay' && it.state === 'active') {
            const endDate = typeof it.item_end_date === 'string' ? Date.parse(it.item_end_date) : Number.NaN;
            availability = Number.isFinite(endDate) && endDate <= Date.now() ? 'No disponible' : 'Disponible verificat';
            availabilityCheckMethod = 'eBay Browse API active search result';
            console.info(`[MarketSearch][AvailabilityAudit] ${JSON.stringify({ url: listingUrl, method: availabilityCheckMethod, state: it.state, itemEndDate: it.item_end_date ?? null, result: availability })}`);
          } else {
            availability = await (options.verifyAdditionalListing || verifyGenericMarketplaceListing)(listingUrl);
            availabilityCheckMethod = 'HTTP HEAD with 5-second timeout';
          }
          const fullText = (title + ' ' + desc).toLowerCase();

          // Detecció transparent d'estat
          const isUpcycled =
            fullText.includes('upcycl') ||
            fullText.includes('restaurad') ||
            fullText.includes('chalk') ||
            fullText.includes('pintad') ||
            fullText.includes('renovad') ||
            fullText.includes('decapad');
          const isRaw = /\b(para restaurar|sin restaurar|sin tratar|por restaurar|a restaurar)\b/.test(fullText);
          const conditionCategory = isUpcycled ? 'upcycled' : isRaw ? 'raw' : 'unknown';

          // ENLLAÇ DIRECTE A L'ANUNCI (Mai una URL de cerca amb keywords)
          // FOTOGRAFIA ORIGINAL SENSE PARÀMETRES QUE RETORNIN 400
          const rawImg = it.images?.[0]?.big || it.images?.[0]?.medium || it.images?.[0]?.small || '';
          const item: SecondHandComparable = {
            id: `apify-${it.listing_id || idx}`,
            title: title,
            price: numericPrice,
            currency: it.currency,
            url: listingUrl,
            imageUrl: rawImg,
            additionalImages: it.images?.map((img: any) => img.big || img.medium || img.small).filter(Boolean) || [],
            source: it.sourceName,
            channelType: 'particular',
            conditionCategory,
            conditionLabel: isUpcycled ? 'Upcycling acabat / Transformat' : isRaw ? 'En brut / Per restaurar' : 'Estat no verificat',
            description: desc,
            city: it.city || undefined,
            region: it.region || it.region2 || undefined,
            publishedAt: it.created_at == null ? undefined : String(it.created_at),
            consultedAt: new Date().toISOString(),
            priceType: 'asking',
            availability,
            isActiveAd: availability === 'Disponible verificat',
            isLiveScraped: true,
            askingPrice: numericPrice,
            includedInCalculation: false
          };
          const similarity = filters.targetProfile ? scoreComparable(filters.targetProfile, item) : undefined;
          const listingImages = [...new Set([rawImg, ...(item.additionalImages || [])].filter(Boolean))];
          let visualReview;
          try {
            visualReview = await (options.analyzeImages || analyzeListingImageSet)({
              evaluatedImageRefs: filters.targetProfile?.imageUrls || [], listingImageRefs: listingImages,
              targetTypology: filters.targetProfile?.typology || filters.targetProfile?.name || '',
              listingTitle: title, listingDescription: desc
            });
          } catch (error) {
            visualReview = {
              status: 'failed' as const, listingImageCount: listingImages.length, analyzedListingImageCount: 0,
              photoSetSampled: false,
              evaluatedImageCount: 0, typologyMatch: null, views: [], observations: [], discrepancies: [],
              reason: error instanceof Error ? error.message : 'Error desconegut en l’anàlisi visual.'
            };
          }
          const accepted = availability === 'Disponible verificat' && item.currency === 'EUR' && Boolean(similarity?.accepted) &&
            visualReview.status === 'conclusive' && visualReview.imageSetConsistent === true &&
            visualReview.typologyMatch === true && Boolean(visualReview.detectedTypology?.trim());
          item.similarity = similarity;
          item.visualReview = visualReview;
          item.sourceType = 'active_asking_price';
          item.sourceLanguage = detectComparableLanguage(`${title} ${desc}`);
          item.canonicalTypology = canonicalizeTypology(filters.targetProfile?.typology || filters.targetProfile?.name || '') || undefined;
          item.includedInCalculation = accepted;
          const textExcluded = similarity?.scaleMismatch === true || similarity?.compatibleTypology === false || Boolean(similarity && similarity.compatibleTypology === true &&
            similarity.evidenceCoverage >= 55 && similarity.score < similarity.threshold);
          item.admissionStatus = availability === 'No disponible' || item.currency !== 'EUR' || textExcluded ||
            visualReview.typologyMatch === false || visualReview.imageSetConsistent === false
            ? 'excluded'
            : accepted ? 'admitted' : 'pending';
          // Report the rule that actually determined the final state. Availability
          // uncertainty is primary only when it is the reason an item remains pending.
          if (item.admissionStatus === 'excluded') {
            item.admissionReasonCode = availability === 'No disponible' ? 'unavailable'
              : similarity?.scaleMismatch === true ? 'scale_mismatch'
              : item.currency !== 'EUR' ? 'unsupported_currency'
              : similarity?.compatibleTypology === false ? 'text_typology_mismatch'
              : textExcluded ? 'text_similarity_low'
              : visualReview.imageSetConsistent === false ? 'visual_set_inconsistent'
              : visualReview.typologyMatch === false ? 'visual_typology_mismatch'
              : 'visual_inconclusive';
            item.admissionReason = availability === 'No disponible' ? `Exclòs: estat de l’anunci «${availability}».`
              : similarity?.scaleMismatch === true ? similarity.reason
              : item.currency !== 'EUR' ? 'Exclòs: moneda diferent d’EUR i sense conversió verificada.'
              : similarity?.compatibleTypology === false ? similarity.reason
              : textExcluded ? similarity?.reason || 'Exclòs: similitud textual per sota del llindar.'
              : visualReview.imageSetConsistent === false ? `Exclòs: ${visualReview.reason}`
              : visualReview.typologyMatch === false ? `Exclòs: ${visualReview.reason}`
              : `Exclòs: ${visualReview.reason}`;
          } else if (item.admissionStatus === 'pending') {
            item.admissionReasonCode = availability !== 'Disponible verificat' ? 'availability_unverified'
              : !filters.targetProfile || (!filters.targetProfile.typology && !filters.targetProfile.name) ? 'missing_target_profile'
              : 'visual_inconclusive';
            item.admissionReason = availability !== 'Disponible verificat'
              ? `Pendent de verificació de disponibilitat: «${availability}».`
              : item.admissionReasonCode === 'missing_target_profile'
                ? 'Pendent: falta el perfil de la peça per determinar la comparabilitat.'
                : `Pendent de revisió: ${visualReview.reason}`;
          } else {
            item.admissionReasonCode = undefined;
            item.admissionReason = 'Admès: ha superat les comprovacions de disponibilitat, preu, text i imatges.';
          }
          logCandidateAudit('final_decision', it, {
            normalized: {
              id: item.id, title: item.title, description: item.description, price: item.price, currency: item.currency,
              priceType: item.priceType, sourceType: item.sourceType, availability: item.availability,
              availabilityCheckMethod,
              publishedAt: item.publishedAt, consultedAt: item.consultedAt, canonicalTargetTypology: item.canonicalTypology,
              detectedLanguage: item.sourceLanguage, imageUrls: listingImages, imageCount: listingImages.length
            },
            textSimilarity: similarity || null, visualAnalysis: visualReview,
            decision: item.admissionStatus, admissionReasonCode: item.admissionReasonCode,
            admissionReason: item.admissionReason, includedInCalculation: item.includedInCalculation
          });
          processedCandidates += 1;
          reportSourceStatus({ source: 'Anàlisi dels candidats', status: 'processing', detail: `Revisats ${processedCandidates}/${uniqueCandidates.length} candidats.`, candidates: processedCandidates });
          return item;
        });

        results = liveItems.filter((item): item is SecondHandComparable => item !== null);
        const decisionCounts = results.reduce<Record<string, number>>((counts, item) => {
          const key = `${item.admissionStatus || 'unknown'}:${item.admissionReasonCode || 'admitted'}`;
          counts[key] = (counts[key] || 0) + 1;
          return counts;
        }, {});
        const decisionsSummary = Object.entries(decisionCounts).map(([reason, count]) => `${reason}: ${count}`).join(', ') || 'cap decisió';
        reportSourceStatus({ source: 'Anàlisi dels candidats', status: 'consulted', detail: `Anàlisi acabada: ${results.length} registres processats; ${audit.length} descartats per dades mínimes; motius: ${decisionsSummary}.`, candidates: processedCandidates });
      } else {
        audit.push({ reason: 'Les fonts consultades no han retornat cap candidat.' });
      }
  }

  // 1. Filtre per paraules clau (comprova tant terme original com traducció)
  if (query && !options.includeLiveApify) {
    const rawTokens = (query + ' ' + spanishQuery).toLowerCase().split(/\s+/).filter((t) => t.length > 2);
    const filtered = results.filter((item) => {
      const target = (item.title + ' ' + item.description + ' ' + item.conditionLabel).toLowerCase();
      if (rawTokens.length === 0) return true;
      return rawTokens.some((tok) => target.includes(tok));
    });

    results = filtered;
  }

  // 2. Filtre per estat (en brut vs upcycled)
  if (condition !== 'all') {
    results = results.filter((item) => item.conditionCategory === condition);
  }

  // 3. Filtre per font / portal
  if (source !== 'all') {
    results = results.filter((item) => item.source.toLowerCase() === source.toLowerCase());
  }

  // 4. Prioritzar o filtrar per anuncis actius si es demana
  if (onlyActiveAds) {
    results = results.filter((item) => item.availability === 'Disponible verificat');
  } else {
    // Per defecte, prioritzar anuncis actius a dalt
    results.sort((a, b) => {
      if (a.availability === b.availability) return 0;
      return a.availability === 'Disponible verificat' ? -1 : 1;
    });
  }

  // 5. Filtre de preus
  if (minPrice !== undefined && !isNaN(minPrice)) {
    results = results.filter((item) => item.price >= minPrice);
  }
  if (maxPrice !== undefined && !isNaN(maxPrice)) {
    results = results.filter((item) => item.price <= maxPrice);
  }

  // 6. Ordenació
  if (sortBy === 'price_asc') {
    results.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price_desc') {
    results.sort((a, b) => b.price - a.price);
  }

  return {
    success: true,
    items: results,
    total: results.length,
    translatedSpanishQuery: spanishQuery,
    sourceStatus,
    audit,
    sourceInfo: options.includeLiveApify
      ? 'Fonts de mercat configurades consultades; cada font manté estat propi i tots els candidats passen per la mateixa verificació visual, tipològica i de preu.'
      : 'No s’han carregat dades de demostració. Inicia una cerca en viu per obtenir testimonis actuals.'
  };
}
