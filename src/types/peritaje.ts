export interface MediaFile {
  id: string;
  url: string;
  data: string; // base64
  mimeType: string;
  name: string;
  size: number;
  label: string;
  isVideo?: boolean;
  timestamp?: string;
}

export interface DetectedPieceInfo {
  name: string;
  category: string;
  periodHint: string;
  keyFeatures: string[];
  estimatedMarketPrice?: number;
  confidence: number;
}

export interface PhysicalFact {
  elemento: string;
  descripcion: string;
  tipoEvidencia: string;
  indicioTemporal: string;
}

export interface Hypothesis {
  afirmacion: string;
  razonamiento: string;
  alternativasConsideradas: string;
  probabilidad: 'Alta' | 'Media' | 'Baja' | string;
}

export interface BlindSpot {
  zonaOElemento: string;
  motivo: string;
  pruebaSugerida: string;
  comoFotografiar: string;
}

export interface AuthenticityAnalysis {
  veredicto: string;
  justificacion: string;
  marcasDeEnvejecimiento: string;
  riesgosDeFalsificacion?: string;
  risgosDeFalsificacion?: string;
}

export interface MaterialsAndTechniques {
  maderaPrincipal: string;
  maderasSecundarias?: string;
  tecnicaEnsamblaje: string;
  tipoDeCorteSierra?: string;
  tipoDeTornillosYHerrajes?: string;
  tipoDeAcabado: string;
  grosorDeChapa?: string;
}

export interface StateAndRestoration {
  diagnosticoPatologias: string[];
  intervencionesPrevias?: string[];
  protocoloRecomendado: string[];
  productosAconsejados?: string[];
  advertenciasQueEvitar: string[];
}

export interface EconomicValuation {
  /** Initial model estimate; market evidence status is assigned by the server. */
  valuationBasis?: 'ai_orientation' | 'verified_market_comparables';
  valuationStatus?: 'provisional' | 'market_supported' | 'insufficient_evidence';
  valuationConfidence?: 'low' | 'medium' | 'high';
  valuationLimitations?: string;
  horquillaSubasta: {
    min: number;
    max: number;
    moneda: string;
  };
  valorEstimadoAnticuario: number;
  valorSeguroReposicion: number;
  factoresAlAlza: string[];
  factoresALaBaja: string[];
  liquidezMercado?: string;
}

export interface ComparableItem {
  pieza: string;
  estilo: string;
  datacion: string;
  procedenciaOSubasta: string;
  precioAlcanzado: string;
  similitudesYNotas: string;
  identificadorLotOExpedient?: string;
  extracteLiteralFont?: string;
  enllacDirecteVerificat?: string;
  imagenRealUrl?: string;
}

export interface InvestmentAnalysis {
  esRentable: boolean;
  veredictoRentabilidad: 'profitable' | 'moderate' | 'unprofitable' | string;
  tituloVeredicto: string;
  explicacionVeredicto: string;
  margenNetoEstimado: number;
  roiPorcentaje: number;
  precioCompraIngresado: number;
  costesRestauracionEstimados: number;
  desgloseRestauracion?: {
    materiales: number;
    horasTrabajo: number;
    tareasPrincipales: string[];
  };
  precioVentaRealista: number;
  precioVentaConservador: number;
  precioVentaOptimista: number;
  facilidadReventa: 'Alta' | 'Media' | 'Baja';
  canalesRecomendadosVenta: string[];
}

