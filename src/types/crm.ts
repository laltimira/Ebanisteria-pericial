import { MediaFile, AppraisalDossier } from './peritaje.ts';

export type EvidenceType = 'OBSERVAT' | 'DOCUMENTAT' | 'INFERIT' | 'HIPÒTESI' | 'NO VERIFICAT';

export interface ClassifiedEvidence {
  id: string;
  statement: string;
  type: EvidenceType;
  visualEvidence?: string;
  documentarySource?: string;
  inferenceReasoning?: string;
  missingInformation?: string;
  confidenceContribution: number; // e.g. +10, -5
}

export type DecisionRecommendation = 'COMPRARIA' | 'NEGOCIARIA' | 'NO COMPRARIA';

export interface OpportunityScoreBreakdown {
  totalScore: number; // 0 - 100
  factors: {
    economicDifferential: number; // 0 - 25
    confidence: number;           // 0 - 20
    authenticityCoherence: number;// 0 - 15
    marketDemand: number;         // 0 - 15
    restorationFeasibility: number;// 0 - 10
    liquidity: number;            // 0 - 10
    riskPenalty: number;          // 0 - 5
  };
  reasoning: string;
}

export interface DetailedValuation {
  precioAnunciado: number;
  precioCompra: number;
  valorConservador: number;
  valorProbable: number;
  valorOptimista: number;
  resultadoSubastaEstimado: number;
  precioVentaParticular: number;
  costeRestauracion: number;
  costeTransporte: number;
  comisionesEstimadas: number;
  margenNeto: number;
  roiPorcentaje: number;
  precioMaximoRecomendado: number;
  recomendacionCompra: DecisionRecommendation;
  motivoRecomendacion: string;
}

// ----------------- MARKET COMPARABLES (SELECCIÓ EN DUES FASES) -----------------
export type CertaintyLevel =
  | 'Observat'
  | 'Declarat per la font'
  | 'Inferit'
  | 'No disponible';

export type EconomicEvidenceCategory =
  | 'Venda efectiva documentada'
  | 'Remat de subhasta'
  | 'Estimació de casa de subhastes'
  | 'Preu anunciat'
  | 'Dada secundària o incompleta';

export type AdmissionStatus =
  | 'admes'
  | 'pendent_verificacio'
  | 'evidencia_insuficient'
  | 'descartat';

// FASE A: Filtres d'admissió essencials
export interface AdmissionFiltersAudit {
  status: AdmissionStatus;
  statusLabel: 'Admès' | 'Pendent de verificació' | 'Evidència insuficient' | 'Descartat';
  sameFunctionalTypology: boolean | null; // Mateixa tipologia funcional
  natureCompatibility: boolean | null; // Original antic, vintage, reproducció, etc.
  sufficientIdentification: boolean | null; // Informació suficient per identificar
  priceNatureIdentifiable: boolean | null; // Preu i naturalesa coneguts
  verifiableSourceAndImages: boolean | null; // Font i URL específica verificables amb imatges reals
  reason: string; // Justificació de la decisió d'admissió
  missingCriticalFields?: string[];
}

// FASE B: Criteri individual de similitud tècnica
export interface TechnicalCriterionDetail {
  id: 'tipologia' | 'epoca_estil' | 'materials' | 'dimensions' | 'conservacio' | 'context';
  name: string;
  weight: number; // 30, 20, 20, 10, 10, 10
  score: number; // 0-100
  observedData: string; // Dada observada que justifica la puntuació
  certaintyLevel: CertaintyLevel;
  status: 'validat' | 'pendent' | 'no_verificat' | 'discrepant';
  diferenciesObservades?: string;
}

// FASE B: Desglossament complet de la similitud tècnica
export interface TechnicalSimilarityBreakdown {
  typologyAndFunction: TechnicalCriterionDetail;       // 30%
  periodStyleAuthenticity: TechnicalCriterionDetail;   // 20%
  materialsAndConstruction: TechnicalCriterionDetail;  // 20%
  dimensionsAndProportions: TechnicalCriterionDetail;  // 10%
  conservationState: TechnicalCriterionDetail;         // 10%
  commercialAndGeographicContext: TechnicalCriterionDetail; // 10%
  totalTechnicalSimilarity: number; // 0-100 ponderat
  evidenceConfidence: 'Alta' | 'Mitjana' | 'Baixa';
  evidenceConfidenceScore: number; // 0-100
  limitacions?: string[];
}

