/**
 * Workshop Calculation Engine (Motor de càlcul de viabilitat artesanal)
 * Basat en els criteris i fórmules de temps, coeficients i marges d'«El precio justo».
 */

import type { InterventionPhase, InterventionStep } from '../types/peritaje';

export interface InterventoItem {
  id: string;
  nome: string;
  ore: number;
}

export interface PezzoItem {
  id: string;
  nome: string;
  k: number;
}

export interface MaterialeItem {
  id: string;
  nome: string;
  k: number;
}

export interface DannoItem {
  id: string;
  nome: string;
  k: number;
}

export interface TabelConfig {
  interventi: InterventoItem[];
  pezzi: PezzoItem[];
  materiali: MaterialeItem[];
  danni: DannoItem[];
}

export const BASE_WORKSHOP_CONFIG: TabelConfig = {
  interventi: [
    { id: 'pulizia', nome: 'Neteja a fons', ore: 1 },
    { id: 'sverniciatura', nome: 'Decapat', ore: 3 },
    { id: 'carteggiatura', nome: 'Lleixat', ore: 2 },
    { id: 'stuccatura', nome: 'Massillat i petits retocs', ore: 1.5 },
    { id: 'incastri', nome: 'Tornar a encolar acoblaments i estructura', ore: 2 },
    { id: 'impiallaccio', nome: 'Reparar la xapa', ore: 2.5 },
    { id: 'tarlo', nome: 'Tractament contra el corc', ore: 0.5 },
    { id: 'cassetti', nome: 'Ajustar calaixos i guies', ore: 1.5 },
    { id: 'tinta', nome: 'Tenyit de la fusta', ore: 1 },
    { id: 'ceraolio', nome: "Acabat a la cera o a l'oli", ore: 1.5 },
    { id: 'gommalacca', nome: 'Goma laca a monyeca', ore: 4 },
    { id: 'vernice', nome: 'Vernissat o lacat', ore: 3 },
    { id: 'decorativo', nome: 'Efecte decoratiu / Upcycling (shabby, decapé, craquelat)', ore: 2.5 },
    { id: 'oro', nome: "Retoc amb pa d'or", ore: 2 },
    { id: 'metalli', nome: 'Netejar i polir els ferratges', ore: 1 },
    { id: 'ceramica', nome: 'Enganxar i massillar ceràmica', ore: 1.5 },
    { id: 'seduta', nome: 'Refer un seient entapissat', ore: 2 }
  ],
  pezzi: [
    { id: 'cornice-p', nome: 'Marc o mirall petit', k: 0.4 },
    { id: 'cornice-g', nome: 'Mirall o marc gran', k: 0.8 },
    { id: 'sgabello', nome: 'Taburet o banqueta', k: 0.5 },
    { id: 'sedia', nome: 'Cadira', k: 0.8 },
    { id: 'poltrona', nome: 'Butaca de fusta', k: 1.1 },
    { id: 'comodino', nome: 'Tauleta de nit', k: 1.0 },
    { id: 'tavolino', nome: 'Tauleta auxiliar o de cafè', k: 0.9 },
    { id: 'scrivania', nome: 'Escriptori o buró', k: 1.6 },
    { id: 'como', nome: 'Calaixera o còmoda', k: 1.8 },
    { id: 'tavolo', nome: 'Taula de menjador', k: 2.0 },
    { id: 'credenza', nome: 'Aparador o pastera', k: 2.4 },
    { id: 'armadio', nome: 'Armari', k: 3.2 },
    { id: 'baule', nome: 'Baül o bagul', k: 1.3 },
    { id: 'porta', nome: 'Porta interior (una fulla)', k: 1.6 },
    { id: 'persiana', nome: 'Porticó o contraventana (una fulla)', k: 1.2 },
    { id: 'ottone', nome: 'Objecte de llautó o bronze', k: 0.3 },
    { id: 'ceram', nome: 'Ceràmica o terracota', k: 0.3 }
  ],
  materiali: [
    { id: 'massello', nome: 'Fusta massissa', k: 1.0 },
    { id: 'impiall', nome: 'Fusta xapada', k: 1.25 },
    { id: 'laccato', nome: 'Fusta lacada o pintada', k: 1.1 },
    { id: 'metallo', nome: 'Llautó, bronze o ferro', k: 0.9 },
    { id: 'ceramica', nome: 'Ceràmica o terracota', k: 1.0 }
  ],
  danni: [
    { id: 'leggero', nome: 'Lleu: neteja i petits retocs', k: 0.8 },
    { id: 'medio', nome: 'Mitjà: rascades, cops, acabat deteriorat', k: 1.0 },
    { id: 'grave', nome: 'Greu: peces soltes, faltes, corc', k: 1.4 },
    { id: 'mgrave', nome: 'Molt greu: cal reconstruir una part', k: 1.8 }
  ]
};

