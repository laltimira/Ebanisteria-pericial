import { ApifyClient } from 'apify-client';

export const APIFY_ACTOR_ID = 'bi9uEviVY2B8waeew';

export interface ExecuteApifyActorInput {
  categoriesJson?: string;
  categories?: Array<{ alias: string; categoryId: number; subcategoryIds: number[] }>;
  categoryId?: number;
  subcategoryIds?: number[];
  orderBy?: string;
  maxResults?: number;
  latitude?: number;
  longitude?: number;
  mode?: string;
  keywords?: string;
}

export type ApifyActorExecutionResult =
  | {
      success: true;
      runId: string;
      items: Record<string, any>[];
    }
  | {
      success: false;
      error: string;
    };

/**
 * Función server-side para ejecutar el Actor de Apify bi9uEviVY2B8waeew.
 * Utiliza el cliente oficial de Apify (apify-client) con el secreto APIFY_API_TOKEN.
 * Espera a que termine la ejecución y recupera los resultados del Dataset generado.
 *
 * @param params Parámetros de entrada para el Actor (categoryId, subcategoryIds, orderBy, maxResults, latitude, longitude, keywords)
 * @returns { success: true, runId: string, items: any[] } o { success: false, error: string }
 */
export async function runApifyActor(
  params: ExecuteApifyActorInput = {}
): Promise<ApifyActorExecutionResult> {
  const token = process.env.APIFY_API_TOKEN;

  if (!token) {
    return {
      success: false,
      error: 'La variable de entorno APIFY_API_TOKEN no está configurada en el servidor.'
    };
  }

  const maxResults = Number(params.maxResults ?? 100);
  const categoryId = params.categoryId === undefined ? undefined : Number(params.categoryId);
  const latitude = Number(params.latitude ?? 40.4168);
  const longitude = Number(params.longitude ?? -3.7038);
  if (!Number.isInteger(maxResults) || maxResults < 1 || maxResults > 1000 ||
      (categoryId !== undefined && (!Number.isInteger(categoryId) || categoryId < 1)) ||
      !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180 ||
      (params.subcategoryIds && params.subcategoryIds.some(id => !Number.isInteger(id) || id < 1))) {
    return { success: false, error: 'Paràmetres de cerca d’Apify no vàlids.' };
  }

  try {
    const client = new ApifyClient({
      token
    });

    const actorInput: Record<string, any> = {
      mode: params.mode ?? 'search',
      orderBy: params.orderBy ?? 'newest',
      maxResults,
      latitude,
      longitude
    };

    let categories = params.categories;
    if (params.categoriesJson !== undefined) {
      try {
        const parsed = JSON.parse(params.categoriesJson);
        if (Array.isArray(parsed)) {
          const normalized = parsed.map(cat => ({
            ...cat,
            subcategoryIds: Array.isArray(cat.subcategoryIds) && cat.subcategoryIds.length > 0
              ? cat.subcategoryIds
              : [24214]
          }));
          actorInput.categoriesJson = JSON.stringify(normalized);
        } else {
          actorInput.categoriesJson = params.categoriesJson;
        }
      } catch {
        actorInput.categoriesJson = params.categoriesJson;
      }
    } else {
      const subcategoryIds = params.subcategoryIds?.length ? params.subcategoryIds : [24214];
      const catId = categoryId ?? 12467;
      categories = [{
        alias: 'Categoria seleccionada',
        categoryId: catId,
        subcategoryIds
      }];
      actorInput.categoriesJson = JSON.stringify(categories);
    }
    if (params.keywords?.trim()) actorInput.keywords = params.keywords.trim();

    // Inicia el Actor y espera hasta que finalice la ejecución
    const run = await client.actor(APIFY_ACTOR_ID).call(actorInput);

    if (!run || !run.id) {
      return {
        success: false,
        error: 'No se pudo iniciar ni obtener la información de ejecución del Actor de Apify.'
      };
    }

    if (run.status !== 'SUCCEEDED') {
      return {
        success: false,
        error: `La ejecución del Actor terminó con estado no exitoso: ${run.status}${run.statusMessage ? ` - ${run.statusMessage}` : ''}`
      };
    }

    // Recupera los resultados del Dataset por defecto generado por la ejecución
    if (!run.defaultDatasetId) {
      return { success: false, error: 'L’execució d’Apify no ha generat cap dataset de resultats.' };
    }
    const dataset = await client.dataset(run.defaultDatasetId).listItems({
      limit: actorInput.maxResults
    });

    const items = dataset.items || [];

    return {
      success: true,
      runId: run.id,
      items
    };
  } catch (error: any) {
    console.error('Error al ejecutar el Actor de Apify bi9uEviVY2B8waeew:', error);
    return {
      success: false,
      error: error?.message || 'Error desconocido durante la ejecución del Actor de Apify'
    };
  }
}

/**
 * Función server-side con argumentos posicionales según especificación exacta:
 * - categoryId
 * - subcategoryIds
 * - orderBy
 * - maxResults
 * - latitude
 * - longitude
 */
export async function executeApifySearchActor(
  categoryId: number,
  subcategoryIds: number[],
  orderBy: string,
  maxResults: number,
  latitude: number,
  longitude: number
): Promise<ApifyActorExecutionResult> {
  return runApifyActor({
    categoryId,
    subcategoryIds,
    orderBy,
    maxResults,
    latitude,
    longitude
  });
}
