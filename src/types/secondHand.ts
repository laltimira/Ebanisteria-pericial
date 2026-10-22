export type ItemConditionCategory = 'raw' | 'upcycled' | 'vintage' | 'unknown';

export type ComparableClassification = 'directe' | 'parcial_orientatiu' | 'descartat';

export interface VisualComparisonReport {
  analyzable: boolean;
  score?: number;
  typologyMatch?: boolean;
  visualSimilarityScore?: number;
  silhouetteMatch: number;
  structureMatch: number;
  materialsMatch: number;
  styleMatch: number;
  conditionMatch: number;
  observations: string[];
  discrepancies: string[];
  confidence: 'alta' | 'mitjana' | 'baixa';
  errorReason?: string;
}

export interface ExpertAppraisalScore {
  totalScore: number; // 0 - 100
  typologyMatch?: boolean;
  justification?: string;
  classification: ComparableClassification;
  dataCoveragePercent: number;
  scoringBreakdown: {
    typology: number; // Max 20 (Gatekeeper binari)
    visualSilhouette: number; // Max 25
    materials: number; // Max 18
    style: number; // Max 15
    condition: number; // Max 14
    dimensions: number; // Max 8
  };
  classificationReason?: string;
}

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

export interface SecondHandComparable {
  id: string;
  title: string;
  price: number;
  currency: string;
  url: string;
  imageUrl: string;
  additionalImages?: string[];
  source: 'Wallapop' | 'eBay' | 'Etsy' | 'Vinted' | 'Milanuncios' | 'Todocoleccion';
  channelType: 'particular' | 'craft_upcycling' | 'second_hand';
  conditionCategory: ItemConditionCategory; // 'raw' = en brut per restaurar | 'upcycled' = moble transformat | 'vintage'
  conditionLabel: string; // Ex: "En brut / Per restaurar", "Upcycling acabat / Pintat"
  description: string;
  city?: string;
  region?: string;
  publishedAt?: string;
  isLiveScraped?: boolean;
  isDemoData?: boolean;
  deduplicationKey?: string;
  isActiveAd: boolean; // Si l'anunci està actiu en directe al portal
  archiveExtract?: SecondHandArchiveExtract; // Extracte literal si l'anunci està venut o arxivat
  includedInCalculation?: boolean;
  notes?: string;
  activeSearchUrl?: string; // Enllaç directe a la cerca activa del portal
  availability?: 'Disponible verificat' | 'No disponible' | 'No verificat' | 'Error de verificació';
  verificationStatus?:
    | 'disponible_verificat'
    | 'no_disponible'
    | 'verificat_disponible'
    | 'anunci_tancat'
    | 'desconegut'
    | 'error_enllac';
  verificationDate?: string;
  deduplicationKey?: string;
  similarity?: import('../utils/marketComparable.ts').ComparableSimilarity;
  admissionReason?: string;
  admissionReasonCode?: 'availability_unverified' | 'unavailable' | 'unsupported_currency' | 'scale_mismatch' | 'text_typology_mismatch' | 'text_similarity_low' | 'visual_set_inconsistent' | 'visual_typology_mismatch' | 'visual_inconclusive' | 'missing_target_profile';
  admissionStatus?: 'admitted' | 'pending' | 'excluded';
  sourceType?: 'active_asking_price' | 'completed_sale' | 'auction_result' | 'documented_dealer_sale' | 'reference_only';
  priceType?: 'asking' | 'realized' | 'estimate' | 'unknown' | 'anunciat' | 'vendut' | 'estimacio' | 'sortida' | 'oferta';
  consultedAt?: string;
  sourceLanguage?: string;
  canonicalTypology?: string;
  visualReview?: {
    status: 'conclusive' | 'inconclusive' | 'failed';
    listingImageCount: number;
    analyzedListingImageCount: number;
    photoSetSampled?: boolean;
    evaluatedImageCount: number;
    imageSetConsistent?: boolean | null;
    detectedTypology?: string;
    typologyMatch: boolean | null;
    confidence?: 'high' | 'medium' | 'low';
    modelUsed?: string;
    views?: string[];
    observations: string[];
    discrepancies: string[];
    reason: string;
  };
  askingPrice?: number;
  soldPrice?: number;
  realizedPrice?: number;
  priceType?: 'anunciat' | 'vendut';
  dimensions?: string;
  materials?: string;
  style?: string;
  period?: string;
  visualComparison?: VisualComparisonReport;
  expertScore?: ExpertAppraisalScore;
}

export interface ComparableTargetProfile {
  name?: string;
  typology?: string;
  materials?: string;
  style?: string;
  period?: string;
  dimensions?: string;
  condition?: string;
  restoration?: string;
  imageUrls?: string[];
}

export interface SecondHandSearchFilters {
  query: string;
  condition: 'all' | 'raw' | 'upcycled';
<<<<<<< Updated upstream
  source: 'all' | 'wallapop' | 'ebay' | 'etsy' | 'milanuncios' | 'todocoleccion' | 'vinted';
=======
  source: 'all' | 'wallapop' | 'ebay' | 'etsy' | 'milanuncios' | 'vinted';
>>>>>>> Stashed changes
  minPrice?: number;
  maxPrice?: number;
  sortBy: 'newest' | 'price_asc' | 'price_desc';
  onlyActiveAds?: boolean;
  targetProfile?: ComparableTargetProfile;
}

export interface SecondHandMarketSummary {
  totalWitnesses: number;
  includedWitnesses: number;
  minPrice: number;
  maxPrice: number;
  averagePrice: number;
  rawCount: number;
  rawAveragePrice: number;
  upcycledCount: number;
  upcycledAveragePrice: number;
  estimatedTransformationMargin: number;
}