export const STORAGE_KEY_WORKSHOP_TABLES = 'prezzo-giusto-tabelle-v1';

/**
 * Carrega les taules de multiplicadors configurades pel taller (o valors base)
 */
export function getWorkshopTables(): TabelConfig {
  if (typeof window === 'undefined') return BASE_WORKSHOP_CONFIG;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WORKSHOP_TABLES);
    if (!raw) return BASE_WORKSHOP_CONFIG;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.interventi) && Array.isArray(parsed.pezzi) && Array.isArray(parsed.materiali) && Array.isArray(parsed.danni)) {
      return parsed as TabelConfig;
    }
  } catch (err) {
    console.error('Error llegint les taules de taller de localStorage:', err);
  }
  return BASE_WORKSHOP_CONFIG;
}

/**
 * Desa la personalització de taules de multiplicadors a localStorage
 */
export function saveWorkshopTables(tables: TabelConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_WORKSHOP_TABLES, JSON.stringify(tables));
  } catch (err) {
    console.error('Error desant les taules de taller a localStorage:', err);
  }
}

/**
 * Restableix les taules de taller als valors predeterminats
 */
export function resetWorkshopTables(): TabelConfig {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY_WORKSHOP_TABLES);
    } catch (err) {
      console.error(err);
    }
  }
  return BASE_WORKSHOP_CONFIG;
}

/**
 * Mapeja la tipologia del moble a l'identificador de coeficient
 */
export function mapTypologyToPieceId(tipologia?: string, nombre?: string): string {
  const text = `${tipologia || ''} ${nombre || ''}`.toLowerCase();
  if (text.includes('mirall petit') || text.includes('marc petit')) return 'cornice-p';
  if (text.includes('mirall') || text.includes('marc') || text.includes('quadre')) return 'cornice-g';
  if (text.includes('taburet') || text.includes('banqueta')) return 'sgabello';
  if (text.includes('butaca') || text.includes('silló') || text.includes('balancí')) return 'poltrona';
  if (text.includes('cadira') || text.includes('escó')) return 'sedia';
  if (text.includes('tauleta de nit') || text.includes('mesita')) return 'comodino';
  if (text.includes('tauleta') || text.includes('auxiliar') || text.includes('cafè') || text.includes('centro')) return 'tavolino';
  if (text.includes('escriptori') || text.includes('buró') || text.includes('secretari') || text.includes('despatx')) return 'scrivania';
  if (text.includes('còmoda') || text.includes('comoda') || text.includes('calaixera') || text.includes('chifonier') || text.includes('xifonier')) return 'como';
  if (text.includes('taula') || text.includes('menjador')) return 'tavolo';
  if (text.includes('aparador') || text.includes('pastera') || text.includes('bufet') || text.includes('trinxant')) return 'credenza';
  if (text.includes('armari') || text.includes('rober') || text.includes('llibreria')) return 'armadio';
  if (text.includes('baül') || text.includes('bagul') || text.includes('arca') || text.includes('cofre')) return 'baule';
  if (text.includes('porta')) return 'porta';
  if (text.includes('porticó') || text.includes('persiana') || text.includes('finestra')) return 'persiana';
  if (text.includes('llautó') || text.includes('bronze') || text.includes('ferro')) return 'ottone';
  if (text.includes('ceràmica') || text.includes('terracota') || text.includes('porcellana')) return 'ceram';
  return 'comodino';
}

/**
 * Mapeja el material a l'identificador de coeficient
 */
export function mapMaterialToMaterialId(materiales?: string, madera?: string): string {
  const text = `${materiales || ''} ${madera || ''}`.toLowerCase();
  if (text.includes('xap') || text.includes('marqueteria') || text.includes('rechap')) return 'impiall';
  if (text.includes('lacat') || text.includes('pintat') || text.includes('policrom') || text.includes('esmalt')) return 'laccato';
  if (text.includes('llautó') || text.includes('bronze') || text.includes('ferro') || text.includes('metall')) return 'metallo';
  if (text.includes('ceràmica') || text.includes('terracota') || text.includes('rajola')) return 'ceramica';
  return 'massello';
}

