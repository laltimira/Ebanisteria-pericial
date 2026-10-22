import { Router } from 'express';
import { analyzeFurnitureAppraisal, chatWithAppraiser, quickDetectPiece } from './antiqueExpert.ts';
import { HISTORICAL_STYLES, TECHNICAL_EVALUATION_GUIDE } from './knowledgeBase.ts';
import { SAMPLE_CASES } from './sampleCases.ts';
import { extractSourceMetadata } from './sourceExtractor.ts';
import { runApifyActor } from './apify.ts';
import { searchSecondHandMarket } from './secondHandService.ts';
import { getWallapopCategoryCatalog, refreshWallapopCategoryCatalog } from './wallapopCatalog.ts';
import { isDirectWallapopListingUrl, verifyWallapopListing } from './wallapopVerification.ts';
import type { Language } from '../i18n/translations.ts';

export const apiRouter = Router();
export const apifyRouter = Router();
export const wallapopRouter = Router();

// Health check para el servicio de Apify
apifyRouter.get('/status', (_req, res) => {
  res.json({
    actorId: 'bi9uEviVY2B8waeew',
    tokenConfigured: Boolean(process.env.APIFY_API_TOKEN)
  });
});

const handleApifyExecution = async (req: any, res: any) => {
  try {
    const { categoryId, subcategoryIds, categories, categoriesJson, orderBy, maxResults, latitude, longitude, mode, keywords } = req.body || {};
    const result = await runApifyActor({
      categoriesJson: typeof categoriesJson === 'string' ? categoriesJson : undefined,
      categories: Array.isArray(categories) ? categories : undefined,
      categoryId: categoryId !== undefined ? Number(categoryId) : undefined,
      subcategoryIds: Array.isArray(subcategoryIds) ? subcategoryIds.map(Number) : undefined,
      orderBy,
      maxResults: maxResults !== undefined ? Number(maxResults) : undefined,
      latitude: latitude !== undefined ? Number(latitude) : undefined,
      longitude: longitude !== undefined ? Number(longitude) : undefined,
      mode,
      keywords: keywords ? String(keywords) : undefined
    });

    if (!result.success) {
      return res.status(500).json(result);
    }
    const items = await Promise.all(result.items.map(async (item) => {
      const listingUrl = item?.listing_url;
      const availability = isDirectWallapopListingUrl(listingUrl)
        ? await verifyWallapopListing(listingUrl, fetch, typeof item?.title === 'string' ? item.title : undefined)
        : 'No verificat';
      return { ...item, availability, availabilityVerifiedAt: new Date().toISOString() };
    }));
    return res.json({ ...result, items });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error?.message || 'Error interno en la ejecución del Actor de Apify'
    });
  }
};

apiRouter.post('/wallapop/verify-listing', async (req, res) => {
  const { url, title } = req.body || {};
  if (!isDirectWallapopListingUrl(url)) {
    return res.json({ availability: 'No verificat' });
  }
  const availability = await verifyWallapopListing(url, fetch, typeof title === 'string' ? title : undefined);
  return res.json({ availability, availabilityVerifiedAt: new Date().toISOString() });
});

apifyRouter.post('/run', handleApifyExecution);
apiRouter.post('/apify/run', handleApifyExecution);

const handleCategoryCatalog = async (_req: any, res: any) => {
  try {
    const language = getCatalogLanguage(_req.query?.language);
    const catalog = await getWallapopCategoryCatalog(language);
    return res.json({ success: true, ...catalog });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error?.message || 'No s’ha pogut llegir el catàleg de Wallapop.' });
  }
};

const handleCategorySync = async (_req: any, res: any) => {
  try {
    const language = getCatalogLanguage(_req.query?.language);
    const catalog = await refreshWallapopCategoryCatalog(language);
    return res.json({ success: true, ...catalog });
  } catch (error: any) {
    return res.status(502).json({ success: false, error: error?.message || 'No s’ha pogut actualitzar el catàleg de Wallapop.' });
  }
};

function getCatalogLanguage(value: unknown): Language {
  return value === 'es' || value === 'en' ? value : 'ca';
}

wallapopRouter.get('/categories', handleCategoryCatalog);
wallapopRouter.post('/categories/refresh', handleCategorySync);