export type ComparablePriceType =
  | 'vendut'
  | 'anunciat'
  | 'estimacio'
  | 'sortida'
  | 'oferta'
  | 'no_verificat';

export interface ComparableCriteriaAudit {
  typologyMatch: boolean;
  styleMatch: boolean;
  materialsMatch: boolean;
  dimensionsMatch: boolean;
  conditionAdjusted: boolean;
  sourceReliability: 'alta' | 'mitjana' | 'baixa';
  justificationNotes?: string;
}

export interface DetailedComparable {
  id: string;
  titulo: string;
  fuente: string;
  url?: string;
  urlDisponible: boolean;
  precio: number;
  precioMartillo?: number; // Preu de martell si es coneix
  importeFinalConComisiones?: number; // Import final amb comissions i impostos si es coneix
  moneda: string;
  ubicacion?: string; // Mercat geogràfic (Barcelona, Madrid, París, etc.)
  canal?: string; // Subhasta presencial, Subhasta en línia, Galeria, Portal, etc.
  tipoPrecio: ComparablePriceType;
  categoriaEvidencia: EconomicEvidenceCategory;
  fecha: string;
  estado: string;
  dimensiones: string;
  dimensionesComparativa?: {
    altura?: string;
    anchura?: string;
    profundidad?: string;
    diferenciaRelativaTexto?: string;
    impacteEnValor?: string;
  };
  estilo: string;
  materiales?: string;
  restauracionObservada?: string;
  similitudPorcentaje: number; // Puntuació de similitud tècnica (0-100)
  confianzaEvidencia: 'Alta' | 'Mitjana' | 'Baixa'; // Confiança de l'evidència (separada de la similitud tècnica)
  confianzaEvidenciaPuntos?: number;
  imagenUrl?: string;
  imagenRealDisponible?: boolean;
  observaciones: string;
  esVentaRealVerificada: boolean;
  origen: 'intern' | 'web';

  // FASE A & B
  admissionAudit?: AdmissionFiltersAudit;
  technicalBreakdown?: TechnicalSimilarityBreakdown;

  // Influència en el càlcul
  influyeEnValoracion: boolean;
  motivoInfluencia: string;

  // Ajust hipotètic editable (sense rebaixes cegues universals)
  ajusteNegociacionHipotetico?: {
    aplicado: boolean;
    porcentaje: number;
    importeAjustado: number;
    justificacion: string;
  };

  // Dades exactes d'auditoria documental (sense cerques genèriques a portals)
  identificadorLotOExpedient?: string; // Ex: "Catàleg núm. 412, Lot 215, Acta de remat núm. BAL-2026-412"
  extracteLiteralFont?: string; // Transcripció literal de la descripció del catàleg/acta oficial
  urlDirectaExacta?: string; // URL directa i unívoca al lot (mai una cerca genèrica)

  criteriaAudit?: ComparableCriteriaAudit;
}

export interface RobustMarketRangeSummary {
  totalComparables: number;
  comparablesAdmesosCount: number;
  comparablesDescartatsCount: number;
  comparablesPendentsCount: number;
  idsIncorporatsAlCalcul: string[];
  
  transaccionsEfectives: {
    count: number;
    preus: number[];
    mitjana: number;
    minim: number;
    maxim: number;
  };
  estimacionsSubhasta: {
    count: number;
    preus: number[];
    mitjana: number;
    minim: number;
    maxim: number;
  };
  preusAnunciats: {
    count: number;
    preusBruts: number[];
    mitjanaBruta: number;
    preusAjustats?: number[];
    mitjanaAjustada?: number;
    hipotesiNegociacioPercent: number;
    hipotesiActiva: boolean;
  };
  
