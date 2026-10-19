# Wallapop Search Actor

This Actor is responsible for searching Wallapop listings. The application server obtains and caches Wallapop's category catalog directly; the Actor does not synchronize or store that catalog.

## Input

- `categoriesJson`: JSON array of `{ "alias": "...", "categoryId": 12467, "subcategoryIds": [24214] }` entries. IDs must come from the current Wallapop catalog.
- `keywords`: optional text filter. When empty, no keyword parameter is added to the Wallapop search URL.
- `maxResults`: global unique-listing limit, divided across configured categories.
- `orderBy`, `latitude`, and `longitude`: sorting and location settings.

The Actor keeps the Wallapop listing images and direct listing URLs returned by the search results.
