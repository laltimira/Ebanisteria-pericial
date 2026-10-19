import assert from 'node:assert/strict';
import test from 'node:test';
import { convertApifyItemToOpportunity, mergeRefreshedRadarOpportunities } from './radarProviders.ts';

test('Radar només mostra imatges de Wallapop amb el mateix identificador que l’anunci', () => {
  const item = convertApifyItemToOpportunity({
    listing_id: '1312591102',
    title: 'Bufet aparador',
    price_eur: 320,
    currency: 'EUR',
    listing_url: 'https://es.wallapop.com/item/bufet-aparador-1312591102',
    images: [
      { big: 'https://cdn.wallapop.com/images/10420/lp/hd/__/c10420p1312591102/i6794106036.jpg' },
      { big: 'https://cdn.wallapop.com/images/10420/lp/hd/__/c10420p9999999999/i6794106000.jpg' }
    ]
  });

  assert.equal(item.imageUrl, 'https://cdn.wallapop.com/images/10420/lp/hd/__/c10420p1312591102/i6794106036.jpg');
  assert.equal(item.images.length, 1);
  assert.equal(item.url, 'https://es.wallapop.com/item/bufet-aparador-1312591102');
});

test('Radar substitueix el registre antic pel resultat actualitzat del mateix anunci', () => {
  const previous = [{ id: 'wallapop-1', listing_id: '1', imageUrl: 'cached.jpg', availability: 'Disponible verificat' }];
  const refreshed = [{ id: 'wallapop-1', listing_id: '1', imageUrl: 'current.jpg', availability: 'No disponible' }];

  assert.deepEqual(mergeRefreshedRadarOpportunities(previous, refreshed), refreshed);
});