export interface AppraisalDossier {
  id?: string;
  expedienteNumero?: string;
  fechaCreacion?: string;
  evaluationStatus?: 'Analitzant' | 'Interessant' | 'Negociant' | 'Comprat' | 'En restauració' | 'A la venda' | 'Venut' | 'Descartat' | 'Watchlist';
  identificacion: {
    nombre: string;
    tipologia: string;
    estilo: string;
    periodoEstimado: string;
    origenGeografico: string;
    escuelaTaller?: string;
    confianzaPorcentaje: number;
    nivelCerteza: string;
    evidenceQuality?: 'ALTA' | 'MITJANA' | 'BAIXA';
    confidenceFactorsExplanation?: string;
  };
  analisisInversion?: InvestmentAnalysis;
  hechosFisicos: PhysicalFact[];
  hipotesisFundamentadas: Hypothesis[];
  puntosCiegosYRequerimientos: BlindSpot[];
  analisisAutenticidad: AuthenticityAnalysis;
  materialesYTecnicas: MaterialsAndTechniques;
  estadoYRestauracion: StateAndRestoration;
  valoracionEconomica: EconomicValuation;
  comparablesDocumentados: ComparableItem[];
  resumenEjecutivo: string;
  // Enhanced evidence and comparables system
  opportunityScore?: number;
  opportunityBreakdown?: import('./crm.ts').OpportunityScoreBreakdown;
  classifiedEvidences?: import('./crm.ts').ClassifiedEvidence[];
  detailedValuation?: import('./crm.ts').DetailedValuation;
  detailedComparables?: import('./crm.ts').DetailedComparable[];
  comparablesMercat?: import('./crm.ts').DetailedComparable[];
  priceQualitySummary?: import('./crm.ts').PriceQualitySummary;
  detectedCandidateStyles?: Array<{ name: string; percentage: number; styleId?: string }>;
  claimsTraceability?: import('./crm.ts').ClaimTraceability[];
  groundingCitations?: Array<{ title: string; url: string; snippet?: string; query?: string; timestamp?: string }>;
  internalSourcesCount?: number;
  webSourcesCount?: number;
  provenanceRegistry?: {
    estimatedValueRange: string;
    originExplanation: string;
    internalSourcesCount: number;
    webComparablesCount: number;
    lastUpdated: string;
    confidenceScore: number;
    confidenceGrade: string;
  };
  // Technical intervention evaluation: furniture breakdown, parts, defects, part photos, diagnosis & guidelines
  technicalIntervention?: TechnicalInterventionAssessment;
  // Commercial marketing & advertising kit
  advertisingKit?: AdvertisingKit;
  // Planned and real expenses, plus shipping logistics
  plannedExpenses?: PlannedExpense[];
  realExpenses?: RealExpense[];
  shippingCalculation?: ShippingCalculation;
  // After photos of the intervention (Abans / Després)
  restorationAfterPhotos?: Array<{ id: string; url: string; label?: string; date?: string }>;
  // Gallery and preview images
  images?: string[];
  previewImage?: string;
  // Work session logs (base de coneixement de taller i hores reals)
  workLogs?: WorkSessionLog[];
  actualHoursWorked?: number;
  partesConstructivas?: Array<{
    name: string;
    category: string;
    condition: 'impeccable' | 'wear' | 'damaged' | 'critical' | 'missing';
    defects: PartDefect[];
    interventionNeeded: string;
    estimatedHours: number;
    estimatedCost: number;
    photoIndices?: number[];
  }>;
  // Attached input metadata
  clientMetadata?: {
    dimensions?: { height?: string; width?: string; depth?: string };
    knownOrigin?: string;
    notes?: string;
    purchasePrice?: number;
    perceivedCondition?: string;
    foundLocation?: string;
    mediaList?: MediaFile[];
    language?: 'ca' | 'es' | 'en';
  };
}

export interface PlannedExpense {
  id: string;
  concept: string;
  category: 'materials' | 'ferreteria' | 'fusta' | 'quimics_ceres' | 'transport' | 'acabats' | 'ferratges' | 'altres';
  amount: number;
  notes?: string;
}

export interface WorkshopCustomMaterial {
  id: string;
  concept: string;
  category: PlannedExpense['category'];
  amount: number;
  supplier?: string;
  unit?: string;
  notes?: string;
  lastUsed?: string;
}

export interface RealExpense {
  id: string;
  date: string;
  concept: string;
  category: 'materials' | 'ferreteria' | 'fusta' | 'quimics_ceres' | 'transport' | 'acabats' | 'ferratges' | 'altres';
  amount: number;
  notes?: string;
}

