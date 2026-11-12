import {
  InventoryItem,
  RadarOpportunity,
  WatchlistItem,
  RestorationPlan,
  CRMContact,
  CRMActivityLog,
  HistoricalSaleCalibration,
  PlatformSettings,
  MultiChannelListing,
  MaterialRecord,
  SavedSearchFilter,
  SourceReference,
  StyleVisualRecord,
  DetailedComparable,
  PriceQualitySummary,
  RobustMarketRangeSummary,
  ExternalConnector
} from '../types/crm.ts';
import { AppraisalDossier, WorkshopCustomMaterial } from '../types/peritaje.ts';
import { INITIAL_DEMO_DATA } from './demoData.ts';
import { INITIAL_SOURCES_REPOSITORY, VISUAL_STYLES_LIBRARY } from '../server/knowledgeBase.ts';

const STORAGE_KEYS = {
  SETTINGS: 'ebanista_settings_v4',
  EVALUATIONS: 'ebanista_evaluations_v5',
  INVENTORY: 'ebanista_inventory_v4',
  RADAR: 'ebanista_radar_v6',
  WATCHLIST: 'ebanista_watchlist_v6',
  DISCARDED_RADAR: 'ebanista_radar_discarded_v1',
  SAVED_SEARCHES: 'ebanista_saved_searches_v4',
  RESTORATION_PLANS: 'ebanista_restoration_v4',
  MATERIALS: 'ebanista_materials_v4',
  WORKSHOP_CUSTOM_MATERIALS: 'reviu_workshop_custom_materials_v1',
  CRM_CONTACTS: 'ebanista_crm_v4',
  CRM_ACTIVITIES: 'ebanista_activities_v4',
  LISTINGS: 'ebanista_listings_v4',
  CALIBRATIONS: 'ebanista_calibrations_v4',
  SOURCES: 'ebanista_sources_v5',
  VISUAL_STYLES: 'ebanista_styles_v8',
  CONNECTORS: 'ebanista_connectors_v1',
  GOOGLE_DRIVE: 'ebanista_gdrive_v1'
};

export const INITIAL_EXTERNAL_CONNECTORS: ExternalConnector[] = [
  {
    id: 'conn-dhub',
    name: 'Museu del Disseny de Barcelona (DHub API)',
    provider: 'MuseuDHub',
    description: 'Catàleg obert de patrimoni moble històric i contemporani de Catalunya.',
    endpoint: 'https://opendata-ajuntament.barcelona.cat/data/api/3/action/package_show?id=museu-disseny',
    authType: 'none',
    status: 'active',
    lastSync: '04/10/2026 18:30',
    costEstimate: 'Gratuït / 0 € (Dades Obertes Públiques)',
    syncFrequency: 'weekly',
    apiKeyConfigured: true
  },
  {
    id: 'conn-ceres',
    name: 'CER.ES (Xarxa Digital de Col·leccions de Museus)',
    provider: 'CERES',
    description: 'Bases de dades de museus estatals amb fitxes raonades i metadades oficials.',
    endpoint: 'https://ceres.mcu.es/pages/ResultSearch?act=find',
    authType: 'none',
    status: 'active',
    lastSync: '02/10/2026 12:15',
    costEstimate: 'Gratuït / 0 € (Patrimoni Digital Públic)',
    syncFrequency: 'daily',
    apiKeyConfigured: true
  },
  {
    id: 'conn-apify',
    name: 'Apify Web Scraper Connector',
    provider: 'Apify',
    description: 'Rastrejador automatitzat per a cases de subhastes i catàlegs d\'antiguitats.',
    endpoint: 'https://api.apify.com/v2/acts/apify~web-scraper/runs',
    authType: 'api_key',
    status: 'not_configured',
    lastSync: 'Mai sincronitzat',
    costEstimate: 'Pot generar costos segons l\'ús (Subscripció / Crèdits Apify)',
    syncFrequency: 'manual',
    apiKeyConfigured: false
  },
  {
    id: 'conn-europeana',
    name: 'Europeana Heritage REST API',
    provider: 'Europeana',
    description: 'Més de 50 milions d\'ítems digitalitzats d\'arxius i museus de la Unió Europea.',
    endpoint: 'https://api.europeana.eu/record/v2/search.json',
    authType: 'api_key',
    status: 'paused',
    lastSync: '28/09/2026 09:00',
    costEstimate: 'Gratuït / 0 € (Clau d\'accés acadèmica oberta)',
    syncFrequency: 'weekly',
    apiKeyConfigured: false
  },
  {
    id: 'conn-rss',
    name: 'Feed RSS Especialitzat d\'Art i Brocanteria',
    provider: 'RSSFeed',
    description: 'Subscripció a canals RSS de revistes i portals d\'art decoratiu històric.',
    endpoint: 'https://feeds.antiquesandthearts.com/rss/all',
    authType: 'none',
    status: 'active',
    lastSync: '04/10/2026 21:00',
    costEstimate: 'Gratuït / 0 € (Protocol obert RSS/Atom)',
    syncFrequency: 'daily',
    apiKeyConfigured: true
  }
];

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Error loading ${key} from storage:`, e);
    return defaultValue;
  }
}

// Memòria cau en sessió per a arxius documentals pesats (evita errors de QuotaExceeded a localStorage)
export const FILE_BLOB_CACHE = new Map<string, string>();

function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn(`Avís: Error desant ${key} a localStorage (possible quota excedida). S'intenta compactar:`, e);
    if (key === STORAGE_KEYS.SOURCES && Array.isArray(data)) {
      try {
        const compacted = (data as any[]).map((item) => {
          if (item.fileContent && item.fileContent.length > 50000) {
            // Guardar versió completa a la memòria cau en viu
            if (item.id) {
              FILE_BLOB_CACHE.set(item.id, item.fileContent);
            }
            return {
              ...item,
              fileContent: item.fileContent.slice(0, 1000) + '... [arxiu disponible en memòria]'
            };
          }
          return item;
        });
        localStorage.setItem(key, JSON.stringify(compacted));
        return;
      } catch (e2) {
        console.error('Error crític persistint dades compactades:', e2);
      }
    }
  }
}