// Cerca multicriteri de mercat de segona mà i plataformes de particular
apiRouter.post('/second-hand-search', async (req, res) => {
  const wantsProgress = req.headers.accept?.includes('text/event-stream');
  if (wantsProgress) {
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();
  }
  const heartbeat = wantsProgress ? setInterval(() => {
    if (!res.writableEnded && !res.destroyed) res.write(': keep-alive\n\n');
  }, 10000) : undefined;
  if (heartbeat) res.on('close', () => clearInterval(heartbeat));
  try {
    const { filters, includeLiveApify, includeWallapop } = req.body || {};
    const result = await searchSecondHandMarket(filters || {}, {
      includeLiveApify: Boolean(includeLiveApify),
      includeWallapop: includeWallapop !== false,
      includeEbay: true,
      includeEtsy: false,
      onProgress: wantsProgress ? (status) => {
        if (!res.writableEnded) res.write(`data: ${JSON.stringify({ type: 'progress', status })}\n\n`);
      } : undefined
    });
    if (wantsProgress) {
      res.write(`data: ${JSON.stringify({ type: 'result', result })}\n\n`);
      if (heartbeat) clearInterval(heartbeat);
      return res.end();
    }
    return res.json(result);
  } catch (error: any) {
    console.error('Error a /api/peritaje/second-hand-search:', error);
    if (wantsProgress) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: error?.message || 'Error en cercar testimonis de segona mà' })}\n\n`);
      if (heartbeat) clearInterval(heartbeat);
      return res.end();
    }
    return res.status(500).json({
      success: false,
      error: error?.message || 'Error en cercar testimonis de segona mà'
    });
  }
});

apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Ebanista Pericial AI',
    version: '3.0.0',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY)
  });
});

apiRouter.get('/styles', (_req, res) => {
  res.json({
    styles: HISTORICAL_STYLES,
    technicalGuide: TECHNICAL_EVALUATION_GUIDE
  });
});

apiRouter.get('/samples', (_req, res) => {
  res.json({ samples: SAMPLE_CASES });
});

// Fast auto-detection upon image upload
apiRouter.post('/quick-detect', async (req, res) => {
  try {
    const { image, language } = req.body;
    if (!image || !image.data) {
      return res.status(400).json({ error: 'Imatge requerida per a la detecció ràpida.' });
    }

    const detected = await quickDetectPiece(image, language || 'ca');
    res.json({ success: true, detected });
  } catch (error: any) {
    console.error('Error in /api/peritaje/quick-detect:', error);
    res.status(500).json({
      error: 'Error en la detecció automàtica.',
      details: error?.message || String(error)
    });
  }
});

// Full appraisal and investment viability analysis
apiRouter.post('/analyze', async (req, res) => {
  try {
    const {
      images,
      videoKeyframes,
      documentation,
      dimensions,
      knownOrigin,
      userNotes,
      purchasePrice,
      perceivedCondition,
      foundLocation,
      language
    } = req.body;

    if ((!images || images.length === 0) && (!videoKeyframes || videoKeyframes.length === 0)) {
      return res.status(400).json({
        error: 'Cal aportar almenys una fotografia de la peça.'
      });
    }

    const dossier = await analyzeFurnitureAppraisal({
      images: images || [],
      videoKeyframes: videoKeyframes || [],
      documentation,
      dimensions,
      knownOrigin,
      userNotes,
      purchasePrice: Number(purchasePrice) || 0,
      perceivedCondition,
      foundLocation,
      language: language || 'ca'
    });

    res.json({ success: true, dossier });
  } catch (error: any) {
    console.error('Error en /api/peritaje/analyze:', error);
    res.status(500).json({
      error: 'S\'ha produït un error en analitzar la peça.',
      details: error?.message || String(error)
    });
  }
});

apiRouter.post('/chat', async (req, res) => {
  try {
    const { message, chatHistory, currentDossier, newImages, language } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Missatge requerit.' });
    }

    const result = await chatWithAppraiser({
      message,
      chatHistory: chatHistory || [],
      currentDossier,
      newImages: newImages || [],
      language: language || 'ca'
    });

    res.json(result);
  } catch (error: any) {
    console.error('Error en /api/peritaje/chat:', error);
    res.status(500).json({
      error: 'Error en la consulta al perit.',
      details: error?.message || String(error)
    });
  }
});

// Intelligent Source Metadata Extractor
apiRouter.post('/extract-source', async (req, res) => {
  try {
    const { mode, input, fileName, mimeType, fileData, language } = req.body;
    if (!mode) {
      return res.status(400).json({ error: 'Mode d\'extracció requerit (file, url, youtube, raw_text).' });
    }

    const result = await extractSourceMetadata({
      mode,
      input,
      fileName,
      mimeType,
      fileData,
      language: language || 'ca'
    });

    res.json({ success: true, result });
  } catch (error: any) {
    console.error('Error en /api/peritaje/extract-source:', error);
    res.status(500).json({
      error: 'Error en l\'extracció de metadades de la font.',
      details: error?.message || String(error)
    });
  }
});
