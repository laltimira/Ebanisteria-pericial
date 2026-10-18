import { Actor } from 'apify';
import { chromium } from 'playwright';

await Actor.init();

console.log('==========================================');
console.log('WALLAPOP MULTI-CATEGORY SEARCH');
console.log('==========================================');

const input = await Actor.getInput() || {};
const keywords = typeof input.keywords === 'string' ? input.keywords.trim() : '';
const orderBy = input.orderBy ?? 'newest';

const maxResults = Math.min(
    Math.max(Number(input.maxResults ?? 100), 1),
    1000
);

const latitude = Number(input.latitude ?? 40.4168);
const longitude = Number(input.longitude ?? -3.7038);

// Llegim les categories des del camp categoriesJson.
// Mantenim també la compatibilitat amb l'antic format categories.
let categories;

if (
    typeof input.categoriesJson === 'string' &&
    input.categoriesJson.trim() !== ''
) {
    try {
        categories = JSON.parse(input.categoriesJson);
    } catch (error) {
        throw new Error(
            'El camp categoriesJson no conté JSON vàlid. ' +
            'Revisa les cometes, les comes i els claudàtors. ' +
            error.message
        );
    }
} else if (
    Array.isArray(input.categories) &&
    input.categories.length > 0
) {
    categories = input.categories;
} else {
    categories = [
        {
            alias: input.alias ?? 'Còmodes',
            categoryId: input.categoryId ?? 12467,
            subcategoryIds: Array.isArray(input.subcategoryIds)
                ? input.subcategoryIds
                : [24214]
        }
    ];
}

if (!Array.isArray(categories)) {
    throw new Error(
        'categoriesJson ha de contenir un array JSON de categories.'
    );
}

// Validem i normalitzem les combinacions.
categories = categories
    .map((category, index) => ({
        alias: String(
            category?.alias ??
            `Categoria ${index + 1}`
        ).trim(),

        categoryId: Number(category?.categoryId),

        subcategoryIds: Array.isArray(category?.subcategoryIds)
            ? category.subcategoryIds
                .map(Number)
                .filter(Number.isInteger)
            : []
    }))
    .filter(category =>
        category.alias.length > 0 &&
        Number.isInteger(category.categoryId)
    );

if (categories.length === 0) {
    throw new Error(
        'No hi ha cap categoria vàlida. Revisa categoryId i alias.'
    );
}

if (categories.length > maxResults) {
    throw new Error(
        `Has seleccionat ${categories.length} categories però el límit és ${maxResults}. ` +
        'Augmenta el límit o redueix les subcategories seleccionades.'
    );
}

// Repartim el màxim global entre les categories.
// Les primeres categories reben una unitat extra si el repartiment no és exacte.
const baseQuota = Math.floor(maxResults / categories.length);
const extraQuota = maxResults % categories.length;

const categoryStates = categories.map((category, index) => ({
    ...category,
    quota: baseQuota + (index < extraQuota ? 1 : 0),
    seenIds: new Set()
}));

console.log('');
console.log('CONFIGURACIÓ GENERAL');
console.log('------------------------------------------');
console.log('Categories configurades:', categories.length);
console.log('Ordre:', orderBy);
console.log('Màxim global de resultats:', maxResults);
console.log('Latitud:', latitude);
console.log('Longitud:', longitude);

for (const category of categoryStates) {
    console.log({
        alias: category.alias,
        categoryId: category.categoryId,
        subcategoryIds: category.subcategoryIds,
        quota: category.quota
    });
}

// Llançem Chromium.
const browser = await chromium.launch({
    headless: true
});

const context = await browser.newContext({
    locale: 'es-ES',
    timezoneId: 'Europe/Madrid',

    viewport: {
        width: 1920,
        height: 1080
    },

    userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ' +
        'AppleWebKit/537.36 (KHTML, like Gecko) ' +
        'Chrome/131.0.0.0 Safari/537.36',

    geolocation: {
        latitude,
        longitude
    },

    permissions: ['geolocation']
});

const page = await context.newPage();

// Bloquegem recursos visuals innecessaris,
// però no les peticions de dades de l'API.
await page.route('**/*', async route => {
    const request = route.request();
    const resourceType = request.resourceType();
    const url = request.url();

    const blockedResourceTypes = [
        'image',
        'media',
        'font'
    ];

    const blockedDomains = [
        'google-analytics.com',
        'googletagmanager.com',
        'doubleclick.net',
        'facebook.net',
        'connect.facebook.net'
    ];

    if (
        blockedResourceTypes.includes(resourceType) ||
        blockedDomains.some(domain => url.includes(domain))
    ) {
        await route.abort();
        return;
    }

    await route.continue();
});