// ----------------- SETTINGS -----------------
export const DEFAULT_SETTINGS: PlatformSettings = {
  language: 'ca',
  currency: 'EUR',
  darkMode: false,
  profile: {
    workshopName: 'Ebenisteria & Restauració Reviu Mobles',
    contactName: 'Mestre Artesà',
    email: 'taller@reviumobles.cat',
    phone: '+34 932 100 200',
    city: 'Barcelona (Gràcia)',
    address: 'Carrer de la Fusta, 14, 08012 Barcelona',
    specialty: 'Restauració de mobiliari antic i transformació artesanal',
    defaultHourlyRateEur: 32
  },
  themeConfig: {
    colorMode: 'system',
    accentColor: 'amber',
    density: 'comfortable'
  },
  opportunityWeights: {
    economicDifferential: 25,
    confidence: 20,
    authenticityCoherence: 15,
    marketDemand: 15,
    restorationFeasibility: 10,
    liquidity: 10,
    riskPenalty: 5
  },
  targetNetMarginPercent: 40,
  minTargetROI: 60,
  maxPurchaseBudgetDefault: 1500,
  maxRestorationCostDefault: 400,
  searchZones: ['Barcelona i Àrea Metropolitana', 'Girona i Empordà', 'Tarragona', 'Lleida', 'Catalunya Central'],
  favoriteCategories: ['Còmodes', 'Cadires i Butaques', 'Taules', 'Paraigüers i Penjadors', 'Miralls Sol', 'Escriptoris'],
  favoriteStyles: ['Carles IV / Neoclàssic', 'Modernisme Català', 'Art Déco', 'Barroc Espanyol', 'Mid-Century Modern'],
  marketRadarSources: [
    { id: 'wallapop', name: 'Wallapop Catalunya', type: 'Marketplace', enabled: true, status: 'actiu', lastSynced: 'Fa 12 min' },
    { id: 'todocoleccion', name: 'Todocolección Muebles', type: 'Antiguitats', enabled: true, status: 'actiu', lastSynced: 'Fa 45 min' },
    { id: 'balclis', name: 'Subhastes Balclis BCN', type: 'Sala de Subhastes', enabled: true, status: 'actiu', lastSynced: 'Avui, 09:30' },
    { id: 'ansorena', name: 'Ansorena Subastas', type: 'Sala de Subhastes', enabled: true, status: 'actiu', lastSynced: 'Ahir' },
    { id: 'encants', name: 'Mercat dels Encants BCN (Brocanters)', type: 'Fonts Físiques', enabled: true, status: 'manual', lastSynced: 'Manual' },
    { id: 'vinterior', name: 'Vinterior UK / Europe', type: 'Portal Especialitzat', enabled: false, status: 'pendent_integracio' },
    { id: '1stdibs', name: '1stdibs Fine Antiques', type: 'Galeria Internacional', enabled: false, status: 'pendent_integracio' }
  ]
};

export function getSettings(): PlatformSettings {
  return loadFromStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(settings: PlatformSettings): void {
  saveToStorage(STORAGE_KEYS.SETTINGS, settings);
}

// ----------------- EVALUATIONS -----------------
export function getEvaluations(): AppraisalDossier[] {
  const items = loadFromStorage<AppraisalDossier[]>(STORAGE_KEYS.EVALUATIONS, []);
  // Ensure every evaluation has a persistent valid ID
  let hasMissingId = false;
  const normalized = items.map((item, idx) => {
    if (!item.id) {
      hasMissingId = true;
      return {
        ...item,
        id: item.expedienteNumero || `dossier-eval-${idx}-${Date.now()}`
      };
    }
    return item;
  });
  if (hasMissingId) {
    saveToStorage(STORAGE_KEYS.EVALUATIONS, normalized);
  }
  return normalized;
}

export function clearAllEvaluations(): void {
  saveToStorage(STORAGE_KEYS.EVALUATIONS, []);
  try {
    localStorage.removeItem('ebanista_evaluations_v4');
    localStorage.removeItem('ebanista_evaluations_v5');
    localStorage.removeItem('ebanista_evaluations');
  } catch {
    // ignore
  }
}

export function clearAllCalibrations(): void {
  saveToStorage(STORAGE_KEYS.CALIBRATIONS, []);
  try {
    localStorage.removeItem('ebanista_calibrations_v4');
    localStorage.removeItem('ebanista_calibrations');
  } catch {
    // ignore
  }
}

export function clearAllEvaluationsAndComparisons(): void {
  clearAllEvaluations();
  clearAllCalibrations();
}

// Purga immediata sol·licitada per l'usuari d'avaluacions i comparacions anteriors
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    const hasPurged = localStorage.getItem('ebanista_evals_cleared_v1');
    if (!hasPurged) {
      localStorage.setItem(STORAGE_KEYS.EVALUATIONS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.CALIBRATIONS, JSON.stringify([]));
      localStorage.removeItem('ebanista_evaluations_v4');
      localStorage.removeItem('ebanista_evaluations_v5');
      localStorage.removeItem('ebanista_evaluations');
      localStorage.removeItem('ebanista_calibrations_v4');
      localStorage.setItem('ebanista_evals_cleared_v1', 'true');
    }
  }
} catch {
  // ignore
}

export function saveEvaluation(dossier: AppraisalDossier): void {
  const current = getEvaluations();
  const index = current.findIndex(d => 
    (d.id && dossier.id && d.id === dossier.id) || 
    (d.expedienteNumero && dossier.expedienteNumero && d.expedienteNumero === dossier.expedienteNumero)
  );
  if (index >= 0) {
    current[index] = dossier;
  } else {
    current.unshift(dossier);
  }
  saveToStorage(STORAGE_KEYS.EVALUATIONS, current);
}

export function deleteEvaluation(idOrExpediente: string): void {
  if (!idOrExpediente) return;
  const target = String(idOrExpediente).trim().toLowerCase();
  const current = getEvaluations().filter(d => {
    const id = d.id ? String(d.id).trim().toLowerCase() : '';
    const exp = d.expedienteNumero ? String(d.expedienteNumero).trim().toLowerCase() : '';
    if (id && id === target) return false;
    if (exp && exp === target) return false;
    return true;
  });
  saveToStorage(STORAGE_KEYS.EVALUATIONS, current);
}

export function updateEvaluationStatus(id: string, status: AppraisalDossier['evaluationStatus']): void {
  const current = getEvaluations();
  const target = current.find(d => d.id === id);
  if (target) {
    target.evaluationStatus = status;
    saveToStorage(STORAGE_KEYS.EVALUATIONS, current);
  }
}