/**
 * Mapeja l'estat o dany a l'identificador de coeficient
 */
export function mapConditionToDamageId(estado?: string): string {
  const text = `${estado || ''}`.toLowerCase();
  if (text.includes('compromesa_greu') || text.includes('molt deficient') || text.includes('ruïna') || text.includes('reconstru') || text.includes('critical')) return 'mgrave';
  if (text.includes('compromesa_lleu') || text.includes('deficient') || text.includes('dolent') || text.includes('greu') || text.includes('corc') || text.includes('damaged')) return 'grave';
  if (text.includes('regular') || text.includes('moderat') || text.includes('mitjà') || text.includes('desgast') || text.includes('envellit') || text.includes('wear') || text.includes('vernis_oxidat')) return 'medio';
  return 'leggero';
}

/**
 * Càlcul d'hores totals d'intervenció aplicant la fórmula:
 * hores = Math.ceil(hores_brutes * 2 - 1e-9) / 2
 */
export function calculateWorkshopInterventionHours(
  selectedInterventionIds: string[],
  pieceId: string,
  materialId: string,
  damageId: string,
  customTables?: TabelConfig
): {
  totalRawHours: number;
  totalRoundedHours: number;
  pieceK: number;
  materialK: number;
  damageK: number;
  combinedMultiplier: number;
  details: Array<{ id: string; name: string; baseHours: number; effectiveHours: number }>;
} {
  const tables = customTables || getWorkshopTables();

  const pieceItem = tables.pezzi.find((p) => p.id === pieceId) || tables.pezzi[0];
  const materialItem = tables.materiali.find((m) => m.id === materialId) || tables.materiali[0];
  const damageItem = tables.danni.find((d) => d.id === damageId) || tables.danni[0];

  const pieceK = pieceItem ? pieceItem.k : 1.0;
  const materialK = materialItem ? materialItem.k : 1.0;
  const damageK = damageItem ? damageItem.k : 1.0;

  const combinedMultiplier = Math.round(pieceK * materialK * damageK * 100) / 100;

  const details = selectedInterventionIds.map((id) => {
    const item = tables.interventi.find((i) => i.id === id);
    if (!item) return { id, name: id, baseHours: 1, effectiveHours: combinedMultiplier };
    const raw = item.ore * combinedMultiplier;
    return {
      id: item.id,
      name: item.nome,
      baseHours: item.ore,
      effectiveHours: Math.round(raw * 10) / 10
    };
  });

  const totalRawHours = details.reduce((sum, d) => sum + d.effectiveHours, 0);
  // Arrodoniment a la mitja hora superior com a la calculadora de referència
  const totalRoundedHours = Math.ceil(totalRawHours * 2 - 1e-9) / 2;

  return {
    totalRawHours,
    totalRoundedHours,
    pieceK,
    materialK,
    damageK,
    combinedMultiplier,
    details
  };
}

/**
 * Càlcul de viabilitat per a Compra i Revenda / Upcycling amb comissions de canal
 */
export function calculateResaleViabilityMetrics(params: {
  purchasePrice: number;
  materialsCost: number;
  transportAndOther: number;
  hours: number;
  hourlyRate: number;
  expectedSellingPrice: number;
  commissionPercent: number;
}): {
  totalDirectExpenses: number;
  commissionEur: number;
  totalCostWithLabor: number;
  netProfit: number;
  effectiveHourlyReturn: number;
  minPriceToCoverExpenses: number;
  minPriceToBreakEven: number;
  isViable: boolean;
} {
  const {
    purchasePrice,
    materialsCost,
    transportAndOther,
    hours,
    hourlyRate,
    expectedSellingPrice,
    commissionPercent
  } = params;

  const totalDirectExpenses = purchasePrice + materialsCost + transportAndOther;
  const commissionMultiplier = (commissionPercent || 0) / 100;
  const commissionEur = Math.round(expectedSellingPrice * commissionMultiplier);
  const laborCost = Math.round(hours * hourlyRate);
  const totalCostWithLabor = totalDirectExpenses + laborCost + commissionEur;

  const netProfit = expectedSellingPrice - totalCostWithLabor;
  const effectiveHourlyReturn =
    hours > 0
      ? Math.round(((expectedSellingPrice - totalDirectExpenses - commissionEur) / hours) * 10) / 10
      : 0;

  // Preu mínim per cobrir despeses directes tenint en compte la comissió
  const denom = 1 - commissionMultiplier;
  const minPriceToCoverExpenses = denom > 0 ? Math.ceil(totalDirectExpenses / denom) : totalDirectExpenses;
  const minPriceToBreakEven = denom > 0 ? Math.ceil((totalDirectExpenses + laborCost) / denom) : (totalDirectExpenses + laborCost);

  const isViable = expectedSellingPrice >= minPriceToBreakEven;

  return {
    totalDirectExpenses,
    commissionEur,
    totalCostWithLabor,
    netProfit,
    effectiveHourlyReturn,
    minPriceToCoverExpenses,
    minPriceToBreakEven,
    isViable
  };
}

