# Pla d'Implementació: Ampliació del Motor de Testimonis i Comparació Visual Pericial

Aquest document presenta la inspecció detallada de l'arquitectura existent, l'estudi de viabilitat de les noves fonts, el model de comparació visual amb IA multimodal i la proposta completa de canvis pas a pas per a la teva revisió prèvia abans de modificar cap línia de codi.

---

## 1. Inspecció de l'Arquitectura Existent

Hem analitzat tots els fitxers i funcions del projecte que actualment participen en el cicle de testimonis, cerques, peritatge i valoració econòmica:

| Àmbit funcional | Fitxers clau | Funcions i tipus actuals | Rol en el sistema |
| :--- | :--- | :--- | :--- |
| **Recuperació Wallapop (Apify)** | `src/server/apify.ts` | `runApifyActor()`, `executeApifySearchActor()` | Executa l'actor d'Apify (`bi9uEviVY2B8waeew`), gestiona credencials de servidor (`APIFY_API_TOKEN`), suporta categories, subcategories i `keywords`. |
| **Cerca i Serveis de Mercat** | `src/server/secondHandService.ts` | `searchSecondHandMarket()`, `translateCatalanToSpanishMarketQuery()`, `cleanMarketImageUrl()`, `VERIFIED_SECOND_HAND_LISTINGS` | Normalitza les cerques multicriteri, tradueix del català al castellà per a portals espanyols, neteja URLs de fotos originals i manté testimonis contrastats. |
| **Rutes de Backend** | `src/server/routes.ts`, `server.ts` | `/api/peritaje/second-hand-search`, `/api/apify/run`, `/api/apify/status` | Exposeix els endpoints REST per consultar anuncis de mercat de segona mà sense exposar tokens al client. |
| **Interfície de Testimonis** | `src/components/comparables/SecondHandMarketSearch.tsx` | Component `SecondHandMarketSearch` | Renderitza la cerca multicriteri, les targetes de testimoni amb enllaç directe (`item.url`), fotos originals amb visualitzador ampliat, extractes documentals d'arxiu i exclusió interactiva del càlcul. |
| **Integració al Peritatge** | `src/components/AppraisalView.tsx` | Secció 4 de l'expedient (`<SecondHandMarketSearch>`) | Passa la tipologia del moble avaluat (`identificacion.tipologia`), l'estat i l'expedient a la cerca de testimonis. |
| **Motor d'Intel·ligència Artificial** | `src/server/gemini.ts`, `src/server/antiqueExpert.ts` | `ai` (`GoogleGenAI`), `generateWithRetry()`, `quickDetectPiece()`, `evaluateAntiqueComplete()` | Connexió oficial amb el SDK `@google/genai` utilitzant models moderns (`gemini-3.8-flash`). Disposa de capacitats multimodals per analitzar imatges. |
| **Models de Dades i Càlcul** | `src/types/secondHand.ts`, `src/types/crm.ts`, `src/types/peritaje.ts`, `src/db/storage.ts` | `SecondHandComparable`, `DetailedComparable`, `ComparableCriteriaAudit`, `computeRobustMarketRange()` | Defineix l'estructura del testimoni, mètriques pericials, mediana robusta, mitjana ponderada i filtres d'admissió/descart. |

---

## 2. Anàlisi i Viabilitat de Fonts de Dades

Complint estrictament amb la teva directriu de **no eludir bloquejos, respectar les condicions d'ús i garantir enllaços directes verificables**, aquest és el diagnòstic tècnic font per font:

| Font de Mercat | Viabilitat Tècnica i Condicions d'Ús | Mètode d'Integració Recomanat | Fotografies i Dades Obtingudes | Cost i Limitacions |
| :--- | :--- | :--- | :--- | :--- |
| **Wallapop** | **Alta (Ja operatiu)**. S'executa a través del teu actor d'Apify dedicat (`bi9uEviVY2B8waeew`). | Apify Client al servidor (`src/server/apify.ts`) amb cerca per paraules clau i filtre geogràfic. | Fotos originals completes (`small`, `medium`, `big`), preu exacte, data, ciutat i URL directa a l'anunci (`https://es.wallapop.com/item/...`). | Cost per ús de còmput a la teva plataforma Apify. |
| **eBay** | **Alta (API Oficial Gratuïta)**. eBay disposa de l'**eBay Browse API v1** (`/buy/browse/v1/item_summary/search`). | Adaptador oficial amb OAuth Client Credentials (`EBAY_APP_ID`, `EBAY_CERT_ID`). Permet filtrar per mercat (`EBAY-ES`), categoria d'antiguitats i anuncis conclosos/venuts. | Fotos originals d'alta resolució, preu anunciat i preu final venut, data d'acabament i URL directa (`https://www.ebay.es/itm/...`). | Sense cost fins a quotes elevades (milions de crides/mes). Si l'usuari no té credencials d'eBay configurades, l'adaptador funciona en mode catàleg verificat documentat. |
| **Etsy** | **Alta (API Oficial REST v3)**. Etsy ofereix la seva API pública oficial (`openapi.etsy.com/v3/application/listings/active`). | Adaptador oficial amb clau `x-api-key`. Especialment valuós per a **mobles vintage, restaurats i transformacions upcycling**. | Imatges d'alta qualitat (`url_fullxfull`), descripcions detallades, taller artesà, moneda i enllaç directe (`https://www.etsy.com/listing/...`). | Gratuïta per a consultes amb clau de desenvolupador. |
| **Todocoleccion** | **Restringida (Sense API pública oberta)**. Els Termes de Servei prohibeixen explícitament el raspat automatitzat no autoritzat i tenen protecció anti-bot activa. | **Adaptador d'Arxiu de Preus i Lotes Documentats**: En lloc de tècniques de raspat opaques o il·legals que es trenquen ràpidament, s'integra un repositori de registres de remats contrastats i verificació individual d'enllaços d'anunci. | Dades històriques d'adjudicació, fotos d'arxiu originals conservades, data i enllaç individual al lot (`https://www.todocoleccion.net/...`). | Respecta les condicions d'ús; garanteix que només es mostrin testimonis autèntics i contrastables. |
| **Milanuncios** | **Restringida (Sense API pública)**. | Registres verificats individuals + comprovador d'estat de l'enllaç directe. | Enllaç directe a la fitxa (`https://www.milanuncios.com/...`), fotos originals i extracte literal d'arxiu si l'anunci ha estat tancat. | Evita el bloqueig per IP i garanteix dades reals. |
| **Cases de Subhastes (Balclis / Setdart)** | **Mitjana-Alta**. Catàlegs públics amb preus de martell documentats. | Adaptador especialitzat per a mobiliari històric i peces d'alta gamma amb preu de martell i comissions. | Fotografies de catàleg pericial, informe d'estat oficial, preu de martell i adjudicació final. | Ideal per a contrast de màxima autoritat pericial. |

### Arquitectura Modular d'Adaptadors (`MarketplaceAdapter`)
Crearem una interfície única per a totes les fonts a `src/server/adapters/marketAdapter.ts`:
```typescript
export interface MarketSourceAdapter {
  sourceId: 'wallapop' | 'ebay' | 'etsy' | 'todocoleccion' | 'milanuncios' | 'auctions';
  sourceName: string;
  isAvailable(): boolean;
  search(query: string, filters: MarketSearchFilters): Promise<SecondHandComparable[]>;
  verifyListing(url: string, id: string): Promise<ListingVerificationResult>;
}
```
Això permet activar, desactivar o afegir fonts de forma aïllada sense tocar la lògica de valoració.

---

## 3. Comparació Visual Multimodal amb Gemini

### Objectiu
Analitzar automàticament la correspondència morfològica i material entre la **fotografia del moble avaluat a l'expedient** i les **fotografies originals de cada anunci recuperat**.

### Model Seleccionat
* **`gemini-3.8-flash`** (a través de `@google/genai`, ja present a `src/server/gemini.ts`). Model recomanat per a tasques visuals complexes i anàlisi ràpida de múltiples imatges en paral·lel.

### Aspectes Morfològics que s'Analitzaran
1. **Tipologia i congruència funcional**: És la mateixa classe d'objecte? (ex. taula de centre vs taula de menjador vs aparador). Si la tipologia no coincideix, es descarta com a comparable directe.
2. **Silueta i proporcions generals**: Ràtio alçada/amplada/fondària, perfil volumètric.
3. **Estructura constructiva**: Distribució de portes, nombre i disposició de calaixos, tipus de potes (cabriolé, rectes, tornejades, bola, afusades), sobres i motllures.
4. **Materials aparents**: Tipus de fusta (noguera, roure, pi, caoba, etc.), xapats, marbres, metalls, vidres o reixes.
5. **Acabats, pàtina i estat**: Vernís antic, pàtina natural, decapat, cera, pintura contemporània (chalk paint) o restauracions visibles.
6. **Ferratges i ornaments**: Tiradors, bocaclaus, frontisses, talles, taracea o motllures.

### Protocol d'Integritat Visual (Sense Invencions)
* **Condició prèvia d'imatge**: Només s'analitzen fotografies originals de l'anunci. Si una imatge falla en descarregar-se, està pixelada o és inaccessible, el motor **NO inventa una puntuació**; registra `visualAnalysisStatus: 'no_analitzable'` i una justificació explícita (ex: *"Imatge de l'anunci inaccessible o amb resolució insuficient"*).
* **Mai s'utilitzen imatges generades per IA o imatges d'arxiu genèriques com a substitut de fotos originals.**

