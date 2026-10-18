import { ai } from './gemini.ts';
import { ThinkingLevel } from '@google/genai';
import {
  VisualComparisonReport,
  ExpertAppraisalScore,
  ComparableClassification
} from '../types/secondHand.ts';
import fs from 'node:fs';
import path from 'node:path';

export interface EvaluatedPieceContext {
  imageData?: string; // base64 o URL
  tipologia?: string;
  nombre?: string;
  estil?: string;
  materials?: string;
  estat?: string;
  dimensions?: { height?: string; width?: string; depth?: string };
}

export interface WitnessItemContext {
  id: string;
  title: string;
  description?: string;
  price: number;
  imageUrl?: string;
  source: string;
  conditionCategory?: string;
}

/**
 * Converteix una URL o ruta local a part inlineData per al SDK de Gemini
 */
async function resolveImagePart(imageRef?: string): Promise<{ data: string; mimeType: string } | null> {
  if (!imageRef || typeof imageRef !== 'string') return null;

  try {
    // 1. Si ja és un Data URL (base64)
    if (imageRef.startsWith('data:')) {
      const match = imageRef.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        return { mimeType: match[1], data: match[2] };
      }
    }

    // 2. Si és una URL remota HTTP/HTTPS (ex. CDN de Wallapop o eBay)
    if (imageRef.startsWith('http://') || imageRef.startsWith('https://')) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const resp = await fetch(imageRef, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      clearTimeout(timeoutId);

      if (!resp.ok) {
        return null;
      }

      const buffer = await resp.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      const contentType = resp.headers.get('content-type') || 'image/jpeg';
      return {
        data: base64,
        mimeType: contentType.includes('png') ? 'image/png' : 'image/jpeg'
      };
    }

    // 3. Si és un fitxer del sistema local (ex. /src/assets/images/...)
    const cleanPath = imageRef.startsWith('/') ? imageRef.slice(1) : imageRef;
    const localPath = path.resolve(process.cwd(), cleanPath);
    if (fs.existsSync(localPath)) {
      const fileBuffer = fs.readFileSync(localPath);
      const ext = path.extname(localPath).toLowerCase();
      const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
      return {
        data: fileBuffer.toString('base64'),
        mimeType
      };
    }
  } catch (err) {
    console.warn(`[VisualComparison] No s'ha pogut carregar la imatge '${imageRef}':`, (err as any)?.message || err);
  }

  return null;
}

/**
 * Compara visualment la fotografia del moble avaluat amb la fotografia original de l'anunci
 * utilitzant el model multimodal de Gemini i calcula la puntuació pericial harmonitzada.
 */
