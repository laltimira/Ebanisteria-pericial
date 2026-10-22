# Fonts per als testimonis de les avaluacions

La cerca en viu de l’avaluació consulta fonts en paral·lel i manté l’admissió comuna del servei `secondHandService`:

- **Wallapop**: actor existent d’Apify (`APIFY_API_TOKEN`).
- **eBay**: API oficial Browse, només anuncis actius a preu fix. Calen credencials d’aplicació de producció `EBAY_CLIENT_ID` i `EBAY_CLIENT_SECRET` al servidor. Utilitza OAuth client credentials i el marketplace espanyol `EBAY_ES`.
- **Etsy**: API oficial Open API v3 per a anuncis actius. Cal `ETSY_API_KEY` al servidor i que l’aplicació tingui el nivell d’accés permès per consultar anuncis del marketplace. Etsy només aporta preus demanats actius en aquesta integració.

No s’utilitzen com a resultats en viu els arrays de mostra dels adaptadors antics d’eBay, Etsy o Todocoleccion. La presència d’un adaptador o una fitxa codificada no demostra que el registre existeixi, estigui disponible o tingui el preu indicat. Tot resultat rebut d’una API ha de tenir URL directa, títol, preu, moneda i disponibilitat comprovable; després passa per les mateixes regles textuals, visuals i de tipologia que Wallapop.

## Fonts encara no connectades

- **Todocoleccion, antiquaris i resultats de subhasta**: no hi ha en aquest repositori cap API autoritzada/configurada que proporcioni registres cercables amb dades verificables de lots i preus finals. No es fa scraping ni s’usen els exemples locals com a comparables.
- **Catàlegs patrimonials i bibliografia**: serveixen per identificar estil, materials o cronologia, no per aportar preus. No s’han connectat a la cerca de comparables de mercat.
- Si les credencials falten o el servei retorna error, la interfície indica la font com a no disponible o fallida. La cerca de les altres fonts continua.

## Referències oficials

- eBay Browse API: https://developer.ebay.com/api-docs/buy/api-browse.html
- Credencials OAuth d’eBay: https://developer.ebay.com/api-docs/static/oauth-credentials.html
- Etsy Open API v3, referència: https://developers.etsy.com/documentation/reference/
- Etsy Listings: https://developers.etsy.com/documentation/tutorials/listings/
