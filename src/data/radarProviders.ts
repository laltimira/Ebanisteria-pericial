export interface ProviderOption {
  id: string;
  name: string;
  description: string;
  badge: string;
  isAvailable: boolean;
  actorId?: string;
}

export function mergeRefreshedRadarOpportunities<T extends { id: string; listing_id?: string }>(
  previous: T[],
  refreshed: T[]
): T[] {
  const refreshedIds = new Set(refreshed.map((item) => item.listing_id || item.id));
  return [...refreshed, ...previous.filter((item) => !refreshedIds.has(item.listing_id || item.id))];
}

export interface ProvinceOption {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  postalCodePrefixes: string[];
}

export interface CountryOption {
  code: string;
  name: string;
  defaultLat: number;
  defaultLng: number;
  provinces: ProvinceOption[];
}

export const RADAR_PROVIDERS: ProviderOption[] = [
  {
    id: 'wallapop',
    name: 'Wallapop / Apify',
    description: 'Rastreig en directe via Actor bi9uEviVY2B8waeew',
    badge: 'Live Apify',
    isAvailable: true,
    actorId: 'bi9uEviVY2B8waeew'
  },
  {
    id: 'todocoleccion',
    name: 'Todocoleccion',
    description: 'Portal d\'antiguitats i col·leccionisme (arquitectura preparada)',
    badge: 'Properament',
    isAvailable: false
  },
  {
    id: 'subhastes',
    name: 'Cases de Subhastes',
    description: 'Balclis, Setdart, Ansorena (arquitectura preparada)',
    badge: 'Properament',
    isAvailable: false
  },
  {
    id: 'milanuncios',
    name: 'Milanuncios',
    description: 'Classificats d\'ocasió i buidatges (arquitectura preparada)',
    badge: 'Properament',
    isAvailable: false
  }
];

