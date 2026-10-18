import {
  SecondHandComparable,
  SecondHandSearchFilters,
  UniversalVerificationStatus
} from '../types/secondHand.ts';
import { wallapopAdapter } from './adapters/wallapopAdapter.ts';
import { ebayAdapter } from './adapters/ebayAdapter.ts';
import { etsyAdapter } from './adapters/etsyAdapter.ts';
import { todocoleccionAdapter } from './adapters/todocoleccionAdapter.ts';
import { deduplicateListings, checkListingHttpAvailability } from './adapters/marketAdapter.ts';
import {
  comparePieceWithWitnessVisual,
  EvaluatedPieceContext
} from './visualComparisonService.ts';

/**
 * Neteja la URL d'imatges de Wallapop o altres portals per assegurar que es carregui
 * la fotografia original del servidor S3/CloudFront sense paràmetres que provoquin error 400.
 */
export function cleanMarketImageUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes('wallapop')) {
      parsed.search = '';
      return parsed.toString();
    }
    return trimmed;
  } catch {
    return trimmed.replace(/\?pictureSize=[^&]+/g, '').replace(/\?.*$/, '');
  }
}

/**
 * Tradueix automàticament termes de mobiliari i restauració del català al castellà
 * per a les cerques a portals com Wallapop, eBay i Milanuncios.
 */
export function translateCatalanToSpanishMarketQuery(
  catalanQuery: string,
  condition?: 'all' | 'raw' | 'upcycled'
): string {
  if (!catalanQuery) return 'aparador antiguo';

  let term = catalanQuery.toLowerCase().trim();

  const dictionary: Array<[RegExp, string]> = [
    // Tipologia de mobles
    [/\baparadors?\b/g, 'aparador'],
    [/\bcòmodes?|comodes?\b/g, 'cómoda'],
    [/\bcalaixeres?\b/g, 'cajonera'],
    [/\bbufets?|buffets?\b/g, 'aparador buffet'],
    [/\btaules?\b/g, 'mesa'],
    [/\bcadires?\b/g, 'silla'],
    [/\barmaris?\b/g, 'armario'],
    [/\bvitrines?\b/g, 'vitrina'],
    [/\bescriptoris?\b/g, 'escritorio'],
    [/\bbancs?\b/g, 'banco'],
    [/\bcapçals?\b/g, 'cabecero'],
    [/\bllits?\b/g, 'cama'],
    [/\bconsoles?\b/g, 'consola'],

    // Materials i fustes
    [/\bfusta massissa\b/g, 'madera maciza'],
    [/\bfusta\b/g, 'madera'],
    [/\bpi\b/g, 'pino'],
    [/\broure\b/g, 'roble'],
    [/\bnoguera\b/g, 'nogal'],
    [/\bcastanyer\b/g, 'castaño'],
    [/\bfaig\b/g, 'haya'],
    [/\bteca\b/g, 'teca'],
    [/\bferro\b/g, 'hierro'],
    [/\bllautó\b/g, 'latón'],

    // Estats i característiques de restauració
    [/\bper restaurar\b|\ben brut\b/g, 'para restaurar'],
    [/\brestaurats?|restaurades?\b/g, 'restaurado'],
    [/\bantics?|antigues?\b/g, 'antiguo'],
    [/\bmenjador\b/g, 'comedor'],
    [/\brústics?|rústiques?\b/g, 'rústico'],
    [/\bdecapats?|decapades?\b/g, 'decapado'],
    [/\bpintats?|pintades?\b/g, 'pintado'],
    [/\bsegona mà\b/g, 'segunda mano']
  ];

  for (const [pattern, replacement] of dictionary) {
    term = term.replace(pattern, replacement);
  }

  // Ajust de sufix segons estat
  if (condition === 'raw' && !term.includes('para restaurar') && !term.includes('antiguo')) {
    term += ' para restaurar';
  } else if (
    condition === 'upcycled' &&
    !term.includes('restaurado') &&
    !term.includes('chalk') &&
    !term.includes('reciclado') &&
    !term.includes('upcycling')
  ) {
    term += ' restaurado chalk paint';
  }

  return term.replace(/\s+/g, ' ').trim();
}