/**
 * FONT UNIFICADA DE CÀLCUL PER A PREUS DE VENDA I MARGES COMERCIALS
 * Garanteix coherència absoluta entre fitxa pericial, resum financer, simulació de canal i assistent.
 */
export interface UnifiedPricingResult {
  purchaseCost: number;
  laborCost: number;
  hoursDedicated: number;
  hourlyRate: number;
  materialsCost: number;
  shippingExpense: number;
  totalDirectExpenses: number;
  totalCostOfProject: number;
  suggestedPriceConservation: number;
  suggestedPriceUpcycling: number;
  suggestedSalePrice: number;
  netMarginEur: number;
  roiPercent: number;
  isUpcycling: boolean;
  resaleViabilityMetrics: ReturnType<typeof calculateResaleViabilityMetrics>;
}

export function calculateUnifiedPricing(params: {
  purchaseCost: number;
  hoursDedicated: number;
  hourlyRate: number;
  materialsCost: number;
  shippingExpense: number;
  baseValuation?: number;
  savedSuggestedPriceConservation?: number;
  savedSuggestedPriceUpcycling?: number;
  approach?: 'conservation' | 'upcycling' | 'hybrid' | string;
  channelCommissionPercent?: number;
}): UnifiedPricingResult {
  const {
    purchaseCost,
    hoursDedicated,
    hourlyRate,
    materialsCost,
    shippingExpense,
    baseValuation = 450,
    savedSuggestedPriceConservation,
    savedSuggestedPriceUpcycling,
    approach = 'conservation',
    channelCommissionPercent = 0
  } = params;

  const laborCost = Math.round(hoursDedicated * hourlyRate);
  const totalDirectExpenses = purchaseCost + materialsCost + shippingExpense;
  const totalCostOfProject = totalDirectExpenses + laborCost;

  // Si hi ha un preu desat a la fitxa o pel venedor es respecta; sinó es pren la valoració estimada o cost + marge mínim artesanal
  const benchmarkBase = Math.max(baseValuation, Math.round(totalCostOfProject * 1.25));
  const suggestedPriceConservation =
    savedSuggestedPriceConservation && savedSuggestedPriceConservation > 0
      ? savedSuggestedPriceConservation
      : benchmarkBase;

  const suggestedPriceUpcycling =
    savedSuggestedPriceUpcycling && savedSuggestedPriceUpcycling > 0
      ? savedSuggestedPriceUpcycling
      : Math.round(suggestedPriceConservation * 1.20);

  const isUpcycling = approach === 'upcycling';
  const suggestedSalePrice = isUpcycling ? suggestedPriceUpcycling : suggestedPriceConservation;
  const netMarginEur = suggestedSalePrice - totalCostOfProject;
  const roiPercent = totalCostOfProject > 0 ? Math.round((netMarginEur / totalCostOfProject) * 100) : 0;

  const resaleViabilityMetrics = calculateResaleViabilityMetrics({
    purchasePrice: purchaseCost,
    materialsCost,
    transportAndOther: shippingExpense,
    hours: hoursDedicated,
    hourlyRate,
    expectedSellingPrice: suggestedSalePrice,
    commissionPercent: channelCommissionPercent
  });

  return {
    purchaseCost,
    laborCost,
    hoursDedicated,
    hourlyRate,
    materialsCost,
    shippingExpense,
    totalDirectExpenses,
    totalCostOfProject,
    suggestedPriceConservation,
    suggestedPriceUpcycling,
    suggestedSalePrice,
    netMarginEur,
    roiPercent,
    isUpcycling,
    resaleViabilityMetrics
  };
}