// Mapa global: una sola fila per listing_id.
const allListings = new Map();

// Construeix la URL pública de cerca.
function buildSearchUrl(category) {
    const url = new URL('https://es.wallapop.com/search');

    url.searchParams.set(
        'category_id',
        String(category.categoryId)
    );

    if (category.subcategoryIds.length > 0) {
        url.searchParams.set('subcategory_ids', category.subcategoryIds.join(','));
    }

    url.searchParams.set('order_by', orderBy);
    if (keywords) url.searchParams.set('keywords', keywords);

    return url.toString();
}

// Normalitza un anunci sense alterar-ne les dades d'origen.
function normalizeListing(item, category) {
    const listingId = item?.id ?? null;

    if (listingId === null || listingId === undefined) {
        return null;
    }

    const priceAmount = item?.price?.amount ?? null;
    const currency = item?.price?.currency ?? null;

    const images = Array.isArray(item?.images)
        ? item.images
            .map(image => ({
                image_id: image?.id ?? null,
                small: image?.urls?.small ?? null,
                medium: image?.urls?.medium ?? null,
                big: image?.urls?.big ?? null
            }))
            .filter(image =>
                image.small ||
                image.medium ||
                image.big
            )
        : [];

    const webSlug = item?.web_slug ?? null;

    const listingUrl = webSlug
        ? `https://es.wallapop.com/item/${webSlug}`
        : null;

    return {
        source: 'wallapop',

        listing_id: listingId,

        title: item?.title ?? null,
        description: item?.description ?? null,

        price_eur:
            currency === 'EUR'
                ? priceAmount
                : null,

        price_amount: priceAmount,
        currency,

        listing_url: listingUrl,
        web_slug: webSlug,

        images,
        image_count: images.length,

        created_at: item?.created_at ?? null,
        modified_at: item?.modified_at ?? null,

        city: item?.location?.city ?? null,
        postal_code: item?.location?.postal_code ?? null,
        latitude: item?.location?.latitude ?? null,
        longitude: item?.location?.longitude ?? null,
        country_code: item?.location?.country_code ?? null,
        region: item?.location?.region ?? null,
        region2: item?.location?.region2 ?? null,

        // Categoria que Wallapop declara per a l'anunci.
        category_id: item?.category_id ?? null,

        taxonomy: Array.isArray(item?.taxonomy)
            ? item.taxonomy
            : [],

        shipping: item?.shipping ?? null,
        favorited: item?.favorited ?? null,
        bump: item?.bump ?? null,

        // Metadades de la cerca que ha trobat l'anunci.
        category_alias: category.alias,
        searched_category_id: category.categoryId,

        searched_subcategory_ids: [
            ...category.subcategoryIds
        ],

        // Facilita el tractament de múltiples categories a GAI Studio.
        source_categories: [
            {
                alias: category.alias,
                category_id: category.categoryId,
                subcategory_ids: [
                    ...category.subcategoryIds
                ]
            }
        ],

        scraped_at: new Date().toISOString()
    };
}

// Processa una pàgina fins a completar la quota d'aquesta categoria.
// Un anunci només compta una vegada per categoria i una vegada al Dataset global.
async function processPage(json, categoryState, pageNumber) {
    const items = json?.data?.section?.items ?? [];
    const meta = json?.meta ?? {};

    console.log('');
    console.log('------------------------------------------');
    console.log(`Categoria: ${categoryState.alias}`);
    console.log(`Pàgina: ${pageNumber}`);
    console.log('Anuncis rebuts:', items.length);
    console.log(`Quota categoria: ${categoryState.quota}`);
    console.log(
        `Coincidències úniques d'aquesta categoria abans de la pàgina: ` +
        `${categoryState.seenIds.size}`
    );

    let added = 0;
    let duplicates = 0;
    let counted = 0;

    for (const item of items) {
        if (categoryState.seenIds.size >= categoryState.quota) {
            break;
        }

        const normalized = normalizeListing(item, categoryState);

        if (!normalized) {
            continue;
        }

        const id = String(normalized.listing_id);

        // No comptem dues vegades el mateix anunci dins de la categoria.
        if (categoryState.seenIds.has(id)) {
            continue;
        }

        categoryState.seenIds.add(id);
        counted++;

        // Si ja existeix globalment, afegim la categoria d'origen.
        if (allListings.has(id)) {
            duplicates++;

            const existing = allListings.get(id);
            const existingCategories = existing.source_categories ?? [];

            const alreadyRecorded = existingCategories.some(
                sourceCategory =>
                    sourceCategory.category_id === categoryState.categoryId &&
                    sourceCategory.alias === categoryState.alias &&
                    JSON.stringify(sourceCategory.subcategory_ids) ===
                    JSON.stringify(categoryState.subcategoryIds)
            );

            if (!alreadyRecorded) {
                existingCategories.push({
                    alias: categoryState.alias,
                    category_id: categoryState.categoryId,
                    subcategory_ids: [
                        ...categoryState.subcategoryIds
                    ]
                });
            }

            existing.source_categories = existingCategories;
            allListings.set(id, existing);

            continue;
        }

        // Evitem superar el màxim global.
        if (allListings.size < maxResults) {
            allListings.set(id, normalized);
            added++;
        }
    }

    console.log('Coincidències noves comptades per categoria:', counted);
    console.log('Anuncis nous al Dataset global:', added);
    console.log('Anuncis que ja existien en altres categories:', duplicates);
    console.log(
        `Progrés de la categoria: ` +
        `${categoryState.seenIds.size}/${categoryState.quota}`
    );
    console.log('Total global acumulat:', allListings.size);

    return {
        items,
        nextPage: meta?.next_page ?? null
    };
}