  mediana: number;
  mitjanaPonderadaTecnica: number;
  rangMinim: number;
  rangMaxim: number;
  
  metodeAtipics: 'iqr' | 'mostra_insuficient';
  q1?: number;
  q3?: number;
  iqr?: number;
  atipicsDetectats: Array<{
    comparableId: string;
    titulo: string;
    precio: number;
    motiu: string;
    exclosDelCalcul: boolean;
  }>;

  grauIncertesa: 'Baix' | 'Moderat' | 'Alt';
  explicacioIncertesa: string;
  limitacionsMostra: string[];
  criteriCalculText: string;
}

export interface PriceQualitySummary {
  precioRealizadoAvg: number;
  precioRealizadoCount: number;
  precioAnunciadoAvg: number;
  precioAnunciadoCount: number;
  estimacionSubastaAvg: number;
  estimacionSubastaCount: number;
  valoracionPonderadaFinal: number;
  criterioCalculo: string;
  robustRange?: RobustMarketRangeSummary;
}

// ----------------- FONTS I REFERÈNCIES -----------------
export type SourceLevel = 'A' | 'B' | 'C' | 'D' | 'E';

export type SourceType =
  | 'Institucional'
  | 'Acadèmica'
  | 'Museu'
  | 'Patrimoni'
  | 'Arxiu'
  | 'Subhasta'
  | 'Especialista'
  | 'Marketplace'
  | 'Web secundària'
  | 'Llibre'
  | 'Article'
  | 'Catàleg'
  | 'Vídeo'
  | 'Base de dades'
  | 'Document acadèmic'
  | 'Document de taller';

export type FieldCertaintyStatus = 'confirmed' | 'inferred' | 'manual' | 'unidentified';

export type KnowledgeCategory =
  | 'Estil'
  | 'Tècniques de restauració'
  | 'Fustes i materials'
  | 'Criteris de mercat'
  | 'Arxiu i museu'
  | 'Ferratges i eines'
  | 'Ebanistería'
  | 'Datació'
  | 'Cotitzacions'
  | 'Conservació'
  | 'Legislació/ICOM'
  | 'Marqueteria'
  | 'Arxiu'
  | 'General';

export interface SourceReference {
  id: string;
  name: string;
  author?: string;
  type: SourceType;
  category: KnowledgeCategory | string;
  level: SourceLevel;
  levelTitle: string; // e.g. "A — Màxima autoritat", "B — Alta", etc.
  url?: string;
  urlAvailable: boolean;
  queryDate: string;
  lastUpdated: string;
  status: 'Activa' | 'Font actualment no disponible' | 'Verificant';
  description: string;
  institution?: string;
  licenseOrTerms?: string;
  scope: 'intern' | 'web'; // A) Coneixement Intern vs B) Investigació Web
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  fileContent?: string;
  
  // Camps avançats per a l'Alta Intel·ligent
  publicationDate?: string;
  updateDate?: string;
  language?: string;
  period?: string;
  styles?: string[];
  materials?: string[];
  topics?: string[];
  subtopics?: string[];
  keywords?: string[];
  isbnOrDoi?: string;
  canonicalUrl?: string;
  institutionUrl?: string;
  authorUrl?: string;
  imageUrl?: string;
  documentUrl?: string;
  videoMetadata?: {
    channel?: string;
    duration?: string;
    thumbnailUrl?: string;
    hasTranscription?: boolean;
    transcriptionSummary?: string;
  };
  fieldCertainty?: Record<string, FieldCertaintyStatus>;
  originType?: 'manual' | 'file_upload' | 'url_import' | 'youtube' | 'bulk_csv' | 'google_drive' | 'connector';
  connectorId?: string;
}

export interface ExternalConnector {
  id: string;
  name: string;
  provider: 'Apify' | 'MuseuDHub' | 'CERES' | 'Europeana' | 'RSSFeed' | 'Generic';
  description: string;
  endpoint: string;
  authType: 'none' | 'api_key' | 'oauth';
  status: 'active' | 'paused' | 'not_configured';
  lastSync?: string;
  costEstimate: string; // ex. "Gratuït / 0 €" o "Pot generar costos segons l'ús"
  syncFrequency: 'manual' | 'daily' | 'weekly';
  apiKeyConfigured?: boolean;
}