export const RADAR_COUNTRIES: CountryOption[] = [
  {
    code: 'ES',
    name: 'Espanya',
    defaultLat: 40.4168,
    defaultLng: -3.7038,
    provinces: [
      { id: 'barcelona', name: 'Barcelona', latitude: 41.3879, longitude: 2.1699, postalCodePrefixes: ['08'] },
      { id: 'girona', name: 'Girona', latitude: 41.9794, longitude: 2.8214, postalCodePrefixes: ['17'] },
      { id: 'lleida', name: 'Lleida', latitude: 41.6176, longitude: 0.6200, postalCodePrefixes: ['25'] },
      { id: 'tarragona', name: 'Tarragona', latitude: 41.1189, longitude: 1.2445, postalCodePrefixes: ['43'] },
      { id: 'madrid', name: 'Madrid', latitude: 40.4168, longitude: -3.7038, postalCodePrefixes: ['28'] },
      { id: 'valencia', name: 'València', latitude: 39.4699, longitude: -0.3763, postalCodePrefixes: ['46'] },
      { id: 'alacant', name: 'Alacant', latitude: 38.3452, longitude: -0.4810, postalCodePrefixes: ['03'] },
      { id: 'castello', name: 'Castelló', latitude: 39.9864, longitude: -0.0513, postalCodePrefixes: ['12'] },
      { id: 'sevilla', name: 'Sevilla', latitude: 37.3891, longitude: -5.9845, postalCodePrefixes: ['41'] },
      { id: 'malaga', name: 'Màlaga', latitude: 36.7213, longitude: -4.4214, postalCodePrefixes: ['29'] },
      { id: 'granada', name: 'Granada', latitude: 37.1773, longitude: -3.5986, postalCodePrefixes: ['18'] },
      { id: 'cordoba', name: 'Còrdova', latitude: 37.8882, longitude: -4.7794, postalCodePrefixes: ['14'] },
      { id: 'cadis', name: 'Cadis', latitude: 36.5271, longitude: -6.2886, postalCodePrefixes: ['11'] },
      { id: 'saragossa', name: 'Saragossa', latitude: 41.6488, longitude: -0.8891, postalCodePrefixes: ['50'] },
      { id: 'corunya', name: 'A Corunya', latitude: 43.3623, longitude: -8.4115, postalCodePrefixes: ['15'] },
      { id: 'pontevedra', name: 'Pontevedra / Vigo', latitude: 42.4310, longitude: -8.6444, postalCodePrefixes: ['36'] },
      { id: 'biscaia', name: 'Biscaia (Bilbao)', latitude: 43.2630, longitude: -2.9350, postalCodePrefixes: ['48'] },
      { id: 'gipuscoa', name: 'Gipúscoa (Donostia)', latitude: 43.3183, longitude: -1.9812, postalCodePrefixes: ['20'] },
      { id: 'alaba', name: 'Àlaba (Vitòria)', latitude: 42.8467, longitude: -2.6716, postalCodePrefixes: ['01'] },
      { id: 'balears', name: 'Illes Balears', latitude: 39.5696, longitude: 2.6502, postalCodePrefixes: ['07'] },
      { id: 'laspalmas', name: 'Las Palmas', latitude: 28.1235, longitude: -15.4363, postalCodePrefixes: ['35'] },
      { id: 'tenerife', name: 'Santa Cruz de Tenerife', latitude: 28.4636, longitude: -16.2518, postalCodePrefixes: ['38'] },
      { id: 'valladolid', name: 'Valladolid', latitude: 41.6523, longitude: -4.7245, postalCodePrefixes: ['47'] },
      { id: 'murcia', name: 'Múrcia', latitude: 37.9922, longitude: -1.1307, postalCodePrefixes: ['30'] },
      { id: 'oviedo', name: 'Astúries (Oviedo/Gijón)', latitude: 43.3614, longitude: -5.8493, postalCodePrefixes: ['33'] },
      { id: 'santander', name: 'Cantàbria (Santander)', latitude: 43.4623, longitude: -3.8099, postalCodePrefixes: ['39'] },
      { id: 'toledo', name: 'Toledo', latitude: 39.8628, longitude: -4.0273, postalCodePrefixes: ['45'] },
      { id: 'badajoz', name: 'Badajoz', latitude: 38.8794, longitude: -6.9706, postalCodePrefixes: ['06'] },
      { id: 'navarra', name: 'Navarra (Pamplona)', latitude: 42.8125, longitude: -1.6458, postalCodePrefixes: ['31'] },
      { id: 'rioja', name: 'La Rioja (Logronyo)', latitude: 42.4650, longitude: -2.4456, postalCodePrefixes: ['26'] }
    ]
  },
  {
    code: 'FR',
    name: 'França',
    defaultLat: 48.8566,
    defaultLng: 2.3522,
    provinces: [
      { id: 'paris', name: 'Île-de-France (París)', latitude: 48.8566, longitude: 2.3522, postalCodePrefixes: ['75', '92', '93', '94'] },
      { id: 'lyon', name: 'Auvergne-Rhône-Alpes (Lió)', latitude: 45.7640, longitude: 4.8357, postalCodePrefixes: ['69'] },
      { id: 'marseille', name: 'Provence-Alpes-Côte d\'Azur (Marsella)', latitude: 43.2965, longitude: 5.3698, postalCodePrefixes: ['13'] },
      { id: 'toulouse', name: 'Occitanie (Tolosa)', latitude: 43.6047, longitude: 1.4442, postalCodePrefixes: ['31'] },
      { id: 'bordeaux', name: 'Nouvelle-Aquitaine (Bordeus)', latitude: 44.8378, longitude: -0.5792, postalCodePrefixes: ['33'] }
    ]
  },
  {
    code: 'PT',
    name: 'Portugal',
    defaultLat: 38.7223,
    defaultLng: -9.1393,
    provinces: [
      { id: 'lisboa', name: 'Lisboa', latitude: 38.7223, longitude: -9.1393, postalCodePrefixes: ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19'] },
      { id: 'porto', name: 'Porto', latitude: 41.1579, longitude: -8.6291, postalCodePrefixes: ['40', '41', '42', '43'] },
      { id: 'faro', name: 'Faro (Algarve)', latitude: 37.0194, longitude: -7.9304, postalCodePrefixes: ['80'] }
    ]
  },
  {
    code: 'IT',
    name: 'Itàlia',
    defaultLat: 41.9028,
    defaultLng: 12.4964,
    provinces: [
      { id: 'roma', name: 'Roma (Lazio)', latitude: 41.9028, longitude: 12.4964, postalCodePrefixes: ['001'] },
      { id: 'milano', name: 'Milano (Lombardia)', latitude: 45.4642, longitude: 9.1900, postalCodePrefixes: ['201'] },
      { id: 'firenze', name: 'Firenze (Toscana)', latitude: 43.7696, longitude: 11.2558, postalCodePrefixes: ['501'] }
    ]
  }
];

export function getCoordinatesForLocation(countryCode: string, provinceId: string): { latitude: number; longitude: number } {
  if (countryCode === 'all') {
    // Default Spain center
    return { latitude: 40.4168, longitude: -3.7038 };
  }

  const country = RADAR_COUNTRIES.find((c) => c.code === countryCode);
  if (!country) {
    return { latitude: 40.4168, longitude: -3.7038 };
  }

  if (provinceId === 'all') {
    return { latitude: country.defaultLat, longitude: country.defaultLng };
  }

  const province = country.provinces.find((p) => p.id === provinceId);
  if (province) {
    return { latitude: province.latitude, longitude: province.longitude };
  }

  return { latitude: country.defaultLat, longitude: country.defaultLng };
}

/**
 * Checks if a product's actual location matches the chosen country and province filters.
 * STRICT: Does not use user location, matches against item product data.
 */
export function matchesProductLocation(
  item: {
    location?: string;
    city?: string;
    province?: string;
    country?: string;
    country_code?: string;
    postal_code?: string;
  },
  selectedCountry: string,
  selectedProvince: string
): boolean {
  if (selectedCountry === 'all') {
    return true;
  }

  // Check country match
  const country = RADAR_COUNTRIES.find((c) => c.code === selectedCountry);
  if (!country) return true;

  const itemCountry = (item.country || '').toLowerCase();
  const itemCountryCode = (item.country_code || '').toUpperCase();
  const itemLocation = (item.location || '').toLowerCase();

  const isSpainCountry =
    selectedCountry === 'ES' &&
    (itemCountryCode === 'ES' ||
      itemCountry.includes('espanya') ||
      itemCountry.includes('españa') ||
      itemCountry.includes('spain') ||
      !item.country); // Default in local database is Spain

  const countryMatches =
    itemCountryCode === selectedCountry ||
    itemCountry.includes(country.name.toLowerCase()) ||
    itemLocation.includes(country.name.toLowerCase()) ||
    isSpainCountry;

  if (!countryMatches) {
    return false;
  }

  if (selectedProvince === 'all') {
    return true;
  }

  const province = country.provinces.find((p) => p.id === selectedProvince);
  if (!province) return true;

  const targetName = province.name.toLowerCase();
  const itemCity = (item.city || '').toLowerCase();
  const itemProvince = (item.province || '').toLowerCase();
  const itemPostal = (item.postal_code || '').trim();

  // Match by postal code prefix
  if (itemPostal && province.postalCodePrefixes.some((prefix) => itemPostal.startsWith(prefix))) {
    return true;
  }

  // Match by city or province name
  if (
    itemCity.includes(targetName) ||
    targetName.includes(itemCity) ||
    itemProvince.includes(targetName) ||
    itemLocation.includes(targetName)
  ) {
    return true;
  }

  // Match by province ID string
  if (
    itemCity.includes(province.id) ||
    itemProvince.includes(province.id) ||
    itemLocation.includes(province.id)
  ) {
    return true;
  }

  return false;
}

/**
 * Transforma created_at y modified_at a formato legible sin mutar el valor original
 */
export function formatReadableDate(ts?: number | string): string {
  if (ts === undefined || ts === null || ts === '') {
    return 'Data no disponible';
  }
  try {
    const num = typeof ts === 'number' ? ts : Number(ts);
    const normalized = !isNaN(num) ? (Math.abs(num) < 1e12 ? num * 1000 : num) : undefined;
    const date = normalized !== undefined ? new Date(normalized) : new Date(String(ts));
    if (isNaN(date.getTime())) {
      return String(ts);
    }
    return date.toLocaleString('ca-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return String(ts);
  }
}

/**
 * Mapa estructurat de compatibilitat entre categories internes / històriques
 * i categories/subcategories de proveïdors (ex. Wallapop subcat 24214 -> 'Còmodes i calaixeres').
 */
export const CATEGORY_COMPATIBILITY_MAP: Record<
  string,
  {
    wallapopSubcategoryIds?: number[];
    wallapopCategoryIds?: number[];
    compatibleProviderCategories?: string[];
  }
> = {
  'Còmodes': {
    wallapopSubcategoryIds: [24214],
    wallapopCategoryIds: [12467],
    compatibleProviderCategories: ['Còmodes i calaixeres', 'Cómodas y cajoneras']
  },
  'Calaixeres': {
    wallapopSubcategoryIds: [24214],
    wallapopCategoryIds: [12467],
    compatibleProviderCategories: ['Còmodes i calaixeres', 'Cómodas y cajoneras']
  },
  'Còmodes i calaixeres': {
    wallapopSubcategoryIds: [24214],
    wallapopCategoryIds: [12467],
    compatibleProviderCategories: ['Còmodes i calaixeres', 'Cómodas y cajoneras']
  }
};

/**
 * Comprova de forma estructurada si una oportunitat és compatible amb la categoria seleccionada.
 * Evita exclusions errònies entre categories històriques i del proveïdor sense utilitzar includes genèrics.
 */
export function isCategoryCompatible(
  selectedCategory: string,
  op: {
    category?: string;
    providerCategory?: string;
    category_id?: number;
    subcategory_id?: number;
    subcategoryIds?: number[];
  }
): boolean {
  if (!selectedCategory || selectedCategory === 'all') {
    return true;
  }

  // 1. Coincidència directa per categoria interna normalitzada
  if (op.category === selectedCategory) {
    return true;
  }

  // 2. Coincidència directa per categoria del proveïdor
  if (op.providerCategory && op.providerCategory === selectedCategory) {
    return true;
  }

  // 3. Comprovació estructurada via mapa de compatibilitat
  const mapping = CATEGORY_COMPATIBILITY_MAP[selectedCategory];
  if (mapping) {
    // Per subcategoria Wallapop
    if (
      op.subcategory_id &&
      mapping.wallapopSubcategoryIds?.includes(op.subcategory_id)
    ) {
      return true;
    }
    if (
      op.subcategoryIds &&
      op.subcategoryIds.some((id) => mapping.wallapopSubcategoryIds?.includes(id))
    ) {
      return true;
    }
    // Per categoria Wallapop
    if (
      op.category_id &&
      mapping.wallapopCategoryIds?.includes(op.category_id)
    ) {
      return true;
    }
    // Per providerCategory catalogada
    if (
      op.providerCategory &&
      mapping.compatibleProviderCategories?.includes(op.providerCategory)
    ) {
      return true;
    }
  }

  // 4. Compatibilitat inversa si el filtre seleccionat és la categoria del proveïdor
  for (const [internalCat, conf] of Object.entries(CATEGORY_COMPATIBILITY_MAP)) {
    if (op.category === internalCat) {
      if (conf.compatibleProviderCategories?.includes(selectedCategory)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * LÒGICA HISTÒRICA DE CÀLCUL FINANCER PROVISIONAL (AUDITADA I CONSERVADA)
 * Nota pericial: Aquesta funció conserva les fórmules matemàtiques de valoració,
 * marge, ROI i score per a la seva futura execució o calibratge.
 */
export function calculateProvisionalAnalysis(price: number) {
  const conservative = Math.round(price * 1.6);
  const probable = Math.round(price * 2.2);
  const optimistic = Math.round(price * 3.0);
  const restoration = 90;
  const shipping = 45;
  const totalInvestment = price + restoration + shipping;
  const margin = Math.max(0, probable - totalInvestment);
  const roi = Math.round((margin / totalInvestment) * 100);
  const opportunityScore = Math.min(95, Math.max(65, Math.round(75 + (margin / 50))));
  const riskLevel: 'Baix' | 'Moderat' | 'Alt' = margin > 150 ? 'Baix' : margin > 70 ? 'Moderat' : 'Alt';

  return {
    conservativeValue: conservative,
    probableValue: probable,
    optimisticValue: optimistic,
    estimatedRestoration: restoration,
    estimatedShipping: shipping,
    totalInvestment,
    potentialNetMargin: margin,
    estimatedROI: roi,
    opportunityScore,
    confidenceScore: 88,
    riskLevel,
    isPossibleMispricing: price < 150
  };
}

/**
 * Converteix un item d'Apify en una RadarOpportunity estricta
 * Conserva el 100% de les dades d'origen i deixa l'estat pericial en "Sense analitzar"
 * per NO inventar valoracions ni assignar estils falsos com 'Rococó' a un moble Ikea.
 */
export function convertApifyItemToOpportunity(item: any): any {
  const rawPrice = item.price_eur ?? item.price_amount;
  const parsedPrice = typeof rawPrice === 'number' ? rawPrice : Number(rawPrice);
  const price = Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : undefined;

  const rawCreatedAt = item.created_at;
  const rawModifiedAt = item.modified_at;

  const listingId = item.listing_id == null ? '' : String(item.listing_id);
  const images = (Array.isArray(item.images) ? item.images : []).filter((image: any) => {
    const imageUrl = typeof image === 'string' ? image : image?.big || image?.original || image?.urls?.big || image?.medium || image?.urls?.medium || image?.small || image?.urls?.small || image?.url || '';
    const imageListingId = String(imageUrl).match(/\/c\d+p(\d+)\//)?.[1];
    return Boolean(imageUrl) && !(listingId && imageListingId && imageListingId !== listingId);
  });
  const imageUrls = images.map((image: any) => typeof image === 'string' ? image : image?.big || image?.original || image?.urls?.big || image?.medium || image?.urls?.medium || image?.urls?.small || image?.small || image?.url).filter(Boolean);
  const primaryImage = imageUrls[0] || '';

  const publishedStr = rawCreatedAt ? formatReadableDate(rawCreatedAt) : undefined;
  const updatedStr = rawModifiedAt ? formatReadableDate(rawModifiedAt) : undefined;
  const nowStr = new Date().toLocaleDateString('ca-ES');

  const city = item.city || '';
  const postal = item.postal_code || '';
  const locationStr = [city, postal].filter(Boolean).join(', ') || item.location || '';

  return {
    id: item.listing_id ? `wallapop-${item.listing_id}` : `apify-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    title: typeof item.title === 'string' ? item.title : '',
    // Categoria normalitzada interna
    category: item.category || item.category_alias || item.category_name || 'Sense categoria',
    // Categoria i subcategoria original de Wallapop estrictament conservades
    providerCategory: item.providerCategory || item.category_alias || item.category_name || undefined,
    category_id: item.category_id !== undefined
      ? Number(item.category_id)
      : item.searched_category_id !== undefined ? Number(item.searched_category_id) : undefined,
    subcategory_id: item.subcategory_id !== undefined
      ? Number(item.subcategory_id)
      : Array.isArray(item.searched_subcategory_ids) ? Number(item.searched_subcategory_ids[0]) : undefined,
    subcategoryIds: Array.isArray(item.subcategoryIds)
      ? item.subcategoryIds
      : Array.isArray(item.searched_subcategory_ids) ? item.searched_subcategory_ids : undefined,

    // Estil pendent de catalogació pericial per IA o perit humà (mai hardcoded 'Rococó')
    style: 'Pendent de catalogar',
    source: 'Wallapop',
    provider: 'wallapop',
    url: typeof item.listing_url === 'string' ? item.listing_url : '',
    imageUrl: primaryImage,
    images,
    image_count: imageUrls.length,
    askingPrice: price,
    initialPrice: price,

    // ESTAT PERICIAL AUDITAT: SENSE ANALITZAR (Valors reals sense estimacions inventades)
    isAnalyzed: false,
    conservativeValue: undefined,
    probableValue: undefined,
    optimisticValue: undefined,
    estimatedRestoration: undefined,
    estimatedShipping: undefined,
    totalInvestment: undefined,
    potentialNetMargin: undefined,
    estimatedROI: undefined,
    opportunityScore: undefined,
    confidenceScore: undefined,
    riskLevel: undefined,
    opportunityReason: 'Anunci detectat en directe mitjançant l\'Actor bi9uEviVY2B8waeew de Wallapop. Pendent d\'anàlisi pericial.',
    isPossibleMispricing: false,
    mispricingExplanation: undefined,
    missingChecks: [],

    // Dades d'ubicació reals de Wallapop sense mutar
    location: locationStr,
    city: city,
    postal_code: postal,
    country: item.country,
    country_code: item.country_code,
    latitude: typeof item.latitude === 'number' ? item.latitude : undefined,
    longitude: typeof item.longitude === 'number' ? item.longitude : undefined,

    // Dates pericials auditades
    recordCreatedAt: nowStr,
    recordUpdatedAt: nowStr,
    adPublishedDate: publishedStr,
    adUpdatedDate: updatedStr,
    detectedDate: nowStr,

    // Conservació de dades originals sense mutar
    created_at: rawCreatedAt,
    modified_at: rawModifiedAt,
    listing_id: item.listing_id,
    currency: item.currency || (item.price_eur != null ? 'EUR' : undefined),
    description: item.description || '',
    availability: item.availability || 'No verificat',
    availabilityVerifiedAt: item.availabilityVerifiedAt,

    stage: 'nou',
    isWatched: false,
    rawSourceData: item
  };
}