// Espera una resposta real de search/section.
// El listener es retira tant si funciona com si es produeix timeout.
function waitForSearchResponse(targetPage, timeoutMs = 30000) {
    return new Promise((resolve, reject) => {
        let settled = false;

        const cleanup = () => {
            clearTimeout(timer);
            targetPage.off('response', handler);
        };

        const finish = (callback, value) => {
            if (settled) {
                return;
            }

            settled = true;
            cleanup();
            callback(value);
        };

        const handler = response => {
            const url = response.url();

            if (
                url.includes('/api/v3/search/section') &&
                response.status() === 200
            ) {
                finish(resolve, response);
            }
        };

        const timer = setTimeout(() => {
            finish(
                reject,
                new Error(
                    `Timeout esperant search/section després de ${timeoutMs} ms`
                )
            );
        }, timeoutMs);

        targetPage.on('response', handler);
    });
}

// Obté la primera pàgina d'una categoria.
async function getFirstSearchPage(category) {
    const searchUrl = buildSearchUrl(category);

    console.log('');
    console.log('==========================================');
    console.log(`INICIANT: ${category.alias}`);
    console.log('==========================================');
    console.log('Category ID:', category.categoryId);
    console.log('Subcategory IDs:', category.subcategoryIds);
    console.log('URL:', searchUrl);

    // Comencem a escoltar abans d'obrir la pàgina
    // per evitar perdre la resposta de l'API.
    const responsePromise = waitForSearchResponse(page);

    try {
        await page.goto(searchUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });
    } catch (error) {
        responsePromise.catch(() => {});

        throw new Error(
            `No s'ha pogut obrir la cerca "${category.alias}": ` +
            error.message
        );
    }

    const response = await responsePromise;

    console.log('Resposta search/section:', response.url());

    const json = await response.json();

    return {
        json,
        responseUrl: response.url()
    };
}

// Obté una pàgina posterior amb el next_page de Wallapop.
async function getNextSearchPage(responseUrl, nextPage, pageNumber) {
    const nextUrl = new URL(responseUrl);

    // El token es manté íntegre.
    nextUrl.searchParams.set('next_page', nextPage);

    nextUrl.searchParams.set('latitude', String(latitude));
    nextUrl.searchParams.set('longitude', String(longitude));
    nextUrl.searchParams.set('search_country', 'ES');

    console.log('');
    console.log(`Sol·licitant pàgina ${pageNumber}`);
    console.log('URL:', nextUrl.toString());

    const response = await context.request.get(
        nextUrl.toString(),
        {
            headers: {
                'Accept':
                    'application/json, text/plain, */*',

                'Accept-Language':
                    'es,es-ES;q=0.9',

                'Origin':
                    'https://es.wallapop.com',

                'Referer':
                    'https://es.wallapop.com/',

                'X-AppVersion':
                    '828820',

                'X-DeviceOS':
                    '0'
            },

            timeout: 60000
        }
    );

    console.log('HTTP:', response.status());

    if (response.status() !== 200) {
        const errorText = await response.text();

        throw new Error(
            `Wallapop ha retornat HTTP ${response.status()}: ` +
            errorText.substring(0, 1000)
        );
    }

    return response.json();
}

