import { Router } from 'express';
import { analyzeFurnitureAppraisal, chatWithAppraiser, quickDetectPiece } from './antiqueExpert.ts';
import { HISTORICAL_STYLES, TECHNICAL_EVALUATION_GUIDE } from './knowledgeBase.ts';
import { SAMPLE_CASES } from './sampleCases.ts';
import { extractSourceMetadata } from './sourceExtractor.ts';
import { runApifyActor } from './apify.ts';
import { searchSecondHandMarket } from './secondHandService.ts';
import { getWallapopCategoryCatalog, refreshWallapopCategoryCatalog } from './wallapopCatalog.ts';
import { isDirectWallapopListingUrl, verifyWallapopListing } from './wallapopVerification.ts';
import { ai } from './gemini.ts';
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
      language,
      furnitureType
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
      language: language || 'ca',
      furnitureType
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
    const { message, chatHistory, currentDossier, viabilityContext, newImages, language } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Missatge requerit.' });
    }

    const result = await chatWithAppraiser({
      message,
      chatHistory: chatHistory || [],
      currentDossier,
      viabilityContext,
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

// Extract real listing details & photo from URL (Wallapop, Todocolección, eBay, Milanuncios, etc.)
apiRouter.post('/extract-listing', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Cal indicar una URL vàlida.' });
    }

    const trimmedUrl = url.trim();
    let detectedSource = 'Internet';
    const lowerUrl = trimmedUrl.toLowerCase();
    if (lowerUrl.includes('wallapop')) detectedSource = 'Wallapop';
    else if (lowerUrl.includes('todocoleccion')) detectedSource = 'Todocolección';
    else if (lowerUrl.includes('milanuncios')) detectedSource = 'Milanuncios';
    else if (lowerUrl.includes('ebay')) detectedSource = 'eBay';
    else if (lowerUrl.includes('vinted')) detectedSource = 'Vinted';
    else if (lowerUrl.includes('etsy')) detectedSource = 'Etsy';
    else if (lowerUrl.includes('selency')) detectedSource = 'Selency';
    else if (lowerUrl.includes('pamono')) detectedSource = 'Pamono';

    let title = '';
    let description = '';
    let imageUrl = '';
    let price: number | null = null;
    let location = '';
    let sellerName = '';

    try {
      const response = await fetch(trimmedUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'ca,es;q=0.9,en;q=0.8',
          'Sec-Fetch-Dest': 'document',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Site': 'none'
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(9000)
      });

      if (response.ok) {
        const html = await response.text();

        // 1. Extract OpenGraph Image
        const ogImageMatch =
          html.match(/<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i) ||
          html.match(/<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i) ||
          html.match(/<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i);

        if (ogImageMatch && ogImageMatch[1]) {
          imageUrl = ogImageMatch[1].trim();
          if (imageUrl.startsWith('//')) imageUrl = 'https:' + imageUrl;
        }

        // 2. Next.js App Data Extraction (__NEXT_DATA__) - Used by Wallapop
        if (!imageUrl || !title || !price) {
          const nextDataMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
          if (nextDataMatch && nextDataMatch[1]) {
            try {
              const nextData = JSON.parse(nextDataMatch[1]);
              const item = nextData?.props?.pageProps?.item || nextData?.props?.pageProps?.initialItem;
              if (item) {
                if (!title && item.title) title = String(item.title).trim();
                if (!description && item.description) description = String(item.description).trim();
                if (!price && item.price?.amount != null) price = Math.round(Number(item.price.amount));
                if (!imageUrl && Array.isArray(item.images) && item.images[0]) {
                  const firstImg = item.images[0];
                  imageUrl = typeof firstImg === 'string' ? firstImg : firstImg.original || firstImg.big || firstImg.medium || firstImg.small || '';
                }
                if (!location && item.location?.city) location = item.location.city;
                if (!sellerName && item.user?.micro_name) sellerName = item.user.micro_name;
              }
            } catch (_) {}
          }
        }

        // 3. Extract OpenGraph Title
        if (!title) {
          const ogTitleMatch =
            html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
            html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i) ||
            html.match(/<title[^>]*>([^<]+)<\/title>/i);

          if (ogTitleMatch && ogTitleMatch[1]) {
            title = ogTitleMatch[1]
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&#39;/g, "'")
              .replace(/\s*[-|•]\s*(Wallapop|Todocoleccion|eBay|Milanuncios).*$/i, '')
              .trim();
          }
        }

        // 4. Extract OpenGraph Description
        if (!description) {
          const ogDescMatch =
            html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i) ||
            html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);

          if (ogDescMatch && ogDescMatch[1]) {
            description = ogDescMatch[1]
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&#39;/g, "'")
              .trim();
          }
        }

        // 5. Extract Price from JSON-LD or meta tags
        if (!price) {
          const priceMatch =
            html.match(/<meta[^>]+property=["'](?:product|og):price:amount["'][^>]+content=["']([^"']+)["']/i) ||
            html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["'](?:product|og):price:amount["']/i) ||
            html.match(/"price"\s*:\s*"?(\d+(?:\.\d+)?)"?/i);

          if (priceMatch && priceMatch[1]) {
            const parsed = parseFloat(priceMatch[1]);
            if (!isNaN(parsed) && parsed > 0) {
              price = Math.round(parsed);
            }
          }
        }

        // 6. Look for JSON-LD images if still no image
        if (!imageUrl) {
          const jsonLdMatch = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
          if (jsonLdMatch && jsonLdMatch[1]) {
            try {
              const parsedLd = JSON.parse(jsonLdMatch[1]);
              const ldImage = parsedLd.image || parsedLd?.offers?.image;
              if (typeof ldImage === 'string') imageUrl = ldImage;
              else if (Array.isArray(ldImage) && ldImage[0]) imageUrl = String(ldImage[0]);
              if (!price && parsedLd?.offers?.price) {
                const p = parseFloat(parsedLd.offers.price);
                if (!isNaN(p)) price = Math.round(p);
              }
            } catch (_) {}
          }
        }

        // 7. Direct marketplace CDN URL matching in HTML
        if (!imageUrl) {
          const cdnMatch =
            html.match(/https:\/\/cdn\.wallapop\.com\/images\/[^\s"'<>]+\.(?:jpg|jpeg|png|webp)/i) ||
            html.match(/https?:\/\/(?:img|cloud)\.todocoleccion\.net\/[^\s"'<>]+\.(?:jpg|jpeg|png|webp)/i) ||
            html.match(/https?:\/\/i\.ebayimg\.com\/[^\s"'<>]+\.(?:jpg|jpeg|png|webp)/i) ||
            html.match(/https?:\/\/(?:img|images|fotografias)\.milanuncios\.com\/[^\s"'<>]+\.(?:jpg|jpeg|png|webp)/i);
          if (cdnMatch && cdnMatch[0]) {
            imageUrl = cdnMatch[0];
          }
        }
      }
    } catch (fetchErr) {
      console.warn('Listing direct fetch warning:', fetchErr);
    }

    // 8. If image is still empty and Gemini is configured, use Search Grounding fallback
    if (!imageUrl && process.env.GEMINI_API_KEY) {
      try {
        const prompt = `Extreu el títol exacte del producte, el preu en euros i la URL pública de la fotografia del següent anunci de moble: "${trimmedUrl}".
Retorna exclusivament un JSON vàlid: {"title": "...", "price": 120, "imageUrl": "https://..."}`;
        const searchRes = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }],
          }
        });
        const text = searchRes.text || '';
        const match = text.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (!imageUrl && parsed.imageUrl && typeof parsed.imageUrl === 'string' && parsed.imageUrl.startsWith('http')) {
            imageUrl = parsed.imageUrl;
          }
          if (!title && parsed.title && typeof parsed.title === 'string') {
            title = parsed.title;
          }
          if (!price && parsed.price && Number(parsed.price) > 0) {
            price = Math.round(Number(parsed.price));
          }
        }
      } catch (geminiSearchErr) {
        console.warn('Gemini search listing extraction fallback error:', geminiSearchErr);
      }
    }

    // If still missing title, infer reasonable fallback title from URL slug
    if (!title) {
      try {
        const urlObj = new URL(trimmedUrl);
        const pathParts = urlObj.pathname.split('/').filter(Boolean);
        const lastPart = pathParts[pathParts.length - 1] || '';
        const cleaned = decodeURIComponent(lastPart)
          .replace(/[-_]/g, ' ')
          .replace(/\b\d{6,}\b/g, '')
          .replace(/\.[a-z]{2,4}$/i, '')
          .trim();
        if (cleaned.length > 3) {
          title = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
        }
      } catch (_) {}
    }

    return res.json({
      success: true,
      listing: {
        title: title || 'Moble publicat a ' + detectedSource,
        source: detectedSource,
        url: trimmedUrl,
        imageUrl: imageUrl || '',
        price: price || undefined,
        description: description || undefined,
        location: location || undefined,
        sellerName: sellerName || undefined
      }
    });
  } catch (error: any) {
    console.error('Error in /api/peritaje/extract-listing:', error);
    res.status(500).json({
      error: 'Error en analitzar l\'anunci web.',
      details: error?.message || String(error)
    });
  }
});