/**
 * Estimació coherent del cost de materials segons les operacions de taller seleccionades
 */
export function calculateWorkshopMaterialsCost(selectedInterventionIds: string[]): number {
  const materialsCostPerTask: Record<string, number> = {
    pulizia: 5,
    sverniciatura: 14,
    carteggiatura: 8,
    stuccatura: 7,
    incastri: 9,
    impiallaccio: 15,
    tarlo: 16,
    cassetti: 5,
    tinta: 9,
    ceraolio: 12,
    gommalacca: 24,
    vernice: 18,
    decorativo: 22,
    oro: 28,
    metalli: 6,
    ceramica: 12,
    seduta: 25
  };

  const sum = selectedInterventionIds.reduce((acc, id) => acc + (materialsCostPerTask[id] || 8), 0);
  return Math.max(25, Math.round(sum));
}

export interface WorkshopOperationDescriptor {
  id: string;
  phaseCategory: 1 | 2 | 3;
  phaseName: string;
  title: string;
  detailedProcedure: string;
  tools: string;
  productsRecommended: string[];
  safetyWarnings?: string;
  reversibilityNote?: string;
}

export const WORKSHOP_OPERATIONS_CATALOG: Record<string, WorkshopOperationDescriptor> = {
  pulizia: {
    id: 'pulizia',
    phaseCategory: 1,
    phaseName: 'Sanejament, desinsectació i consolidació estructural',
    title: 'Neteja profunda i desgreixat de la superfície',
    detailedProcedure: 'Eliminació de greixos, pols acumulada i ceres velles amb sabó de pH neutre o essència mineral suau, utilitzant un pinzell de cerda suau i baieta de microfibra lleugerament humitejada (mai xopa) per no aixecar les fibres de la fusta.',
    tools: "Brotxa suau d'ebenista, baietes de microfibra, raspall de cerdes fines de niló",
    productsRecommended: ['Sabó neutre per a ebenisteria', 'White spirit suau / alcohol desnaturalitzat al 50%']
  },
  tarlo: {
    id: 'tarlo',
    phaseCategory: 1,
    phaseName: 'Sanejament, desinsectació i consolidació estructural',
    title: 'Tractament curatiu i preventiu contra el corc (anòbids)',
    detailedProcedure: "Injecció puntual de producte insecticida i fungicida a base de permetrina directament a cada galeria visible mitjançant xeringa amb cànula metàl·lica. Impregnació a brotxa a les zones no vistes i embolcall hermètic amb plàstic durant 21 dies per assegurar l'anòxia i penetració total.",
    tools: 'Xeringues amb agulla dosificadora metàl·lica, brotxa plana, film de polietilè hermètic',
    productsRecommended: ['Tractament anticarcoma a base de permetrina (sense xilè)', 'Cera de segellat'],
    safetyWarnings: 'Utilitzar mascareta amb filtre per a vapors orgànics (A2P3) i guants de nitril en espai ventilat.'
  },
  incastri: {
    id: 'incastri',
    phaseCategory: 1,
    phaseName: 'Sanejament, desinsectació i consolidació estructural',
    title: "Consolidació estructural i re-encolat d'acoblaments",
    detailedProcedure: "Desmuntatge curós de peces i travessers desajustats amb maça de goma. Neteja de restes de cues antigues cristal·litzades amb formó pla sense alterar la fusta sana. Encolat amb adhesiu de màxima resistència i premsat ferm amb serjants i protectors d'angles durant 24 hores.",
    tools: "Serjants d'ebenista, maça de fusta o goma, formons fins, protectors de cantonades",
    productsRecommended: ['Cua blanca de fusta PVA D3 o cua tradicional de conill reversible', 'Cintes de tensió']
  },
  impiallaccio: {
    id: 'impiallaccio',
    phaseCategory: 1,
    phaseName: 'Sanejament, desinsectació i consolidació estructural',
    title: 'Revisió, assentat i reintegració de xapa de fusta',
    detailedProcedure: "Re-adhesió de bombolles i fragments de xapa aixecats mitjançant calor suau (planxa amb drap de cotó) i injecció de cua d'ebenista. Per a pèrdues de xapa, confecció de greixos o pegats en forma de rombe seguint la veta de la fusta original.",
    tools: "Espàtula calenta / planxa de restaurador, bisturí / cúter de precisió, serjants d'ebenisteria",
    productsRecommended: ['Cua reversible per a xapa o PVA D3', 'Làmines de xapa de fusta de la mateixa espècie i gruix']
  },
  ceramica: {
    id: 'ceramica',
    phaseCategory: 1,
    phaseName: 'Sanejament, desinsectació i consolidació estructural',
    title: "Adhesió i consolidació d'elements de ceràmica o terracota",
    detailedProcedure: "Neteja minuciosa de les superfícies de fractura amb acetona. Unió de fragments amb resina epoxi bicomponent transparent de curat lent i retoc estètic de les juntes amb pols mineral pigmentada al to.",
    tools: 'Espàtules de silicona, cinta de subjecció, pinces de precisió',
    productsRecommended: ['Resina epoxídica bicomponent transparent', 'Pigments minerals naturals', 'Acetona pura']
  },
  seduta: {
    id: 'seduta',
    phaseCategory: 1,
    phaseName: 'Sanejament, desinsectació i consolidació estructural',
    title: 'Restauració i reforç del seient entapissat',
    detailedProcedure: "Retirada de xinxetes o grapes velles oxidades. Retensat de les corretges de jute de suport sobre el bastidor. Col·locació de planxa d'escuma d'alta densitat (30 kg/m³) o crina vegetal i tapat final amb tela de tapisseria resistent.",
    tools: 'Desgrapat de tapisser, martell de tapisser, grapadora pneumàtica o manual, tisores de tela',
    productsRecommended: ['Corretja de jute de 60 mm', 'Grapes de tapisseria 10-12 mm', 'Escuma HR 30 kg/m³', 'Tela de cotó/lli']
  },
  sverniciatura: {
    id: 'sverniciatura',
    phaseCategory: 2,
    phaseName: 'Preparació mecànica i reparació de superfícies',
    title: "Decapat d'acabats antics degradats",
    detailedProcedure: "Aplicació de decapant neutre biodegradable lliure de diclorometà. Retirada de vernissos cremats amb espàtula de cantonades arrodonides sense ratllar el suport. Neutralització posterior de la superfície amb alcohol o aigua segons recomanació del fabricant.",
    tools: 'Espàtula de cantell rombe, brotxa resistent a dissolvents, baieta de cotó',
    productsRecommended: ['Decapant ecològic biodegradable en gel', 'Alcohol de neteja per a neutralització'],
    safetyWarnings: 'Treballar en ambient ventilat amb guants resistents a químics.'
  },
  carteggiatura: {
    id: 'carteggiatura',
    phaseCategory: 2,
    phaseName: 'Preparació mecànica i reparació de superfícies',
    title: 'Poliment i anivellament mecànic de la fusta',
    detailedProcedure: 'Lleixat progressiu manual o orbital respectant escrupolosament el sentit de la veta de la fusta (grans 150, 180, 240). Despolsat final a fons amb aspirador i baieta lleugerament humida o "tack cloth" per assegurar una superfície absolutament llisa.',
    tools: 'Tacs de polir de suro, polidora orbital de baixa vibració, baieta atrapapols (tack cloth)',
    productsRecommended: ["Paper de vidre d'òxid d'alumini grans 150/180/240", "Llana d'acer 0000"]
  },
  stuccatura: {
    id: 'stuccatura',
    phaseCategory: 2,
    phaseName: 'Preparació mecànica i reparació de superfícies',
    title: 'Rebliment de faltes, cops i esquerdes amb massilla',
    detailedProcedure: "Aplicació de massilla de fusta bicomponent o massilla a l'aigua pigmentada al to exacte de la fusta circumdant. Retirada de l'excés a ras abans d'endurir i poliment suau posterior un cop sec.",
    tools: "Espàtules japoneses fines d'acer inoxidable, raspador de precisió",
    productsRecommended: ['Massilla de fusta pigmentada', 'Cera dura de retoc tèrmic', 'Pigments al to']
  },
  cassetti: {
    id: 'cassetti',
    phaseCategory: 2,
    phaseName: 'Preparació mecànica i reparació de superfícies',
    title: 'Ajust, anivellament i lubricació de guies de calaixos',
    detailedProcedure: "Revisió de l'escuadrat dels calaixos i desgast dels llistons de guia. Planificació amb garlopí o escatador fi dels punts de fregament. Encerat generós de les guies amb parafina sòlida o sabó sec per aconseguir un lliscament suau i silenciós.",
    tools: 'Garlopí de repassar, tacs de polir, esquadra de precisió',
    productsRecommended: ['Parafina pura sòlida per a guies de fusta', 'Llapis de grafit']
  },
  metalli: {
    id: 'metalli',
    phaseCategory: 2,
    phaseName: 'Preparació mecànica i reparació de superfícies',
    title: 'Desmuntatge, neteja i abrillantat de ferratges i tiradors',
    detailedProcedure: "Desmuntatge curós de tiradors, escuts de pany i frontisses antigues. Desoxidació amb bany suau de sabó desgreixant o netejador específic. Poliment fi amb pasta per a metalls i llana d'acer 0000, mantenint una pàtina d'antiguitat coherent.",
    tools: "Tornavís d'ebenista, raspall de coure fi, drap de cotó per a fregar",
    productsRecommended: ['Pasta abrillantadora per a bronze/llautó', "Llana d'acer 0000", 'Cera microcristal·lina protectora']
  },
  tinta: {
    id: 'tinta',
    phaseCategory: 3,
    phaseName: 'Tint, protecció i acabats finals',
    title: 'Tenyit homogeni i anivellament cromàtic',
    detailedProcedure: "Aplicació d'anilines a l'aigua o nogalina natural amb esponja natural o brotxa ampla. Estesa immediata amb baieta de cotó per evitar taques o sobrecàrregues en els porus de la fusta fins a obtenir el to desitjat.",
    tools: "Esponja natural, brotxa d'espatular, baietes netes de cotó",
    productsRecommended: ["Nogalina natural / tint a l'aigua per a fusta", 'Aigua desmineralitzada']
  },
  ceraolio: {
    id: 'ceraolio',
    phaseCategory: 3,
    phaseName: 'Tint, protecció i acabats finals',
    title: "Nutrició i protecció amb cera d'abelles o oli d'alta penetració",
    detailedProcedure: "Primera mà generosa d'oli de tung o de llinosa bullit per saturar la fibra. Un cop sec (24h), aplicació d'una capa fina de cera d'abelles pura amb carnauba amb monyeca de cotó. Després de 30 minuts, raspallat i poliment amb drap de llana per aconseguir un tacte sedós i setinat.",
    tools: "Brotxa d'oli, monyeca de cotó, raspall de crinera de cavall, drap de llana",
    productsRecommended: ['Oli de tung / de llinosa bullit pur', "Cera d'abelles i carnauba artesanal"]
  },
  gommalacca: {
    id: 'gommalacca',
    phaseCategory: 3,
    phaseName: 'Tint, protecció i acabats finals',
    title: 'Vernissat tradicional a monyeca amb goma laca',
    detailedProcedure: 'Preparació de goma laca descerada dissolta en alcohol desnaturalitzat 96º. Confecció de monyeca de drap de cotó amb cor de llana. Aplicació de passades en vuit ("8") amb gotes puntuals d\'oli de vaselina per lliscament fins a omplir els porus i aconseguir una brillantor de mirall d\'època.',
    tools: 'Monyeca tradicional de cotó i llana, pipeta comptagotes',
    productsRecommended: ['Goma laca rossa o descerada en escates', 'Alcohol desnaturalitzat 96º', 'Oli de vaselina pur per a fregar'],
    reversibilityNote: 'Acabat 100% reversible i tradicional patrimonial.'
  },
  vernice: {
    id: 'vernice',
    phaseCategory: 3,
    phaseName: 'Tint, protecció i acabats finals',
    title: "Protecció superficial amb vernís de poliuretà a l'aigua o laca satinada",
    detailedProcedure: 'Aplicació de dues mans de vernís d\'alta resistència al desgast amb assecat intermedi. Lleixat suau entre capes amb llana 0000 o gra 320 per eliminar repunts i garantir una adherència perfecta i un tacte professional homogeni.',
    tools: 'Brotxa plana de pèl sintètic fi o pistola aerogràfica, llana 0000',
    productsRecommended: ["Vernís de poliuretà a l'aigua setinat", 'Diluent específic']
  },
  decorativo: {
    id: 'decorativo',
    phaseCategory: 3,
    phaseName: 'Tint, protecció i acabats finals',
    title: "Intervenció d'acabat decoratiu / Upcycling personalitzat",
    detailedProcedure: 'Execució de tècnica decorativa seleccionada (decapé estil gustavià, color-block mat contemporani o pàtina envellida controlada). Segellat final amb cera transparent o vernís ultramat protector.',
    tools: "Brotxes rodones d'estampar, esponges marines, tacs de polir fins",
    productsRecommended: ['Pintura a la trena (chalk paint) o esmalt acrílic mat', "Cera fosca d'envellir", 'Vernís protector ultramat']
  },
  oro: {
    id: 'oro',
    phaseCategory: 3,
    phaseName: 'Tint, protecció i acabats finals',
    title: "Daurat tradicional i retoc amb pa d'or",
    detailedProcedure: 'Neteja de la zona i aplicació de capa de mixtió a l\'aigua o al solvent com a mordent. Quan el mixtió està al punt morse (lleugerament enganxós però sense tacar), dipositar la làmina de pa d\'or amb paletina de daurador i brunyir suaument amb cotó hidròfil.',
    tools: "Paletina de daurador, coixí de tallar pa d'or, ganivet de daurador, boles de cotó",
    productsRecommended: ["Làmines de pa d'or fi (o transfer)", "Mixtió a l'aigua de 15 minuts", 'Goma laca clara de fixació']
  }
};

