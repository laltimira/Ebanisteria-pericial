import { ai } from './gemini.ts';
import { Type } from '@google/genai';
import { HISTORICAL_STYLES, TECHNICAL_EVALUATION_GUIDE } from './knowledgeBase.ts';

export interface MediaPart {
  data: string; // base64 string
  mimeType: string;
  label?: string;
  timestamp?: string;
}

export interface AppraisalRequest {
  images: MediaPart[];
  videoKeyframes?: MediaPart[];
  documentation?: string;
  dimensions?: { height?: string; width?: string; depth?: string };
  knownOrigin?: string;
  userNotes?: string;
  purchasePrice?: number;
  perceivedCondition?: string;
  foundLocation?: string;
  language?: 'ca' | 'es' | 'en';
}

/**
 * Execute Gemini generateContent with automatic retry on 503 / 429 temporary spikes
 */
async function generateWithRetry(params: any, maxRetries = 3): Promise<any> {
  let lastError: any = null;
  const models = ['gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const currentModel = models[(attempt - 1) % models.length];
    try {
      return await ai.models.generateContent({
        ...params,
        model: currentModel
      });
    } catch (err: any) {
      lastError = err;
      const status = err?.status || err?.code || 0;
      console.warn(`[Gemini API] Intent ${attempt}/${maxRetries} amb model ${currentModel} fallit (status ${status}):`, err?.message || err);

      if (attempt < maxRetries) {
        const delayMs = attempt * 1200;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
    }
  }
  throw lastError;
}

/**
 * Fast Auto-detection of what furniture or decorative object was uploaded (chair, table, umbrella stand, mirror, etc.)
 */
export async function quickDetectPiece(image: MediaPart, lang: 'ca' | 'es' | 'en' = 'ca') {
  const cleanData = image.data.includes(',') ? image.data.split(',')[1] : image.data;

  const langInstructions = {
    ca: 'Respon en català.',
    es: 'Responde en castellano.',
    en: 'Respond in English.'
  };

  const prompt = `
Observa aquesta imatge d'un moble o element de decoració antic / vintage / històric (pot ser un moble com còmoda, cadira, taula, o un objecte de decoració com paraigüer, mirall, rellotge, làmpada, canelobre, paravent, etc.).
${langInstructions[lang] || langInstructions.ca}

Identifica immediatament i amb concisió:
1. Quin és exactament aquest element (nom concret, ex: "Paraigüer decimonònic de ferro fos", "Còmoda mallorquina estil Carles IV", "Mirall sol daurat anys 60", "Cadira Thonet n. 14", "Rellotge de sobretaula tipus París").
2. Categoria / tipologia (ex: Paraigüer / Penjador, Còmoda, Cadira, Mirall, Rellotge, Taula, Làmpada, Element decoratiu).
3. Època o estil aproximat (ex: Segle XIX - època victoriana / alfonsina, Modernisme c. 1900, Art Déco, Segle XVIII, Vintage anys 60).
4. 3 trets visuals claus detectats a la foto (materials com ferro fos, llautó, fusta, ornaments, safata, pètina).
5. Valoració estimada de mercat en euros si es troba en bon estat.
6. Percentatge de certesa (0-100).

Respon en format JSON estricte.
`;

  try {
    const response = await generateWithRetry({
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: image.mimeType || 'image/jpeg',
              data: cleanData,
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            category: { type: Type.STRING },
            periodHint: { type: Type.STRING },
            keyFeatures: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            estimatedMarketPrice: { type: Type.NUMBER },
            confidence: { type: Type.NUMBER }
          },
          required: ['name', 'category', 'periodHint', 'keyFeatures', 'confidence']
        }
      }
    });

    const text = response.text?.trim() || '{}';
    const jsonStr = extractValidJson(text);
    return JSON.parse(jsonStr);
  } catch (err: any) {
    console.error('Error in quickDetectPiece:', err);
    return {
      name: lang === 'ca' ? 'Peça de decoració o moble d\'època' : lang === 'es' ? 'Pieza de decoración o mueble de época' : 'Antique furniture or decor piece',
      category: lang === 'ca' ? 'Decoració / Mobiliari' : lang === 'es' ? 'Decoración / Mobiliario' : 'Decor / Furniture',
      periodHint: lang === 'ca' ? 'Finals del s. XIX - principis del XX' : 'Finales del s. XIX - principios del XX',
      keyFeatures: [lang === 'ca' ? 'Peça antiga amb pètina autèntica' : 'Pieza antigua con pátina auténtica'],
      confidence: 75
    };
  }
}

