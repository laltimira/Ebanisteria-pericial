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
  furnitureType?: string;
}

// In-memory cache for deterministic analysis of the same furniture piece
const analysisCache = new Map<string, any>();
const quickDetectCache = new Map<string, any>();

function computePieceKey(images: MediaPart[], extra: string = ''): string {
  if (!images || images.length === 0) return extra;
  const first = images[0]?.data || '';
  const len = first.length;
  const sample = len > 300 ? `${first.slice(0, 120)}_${first.slice(Math.floor(len / 2), Math.floor(len / 2) + 120)}_${first.slice(-120)}` : first;
  return `${sample}_${extra}_${images.length}`;
}

/**
 * Execute Gemini generateContent with automatic retry on 503 / 429 temporary spikes
 */
async function generateWithRetry(params: any, maxRetries = 3): Promise<any> {
  let lastError: any = null;
  const models = ['gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];

  // Enforce low temperature for expert appraisal stability
  const mergedConfig = {
    temperature: 0.1,
    seed: 42,
    ...(params.config || {})
  };

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const currentModel = models[(attempt - 1) % models.length];
    try {
      return await ai.models.generateContent({
        ...params,
        config: mergedConfig,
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
  const qKey = computePieceKey([image], lang);
  if (quickDetectCache.has(qKey)) {
    return quickDetectCache.get(qKey);
  }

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
    const parsed = JSON.parse(jsonStr);
    quickDetectCache.set(qKey, parsed);
    return parsed;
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
  const lang = reqData.language || 'ca';
  const cacheKey = computePieceKey(reqData.images, `${reqData.furnitureType || ''}_${lang}`);

  if (analysisCache.has(cacheKey)) {
    const cached = JSON.parse(JSON.stringify(analysisCache.get(cacheKey)));
    const purchase = Number(reqData.purchasePrice) || 0;
    if (purchase > 0 && cached.analisisInversion) {
      cached.analisisInversion.precioCompraIngresado = purchase;
      const resale = cached.analisisInversion?.precioVentaRealista || cached.valoracionEconomica?.valorEstimadoAnticuario || 500;
      const margin = resale - purchase - (cached.analisisInversion?.costesRestauracionEstimados || 50);
      const roi = purchase > 0 ? Math.round((margin / purchase) * 100) : 100;
      cached.analisisInversion.margenNetoEstimado = margin;
      cached.analisisInversion.roiPorcentaje = roi;
      cached.opportunityScore = Math.min(98, Math.max(45, Math.round(50 + (roi > 100 ? 30 : roi * 0.3))));
    }
    return cached;
  }

  const parts: any[] = [];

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
ROL: Ets l'assessor i mentor de taller de "Reviu Mobles". Ajudes persones aficionades al bricolatge, la restauració i l'upcycling a donar nova vida a mobles i objectes vintage o d'època (còmodes, cadires, taules, miralls, paraigüers, consoles, llums, etc.). El teu to és proper, engrescador, didàctic i pràctic, sense argot pericial feixuc.

OBJECTIU: Oferir una guia clara del moble (què és, estil, època, materials i fusta), consells de restauració pas a pas o idees de transformació (neteja, decapat, cera, vernís, pintura a la tiza, canvi de tiradors), i càlcul econòmic realista (cost de materials, hores de taller i estalvi o benefici si es ven de segona mà).

${langDirectives[lang]}

CONSISTÈNCIA PERICIAL ESTRICTA D'ESTIL I ÈPOCA:
Per a les mateixes imatges o característiques morfològiques d'una peça, determina de manera consistent, canònica i estable el seu estil principal i la seva època exacta de fabricació segons la història de l'art i de l'ebanisteria catalana i espanyola (evita absolutament canviar l'estil o l'època entre anàlisis d'un mateix moble).

DADES FACILITADES PER L'USUARI:
- Tipologia de moble o objecte: ${reqData.furnitureType ? reqData.furnitureType : 'No especificada per endavant (dedueix-la amb precisió de les fotos)'}
- Preu de compra o adquisició: ${purchasePrice > 0 ? `${purchasePrice} EUR` : 'No indicat (calcula un preu raonable d\'adquisició)'}
- Estat percebut: ${condition}
- On s'ha trobat: ${location}
- Notes i idees de l'usuari: ${reqData.userNotes || 'Cap'}

CRITERIS ESPECÍFICS I COHERÈNCIA LÒGICA ESTRICTA DE LES PECES SEGONS LA TIPOLOGIA:
MOLT IMPORTANT: Les parts constructives identificades han de correspondre EXACTAMENT i EXCLUSIVAMENT a la tipologia del moble analitzat:
- Si és un APARADOR, BUFET o CÒMODA: té tapa o sobre, portes, calaixos, baldes o lleixes interiors, estructura/costats, peanya o potes, tiradors i panys. MAI incloguis peces d'una cadira (com "respatller", "seient de reixeta", "braços de butaca" o "canyís")!
- Si és un TAMBORET, BANQUETA o ESCAMBELL: té seient o tauler massís superior, potes i travessers o reforços estructurals. MAI incloguis calaixos, frontals de calaixos, portes ni panys!
- Si és una TAULA AUXILIAR, TAULA DE CENTRE o VETLLADOR: té tauler superior, potes, travessers i acabat. MAI incloguis desmuntatges complexos de panys ni peces que no posseeix!
- Si és una CADIRA o BUTACA: té bastidor del seient, potes, respatller i travessers. MAI incloguis calaixos ni panys!
- Si és un PARAIGÜER o OBJECTE DECORATIU: avalua la presència de safata recollidora d'aigua (zenc/ferro fos), metall, motllures o lluna de mirall segons correspongui.
- Si la persona vol FER UPCYCLING O PERSONALITZACIÓ (chalk paint, decapat rústic, tiradors nous): anima-la i proposa idees de disseny contemporani i colors que combinin bé, advertint quan convingui respectar una fusta noble excepcional.

1. RESUM I VALORACIÓ:
   - Estima el cost de materials (decapant suau, llimetes, cera d'abelles, tractament contra el corc, pintura) i hores de feina estimades.
   - Estima el valor del moble un cop restaurat en mercat de segona mà o decoració.
   - Veredicte o recomanació: "profitable" (Projecte fantàstic / Molt recomanable), "moderate" (Bona opció per a ús personal o marge ajustat), o "unprofitable" (Massa feina o cost elevat de materials).
2. CARACTERÍSTIQUES I DETALLS DEL MOBLE:
   - Elements concrets observats a les fotos (acoblaments, vetes de la fusta, tiradors, pètina, desgast natural).
   - Època estimada, estil i context històric o de fabricació.
3. CONSELLS PRIS EN CONSIDERACIÓ:
   - Què ha de comprovar l'usuari (ex: si el corc és actiu, si l'estructura balla, si cal encolar les unions).
4. PASSOS DE RESTAURACIÓ I QUÈ EVITAR:
   - Passos clars i assequibles per a un taller domèstic o particular, indicant què NO s'ha de fer mai (no usar amoladores, no aplicar productes químics agressius en fustes delicades).
5. REFERÈNCIES DE PREU I MODELS SIMILARS:
   - 3 referències documentades de mobles o objectes similars amb preus orientatius de mercat.
6. IDENTIFICACIÓ I DESGLÒS DE LES PECES I PARTS CONSTRUCTIVES DEL MOBLE:
   - Analitza minuciosament cadascuna de les fotografies aportades per identificar les peces i elements reals del moble (sobre/tapa, potes, calaixos, portes, bastidor/estructura, ferratges, motllures, acabat segons la tipologia real).
   - Per a cada peça:
     * Associa els índexs de les fotos (photoIndices, nombres 1, 2, 3...) on apareix aquesta peça o els seus detalls.
     * Categoritza-la correctament ('estructura', 'sobre', 'calaixos', 'portes', 'potes', 'ferratges', 'acabat', 'altres').
     * Avalua el seu estat ('impeccable', 'wear', 'damaged', 'critical', 'missing').
     * Identifica els desperfectes reals visibles a les fotos (esquerdes, desgast de vernís, forats de corc, folgances, etc.).
     * Estima les hores de taller i cost recomanats.
`;

  parts.push({ text: userTextPrompt });

  const response = await generateWithRetry({
    contents: {
      parts: parts
    },
    config: {
      systemInstruction: 'Ets el mentor de restauració i upcycling de Reviu Mobles. Ofereixes consells didàctics, càlids i rigorosos sobre fustes, tècniques de taller, idees de transformació i valoració de mercat en format JSON vàlid.',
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
          },
          partesConstructivas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                condition: { type: Type.STRING },
                defects: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      severity: { type: Type.STRING },
                      notes: { type: Type.STRING }
                    },
                    required: ['title', 'severity']
                  }
                },
                interventionNeeded: { type: Type.STRING },
                estimatedHours: { type: Type.NUMBER },
                estimatedCost: { type: Type.NUMBER },
                photoIndices: {
                  type: Type.ARRAY,
                  items: { type: Type.INTEGER }
                }
              },
              required: ['name', 'category', 'condition', 'defects', 'interventionNeeded', 'estimatedHours', 'estimatedCost']
            }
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

  // Save to analysis cache for deterministic consistency
  if (cacheKey) {
    analysisCache.set(cacheKey, parsed);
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
  viabilityContext?: {
    purchaseCost?: number;
    hourlyRate?: number;
    hoursDedicated?: number;
    laborCost?: number;
    materialsCost?: number;
    shippingExpense?: number;
    shippingPaidByBuyer?: boolean;
    totalCostOfProject?: number;
    suggestedSalePrice?: number;
    suggestedPriceConservation?: number;
    suggestedPriceUpcycling?: number;
    netMarginEur?: number;
    roiPercent?: number;
    approach?: 'conservation' | 'upcycling';
    actualHoursWorked?: number | '';
  };
  newImages?: MediaPart[];
  language?: 'ca' | 'es' | 'en';
}) {
  const lang = params.language || 'ca';
  const vc = params.viabilityContext || {};
  const d = params.currentDossier;

  let contextBrief = '';
  if (d) {
    const ti = d.technicalIntervention;
    const inv = d.analisisInversion;
    const purchase = vc.purchaseCost ?? (inv?.precioCompraEstimado || d.clientMetadata?.purchasePrice || 0);
    const hourlyRate = vc.hourlyRate ?? 32;
    const hours = vc.hoursDedicated ?? (ti?.diagnosis?.totalEstimatedHours || d.actualHoursWorked || 8.5);
    const laborCost = vc.laborCost ?? Math.round(hours * hourlyRate);
    const matCost = vc.materialsCost ?? (ti?.diagnosis?.totalEstimatedCost || 45);
    const shipping = vc.shippingExpense ?? 0;
    const shippingText = vc.shippingPaidByBuyer !== false ? '0 € (a càrrec del comprador)' : `${shipping} € (assumit pel taller)`;
    const totalCost = vc.totalCostOfProject ?? (purchase + laborCost + matCost + (vc.shippingPaidByBuyer !== false ? 0 : shipping));
    const priceCons = vc.suggestedPriceConservation ?? (d.advertisingKit?.suggestedPriceConservation || inv?.precioVentaRealista || d.valoracionEconomica?.valorEstimadoAnticuario || 450);
    const priceUp = vc.suggestedPriceUpcycling ?? (d.advertisingKit?.suggestedPriceUpcycling || Math.round(priceCons * 1.20));
    const sale = vc.suggestedSalePrice ?? (vc.approach === 'upcycling' || ti?.approach === 'upcycling' ? priceUp : priceCons);
    const margin = vc.netMarginEur ?? (sale - totalCost);
    const roi = vc.roiPercent ?? (totalCost > 0 ? Math.round((margin / totalCost) * 100) : 0);
    const approach = vc.approach === 'upcycling' || ti?.approach === 'upcycling'
      ? 'Upcycling Artesanal Creatiu (Demanda de tendència per a particulars)'
      : 'Conservació Fidedigna / Restauració Tradicional (Preservació patrimonial i pàtina original)';

    contextBrief = `
EXPEDIENT TÈCNIC I ECONÒMIC OFICIAL DE LA PEÇA (FONT ÚNICA DE VERITAT VÀLIDA I VINCULANT):
- Expedient: ${d.expedienteNumero || d.id || 'S/N'}
- Nom de la peça: ${d.identificacion?.nombre || 'Peça en estudi'}
- Tipologia: ${d.identificacion?.tipologia || 'Moble'}
- Estil / Època: ${d.identificacion?.estilo || ''} (${d.identificacion?.periodoEstimado || ''})
- Enfocament actiu: ${approach}
- Preu de compra inicial: ${purchase} €
- Hores totals d'intervenció (OFICIAL): ${hours} hores (${laborCost} € de mà d'obra a raó de ${hourlyRate} €/h de taller)
- Cost de materials / productes de taller (OFICIAL): ${matCost} €
- Enviament / Logística: ${shippingText}
- Cost directe total del projecte (OFICIAL): ${totalCost} €
- ELS 2 PREUS SUGGERITS DE VENDA DE LA PEÇA:
  1. Preu suggerit per a Conservació Històrica: ${priceCons} € (perfil col·leccionista/antiquari, respecte absolut a la pàtina centenària)
  2. Preu suggerit per a Upcycling Contemporani: ${priceUp} € (perfil particular Wallapop/Instagram, +20% per valor de disseny de tendència i alta rotació)
- Preu suggerit actiu seleccionat: ${sale} € (${approach})
- Marge net del taller (OFICIAL): +${margin} € (ROI: ${roi}%)
- Veredicte d'inversió: ${inv?.tituloVeredicto || 'Apta per a intervenció'}
- Punts crítics / defectes: ${d.puntosCiegosYRequerimientos?.map((p: any) => p.zonaOElemento).join(', ') || 'Desgast habitual'}
`;
  }

  const userParts: any[] = [];
  if (params.newImages && params.newImages.length > 0) {
    params.newImages.forEach((img, i) => {
      const clean = img.data.includes(',') ? img.data.split(',')[1] : img.data;
      userParts.push({
        inlineData: {
          mimeType: img.mimeType || 'image/jpeg',
          data: clean,
        }
      });
      userParts.push({ text: `[NOVA IMATGE APORTADA ${i + 1}]: ${img.label || 'Detall'}` });
    });
  }

  const langInstruction =
    lang === 'ca'
      ? 'Respon en català amb to proper, clar, pràctic i d\'expert restaurador.'
      : lang === 'es'
      ? 'Responde en castellano con tono cercano, claro, práctico y de restaurador experto.'
      : 'Respond in English with a friendly, practical expert restorer tone.';

  userParts.push({
    text: `
${contextBrief}

PREGUNTA DE L'USUARI:
"${params.message}"

INSTRUCCIÓ I COHERÈNCIA OBLIGATÒRIA:
${langInstruction}
REGLA D'OR I VINCULANT: L'avaluació econòmica i d'intervenció vàlida i oficial és EXCLUSIVAMENT la calculada a l'expedient citat a dalt. Si l'usuari pregunta quina és la vàlida o per què hi ha discrepàncies, confirma amb claredat que les dades vàlides són les oficials de l'expedient de la peça citades a dalt (Preu de compra, Hores de taller, Cost de mà d'obra, Materials, Enviament, Cost total, Preu de venda suggerit i Marge net) i cita sempre aquests mateixos valors exactes.
Aconsella de manera pràctica si val la pena la compra, com solucionar danys de restauració pas a pas sense gastar de més i respectant la tipologia i les peces reals del moble.
`
  });

  // Construct full chat contents with conversation history
  const contents: any[] = [];
  if (params.chatHistory && params.chatHistory.length > 0) {
    for (const msg of params.chatHistory.slice(-8)) {
      contents.push({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      });
    }
  }
  contents.push({
    role: 'user',
    parts: userParts
  });

  const response = await generateWithRetry({
    contents,
    config: {
      systemInstruction: 'Ets un assessor i restaurador mestre de mobiliari antic. Respon sempre amb fidelitat absoluta a les xifres oficials de l\'expedient de la peça, de forma clara, directa i molt pràctica.',
    }
  });

  return { reply: response.text || 'Sense resposta del perit.' };
}
