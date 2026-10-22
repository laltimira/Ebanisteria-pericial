import { SecondHandComparable, SecondHandSearchFilters } from '../types/secondHand.ts';
import { runApifyActor } from './apify.ts';
import { verifyWallapopListing, isDirectWallapopListingUrl } from './wallapopVerification.ts';
import { scoreComparable } from '../utils/marketComparable.ts';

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
  options: { includeLiveApify?: boolean; verifyListing?: typeof verifyWallapopListing; runActor?: typeof runApifyActor } = {}
): Promise<{
  success: boolean;
  items: SecondHandComparable[];
  total: number;
  translatedSpanishQuery: string;
  sourceInfo: string;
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

  // Si es demana Apify en directe i el token està configurat
  if (options.includeLiveApify) {
    if (!process.env.APIFY_API_TOKEN && !options.runActor) {
      return { success: false, items: [], total: 0, translatedSpanishQuery: spanishQuery,
        sourceInfo: 'Apify no està configurat al servidor.', audit: [] };
    }
    try {
      const apifyResult = await (options.runActor || runApifyActor)({
        categoriesJson: JSON.stringify([{ alias: 'Hogar y jardín', categoryId: 12467, subcategoryIds: [] }]),
        keywords: spanishQuery,
        orderBy: 'newest',
        maxResults: 15
      });

      if (!apifyResult.success) {
        return { success: false, items: [], total: 0, translatedSpanishQuery: spanishQuery, sourceInfo: apifyResult.error, audit };
      }
      if (Array.isArray(apifyResult.items)) {
        const liveItems = await Promise.all(apifyResult.items.map(async (it, idx) => {
          const numericPrice = Number(it.price_eur ?? it.price_amount);
          const hasPrice = it.price_eur != null || it.price_amount != null;
          const listingId = it.listing_id == null ? `row-${idx}` : String(it.listing_id);
          const listingUrl = typeof it.listing_url === 'string' ? it.listing_url : '';
          const title = typeof it.title === 'string' ? it.title : '';
          const desc = it.description || '';
          if (!title.trim() || !hasPrice || !Number.isFinite(numericPrice) || numericPrice < 0 || typeof it.currency !== 'string' || !it.currency.trim() || !isDirectWallapopListingUrl(listingUrl)) {
            const missing = [!title.trim() ? 'títol' : '', !hasPrice || !Number.isFinite(numericPrice) ? 'preu' : '', typeof it.currency !== 'string' || !it.currency.trim() ? 'moneda' : ''].filter(Boolean);
            audit.push({ id: listingId, url: listingUrl || undefined, title: title || undefined,
              reason: !isDirectWallapopListingUrl(listingUrl) ? 'Descartat: manca una URL individual vàlida de l’anunci.' : `Descartat: resposta d’Apify incompleta (${missing.join(', ')} absent(s)).` });
            return null;
          }
          const availability = await (options.verifyListing || verifyWallapopListing)(listingUrl, fetch, title);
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
            source: 'Wallapop',
            channelType: 'particular',
            conditionCategory,
            conditionLabel: isUpcycled ? 'Upcycling acabat / Transformat' : isRaw ? 'En brut / Per restaurar' : 'Estat no verificat',
            description: desc,
            city: it.city || undefined,
            region: it.region || it.region2 || undefined,
            publishedAt: it.created_at == null ? undefined : String(it.created_at),
            availability,
            isActiveAd: availability === 'Disponible verificat',
            isLiveScraped: true,
            askingPrice: numericPrice,
            includedInCalculation: false
          };
          const similarity = filters.targetProfile ? scoreComparable(filters.targetProfile, item) : undefined;
          const accepted = availability === 'Disponible verificat' && item.currency === 'EUR' && Boolean(similarity?.accepted);
          item.similarity = similarity;
          item.includedInCalculation = accepted;
          item.admissionReason = availability !== 'Disponible verificat'
            ? `Descartat del càlcul: estat de l’anunci «${availability}».`
            : item.currency !== 'EUR'
              ? 'Descartat del càlcul: la moneda no és EUR i no s’ha aplicat cap conversió.'
            : similarity?.reason || 'Descartat: falta el perfil de la peça per determinar la comparabilitat.';
          if (!accepted) audit.push({ id: listingId, url: listingUrl, title, reason: item.admissionReason });
          return item;
        }));

        results = liveItems.filter((item): item is SecondHandComparable => item !== null);
      } else {
        audit.push({ reason: 'Resposta d’Apify incompleta: no s’ha retornat una llista d’anuncis.' });
      }
    } catch (e) {
      console.warn('Avis: Fallada en la crida opcional d\'Apify per a testimonis:', e);
      return { success: false, items: [], total: 0, translatedSpanishQuery: spanishQuery, audit,
        sourceInfo: e instanceof Error ? e.message : 'Error en consultar Apify.' };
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
    audit,
    sourceInfo: options.includeLiveApify
      ? 'Resultats d’Apify amb URL i camps d’origen conservats; la disponibilitat i similitud es verifiquen per separat.'
      : 'No s’han carregat dades de demostració. Inicia una cerca en viu per obtenir testimonis actuals.'
  };
}