// ----------------- INVENTORY -----------------
export function getFurnitureDeduplicationKey(item: {
  id?: string;
  dossierId?: string;
  watchlistId?: string;
  code?: string;
  name?: string;
}): string {
  if (item.dossierId) {
    const dId = item.dossierId.toLowerCase().trim();
    if (dId === 'bargueno-toledano-xvii' || dId === 'inv-001') return 'demo:bargueno';
    if (dId === 'comoda-luis-xv-rococo' || dId === 'comoda-bombee-luis-xv' || dId === 'inv-003') return 'demo:comoda_bombee';
    return `dossier:${dId}`;
  }
  if (item.watchlistId) {
    return `watchlist:${item.watchlistId.toLowerCase().trim()}`;
  }

  // Exact demo ID checks
  const itemId = (item.id || '').toLowerCase().trim();
  if (itemId === 'inv-001' || itemId === 'bargueno-toledano-xvii') return 'demo:bargueno';
  if (itemId === 'inv-003' || itemId === 'comoda-luis-xv-rococo' || itemId === 'comoda-bombee-luis-xv') return 'demo:comoda_bombee';
  if (itemId === 'inv-002') return 'demo:paraiguer';
  if (itemId === 'inv-004') return 'demo:taula_reina_anna';
  if (itemId === 'watch-001' || itemId === 'inv-watch-001') return 'watchlist:watch-001';
  if (itemId === 'watch-002' || itemId === 'inv-watch-002') return 'watchlist:watch-002';

  const cleanCode = (item.code || '').toLowerCase().trim();
  if (cleanCode === 'inv-2026-001' || cleanCode === 'exp-2026-001') return 'demo:bargueno';
  if (cleanCode === 'inv-2026-003' || cleanCode === 'exp-2026-003') return 'demo:comoda_bombee';
  if (cleanCode === 'inv-2026-002') return 'demo:paraiguer';
  if (cleanCode === 'inv-2026-004') return 'demo:taula_reina_anna';

  if (item.id) return `id:${item.id}`;
  return `temp:${Math.random()}`;
}

export function deduplicateInventory(items: InventoryItem[]): InventoryItem[] {
  const seenKeys = new Set<string>();
  const seenIds = new Set<string>();
  const result: InventoryItem[] = [];

  for (const item of items) {
    if (!item || !item.id) continue;
    if (seenIds.has(item.id)) continue;

    const key = getFurnitureDeduplicationKey(item);
    if (seenKeys.has(key)) {
      continue;
    }

    seenIds.add(item.id);
    seenKeys.add(key);
    result.push(item);
  }

  return result;
}

export function getInventory(): InventoryItem[] {
  const raw = loadFromStorage(STORAGE_KEYS.INVENTORY, INITIAL_DEMO_DATA.inventory);
  return deduplicateInventory(raw);
}

export function saveInventoryItem(item: InventoryItem): void {
  const current = getInventory();
  const targetKey = getFurnitureDeduplicationKey(item);

  const index = current.findIndex(
    i => i.id === item.id || getFurnitureDeduplicationKey(i) === targetKey
  );

  if (index >= 0) {
    // Preserve prices and critical fields unless explicitly provided
    current[index] = {
      ...current[index],
      ...item,
      id: current[index].id,
      acquisitionCost: item.acquisitionCost ?? current[index].acquisitionCost,
      targetSellingPrice: item.targetSellingPrice ?? current[index].targetSellingPrice,
      totalCost: item.totalCost ?? current[index].totalCost
    };
  } else {
    current.unshift(item);
  }
  const clean = deduplicateInventory(current);
  saveToStorage(STORAGE_KEYS.INVENTORY, clean);
}

export function deleteInventoryItem(id: string): void {
  const current = getInventory().filter(i => i.id !== id);
  saveToStorage(STORAGE_KEYS.INVENTORY, current);
}