export interface ShippingCalculation {
  widthCm: number;
  heightCm: number;
  depthCm: number;
  weightKg?: number;
  selectedOption: 'recollida' | 'comarcal' | 'nacional_palet';
  calculatedVolumeM3: number;
  estimatedCostEur: number;
  notes?: string;
}

export interface WorkSessionLog {
  id: string;
  date: string;
  task: string;
  category: 'neteja' | 'desmuntatge' | 'fusteria_encolat' | 'desinsectacio' | 'reintegracio' | 'acabat_poliment' | 'ferratges' | 'altres';
  hours: number;
  notes?: string;
}

export interface PartDefect {
  id: string;
  title: string;
  severity: 'lleu' | 'mitjana' | 'greu';
  notes?: string;
}

export interface FurniturePartAssessment {
  id: string;
  name: string;
  category: string; // 'estructura' | 'sobre' | 'calaixos' | 'portes' | 'potes' | 'ferratges' | 'acabat' | 'altres'
  condition: 'impeccable' | 'wear' | 'damaged' | 'critical' | 'missing';
  defects: PartDefect[];
  photos: Array<{ id: string; url: string; label?: string }>;
  interventionNeeded: string;
  estimatedHours: number;
  estimatedCost: number;
}

export interface TechnicalInterventionDiagnosis {
  furnitureType: string;
  structuralIntegrity: 'bona' | 'compromesa_lleu' | 'compromesa_greu';
  biologicalRisk: 'cap' | 'corc_passat' | 'corc_actiu' | 'fongs_humitat';
  surfaceCondition: 'original_bona' | 'vernis_oxidat' | 'repintat_no_original' | 'fusta_nua';
  patrimonialValueRisk: string;
  interventionFeasibility: 'molt_alta' | 'alta' | 'moderada' | 'desaconsellada';
  totalEstimatedHours: number;
  totalEstimatedCost: number;
  requiredSkillLevel: 'principiant' | 'avancat' | 'mestre_artesa';
}

export interface InterventionStep {
  id: string;
  title: string;
  detailedProcedure: string;
  tools: string;
  productsRecommended: string[];
  estimatedMinutes: number;
  safetyWarnings?: string;
  reversibilityNote?: string;
}

export interface InterventionPhase {
  phaseNumber: number;
  phaseName: string;
  estimatedHours: number;
  estimatedCost: number;
  steps: InterventionStep[];
}

export interface UpcyclingTrendOption {
  id: string;
  title: string;
  subtitle: string;
  paletteName: string;
  paletteColors: string[];
  finishStyle: string;
  trendPopularity: string;
  targetAudience: string;
  hardwareRecommendation: string;
  description: string;
  estimatedHours: number;
  estimatedCost: number;
  phases: InterventionPhase[];
}

export interface TechnicalInterventionAssessment {
  furnitureType: string;
  approach: 'conservation' | 'upcycling' | 'hybrid';
  selectedUpcyclingTrendId?: string;
  parts: FurniturePartAssessment[];
  diagnosis: TechnicalInterventionDiagnosis;
  guidelines: {
    phases?: InterventionPhase[];
    conservationPhases: InterventionPhase[];
    upcyclingPhases: InterventionPhase[];
    upcyclingTrendOptions?: UpcyclingTrendOption[];
  };
  workshopParams?: {
    selectedInterventionIds: string[];
    pieceMultiplierId: string;
    materialMultiplierId: string;
    damageMultiplierId: string;
    totalHours?: number;
    appliedAt?: string;
  };
  criticalWarnings: string[];
  recommendedProducts: string[];
  completedStepIds?: string[];
}

export interface AdvertisingKit {
  titleWallapop: string;
  titleEbay: string;
  titleInstagram: string;
  description: string;
  suggestedPrice: number;
  suggestedPriceConservation?: number;
  suggestedPriceUpcycling?: number;
  negotiationMargin: number;
  keywords: string[];
  photoTips: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'perito';
  text: string;
  timestamp: string;
  attachedImages?: MediaFile[];
}
