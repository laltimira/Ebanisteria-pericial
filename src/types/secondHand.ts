export type ItemConditionCategory = 'raw' | 'upcycled' | 'vintage';

export type UniversalVerificationStatus =
  | 'disponible_verificat'
  | 'no_disponible'
  | 'no_verificat'
  | 'error_verificacio';

export type ComparableClassification = 'directe' | 'parcial_orientatiu' | 'descartat';

export interface SecondHandArchiveExtract {
  originalTitle: string;
  originalPrice: number;
  originalCurrency: string;
  originalDate: string;
  source: string;
  sellerCity?: string;
  fullDescription: string;
  archiveReason: string;
  keyFeatures?: string[];
}

export interface VisualComparisonReport {
  analyzable: boolean;
  score: number; // 0 - 100
  silhouetteMatch: number; // 0 - 100
  structureMatch: number; // 0 - 100 (obertures, calaixos, potes)
  materialsMatch: number; // 0 - 100
  styleMatch: number; // 0 - 100
  conditionMatch: number; // 0 - 100
  observations: string[];
  discrepancies: string[];
  confidence: 'alta' | 'mitjana' | 'baixa';
  errorReason?: string;
}

export interface ExpertAppraisalScore {
  totalScore: number; // 0 - 100
  typologyMatch: boolean; // Requisit binari obligatori
  dataCoveragePercent: number; // >= 55% per a directa
  classification: ComparableClassification;
  scoringBreakdown: {
    typology: number; // Max 20 (Gatekeeper binari)
    visualSilhouette: number; // Max 25
    materials: number; // Max 18
    style: number; // Max 15
    condition: number; // Max 14
    dimensions: number; // Max 8
  };
  justification: string;
}

export interface SecondHandComparable {
  id: string;
  title: string;
  price: number;
  currency: string;
  url: string; // Enllaç directe individual a l'anunci
  imageUrl: string; // Fotografia original neta
  additionalImages?: string[];
  source: 'Wallapop' | 'eBay' | 'Etsy' | 'Vinted' | 'Milanuncios' | 'Todocoleccion' | 'Subhastes';
  channelType: 'particular' | 'craft_upcycling' | 'second_hand' | 'auction';
  conditionCategory: ItemConditionCategory; // 'raw' | 'upcycled' | 'vintage'
  conditionLabel: string;
  description: string;
  city?: string;
  region?: string;
  publishedAt?: string;
  isLiveScraped?: boolean;
  isActiveAd: boolean;

  // 4 estats universals de verificació
  verificationStatus: UniversalVerificationStatus;
  verificationDate?: string;
  verificationNotes?: string;

  // Tipus de preu: anunciat vs venda efectiva/martell
  priceType: 'anunciat' | 'vendut' | 'estimacio';
  realizedPrice?: number; // Preu de remat o venda final si es coneix

  // Anàlisi de similitud visual pericial
  visualComparison?: VisualComparisonReport;

  // Puntuació pericial harmonitzada
  expertScore?: ExpertAppraisalScore;

  // Extracte documental si està venut/arxivat
  archiveExtract?: SecondHandArchiveExtract;

  // Control de càlcul i deduplicació
  includedInCalculation?: boolean;
  deduplicationKey?: string;
  isHistoricalArchive?: boolean;
  notes?: string;
  activeSearchUrl?: string;
}

export interface SecondHandSearchFilters {
  query: string;
  condition: 'all' | 'raw' | 'upcycled';
  source: 'all' | 'wallapop' | 'ebay' | 'etsy' | 'milanuncios' | 'vinted' | 'todocoleccion' | 'subhastes';
  minPrice?: number;
  maxPrice?: number;
  sortBy: 'newest' | 'price_asc' | 'price_desc' | 'similarity_desc';
  onlyActiveAds?: boolean;
  verificationFilter?: 'all' | 'only_verified' | 'only_available' | 'only_historical';
  classificationFilter?: 'all' | 'directe' | 'parcial' | 'descartat';
}

export interface SecondHandMarketSummary {
  totalWitnesses: number;
  includedWitnesses: number;
  minPrice: number;
  maxPrice: number;
  averagePrice: number;
  medianPrice: number;
  rawCount: number;
  rawAveragePrice: number;
  upcycledCount: number;
  upcycledAveragePrice: number;
  estimatedTransformationMargin: number;

  // Mètriques pericials de suficiència
  directComparablesCount: number;
  partialComparablesCount: number;
  discardedComparablesCount: number;
  isSufficientBasis: boolean;
  basisReliabilityWarning?: string;
}
