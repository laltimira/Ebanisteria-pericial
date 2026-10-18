import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { searchSecondHandMarket, translateCatalanToSpanishMarketQuery } from './secondHandService.ts';

describe('importació de testimonis d’Apify', () => {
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
      runActor: async (input) => {
        actorInput = input as unknown as Record<string, unknown>;
        return { success: true, runId: 'test-run', items: [] };
      }
    });

    assert.equal(actorInput?.keywords, 'mesa auxiliar');
    assert.deepEqual(JSON.parse(String(actorInput?.categoriesJson)), [
      { alias: 'Hogar y jardín', categoryId: 12467, subcategoryIds: [] }
    ]);
  });

  it('registra i exclou els elements incomplets retornats per una execució reeixida', async () => {
    const result = await searchSecondHandMarket({
      query: 'taula auxiliar', targetProfile: { typology: 'taula auxiliar' }
    }, {
      includeLiveApify: true,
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
});
