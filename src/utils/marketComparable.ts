import type { ComparableTargetProfile, SecondHandComparable } from '../types/secondHand.ts';

export const MIN_COMPARABLE_SIMILARITY = 65;
export const MIN_SIMILARITY_EVIDENCE_COVERAGE = 55;

export type ComparableFactorName = 'tipologia' | 'materials' | 'estil' | 'cronologia' | 'dimensions' | 'estat_i_restauracio';

export interface ComparableFactor {
  name: ComparableFactorName;
  weight: number;
  score: number | null;
  evidence: string;
}

export interface ComparableSimilarity {
  score: number;
  evidenceCoverage: number;
  threshold: number;
  compatibleTypology: boolean | null;
  scaleMismatch?: boolean;
  accepted: boolean;
  reason: string;
  factors: ComparableFactor[];
}

const TYPE_PATTERNS: Record<string, RegExp> = {
  auxiliary_table: /\b(taula auxiliar|taula de suport|mesa auxiliar|mesita auxiliar|mesa de apoyo|velador|side table|end table|occasional table|table d appoint|bout de canape)\b/,
  sideboard: /\b(aparador|bufet|buffet|sideboard|credenza)\b/,
  coffee_table: /\b(taula de centre|mesa de centro|coffee table)\b/,
  dining_table: /\b(taula de menjador|mesa de comedor|dining table)\b/,
  console_table: /\b(consola|console table)\b/,
  dresser: /\b(calaixera|comoda|cajonera|chest of drawers|dresser|commode|commode a tiroirs)\b/,
  bookcase: /\b(llibreria|estanteria|bookcase|bookshelf|bibliotheque)\b/,
  wardrobe: /\b(armari|armario|wardrobe|armoire)\b/,
  chair: /\b(cadira|silla|chair|butaca|sillon|chaise|fauteuil)\b/,
  desk: /\b(escriptori|escritorio|desk|bureau)\b/,
  bed: /\b(llit|cama|bed|lit)\b/
};

const MATERIAL_GROUPS: Record<string, string[]> = {
  wood: ['fusta', 'madera', 'wood', 'bois'], pine: ['pi', 'pino', 'pine', 'pin'], oak: ['roure', 'roble', 'oak', 'chene'],
  walnut: ['noguera', 'nogal', 'walnut', 'noyer'], mahogany: ['caoba', 'mahogany', 'acajou'], chestnut: ['castanyer', 'castano', 'castaño', 'chestnut', 'chataignier'],
  beech: ['faig', 'haya', 'beech', 'hetre'], teak: ['teca', 'teak'], iron: ['ferro', 'hierro', 'iron', 'fer'], brass: ['llauto', 'laton', 'brass', 'laiton'],
  marble: ['marbre', 'marmol', 'marble'], glass: ['vidre', 'cristal', 'glass', 'verre'], wicker: ['vim', 'mimbre', 'wicker', 'osier'],
  stone: ['pedra', 'piedra', 'stone'], ceramic: ['ceramica', 'ceramic']
};