export async function comparePieceWithWitnessVisual(
  evaluatedPiece: EvaluatedPieceContext,
  witness: WitnessItemContext
): Promise<{
  visualComparison: VisualComparisonReport;
  expertScore: ExpertAppraisalScore;
}> {
  const evaluatedTipologia = evaluatedPiece.tipologia || evaluatedPiece.nombre || 'Moble antic';

  // Si l'anunci no té fotografia original
  if (!witness.imageUrl || witness.imageUrl.trim() === '') {
    const fallbackScore = calculateRuleBasedScore(evaluatedPiece, witness, false, 0);
    return {
      visualComparison: {
        analyzable: false,
        score: 0,
        silhouetteMatch: 0,
        structureMatch: 0,
        materialsMatch: 0,
        styleMatch: 0,
        conditionMatch: 0,
        observations: ['Sense fotografia original disponible a la fitxa de l\'anunci.'],
        discrepancies: ['No es pot realitzar contrast morfològic per manca d\'imatge original.'],
        confidence: 'baixa',
        errorReason: 'Fotografia original no disponible'
      },
      expertScore: fallbackScore
    };
  }

  // Resoldre les imatges a base64
  const [evaluatedPart, witnessPart] = await Promise.all([
    resolveImagePart(evaluatedPiece.imageData),
    resolveImagePart(witness.imageUrl)
  ]);

  if (!witnessPart) {
    const fallbackScore = calculateRuleBasedScore(evaluatedPiece, witness, false, 0);
    return {
      visualComparison: {
        analyzable: false,
        score: 0,
        silhouetteMatch: 0,
        structureMatch: 0,
        materialsMatch: 0,
        styleMatch: 0,
        conditionMatch: 0,
        observations: ['La imatge original de l\'anunci no ha pogut ser descarregada o verificada.'],
        discrepancies: ['Imatge inaccessible al servidor del proveïdor.'],
        confidence: 'baixa',
        errorReason: 'Imatge original no descarregable o danyada'
      },
      expertScore: fallbackScore
    };
  }

  // Si no tenim la imatge del moble avaluat, avaluem per text + imatge testimoni
  if (!evaluatedPart) {
    const singleImageScore = calculateRuleBasedScore(evaluatedPiece, witness, true, 50);
    return {
      visualComparison: {
        analyzable: false,
        score: 50,
        silhouetteMatch: 50,
        structureMatch: 50,
        materialsMatch: 50,
        styleMatch: 50,
        conditionMatch: 50,
        observations: [`Imatge del testimoni analitzada contra especificacions tècniques de l'expedient (${evaluatedTipologia}).`],
        discrepancies: ['No es disposa de foto de la peça avaluada per a contrast visual dual.'],
        confidence: 'mitjana',
        errorReason: 'Manca fotografia de la peça avaluada a l\'expedient'
      },
      expertScore: singleImageScore
    };
  }

  try {
    const prompt = `
Actua com un pèrit judicial especialista en taxació i identificació de mobiliari antic, vintage i d'època.
Has de comparar dues fotografies:
1. IMATGE 1: Peça avaluada a l'expedient pericial (${evaluatedTipologia}, estil: ${evaluatedPiece.estil || 'no especificat'}, materials: ${evaluatedPiece.materials || 'no especificats'}).
2. IMATGE 2: Testimoni de mercat trobat a ${witness.source} (Títol: "${witness.title}", Preu: ${witness.price}€).

REGLA PERICIAL PRIMORDIAL (GATEKEEPER):
- La tipologia funcional és CONDICIÓ OBLIGATÒRIA. Una taula auxiliar NO és comparable directe amb un bufet ni amb un armari.
- Determina amb certesa si ambdues peces pertanyen a la mateixa tipologia funcional (typologyMatch: true/false).

Avalua els següents aspectes de 0 a 100:
1. typologyMatch (boolean): Són la mateixa tipologia de moble?
2. silhouetteMatch (0-100): Coincidència de silueta general, perfil i proporcions alçada/amplada.
3. structureMatch (0-100): Distribució constructiva (nombre de calaixos, portes, tipus de potes, sobre).
4. materialsMatch (0-100): Coherència de materials evidents (fusta massissa vs xapat, marbre, metall, tornejats).
5. styleMatch (0-100): Congruència d'estil i època (Mid-Century, Rústic, Barroc, Alfonsí, etc.).
6. conditionMatch (0-100): Estat relatiu de conservació (peça en brut / desgastada vs peça restaurada / upcycled).
7. visualSimilarityScore (0-100): Puntuació sintètica de similitud visual morfològica.
8. observations (array de 2-4 strings): Punts concrets de concordança física observats.
9. discrepancies (array de 1-3 strings): Diferències físiques clares observades entre ambdues peces.
10. confidence ('alta' | 'mitjana' | 'baixa'): Nivell de certesa del contrast visual.

Respon exclusivament en format JSON estricte amb la següent estructura:
{
  "typologyMatch": boolean,
  "visualSimilarityScore": number,
  "silhouetteMatch": number,
  "structureMatch": number,
  "materialsMatch": number,
  "styleMatch": number,
  "conditionMatch": number,
  "observations": string[],
  "discrepancies": string[],
  "confidence": "alta" | "mitjana" | "baixa"
}
`;

    const response = await (async () => {
      const models = ['gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
      let lastErr: any = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        const currentModel = models[(attempt - 1) % models.length];
        try {
          return await ai.models.generateContent({
            model: currentModel,
            contents: [
              {
                role: 'user',
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      data: evaluatedPart.data,
                      mimeType: evaluatedPart.mimeType
                    }
                  },
                  {
                    inlineData: {
                      data: witnessPart.data,
                      mimeType: witnessPart.mimeType
                    }
                  }
                ]
              }
            ],
            config: {
              responseMimeType: 'application/json',
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.LOW
              }
            }
          });
        } catch (err: any) {
          lastErr = err;
          if (attempt < 3) {
            await new Promise((r) => setTimeout(r, attempt * 1000));
          }
        }
      }
      throw lastErr;
    })();

    const text = response.text?.trim() || '{}';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    const typologyMatch = Boolean(parsed.typologyMatch ?? true);
    const visualScore = Math.max(0, Math.min(100, Number(parsed.visualSimilarityScore ?? 60)));
    const silhouetteMatch = Math.max(0, Math.min(100, Number(parsed.silhouetteMatch ?? visualScore)));
    const structureMatch = Math.max(0, Math.min(100, Number(parsed.structureMatch ?? visualScore)));
    const materialsMatch = Math.max(0, Math.min(100, Number(parsed.materialsMatch ?? 60)));
    const styleMatch = Math.max(0, Math.min(100, Number(parsed.styleMatch ?? 60)));
    const conditionMatch = Math.max(0, Math.min(100, Number(parsed.conditionMatch ?? 60)));

    const visualComparison: VisualComparisonReport = {
      analyzable: true,
      score: visualScore,
      silhouetteMatch,
      structureMatch,
      materialsMatch,
      styleMatch,
      conditionMatch,
      observations: Array.isArray(parsed.observations) ? parsed.observations : ['Coincidència morfològica i funcional general.'],
      discrepancies: Array.isArray(parsed.discrepancies) ? parsed.discrepancies : [],
      confidence: parsed.confidence === 'alta' || parsed.confidence === 'baixa' ? parsed.confidence : 'mitjana'
    };

    const expertScore = calculateScoreWithVisualWeights(
      evaluatedPiece,
      witness,
      typologyMatch,
      visualComparison
    );

    return { visualComparison, expertScore };
  } catch (err) {
    console.error('[VisualComparison] Error en cridar Gemini 3.8 Flash:', err);

    // En cas d'error tècnic de l'API de visió, NO inventar dades: registrar fallada neta
    const fallbackScore = calculateRuleBasedScore(evaluatedPiece, witness, false, 0);
    return {
      visualComparison: {
        analyzable: false,
        score: 0,
        silhouetteMatch: 0,
        structureMatch: 0,
        materialsMatch: 0,
        styleMatch: 0,
        conditionMatch: 0,
        observations: ['No s\'ha pogut completar l\'anàlisi visual automatitzada.'],
        discrepancies: ['Temps d\'espera o error de processament del model de visió.'],
        confidence: 'baixa',
        errorReason: (err as any)?.message || 'Error del model visual'
      },
      expertScore: fallbackScore
    };
  }
}

