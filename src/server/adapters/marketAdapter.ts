import { SecondHandComparable, SecondHandSearchFilters } from '../../types/secondHand.ts';

export interface ListingVerificationResult {
  isAvailable: boolean;
  status: 'disponible_verificat' | 'no_disponible' | 'no_verificat' | 'error_verificacio';
  lastChecked: string;
  statusCode?: number;
  notes?: string;
}

export interface MarketSourceAdapter {
  sourceId: 'wallapop' | 'ebay' | 'etsy' | 'todocoleccion' | 'milanuncios' | 'subhastes';
  sourceName: string;
  isConfigured(): boolean;
  search(query: string, filters: Partial<SecondHandSearchFilters>): Promise<SecondHandComparable[]>;
  verifyListing(url: string, id: string): Promise<ListingVerificationResult>;
}

/** Accepta només URL d'imatge HTTP(S), sense alterar-ne els paràmetres del portal. */
export function cleanMarketImageUrl(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

/**
 * Normalitza una URL eliminant paràmetres de rastreig per a deduplicació
 */
export function normalizeListingUrl(url: string): string {
  if (!url) return '';
  try {
    const parsed = new URL(url.trim());
    // Eliminar paràmetres de seguiment típics
    const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'spref', 'fbclid', 'gclid'];
    for (const p of trackingParams) {
      parsed.searchParams.delete(p);
    }
    // Si és Wallapop, eliminar searchParams innecessaris
    if (parsed.hostname.includes('wallapop')) {
      parsed.search = '';
    }
    return parsed.toString().replace(/\/$/, '');
  } catch {
    return url.trim().replace(/\?.*$/, '').replace(/\/$/, '');
  }
}

/**
 * Deduplica un conjunt d'anuncis evitant comptar la mateixa peça més d'una vegada
 * comprovant URL canònica, identificador de portal i títol/preu coincident.
 */
export function deduplicateListings(items: SecondHandComparable[]): SecondHandComparable[] {
  const seenKeys = new Set<string>();
  const seenTitles = new Map<string, SecondHandComparable>();
  const result: SecondHandComparable[] = [];

  for (const item of items) {
    const normUrl = normalizeListingUrl(item.url);
    const primaryKey = `${item.source.toLowerCase()}_${item.id}`;
    const urlKey = normUrl ? `url_${normUrl}` : '';

    if (seenKeys.has(primaryKey) || (urlKey && seenKeys.has(urlKey))) {
      continue;
    }

    // Detecció de cross-posting: mateix títol normalitzat i mateix preu exacte
    const normalizedTitle = item.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30);
    const contentKey = `${normalizedTitle}_${item.price}`;
    if (seenTitles.has(contentKey)) {
      // Possible duplicat en un altre portal: prioritzem el portal amb imatge més clara o actiu
      continue;
    }

    seenKeys.add(primaryKey);
    if (urlKey) seenKeys.add(urlKey);
    seenTitles.set(contentKey, item);

    result.push({
      ...item,
      deduplicationKey: primaryKey
    });
  }

  return result;
}

/**
 * Verificador HTTP actiu i ràpid per a una URL d'anunci directe
 */
export async function checkListingHttpAvailability(url: string): Promise<ListingVerificationResult> {
  if (!url || !url.startsWith('http')) {
    return {
      isAvailable: false,
      status: 'no_verificat',
      lastChecked: new Date().toLocaleDateString('ca-ES'),
      notes: 'URL no individual o no vàlida'
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const resp = await fetch(url, {
      method: 'HEAD',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    clearTimeout(timeoutId);

    if (resp.status >= 200 && resp.status < 400) {
      return {
        isAvailable: true,
        status: 'disponible_verificat',
        statusCode: resp.status,
        lastChecked: new Date().toLocaleDateString('ca-ES'),
        notes: 'Enllaç directe actiu i accessible'
      };
    }

    if (resp.status === 404 || resp.status === 410) {
      return {
        isAvailable: false,
        status: 'no_disponible',
        statusCode: resp.status,
        lastChecked: new Date().toLocaleDateString('ca-ES'),
        notes: 'Anunci no trobat o tancat pel venedor (HTTP ' + resp.status + ')'
      };
    }

    return {
      isAvailable: false,
      status: 'error_verificacio',
      statusCode: resp.status,
      lastChecked: new Date().toLocaleDateString('ca-ES'),
      notes: `Estat HTTP ${resp.status}`
    };
  } catch (err: any) {
    return {
      isAvailable: false,
      status: 'error_verificacio',
      lastChecked: new Date().toLocaleDateString('ca-ES'),
      notes: err?.name === 'AbortError' ? 'Temps d\'espera esgotat en verificar l\'enllaç' : 'Error de xarxa en validar l\'anunci'
    };
  }
}