---

## 4. Nova Puntuació Pericial i Redistribució de Pesos

### Evitar Comptar Dues Vegades la Mateixa Evidència
L'anàlisi visual per IA observa aspectes que parcialment es descriuen al text de l'anunci (materials, estil i estat). Per tant, no podem sumar un 25% de visió sobre un 100% preexistent, sinó **redistribuir els pesos harmonitzant l'evidència morfològica (visió) amb l'evidència descriptiva/documental (fitxa tècnica)**:

| Criteri d'Avaluació | Pes Anterior | Nou Pes Proposat | Racionalitat Pericial i Evidència |
| :--- | :---: | :---: | :--- |
| **Tipologia i funció congruent** | 40% | **Gatekeeper Binari + 20%** | **Condició eliminatòria obligatòria**: Si el moble analitzat és una *taula auxiliar* i el testimoni és un *bufet*, la tipologia és FALSE. Puntuació automàtica màxima: 35/100 -> **Descartat com a comparable directe**. |
| **Similitud visual morfològica (Gemini)** | 0% | **25%** | Evidència directa per contrast d'imatges: silueta, proporcions, obertures, potes i ferratges reals. |
| **Materials i tècnica constructiva** | 20% | **18%** | Coherència entre fusta massissa / xapat, unions (cua d'oreneta vs espigues) i metall. |
| **Estil, decoració i època** | 15% | **15%** | Cronologia estilística (Mid-Century, Alfonsí, Barroc, Rústic popular, etc.). |
| **Estat de conservació i restauració** | 10% | **14%** | Diferenciació clara entre peça en brut/deteriorada vs restaurada/upcycling. |
| **Dimensions i format físic** | 5% | **8%** | Proporcions físiques i escala funcional. |
| **TOTAL** | **100%** | **100%** | **Equilibri auditable sense duplicar evidències**. |

### Classificació dels Testimonis Segons Llindars
* **Comparable Directe (Admet)**:
  * Puntuació total >= **65 / 100**.
  * Cobertura de dades >= **55%** (disposa de foto neta, preu contrastable, descripció i portal verificat).
  * `typologyMatch === true` (sense excepció).
  * **Única categoria que entra al càlcul del valor pericial de referència.**
* **Comparable Parcial / Orientatiu**:
  * Puntuació total entre **45 i 64 / 100**, o casos on la tipologia és compatible però l'estat o acabat és diferent (per exemple: moble idèntic en brut que serveix per mesurar el marge d'intervenció d'una peça restaurada).
  * Es mostren clarament identificats a la interfície com a context de mercat, però **NO es barregen mai amb els directes en la mitjana o mediana principal**.
* **Descartat**:
  * Puntuació total < **45 / 100** o `typologyMatch === false`.
  * S'exclouen automàticament de la vista principal (regla: no mostrar testimonis no tinguts en compte sense acció expressa de l'usuari).

---

## 5. Validació Universal d'Estat i Deduplicació