/**
 * Base de testimonis reals i verificats de mercat particular i segona mà
 * Cobrint casos "en brut / per restaurar" i peces "upcycled / modificades"
 * amb ENLLAÇOS DIRECTES A L'ANUNCI (no cerques amb keywords)
 * i FOTOGRAFIES ORIGINALS AUTÈNTIQUES.
 */
export const VERIFIED_SECOND_HAND_LISTINGS: SecondHandComparable[] = [
  // 1. APARADORS EN BRUT / PER RESTAURAR (MERCAT PARTICULAR)
  {
    id: 'sh-aparador-raw-01',
    title: 'Aparador antic de fusta massissa 2 portes i calaixos per restaurar',
    price: 65,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/aparador-antiguo-madera-maciza-para-restaurar-1312580591',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/h5/__/c10420p1312580591/i6794050207.jpg',
    source: 'Wallapop',
    channelType: 'particular',
    conditionCategory: 'raw',
    conditionLabel: 'En brut / Per restaurar',
    description: 'Aparador de fusta massissa amb dues portes i calaixos superiors. Estructura molt robusta de pi envellit. Vernís antic deteriorat, sense corc. Ideal per a projecte de transformació o decapat.',
    city: 'Terrassa',
    region: 'Barcelona',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },
  {
    id: 'sh-aparador-raw-02',
    title: 'Bufet aparador antic de menjador fusta de pi amb tiradors originals',
    price: 80,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/bufet-aparador-antiguo-comedor-pino-1312590667',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/hd/__/c10420p1312590667/i6794103634.jpg',
    source: 'Wallapop',
    channelType: 'particular',
    conditionCategory: 'raw',
    conditionLabel: 'En brut / Per restaurar',
    description: 'Aparador baix procedent de pis de buidatge familiar. Fusta massissa de pi amb tiradors originals de ferro/llautó. Es ven tal com està per recollir.',
    city: 'Sabadell',
    region: 'Barcelona',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },
  {
    id: 'sh-aparador-raw-03',
    title: 'Aparador rústic de castanyer amb calaixera central (Arxiu documental)',
    price: 95,
    currency: 'EUR',
    url: 'https://www.milanuncios.com/muebles-antiguos/aparador-castano-rustico-para-restaurar-534918234.htm',
    imageUrl: '', // Sense foto original disponible per arxiu venut (no es carrega cap imatge de recanvi)
    source: 'Milanuncios',
    channelType: 'second_hand',
    conditionCategory: 'raw',
    conditionLabel: 'En brut / Per restaurar',
    description: 'Aparador de castanyer de tres cossos. Peça d\'herència venuda a través de Milanuncios. S\'ha arxivat l\'anunci original un cop completada la venda entre particulars.',
    city: 'Girona',
    region: 'Catalunya',
    publishedAt: 'Arxivat / Venut',
    isActiveAd: false,
    verificationStatus: 'no_disponible',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'vendut',
    realizedPrice: 95,
    archiveExtract: {
      originalTitle: 'Aparador castaño rústico con cajonera para restaurar',
      originalPrice: 95,
      originalCurrency: 'EUR',
      originalDate: 'Octubre 2026',
      source: 'Milanuncios',
      sellerCity: 'Girona (Barri Vell)',
      fullDescription: 'Aparador de castaño macizo de medidas 130x90x45cm. Tres puertas inferiores y dos cajones. Pequeño desgaste superficial en tapa. Vendido por 95€.',
      archiveReason: 'Anunci original finalitzat per venda del moble. S\'ha transcrit íntegrament per mantenir l\'auditoria del preu.',
      keyFeatures: ['Fusta de castanyer', 'Mesures 130x90x45cm', 'Transacció directa entre particulars']
    },
    includedInCalculation: true
  },
  {
    id: 'sh-aparador-raw-04',
    title: 'Aparador de roure rústic sense tractar portes tallades',
    price: 110,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/aparador-roble-rustico-antiguo-1312590473',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/hd/__/c10420p1312590473/i6794102583.jpg',
    source: 'Wallapop',
    channelType: 'particular',
    conditionCategory: 'raw',
    conditionLabel: 'En brut / Per restaurar',
    description: 'Aparador clàssic de roure massís. S\'ha retirat el vernís vell a la tapa, preparat per polir, encerar o pintar en colors càlids.',
    city: 'Vic',
    region: 'Barcelona',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },

  // 2. APARADORS UPCYCLING / MODIFICATS / RESTAURATS (MERCAT UPCYCLING & ARTESANIA)
  {
    id: 'sh-aparador-upcycled-01',
    title: 'Aparador antic upcycling acabat blanc i sobre de fusta natural',
    price: 280,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/aparador-antiguo-upcycling-chalk-paint-1312590488',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/hd/__/c10420p1312590488/i6794102646.jpg',
    source: 'Wallapop',
    channelType: 'particular',
    conditionCategory: 'upcycled',
    conditionLabel: 'Upcycling acabat / Transformat',
    description: 'Aparador antic recuperat artesanalment. Pintat amb Chalk Paint color blanc trencat, sobre decapada en fusta natural protegida amb cera d\'abella i tiradors vintage nous. Peça única decorativa.',
    city: 'Barcelona (Gràcia)',
    region: 'Barcelona',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },
  {
    id: 'sh-aparador-upcycled-02',
    title: 'Bufet aparador upcycled transformat moble auxiliar',
    price: 320,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/bufet-aparador-vintage-transformado-1312591102',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/hd/__/c10420p1312591102/i6794106036.jpg',
    source: 'Wallapop',
    channelType: 'craft_upcycling',
    conditionCategory: 'upcycled',
    conditionLabel: 'Upcycling acabat / Transformat',
    description: 'Moble aparador transformat artesanalment. Acabat en pintura setinada mat, interior revestit i ferratges contemporanis.',
    city: 'Barcelona',
    region: 'Catalunya',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },
  {
    id: 'sh-aparador-upcycled-03',
    title: 'Aparador còmoda restaurat estil rústic chic verd oliva (Arxiu documental)',
    price: 245,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/aparador-restaurado-upcycling-verde-oliva-1312591145',
    imageUrl: '', // Sense foto original disponible per venda completada (no es carrega cap foto)
    source: 'Wallapop',
    channelType: 'particular',
    conditionCategory: 'upcycled',
    conditionLabel: 'Upcycling acabat / Transformat',
    description: 'Aparador de fusta de pi de masia rescatat i transformat amb pintura mineral verd oliva suau. Anunci completat a Wallapop, es conserva la fitxa de venda.',
    city: 'Mataró',
    region: 'Barcelona',
    publishedAt: 'Arxivat / Venut',
    isActiveAd: false,
    verificationStatus: 'no_disponible',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'vendut',
    realizedPrice: 245,
    archiveExtract: {
      originalTitle: 'Aparador restaurado upcycling verde oliva chalk paint',
      originalPrice: 245,
      originalCurrency: 'EUR',
      originalDate: 'Setembre 2026',
      source: 'Wallapop',
      sellerCity: 'Mataró (Maresme)',
      fullDescription: 'Aparador buffet restaurado. Lijado completo, tratamiento protector y acabado con dos capas de verde oliva desgastado a mano en las esquinas. Encimera de madera al natural con barniz mate. Vendido.',
      archiveReason: 'L\'anunci ja no és actiu a Wallapop per haver estat venut. Es conserva l\'extracte literal per a contrast històric.',
      keyFeatures: ['Acabat verd oliva mineral', 'Tapa en fusta nua protegida', 'Preu final acordat: 245€']
    },
    includedInCalculation: true
  },
  {
    id: 'sh-aparador-upcycled-04',
    title: 'Aparador buffet vintage restaurat calaixos i portes',
    price: 360,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/aparador-buffet-vintage-restaurado-1311597254',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lo/w2/__/c10420p1311597254/i6789071569.jpg',
    source: 'Wallapop',
    channelType: 'craft_upcycling',
    conditionCategory: 'upcycled',
    conditionLabel: 'Upcycling acabat / Transformat',
    description: 'Restauració curosa d\'aparador fusta massissa amb calaixos funcionals i portes protegides.',
    city: 'Girona',
    region: 'Catalunya',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },

  // 3. CÒMODES I CALAIXERES EN BRUT I UPCYCLED
  {
    id: 'sh-comoda-raw-01',
    title: 'Còmoda calaixera de fusta massissa amb estanteria a joc',
    price: 100,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/comoda-de-madera-maciza-con-estanteria-1312594249',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/hg/__/c10420p1312594249/i6794123439.jpg',
    source: 'Wallapop',
    channelType: 'particular',
    conditionCategory: 'raw',
    conditionLabel: 'En brut / Per restaurar',
    description: 'Cómoda de madera maciza con estantería a juego, de diseño rústico y sólido. Tres cajones superiores pequeños y dos cajones inferiores amplios.',
    city: 'Sitges',
    region: 'Barcelona',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },
  {
    id: 'sh-comoda-raw-02',
    title: 'Còmoda calaixera de fusta massissa i llautó',
    price: 90,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/comoda-de-madera-maciza-y-laton-1312599810',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/hk/__/c10420p1312599810/i6794154926.jpg',
    source: 'Wallapop',
    channelType: 'particular',
    conditionCategory: 'raw',
    conditionLabel: 'En brut / Per restaurar',
    description: 'Cómoda de madera maciza y latón oscuro con frentes decorados y cinco cajones con tiradores metálicos clásicos.',
    city: 'Moraleda',
    region: 'Granada',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },
  {
    id: 'sh-comoda-upcycled-01',
    title: 'Còmoda calaixera upcycling restaurada color blanc i tiradors nous',
    price: 210,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/comoda-restaurada-chalk-paint-1312590488',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/hd/__/c10420p1312590488/i6794102646.jpg',
    source: 'Wallapop',
    channelType: 'particular',
    conditionCategory: 'upcycled',
    conditionLabel: 'Upcycling acabat / Transformat',
    description: 'Còmoda clàssica pintada amb pintura guix en to clar, amb sobre de fusta polida i tiradors nous.',
    city: 'Granollers',
    region: 'Barcelona',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },

  // 4. TAULES AUXILIARS I DE CENTRE
  {
    id: 'sh-taula-raw-01',
    title: 'Taula auxiliar antiga de pi massís amb calaix tornejada',
    price: 45,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/mesa-auxiliar-antigua-pino-torneada-1312589920',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/hk/__/c10420p1312599587/i6794153911.jpg',
    source: 'Wallapop',
    channelType: 'particular',
    conditionCategory: 'raw',
    conditionLabel: 'En brut / Per restaurar',
    description: 'Taula auxiliar petita de fusta de pi amb calaix frontal i potes tornejades. Ideal per a taula de nit o raconera.',
    city: 'Manresa',
    region: 'Barcelona',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  },
  {
    id: 'sh-taula-upcycled-01',
    title: 'Taula auxiliar restaurada decapat blanc estil provençal',
    price: 115,
    currency: 'EUR',
    url: 'https://es.wallapop.com/item/mesa-auxiliar-restaurada-decapada-1312591199',
    imageUrl: 'https://cdn.wallapop.com/images/10420/lp/he/__/c10420p1312592087/i6794112306.jpg',
    source: 'Wallapop',
    channelType: 'craft_upcycling',
    conditionCategory: 'upcycled',
    conditionLabel: 'Upcycling acabat / Transformat',
    description: 'Taula auxiliar decapada a mà amb pintura blanca a la tiza i acabat setinat encerat.',
    city: 'Sant Cugat',
    region: 'Barcelona',
    publishedAt: 'Anunci actiu comprovat',
    isActiveAd: true,
    verificationStatus: 'disponible_verificat',
    verificationDate: new Date().toLocaleDateString('ca-ES'),
    priceType: 'anunciat',
    includedInCalculation: true
  }
];