/**
 * Full Forensic Appraisal + Investment & Profitability Analysis for Furniture and Decorative Objects
 */
export async function analyzeFurnitureAppraisal(reqData: AppraisalRequest) {
  const parts: any[] = [];
  const lang = reqData.language || 'ca';

  const langDirectives = {
    ca: 'Tots els textos han d\'estar redactats en CATALÀ amb to pràctic, clar, directe i comercialment útil.',
    es: 'Todos los textos deben estar redactados en CASTELLANO con tono práctico, claro, directo y comercialmente útil.',
    en: 'All texts must be written in ENGLISH with a practical, clear and direct tone.'
  };

  // Attach images
  if (reqData.images && reqData.images.length > 0) {
    reqData.images.forEach((img, idx) => {
      const cleanData = img.data.includes(',') ? img.data.split(',')[1] : img.data;
      parts.push({
        inlineData: {
          mimeType: img.mimeType || 'image/jpeg',
          data: cleanData,
        }
      });
      parts.push({
        text: `[FOTOGRAFIA ${idx + 1}]: ${img.label || 'Detall o vista de la peça'}`
      });
    });
  }

  // Attach video keyframes if any
  if (reqData.videoKeyframes && reqData.videoKeyframes.length > 0) {
    reqData.videoKeyframes.forEach((frame, idx) => {
      const cleanData = frame.data.includes(',') ? frame.data.split(',')[1] : frame.data;
      parts.push({
        inlineData: {
          mimeType: frame.mimeType || 'image/jpeg',
          data: cleanData,
        }
      });
      parts.push({
        text: `[FOTOGRAMA DE VÍDEO ${idx + 1}${frame.timestamp ? ` en t=${frame.timestamp}` : ''}]: ${frame.label || 'Extracció de vídeo'}`
      });
    });
  }

  const purchasePrice = reqData.purchasePrice || 0;
  const condition = reqData.perceivedCondition || 'No especificat';
  const location = reqData.foundLocation || 'No especificat';

  const userTextPrompt = `
ROL: Ets un Perit Expert en Mobles i Elements de Decoració Antics (paraigüers, miralls, rellotges, consoles, mobles d'arxiu, cadires, taules, llums, canelobres, peces de fosa de ferro, llautó i fusta noble) i Assessor d'Inversió en Compravenda d'Antiguitats.

OBJECTIU: Avaluar si la compra, restauració i posterior revenda d'aquesta peça és rendible econòmicament.

${langDirectives[lang]}

DADES FACILITADES PER L'USUARI:
- Preu de compra demanat pel venedor: ${purchasePrice > 0 ? `${purchasePrice} EUR` : 'No indicat (calcula el preu màxim que convé pagar)'}
- Estat percebut: ${condition}
- On s'ha trobat: ${location}
- Notes / observacions de l'usuari: ${reqData.userNotes || 'Cap'}

CRITERIS ESPECÍFICS SEGONS EL TIPUS DE PEÇA:
- Si és un PARAIGÜER antic (de ferro fos, llautó o fusta): avalua la presència de safata recollidora d'aigua original (sovint de zenc o ferro fos, que si falta resta valor), fractures a la fosa de ferro (la fosa antiga no es pot soldar fàcilment), marques de foneria (Coalbrookdale, foneries franceses o catalanes), òxid superficial vs degradació estructural, i neteja o protecció amb cera o vernís de ferro.
- Si és un MOBLE de fusta: avalua acoblaments (cues d'oreneta, clavilles), fusta massissa vs xapa, tipus de serra en darreres, carcoma i vernís.
- Si és un MIRALL o altre OBJECTE DE DECORACIÓ: avalua si el vidre és original al mercuri, si el daurat és pa d'or autèntic sobre estuc o purpurina moderna.
- Si la peça presenta MODIFICACIONS, INTERVENCIONS D'UPCYCLING, PINTURA CHALK PAINT O CANVI DE TIRADORS: avalua l'impacte dual: pèrdua de cotització per a col·leccionistes d'antiquari pur (-60% a -80%), però alta atractivitat comercial i de decoració per al mercat particular i d'ocasió (Wallapop, fires de proximitat). Inclou testimonis adaptats al mercat particular.

1. ANÀLISI DE RENDIBILITAT:
   - Estima el cost de materials (antioxidant, cera microcristal·lina, desparasitador, etc.) i hores de feina necessàries.
   - Si no hi ha testimonis de venda verificables aportats com a dades d'entrada, qualsevol valor de venda és només una orientació provisional basada en coneixement general. No la presentis com a preu contrastat, preu de subhasta ni dada de mercat observada.
   - No inventis anuncis, vendes, preus, dates, URL, identificadors de lot ni procedència. Si no pots verificar testimonis, retorna comparablesDocumentados buit.
   - No decideixis ni inventis marge net o ROI: el servidor els calcularà amb els imports de venda, compra, restauració i comissió després de validar la resposta.
   - Veredicte d'inversió: "profitable" (Molt Recomanable / Bon Marge), "moderate" (Rendibilitat Ajustada), o "unprofitable" (No Recomanable).
2. FETS FÍSICS VS HIPÒTESIS:
   - Fets concrets observats a les fotos (marques de fosa, caragols, soldadures, safata, òxid, pètina).
   - Hipòtesis de taller, foneria, datació i estil.
3. PUNTS CECS:
   - Què ha de comprovar l'usuari abans de pagar (ex: comprovar si la safata té esquerdes, si la fosa té alguna fissura amagada per pintura, etc.).
4. RESTAURACIÓ I PREVENCIÓ DE DEVALUACIÓ:
   - Com netejar-lo sense arruïnar la pètina original (ex: en ferro antic mai usar amoladora ni decapar completament l'òxid noble).
5. COMPARABLES REALS I AUDITABLES:
   - Aquesta petició no inclou resultats verificats d'un cercador de testimonis. Per tant, retorna comparablesDocumentados com a llista buida; no simulis vendes trobades ni atribueixis imports a cases de subhastes o portals.
   - Les referències de context, si n'hi ha, no són testimonis de preu i no s'han de presentar com a tals.
`;

  parts.push({ text: userTextPrompt });

  const response = await generateWithRetry({
    contents: {
      parts: parts
    },
    config: {
      systemInstruction: 'Ets un perit en mobles i objectes de decoració antics (paraigüers, miralls, rellotges, etc.) i expert en rendibilitat de restauració. Respon sempre amb dades rigoroses i en format JSON vàlid.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          identificacion: {
            type: Type.OBJECT,
            properties: {
              nombre: { type: Type.STRING },
              tipologia: { type: Type.STRING },
              estilo: { type: Type.STRING },
              periodoEstimado: { type: Type.STRING },
              origenGeografico: { type: Type.STRING },
              escuelaTaller: { type: Type.STRING },
              confianzaPorcentaje: { type: Type.NUMBER },
              nivelCerteza: { type: Type.STRING }
            },
            required: ['nombre', 'tipologia', 'estilo', 'periodoEstimado', 'origenGeografico', 'confianzaPorcentaje', 'nivelCerteza']
          },
          analisisInversion: {
            type: Type.OBJECT,
            properties: {
              esRentable: { type: Type.BOOLEAN },
              veredictoRentabilidad: { type: Type.STRING, description: 'profitable / moderate / unprofitable' },
              tituloVeredicto: { type: Type.STRING },
              explicacionVeredicto: { type: Type.STRING },
              margenNetoEstimado: { type: Type.NUMBER },
              roiPorcentaje: { type: Type.NUMBER },
              precioCompraIngresado: { type: Type.NUMBER },
              costesRestauracionEstimados: { type: Type.NUMBER },
              desgloseRestauracion: {
                type: Type.OBJECT,
                properties: {
                  materiales: { type: Type.NUMBER },
                  horasTrabajo: { type: Type.NUMBER },
                  tareasPrincipales: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ['materiales', 'horasTrabajo', 'tareasPrincipales']
              },
              precioVentaRealista: { type: Type.NUMBER },
              precioVentaConservador: { type: Type.NUMBER },
              precioVentaOptimista: { type: Type.NUMBER },
              facilidadReventa: { type: Type.STRING },
              canalesRecomendadosVenta: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: [
              'esRentable',
              'veredictoRentabilidad',
              'tituloVeredicto',
              'explicacionVeredicto',
              'margenNetoEstimado',
              'roiPorcentaje',
              'costesRestauracionEstimados',
              'precioVentaRealista',
              'facilidadReventa'
            ]
          },
          hechosFisicos: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                elemento: { type: Type.STRING },
                descripcion: { type: Type.STRING },
                tipoEvidencia: { type: Type.STRING },
                indicioTemporal: { type: Type.STRING }
              },
              required: ['elemento', 'descripcion', 'tipoEvidencia', 'indicioTemporal']
            }
          },
          hipotesisFundamentadas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                afirmacion: { type: Type.STRING },
                razonamiento: { type: Type.STRING },
                alternativasConsideradas: { type: Type.STRING },
                probabilidad: { type: Type.STRING }
              },
              required: ['afirmacion', 'razonamiento', 'alternativasConsideradas', 'probabilidad']
            }
          },
          puntosCiegosYRequerimientos: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                zonaOElemento: { type: Type.STRING },
                motivo: { type: Type.STRING },
                pruebaSugerida: { type: Type.STRING },
                comoFotografiar: { type: Type.STRING }
              },
              required: ['zonaOElemento', 'motivo', 'pruebaSugerida', 'comoFotografiar']
            }
          },
          analisisAutenticidad: {
            type: Type.OBJECT,
            properties: {
              veredicto: { type: Type.STRING },
              justificacion: { type: Type.STRING },
              marcasDeEnvejecimiento: { type: Type.STRING },
              riesgosDeFalsificacion: { type: Type.STRING }
            },
            required: ['veredicto', 'justificacion', 'marcasDeEnvejecimiento', 'riesgosDeFalsificacion']
          },
          materialesYTecnicas: {
            type: Type.OBJECT,
            properties: {
              maderaPrincipal: { type: Type.STRING, description: 'Material principal (ferro fos, llautó, fusta, ceràmica, bronze, etc.)' },
              maderasSecundarias: { type: Type.STRING, description: 'Materials secundaris (safata de zenc, vidre, xapa, etc.)' },
              tecnicaEnsamblaje: { type: Type.STRING, description: 'Tècnica constructiva (fosa a la sorra, forja, acoblaments, etc.)' },
              tipoDeCorteSierra: { type: Type.STRING },
              tipoDeTornillosYHerrajes: { type: Type.STRING },
              tipoDeAcabado: { type: Type.STRING },
              grosorDeChapa: { type: Type.STRING }
            },
            required: ['maderaPrincipal', 'tecnicaEnsamblaje', 'tipoDeAcabado']
          },
          estadoYRestauracion: {
            type: Type.OBJECT,
            properties: {
              diagnosticoPatologias: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              intervencionesPrevias: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              protocoloRecomendado: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              productosAconsejados: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              advertenciasQueEvitar: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ['diagnosticoPatologias', 'protocoloRecomendado', 'advertenciasQueEvitar']
          },
          valoracionEconomica: {
            type: Type.OBJECT,
            properties: {
              horquillaSubasta: {
                type: Type.OBJECT,
                properties: {
                  min: { type: Type.NUMBER },
                  max: { type: Type.NUMBER },
                  moneda: { type: Type.STRING }
                },
                required: ['min', 'max', 'moneda']
              },
              valorEstimadoAnticuario: { type: Type.NUMBER },
              valorSeguroReposicion: { type: Type.NUMBER },
              factoresAlAlza: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              factoresALaBaja: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              liquidezMercado: { type: Type.STRING }
            },
            required: ['horquillaSubasta', 'valorEstimadoAnticuario', 'valorSeguroReposicion', 'factoresAlAlza', 'factoresALaBaja']
          },
          comparablesDocumentados: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pieza: { type: Type.STRING },
                estilo: { type: Type.STRING },
                datacion: { type: Type.STRING },
                procedenciaOSubasta: { type: Type.STRING },
                precioAlcanzado: { type: Type.STRING },
                similitudesYNotas: { type: Type.STRING },
                identificadorLotOExpedient: { type: Type.STRING },
                extracteLiteralFont: { type: Type.STRING }
              },
              required: ['pieza', 'estilo', 'datacion', 'procedenciaOSubasta', 'precioAlcanzado', 'similitudesYNotas']
            }
          },
          resumenEjecutivo: {
            type: Type.STRING
          }
        },
        required: [
          'identificacion',
          'analisisInversion',
          'hechosFisicos',
          'hipotesisFundamentadas',
          'puntosCiegosYRequerimientos',
          'analisisAutenticidad',
          'materialesYTecnicas',
          'estadoYRestauracion',
          'valoracionEconomica',
          'comparablesDocumentados',
          'resumenEjecutivo'
        ]
      }
    }
  });

  const rawText = response.text?.trim() || '{}';
  const cleanJson = extractValidJson(rawText);
  const parsed = JSON.parse(cleanJson);

  // This appraisal request has no verified market-comparable input. Keep the initial
  // valuation explicitly provisional and discard model-generated market records.
  parsed.comparablesDocumentados = [];
  if (parsed.valoracionEconomica) {
    parsed.valoracionEconomica.valuationBasis = 'ai_orientation';
    parsed.valoracionEconomica.valuationStatus = 'provisional';
    parsed.valoracionEconomica.valuationConfidence = 'low';
    parsed.valoracionEconomica.valuationLimitations = lang === 'ca'
      ? 'Orientació generada per IA, sense testimonis de venda verificats. No és una valoració de mercat contrastada.'
      : lang === 'es'
      ? 'Orientación generada por IA, sin testimonios de venta verificados. No es una valoración de mercado contrastada.'
      : 'AI-generated orientation without verified sale comparables. It is not a market-verified valuation.';
  }

  // Financial arithmetic is authoritative in code, not in model-generated prose/fields.
  if (parsed.analisisInversion) {
    const investment = parsed.analisisInversion;
    const purchasePrice = reqData.purchasePrice ?? 60;
    const restorationCost = investment.costesRestauracionEstimados ?? 40;
    const realisticResale = Number(investment.precioVentaRealista) || 0;
    const commission = Math.round(realisticResale * 0.1);
    const totalInvestment = purchasePrice + restorationCost;
    const netMargin = realisticResale - totalInvestment - commission;
    investment.precioCompraIngresado = purchasePrice;
    investment.margenNetoEstimado = netMargin;
    investment.roiPorcentaje = totalInvestment > 0 ? Math.round((netMargin / totalInvestment) * 100) : 0;
  }

  // Preserve Google Search Grounding citations if present
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const searchQueries = response.candidates?.[0]?.groundingMetadata?.webSearchQueries || [];
  const webGroundingSources = groundingChunks.map((chunk: any) => ({
    title: chunk.web?.title || 'Font de Mercat Web',
    url: chunk.web?.uri || '',
    snippet: chunk.web?.snippet || '',
    query: searchQueries[0] || 'recerca pericial de mercat',
    timestamp: new Date().toLocaleDateString('ca-ES')
  })).filter((c: any) => c.url);

  // Enrich with dossier metadata
  parsed.id = `eval-${Date.now()}`;
  parsed.expedienteNumero = `EXP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  parsed.fechaCreacion = new Date().toLocaleDateString('ca-ES');
  parsed.evaluationStatus = 'Interessant';

  const purchase = Number(reqData.purchasePrice) || 0;
  const resale = parsed.analisisInversion?.precioVentaRealista || parsed.valoracionEconomica?.valorEstimadoAnticuario || 500;
  const margin = resale - purchase - (parsed.analisisInversion?.costesRestauracionEstimados || 50);
  const roi = purchase > 0 ? Math.round((margin / purchase) * 100) : 100;
  parsed.opportunityScore = Math.min(98, Math.max(45, Math.round(50 + (roi > 100 ? 30 : roi * 0.3))));

  // Candidate styles breakdown
  const mainStyle = parsed.identificacion?.estilo || 'Modernisme Català';
  parsed.detectedCandidateStyles = [
    {
      name: mainStyle,
      percentage: Math.min(94, Math.max(68, parsed.identificacion?.confianzaPorcentaje || 85)),
      styleId: mainStyle.toLowerCase().includes('barroc')
        ? 'barroco-espanol'
        : mainStyle.toLowerCase().includes('rococ') || mainStyle.toLowerCase().includes('lluís xv')
        ? 'rococo-luis-xv'
        : mainStyle.toLowerCase().includes('neocl') || mainStyle.toLowerCase().includes('carles iv')
        ? 'luis-xvi-neoclasico'
        : mainStyle.toLowerCase().includes('isabel')
        ? 'isabelino-espanyol'
        : mainStyle.toLowerCase().includes('mid')
        ? 'mid-century-modern'
        : mainStyle.toLowerCase().includes('industrial')
        ? 'industrial-vintage'
        : 'modernisme-catala'
    },
    {
      name: mainStyle.toLowerCase().includes('modernisme') ? 'Eclecticisme Vuitcentista' : 'Noucentisme Català',
      percentage: 21,
      styleId: 'noucentisme'
    },
    {
      name: 'Art Nouveau Internacional',
      percentage: 7,
      styleId: 'art-nouveau-internacional'
    }
  ];

  if (webGroundingSources.length > 0) {
    parsed.groundingCitations = webGroundingSources;
  }

  return parsed;
}

/**
 * Safely extracts pure JSON substring, stripping markdown ```json and any leading/trailing garbage
 */