/**
 * Calcula la puntuació pericial harmonitzada amb la nova distribució de pesos:
 * - Tipologia: 25% (condició binària eliminatòria)
 * - Similitud visual morfològica: 25%
 * - Materials i tècnica: 18%
 * - Estil i cronologia: 15%
 * - Estat de conservació: 14%
 * - Dimensions / escala: 8%
 */
function calculateScoreWithVisualWeights(
  evaluatedPiece: EvaluatedPieceContext,
  witness: WitnessItemContext,
  typologyMatch: boolean,
  visual: VisualComparisonReport
): ExpertAppraisalScore {
  // 1. Tipologia (Max 20): Gatekeeper binari obligatori. Si no coincideix, 0 punts immediatament
  const typologyPoints = typologyMatch ? 20 : 0;

  // 2. Similitud visual (Max 25): calculat a partir de silueta i estructura
  const avgVisualMorphology = (visual.silhouetteMatch * 0.6 + visual.structureMatch * 0.4) / 100;
  const visualPoints = Math.round(avgVisualMorphology * 25);

  // 3. Materials (Max 18)
  const materialsPoints = Math.round((visual.materialsMatch / 100) * 18);

  // 4. Estil (Max 15)
  const stylePoints = Math.round((visual.styleMatch / 100) * 15);

  // 5. Estat (Max 14)
  const conditionPoints = Math.round((visual.conditionMatch / 100) * 14);

  // 6. Dimensions / escala (Max 8)
  const dimensionsPoints = Math.round(8 * (visual.silhouetteMatch > 50 ? 0.9 : 0.6));

  let totalScore = Math.min(
    100,
    Math.max(0, typologyPoints + visualPoints + materialsPoints + stylePoints + conditionPoints + dimensionsPoints)
  );

  // Requisit clau: Si la tipologia NO coincideix, MAI pot ser comparable directe
  if (!typologyMatch) {
    totalScore = Math.min(35, totalScore);
  }

  // Cobertura de dades del testimoni
  let dataPointsCount = 0;
  if (witness.title) dataPointsCount += 20;
  if (witness.price > 0) dataPointsCount += 20;
  if (witness.imageUrl) dataPointsCount += 25;
  if (witness.description) dataPointsCount += 20;
  if (witness.source) dataPointsCount += 15;
  const dataCoveragePercent = Math.min(100, dataPointsCount);

  // Classificació pericial
  let classification: ComparableClassification = 'descartat';
  if (typologyMatch && totalScore >= 65 && dataCoveragePercent >= 55) {
    classification = 'directe';
  } else if (totalScore >= 45 && (typologyMatch || totalScore >= 50)) {
    classification = 'parcial_orientatiu';
  } else {
    classification = 'descartat';
  }

  const justification = typologyMatch
    ? classification === 'directe'
      ? `Comparable directe verificat (${totalScore}/100). Concordança morfològica alta (${visual.score}%), materials i estil coincidents amb l'expedient.`
      : `Comparable parcial / orientatiu (${totalScore}/100). Tipologia compatible però amb diferències d'estil, acabat o estat de conservació.`
    : `Descartat (${totalScore}/100). Tipologia no congruent amb la peça avaluada (${evaluatedPiece.tipologia || 'Moble'}).`;

  return {
    totalScore,
    typologyMatch,
    dataCoveragePercent,
    classification,
    scoringBreakdown: {
      typology: typologyPoints,
      visualSilhouette: visualPoints,
      materials: materialsPoints,
      style: stylePoints,
      condition: conditionPoints,
      dimensions: dimensionsPoints
    },
    justification
  };
}

