import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isDirectWallapopListingUrl, verifyWallapopListing } from './wallapopVerification.ts';

describe('verificació d’anuncis Wallapop', () => {
  it('accepta només URL individuals d’article', () => {
    assert.equal(isDirectWallapopListingUrl('https://es.wallapop.com/item/mesa-auxiliar-123'), true);
    assert.equal(isDirectWallapopListingUrl('https://es.wallapop.com/search?category_id=12467'), false);
    assert.equal(isDirectWallapopListingUrl('https://example.com/item/mesa'), false);
  });

  it('marca com no disponible una URL eliminada que respon 404', async () => {
    const status = await verifyWallapopListing('https://es.wallapop.com/item/no-existe-123', async () =>
      new Response('', { status: 404, headers: { 'Content-Type': 'text/html' } })
    );
    assert.equal(status, 'No disponible');
  });

  it('no declara verificat un 200 sense una fitxa Wallapop identificable', async () => {
    const status = await verifyWallapopListing('https://es.wallapop.com/item/uncertain-123', async () => ({
      status: 200, ok: true, url: 'https://es.wallapop.com/item/uncertain-123',
      text: async () => '<html><title>Page not found | Wallapop</title></html>'
    } as Response), 'Mesa auxiliar');
    assert.equal(status, 'No verificat');
  });

  it('marca error de verificació quan la petició falla', async () => {
    const status = await verifyWallapopListing('https://es.wallapop.com/item/unreachable-123', async () => {
      throw new Error('network error');
    });
    assert.equal(status, 'Error de verificació');
  });

  it('només marca disponible verificat si la fitxa retornada coincideix amb el títol', async () => {
    const status = await verifyWallapopListing('https://es.wallapop.com/item/mesa-auxiliar-123', async () => ({
      status: 200, ok: true, url: 'https://es.wallapop.com/item/mesa-auxiliar-123',
      text: async () => '<html><head><meta property="og:title" content="Mesa auxiliar de roble | Wallapop"></head></html>'
    } as Response), 'Mesa auxiliar de roble');
    assert.equal(status, 'Disponible verificat');
  });
});
