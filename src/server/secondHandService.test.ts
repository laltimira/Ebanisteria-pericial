import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getWallapopFurnitureSubcategoryIds, searchEbayLive, searchEtsyLive, searchSecondHandMarket, translateCatalanToSpanishMarketQuery } from './secondHandService.ts';

describe('importació de testimonis d’Apify', () => {
  it('limita eBay a categories de mobles identificades per Taxonomy', async () => {
    const previousFetch = globalThis.fetch;
    const previousValues = {
      clientId: process.env.EBAY_CLIENT_ID,
      clientSecret: process.env.EBAY_CLIENT_SECRET,
      environment: process.env.EBAY_ENVIRONMENT,
      marketplace: process.env.EBAY_MARKETPLACE_ID
    };
    const requestedUrls: string[] = [];
    process.env.EBAY_CLIENT_ID = 'test-client';
    process.env.EBAY_CLIENT_SECRET = 'test-secret';
    process.env.EBAY_ENVIRONMENT = 'production';
    process.env.EBAY_MARKETPLACE_ID = 'EBAY_ES';
    globalThis.fetch = (async (input) => {
      const url = String(input);
      requestedUrls.push(url);
      if (url.includes('/identity/v1/oauth2/token')) return new Response(JSON.stringify({ access_token: 'test-token' }), { status: 200 });
      if (url.includes('/get_default_category_tree_id')) return new Response(JSON.stringify({ categoryTreeId: '12' }), { status: 200 });
      if (url.includes('/get_category_suggestions')) return new Response(JSON.stringify({ categorySuggestions: [
        { category: { categoryId: '20091', categoryName: 'Sideboards & Buffets' }, categoryTreeNodeAncestors: [
          { categoryName: 'Home & Garden' }, { categoryName: 'Furniture' }
        ] },
        { category: { categoryId: '20092', categoryName: 'Dressers & Chests' }, categoryTreeNodeAncestors: [
          { categoryName: 'Home & Garden' }, { categoryName: 'Furniture' }
        ] },
        { category: { categoryId: '432', categoryName: 'Buffet serving sets' }, categoryTreeNodeAncestors: [
          { categoryName: 'Collectibles' }
        ] }
      ] }), { status: 200 });
      return new Response(JSON.stringify({ itemSummaries: [{
        itemId: 'v1|123|0', itemWebUrl: 'https://www.ebay.es/itm/123', title: 'Aparador antic',
        price: { value: '250.00', currency: 'EUR' }, itemEndDate: '2099-01-01T00:00:00.000Z',
        itemCreationDate: '2026-01-01T00:00:00.000Z', image: { imageUrl: 'https://i.ebayimg.com/main.jpg' },
        categories: [{ categoryId: '20091', categoryName: 'Sideboards & Buffets' }]
      }] }), { status: 200 });
    }) as typeof fetch;
    try {
      const candidates = await searchEbayLive('aparador', new AbortController().signal);
      const browseUrls = requestedUrls.slice(3).map((url) => new URL(url));
      assert.equal(browseUrls.length, 2);
      assert.ok(browseUrls.every((url) => url.pathname === '/buy/browse/v1/item_summary/search'));
      assert.ok(browseUrls.every((url) => url.searchParams.get('q') === 'aparador'));
      assert.deepEqual(browseUrls.map((url) => url.searchParams.get('category_ids')).sort(), ['20091', '20092']);
      assert.ok(browseUrls.every((url) => !url.searchParams.get('category_ids')?.includes(',')));
      assert.equal(candidates.length, 1, 'el mateix anunci trobat en categories diferents es deduplica');
      assert.equal(candidates[0].state, 'active');
      assert.equal(candidates[0].item_end_date, '2099-01-01T00:00:00.000Z');
      assert.equal(candidates[0].category_id, '20091');
    } finally {
      globalThis.fetch = previousFetch;
      if (previousValues.clientId === undefined) delete process.env.EBAY_CLIENT_ID;
      else process.env.EBAY_CLIENT_ID = previousValues.clientId;
      if (previousValues.clientSecret === undefined) delete process.env.EBAY_CLIENT_SECRET;
      else process.env.EBAY_CLIENT_SECRET = previousValues.clientSecret;
      if (previousValues.environment === undefined) delete process.env.EBAY_ENVIRONMENT;
      else process.env.EBAY_ENVIRONMENT = previousValues.environment;
      if (previousValues.marketplace === undefined) delete process.env.EBAY_MARKETPLACE_ID;
      else process.env.EBAY_MARKETPLACE_ID = previousValues.marketplace;
    }
  });

  it('demana les imatges a Etsy API i les conserva al candidat', async () => {
    const previousFetch = globalThis.fetch;
    const previousEtsyKey = process.env.ETSY_API_KEY;
    const requestedUrls: string[] = [];
    process.env.ETSY_API_KEY = 'test-key';
    globalThis.fetch = (async (input) => {
      requestedUrls.push(String(input));
      if (requestedUrls.length === 1) return new Response(JSON.stringify({ results: [{
        listing_id: 123, url: 'https://www.etsy.com/listing/123/test', title: 'Sideboard', description: 'Vintage buffet',
        price: { amount: 10000, divisor: 100, currency_code: 'EUR' }, state: 'active', quantity: 1
      }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      return new Response(JSON.stringify({ results: [{ listing_id: 123,
        images: [{ url_fullxfull: 'https://i.etsystatic.com/full.jpg' }] }] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } });
    }) as typeof fetch;
    try {
      const candidates = await searchEtsyLive('sideboard', new AbortController().signal);
      assert.equal(new URL(requestedUrls[0]).pathname, '/v3/application/listings/active');
      assert.equal(new URL(requestedUrls[0]).searchParams.has('includes'), false);
      assert.equal(new URL(requestedUrls[1]).pathname, '/v3/application/listings/batch');
      assert.equal(new URL(requestedUrls[1]).searchParams.get('listing_ids'), '123');
      assert.equal(new URL(requestedUrls[1]).searchParams.get('includes'), 'Images');
      assert.equal(candidates[0].images?.[0]?.big, 'https://i.etsystatic.com/full.jpg');
      assert.equal(candidates[0].state, 'active');
    } finally {
      globalThis.fetch = previousFetch;
      if (previousEtsyKey === undefined) delete process.env.ETSY_API_KEY;
      else process.env.ETSY_API_KEY = previousEtsyKey;
    }
  });

  it('redueix les tipologies alternatives de l’expedient a un terme de cerca canònic', () => {
    assert.equal(
      translateCatalanToSpanishMarketQuery('Taula auxiliar / Velador / Taula de suport'),
      'mesa auxiliar'
    );
  });

  it('envia a Apify la categoria ampla i el terme canònic, sense subcategoria fictícia', async () => {
    let actorInput: Record<string, unknown> | undefined;
    await searchSecondHandMarket({
      query: 'Taula auxiliar / Velador / Taula de suport',
      targetProfile: { typology: 'Taula auxiliar / Velador / Taula de suport' }
    }, {
      includeLiveApify: true,
      searchAdditionalSources: false,
      runActor: async (input) => {
        actorInput = input as unknown as Record<string, unknown>;
        return { success: true, runId: 'test-run', items: [] };
      }
    });

    assert.equal(actorInput?.keywords, 'mesa auxiliar');
    assert.deepEqual(JSON.parse(String(actorInput?.categoriesJson)), [
      { alias: 'Home & garden — furniture', categoryId: 12467, subcategoryIds: [24211] }
    ]);
  });

  it('tria una subcategoria de fulla segons la tipologia i no envia una selecció buida', () => {
    assert.deepEqual(getWallapopFurnitureSubcategoryIds('Taula auxiliar'), [24211]);
    assert.deepEqual(getWallapopFurnitureSubcategoryIds('Calaixera'), [24214]);
    assert.ok(getWallapopFurnitureSubcategoryIds('Moble no identificat').length > 0);
  });

  it('registra i exclou els elements incomplets retornats per una execució reeixida', async () => {
    const result = await searchSecondHandMarket({
      query: 'taula auxiliar', targetProfile: { typology: 'taula auxiliar' }
    }, {
      includeLiveApify: true,
      searchAdditionalSources: false,
      runActor: async () => ({ success: true, runId: 'test-run', items: [
        { listing_id: '123', listing_url: 'https://es.wallapop.com/item/mesa-auxiliar-123', price_amount: 120, currency: 'EUR' },
        { listing_id: '124', title: 'Mesa auxiliar', price_amount: 100, currency: 'EUR', listing_url: 'https://es.wallapop.com/search?keywords=mesa' }
      ] }),
      verifyListing: async () => 'Disponible verificat'
    });
    assert.equal(result.success, true);
    assert.equal(result.items.length, 0);
    assert.equal(result.audit.length, 2);
    assert.ok(result.audit.some((entry) => /incompleta/.test(entry.reason)));
    assert.ok(result.audit.some((entry) => /URL individual/.test(entry.reason)));
  });

  it('no inclou al càlcul un anunci que la verificació marca com no disponible', async () => {
    const result = await searchSecondHandMarket({
      query: 'taula auxiliar', targetProfile: { typology: 'taula auxiliar', materials: 'roure', style: 'modernista', period: 'segle XX', condition: 'sense restaurar' }
    }, {
      includeLiveApify: true,
      searchAdditionalSources: false,
      runActor: async () => ({ success: true, runId: 'test-run', items: [{
        listing_id: '123', title: 'Mesa auxiliar modernista de roble',
        description: 'Mesa auxiliar de principios del siglo XX, sin restaurar.',
        price_amount: 120, currency: 'EUR', listing_url: 'https://es.wallapop.com/item/mesa-auxiliar-123'
      }] }),
      verifyListing: async () => 'No disponible'
    });
    assert.equal(result.items.length, 1);
    assert.equal(result.items[0].availability, 'No disponible');
    assert.equal(result.items[0].isActiveAd, false);
    assert.equal(result.items[0].includedInCalculation, false);
    assert.match(result.items[0].admissionReason || '', /No disponible/);
  });

  it('admet només després de verificar totes les fotos, la tipologia visual i el text', async () => {
    let visualInput: any;
    const result = await searchSecondHandMarket({
      query: 'taula auxiliar', targetProfile: { typology: 'Taula auxiliar', materials: 'roure', imageUrls: ['data:image/jpeg;base64,abc'] }
    }, {
      includeLiveApify: true,
      searchAdditionalSources: false,
      runActor: async () => ({ success: true, runId: 'test-run', items: [{
        listing_id: '123', title: 'Mesa auxiliar de roble', description: 'Mesa auxiliar moderna de roble.',
        price_amount: 120, currency: 'EUR', listing_url: 'https://es.wallapop.com/item/mesa-auxiliar-123',
        images: [{ big: 'https://cdn.example/main.jpg' }, { big: 'https://cdn.example/detail.jpg' }]
      }] }),
      verifyListing: async () => 'Disponible verificat',
      analyzeImages: async (input) => {
        visualInput = input;
        return { status: 'conclusive', listingImageCount: 2, analyzedListingImageCount: 2,
          evaluatedImageCount: 1, imageSetConsistent: true, detectedTypology: 'taula auxiliar', typologyMatch: true,
          confidence: 'high', views: ['frontal', 'detall'], observations: ['Silueta i potes compatibles'],
          discrepancies: [], reason: 'Confirmada' };
      }
    });
    assert.equal(visualInput.listingImageRefs.length, 2);
    assert.equal(result.items[0].admissionStatus, 'admitted');
    assert.equal(result.items[0].sourceType, 'active_asking_price');
    assert.equal(result.items[0].includedInCalculation, true);
  });

  it('deixa pendent una foto inaccessible i exclou una discrepància visual de tipologia', async () => {
    const base = { listing_id: '123', title: 'Mesa auxiliar de roble', description: 'Mesa auxiliar de roble modernista.',
      price_amount: 120, currency: 'EUR', listing_url: 'https://es.wallapop.com/item/mesa-auxiliar-123',
      images: [{ big: 'https://cdn.example/main.jpg' }] };
    const pending = await searchSecondHandMarket({ query: 'taula auxiliar', targetProfile: { typology: 'Taula auxiliar', materials: 'roure', imageUrls: ['data:image/jpeg;base64,abc'] } }, {
      includeLiveApify: true, searchAdditionalSources: false, runActor: async () => ({ success: true, runId: 'test', items: [base] }),
      verifyListing: async () => 'Disponible verificat',
      analyzeImages: async () => ({ status: 'inconclusive', listingImageCount: 1, analyzedListingImageCount: 0,
        evaluatedImageCount: 1, imageSetConsistent: null, typologyMatch: null, views: [], observations: [], discrepancies: [], reason: 'Foto inaccessible' })
    });
    assert.equal(pending.items[0].admissionStatus, 'pending');
    assert.equal(pending.items[0].admissionReasonCode, 'visual_inconclusive');
    assert.equal(pending.items[0].includedInCalculation, false);
    const excluded = await searchSecondHandMarket({ query: 'taula auxiliar', targetProfile: { typology: 'Taula auxiliar', materials: 'roure', imageUrls: ['data:image/jpeg;base64,abc'] } }, {
      includeLiveApify: true, searchAdditionalSources: false, runActor: async () => ({ success: true, runId: 'test', items: [base] }),
      verifyListing: async () => 'Disponible verificat',
      analyzeImages: async () => ({ status: 'conclusive', listingImageCount: 1, analyzedListingImageCount: 1,
        evaluatedImageCount: 1, imageSetConsistent: true, detectedTypology: 'calaixera', typologyMatch: false, confidence: 'high',
        views: ['frontal'], observations: [], discrepancies: ['Calaixera, no taula'], reason: 'Tipologia diferent' })
    });
    assert.equal(excluded.items[0].admissionStatus, 'excluded');
    assert.equal(excluded.items[0].admissionReasonCode, 'visual_typology_mismatch');
    assert.equal(excluded.items[0].includedInCalculation, false);
  });

  it('registra com a motiu principal la regla que exclou, encara que la disponibilitat sigui incerta', async () => {
    const result = await searchSecondHandMarket({ query: 'taula auxiliar', targetProfile: { typology: 'Taula auxiliar', imageUrls: ['data:image/jpeg;base64,target'] } }, {
      includeLiveApify: true, searchAdditionalSources: false,
      runActor: async () => ({ success: true, runId: 'test', items: [{
        listing_id: '456', title: 'Mesa auxiliar de roble', description: 'Mesa auxiliar de madera.', price_amount: 100,
        currency: 'EUR', listing_url: 'https://es.wallapop.com/item/mesa-auxiliar-456', images: [{ big: 'https://cdn.example/main.jpg' }]
      }] }),
      verifyListing: async () => 'Error de verificació',
      analyzeImages: async () => ({ status: 'conclusive', listingImageCount: 1, analyzedListingImageCount: 1,
        evaluatedImageCount: 1, imageSetConsistent: true, detectedTypology: 'calaixera', typologyMatch: false,
        confidence: 'high', views: ['frontal'], observations: [], discrepancies: ['Tipologia diferent'], reason: 'Tipologia diferent' })
    });
    assert.equal(result.items[0].admissionStatus, 'excluded');
    assert.equal(result.items[0].admissionReasonCode, 'visual_typology_mismatch');
    assert.match(result.items[0].admissionReason || '', /Tipologia diferent/);
  });

  it('no admet el testimoni quan falla el servei visual', async () => {
    const result = await searchSecondHandMarket({ query: 'mesa auxiliar', targetProfile: { typology: 'Taula auxiliar', materials: 'roure', imageUrls: ['data:image/jpeg;base64,abc'] } }, {
      includeLiveApify: true,
      searchAdditionalSources: false,
      runActor: async () => ({ success: true, runId: 'test', items: [{
        listing_id: '123', title: 'Mesa auxiliar de roble', description: 'Mesa auxiliar.', price_amount: 120,
        currency: 'EUR', listing_url: 'https://es.wallapop.com/item/mesa-auxiliar-123', images: [{ big: 'https://cdn.example/main.jpg' }]
      }] }),
      verifyListing: async () => 'Disponible verificat',
      analyzeImages: async () => { throw new Error('Gemini timeout'); }
    });
    assert.equal(result.items[0].admissionStatus, 'pending');
    assert.equal(result.items[0].includedInCalculation, false);
    assert.match(result.items[0].admissionReason || '', /Gemini timeout/);
  });

  it('consulta una font addicional i sotmet els seus resultats al mateix control d’imatges', async () => {
    const result = await searchSecondHandMarket({ query: 'mesa auxiliar', targetProfile: { typology: 'Taula auxiliar', materials: 'roure', imageUrls: ['data:image/jpeg;base64,abc'] } }, {
      includeLiveApify: true,
      searchAdditionalSources: true,
      runActor: async () => ({ success: true, runId: 'test', items: [] }),
      additionalSourceSearchers: { Etsy: async () => [], eBay: async () => [{ sourceName: 'eBay', listing_id: 'eb1', title: 'Mesa auxiliar de roble',
        description: 'Mesa auxiliar antigua.', price_amount: 120, currency: 'EUR', listing_url: 'https://www.ebay.es/itm/123',
        images: [{ big: 'https://cdn.example/ebay.jpg' }] }] },
      verifyAdditionalListing: async () => 'Disponible verificat',
      analyzeImages: async (input) => ({ status: 'conclusive', listingImageCount: input.listingImageRefs.length,
        analyzedListingImageCount: input.listingImageRefs.length, evaluatedImageCount: 1, imageSetConsistent: true,
        detectedTypology: 'taula auxiliar', typologyMatch: true, confidence: 'high', views: ['frontal'],
        observations: ['Forma compatible'], discrepancies: [], reason: 'Confirmada' })
    });
    assert.equal(result.items.length, 1);
    assert.equal(result.items[0].source, 'eBay');
    assert.equal(result.items[0].admissionStatus, 'admitted');
    assert.equal(result.sourceStatus.find((source) => source.source === 'eBay')?.candidates, 1);
  });

  it('manté Wallapop i reporta el fall d’una altra font sense anul·lar la cerca', async () => {
    const result = await searchSecondHandMarket({ query: 'taula auxiliar' }, {
      includeLiveApify: true,
      searchAdditionalSources: true,
      runActor: async () => ({ success: true, runId: 'test', items: [] }),
      additionalSourceSearchers: { Etsy: async () => [], eBay: async () => { throw new Error('quota API'); } }
    });
    assert.equal(result.success, true);
    assert.equal(result.sourceStatus.find((source) => source.source === 'Wallapop')?.status, 'consulted');
    assert.equal(result.sourceStatus.find((source) => source.source === 'eBay')?.status, 'error');
  });

  it('emet l’evolució de les fonts mentre s’executa la cerca', async () => {
    const progress: Array<{ source: string; status: string }> = [];
    await searchSecondHandMarket({ query: 'taula auxiliar' }, {
      includeLiveApify: true,
      runActor: async () => ({ success: true, runId: 'test', items: [] }),
      searchAdditionalSources: false,
      onProgress: (update) => progress.push({ source: update.source, status: update.status })
    });
    assert.deepEqual(progress, [
      { source: 'Wallapop', status: 'searching' },
      { source: 'Wallapop', status: 'consulted' }
    ]);
  });

  it('pausa Wallapop i consulta eBay i Etsy independentment', async () => {
    const queried: string[] = [];
    const result = await searchSecondHandMarket({ query: 'taula auxiliar' }, {
      includeLiveApify: true,
      searchAdditionalSources: true,
      includeWallapop: false,
      runActor: async () => { throw new Error('Wallapop no s’hauria d’executar'); },
      additionalSourceSearchers: {
        eBay: async () => { queried.push('eBay'); return []; },
        Etsy: async () => { queried.push('Etsy'); return []; }
      }
    });
    assert.deepEqual(queried.sort((a, b) => a.localeCompare(b)), ['eBay', 'Etsy'].sort((a, b) => a.localeCompare(b)));
    assert.equal(result.sourceStatus.find((source) => source.source === 'Wallapop')?.status, 'paused');
    assert.equal(result.sourceStatus.find((source) => source.source === 'eBay')?.status, 'consulted');
    assert.equal(result.sourceStatus.find((source) => source.source === 'Etsy')?.status, 'consulted');
  });

  it('amb eBay pausat, confia en l’estat actiu retornat per Etsy API i analitza les fotos rebudes', async () => {
    let analyzedImageRefs: string[] = [];
    let httpVerifierCalls = 0;
    const result = await searchSecondHandMarket({ query: 'aparador', targetProfile: {
      typology: 'Aparador', materials: 'roure', style: 'mid century', period: '1960', imageUrls: ['data:image/jpeg;base64,target']
    } }, {
      includeLiveApify: true, includeWallapop: false, includeEbay: false,
      runActor: async () => { throw new Error('Wallapop no s’hauria d’executar'); },
      additionalSourceSearchers: { Etsy: async () => [{
        sourceName: 'Etsy', listing_id: 'etsy-1', listing_url: 'https://www.etsy.com/listing/123456789/sideboard',
        title: 'Oak mid century sideboard', description: 'Vintage sideboard from 1960 in solid oak.', price_amount: 400,
        currency: 'EUR', state: 'active', quantity: 1, images: [{ big: 'https://i.etsystatic.com/listing-front.jpg' }, { big: 'https://i.etsystatic.com/listing-detail.jpg' }]
      }] },
      verifyAdditionalListing: async () => { httpVerifierCalls += 1; return 'Error de verificació'; },
      analyzeImages: async (input) => {
        analyzedImageRefs = input.listingImageRefs;
        return { status: 'conclusive', listingImageCount: input.listingImageRefs.length,
          analyzedListingImageCount: input.listingImageRefs.length, evaluatedImageCount: 1, imageSetConsistent: true,
          detectedTypology: 'aparador', typologyMatch: true, confidence: 'high', views: ['frontal'],
          observations: ['Aparador de mida real'], discrepancies: [], reason: 'Tipologia compatible' };
      }
    });
    assert.deepEqual(analyzedImageRefs, ['https://i.etsystatic.com/listing-front.jpg', 'https://i.etsystatic.com/listing-detail.jpg']);
    assert.equal(httpVerifierCalls, 0);
    assert.equal(result.items[0].availability, 'Disponible verificat');
    assert.equal(result.items[0].admissionStatus, 'admitted');
    assert.equal(result.sourceStatus.find((status) => status.source === 'eBay')?.status, 'paused');
  });

  it('usa el resultat actiu de Browse API per verificar eBay sense HEAD', async () => {
    let httpVerifierCalls = 0;
    const result = await searchSecondHandMarket({ query: 'aparador', targetProfile: {
      typology: 'Aparador', imageUrls: ['data:image/jpeg;base64,target']
    } }, {
      includeLiveApify: true, includeWallapop: false, includeEbay: true, includeEtsy: false,
      runActor: async () => { throw new Error('Wallapop no s’hauria d’executar'); },
      additionalSourceSearchers: { eBay: async () => [{
        sourceName: 'eBay', listing_id: 'v1|123|0', listing_url: 'https://www.ebay.es/itm/123',
        title: 'Aparador antic de roure', description: 'Aparador de fusta amb portes i calaixos.',
        price_amount: 250, currency: 'EUR', state: 'active', item_end_date: '2099-01-01T00:00:00.000Z',
        images: [{ big: 'https://i.ebayimg.com/main.jpg' }]
      }] },
      verifyAdditionalListing: async () => { httpVerifierCalls += 1; return 'Error de verificació'; },
      analyzeImages: async (input) => ({ status: 'conclusive', listingImageCount: input.listingImageRefs.length,
        analyzedListingImageCount: input.listingImageRefs.length, evaluatedImageCount: 1, imageSetConsistent: true,
        detectedTypology: 'aparador', typologyMatch: true, confidence: 'high', views: ['frontal'],
        observations: ['Aparador'], discrepancies: [], reason: 'Tipologia compatible' })
    });
    assert.equal(httpVerifierCalls, 0);
    assert.equal(result.items[0].availability, 'Disponible verificat');
    assert.equal(result.sourceStatus.find((status) => status.source === 'Etsy')?.status, 'paused');
  });
});
