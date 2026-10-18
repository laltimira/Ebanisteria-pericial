export type ItemConditionCategory = 'raw' | 'upcycled' | 'vintage' | 'unknown';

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
  source: 'Wallapop' | 'Etsy' | 'Vinted' | 'Milanuncios' | 'Todocoleccion';
  channelType: 'particular' | 'craft_upcycling' | 'second_hand';
  conditionCategory: ItemConditionCategory; // 'raw' = en brut per restaurar | 'upcycled' = moble transformat | 'vintage'
  conditionLabel: string; // Ex: "En brut / Per restaurar", "Upcycling acabat / Pintat"
  description: string;
  city?: string;
  region?: string;
  publishedAt?: string;
  isLiveScraped?: boolean;
  isDemoData?: boolean;
  isActiveAd: boolean; // Si l'anunci està actiu en directe al portal
  archiveExtract?: SecondHandArchiveExtract; // Extracte literal si l'anunci està venut o arxivat
  includedInCalculation?: boolean;
  notes?: string;
  activeSearchUrl?: string; // Enllaç directe a la cerca activa del portal
  availability?: 'Disponible verificat' | 'No disponible' | 'No verificat' | 'Error de verificació';
  similarity?: import('../utils/marketComparable.ts').ComparableSimilarity;
  admissionReason?: string;
  askingPrice?: number;
  soldPrice?: number;
  dimensions?: string;
  materials?: string;
  style?: string;
  period?: string;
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
}

export interface SecondHandSearchFilters {
  query: string;
  condition: 'all' | 'raw' | 'upcycled';
  source: 'all' | 'wallapop' | 'etsy' | 'milanuncios' | 'vinted';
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