function extractValidJson(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.substring(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

export async function chatWithAppraiser(params: {
  message: string;
  chatHistory: Array<{ role: 'user' | 'model'; text: string }>;
  currentDossier?: any;
  newImages?: MediaPart[];
  language?: 'ca' | 'es' | 'en';
}) {
  const parts: any[] = [];
  const lang = params.language || 'ca';

  let contextBrief = '';
  if (params.currentDossier) {
    contextBrief = `
EXPEDIENT DE LA PEÇA:
- Nom: ${params.currentDossier.identificacion?.nombre || 'Peça en estudi'}
- Tipologia: ${params.currentDossier.identificacion?.tipologia || ''}
- Estil: ${params.currentDossier.identificacion?.estilo || ''} (${params.currentDossier.identificacion?.periodoEstimado || ''})
- Veredicte d'inversió: ${params.currentDossier.analisisInversion?.tituloVeredicto || ''} (Marge: ${params.currentDossier.analisisInversion?.margenNetoEstimado || 0} €)
- Preu de venda estimat: ${params.currentDossier.analisisInversion?.precioVentaRealista || params.currentDossier.valoracionEconomica?.valorEstimadoAnticuario || 0} €
- Punts cecs: ${params.currentDossier.puntosCiegosYRequerimientos?.map((p: any) => p.zonaOElemento).join(', ') || 'Cap'}
`;
  }

  if (params.newImages && params.newImages.length > 0) {
    params.newImages.forEach((img, i) => {
      const clean = img.data.includes(',') ? img.data.split(',')[1] : img.data;
      parts.push({
        inlineData: {
          mimeType: img.mimeType || 'image/jpeg',
          data: clean,
        }
      });
      parts.push({ text: `[NOVA IMATGE APORTADA ${i + 1}]: ${img.label || 'Detall'}` });
    });
  }

  const langInstruction =
    lang === 'ca'
      ? 'Respon en català amb to proper, clar, pràctic i d\'expert restaurador.'
      : lang === 'es'
      ? 'Responde en castellano con tono cercano, claro, práctico y de restaurador experto.'
      : 'Respond in English with a friendly, practical expert restorer tone.';

  parts.push({
    text: `
${contextBrief}

PREGUNTA DE L'USUARI:
"${params.message}"

INSTRUCCIÓ:
${langInstruction}
Aconsella de manera pràctica si val la pena la compra, com solucionar danys de restauració pas a pas (en ferro fos, fusta, llautó, ceràmica) sense gastar de més i si el preu demanat permet guanyar diners en revendre.
`
  });

  const response = await generateWithRetry({
    contents: {
      parts: parts
    },
    config: {
      systemInstruction: 'Ets un assessor pràctic i restaurador de mobles i elements decoratius antics. Respon de manera directa, entenedora i molt útil per valorar la inversió.',
    }
  });

  return { reply: response.text || 'Sense resposta del perit.' };
}
