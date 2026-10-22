import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeListingImageSet, configuredVisionModels, selectRepresentativeImageRefs } from './visualComparisonService.ts';

const validResponse = JSON.stringify({
  sameObjectAcrossListingPhotos: true,
  detectedTypology: 'taula auxiliar',
  typologyMatch: true,
  confidence: 'medium',
  views: ['frontal', 'lateral'],
  observations: ['Potes i sobre compatibles'],
  discrepancies: [],
  conclusive: true
});

describe('comparació visual amb selecció de mostres i fallback de models', () => {
  it('omet el model 2.5-lite inaccessible i conserva models de reserva encara que hi hagi una configuració personalitzada', () => {
    const original = process.env.GEMINI_VISION_MODELS;
    process.env.GEMINI_VISION_MODELS = 'models/gemini-2.5-flash-lite';
    try {
      const models = configuredVisionModels();
      assert.equal(models.includes('gemini-2.5-flash-lite'), false);
      assert.equal(models.includes('gemini-3.5-flash-lite'), true);
      assert.equal(models.includes('gemini-3.6-flash'), true);
    } finally {
      if (original === undefined) delete process.env.GEMINI_VISION_MODELS;
      else process.env.GEMINI_VISION_MODELS = original;
    }
  });

  it('selecciona fotografies representatives repartides entre inici i final de l’anunci', () => {
    assert.deepEqual(selectRepresentativeImageRefs(['a', 'b', 'c', 'd', 'e', 'f'], 3), ['a', 'd', 'f']);
    assert.deepEqual(selectRepresentativeImageRefs(['a', 'b', 'a', 'c'], 5), ['a', 'b', 'c']);
  });

  it('limita el nombre d’imatges, registra que s’ha analitzat una mostra i fa fallback en cas de 429', async () => {
    const attemptedModels: string[] = [];
    const result = await analyzeListingImageSet({
      evaluatedImageRefs: Array.from({ length: 7 }, (_, index) => `data:image/jpeg;base64,target${index}`),
      listingImageRefs: Array.from({ length: 12 }, (_, index) => `data:image/jpeg;base64,listing${index}`),
      targetTypology: 'taula auxiliar', listingTitle: 'Mesa auxiliar', listingDescription: 'Madera'
    }, {
      models: ['test-vision-primary-429', 'test-vision-backup-ok'], minimumIntervalMs: 0,
      generateContent: async (model) => {
        attemptedModels.push(model);
        if (model === 'test-vision-primary-429') throw Object.assign(new Error('RPM quota'), { status: 429 });
        return { text: validResponse };
      }
    });

    assert.deepEqual(attemptedModels, ['test-vision-primary-429', 'test-vision-backup-ok']);
    assert.equal(result.status, 'conclusive');
    assert.equal(result.modelUsed, 'test-vision-backup-ok');
    assert.equal(result.photoSetSampled, true);
    assert.equal(result.analyzedListingImageCount, 5);
    assert.equal(result.evaluatedImageCount, 3);
    assert.match(result.reason, /mostra de 5\/12/);
  });

  it('no accepta el testimoni si tots els models fallen', async () => {
    const attemptedModels: string[] = [];
    const result = await analyzeListingImageSet({
      evaluatedImageRefs: ['data:image/jpeg;base64,target'],
      listingImageRefs: ['data:image/jpeg;base64,listing'],
      targetTypology: 'taula auxiliar', listingTitle: 'Mesa auxiliar'
    }, {
      models: ['test-vision-fail-a', 'test-vision-fail-b'], minimumIntervalMs: 0,
      generateContent: async (model) => {
        attemptedModels.push(model);
        throw Object.assign(new Error('503 UNAVAILABLE'), { status: 503 });
      }
    });

    assert.deepEqual(attemptedModels, ['test-vision-fail-a', 'test-vision-fail-b']);
    assert.equal(result.status, 'failed');
    assert.equal(result.typologyMatch, null);
    assert.equal(result.modelUsed, undefined);
  });

  it('continua amb el següent model després d’un 404 de model', async () => {
    const attemptedModels: string[] = [];
    const result = await analyzeListingImageSet({
      evaluatedImageRefs: ['data:image/jpeg;base64,target'],
      listingImageRefs: ['data:image/jpeg;base64,listing'],
      targetTypology: 'taula auxiliar', listingTitle: 'Mesa auxiliar'
    }, {
      models: ['test-vision-retired-404', 'test-vision-backup-after-404'], minimumIntervalMs: 0,
      generateContent: async (model) => {
        attemptedModels.push(model);
        if (model === 'test-vision-retired-404') throw Object.assign(new Error('NOT_FOUND'), { status: 404 });
        return { text: validResponse };
      }
    });
    assert.deepEqual(attemptedModels, ['test-vision-retired-404', 'test-vision-backup-after-404']);
    assert.equal(result.status, 'conclusive');
    assert.equal(result.modelUsed, 'test-vision-backup-after-404');
  });

  it('conserva la barrera quan el fallback detecta una tipologia incompatible', async () => {
    const incompatible = JSON.stringify({ ...JSON.parse(validResponse), typologyMatch: false, detectedTypology: 'calaixera' });
    const result = await analyzeListingImageSet({
      evaluatedImageRefs: ['data:image/jpeg;base64,target'],
      listingImageRefs: ['data:image/jpeg;base64,listing'],
      targetTypology: 'taula auxiliar', listingTitle: 'Mesa auxiliar'
    }, {
      models: ['test-vision-typology'], minimumIntervalMs: 0,
      generateContent: async () => ({ text: incompatible })
    });
    assert.equal(result.status, 'conclusive');
    assert.equal(result.typologyMatch, false);
    assert.equal(result.detectedTypology, 'calaixera');
  });
});