/**
 * Genera fases i passos estructurats directament a partir de les tasques seleccionades pel taller
 */
export function generateUnifiedWorkshopPhases(
  selectedInterventionIds: string[],
  tables: TabelConfig,
  combinedMultiplier: number
): InterventionPhase[] {
  if (!selectedInterventionIds || selectedInterventionIds.length === 0) {
    selectedInterventionIds = ['pulizia', 'carteggiatura', 'stuccatura', 'ceraolio'];
  }

  const phaseGroups: Record<number, { name: string; steps: InterventionStep[] }> = {
    1: { name: 'Sanejament, desinsectació i consolidació estructural', steps: [] },
    2: { name: 'Preparació mecànica i reparació de superfícies', steps: [] },
    3: { name: 'Tint, protecció i acabats finals', steps: [] }
  };

  selectedInterventionIds.forEach((id) => {
    const tableItem = tables.interventi.find((i) => i.id === id);
    const descriptor = WORKSHOP_OPERATIONS_CATALOG[id] || {
      id,
      phaseCategory: 2 as const,
      phaseName: 'Intervenció de taller',
      title: tableItem?.nome || `Intervenció de taller: ${id}`,
      detailedProcedure: `Execució artesanal de l'operació ${tableItem?.nome || id} adaptada a la peça.`,
      tools: "Eines habituals d'ebenisteria i restauració",
      productsRecommended: ["Productes específics d'ebenisteria"]
    };

    const baseHours = tableItem?.ore || 1.0;
    const effectiveHours = Math.round(baseHours * combinedMultiplier * 10) / 10;
    const estimatedMinutes = Math.max(15, Math.round(effectiveHours * 60));

    const step: InterventionStep = {
      id: `step-op-${id}`,
      title: descriptor.title,
      detailedProcedure: descriptor.detailedProcedure,
      tools: descriptor.tools,
      productsRecommended: descriptor.productsRecommended,
      estimatedMinutes,
      safetyWarnings: descriptor.safetyWarnings,
      reversibilityNote: descriptor.reversibilityNote
    };

    const cat = descriptor.phaseCategory;
    if (phaseGroups[cat]) {
      phaseGroups[cat].steps.push(step);
    } else {
      phaseGroups[2].steps.push(step);
    }
  });

  const activePhases: InterventionPhase[] = [];
  let phaseCounter = 1;

  [1, 2, 3].forEach((catNum) => {
    const group = phaseGroups[catNum];
    if (group && group.steps.length > 0) {
      const phaseTotalMinutes = group.steps.reduce((sum, s) => sum + s.estimatedMinutes, 0);
      const phaseHours = Math.round((phaseTotalMinutes / 60) * 10) / 10;
      const phaseCost = Math.round(group.steps.length * 12);

      activePhases.push({
        phaseNumber: phaseCounter++,
        phaseName: group.name,
        estimatedHours: phaseHours,
        estimatedCost: phaseCost,
        steps: group.steps
      });
    }
  });

  return activePhases;
}