// ----------------- TRAÇABILITAT & CITATIONS -----------------
export interface ClaimTraceability {
  id: string;
  claimCategory: 'IDENTIFICACIÓ' | 'CRONOLOGIA' | 'VALORACIÓ' | 'RESTAURACIÓ' | 'AUTENTICITAT';
  claimTitle: string;
  claimSummary: string;
  evidenceStatus: EvidenceType;
  internalSources: SourceReference[];
  webCitations: Array<{
    title: string;
    url: string;
    snippet?: string;
    query?: string;
    timestamp?: string;
  }>;
  reasoning: string;
  confidenceScore: number; // 0-100
  lastAuditedDate: string;
}

// ----------------- VISUAL STYLES LIBRARY -----------------
export type ImageVerificationStatus = 'verificat' | 'parcial' | 'no_verificat';

export interface ImageValidationCriteria {
  styleMatch: boolean;        // 1. Estil: La peça correspon realment a l'estil indicat
  chronologyMatch: boolean;   // 2. Cronologia: Coherent amb el període històric
  originMatch: boolean;       // 3. Origen: Coherent amb l'origen geogràfic
  typologyMatch: boolean;     // 4. Tipologia: La foto mostra realment la tipologia descrita
  descriptionMatch: boolean;  // 5. Descripció: Mostra les característiques que afirma el text
  sourceIdentified: boolean;  // 6. Font: Font identificable que permet saber què és la peça
  traceabilityDirect: boolean;// 7. Traçabilitat: Es pot arribar a la font original
}

export interface StyleGalleryImage {
  id: string;
  url: string;
  title: string;
  typology?: string;
  style?: string;
  periodMade?: string;
  origin?: string;
  authorOrPhotographer?: string;
  workshopOrMaker?: string;
  institution: string;
  inventoryNumber?: string; // Número d'inventari o referència oficial
  artisticDescription?: string; // Descripció històrico-artística
  source: string;
  sourceUrl?: string; // URL específica de la fitxa del museu o catàleg (no portada)
  imageUrl?: string;
  license?: string;
  queryDate: string;
  verificationStatus: ImageVerificationStatus; // 🟢 verificat | 🟡 parcial | 🔴 no_verificat
  statusLabel?: 'Verificada' | 'Pendent de verificació';
  validationCriteria?: ImageValidationCriteria; // Checklist dels 7 criteris d'auditoria
  verificationNotes?: string;
  keyFeaturesHighlighted?: string[];
  dimensions?: string;
  evidenceSourceRefId?: string;
}

export interface StyleVisualRecord {
  id: string;
  name: string;
  period: string;
  region: string;
  description: string;
  characteristics: string[];
  typicalTypologies: string[];
  materials: string[];
  constructionElements: string[];
  decorativeElements: string[];
  differencesWithSimilarStyles: Array<{
    otherStyle: string;
    keyDifferences: string;
  }>;
  gallery: StyleGalleryImage[];
  sources: SourceReference[];
  isCustom?: boolean;
}

// ----------------- INVENTORY -----------------
export type InventoryStatus =
  | 'en_valoracio'
  | 'pendent'
  | 'comprat'
  | 'en_restauracio'
  | 'preparat'
  | 'publicat'
  | 'reservat'
  | 'venut';

