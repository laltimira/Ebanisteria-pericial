import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Language } from '../i18n/translations.ts';

export interface WallapopCategoryNode {
  id: number;
  name: string;
  subcategories?: WallapopCategoryNode[];
  [key: string]: unknown;
}

export interface WallapopCategoryCatalog {
  source: string;
  fetchedAt: string;
  categories: WallapopCategoryNode[];
}

const WALLAPOP_CATEGORIES_URL = 'https://api.wallapop.com/api/v3/categories';
const REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000;
const getCatalogFile = (language: Language) => path.resolve(process.cwd(), 'data', `wallapop-category-catalog.${language}.json`);

const cachedCatalogs = new Map<Language, WallapopCategoryCatalog>();
const refreshesInFlight = new Map<Language, Promise<WallapopCategoryCatalog>>();

function validateCategories(categories: unknown): asserts categories is WallapopCategoryNode[] {
  if (!Array.isArray(categories) || categories.length === 0) {
    throw new Error('Wallapop ha retornat un catàleg buit o invàlid.');
  }

  const visit = (nodes: unknown[]) => {
    for (const node of nodes) {
      if (!node || typeof node !== 'object') throw new Error('El catàleg conté una categoria invàlida.');
      const category = node as Record<string, unknown>;
      if (!Number.isInteger(Number(category.id)) || typeof category.name !== 'string' || !category.name.trim()) {
        throw new Error('El catàleg conté una categoria sense ID o nom vàlid.');
      }
      if (category.subcategories !== undefined && !Array.isArray(category.subcategories)) {
        throw new Error(`Les subcategories de "${category.name}" no tenen un format vàlid.`);
      }
      visit((category.subcategories as unknown[] | undefined) || []);
    }
  };

  visit(categories);
}

async function readSavedCatalog(language: Language): Promise<WallapopCategoryCatalog | null> {
  let cachedCatalog = cachedCatalogs.get(language);
  if (cachedCatalog) return cachedCatalog;
  try {
    const saved = JSON.parse(await readFile(getCatalogFile(language), 'utf8')) as WallapopCategoryCatalog;
    validateCategories(saved?.categories);
    if (typeof saved.fetchedAt !== 'string') return null;
    cachedCatalog = saved;
    cachedCatalogs.set(language, saved);
    return saved;
  } catch {
    return null;
  }
}

export async function refreshWallapopCategoryCatalog(language: Language): Promise<WallapopCategoryCatalog> {
  const pendingRefresh = refreshesInFlight.get(language);
  if (pendingRefresh) return pendingRefresh;

  const refresh = (async () => {
    const response = await fetch(WALLAPOP_CATEGORIES_URL, {
      headers: { Accept: 'application/json', 'Accept-Language': language, 'X-DeviceOS': '0' },
      signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) throw new Error(`Wallapop ha retornat HTTP ${response.status} en consultar el catàleg.`);

    const payload = await response.json() as { categories?: unknown };
    validateCategories(payload.categories);

    const catalog: WallapopCategoryCatalog = {
      source: WALLAPOP_CATEGORIES_URL,
      fetchedAt: new Date().toISOString(),
      categories: payload.categories
    };

    const catalogFile = getCatalogFile(language);
    await mkdir(path.dirname(catalogFile), { recursive: true });
    const temporaryFile = `${catalogFile}.tmp`;
    await writeFile(temporaryFile, JSON.stringify(catalog), 'utf8');
    await rename(temporaryFile, catalogFile);
    cachedCatalogs.set(language, catalog);
    return catalog;
  })().finally(() => {
    refreshesInFlight.delete(language);
  });

  refreshesInFlight.set(language, refresh);
  return refresh;
}

export async function getWallapopCategoryCatalog(language: Language): Promise<WallapopCategoryCatalog> {
  const saved = await readSavedCatalog(language);
  if (saved && Date.now() - Date.parse(saved.fetchedAt) < REFRESH_INTERVAL_MS) return saved;

  try {
    return await refreshWallapopCategoryCatalog(language);
  } catch (error) {
    if (saved) return saved;
    throw error;
  }
}