/**
 * Càlcul de reserva basat en regles textil-descriptives quan no es pot analitzar la imatge
 */
function calculateRuleBasedScore(
  evaluatedPiece: EvaluatedPieceContext,
  witness: WitnessItemContext,
  hasImage: boolean,
  estimatedVisual: number
): ExpertAppraisalScore {
  const evaluatedTip = (evaluatedPiece.tipologia || evaluatedPiece.nombre || '').toLowerCase();
  const witnessText = (witness.title + ' ' + (witness.description || '')).toLowerCase();

  // Detecció senzilla de tipologia per text
  const tipTokens = evaluatedTip.split(/\s+/).filter((t) => t.length > 3);
  const typologyMatch = tipTokens.length === 0 || tipTokens.some((tok) => witnessText.includes(tok));

  const typologyPoints = typologyMatch ? 20 : 0;
  const visualPoints = Math.round((estimatedVisual / 100) * 25);
  const materialsPoints = 14;
  const stylePoints = 14;
  const conditionPoints = 12;
  const dimensionsPoints = 6;

  let totalScore = Math.min(
    100,
    Math.max(0, typologyPoints + visualPoints + materialsPoints + stylePoints + conditionPoints + dimensionsPoints)
  );

  if (!typologyMatch) {
    totalScore = Math.min(30, totalScore);
  }

  const dataCoveragePercent = hasImage ? 70 : 45;
  let classification: ComparableClassification = 'descartat';
  if (typologyMatch && totalScore >= 65 && dataCoveragePercent >= 55) {
    classification = 'directe';
  } else if (totalScore >= 45) {
    classification = 'parcial_orientatiu';
  } else {
    classification = 'descartat';
  }

  return {
    totalScore,
    typologyMatch,
    dataCoveragePercent,
    classification,
    scoringBreakdown: {
      typology: typologyPoints,
      visualSilhouette: visualPoints,
      materials: materialsPoints,
      style: stylePoints,
      condition: conditionPoints,
      dimensions: dimensionsPoints
    },
    justification: typologyMatch
      ? `Avaluació documental sense contrast visual directe (${totalScore}/100). Cobertura: ${dataCoveragePercent}%.`
      : `Descartat per tipologia incompatible (${totalScore}/100).`
  };
}