export interface InventoryItem {
  id: string;
  code: string; // e.g. INV-2026-001
  name: string;
  category: string;
  style: string;
  period: string;
  photos: string[];
  status: InventoryStatus;
  acquisitionCost: number;
  restorationCostEstimated: number;
  restorationCostActual: number;
  shippingCost: number;
  totalCost: number;
  estimatedMarketValue: number;
  targetSellingPrice: number;
  actualSoldPrice?: number;
  soldDate?: string;
  soldChannel?: string;
  profitActual?: number;
  roiActual?: number;
  physicalLocation: string; // e.g. Magatzem Gràcia, Taller Carrer Girona, etc.
  dimensions?: { height: string; width: string; depth: string };
  materialsSummary: string;
  vendorId?: string;
  vendorName?: string;
  buyerId?: string;
  buyerName?: string;
  opportunityScore: number;
  dossierId?: string;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

// ----------------- RADAR DE MERCAT -----------------
export type RadarStage = 'nou' | 'candidat' | 'analitzat' | 'oportunitat' | 'alt_potencial' | 'descartat';

export interface AdChangeHistoryItem {
  id: string;
  date: string; // DD/MM/YYYY o ISO
  type: 'preu' | 'descripcio' | 'estat' | 'detectat' | 'revisio';
  title: string;
  description: string;
  previousValue?: string | number;
  newValue?: string | number;
}

export interface RadarOpportunity {
  id: string;
  title: string;
  category: string;
  style: string;
  source: string; // e.g. 'Wallapop', 'Todocoleccion', 'Subhastes Balclis', 'Mercat Encants'
  url: string;
  imageUrl: string;
  askingPrice: number;
  initialPrice?: number; // Preu inicial de l'anunci
  conservativeValue?: number;
  probableValue?: number;
  optimisticValue?: number;
  estimatedRestoration?: number;
  estimatedShipping?: number;
  totalInvestment?: number;
  potentialNetMargin?: number;
  estimatedROI?: number;
  opportunityScore?: number;
  confidenceScore?: number; // 0 - 100
  riskLevel?: 'Baix' | 'Moderat' | 'Alt' | 'Pendent';
  opportunityReason?: string;
  isPossibleMispricing?: boolean;
  mispricingExplanation?: string;
  missingChecks?: string[];
  location: string;
  
  // DATES DIFERENCIADES (EXIGÈNCIA PERICIAL CLAU)
  recordCreatedAt: string;    // 1. Data de creació del registre a Ebanista Pericial
  recordUpdatedAt: string;    // 2. Data d'actualització del registre a Ebanista Pericial
  adPublishedDate?: string;   // 3. Data de publicació de l'anunci pel venedor (si està disponible)
  adUpdatedDate?: string;     // 4. Data d'actualització de l'anunci pel venedor (si està disponible)
  detectedDate: string;       // 5. Data en què Ebanista Pericial va detectar/importar l'anunci

  // Compatibilitat amb dades anteriors
  publishedDate?: string;
  discoveredDate?: string;

  marketTimeDays?: number;    // Temps (en dies) que porta la peça al mercat
  changeHistory?: AdChangeHistoryItem[]; // Historial de canvis de l'anunci

  priceDrop?: { previousPrice: number; dropPercentage: number };
  stage: RadarStage;
  isWatched?: boolean;
  isDemo?: boolean;

