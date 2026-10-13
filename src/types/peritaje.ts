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

export interface ChatMessage {
  id: string;
  sender: 'user' | 'perito';
  text: string;
  timestamp: string;
  attachedImages?: MediaFile[];
}
