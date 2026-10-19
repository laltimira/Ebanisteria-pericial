import { createCheerioRouter } from '@crawlee/cheerio';

export const router = createCheerioRouter();

router.addDefaultHandler(async ({ request, $, log, pushData }) => {
    log.info(`Procesando: ${request.loadedUrl}`);

    const title = $('title').text().trim();
    const htmlLength = $.html().length;

    const links = $('a')
        .map((_, el) => $(el).attr('href'))
        .get()
        .filter(Boolean);

    log.info(`Title: ${title}`);
    log.info(`HTML recibido: ${htmlLength} caracteres`);
    log.info(`Enlaces encontrados: ${links.length}`);

    await pushData({
        url: request.loadedUrl,
        title,
        htmlLength,
        linksFound: links.length,
        sampleLinks: links.slice(0, 20),
    });
});