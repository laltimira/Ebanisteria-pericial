import {
  InventoryItem,
  RadarOpportunity,
  WatchlistItem,
  RestorationPlan,
  CRMContact,
  HistoricalSaleCalibration,
  MultiChannelListing,
  MaterialRecord
} from '../types/crm.ts';
import { AppraisalDossier } from '../types/peritaje.ts';
import { SAMPLE_CASES } from '../server/sampleCases.ts';

export const INITIAL_DEMO_DATA = {
  // ----------------- EVALUACIONS (HISTÒRIC INICIAL BUIT) -----------------
  evaluations: [] as AppraisalDossier[],

  // ----------------- RADAR OPPORTUNITIES (SENSE DADES DEMO) -----------------
  radarOpportunities: [] as RadarOpportunity[],

  // ----------------- WATCHLIST -----------------
  watchlist: [
    {
      id: 'watch-001',
      opportunityId: 'radar-demo-001',
      title: 'Mirall cornucòpia tallat en fusta daurada amb pa d\'or',
      source: 'Wallapop',
      url: 'https://es.wallapop.com/search?keywords=espejo%20cornucopia%20pan%20de%20oro%20antiguo',
      imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
      initialPrice: 120,
      currentPrice: 85,
      firstDetectedDate: '28/09/2026',
      lastCheckedDate: 'Avui, 10:14',
      priceHistory: [
        { date: '28/09/2026', price: 120 },
        { date: '01/10/2026', price: 100 },
        { date: '04/10/2026', price: 85 }
      ],
      score: 92,
      probableValue: 450,
      alerts: ['Baixada de preu: 120€ → 85€ (-29%)', 'Dins del teu preu màxim recomanat (180€)'],
      notes: 'Contactar amb el venedor per recollir en mà aquest dissabte.'
    },
    {
      id: 'watch-002',
      opportunityId: 'radar-demo-006',
      title: 'Aparador bufet Mid-Century Modern de fusta de teca danesa',
      source: 'Wallapop',
      url: 'https://es.wallapop.com/search?keywords=aparador%20teca%20vintage%20nordico',
      imageUrl: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80',
      initialPrice: 220,
      currentPrice: 190,
      firstDetectedDate: '02/10/2026',
      lastCheckedDate: 'Avui, 08:30',
      priceHistory: [
        { date: '02/10/2026', price: 220 },
        { date: '04/10/2026', price: 190 }
      ],
      score: 90,
      probableValue: 750,
      alerts: ['Rebaixa de 30 €', 'Possibilitat de marge net > 450 €'],
      notes: 'Venedor disposat a negociar si es recull amb furgoneta.'
    }
  ] as WatchlistItem[],

  // ----------------- 4 INVENTORY PIECES -----------------
  inventory: [
    {
      id: 'inv-001',
      code: 'INV-2026-001',
      dossierId: 'bargueno-toledano-xvii',
      name: 'Bargueño toledà sobre taquilló amb fiadors de forja',
      category: 'Bargueños i Escriptoris',
      style: 'Barroc Espanyol',
      period: 'c. 1650',
      photos: [SAMPLE_CASES[0].previewImage],
      status: 'comprat',
      acquisitionCost: 1200,
      restorationCostEstimated: 150,
      restorationCostActual: 60,
      shippingCost: 80,
      totalCost: 1340,
      estimatedMarketValue: 5200,
      targetSellingPrice: 4900,
      physicalLocation: 'Taller central (Nau 2, Eixample)',
      dimensions: { height: '148', width: '108', depth: '46' },
      materialsSummary: 'Noguera massissa, os gravat, ferro forjat',
      vendorName: 'Família Mendoza (Toledo)',
      opportunityScore: 88,
      createdAt: '02/10/2026',
      updatedAt: '03/10/2026',
      isDemo: true
    },
    {
      id: 'inv-002',
      code: 'INV-2026-002',
      name: 'Paraigüer modernista de ferro fos amb motiu floral',
      category: 'Paraigüers',
      style: 'Modernisme Català',
      period: 'c. 1905',
      photos: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80'],
      status: 'en_restauracio',
      acquisitionCost: 45,
      restorationCostEstimated: 35,
      restorationCostActual: 20,
      shippingCost: 0,
      totalCost: 65,
      estimatedMarketValue: 320,
      targetSellingPrice: 290,
      physicalLocation: 'Banc de restauració (Taller Gràcia)',
      dimensions: { height: '82', width: '44', depth: '24' },
      materialsSummary: 'Ferro fos i safata de zenc',
      vendorName: 'Particular Wallapop (Jordi R.)',
      opportunityScore: 91,
      createdAt: '20/09/2026',
      updatedAt: '01/10/2026',
      isDemo: true
    },
    {
      id: 'inv-003',
      code: 'INV-2026-003',
      dossierId: 'comoda-bombee-luis-xv',
      name: 'Còmoda bombée Lluís XV amb marbre Rouge Griotte',
      category: 'Còmodes',
      style: 'Rococó Francès',
      period: 'c. 1755',
      photos: [SAMPLE_CASES[1].previewImage],
      status: 'publicat',
      acquisitionCost: 3200,
      restorationCostEstimated: 350,
      restorationCostActual: 320,
      shippingCost: 150,
      totalCost: 3670,
      estimatedMarketValue: 8350,
      targetSellingPrice: 7900,
      physicalLocation: 'Showroom / Galeria privada',
      dimensions: { height: '86', width: '114', depth: '58' },
      materialsSummary: 'Roure, palisandre, amarant, marbre, bronze ormolú',
      vendorName: 'Subhasta Drouot París',
      opportunityScore: 82,
      createdAt: '28/09/2026',
      updatedAt: '03/10/2026',
      isDemo: true
    },
    {
      id: 'inv-004',
      code: 'INV-2026-004',
      name: 'Taula d\'ales anglesa Reina Anna en caoba de Cuba',
      category: 'Taules',
      style: 'Reina Anna Georgià',
      period: 'c. 1750',
      photos: ['https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80'],
      status: 'venut',
      acquisitionCost: 180,
      restorationCostEstimated: 60,
      restorationCostActual: 45,
      shippingCost: 35,
      totalCost: 260,
      estimatedMarketValue: 650,
      targetSellingPrice: 620,
      actualSoldPrice: 620,
      soldDate: '25/09/2026',
      soldChannel: 'Todocoleccion Pro',
      profitActual: 360,
      roiActual: 138,
      physicalLocation: 'Entregada al client (Barcelona)',
      materialsSummary: 'Caoba de Cuba massissa',
      buyerName: 'Marta Soler (Arquitecta Interiorista)',
      opportunityScore: 78,
      createdAt: '15/09/2026',
      updatedAt: '25/09/2026',
      isDemo: true
    }
  ] as InventoryItem[],

  // ----------------- 3 RESTORATION PLANS -----------------
  restorationPlans: [
    {
      id: 'plan-001',
      pieceId: 'inv-002',
      pieceName: 'Paraigüer modernista de ferro fos',
      category: 'Paraigüers / Metalls',
      type: 'conservacio',
      totalEstimatedHours: 4,
      totalActualHours: 2.5,
      totalEstimatedCost: 35,
      totalActualCost: 18,
      status: 'en_curs',
      securityWarnings: [
        'No utilitzar mai disc radial abrasiva sobre ferro fos modernista per no eliminar el detall de fosa.',
        'La fosa antiga és trencadissa davant d\'impactes forts; evitar cops en manipular.',
        'No aplicar esmalts sintètics brillants de ferreteria; emprar cera microcristal·lina amb pigment de grafit.'
      ],
      steps: [
        {
          stepNumber: 1,
          stepName: 'Documentació inicial',
          objective: 'Registrar fotogràficament l\'estat de partida, marques de fosa i estat de la safata de zenc.',
          materials: ['Càmera / Mòbil', 'Llum rasanta'],
          tools: ['Llanterna LED 365nm (UV)'],
          quantity: '8 fotos',
          procedureText: 'Prendre fotos a 45 graus de les unions, la part posterior de la base i les ranures de recollida.',
          estimatedHours: 0.5,
          estimatedCost: 0,
          risks: ['Cap'],
          impactOnAuthenticity: 'Imprescindible per demostrar autenticitat al futur comprador',
          impactOnValue: 'Positiu (+10%)',
          completed: true
        },
        {
          stepNumber: 2,
          stepName: 'Diagnòstic de l\'òxid',
          objective: 'Distingir l\'òxid superficial protector de possibles descamacions cavitàries.',
          materials: ['Lupa 10x'],
          tools: ['Rascador de fusta de boix'],
          quantity: '1 inspecció',
          procedureText: 'Comprovar si l\'òxid s\'aixeca en làmines o és una pàtina marró fosca estable.',
          estimatedHours: 0.5,
          estimatedCost: 0,
          risks: ['Cap'],
          impactOnAuthenticity: 'Neutre',
          impactOnValue: 'Neutre',
          completed: true
        },
        {
          stepNumber: 3,
          stepName: 'Desmuntatge i neteja mecànica suau',
          objective: 'Retirar brutícia acumulada i restes de pintura sintètica sense ferir el metall.',
          materials: ['Alcohol isopropílic', 'Drap de cotó'],
          tools: ['Raspall de filaments de llautó fi', 'Pincell de truja dura'],
          quantity: '100 ml alcohol',
          procedureText: 'Raspallar manualment amb moviments circulars suaus. Netejar la safata de zenc amb aigua i sabó neutre.',
          estimatedHours: 1.5,
          estimatedCost: 8,
          risks: ['Ratllades si s\'utilitza raspall d\'acer'],
          impactOnAuthenticity: 'Preserva la textura original',
          impactOnValue: 'Alt (+25%)',
          completed: false
        },
        {
          stepNumber: 4,
          stepName: 'Estabilització i protecció final',
          objective: 'Aïllar el metall de la humitat ambiental mitjançant capa reversible.',
          materials: ['Cera microcristal·lina Renaissance Wax', 'Pigment grafit natural'],
          tools: ['Drap de cotó net', 'Raspall de sabates suau per fregar'],
          quantity: '15 g cera',
          procedureText: 'Aplicar capa molt fina de cera al bany maria lleuger. Deixar assecar 20 minuts i fregar fins a obtenir una lluentor satinada de fosa noble.',
          estimatedHours: 1.5,
          estimatedCost: 10,
          risks: ['Excés de cera que quedi blanquinosa'],
          impactOnAuthenticity: '100% reversible segons criteris ICOM-CC',
          impactOnValue: 'Molt alt (+30%)',
          completed: false
        }
      ],
      isDemo: true
    },
    {
      id: 'plan-002',
      pieceId: 'inv-001',
      pieceName: 'Bargueño toledà s. XVII',
      category: 'Mobiliari / Fusta massissa',
      type: 'conservacio',
      totalEstimatedHours: 6,
      totalActualHours: 3,
      totalEstimatedCost: 50,
      totalActualCost: 35,
      status: 'en_curs',
      securityWarnings: [
        'Prohibit decapar amb sosa càustica o decapants químics agressius.',
        'No utilitzar coles blanques viníliques (PVA) als calaixos; emprar exclusivament cola calenta de conill (reversible).',
        'Conservar la pàtina de cera centenària de la noguera.'
      ],
      steps: [
        {
          stepNumber: 1,
          stepName: 'Desparasitació preventiva per anòxia',
          objective: 'Garantir absència total d\'insectes xilòfags (corc) a les darreres de pi.',
          materials: ['Permetrina al 0.2% en dissolvent desaromatitzat'],
          tools: ['Xeringa amb agulla hipodèrmica', 'Plàstic barrera'],
          quantity: '250 ml',
          procedureText: 'Injectar orifici a orifici a la base del taquilló i embolicar en bossa estanca durant 21 dies.',
          estimatedHours: 2,
          estimatedCost: 18,
          risks: ['Cap'],
          impactOnAuthenticity: 'Conserva la integritat física',
          impactOnValue: 'Crític per a la venda (+40%)',
          completed: true
        }
      ],
      isDemo: true
    },
    {
      id: 'plan-003',
      pieceId: 'inv-003',
      pieceName: 'Còmoda bombée Lluís XV',
      category: 'Marqueteria',
      type: 'restauracio',
      totalEstimatedHours: 12,
      totalActualHours: 12,
      totalEstimatedCost: 80,
      totalActualCost: 75,
      status: 'completat',
      securityWarnings: [
        'La xapa de palisandre de 2.5 mm s\'ha d\'encolar amb pressió controlada per no trencar les corbes.',
        'Usar exclusivament goma laca Lemon descerada a monyeca.'
      ],
      steps: [
        {
          stepNumber: 1,
          stepName: 'Reencolat de xapa aixecada',
          objective: 'Tornar a adherir els 3 cm de filetejat d\'amarant.',
          materials: ['Cola calenta d\'ossos i pells'],
          tools: ['Gat d\'ajustador', 'Falques de suro'],
          quantity: '30 g cola',
          procedureText: 'Escalfar la cola animal a 60ºC, netejar restes antigues amb aigua tèbia i aplicar sota pressió 24h.',
          estimatedHours: 3,
          estimatedCost: 15,
          risks: ['Desplaçament de la xapa'],
          impactOnAuthenticity: 'Tècnica idèntica al segle XVIII',
          impactOnValue: 'Garanteix el preu de galeria (+35%)',
          completed: true
        }
      ],
      isDemo: true
    }
  ] as RestorationPlan[],

  // ----------------- 5 CRM CONTACTS -----------------
  crmContacts: [
    {
      id: 'crm-001',
      name: 'Marta Soler i Valls',
      category: 'contacte',
      company: 'Soler Interiorisme & Arquitectura',
      type: 'comprador',
      stage: 'postvenda',
      email: 'marta@solerinteriorisme.cat',
      phone: '+34 612 345 678',
      location: 'Barcelona (Eixample Dret)',
      budgetRange: { min: 400, max: 2500 },
      favoriteStyles: ['Modernisme Català', 'Mid-Century Modern', 'Reina Anna'],
      favoriteCategories: ['Taules', 'Paraigüers', 'Cadires Thonet', 'Làmpades'],
      totalPurchasedEur: 620,
      notes: 'Clienta habitual. Busca mobles amb caràcter i història per a projectes de reforma a l\'Eixample i Gràcia.',
      lastContactDate: '26/09/2026',
      nextActionDate: '10/10/2026',
      nextActionText: 'Presentar el paraigüer modernista restaurat un cop finalitzat el pla de cera.',
      associatedPieceIds: ['inv-004', 'inv-002'],
      isDemo: true
    },
    {
      id: 'crm-002',
      name: 'Pere Casadevall',
      category: 'contacte',
      company: 'Antiguitats Casadevall',
      type: 'anticuari',
      stage: 'negociacio',
      email: 'pere@casadevall-antiguitats.com',
      phone: '+34 689 987 654',
      location: 'Girona (Barri Vell)',
      budgetRange: { min: 2000, max: 10000 },
      favoriteStyles: ['Barroc Espanyol', 'Carles IV', 'Lluís XV'],
      favoriteCategories: ['Bargueños', 'Còmodes bombée', 'Taquillons'],
      totalPurchasedEur: 0,
      notes: 'Antiquari degà amb cartera de compradors internacionals. Molt interessat en el bargueño toledà del XVII.',
      lastContactDate: '01/10/2026',
      nextActionDate: '06/10/2026',
      nextActionText: 'Enviar dossier oficial complet per acordar preu de comissió en venda.',
      associatedPieceIds: ['inv-001'],
      isDemo: true
    },
    {
      id: 'crm-003',
      name: 'Jordi Roure (Venedor i buidatges)',
      category: 'proveidor',
      specialty: 'Buidatges de pisos i immobles antics',
      type: 'venedor',
      stage: 'venut',
      email: 'j.roure.bcn@gmail.com',
      phone: '+34 670 112 233',
      location: 'Barcelona (Poble Sec)',
      favoriteStyles: [],
      favoriteCategories: ['Buidatges de pisos antics'],
      notes: 'Treballa en buidatge d\'habitatges antics. Contacte clau per rebre avisos exclusius de mobles recuperats.',
      lastContactDate: '20/09/2026',
      nextActionDate: '15/10/2026',
      nextActionText: 'Preguntar si té noves entrades de buidatges previstos aquest mes.',
      associatedPieceIds: ['inv-002'],
      isDemo: true
    },
    {
      id: 'crm-004',
      name: 'Elisenda Puig',
      category: 'contacte',
      company: 'Col·leccionista Privada',
      type: 'colleccionista',
      stage: 'interessat',
      email: 'elisenda.puig@me.com',
      phone: '+34 655 443 322',
      location: 'Sant Cugat del Vallès',
      budgetRange: { min: 1000, max: 6000 },
      favoriteStyles: ['Modernisme', 'Art Déco', 'Miralls daurats'],
      favoriteCategories: ['Miralls de sol', 'Consoles daurades', 'Paraigüers'],
      notes: 'Col·lecciona peces amb pa d\'or genuí i fosa modernista.',
      lastContactDate: '29/09/2026',
      nextActionDate: '08/10/2026',
      nextActionText: 'Avisar si es confirma la compra del mirall cornucòpia.',
      associatedPieceIds: [],
      isDemo: true
    },
    {
      id: 'crm-005',
      name: 'Mestre Joan Fuster',
      category: 'proveidor',
      company: 'Taller Fuster & Ebenistes Associats',
      specialty: 'Ebanisteria fina, tornejats i xapa d\'arrel',
      type: 'restaurador',
      stage: 'contactat',
      email: 'taller@fuster-restauracio.cat',
      phone: '+34 938 765 432',
      location: 'Manresa (Bages)',
      favoriteStyles: [],
      favoriteCategories: ['Ebanisteria fina', 'Marqueteria Boulle', 'Talla'],
      notes: 'Col·laborador artesà de màxima confiança per a feines de torn i tornejat de potes malmeses.',
      lastContactDate: '18/09/2026',
      associatedPieceIds: ['inv-003'],
      isDemo: true
    },
    {
      id: 'crm-006',
      name: 'Transports TransMobles Express',
      category: 'proveidor',
      company: 'TransMobles Catalunya SL',
      specialty: 'Transport i lliurament de mobiliari delicat a domicili',
      type: 'transportista',
      stage: 'contactat',
      email: 'logistica@transmobles.cat',
      phone: '+34 934 882 119',
      location: 'L\'Hospitalet de Llobregat',
      favoriteStyles: [],
      favoriteCategories: ['Transport amb plataforma i mantes'],
      notes: 'Furgoneta equipada amb plataforma elevadora i ancoratges. Tarifa comarcal acordada: 35€ / moble.',
      lastContactDate: '25/09/2026',
      isDemo: true
    }
  ] as CRMContact[],

  // ----------------- CALIBRACIONS (BUIT) -----------------
  calibrations: [] as HistoricalSaleCalibration[],

  // ----------------- 10 MATERIALS RECORDS -----------------
  materials: [
    {
      id: 'mat-001',
      name: 'Cera microcristal·lina Renaissance Wax',
      category: 'ceres',
      usage: 'Protecció final de metalls (ferro fos, llautó, bronze) i fustes nobles.',
      compatibility: 'Universal; altament estable quimicament i lliure d\'àcids.',
      risks: 'Cap si s\'aplica amb capa finíssima. No greixosa.',
      applicationProcedure: 'Fregar amb drap de cotó, esperar 15 minuts i polir suaument a mà.',
      averageCostUnit: '24 € / 200 ml',
      verifiedSource: 'British Museum Conservation Protocols'
    },
    {
      id: 'mat-002',
      name: 'Cola calenta de conill (proteïna animal)',
      category: 'adhesius',
      usage: 'Encolat de calaixos, xapes de marqueteria i unions de fusta històrica.',
      compatibility: 'Totalment reversible amb humitat tèbia. Imprescindible en mobiliari s. XVI-XIX.',
      risks: 'No utilitzar si es deixa assecar fora de temperatura (>65ºC crema les proteïnes).',
      applicationProcedure: 'Disoldre perles al bany maria a 55-60ºC amb aigua destil·lada. Aplicar ràpid amb pinzell.',
      averageCostUnit: '18 € / 500 g',
      verifiedSource: 'Roubo, L\'Art du Menuisier (1769)'
    },
    {
      id: 'mat-003',
      name: 'Goma laca Lemon Flake descerada',
      category: 'goma_laca',
      usage: 'Vernissat tradicional a monyeca (French Polish) en mobles neoclàssics i vuitcentistes.',
      compatibility: 'Compatible amb xapes de noguera, caoba, palisandre i fruiteres.',
      risks: 'Sensible a l\'alcohol i aients calents directes.',
      applicationProcedure: 'Disoldre al 15-20% en alcohol etílic pur de 99.9%. Aplicar amb monyeca de cotó i lli amb gotes d\'oli de vaselina.',
      averageCostUnit: '32 € / 500 g',
      verifiedSource: 'ICOM-CC Wood & Furniture Group'
    },
    {
      id: 'mat-004',
      name: 'Resina Paraloïd B-72 en perles',
      category: 'adhesius',
      usage: 'Consolidació de fustes debilitades per corc i fixació de policromies.',
      compatibility: 'Copolímer acrílic d\'etil-metacrilat soluble en acetona o toluè.',
      risks: 'Evitar concentracions >15% que puguin deixar brillantor plàstica superficial.',
      applicationProcedure: 'Disoldre al 5-10% en acetona tècnica i aplicar per impregnació o injecció.',
      averageCostUnit: '28 € / 500 g',
      verifiedSource: 'Institut del Patrimoni Cultural d\'Espanya (IPCE)'
    },
    {
      id: 'mat-005',
      name: 'Bàlsam de cera de bresca verge amb trementina destil·lada',
      category: 'ceres',
      usage: 'Nutrició profunda de mobles de noguera, roure i castanyer dels segles XVI-XVIII.',
      compatibility: 'Madera massissa nua o encerada prèviament.',
      risks: 'Excés de producte atrau pols si no s\'elimina amb drap sec.',
      applicationProcedure: 'Batre al bany maria cera d\'abella (70%) i cera carnauba (30%) en essència pura de trementina vegetal.',
      averageCostUnit: '16 € / 500 ml',
      verifiedSource: 'Gremi de Restauradors de Catalunya'
    },
    {
      id: 'mat-006',
      name: 'Permetrina biocida no aquosa (Xilamón / Desparasitador)',
      category: 'adhesius',
      usage: 'Eliminació i prevenció de larves de corc (Anobium punctatum).',
      compatibility: 'Dissolvent desaromatitzat que no alça les fibres ni taca la fusta.',
      risks: 'Treballar en espais ventilats amb mascareta de vapors orgànics.',
      applicationProcedure: 'Injecció amb xeringa forat a forat i pinzellat abundant en parts sense vernís (darreres i fons).',
      averageCostUnit: '22 € / 1000 ml',
      verifiedSource: 'Laboratori de Control Biològic del Moble'
    },
    {
      id: 'mat-007',
      name: 'Fusta de noguera catalana / espanyola seca (Juglans regia)',
      category: 'fustes',
      usage: 'Fabricació de peces noves d\'empelt o reintegració de pèrdues en mobles barrocs.',
      compatibility: 'Veta compacta amb pètina castanya daurada càlida.',
      risks: 'Verificar humitat relativa de la fusta (<10%) per evitar alabeig futur.',
      applicationProcedure: 'Tallar seguint l\'orientació de la fibra de la peça original.',
      averageCostUnit: '65 € / tauló 1m x 25cm x 4cm',
      verifiedSource: 'Assecadors d\'arbres autòctons'
    },
    {
      id: 'mat-008',
      name: 'Pigment de grafit natural micronitzat',
      category: 'metalls',
      usage: 'Acabat de ferralla antiga i paraigüers de ferro fos.',
      compatibility: 'Barrejat amb cera microcristal·lina o oli de llinosa bullit.',
      risks: 'Cap.',
      applicationProcedure: 'Afegir un 5% de pigment a la cera tèbia i estendre.',
      averageCostUnit: '12 € / 250 g',
      verifiedSource: 'Serrallers d\'art tradicional'
    },
    {
      id: 'mat-009',
      name: 'Pa d\'or fi de 22 quirats (llibrets)',
      category: 'metalls',
      usage: 'Reintegració de pèrdues de daurat en cornucòpies i motllures de mirall.',
      compatibility: 'Aplicació a l\'aigua sobre bol d\'Armènia vermell o groc amb cua de conill.',
      risks: 'Molt fràgil; requereix polidor d\'àgata per al brunyit.',
      applicationProcedure: 'Tallar sobre coixinet de daurador i col·locar amb pometa de pèl.',
      averageCostUnit: '55 € / llibret 25 fulls',
      verifiedSource: 'Tallers de Daurat de Barcelona'
    },
    {
      id: 'mat-010',
      name: 'Àcid oxàlic (Sal d\'acelgues)',
      category: 'vernis',
      usage: 'Neteja de taques negres d\'aigua o òxid en sobres de taula de caoba i teca.',
      compatibility: 'Reacciona amb el ferro oxidat convertint-lo en compost soluble.',
      risks: 'Esbandir abundantment amb aigua destil·lada després de l\'aplicació.',
      applicationProcedure: 'Disoldre al 5% en aigua tèbia, aplicar sobre la taca 10 minuts i eixugar.',
      averageCostUnit: '9 € / 500 g',
      verifiedSource: 'Manuals químics de restauració'
    }
  ] as MaterialRecord[],

  // ----------------- LISTINGS GENERATED -----------------
  listings: [
    {
      id: 'list-demo-001',
      pieceId: 'inv-002',
      pieceName: 'Paraigüer modernista de ferro fos',
      title: 'Antic Paraigüer Modernista de Ferro Fos amb Safata Original (c. 1900)',
      shortDescription: 'Autèntic paraigüer de rebedor d\'època modernista en ferro fos amb safata de recollida de zenc.',
      fullDescription: 'Exemplar legítim de la foneria modernista catalana de principis del segle XX (c. 1895-1910). Decorat amb motius florals corbats en ferro fos de gran pes i estabilitat. Conserva la safata inferior de zenc original per a l\'aigua dels paraigües, sense esquerdes ni danys estructurals. Netejat i protegit amb cera microcristal·lina especial per a fosa noble.',
      features: [
        'Material: Ferro fos massís i safata de zenc',
        'Època: Modernisme Català (c. 1900)',
        'Mides: 82 cm alt x 44 cm ample x 24 cm fons',
        'Pes aproximat: 18 kg',
        'Estat: Restaurat i protegit, 100% autèntic'
      ],
      period: 'c. 1900',
      style: 'Modernisme Català',
      materials: 'Ferro fos i zenc',
      dimensions: '82 x 44 x 24 cm',
      condition: 'Excel·lent conservació restaurada',
      restorationPerformed: 'Neteja manual d\'òxid, protecció preventiva amb cera de grafit i neteja de safata.',
      defectsDisclosed: 'Pàtina natural d\'ús de més de 120 anys compatible amb l\'antiguitat.',
      provenance: 'Col·lecció privada Barcelona',
      priceTarget: 290,
      priceMinimumAcceptable: 250,
      deliveryConditions: 'Recollida a Barcelona (Eixample) o enviament protegit per missatgeria.',
      channels: {
        wallapop: {
          title: 'Paragüero modernista hierro fundido siglo XIX Barcelona',
          description: 'Auténtico paragüero de entrada modernista en hierro fundido macizo con su bandeja original de zinc. Muy difícil de encontrar completo y en este estado. Mide 82x44x24 cm. Recogida en Barcelona centro o envío.',
          price: 290,
          tags: ['modernismo', 'hierrofundido', 'antiguedad', 'paragüero', 'vintage', 'eixample']
        },
        todocoleccion: {
          title: 'Antic paraigüer modernista català de ferro fos amb safata de zenc c. 1900',
          description: 'Pilar d\'entrada d\'època modernista amb programa decoratiu floral.',
          price: 310,
          categoryCode: 'Antigüedades / Mobiliario / Paragüeros'
        },
        ebay: {
          title: 'Antique Art Nouveau Cast Iron Umbrella Stand with Original Zinc Drip Tray c.1900',
          description: 'Genuine Catalan Art Nouveau cast iron umbrella stand in excellent condition.',
          price: 340,
          buyNowPrice: 380
        },
        etsy: {
          title: 'Antique 1900s Art Nouveau Cast Iron Umbrella Stand / Hall Tree Planter Base',
          description: 'Stunning vintage entryway umbrella stand crafted in heavy sand-cast iron.',
          price: 360,
          tags: ['art nouveau', 'umbrella stand', 'cast iron', 'antique decor', 'entryway furniture']
        },
        instagram: {
          caption: 'Acabem d\'incorporar aquesta joia del Modernisme català: paraigüer de ferro fos amb la seva safata de zenc original intacta (c. 1900). Llesta per donar caràcter a un rebedor d\'habitatge clàssic. 🌿 Mides: 82x44x24 cm. Disponible per DM.',
          hashtags: ['#modernisme', '#antiguitatsbarcelona', '#paragüeroantiguo', '#eixample', '#antiquedecor']
        },
        ownWeb: {
          slug: 'paraiguer-modernista-ferro-fos-1900',
          seoTitle: 'Paraigüer Modernista de Ferro Fos c. 1900 | Ebanista Pericial',
          metaDescription: 'Paraigüer antic de ferro fos amb safata de zenc original. Restaurat amb criteris de conservació ICOM-CC.',
          contentHtml: '<p>Exemplar legítim de la foneria modernista catalana...</p>'
        }
      },
      language: 'ca',
      status: 'esborrany',
      isDemo: true
    }
  ] as MultiChannelListing[]
};
