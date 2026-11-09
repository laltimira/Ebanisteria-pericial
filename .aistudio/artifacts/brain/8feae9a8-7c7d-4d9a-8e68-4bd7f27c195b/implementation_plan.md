# Pla d'implementació: Determinisme d'Estil, Reparacions Estructurals a l'Upcycling i Lògica Transparent Dinàmica

## Estat d'implementació: COMPLETAT

### 1. Determinisme d'estil i època per al mateix moble
- [x] Afegida memòria cau d'anàlisi pericial (`analysisCache` i `quickDetectCache`) basada en hash visual del fitxer i nom de la peça a `src/server/antiqueExpert.ts`.
- [x] Fixada la temperatura de la crida a `temperature: 0.1` i llavor (`seed: 42`) per a estabilitat forense.
- [x] Directiva de coherència pericial: el mateix moble manté de forma estricta el seu estil històric, època datada i fusta principal en reanalitzar-lo.

### 2. Reparacions estructurals obligatòries a les pautes d'Upcycling
- [x] Actualitzades totes les pautes d'upcycling (`isDesk`, `isSideboard`, `isChair`, `isChest`, taules i generals) a `src/utils/technicalAssessmentGenerator.ts`:
  - **Fase 1 sempre dedicada a**: *Sanejament, Desmuntatge i Consolidació Estructural Prèvia* (reencolat d'unions de caixa i metxa, serjants Bessey, alineament de xassís, calçat de guies de calaix i biocida antixilòfags Corpol).
  - Les fases cosmètiques (decapat, imprimació bloquejadora, pintura mineral de tendència i oli-cera al sobre) passen a les fases posteriors.
- [x] Les opcions de tendència (`trend-japandi`, `trend-dark-chic`, `trend-botanical`) inclouen aquesta Fase 1 de taller detallada pas a pas amb eines, temps i procediments reversibles.

### 3. Viabilitat econòmica i despeses coherentment vinculades
- [x] `generateCoherentPlannedExpenses`: cada llistat de despeses d'upcycling inclou tant els materials de reparació estructural (`Cola de fuster estructural d'alta resistència, massilla noble i falques` i `Biocida Corpol`) com els materials d'acabat de disseny (`Pintura mineral a la tisa / esmalt profund`, `Imprimació bloquejadora`, `Oli-cera Osmo`, `Tiradors contemporanis`, `Abrasius` i `Folrat interior`).
- [x] La viabilitat econòmica suma automàticament les hores de taller i els costos de materials de les fases estructurals dins de l'enfocament d'upcycling.

### 4. Lògica transparent del preu de venda adaptada a cada projecte
- [x] Substituït el bloc estàtic de l'escriptori roll-top a `src/components/AppraisalView.tsx` (pestanya 4):
  - Títol dinàmic amb la tipologia i estil del moble analitzat (`sanitizeFurnitureTitle`).
  - Targeta d'adquisició amb el preu real i estat de la fusta avaluada.
  - Targeta de mà d'obra de taller desglossada en reparació estructural i acabat de disseny per a les hores i tarifa reals.
  - Targeta de despeses amb els materials concrets del projecte.
  - Justificació de mercat dinàmica: comparativa amb botigues d'antiquaris de Barcelona/Girona per a la mateixa tipologia, comparativa amb moble modern d'aglomerat industrial i percepció de valor per al comprador particular a Wallapop o Instagram.

### 5. Introducció de noves fotografies des de la pestanya «Moble i detalls»
- [x] Renombrada la pestanya 1 a **«1. Moble i detalls»** a la barra superior de navegació.
- [x] Integrat botó d'acció ràpida **«+ Afegir fotos»** a la capçalera del visualitzador fotogràfic, admetent pujada múltiple d'arxius, càmera de dispositiu i compressió automàtica `optimizeImageForAnalysis`.
- [x] Afegida casella d'acció directa **«+ Foto»** a la tira inferior de miniatures per afegir imatges en un sol clic.
- [x] Integrada l'opció **«Per URL»** per enganxar enllaços directes a imatges web amb etiqueta descriptiva opcional.
- [x] Afegida la possibilitat d'eliminar fotografies individuals amb confirmació de seguretat, definir qualsevol foto com a portada principal i reordenar-les (`Anterior`/`Següent`).
- [x] Estat buit amigable quan l'expedient no disposa encara de fotografies, amb dropzone i botons d'acció immediata.
- [x] Persistència automàtica de les noves fotografies a l'expedient (`mediaList`, `images` i `previewImage`).

### 6. Cascading dinàmic d'estat de peces i Lògica del preu de venda suggerit
- [x] Selecció dinàmica d'estat a `PartEditModal.tsx` que ajusta automàticament hores, costos, patologies i intervencions segons l'estat seleccionat (impecable -> 0.25h, 5€, sense patologies; desgast -> 1.0h, 18€; danys -> 3.0h, 40€; crític -> 5.5h, 75€).
- [x] Adaptació dinàmica de `generateComprehensiveGuidelines` i `generateCoherentPlannedExpenses` quan les peces estan en estat impecable o sense corc/sense danys estructurals.
- [x] Exportació de `deriveDiagnosisFromParts` per sincronitzar integritat estructural, risc biològic, estat de superfícies i viabilitat en funció de les peces reals.
- [x] Vinculació integral en temps real a `updatePartsAndSave` (`AppraisalView.tsx`) per recalcular i persistir automàticament diagnòstic, pautes, despeses previstes i kit publicitari en afegir, editar o eliminar qualsevol peça.
- [x] Canvi de títol a "Lògica del preu de venda suggerit" a la Pestanya 4 (Viabilitat econòmica) amb etiqueta/badge, subtítol i 4 targetes de desglossament totalment dinàmiques segons l'estat i peces del moble analitzat.
- [x] Verificació de build (`compile_applet`) i linter (`lint_applet`) superades amb èxit (HTTP 200).
