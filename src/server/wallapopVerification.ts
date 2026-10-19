export type WallapopAvailability = 'Disponible verificat' | 'No disponible' | 'No verificat' | 'Error de verificació';

export function isDirectWallapopListingUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      ['wallapop.com', 'www.wallapop.com', 'es.wallapop.com'].includes(url.hostname.toLowerCase()) &&
      /^\/item\/[^/]+\/?$/.test(url.pathname);
  } catch {
    return false;
  }
}

export async function verifyWallapopListing(
  listingUrl: string,
  fetcher: typeof fetch = fetch,
  expectedTitle?: string
): Promise<WallapopAvailability> {
  if (!isDirectWallapopListingUrl(listingUrl)) return 'No verificat';
  try {
    const response = await fetcher(listingUrl, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'Accept': 'text/html,application/xhtml+xml' },
      signal: AbortSignal.timeout(12000)
    });
    if (response.status === 404 || response.status === 410) return 'No disponible';
    if (!response.ok || !response.url || !isDirectWallapopListingUrl(response.url)) return 'No verificat';
    const html = await response.text();
    const title = (html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1]
      || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1])?.replace(/\s+/g, ' ').trim();
    const unavailable = /anuncio (?:no disponible|eliminado)|item (?:not found|unavailable)|anunci no disponible/i.test(`${title || ''} ${html.slice(0, 12000)}`);
    if (unavailable) return 'No disponible';
    if (!title || !/wallapop/i.test(title)) return 'No verificat';
    if (expectedTitle) {
      const words = expectedTitle.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{3,}/g) || [];
      const pageTitle = title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const matches = words.filter((word) => pageTitle.includes(word)).length;
      if (!words.length || matches / words.length < 0.6) return 'No verificat';
    }
    return 'Disponible verificat';
  } catch {
    return 'Error de verificació';
  }
}
