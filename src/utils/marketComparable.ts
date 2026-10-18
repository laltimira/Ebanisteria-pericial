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
  accepted: boolean;
  reason: string;
  factors: ComparableFactor[];
}

const TYPE_PATTERNS: Record<string, RegExp> = {
  auxiliary_table: /\b(taula auxiliar|taula de suport|mesa auxiliar|mesita auxiliar|mesa de apoyo|velador|side table|end table|occasional table)\b/,
  sideboard: /\b(aparador|bufet|buffet|sideboard|credenza)\b/,
  coffee_table: /\b(taula de centre|mesa de centro|coffee table)\b/,
  dining_table: /\b(taula de menjador|mesa de comedor|dining table)\b/,
  console_table: /\b(consola|console table)\b/,
  dresser: /\b(comoda|cajonera|chest of drawers|dresser)\b/,
  bookcase: /\b(llibreria|estanteria|bookcase|bookshelf)\b/,
  wardrobe: /\b(armari|armario|wardrobe)\b/,
  chair: /\b(cadira|silla|chair|butaca|sillon)\b/,
  desk: /\b(escriptori|escritorio|desk)\b/,
  bed: /\b(llit|cama|bed)\b/
};

const MATERIAL_GROUPS: Record<string, string[]> = {
  wood: ['fusta', 'madera', 'wood'], pine: ['pi', 'pino', 'pine'], oak: ['roure', 'roble', 'oak'],
  walnut: ['noguera', 'nogal', 'walnut'], mahogany: ['caoba', 'mahogany'], chestnut: ['castanyer', 'castano', 'castaño', 'chestnut'],
  beech: ['faig', 'haya', 'beech'], teak: ['teca', 'teak'], iron: ['ferro', 'hierro', 'iron'], brass: ['llauto', 'laton', 'brass'],
  marble: ['marbre', 'marmol', 'marble'], glass: ['vidre', 'cristal', 'glass'], wicker: ['vim', 'mimbre', 'wicker'],
  stone: ['pedra', 'piedra', 'stone'], ceramic: ['ceramica', 'ceramic']
};

function normalize(value?: string): string {
  return (value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function detectTypology(value?: string): string | null {
  const text = normalize(value);
  for (const [typology, pattern] of Object.entries(TYPE_PATTERNS)) {
    if (pattern.test(text)) return typology;
  }
  return null;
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
  const a = tokenSet(target);
  const b = tokenSet(candidate);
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
  const compatibleTypology = targetTypology && candidateTypology ? targetTypology === candidateTypology : null;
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
    { name: 'tipologia', weight: 40, score: compatibleTypology === null ? null : compatibleTypology ? 100 : 0, evidence: `Tipus detectat: peça=${targetTypology || 'no identificat'}, anunci=${candidateTypology || 'no identificat'}.` },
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
  const reason = compatibleTypology === false
    ? `Descartat: tipologia funcional diferent (${targetTypology} vs ${candidateTypology}).`
    : compatibleTypology !== true
      ? 'Descartat: no s’ha pogut confirmar que l’anunci sigui de la mateixa tipologia funcional.'
      : accepted
        ? `Acceptat: similitud ${score}/100, evidència ${evidenceCoverage}%, llindar ${MIN_COMPARABLE_SIMILARITY}.`
        : `Descartat: similitud ${score}/100 o evidència ${evidenceCoverage}% inferior al mínim requerit.`;

  return { score, evidenceCoverage, threshold: MIN_COMPARABLE_SIMILARITY, compatibleTypology, accepted, reason, factors };
}