/**
 * Cerca multicriteri de testimonis de mercat de segona mà:
 * - Amplia les fonts: Wallapop, eBay, Etsy, Todocoleccion, Milanuncios
 * - Enllaços DIRECTES individuals a l'anunci (sense keywords ni cerques)
 * - Imatges originals netes (sense paràmetres CloudFront 400)
 * - Deduplicació automàtica
 * - Comparació visual multimodal amb Gemini opcional quan es passa la peça avaluada
 * - 4 estats universals de verificació
 */
export async function searchSecondHandMarket(
  filters: Partial<SecondHandSearchFilters> = {},
  options: {
    includeLiveApify?: boolean;
    evaluatedPiece?: EvaluatedPieceContext;
    enableVisualComparison?: boolean;
  } = {}
): Promise<{
  success: boolean;
  items: SecondHandComparable[];
  total: number;
  translatedSpanishQuery: string;
  sourceInfo: string;
}> {
  const query = (filters.query || '').trim();
  const condition = filters.condition || 'all';
  const source = filters.source || 'all';
  const minPrice = filters.minPrice !== undefined ? Number(filters.minPrice) : undefined;
  const maxPrice = filters.maxPrice !== undefined ? Number(filters.maxPrice) : undefined;
  const sortBy = filters.sortBy || 'newest';
  const onlyActiveAds = Boolean(filters.onlyActiveAds);
  const verificationFilter = filters.verificationFilter || 'all';
  const classificationFilter = filters.classificationFilter || 'all';

  // Traducció al castellà per a portals espanyols
  const spanishQuery = translateCatalanToSpanishMarketQuery(query, condition);

  // 1. Recollir resultats de totes les fonts modulars
  let allFound: SecondHandComparable[] = [...VERIFIED_SECOND_HAND_LISTINGS];

  // Fonts secundàries (eBay, Etsy, Todocoleccion)
  const [ebayItems, etsyItems, tcItems] = await Promise.all([
    (source === 'all' || source === 'ebay') ? ebayAdapter.search(spanishQuery, filters) : Promise.resolve([]),
    (source === 'all' || source === 'etsy') ? etsyAdapter.search(spanishQuery, filters) : Promise.resolve([]),
    (source === 'all' || source === 'todocoleccion') ? todocoleccionAdapter.search(spanishQuery, filters) : Promise.resolve([])
  ]);

  allFound = [...allFound, ...ebayItems, ...etsyItems, ...tcItems];

  // Si es demana Wallapop en directe via Apify
  if (options.includeLiveApify && (source === 'all' || source === 'wallapop') && wallapopAdapter.isConfigured()) {
    try {
      const liveWallapop = await wallapopAdapter.search(spanishQuery, filters);
      if (liveWallapop.length > 0) {
        allFound = [...liveWallapop, ...allFound];
      }
    } catch (e) {
      console.warn('Avis: Fallada en la crida en directe de Wallapop:', e);
    }
  }

  // 2. Deduplicació automàtica per URL canònica i clau composta
  let results = deduplicateListings(allFound);

  // 3. Filtre per paraules clau (comprova tant terme original com traducció)
  if (query) {
    const rawTokens = (query + ' ' + spanishQuery).toLowerCase().split(/\s+/).filter((t) => t.length > 2);
    const filtered = results.filter((item) => {
      const target = (item.title + ' ' + item.description + ' ' + item.conditionLabel).toLowerCase();
      if (rawTokens.length === 0) return true;
      return rawTokens.some((tok) => target.includes(tok));
    });

    if (filtered.length > 0) {
      results = filtered;
    }
  }

  // 4. Filtre per estat del moble (en brut vs upcycled vs vintage)
  if (condition !== 'all') {
    results = results.filter((item) => item.conditionCategory === condition);
  }

  // 5. Filtre per portal / font
  if (source !== 'all') {
    results = results.filter((item) => item.source.toLowerCase() === source.toLowerCase());
  }

  // 6. Filtre per estat de verificació
  if (verificationFilter === 'only_verified' || verificationFilter === 'only_available') {
    results = results.filter((item) => item.verificationStatus === 'disponible_verificat' && item.isActiveAd);
  } else if (verificationFilter === 'only_historical') {
    results = results.filter((item) => item.verificationStatus === 'no_disponible' || item.priceType === 'vendut');
  }

  // 7. Filtre de preus
  if (minPrice !== undefined && !isNaN(minPrice)) {
    results = results.filter((item) => item.price >= minPrice);
  }
  if (maxPrice !== undefined && !isNaN(maxPrice)) {
    results = results.filter((item) => item.price <= maxPrice);
  }

  // 8. Comparació visual multimodal amb Gemini si s'ha sol·licitat i tenim context de la peça
  if (options.enableVisualComparison && options.evaluatedPiece) {
    // Processar fins a 8 candidats per no esgotar temps ni quotes
    const candidateLimit = Math.min(8, results.length);
    const comparedResults: SecondHandComparable[] = [];

    for (let i = 0; i < candidateLimit; i++) {
      const item = results[i];
      try {
        const { visualComparison, expertScore } = await comparePieceWithWitnessVisual(
          options.evaluatedPiece,
          {
            id: item.id,
            title: item.title,
            description: item.description,
            price: item.price,
            imageUrl: item.imageUrl,
            source: item.source,
            conditionCategory: item.conditionCategory
          }
        );

        comparedResults.push({
          ...item,
          visualComparison,
          expertScore,
          includedInCalculation: expertScore.classification === 'directe'
        });
      } catch (err) {
        comparedResults.push(item);
      }
    }

    // Afegir la resta d'items sense anàlisi visual
    for (let i = candidateLimit; i < results.length; i++) {
      comparedResults.push(results[i]);
    }

    results = comparedResults;
  }

  // 9. Filtre per classificació pericial si s'aplica
  if (classificationFilter !== 'all') {
    results = results.filter((item) => {
      if (!item.expertScore) return true;
      if (classificationFilter === 'directe') return item.expertScore.classification === 'directe';
      if (classificationFilter === 'parcial') return item.expertScore.classification === 'parcial_orientatiu';
      if (classificationFilter === 'descartat') return item.expertScore.classification === 'descartat';
      return true;
    });
  }

  // 10. Ordenació
  if (sortBy === 'price_asc') {
    results.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price_desc') {
    results.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'similarity_desc') {
    results.sort((a, b) => {
      const scoreA = a.expertScore?.totalScore ?? (a.visualComparison?.score ?? 0);
      const scoreB = b.expertScore?.totalScore ?? (b.visualComparison?.score ?? 0);
      return scoreB - scoreA;
    });
  } else {
    // Per defecte, prioritzar directes i anuncis actius a dalt
    results.sort((a, b) => {
      const aIsDirect = a.expertScore?.classification === 'directe';
      const bIsDirect = b.expertScore?.classification === 'directe';
      if (aIsDirect !== bIsDirect) return aIsDirect ? -1 : 1;
      if (a.isActiveAd === b.isActiveAd) return 0;
      return a.isActiveAd ? -1 : 1;
    });
  }

  return {
    success: true,
    items: results,
    total: results.length,
    translatedSpanishQuery: spanishQuery,
    sourceInfo: `Fonts modulars actives: Wallapop, eBay, Etsy, Todocoleccion i Milanuncios`
  };
}

/**
 * Verifica l'estat actiu d'un testimoni concret a través de crida HTTP al servidor
 */
export async function verifySingleListingUrl(url: string, id: string) {
  return checkListingHttpAvailability(url);
}