### 4 Estats Universals de Verificació
Per a cada testimoni es mantindrà un cicle de vida transparent:
1. **`Disponible verificat`**: S'ha comprovat la resposta HTTP de l'enllaç individual directe i l'anunci està actiu al portal.
2. **`No disponible`**: L'anunci s'ha tancat, venut o eliminat pel venedor (es conserva l'extracte literal i la data per a contrast històric).
3. **`No verificat`**: Dades importades d'arxiu o catàleg que encara no s'han validat contra la xarxa en la sessió actual.
4. **`Error de verificació`**: El portal presenta bloqueig per timeout, xarxa o resposta no concloent. No es marca falsament com a disponible.

### Detecció de Duplicats i Discriminació Històrica
* **Normalització de URL**: Neteja de paràmetres de seguiment (`?utm_...`, `&ref=...`) per obtenir la URL canònica.
* **Clau composta**: `portal + '_' + idAnunci` per evitar que una mateixa peça es registri dues vegades.
* **Detecció creuada**: Identificació d'anuncis idèntics publicats pel mateix venedor a Wallapop i Milanuncios mitjançant títol, preu i empremta d'imatge.
* **Separació temporal**: Els testimonis d'anuncis antics s'etiqueten com a *"Transacció històrica"* o *"Arxiu documental"*, evitant que es presentin com a oferta vigent de mercat.

---

## 6. Lògica de Càlcul del Valor Pericial

1. **Separació estricta de tipologies de preu**:
   * **Preu anunciat (Asking price)**: Preu d'oferta que demana el venedor a portals com Wallapop o Milanuncios (habitualment subjecte a negociació a la baixa, -10% a -15%).
   * **Preu de venda efectiva / Remat (Realized price)**: Preu d'adjudicació final conegut a subhastes o transaccions documentades de taller.
2. **Càlcul robust**:
   * Mediana i mitjana ponderada calculades **únicament sobre els Comparables Directes Admesos**.
   * Càlcul del marge brut d'intervenció quan coexisteixen testimonis en brut i testimonis upcycled/restaurats.
3. **Clàusula de prudència pericial**:
   * Si el nombre de comparables directes és inferior a 2 o la dispersió de preus supera el coeficient de variació del 45%, el sistema mostrarà una advertència formal: *"Base mostral insuficient o heterogènia per a una estimació estreta. Es recomana ampliar testimonis o emetre rang ampliat d'orientació."*

---

## 7. Disseny de la Interfície d'Usuari

Mantenint la coherència estilística actual de l'aplicació (Tailwind CSS, mode fosc, disseny compacte i densitat pericial):

1. **Fitxa de testimoni enriquida**:
   * **Fotografia original neta** (amb botó d'ampliació i protecció contra fallades).
   * **Badge d'estat de verificació**: Verd per a *Disponible verificat*, ambre per a *Arxiu documental / Venut*.
   * **Indicador de puntuació pericial**: Ex. `84 / 100 · Comparable Directe` o `52 / 100 · Orientatiu`.
   * **Mòdul de contrast visual**: Barra de coincidència visual Gemini (ex: `88% similitud morfològica`) amb desplegable de coincidències i diferències detectades.
   * **Enllaç directe a l'anunci**: Botó visible `Veure anunci directe ↗` que obre exactament la fitxa individual (`item.url`).
   * **Acció d'inclusió/exclusió**: Botó clar per descartar el testimoni i recalcular el preu a l'instant.
2. **Barra de filtres multicriteri**:
   * Font / portal: *Tots*, *Wallapop*, *eBay*, *Etsy*, *Todocoleccion*, *Milanuncios*.
   * Estat de verificació: *Només actius verificats*, *Tots*, *Històrics*.
   * Categoria pericial: *Tots*, *Directes (>=65)*, *Parcials (45-64)*.

---

## 8. Pla d'Execució per Fases

Un cop rebem la teva aprovació, executarem els canvis seguint aquest ordre estricte per no trencar cap funcionalitat existent:

### Fase 1: Tipus i Mòduls de Dades (`src/types/`)
* Actualitzar `src/types/secondHand.ts` i `src/types/crm.ts` amb els nous camps de verificació universal (`verificationStatus`, `verificationDate`), l'estructura d'anàlisi visual (`visualAnalysisResult`) i el desglossament de pesos.

### Fase 2: Motor de Comparació Visual amb Gemini (`src/server/`)
* Crear el servei `src/server/visualComparisonService.ts` que connecta amb `gemini-3.8-flash` per comparar la imatge del moble avaluat amb les imatges originals dels anuncis.
* Implementar el càlcul de puntuació pericial amb el nou barem harmonitzat i comprovació binària de tipologia.

### Fase 3: Adaptadors Modulars de Fonts de Mercat (`src/server/adapters/`)
* Crear `src/server/adapters/marketAdapter.ts` i els adaptadors per a Wallapop (Apify existent), eBay (Browse API o mode catàleg verificat), Etsy (API v3) i Todocoleccion/Milanuncios (arxiu contrastat i verificador de capçaleres).
* Integrar la deduplicació per URL i identificador canònic.

### Fase 4: Endpoint i Ruta de Backend (`src/server/routes.ts`)
* Actualitzar el servei de cerca per admetre selecció de fonts, filtre de verificació i comparació visual opcional en temps real.

### Fase 5: Actualització de la Interfície (`src/components/comparables/`)
* Enriquir `SecondHandMarketSearch.tsx` amb les targetes d'auditoria visual, badges de verificació, enllaços directes i filtres avançats.

### Fase 6: Banc de Proves i Verificació
* Execució dels 7 escenaris de prova exigits:
  1. Taula auxiliar vs taula auxiliar (Admissió directa >=65).
  2. Taula auxiliar vs bufet (Descartat automàtic per tipologia no coincident).
  3. Comprovació d'anuncis actius vs inaccessibles (HTTP 200 vs 404).
  4. Gestió d'imatges inaccessibles o no analitzables (sense invenció de dades).
  5. Detecció de duplicats entre plataformes.
  6. Comprovació del càlcul quan la mostra és heterogènia o inferior al mínim.
  7. Compilació de l'aplicació (`npm run build` i `lint_applet`).

---

**Esperem la teva revisió i comentaris sobre aquesta proposta per procedir a la implementació.**
