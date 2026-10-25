# Pla d'implementació: Millores d'Intervenció, Abans/Després i Mobles Preferits per URL

## Estat d'implementació: COMPLETAT

### 1. Fotografies del resultat i comparador «Abans/Després» (Secció Anunci i Venda)
- [x] Afegit camp persistent `restorationAfterPhotos` al tipus `AppraisalDossier`.
- [x] Integrat component de càrrega de fotografies de la peça acabada amb optimització automàtica del fitxer (`optimizeImageForAnalysis`) a la pestanya 5 (`publicitat_venda`).
- [x] Creat comparador visual interactiu:
  - **Mode costat a costat (Split)**: contrast immediat de l'estat inicial vs. acabat final de taller.
  - **Mode lliscat interactiu (Slider)**: comparativa dinàmica horitzontal amb tirador de lliscament de 0% a 100%.

### 2. Lògica de càlcul de les mètriques d'intervenció
- [x] Corregit el bug on les hores es mantenien estàtiques: anteriorment `diagnosis.totalEstimatedHours` estava fixat en crear les parts i no s'actualitzava en canviar d'enfocament.
- [x] Ara a `handleSwitchApproach`, en alternar entre *Conservació històrica* i *Upcycling contemporani*, les hores i els costos es recalculen sumant les fases actives del protocol escollit:
  $$\text{Hores totals} = \sum_{\text{fase} \in \text{fasesActives}} \text{fase.estimatedHours}$$
  $$\text{Cost previst materials} = \sum_{\text{fase} \in \text{fasesActives}} \text{fase.estimatedCost}$$
  $$\text{Mà d'obra} = \text{Hores totals} \times \text{Preu hora taller (€/h)}$$
- [x] Afegit bloc explicatiu transparent a la pestanya 3 amb el desglossament de fases de conservació vs upcycling.

### 3. Alta de mobles preferits per URL (Watchlist)
- [x] Afegit el botó `+ Afegir moble per URL` a la capçalera de mobles preferits.
- [x] Creat modal `AddFurnitureUrlModal` amb:
  - Reconeixement automàtic de plataforma/origen a partir del domini (Wallapop, Todocolección, eBay, Milanuncios, Etsy, etc.).
  - Extracció del títol suggerit a partir de l'slug de la URL.
  - Camp de preu en euros (€).
  - Fotografia per URL o per fitxer local (amb compressió automàtica).
  - Captura de metadades addicionals: categoria, estil, època estimada, ubicació, venedor, estat i notes personals.
- [x] Dissenyada la **Targeta resum del moble** a la graella de preferits amb fotografia, insígnia d'origen, insígnia de preu, dades d'ubicació/venedor, botó d'enllaç original i botó `Avaluar al taller` que obre directament el peritatge.