// Cerca les categories seqüencialment amb una quota equilibrada.
try {
    for (const categoryState of categoryStates) {
        if (categoryState.quota <= 0) {
            console.log(
                `S'omet "${categoryState.alias}" perquè no li correspon quota ` +
                `(maxResults inferior al nombre de categories).`
            );

            continue;
        }

        if (categoryState.seenIds.size >= categoryState.quota) {
            console.log(`Quota completada per "${categoryState.alias}".`);
            continue;
        }

        let firstPage;

        try {
            firstPage = await getFirstSearchPage(categoryState);
        } catch (error) {
            console.error('');
            console.error(
                `ERROR a la categoria "${categoryState.alias}":`,
                error.message
            );

            continue;
        }

        let pageNumber = 1;
        let currentNextPage = null;

        try {
            let pageResult = await processPage(
                firstPage.json,
                categoryState,
                pageNumber
            );

            currentNextPage = pageResult.nextPage;

            while (
                categoryState.seenIds.size < categoryState.quota &&
                currentNextPage
            ) {
                pageNumber++;

                let json;

                try {
                    json = await getNextSearchPage(
                        firstPage.responseUrl,
                        currentNextPage,
                        pageNumber
                    );
                } catch (error) {
                    console.error(
                        `Error de paginació a "${categoryState.alias}", ` +
                        `pàgina ${pageNumber}:`,
                        error.message
                    );

                    break;
                }

                pageResult = await processPage(
                    json,
                    categoryState,
                    pageNumber
                );

                currentNextPage = pageResult.nextPage;

                if (!pageResult.items || pageResult.items.length === 0) {
                    console.log(
                        `No hi ha més anuncis a "${categoryState.alias}".`
                    );

                    break;
                }
            }

            if (categoryState.seenIds.size < categoryState.quota) {
                console.log(
                    `Avís: "${categoryState.alias}" ha obtingut ` +
                    `${categoryState.seenIds.size} de ${categoryState.quota} anuncis ` +
                    `(Wallapop pot no tenir més resultats o la paginació pot haver fallat).`
                );
            }
        } catch (error) {
            console.error(
                `Error processant "${categoryState.alias}":`,
                error.message
            );
        }
    }

    // Convertim el mapa global a array.
    const listings = Array.from(allListings.values())
        .slice(0, maxResults);

    console.log('');
    console.log('==========================================');
    console.log('RESULTAT FINAL');
    console.log('==========================================');

    console.log('Categories configurades:', categories.length);
    console.log('Anuncis únics obtinguts:', listings.length);
    console.log('Màxim global:', maxResults);

    console.log('');
    console.log('RESULTATS PER CATEGORIA');
    console.log('------------------------------------------');

    for (const categoryState of categoryStates) {
        console.log(
            `${categoryState.alias}: ` +
            `${categoryState.seenIds.size}/${categoryState.quota} ` +
            `coincidències úniques trobades`
        );
    }

    const spanishListings = listings.filter(
        item => item.country_code === 'ES'
    ).length;

    const listingsWithImages = listings.filter(
        item =>
            Array.isArray(item.images) &&
            item.images.length > 0
    ).length;

    const listingsWithUrl = listings.filter(
        item => Boolean(item.listing_url)
    ).length;

    console.log('');
    console.log('ESTADÍSTIQUES');
    console.log('------------------------------------------');
    console.log('Anuncis amb country_code ES:', spanishListings);
    console.log('Anuncis amb imatges:', listingsWithImages);
    console.log('Anuncis amb URL:', listingsWithUrl);

    console.log('');
    console.log('PRIMERS ANUNCIS');
    console.log('------------------------------------------');

    for (const listing of listings.slice(0, 5)) {
        console.log(
            JSON.stringify(
                {
                    listing_id: listing.listing_id,
                    title: listing.title,
                    price_eur: listing.price_eur,
                    category_alias: listing.category_alias,
                    searched_category_id: listing.searched_category_id,
                    searched_subcategory_ids:
                        listing.searched_subcategory_ids,
                    source_categories: listing.source_categories,
                    city: listing.city,
                    country_code: listing.country_code,
                    image_count: listing.image_count,
                    listing_url: listing.listing_url,
                    created_at: listing.created_at,
                    modified_at: listing.modified_at
                },
                null,
                2
            )
        );
    }

    // Una fila del Dataset per anunci únic.
    for (const listing of listings) {
        await Actor.pushData(listing);
    }

    console.log('');
    console.log('==========================================');
    console.log('DATASET GUARDAT');
    console.log('==========================================');
    console.log(`${listings.length} anuncis guardats.`);

} finally {
    await browser.close();
}

console.log('');
console.log('==========================================');
console.log('ACTOR FINALITZAT');
console.log('==========================================');

await Actor.exit();