// ----------------- RADAR DE MERCAT (EXCLUSIVAMENT DADES REALS) -----------------
export function getRadarOpportunities(): RadarOpportunity[] {
  const loaded = loadFromStorage<RadarOpportunity[]>(STORAGE_KEYS.RADAR, []);
  // Purga estricta de qualsevol registre demo/mock previ
  const realOnly = (loaded || []).filter(
    (item) => !item.isDemo && !item.id?.startsWith('radar-demo-')
  );
  let changed = realOnly.length !== (loaded || []).length;
  const verifiedFreshnessMs = 6 * 60 * 60 * 1000;
  const normalized = realOnly.map((item) => {
    const provider = String(item.provider || item.source || '').toLowerCase();
    const listingId = item.listing_id == null ? '' : String(item.listing_id);
    const imageUrl = (image: any): string => typeof image === 'string' ? image : image?.big || image?.original || image?.urls?.big || image?.medium || image?.urls?.medium || image?.small || image?.urls?.small || image?.url || '';
    const images = Array.isArray(item.images) ? item.images.filter((image) => {
      const candidate = imageUrl(image);
      const imageListingId = candidate.match(/\/c\d+p(\d+)\//)?.[1];
      return !(provider.includes('wallapop') && listingId && imageListingId && imageListingId !== listingId);
    }) : [];
    const firstImage = images.map(imageUrl).find(Boolean) || '';
    const imageListingId = (item.imageUrl || '').match(/\/c\d+p(\d+)\//)?.[1];
    const hasMismatchedPrimary = provider.includes('wallapop') && listingId && imageListingId && imageListingId !== listingId;
    if (images.length !== (item.images || []).length || hasMismatchedPrimary) changed = true;
    const verifiedAt = item.availabilityVerifiedAt ? Date.parse(item.availabilityVerifiedAt) : NaN;
    const isDirectWallapopItem = /^https:\/\/(?:es\.|www\.)?wallapop\.com\/item\/[^/?#]+\/?(?:[?#].*)?$/i.test(item.url || '');
    const isFreshVerifiedWallapop = provider.includes('wallapop') && isDirectWallapopItem &&
      item.availability === 'Disponible verificat' && Number.isFinite(verifiedAt) &&
      Date.now() - verifiedAt >= 0 && Date.now() - verifiedAt < verifiedFreshnessMs;
    const sanitized = { ...item, images, imageUrl: hasMismatchedPrimary ? firstImage : item.imageUrl || firstImage };
    // Wallapop requires a recent direct listing check. Other providers keep
    // their own availability semantics instead of being silently downgraded.
    if (!provider.includes('wallapop')) return sanitized;
    if (isFreshVerifiedWallapop) return sanitized;
    if (item.availability !== 'No verificat' || item.isAnalyzed) changed = true;
    return {
      ...sanitized,
      availability: 'No verificat' as const,
      isAnalyzed: false,
      conservativeValue: undefined,
      probableValue: undefined,
      optimisticValue: undefined,
      totalInvestment: undefined,
      potentialNetMargin: undefined,
      estimatedROI: undefined,
      opportunityScore: undefined,
      confidenceScore: undefined
    };
  });
  if (changed) {
    saveToStorage(STORAGE_KEYS.RADAR, normalized);
  }
  return normalized;
}

export function saveRadarOpportunity(op: RadarOpportunity): void {
  const current = getRadarOpportunities();
  const key = op.listing_id || op.id;
  const index = current.findIndex(o => (o.listing_id || o.id) === key);
  if (index >= 0) {
    current[index] = op;
  } else {
    current.unshift(op);
  }
  saveToStorage(STORAGE_KEYS.RADAR, current);
}

export function getDiscardedRadarOpportunities(): import('../types/crm.ts').DiscardedRadarOpportunity[] {
  return loadFromStorage(STORAGE_KEYS.DISCARDED_RADAR, []);
}

export function discardRadarOpportunity(op: RadarOpportunity): void {
  const current = getDiscardedRadarOpportunities();
  const key = op.listing_id || op.id;
  if (!current.some((item) => (item.listingId || item.id) === key)) {
    current.unshift({ id: op.id, listingId: op.listing_id, title: op.title, source: op.source, url: op.url, imageUrl: op.imageUrl, discardedAt: new Date().toISOString() });
    saveToStorage(STORAGE_KEYS.DISCARDED_RADAR, current);
  }
  saveToStorage(STORAGE_KEYS.RADAR, getRadarOpportunities().filter((item) => (item.listing_id || item.id) !== key));
}

export function updateOpportunityStage(id: string, stage: RadarOpportunity['stage']): void {
  const current = getRadarOpportunities();
  const target = current.find(o => o.id === id);
  if (target) {
    target.stage = stage;
    saveToStorage(STORAGE_KEYS.RADAR, current);
  }
}

// ----------------- WATCHLIST -----------------
export function getWatchlist(): WatchlistItem[] {
  const loaded = loadFromStorage(STORAGE_KEYS.WATCHLIST, INITIAL_DEMO_DATA.watchlist);
  let modified = false;
  const migrated = loaded.map((item) => {
    const fresh = INITIAL_DEMO_DATA.watchlist.find((w) => w.id === item.id);
    if (fresh && (item.url.includes('-demo') || item.imageUrl.includes('photo-1618221195710') || item.imageUrl.includes('photo-1538688525198'))) {
      modified = true;
      return { ...item, url: fresh.url, imageUrl: fresh.imageUrl };
    }
    return item;
  });
  if (modified) {
    saveToStorage(STORAGE_KEYS.WATCHLIST, migrated);
  }
  return migrated;
}

export function saveWatchlistItem(item: WatchlistItem): void {
  const current = getWatchlist();
  const index = current.findIndex(w => w.id === item.id);
  if (index >= 0) {
    current[index] = item;
  } else {
    current.unshift(item);
  }
  saveToStorage(STORAGE_KEYS.WATCHLIST, current);
}

export function removeFromWatchlist(id: string): void {
  const current = getWatchlist().filter(w => w.id !== id);
  saveToStorage(STORAGE_KEYS.WATCHLIST, current);
}

// ----------------- RESTAURATION PLANS -----------------
export function getRestorationPlans(): RestorationPlan[] {
  return loadFromStorage(STORAGE_KEYS.RESTORATION_PLANS, INITIAL_DEMO_DATA.restorationPlans);
}

export function saveRestorationPlan(plan: RestorationPlan): void {
  const current = getRestorationPlans();
  const index = current.findIndex(p => p.id === plan.id);
  if (index >= 0) {
    current[index] = plan;
  } else {
    current.unshift(plan);
  }
  saveToStorage(STORAGE_KEYS.RESTORATION_PLANS, current);
}

export function toggleRestorationStep(planId: string, stepNumber: number): void {
  const current = getRestorationPlans();
  const plan = current.find(p => p.id === planId);
  if (plan && plan.steps) {
    const step = plan.steps.find(s => s.stepNumber === stepNumber);
    if (step) {
      step.completed = !step.completed;
      saveToStorage(STORAGE_KEYS.RESTORATION_PLANS, current);
    }
  }
}

// ----------------- MATERIALS -----------------
export function getMaterials(): MaterialRecord[] {
  return loadFromStorage(STORAGE_KEYS.MATERIALS, INITIAL_DEMO_DATA.materials);
}

// ----------------- WORKSHOP CUSTOM MATERIALS CATALOG -----------------
export const DEFAULT_WORKSHOP_CUSTOM_MATERIALS: WorkshopCustomMaterial[] = [
  {
    id: 'mat-chalk-paint',
    concept: 'Pintura a la guix / Chalk Paint (color a escollir)',
    category: 'acabats',
    amount: 18.5,
    supplier: 'Bricolatge & Belles Arts',
    unit: 'pot 750ml',
    notes: 'Rendiment aprox. 6-8 m². Acabat ultramat porós idoni per decapat o cera.',
    lastUsed: new Date().toISOString()
  },
  {
    id: 'mat-cera-natural',
    concept: "Cera d'abella verge natural amb essència de trementina",
    category: 'quimics_ceres',
    amount: 14.0,
    supplier: 'Drogueria Tècnica Especialitzada',
    unit: 'pot 500ml',
    notes: 'Protecció tradicional noble per a fustes massisses i acabats de guix.',
    lastUsed: new Date().toISOString()
  },
  {
    id: 'mat-vernis-aigua',
    concept: "Vernís acrílic a l'aigua acabat ultramat d'alta resistència",
    category: 'acabats',
    amount: 16.5,
    supplier: 'Pintures i Vernissos Industrials',
    unit: 'pot 750ml',
    notes: 'Segellat transparent que no grogueja, apte per a sobres de taula i ús diari.',
    lastUsed: new Date().toISOString()
  },
  {
    id: 'mat-imprimacio',
    concept: 'Imprimació universal fons multisuport tot terreny',
    category: 'materials',
    amount: 12.0,
    supplier: 'Pintures i Vernissos Industrials',
    unit: 'pot 500ml',
    notes: 'Bloquejador de tanins i base d adherència en fustes resinoses o xapades.',
    lastUsed: new Date().toISOString()
  },
  {
    id: 'mat-cola-fuster',
    concept: "Cola blanca de fuster D3 / fusta d'alta adherència",
    category: 'fusta',
    amount: 8.5,
    supplier: 'Ferreteria Central',
    unit: 'ampolla 500g',
    notes: 'Fixació estructural de caixes, traus i fissures amb resistència a humitat.',
    lastUsed: new Date().toISOString()
  },
  {
    id: 'mat-biocida-carcoma',
    concept: 'Tractament biocida antixilòfags / carcoma amb cànula',
    category: 'quimics_ceres',
    amount: 11.5,
    supplier: 'Drogueria Tècnica Especialitzada',
    unit: 'esprai 400ml + cànula',
    notes: 'Imprescindible per sanejar galeries actives i prevenir rebrots.',
    lastUsed: new Date().toISOString()
  },
  {
    id: 'mat-decapant-gel',
    concept: 'Decapant ecològic en gel lliure de clorur de metilè',
    category: 'quimics_ceres',
    amount: 15.0,
    supplier: 'Drogueria Tècnica Especialitzada',
    unit: 'ampolla 1L',
    notes: 'Eliminació suau de vernissos antics sense danyar la fibra vegetal.',
    lastUsed: new Date().toISOString()
  },
  {
    id: 'mat-paper-vidre',
    concept: "Paper de vidre d'òxid d'alumini (pack grans 80, 120, 180, 240)",
    category: 'materials',
    amount: 6.0,
    supplier: 'Ferreteria Central',
    unit: 'paquet 10 fulls',
    notes: 'Gra escalonat per a desbast inicial i poliment fi previ a l acabat.',
    lastUsed: new Date().toISOString()
  },
  {
    id: 'mat-llana-acer',
    concept: "Llana d'acer extrafina grau 0000",
    category: 'materials',
    amount: 4.5,
    supplier: 'Drogueria Tècnica Especialitzada',
    unit: 'paquet 150g',
    notes: 'Poliment setinat entre capes de vernís i aplicació homogènia de cera.',
    lastUsed: new Date().toISOString()
  },
  {
    id: 'mat-tiradors-vintage',
    concept: 'Tiradors / poms clàssics de llautó envellit (joc 4 unitats)',
    category: 'ferratges',
    amount: 16.0,
    supplier: 'Ferreteria Especialitzada',
    unit: 'kit 4 unitats',
    notes: 'Restitució o modernització estil mid-century / vintage.',
    lastUsed: new Date().toISOString()
  }
];

export function getWorkshopCustomMaterials(): WorkshopCustomMaterial[] {
  return loadFromStorage(STORAGE_KEYS.WORKSHOP_CUSTOM_MATERIALS, DEFAULT_WORKSHOP_CUSTOM_MATERIALS);
}

export function saveWorkshopCustomMaterials(materials: WorkshopCustomMaterial[]): void {
  saveToStorage(STORAGE_KEYS.WORKSHOP_CUSTOM_MATERIALS, materials);
}

export function saveWorkshopCustomMaterial(material: WorkshopCustomMaterial): void {
  const current = getWorkshopCustomMaterials();
  const index = current.findIndex(m => m.id === material.id || m.concept.toLowerCase().trim() === material.concept.toLowerCase().trim());
  if (index >= 0) {
    current[index] = {
      ...current[index],
      ...material,
      lastUsed: new Date().toISOString()
    };
  } else {
    current.unshift({
      ...material,
      lastUsed: new Date().toISOString()
    });
  }
  saveWorkshopCustomMaterials(current);
}

export function deleteWorkshopCustomMaterial(materialId: string): void {
  const current = getWorkshopCustomMaterials().filter(m => m.id !== materialId);
  saveWorkshopCustomMaterials(current);
}

// ----------------- CRM CONTACTS -----------------
export function getCRMContacts(): CRMContact[] {
  return loadFromStorage(STORAGE_KEYS.CRM_CONTACTS, INITIAL_DEMO_DATA.crmContacts);
}

export function saveCRMContact(contact: CRMContact): void {
  const current = getCRMContacts();
  const index = current.findIndex(c => c.id === contact.id);
  if (index >= 0) {
    current[index] = contact;
  } else {
    current.unshift(contact);
  }
  saveToStorage(STORAGE_KEYS.CRM_CONTACTS, current);
}

export function updateContactStage(contactId: string, newStage: CRMContact['stage']): void {
  const current = getCRMContacts();
  const contact = current.find(c => c.id === contactId);
  if (contact) {
    contact.stage = newStage;
    saveToStorage(STORAGE_KEYS.CRM_CONTACTS, current);
  }
}

export function deleteCRMContact(contactId: string): void {
  const current = getCRMContacts().filter(c => c.id !== contactId);
  saveToStorage(STORAGE_KEYS.CRM_CONTACTS, current);
}

// ----------------- LISTINGS -----------------
export function getListings(): MultiChannelListing[] {
  return loadFromStorage(STORAGE_KEYS.LISTINGS, INITIAL_DEMO_DATA.listings);
}

export function saveListing(listing: MultiChannelListing): void {
  const current = getListings();
  const index = current.findIndex(l => l.id === listing.id);
  if (index >= 0) {
    current[index] = listing;
  } else {
    current.unshift(listing);
  }
  saveToStorage(STORAGE_KEYS.LISTINGS, current);
}

// ----------------- CALIBRATION / LEARNING -----------------
export function getCalibrationRecords(): HistoricalSaleCalibration[] {
  return loadFromStorage(STORAGE_KEYS.CALIBRATIONS, INITIAL_DEMO_DATA.calibrations);
}

export function addCalibrationRecord(record: HistoricalSaleCalibration): void {
  const current = getCalibrationRecords();
  current.unshift(record);
  saveToStorage(STORAGE_KEYS.CALIBRATIONS, current);
}

// Helper to calculate Opportunity Score from weighted factors
export function calculateOpportunityScore(
  params: {
    askingPrice: number;
    probableValue: number;
    confidencePercent: number; // 0 - 100
    authenticityCoherence: 'alta' | 'mitjana' | 'baixa';
    marketDemand: 'alta' | 'mitjana' | 'baixa';
    restorationCost: number;
    liquidity: 'alta' | 'mitjana' | 'baixa';
    riskPenaltyLevel: 'baix' | 'moderat' | 'alt';
  },
  weights: PlatformSettings['opportunityWeights']
): { totalScore: number; factors: Record<string, number>; recommendation: 'COMPRARIA' | 'NEGOCIARIA' | 'NO COMPRARIA' } {
  // 1. Economic differential (weight default: 25)
  const potentialMargin = params.probableValue - params.askingPrice - params.restorationCost;
  const ratio = params.askingPrice > 0 ? (potentialMargin / params.askingPrice) : 1;
  const economicPoints = Math.min(weights.economicDifferential, Math.max(0, ratio * (weights.economicDifferential / 1.5)));

  // 2. Confidence (weight default: 20)
  const confidencePoints = (params.confidencePercent / 100) * weights.confidence;

  // 3. Authenticity & Coherence (weight default: 15)
  const authPoints = params.authenticityCoherence === 'alta' ? weights.authenticityCoherence : params.authenticityCoherence === 'mitjana' ? weights.authenticityCoherence * 0.65 : weights.authenticityCoherence * 0.25;

  // 4. Market Demand (weight default: 15)
  const demandPoints = params.marketDemand === 'alta' ? weights.marketDemand : params.marketDemand === 'mitjana' ? weights.marketDemand * 0.65 : weights.marketDemand * 0.25;

  // 5. Restoration feasibility (weight default: 10)
  const restoPoints = params.restorationCost <= (params.askingPrice * 0.4) ? weights.restorationFeasibility : weights.restorationFeasibility * 0.5;

  // 6. Liquidity (weight default: 10)
  const liquidityPoints = params.liquidity === 'alta' ? weights.liquidity : params.liquidity === 'mitjana' ? weights.liquidity * 0.6 : weights.liquidity * 0.2;

  // 7. Risk penalty (weight default: 5)
  const riskDeduction = params.riskPenaltyLevel === 'alt' ? weights.riskPenalty : params.riskPenaltyLevel === 'moderat' ? weights.riskPenalty * 0.5 : 0;

  const total = Math.round(Math.min(100, Math.max(0, economicPoints + confidencePoints + authPoints + demandPoints + restoPoints + liquidityPoints - riskDeduction)));

  let recommendation: 'COMPRARIA' | 'NEGOCIARIA' | 'NO COMPRARIA' = 'NO COMPRARIA';
  if (total >= 72) {
    recommendation = 'COMPRARIA';
  } else if (total >= 50) {
    recommendation = 'NEGOCIARIA';
  }

  return {
    totalScore: total,
    factors: {
      economicDifferential: Math.round(economicPoints),
      confidence: Math.round(confidencePoints),
      authenticityCoherence: Math.round(authPoints),
      marketDemand: Math.round(demandPoints),
      restorationFeasibility: Math.round(restoPoints),
      liquidity: Math.round(liquidityPoints),
      riskPenalty: Math.round(riskDeduction)
    },
    recommendation
  };
}

// ----------------- FONTS I REFERÈNCIES STORAGE -----------------
export function getSources(): SourceReference[] {
  return loadFromStorage(STORAGE_KEYS.SOURCES, INITIAL_SOURCES_REPOSITORY);
}

export function saveSource(source: SourceReference): void {
  const current = getSources();
  const index = current.findIndex((s) => s.id === source.id);
  if (index >= 0) {
    current[index] = source;
  } else {
    current.unshift(source);
  }
  saveToStorage(STORAGE_KEYS.SOURCES, current);
}

export function deleteSource(id: string): void {
  const current = getSources().filter((s) => s.id !== id);
  saveToStorage(STORAGE_KEYS.SOURCES, current);
}

export function updateSourceStatus(id: string, status: SourceReference['status']): void {
  const current = getSources();
  const target = current.find((s) => s.id === id);
  if (target) {
    target.status = status;
    target.lastUpdated = new Date().toLocaleDateString('ca-ES');
    saveToStorage(STORAGE_KEYS.SOURCES, current);
  }
}

export function bulkSaveSources(
  newItems: SourceReference[],
  duplicateStrategy: 'ignore' | 'update' | 'create'
): { importedCount: number; updatedCount: number; ignoredCount: number } {
  const current = getSources();
  let importedCount = 0;
  let updatedCount = 0;
  let ignoredCount = 0;

  for (const item of newItems) {
    const existingIndex = current.findIndex(
      (s) =>
        s.id === item.id ||
        (s.url && item.url && s.url.trim().toLowerCase() === item.url.trim().toLowerCase()) ||
        s.name.trim().toLowerCase() === item.name.trim().toLowerCase()
    );

    if (existingIndex >= 0) {
      if (duplicateStrategy === 'ignore') {
        ignoredCount++;
      } else if (duplicateStrategy === 'update') {
        current[existingIndex] = {
          ...current[existingIndex],
          ...item,
          id: current[existingIndex].id, // keep existing id
          lastUpdated: new Date().toLocaleDateString('ca-ES')
        };
        updatedCount++;
      } else {
        // create anyway with new unique id
        current.unshift({
          ...item,
          id: `src-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
        });
        importedCount++;
      }
    } else {
      current.unshift(item);
      importedCount++;
    }
  }

  saveToStorage(STORAGE_KEYS.SOURCES, current);
  return { importedCount, updatedCount, ignoredCount };
}

// ----------------- CONNECTORS STORAGE -----------------
export function getExternalConnectors(): ExternalConnector[] {
  return loadFromStorage(STORAGE_KEYS.CONNECTORS, INITIAL_EXTERNAL_CONNECTORS);
}

export function saveExternalConnector(connector: ExternalConnector): void {
  const current = getExternalConnectors();
  const idx = current.findIndex((c) => c.id === connector.id);
  if (idx >= 0) {
    current[idx] = connector;
  } else {
    current.push(connector);
  }
  saveToStorage(STORAGE_KEYS.CONNECTORS, current);
}

// ----------------- GOOGLE DRIVE INTEGRATION CONFIG -----------------
export interface GoogleDriveConfig {
  connected: boolean;
  email?: string;
  lastConnectedDate?: string;
  scopeGranted: boolean;
  folderName: string;
}

const DEFAULT_GDRIVE_CONFIG: GoogleDriveConfig = {
  connected: false,
  email: '',
  scopeGranted: false,
  folderName: 'Ebanista Pericial / Fonts Documentals'
};

export function getGoogleDriveConfig(): GoogleDriveConfig {
  return loadFromStorage(STORAGE_KEYS.GOOGLE_DRIVE, DEFAULT_GDRIVE_CONFIG);
}

export function saveGoogleDriveConfig(cfg: GoogleDriveConfig): void {
  saveToStorage(STORAGE_KEYS.GOOGLE_DRIVE, cfg);
}

// ----------------- VISUAL STYLES STORAGE -----------------
export function getVisualStyles(): StyleVisualRecord[] {
  const loaded = loadFromStorage(STORAGE_KEYS.VISUAL_STYLES, VISUAL_STYLES_LIBRARY);
  // Assegura que cap estil o imatge contingui rutes velles inexistents
  let hasUpdated = false;
  const sanitized = loaded.map((st) => {
    const updatedGallery = st.gallery.map((img) => {
      if (img.url && img.url.includes('/src/assets/images/')) {
        hasUpdated = true;
        const defaultStyle = VISUAL_STYLES_LIBRARY.find((v) => v.id === st.id);
        const defaultImg = defaultStyle?.gallery.find((g) => g.id === img.id) || defaultStyle?.gallery[0];
        const newUrl = defaultImg?.url || 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?auto=format&fit=crop&w=1200&q=80';
        return {
          ...img,
          url: newUrl,
          imageUrl: newUrl
        };
      }
      return img;
    });
    return { ...st, gallery: updatedGallery };
  });

  if (hasUpdated) {
    saveToStorage(STORAGE_KEYS.VISUAL_STYLES, sanitized);
  }
  return sanitized;
}

export function saveVisualStyle(style: StyleVisualRecord): void {
  const current = getVisualStyles();
  const index = current.findIndex((s) => s.id === style.id);
  if (index >= 0) {
    current[index] = style;
  } else {
    current.push(style);
  }
  saveToStorage(STORAGE_KEYS.VISUAL_STYLES, current);
}

// ----------------- CÀLCUL ROBUST DEL RANG DE MERCAT (REQUISITS PERICIALS) -----------------
export function computeRobustMarketRange(
  comparables: DetailedComparable[],
  options?: {
    negotiationDiscountPercent?: number; // 0 per defecte
    applyNegotiationHypothesis?: boolean; // false per defecte
  }
): RobustMarketRangeSummary {
  // 1. Filtrar només comparables admesos (Fase A)
  const admesos = comparables.filter((c) => {
    if (c.admissionAudit) {
      return c.admissionAudit.status === 'admes';
    }
    return c.influyeEnValoracion !== false;
  });

  const descartatsCount = comparables.filter(
    (c) => c.admissionAudit?.status === 'descartat' || c.influyeEnValoracion === false
  ).length;

  const pendentsCount = comparables.filter(
    (c) =>
      c.admissionAudit?.status === 'pendent_verificacio' ||
      c.admissionAudit?.status === 'evidencia_insuficient'
  ).length;

  const idsIncorporats = admesos.map((c) => c.id);

  // 2. Classificació per categoria d'evidència econòmica
  const transaccions = admesos.filter(
    (c) =>
      c.categoriaEvidencia === 'Venda efectiva documentada' ||
      c.categoriaEvidencia === 'Remat de subhasta' ||
      c.tipoPrecio === 'vendut'
  );

  const estimacions = admesos.filter(
    (c) =>
      c.categoriaEvidencia === 'Estimació de casa de subhastes' ||
      c.tipoPrecio === 'estimacio' ||
      c.tipoPrecio === 'sortida'
  );

  const anunciats = admesos.filter(
    (c) =>
      c.categoriaEvidencia === 'Preu anunciat' ||
      c.tipoPrecio === 'anunciat' ||
      c.tipoPrecio === 'oferta'
  );

  // Preus per categoria
  const preusTransaccions = transaccions.map((c) => c.precioMartillo || c.precio).filter((p) => p > 0);
  const preusEstimacions = estimacions.map((c) => c.precio).filter((p) => p > 0);
  const preusAnunciatsBruts = anunciats.map((c) => c.precio).filter((p) => p > 0);

  const hipotesiActiva = Boolean(options?.applyNegotiationHypothesis);
  const negociacioPercent = options?.negotiationDiscountPercent ?? 0;
  const preusAnunciatsAjustats =
    hipotesiActiva && negociacioPercent > 0
      ? preusAnunciatsBruts.map((p) => Math.round(p * (1 - negociacioPercent / 100)))
      : preusAnunciatsBruts;

  const avg = (arr: number[]) => (arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0);
  const minVal = (arr: number[]) => (arr.length > 0 ? Math.min(...arr) : 0);
  const maxVal = (arr: number[]) => (arr.length > 0 ? Math.max(...arr) : 0);

  // Tots els preus admesos considerats
  const allPricesForStats: number[] = [];
  admesos.forEach((c) => {
    let p = c.precio;
    if (c.categoriaEvidencia === 'Preu anunciat' && hipotesiActiva && negociacioPercent > 0) {
      p = Math.round(p * (1 - negociacioPercent / 100));
    }
    if (p > 0) allPricesForStats.push(p);
  });

  allPricesForStats.sort((a, b) => a - b);
  const n = allPricesForStats.length;

  // Mediana robusta
  let mediana = 0;
  if (n > 0) {
    const mid = Math.floor(n / 2);
    mediana = n % 2 !== 0 ? allPricesForStats[mid] : Math.round((allPricesForStats[mid - 1] + allPricesForStats[mid]) / 2);
  }

  // Detecció d'atípics per IQR només si la mostra és suficient (n >= 4)
  const metodeAtipics: 'iqr' | 'mostra_insuficient' = n >= 4 ? 'iqr' : 'mostra_insuficient';
  let q1: number | undefined;
  let q3: number | undefined;
  let iqr: number | undefined;
  const atipicsDetectats: Array<{
    comparableId: string;
    titulo: string;
    precio: number;
    motiu: string;
    exclosDelCalcul: boolean;
  }> = [];

  if (n >= 4) {
    const q1Idx = Math.floor(n * 0.25);
    const q3Idx = Math.floor(n * 0.75);
    q1 = allPricesForStats[q1Idx];
    q3 = allPricesForStats[q3Idx];
    iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    admesos.forEach((c) => {
      if (c.precio < lowerBound) {
        atipicsDetectats.push({
          comparableId: c.id,
          titulo: c.titulo,
          precio: c.precio,
          motiu: `Preu (${c.precio.toLocaleString()} €) inferior a Q1 - 1.5*IQR (${Math.round(lowerBound).toLocaleString()} €). Revisat pericialment: no s'exclou automàticament sense fonament físic.`,
          exclosDelCalcul: false
        });
      } else if (c.precio > upperBound) {
        atipicsDetectats.push({
          comparableId: c.id,
          titulo: c.titulo,
          precio: c.precio,
          motiu: `Preu (${c.precio.toLocaleString()} €) superior a Q3 + 1.5*IQR (${Math.round(upperBound).toLocaleString()} €). Revisat pericialment: reflecteix possible prima de galeria d'alt nivell.`,
          exclosDelCalcul: false
        });
      }
    });
  }

  // Ponderació per similitud tècnica (cada exemplar ponderat pel seu score 0-100)
  let sumWeight = 0;
  let sumWeightedPrice = 0;
  admesos.forEach((c) => {
    let p = c.precio;
    if (c.categoriaEvidencia === 'Preu anunciat' && hipotesiActiva && negociacioPercent > 0) {
      p = Math.round(p * (1 - negociacioPercent / 100));
    }
    const weight = Math.max(10, c.similitudPorcentaje || 50);
    sumWeightedPrice += p * weight;
    sumWeight += weight;
  });
  const mitjanaPonderadaTecnica = sumWeight > 0 ? Math.round(sumWeightedPrice / sumWeight) : (avg(allPricesForStats) || 0);

  // Grau d'incertesa
  let grauIncertesa: 'Baix' | 'Moderat' | 'Alt' = 'Moderat';
  const limitacionsMostra: string[] = [];

  if (admesos.length === 0) {
    grauIncertesa = 'Alt';
    limitacionsMostra.push("No hi ha cap comparable admès en Fase A; es requereix ampliar la recerca documental de mercat.");
  } else {
    if (transaccions.length === 0) {
      grauIncertesa = 'Alt';
      limitacionsMostra.push("Absència de vendes efectives documentades o remats recents; basat únicament en anuncis o estimacions.");
    }
    if (admesos.length < 3) {
      grauIncertesa = 'Alt';
      limitacionsMostra.push("Mostra admesa molt reduïda (inferior a 3 exemplars); marge de tolerància estadístic estret.");
    }
    if (allPricesForStats.length > 1) {
      const dispersion = (allPricesForStats[allPricesForStats.length - 1] - allPricesForStats[0]) / (allPricesForStats[0] || 1);
      if (dispersion > 1.8) {
        limitacionsMostra.push(
          `Diferencial ampli entre mínim (${allPricesForStats[0].toLocaleString()} €) i màxim (${allPricesForStats[allPricesForStats.length - 1].toLocaleString()} €) per coexistència de canals de subhasta i galeria.`
        );
      }
    }
    if (transaccions.length >= 2 && admesos.length >= 4) {
      grauIncertesa = 'Baix';
    }
  }

  const rangMinim = allPricesForStats.length > 0 ? allPricesForStats[0] : 0;
  const rangMaxim = allPricesForStats.length > 0 ? allPricesForStats[allPricesForStats.length - 1] : 0;

  const explicacioIncertesa =
    grauIncertesa === 'Baix'
      ? "Bona densitat de testimonis admesos amb vendes efectives contrastades i dispersió continguda."
      : grauIncertesa === 'Moderat'
      ? "Mostra equilibrada però amb presència d'anuncis d'oferta o dispersió moderada entre canals."
      : "Evidència amb alta variabilitat o manca de remats tancats; el rang expressa incertesa pericial.";

  const criteriCalculText = `Càlcul pericial sobre ${admesos.length} comparables admesos (incorporats: ${idsIncorporats.length}): Mediana de ${mediana.toLocaleString()} € i mitjana ponderada per similitud tècnica de ${mitjanaPonderadaTecnica.toLocaleString()} €. Separat per ${transaccions.length} transaccions reals, ${estimacions.length} estimacions i ${anunciats.length} ofertes anunciades.`;

  return {
    totalComparables: comparables.length,
    comparablesAdmesosCount: admesos.length,
    comparablesDescartatsCount: descartatsCount,
    comparablesPendentsCount: pendentsCount,
    idsIncorporatsAlCalcul: idsIncorporats,
    transaccionsEfectives: {
      count: transaccions.length,
      preus: preusTransaccions,
      mitjana: avg(preusTransaccions),
      minim: minVal(preusTransaccions),
      maxim: maxVal(preusTransaccions)
    },
    estimacionsSubhasta: {
      count: estimacions.length,
      preus: preusEstimacions,
      mitjana: avg(preusEstimacions),
      minim: minVal(preusEstimacions),
      maxim: maxVal(preusEstimacions)
    },
    preusAnunciats: {
      count: anunciats.length,
      preusBruts: preusAnunciatsBruts,
      mitjanaBruta: avg(preusAnunciatsBruts),
      preusAjustats: preusAnunciatsAjustats,
      mitjanaAjustada: avg(preusAnunciatsAjustats),
      hipotesiNegociacioPercent: negociacioPercent,
      hipotesiActiva
    },
    mediana,
    mitjanaPonderadaTecnica,
    rangMinim,
    rangMaxim,
    metodeAtipics,
    q1,
    q3,
    iqr,
    atipicsDetectats,
    grauIncertesa,
    explicacioIncertesa,
    limitacionsMostra,
    criteriCalculText
  };
}

// ----------------- PRICE QUALITY SUMMARY CALCULATOR (BACKWARD COMPATIBLE) -----------------
export function computePriceQualitySummary(
  comparables: DetailedComparable[],
  options?: {
    negotiationDiscountPercent?: number;
    applyNegotiationHypothesis?: boolean;
  }
): PriceQualitySummary {
  const robustRange = computeRobustMarketRange(comparables, options);

  const soldItems = comparables.filter(
    (c) =>
      c.categoriaEvidencia === 'Venda efectiva documentada' ||
      c.categoriaEvidencia === 'Remat de subhasta' ||
      c.tipoPrecio === 'vendut'
  );
  const askingItems = comparables.filter(
    (c) =>
      c.categoriaEvidencia === 'Preu anunciat' ||
      c.tipoPrecio === 'anunciat'
  );
  const estimateItems = comparables.filter(
    (c) =>
      c.categoriaEvidencia === 'Estimació de casa de subhastes' ||
      c.tipoPrecio === 'estimacio' ||
      c.tipoPrecio === 'sortida'
  );

  const soldAvg =
    soldItems.length > 0
      ? Math.round(soldItems.reduce((acc, c) => acc + (c.precio || 0), 0) / soldItems.length)
      : 0;

  const askingAvg =
    askingItems.length > 0
      ? Math.round(askingItems.reduce((acc, c) => acc + (c.precio || 0), 0) / askingItems.length)
      : 0;

  const estimateAvg =
    estimateItems.length > 0
      ? Math.round(estimateItems.reduce((acc, c) => acc + (c.precio || 0), 0) / estimateItems.length)
      : 0;

  // Utilitzar la mediana o mitjana ponderada dels admesos
  const finalValuation =
    robustRange.comparablesAdmesosCount > 0
      ? robustRange.mediana
      : soldAvg > 0
      ? soldAvg
      : askingAvg || 0;

  return {
    precioRealizadoAvg: soldAvg,
    precioRealizadoCount: soldItems.length,
    precioAnunciadoAvg: askingAvg,
    precioAnunciadoCount: askingItems.length,
    estimacionSubastaAvg: estimateAvg,
    estimacionSubastaCount: estimateItems.length,
    valoracionPonderadaFinal: finalValuation,
    criterioCalculo: robustRange.criteriCalculText,
    robustRange
  };
}