  // DADES D'ORIGEN DEL PROVEÏDOR (MULTIPROVEÏDOR AUDITAT)
  provider?: string;         // 'wallapop' | 'todocoleccion' | 'balclis' | etc.
  listing_id?: string;
  providerCategory?: string; // Categoria o subcategoria original de Wallapop (ex. 'Còmodes i calaixeres')
  category_id?: number;      // ID de categoria original del proveïdor (ex. 12467)
  subcategory_id?: number;   // ID de subcategoria original del proveïdor (ex. 24214)
  subcategoryIds?: number[];
  description?: string;
  currency?: string;
  country?: string;
  province?: string;
  city?: string;
  postal_code?: string;
  latitude?: number;
  longitude?: number;
  images?: Array<any>;
  image_count?: number;
  created_at?: number | string;
  modified_at?: number | string;
  rawSourceData?: any;
  comparables?: DetailedComparable[];
  isAnalyzed?: boolean;
  availability?: 'Disponible verificat' | 'No disponible' | 'No verificat' | 'Error de verificació';
  availabilityVerifiedAt?: string;
}

export interface WatchlistItem {
  id: string;
  opportunityId?: string;
  title: string;
  source: string;
  url: string;
  imageUrl: string;
  initialPrice: number;
  currentPrice: number;
  firstDetectedDate: string;
  lastCheckedDate: string;
  priceHistory: Array<{ date: string; price: number }>;
  score: number;
  probableValue: number;
  alerts: string[]; // e.g. 'Baixada de preu de 120€ a 75€', 'Dins del teu preu màxim'
  notes?: string;
  location?: string;
  category?: string;
  style?: string;
  period?: string;
  sellerName?: string;
  conditionDescription?: string;
}

export interface SavedSearchFilter {
  id: string;
  name: string;
  maxBudget: number;
  minROI: number;
  maxRestorationCost: number;
  zones: string[];
  categories: string[];
  styles: string[];
  maxRisk: 'Baix' | 'Moderat' | 'Alt';
  notifyOnNew: boolean;
  createdAt: string;
}

// ----------------- RESTAURACIÓ -----------------
export type RestorationType = 'conservacio' | 'restauracio' | 'reconstruccio' | 'modificacio';

export interface RestorationTutorial {
  title: string;
  type: 'video' | 'pdf';
  url: string;
  durationOrPages?: string;
  language: 'ca' | 'es';
  sourceName: string;
  description?: string;
}

export interface RestorationStepItem {
  stepNumber: number;
  stepName: string; // Pas 1: Documentació, etc.
  objective: string;
  materials: string[];
  tools: string[];
  quantity: string;
  procedureText: string;
  estimatedHours: number;
  estimatedCost: number;
  risks: string[];
  impactOnAuthenticity: string;
  impactOnValue: string;
  completed: boolean;
  tutorials?: RestorationTutorial[];
}

export interface RestorationPlan {
  id: string;
  pieceId?: string;
  pieceName: string;
  category: string;
  type: RestorationType;
  totalEstimatedHours: number;
  totalActualHours: number;
  totalEstimatedCost: number;
  totalActualCost: number;
  status: 'planificat' | 'en_curs' | 'completat' | 'pausat';
  securityWarnings: string[];
  steps: RestorationStepItem[];
  startDate?: string;
  completionDate?: string;
  assignedRestorer?: string;
  notes?: string;
  isDemo?: boolean;
}

export interface MaterialRecord {
  id: string;
  name: string;
  category: 'fustes' | 'adhesius' | 'ceres' | 'goma_laca' | 'vernis' | 'metalls' | 'teixits' | 'ceramica' | 'vidre' | 'marbre';
  usage: string;
  compatibility: string;
  risks: string;
  applicationProcedure: string;
  averageCostUnit: string; // e.g. 18 € / 500g
  verifiedSource: string;
}

// ----------------- VENDA & ANUNCIS -----------------
export interface MultiChannelListing {
  id: string;
  pieceId?: string;
  pieceName: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  period: string;
  style: string;
  materials: string;
  dimensions: string;
  condition: string;
  restorationPerformed: string;
  defectsDisclosed: string;
  provenance: string;
  priceTarget: number;
  priceMinimumAcceptable: number;
  deliveryConditions: string;
  channels: {
    wallapop: { title: string; description: string; price: number; tags: string[] };
    todocoleccion: { title: string; description: string; price: number; categoryCode: string };
    ebay: { title: string; description: string; price: number; buyNowPrice: number };
    etsy: { title: string; description: string; price: number; tags: string[] };
    instagram: { caption: string; hashtags: string[] };
    ownWeb: { slug: string; seoTitle: string; metaDescription: string; contentHtml: string };
  };
  language: 'ca' | 'es' | 'en';
  status: 'esborrany' | 'publicat' | 'venut';
  publishedDate?: string;
  isDemo?: boolean;
}

export interface ChannelRecommendation {
  channel: string;
  suitabilityScore: number; // 0 - 100
  reasoning: string;
  verifiedCommission: string;
  speedRating: 'Ràpida' | 'Mitjana' | 'Lenta';
  verifiedSourceAndDate: string;
}

// ----------------- ENVIAMENTS -----------------
export interface ShippingCalculation {
  id: string;
  origin: string;
  destination: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg: number;
  fragility: 'baixa' | 'mitjana' | 'alta';
  packagingType: 'cartro_reforcat' | 'caixa_fusta' | 'palet_protegit' | 'manta_transport';
  declaredValue: number;
  economicCost: number;
  recommendedCost: number;
  specializedCost: number;
  isManualEstimate: boolean;
  lastTariffDate: string;
}

// ----------------- CRM -----------------
export type ContactType =
  | 'comprador'
  | 'venedor'
  | 'restaurador'
  | 'transportista'
  | 'anticuari'
  | 'professional'
  | 'colleccionista'
  | 'altre';

export type CRMPipelineStage =
  | 'nou'
  | 'interessat'
  | 'contactat'
  | 'negociacio'
  | 'reservat'
  | 'venut'
  | 'postvenda';

export type CRMContactCategory = 'contacte' | 'proveidor';

export interface CRMContact {
  id: string;
  name: string;
  category?: CRMContactCategory; // 'contacte' (clients, compradors, col·leccionistes) o 'proveidor' (fusters, ebenistes, tapissers, transportistes, materials)
  company?: string;
  type: ContactType;
  specialty?: string; // Especialitat del proveïdor o estil preferit del contacte
  stage: CRMPipelineStage;
  email: string;
  phone: string;
  location: string;
  budgetRange?: { min: number; max: number };
  favoriteStyles: string[];
  favoriteCategories: string[];
  totalPurchasedEur?: number;
  notes: string;
  lastContactDate: string;
  nextActionDate?: string;
  nextActionText?: string;
  associatedPieceIds?: string[];
  isDemo?: boolean;
}

export interface CRMActivityLog {
  id: string;
  contactId: string;
  contactName: string;
  date: string;
  type: 'trucada' | 'email' | 'whatsapp' | 'visita' | 'oferta' | 'nota';
  summary: string;
  relatedPieceName?: string;
}

// ----------------- CALIBRATION / LEARNING -----------------
export interface HistoricalSaleCalibration {
  id: string;
  pieceId: string;
  pieceName: string;
  category: string;
  style: string;
  saleDate: string;
  saleChannel: string;
  estimatedValuation: number;
  actualSalePrice: number;
  absoluteError: number;
  percentageError: number;
  estimatedRestoration: number;
  actualRestoration: number;
  actualShipping: number;
  actualProfit: number;
  notes: string;
}

// ----------------- CONFIGURACIÓ -----------------
export interface OpportunityScoreWeights {
  economicDifferential: number; // 25
  confidence: number;           // 20
  authenticityCoherence: number;// 15
  marketDemand: number;         // 15
  restorationFeasibility: number;// 10
  liquidity: number;            // 10
  riskPenalty: number;          // 5
}

export interface WorkshopProfile {
  workshopName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  address?: string;
  specialty: string;
  defaultHourlyRateEur: number;
}

export interface DesignThemeConfig {
  colorMode: 'light' | 'dark' | 'system';
  accentColor: 'amber' | 'slate' | 'emerald' | 'indigo';
  density: 'comfortable' | 'compact';
}

export interface PlatformSettings {
  language: 'ca' | 'es' | 'en';
  currency: 'EUR' | 'USD' | 'GBP';
  darkMode: boolean;
  profile?: WorkshopProfile;
  themeConfig?: DesignThemeConfig;
  opportunityWeights: OpportunityScoreWeights;
  targetNetMarginPercent: number; // e.g. 40
  minTargetROI: number;           // e.g. 60
  maxPurchaseBudgetDefault: number; // e.g. 2000
  maxRestorationCostDefault: number;// e.g. 500
  searchZones: string[];
  favoriteCategories: string[];
  favoriteStyles: string[];
  marketRadarSources: Array<{
    id: string;
    name: string;
    type: string;
    enabled: boolean;
    status: 'actiu' | 'pendent_integracio' | 'manual';
    lastSynced?: string;
  }>;
}

export interface DiscardedRadarOpportunity {
  id: string;
  listingId?: string;
  title: string;
  source: string;
  url: string;
  imageUrl: string;
  discardedAt: string;
}
