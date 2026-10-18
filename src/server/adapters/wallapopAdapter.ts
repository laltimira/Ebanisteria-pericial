import { MarketSourceAdapter, ListingVerificationResult, checkListingHttpAvailability } from './marketAdapter.ts';
import { SecondHandComparable, SecondHandSearchFilters } from '../../types/secondHand.ts';
import { runApifyActor } from '../apify.ts';
import { cleanMarketImageUrl } from '../secondHandService.ts';

export const wallapopAdapter: MarketSourceAdapter = {
  sourceId: 'wallapop',
  sourceName: 'Wallapop',

  isConfigured(): boolean {
    return Boolean(process.env.APIFY_API_TOKEN);
  },

  async search(query: string, _filters: Partial<SecondHandSearchFilters>): Promise<SecondHandComparable[]> {
    if (!this.isConfigured()) {
      return [];
    }

    try {
      const apifyResult = await runApifyActor({
        categoryId: 12467,
        keywords: query,
        orderBy: 'newest',
        maxResults: 15
      });

      if (!apifyResult.success || !Array.isArray(apifyResult.items)) {
        return [];
      }

      const results: SecondHandComparable[] = [];

      for (let i = 0; i < apifyResult.items.length; i++) {
        const it = apifyResult.items[i];
        const title = it.title || 'Moble de segona mà';
        const desc = it.description || '';
        const fullText = (title + ' ' + desc).toLowerCase();

        const isUpcycled =
          fullText.includes('upcycl') ||
          fullText.includes('restaurad') ||
          fullText.includes('chalk') ||
          fullText.includes('pintad') ||
          fullText.includes('renovad') ||
          fullText.includes('decapad');

        // URL DIRECTA a l'anunci (mai cerca per paraules clau)
        const listingUrl =
          it.listing_url ||
          (it.web_slug
            ? `https://es.wallapop.com/item/${it.web_slug}`
            : it.listing_id
            ? `https://es.wallapop.com/item/${it.listing_id}`
            : 'https://es.wallapop.com');

        const rawImg = it.images?.[0]?.big || it.images?.[0]?.medium || it.images?.[0]?.small || '';
        const cleanImg = cleanMarketImageUrl(rawImg);

        results.push({
          id: `wallapop-${it.listing_id || i}`,
          title: title,
          price: Number(it.price_eur || it.price_amount || 0),
          currency: it.currency || 'EUR',
          url: listingUrl,
          imageUrl: cleanImg,
          additionalImages: it.images?.map((img: any) => cleanMarketImageUrl(img.big || img.medium || img.small)).filter(Boolean) || [],
          source: 'Wallapop',
          channelType: 'particular',
          conditionCategory: isUpcycled ? 'upcycled' : 'raw',
          conditionLabel: isUpcycled ? 'Upcycling acabat / Transformat' : 'En brut / Segona mà particular',
          description: desc,
          city: it.city || it.region2 || 'Catalunya',
          region: it.region || 'Catalunya',
          publishedAt: 'Anunci actiu en directe (Wallapop)',
          isActiveAd: true,
          isLiveScraped: true,
          verificationStatus: 'disponible_verificat',
          verificationDate: new Date().toLocaleDateString('ca-ES'),
          priceType: 'anunciat',
          includedInCalculation: true
        });
      }

      return results;
    } catch (err) {
      console.warn('[WallapopAdapter] Error en executar Apify per a Wallapop:', err);
      return [];
    }
  },

  async verifyListing(url: string, _id: string): Promise<ListingVerificationResult> {
    return checkListingHttpAvailability(url);
  }
};