function normalize(value?: string): string {
  return (value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

const CANONICAL_TERMS: Array<[RegExp, string]> = [
  [/\b(taula auxiliar|taula de suport|mesa auxiliar|mesita auxiliar|mesa de apoyo|velador|side table|end table|occasional table|table d appoint|bout de canape)\b/g, ' auxiliary_table '],
  [/\b(aparador|bufet|buffet|sideboard|credenza)\b/g, ' sideboard '],
  [/\b(taula de centre|mesa de centro|coffee table|table basse)\b/g, ' coffee_table '],
  [/\b(taula de menjador|mesa de comedor|dining table|table a manger)\b/g, ' dining_table '],
  [/\b(consola|console table|console)\b/g, ' console_table '],
  [/\b(calaixera|comoda|cajonera|chest of drawers|dresser|commode|commode a tiroirs)\b/g, ' dresser '],
  [/\b(roure|roble|oak|chene)\b/g, ' oak '], [/\b(noguera|nogal|walnut|noyer)\b/g, ' walnut '],
  [/\b(fusta|madera|wood|bois)\b/g, ' wood '], [/\b(marbre|marmol|marble)\b/g, ' marble '],
  [/\b(modernisme|modernista|modernismo|modernism|art nouveau|jugendstil)\b/g, ' art_nouveau '],
  [/\b(barroc|barroco|baroque)\b/g, ' baroque '], [/\b(neoclassic|neoclasico|neoclassique|neoclassicisme|neoclassical)\b/g, ' neoclassical '],
  [/\b(mid century|medi segle|mediados de siglo)\b/g, ' mid_century '],
  [/\b(restaurat|restaurado|restored|restaure)\b/g, ' restored '],
  [/\b(sense restaurar|sin restaurar|to restore|needs restoration|a restaurer)\b/g, ' unrestored '],
  [/\b(segles|siglos|century|siecle)\s*(xviii|18|xix|19|xx|20|xxi|21)\b/g, ' century_$2 '],
  [/\b(xviii|18)(?:e|eme)?\s*(century|siecle|segle|siglo)?\b/g, ' century_18 '],
  [/\b(xix|19)(?:e|eme)?\s*(century|siecle|segle|siglo)?\b/g, ' century_19 '],
  [/\b(xx|20)(?:e|eme)?\s*(century|siecle|segle|siglo)?\b/g, ' century_20 ']
];

export function normalizeComparableText(value?: string): string {
  let text = ` ${normalize(value)} `;
  for (const [pattern, replacement] of CANONICAL_TERMS) text = text.replace(pattern, replacement);
  return text.replace(/\b(de|del|d|la|el|les|els|amb|en|con|de|la|el|los|las|en|con|para|de|the|of|with|in|a|le|la|les|des|du|avec|en|pour)\b/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

export function detectComparableLanguage(value?: string): string {
  const text = normalize(value);
  if (!text) return 'unknown';
  const counts: Record<string, number> = {
    ca: (text.match(/\b(taula|fusta|de|amb|per|moble)\b/g) || []).length,
    es: (text.match(/\b(mesa|madera|con|para|mueble|sin)\b/g) || []).length,
    en: (text.match(/\b(table|wood|with|for|furniture|side)\b/g) || []).length,
    fr: (text.match(/\b(bois|avec|pour|meuble|commode|chene|noyer|siecle|restaure|appoint|table basse|chaise|fauteuil|bureau|armoire|bibliotheque|lit)\b/g) || []).length
  };
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return sorted[0][1] > 0 && sorted[0][1] > sorted[1][1] ? sorted[0][0] : 'unknown';
}

function detectTypology(value?: string): string | null {
  const text = normalize(value);
  for (const [typology, pattern] of Object.entries(TYPE_PATTERNS)) {
    if (pattern.test(text)) return typology;
  }
  return null;
}

export function canonicalizeTypology(value?: string): string | null {
  return detectTypology(value);
}

function materialSet(value?: string): Set<string> {
  const text = ` ${normalize(value)} `;
  return new Set(Object.entries(MATERIAL_GROUPS)
    .filter(([, aliases]) => aliases.some((alias) => new RegExp(`\\b${normalize(alias)}\\b`).test(text)))
    .map(([material]) => material));
}

function tokenSet(value?: string): Set<string> {
  return new Set(normalize(value).split(/\s+/).filter((word) => word.length > 2));
}

function compareText(target?: string, candidate?: string): number | null {
  const a = new Set(normalizeComparableText(target).split(/\s+/).filter((word) => word.length > 2));
  const b = new Set(normalizeComparableText(candidate).split(/\s+/).filter((word) => word.length > 2));
  if (!a.size || !b.size) return null;
  const overlap = [...a].filter((token) => b.has(token)).length;
  // A plain-text description with no matching style/period terms is missing
  // evidence, not proof that the attribute conflicts with the target.
  if (overlap === 0) return null;
  return Math.round(100 * overlap / Math.max(a.size, b.size));
}

function extractDimensions(value?: string): number[] {
  if (!value) return [];
  const match = value.match(/(?:^|\s)(\d{2,3}(?:[.,]\d+)?)\s*[x×]\s*(\d{2,3}(?:[.,]\d+)?)\s*[x×]\s*(\d{2,3}(?:[.,]\d+)?)/i);
  return match ? match.slice(1, 4).map((part) => Number(part.replace(',', '.'))) : [];
}

function compareDimensions(target?: string, candidate?: string): number | null {
  const a = extractDimensions(target);
  const b = extractDimensions(candidate);
  if (a.length !== 3 || b.length !== 3) return null;
  const avgRelativeDifference = a.reduce((sum, value, index) => sum + Math.abs(value - b[index]) / Math.max(value, b[index]), 0) / 3;
  return Math.max(0, Math.round(100 - avgRelativeDifference * 200));
}

function conditionGroup(value?: string): 'raw' | 'restored' | 'other' | null {
  const text = normalize(value);
  if (!text) return null;
  if (/\b(para restaurar|por restaurar|sin restaurar|en brut|sense restaurar|to restore|needs restoration)\b/.test(text)) return 'raw';
  if (/\b(restaurat|restaurado|restored|upcycl|chalk paint|pintat|pintado|renovat|renovado)\b/.test(text)) return 'restored';
  return 'other';
}

export function scoreComparable(
  target: ComparableTargetProfile,
  item: Pick<SecondHandComparable, 'title' | 'description' | 'conditionCategory' | 'conditionLabel' | 'style' | 'period' | 'materials' | 'dimensions'>
): ComparableSimilarity {
  const targetTypology = detectTypology(`${target.typology || ''} ${target.name || ''}`);
  const candidateText = `${item.title || ''} ${item.description || ''}`;
  const candidateTypology = detectTypology(candidateText);
  const targetText = `${target.typology || ''} ${target.name || ''} ${target.dimensions || ''}`;
  const scalePattern = /\b(miniature|miniatures|miniatur|miniatura|miniaturas|miniatura|dollhouse|doll house|casa de munecas|casa de nines|casa de munecas|escala\s*1\s*[:/]\s*\d+|scale\s*1\s*[:/]\s*\d+|diorama|toy furniture|mueble(?:s)? de juguete|moble(?:s)? de joguina)\b/i;
  const scaleMismatch = scalePattern.test(candidateText) && !scalePattern.test(targetText);
  const detectedTypologyMatch = targetTypology && candidateTypology ? targetTypology === candidateTypology : null;
  const compatibleTypology = scaleMismatch ? false : detectedTypologyMatch;
  const targetMaterials = materialSet(target.materials);
  const candidateMaterials = materialSet(`${item.materials || ''} ${candidateText}`);
  let materialScore: number | null = null;
  if (targetMaterials.size && candidateMaterials.size) {
    const matching = [...targetMaterials].filter((material) => candidateMaterials.has(material)).length;
    materialScore = Math.round((matching / Math.max(targetMaterials.size, candidateMaterials.size)) * 100);
  }

  const targetCondition = conditionGroup(`${target.condition || ''} ${target.restoration || ''}`);
  const candidateCondition = conditionGroup(`${item.conditionLabel || ''} ${item.description || ''}`) || (item.conditionCategory === 'raw' || item.conditionCategory === 'upcycled' ? item.conditionCategory === 'raw' ? 'raw' : 'restored' : null);
  const conditionScore = targetCondition && candidateCondition
    ? targetCondition === candidateCondition ? 100 : (targetCondition === 'other' || candidateCondition === 'other') ? 50 : 0
    : null;

  const factors: ComparableFactor[] = [
    { name: 'tipologia', weight: 40, score: compatibleTypology === null ? null : compatibleTypology ? 100 : 0,
      evidence: scaleMismatch ? 'L’anunci descriu una miniatura, una peça de casa de nines o un objecte a escala.' : `Tipus detectat: peça=${targetTypology || 'no identificat'}, anunci=${candidateTypology || 'no identificat'}.` },
    { name: 'materials', weight: 20, score: materialScore, evidence: `Materials coincidents: ${[...targetMaterials].filter((material) => candidateMaterials.has(material)).join(', ') || 'cap dada coincident identificada'}.` },
    { name: 'estil', weight: 15, score: compareText(target.style, item.style || candidateText), evidence: `Estil comparat amb les dades disponibles.` },
    { name: 'cronologia', weight: 10, score: compareText(target.period, item.period || candidateText), evidence: `Cronologia comparada amb les dades disponibles.` },
    { name: 'dimensions', weight: 5, score: compareDimensions(target.dimensions, item.dimensions || item.description), evidence: `Dimensions: peça=${target.dimensions || 'no disponibles'}, anunci=${item.dimensions || 'no disponibles'}.` },
    { name: 'estat_i_restauracio', weight: 10, score: conditionScore, evidence: `Estat: peça=${targetCondition || 'no identificat'}, anunci=${candidateCondition || 'no identificat'}.` }
  ];

  const knownFactors = factors.filter((factor) => factor.score !== null);
  const evidenceCoverage = knownFactors.reduce((sum, factor) => sum + factor.weight, 0);
  const score = evidenceCoverage
    ? Math.round(knownFactors.reduce((sum, factor) => sum + factor.weight * (factor.score || 0), 0) / evidenceCoverage)
    : 0;
  const accepted = compatibleTypology === true && score >= MIN_COMPARABLE_SIMILARITY && evidenceCoverage >= MIN_SIMILARITY_EVIDENCE_COVERAGE;
  const reason = scaleMismatch
    ? 'Exclòs: l’anunci és una miniatura o un moble a escala, no un moble de mida real.'
    : compatibleTypology === false
    ? `Descartat: tipologia funcional diferent (${targetTypology} vs ${candidateTypology}).`
    : compatibleTypology !== true
      ? 'Descartat: no s’ha pogut confirmar que l’anunci sigui de la mateixa tipologia funcional.'
      : accepted
        ? `Acceptat: similitud ${score}/100, evidència ${evidenceCoverage}%, llindar ${MIN_COMPARABLE_SIMILARITY}.`
        : `Descartat: similitud ${score}/100 o evidència ${evidenceCoverage}% inferior al mínim requerit.`;

  return { score, evidenceCoverage, threshold: MIN_COMPARABLE_SIMILARITY, compatibleTypology, scaleMismatch, accepted, reason, factors };
}
