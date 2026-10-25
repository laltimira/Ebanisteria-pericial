import {
  FurniturePartAssessment,
  TechnicalInterventionAssessment,
  TechnicalInterventionDiagnosis,
  InterventionPhase,
  AdvertisingKit,
  AppraisalDossier
} from '../types/peritaje.ts';

export interface FurnitureTypeDefinition {
  id: string;
  name: string;
  iconName: string;
  defaultParts: Array<{
    name: string;
    category: string;
    suggestedDefects: string[];
  }>;
}

export const FURNITURE_TYPES: FurnitureTypeDefinition[] = [
  {
    id: 'comoda',
    name: 'Còmoda / Xifonier',
    iconName: 'Archive',
    defaultParts: [
      {
        name: 'Sobre o tapa de fusta / marbre',
        category: 'sobre',
        suggestedDefects: ['Taques d\'humitat o cercles d\'aigua', 'Xapa bufada o aixecada', 'Esquerda longitudinal per retracció', 'Marbre amb greix o cera vella']
      },
      {
        name: 'Frontals de calaixos i guies de fusta',
        category: 'calaixos',
        suggestedDefects: ['Fricció excessiva en obrir/tancar', 'Desgast de fusta a la base del calaix', 'Fissures a la contraplaca', 'Cua d\'oreneta desenganxada']
      },
      {
        name: 'Estructura principal i costats',
        category: 'estructura',
        suggestedDefects: ['Atac antic o actiu de corc (xilòfags)', 'Manca de fermesa a les unions', 'Costats bombats o clivellats']
      },
      {
        name: 'Potes i motllures de sòcol',
        category: 'potes',
        suggestedDefects: ['Pèrdua d\'alçada per desgast d\'arrossegament', 'Clavilles o espigues de fusta trencades', 'Orificis de corc concentrats']
      },
      {
        name: 'Ferratges, tiradors i panys de llautó/ferro',
        category: 'ferratges',
        suggestedDefects: ['Manca d\'un tirador de parella', 'Pany encallat o sense clau', 'Oxidació superficial o verd-de-gris']
      },
      {
        name: 'Acabat superficial, vernís i pàtina',
        category: 'acabat',
        suggestedDefects: ['Goma laca clivellada o blanquejada', 'Capes de vernís sintètic no original', 'Pèrdua de lluentor i brutícia greixosa acumulada']
      }
    ]
  },
  {
    id: 'taula',
    name: 'Taula (Menjador, Centre o Auxiliar)',
    iconName: 'LayoutGrid',
    defaultParts: [
      {
        name: 'Tauler superior / Tapa principal',
        category: 'sobre',
        suggestedDefects: ['Xapa de fusta despresa als cantells', 'Taques blanques de calor o alcohol', 'Planitud deformada per humitat']
      },
      {
        name: 'Xassís estructural i travessers',
        category: 'estructura',
        suggestedDefects: ['Moviment oscil·lant / folgança a les caixes i metxes', 'Tornapuntes descolats', 'Claus moderns afegits de forma incorrecta']
      },
      {
        name: 'Potes (tornejades, cabriolé o rectes)',
        category: 'potes',
        suggestedDefects: ['Part inferior afectada per fregament d\'aigua', 'Talls o cops profunds', 'Inestabilitat de recolzament']
      },
      {
        name: 'Mecanismes d\'extensió o frontisses abatibles',
        category: 'ferratges',
        suggestedDefects: ['Guies extensibles encallades', 'Cargols d\'època rovellats', 'Frontisses d\'ales fluixes']
      },
      {
        name: 'Acabat i pàtina',
        category: 'acabat',
        suggestedDefects: ['Vernís desgastat per ús intens', 'Diferència tonal entre ales i cos', 'Cera resseca']
      }
    ]
  },
  {
    id: 'cadira',
    name: 'Cadira / Butaca / Balancí',
    iconName: 'Armchair',
    defaultParts: [
      {
        name: 'Bastidor del seient i encaixos',
        category: 'estructura',
        suggestedDefects: ['Acoblaments d\'angles solts', 'Espigues trencades', 'Esquerda a la fusta massissa']
      },
      {
        name: 'Tapisseria / Reixeta / Canyís',
        category: 'sobre',
        suggestedDefects: ['Reixeta de canya trencada o destensada', 'Molls o cingles enfonsats', 'Tela desgastada o tacada']
      },
      {
        name: 'Resspatller i travessers dorsals',
        category: 'estructura',
        suggestedDefects: ['Llistons vinclats', 'Tallat o motllura amb petits trencaments', 'Folgança a la corona superior']
      },
      {
        name: 'Potes anteriors i posteriors',
        category: 'potes',
        suggestedDefects: ['Desnivell de 2-4 mm', 'Fissura per sobrecàrrega', 'Orificis de xilòfags']
      },
      {
        name: 'Vernís original o pàtina d\'ús',
        category: 'acabat',
        suggestedDefects: ['Vernís desgastat al recolzabraços', 'Pols incrustada als buidats tallats']
      }
    ]
  },
  {
    id: 'aparador',
    name: 'Aparador / Bufet / Trinxant',
    iconName: 'Boxes',
    defaultParts: [
      {
        name: 'Sobre superior (fusta / marbre / motllura)',
        category: 'sobre',
        suggestedDefects: ['Marques d\'impacte', 'Clivelles superficials', 'Acabat matisat']
      },
      {
        name: 'Portes i plafons motllurats',
        category: 'portes',
        suggestedDefects: ['Plafó vinclat que no tanca pla', 'Bisagres caigudes', 'Xapa d\'arrel d\'olivera o noguera aixecada']
      },
      {
        name: 'Calaixos interiors / coberts',
        category: 'calaixos',
        suggestedDefects: ['Guies rebaixades', 'Fons de calaix esquerdat', 'Tiradors solts']
      },
      {
        name: 'Cos inferior i sòcol',
        category: 'estructura',
        suggestedDefects: ['Galeria de corc al fons posterior', 'Potes amb humitat residual']
      },
      {
        name: 'Panyeria, bocaclaus i ferratges',
        category: 'ferratges',
        suggestedDefects: ['Llautons ennegreïts', 'Tirador central desalineat', 'Manca de passador intern']
      },
      {
        name: 'Tractament de fusta i vernís',
        category: 'acabat',
        suggestedDefects: ['Oxidació de goma laca', 'Taques blanquinoses', 'ZONES sense cera']
      }
    ]
  },
  {
    id: 'vitrina',
    name: 'Vitrina / Llibreria / Armari',
    iconName: 'BookOpen',
    defaultParts: [
      {
        name: 'Portes vidrades i junquillos',
        category: 'portes',
        suggestedDefects: ['Vidre bufat original amb mastic solt', 'Junquillos de fusta clavats amb claus moderns', 'Desajust de tancament']
      },
      {
        name: 'Prestatgeries i cremalleres de fusta',
        category: 'estructura',
        suggestedDefects: ['Prestatges flexionats pel pes', 'Dents de cremallera trencades']
      },
      {
        name: 'Cornisa i frontó superior',
        category: 'estructura',
        suggestedDefects: ['Pèrdua d\'un detall de motllura', 'Pols greixosa acumulada']
      },
      {
        name: 'Ferratges, espagnoletes i panys',
        category: 'ferratges',
        suggestedDefects: ['Vareta de tancament encallada', 'Pany sense girar']
      },
      {
        name: 'Pàtina i fusta',
        category: 'acabat',
        suggestedDefects: ['Fusta resseca a l\'interior', 'Color desigual exterior']
      }
    ]
  },
  {
    id: 'bagul',
    name: 'Bagul / Arca / Caixa de núvia',
    iconName: 'Archive',
    defaultParts: [
      {
        name: 'Tapa bombada o plana',
        category: 'sobre',
        suggestedDefects: ['Esquerda al tauler únic massís', 'Frontisses de ferro forjat soltes']
      },
      {
        name: 'Panells frontals i laterals',
        category: 'estructura',
        suggestedDefects: ['Tauler de noguera o pi amb atac de corc passat', 'Acoblaments a cua d\'oreneta visibles desplaçats']
      },
      {
        name: 'Pany d\'escut i fiadors de forja',
        category: 'ferratges',
        suggestedDefects: ['Ferro forjat amb òxid vermell actiu', 'Pany de ballesta sense molla']
      },
      {
        name: 'Nanses laterals de transport',
        category: 'ferratges',
        suggestedDefects: ['Reblons desplaçats', 'Fusta desgastada al voltant de la placa']
      },
      {
        name: 'Interior i folre',
        category: 'altres',
        suggestedDefects: ['Paper o roba interior deteriorada', 'Olor d\'humitat acumulada']
      }
    ]
  },
  {
    id: 'objecte_decoracio',
    name: 'Paraigüer / Mirall / Rellotge / Consola',
    iconName: 'Sparkles',
    defaultParts: [
      {
        name: 'Cos o estructura principal',
        category: 'estructura',
        suggestedDefects: ['Oxidació del metall o fusta resseca', 'Unions amb folgança']
      },
      {
        name: 'Safata / Lluna de mirall / Vidre',
        category: 'sobre',
        suggestedDefects: ['Pèrdua d\'argentat al mirall', 'Safata de zenc foradada o esquerdada']
      },
      {
        name: 'Detalls ornamentals i relleus',
        category: 'acabat',
        suggestedDefects: ['Pa d\'or desgastat que deixa veure el bol vermell', 'Fosura de sorra amb impureses']
      },
      {
        name: 'Protecció final i conservació',
        category: 'acabat',
        suggestedDefects: ['Pèrdua de la pàtina protectora històrica', 'Oxidació no noble']
      }
    ]
  }
];

export function generateComprehensiveGuidelines(
  furnitureName: string,
  furnitureType: string,
  parts: FurniturePartAssessment[],
  materialsSummary: string = 'Fusta noble, ferratges històrics'
): {
  conservationPhases: InterventionPhase[];
  upcyclingPhases: InterventionPhase[];
  criticalWarnings: string[];
  recommendedProducts: string[];
} {
  const fTypeLower = (furnitureType || '').toLowerCase();
  const isLarge = fTypeLower.includes('aparador') || fTypeLower.includes('bufet') || fTypeLower.includes('armari') || fTypeLower.includes('vitrina');
  const isMedium = fTypeLower.includes('comoda') || fTypeLower.includes('taula') || fTypeLower.includes('escriptori');

  const hasCorc = parts.some((p) => p.defects.some((d) => d.title.toLowerCase().includes('corc') || d.title.toLowerCase().includes('xilòfag')));
  const hasStructuralIssues = parts.some((p) => p.condition === 'damaged' || p.condition === 'critical');
  const hasVeneerIssues = parts.some((p) => p.defects.some((d) => d.title.toLowerCase().includes('xapa')));
  const hasHardwareIssues = parts.some((p) => p.category === 'ferratges' && p.condition !== 'impeccable');

  const cleaningHours = hasCorc ? (isLarge ? 3.5 : isMedium ? 2.5 : 2.0) : (isLarge ? 2.0 : isMedium ? 1.5 : 1.0);
  const structuralHours = hasStructuralIssues
    ? (isLarge ? 4.5 : isMedium ? 3.5 : 2.0)
    : (hasVeneerIssues ? (isLarge ? 3.0 : 2.0) : (isLarge ? 2.0 : 1.0));
  const surfaceFinishHours = isLarge ? 4.5 : isMedium ? 3.0 : 2.0;
  const hardwareHours = hasHardwareIssues ? (isLarge ? 2.0 : 1.5) : 1.0;

  // Protocol Conservació Patrimonial (Carta de Venècia & ICOM-CC)
  const conservationPhases: InterventionPhase[] = [
    {
      phaseNumber: 1,
      phaseName: 'Neteja química controlada i desinsectació curativa/preventiva',
      estimatedHours: cleaningHours,
      estimatedCost: hasCorc ? 28 : 16,
      steps: [
        {
          id: 'c-step-1',
          title: 'Despolsat mecànic en sec i aspiració de buits',
          detailedProcedure:
            'Aspiració amb broquet de truja suau a baixa potència de totes les ranures, buits de calaix i motllures. Raspallat suau amb pinzell de pèl de marta per eliminar acumulacions de pols secular sense ratllar el suport.',
          tools: 'Aspirador regulable, pinzell de pèl de marta núm. 12, draps de microfibra electroestàtics',
          productsRecommended: ['Aire comprimit suau', 'Drap de cotó 100%'],
          estimatedMinutes: 30,
          reversibilityNote: 'Procés físic no invasiu.'
        },
        {
          id: 'c-step-2',
          title: 'Neteja de greixos i brutícia superficial amb sabó neutre',
          detailedProcedure:
            'Neteja puntual amb emulsió aquosa-solvent de sabó neutre no iònic Vulpex (al 2% en White Spirit o aigua desionitzada tèbia). Fregat molt controlat amb cotó en cercles suaus sense saturar la fusta per no estovar la cua animal subjacent. Assecat immediat amb drap eixut.',
          tools: 'Cotó hidròfil pur, hisops de fusta, pinzell rodó pla',
          productsRecommended: ['Sabó líquid no iònic Vulpex', 'White Spirit desodoritzat / Aigua desmineralitzada'],
          estimatedMinutes: 45,
          safetyWarnings: 'Treballar en espai ventilat si s\'utilitza solvent orgànic.'
        },
        ...(hasCorc
          ? [
              {
                id: 'c-step-3',
                title: 'Tractament antitèmits i xilòfags per infiltració puntual i embolcallat hermètic',
                detailedProcedure:
                  'Infiltració d\'insecticida biocida a base de permetrina pura al 0.2% mitjançant xeringa mèdica amb agulla fina a cadascun dels forats de sortida actius. Posterior embolcallat complet de la peça amb film estirable de polietilè durant un mínim de 72 hores per garantir penetració per gasificació interna.',
                tools: 'Xeringues de 10 ml amb agulla intramuscular 0.8 mm, film extensible hermètic, cinta de precinte',
                productsRecommended: ['Biocida xilòfag Corpol / Xylamon Matacarcomas base solvent', 'Permetrina tècnica'],
                estimatedMinutes: 60,
                safetyWarnings: 'Ús obligatori de guants de nitril i màscara amb filtre per a vapors orgànics (A2P3).'
              }
            ]
          : [])
      ]
    },
    {
      phaseNumber: 2,
      phaseName: 'Consolidació estructural, unions de fusteria i reintegració volumètrica',
      estimatedHours: structuralHours,
      estimatedCost: hasStructuralIssues ? 35 : 20,
      steps: [
        {
          id: 'c-step-4',
          title: 'Desmuntatge selectiu i neteja de cues velles degradades',
          detailedProcedure:
            'Desmuntar únicament les peces o unions que presentin mobilitat perillosa. Retirar la cua d\'origen animal o sintètica vella cristal·litzada amb vapor controlat o espàtula calenta sense erosionar les caixes ni les metxes.',
          tools: 'Espàtula tèrmica de restauració, enformador petit de 4 mm molt esmolat, serjants de fleix',
          productsRecommended: ['Alcohol etílic 96º per estovar cues velles'],
          estimatedMinutes: 45,
          reversibilityNote: 'Preservació íntegra dels talls d\'eina originals.'
        },
        {
          id: 'c-step-5',
          title: 'Encolat tradicional reversible amb cua d\'origen animal en calent',
          detailedProcedure:
            'Preparació de cua de conill o peix al bany maria a 60ºC. Aplicació ràpida a les metxes i assemblatges. Premsat mitjançant serjants amb taquetes de fusta de sacrifici folrades de suro per evitar marques de pressió a les motllures. Temps de premsat: 12 hores.',
          tools: 'Pote elèctric de cola amb termòstat, serjants paral·lels Bessey, falques de fusta tova',
          productsRecommended: ['Cola d\'ossos / cua de conill en grànuls', 'Cola reversible de peix líquida Milligan & Higgins'],
          estimatedMinutes: 60,
          reversibilityNote: 'Totalment reversible amb aigua tèbia segons la Carta de Venècia.'
        },
        ...(hasVeneerIssues
          ? [
              {
                id: 'c-step-6',
                title: 'Rehidratació i assentament de xapes bufades',
                detailedProcedure:
                  'Infiltració de cua d\'esturió o conill tèbia dessota la bossa d\'aire mitjançant microcànula. Aplicació de calor controlada amb ferro de restauració a 55ºC intercalant paper teflonat i premsat ferm fins a refredar.',
                tools: 'Microcànules, espàtula escalfadora amb control digital, blocs de plom o serjants C',
                productsRecommended: ['Cua d\'esturió / gelatina tècnica fotogràfica', 'Paper de silicona teflonat'],
                estimatedMinutes: 50
              }
            ]
          : [])
      ]
    },
    {
      phaseNumber: 3,
      phaseName: 'Regeneració de pàtina, acabat històric i protecció final',
      estimatedHours: surfaceFinishHours,
      estimatedCost: isLarge ? 34 : 22,
      steps: [
        {
          id: 'c-step-7',
          title: 'Reanimació no abrasiva del vernís d\'època (Reviving de pàtina)',
          detailedProcedure:
            'Passada circular molt suau amb "tampon" de cotó amarat amb barreja equilibrada d\'oli de lli refinat, alcohol de 99º i essència pura de trementina (fórmula clàssica 1:1:1). Retira l\'oxidació sense eliminar les capes de goma laca originals de la peça.',
          tools: 'Monyeca de cotó en teixit de fil fi, llana d\'acer extrafina 0000 sense oli',
          productsRecommended: ['Oli de lli pur desacidificat', 'Alcohol etílic absolut 99.9º', 'Trementina vegetal de pi'],
          estimatedMinutes: 50,
          reversibilityNote: 'Preserva la pàtina centenària, que representa el 65% de la cotització de la peça.'
        },
        {
          id: 'c-step-8',
          title: 'Encerat final d\'alta conservació amb cera microcristal·lina',
          detailedProcedure:
            'Aplicació a mà d\'una capa microscòpica i homogènia de cera microcristal·lina pura. Deixar eixugar 25 minuts i polir manualment amb raspall de crin de cavall natural i drap de franela fins a obtenir una brillantor sedosa i hidròfoba.',
          tools: 'Raspall de crin de cavall, drap de franela de cotó',
          productsRecommended: ['Cera microcristal·lina Renaissance Wax (utilitzada pel British Museum)', 'Cera d\'abella natural verge'],
          estimatedMinutes: 40
        }
      ]
    },
    ...(hasHardwareIssues
      ? [
          {
            phaseNumber: 4,
            phaseName: 'Conservació conservadora de ferratges i panyeria',
            estimatedHours: hardwareHours,
            estimatedCost: 14,
            steps: [
              {
                id: 'c-step-9',
                title: 'Neteja superficial no agressiva de llautons o forja',
                detailedProcedure:
                  'Neteja de brutícia superficial amb oli mineral de vaselina i llana d\'acer 0000. Mai polir a màquina ni utilitzar banys d\'àcid que retirin el relleu fosc dels buits. Lubricació interna dels mecanismes de pany amb grafit en pols sec.',
                tools: 'Llana d\'acer 0000, hisops, raspall de llautó fi',
                productsRecommended: ['Grafit micronitzat sec per a panys', 'Oli de vaselina farmacèutic'],
                estimatedMinutes: 40,
                safetyWarnings: 'No usar productes àcids com vinagre o abrillantadors químics que cremin el bronze.'
              }
            ]
          }
        ]
      : [])
  ];

  // Protocol Upcycling Creatiu & Valor Afegit Comercial
  const upcyclingPhases: InterventionPhase[] = [
    {
      phaseNumber: 1,
      phaseName: 'Preparació de disseny, desmuntatge i decapat selectiu de contrast',
      estimatedHours: 2.0,
      estimatedCost: 24,
      steps: [
        {
          id: 'u-step-1',
          title: 'Desmuntatge de ferratges i aïllament de la tapa superior',
          detailedProcedure:
            'Desmuntatge complet de tiradors, panys i frontisses per a tractament diferenciat. Si la tapa o sobre és de fusta massissa o xapa noble, protegir-la amb cinta d\'emmascarar d\'alta precisió per reservar-la en fusta nua natural.',
          tools: 'Tornavís d\'ebenista, cinta d\'emmascarar japonesa Washi tape, safates d\'emmagatzematge',
          productsRecommended: ['Cinta d\'emmascarar d\'alta precisió per a línies perfectes'],
          estimatedMinutes: 30
        },
        {
          id: 'u-step-2',
          title: 'Decapat i escatat selectiu del cos o estructura',
          detailedProcedure:
            'Aplicació de gel decapant ecològic d\'acció ràpida sobre les superfícies que es pintaran. Retirada amb espàtula d\'angle suau i escatat fi amb gra 180-240 per generar ancoratge mecànic.',
          tools: 'Rasqueta corba de fuster, paper de vidre de gra 180 i 240, corró d\'escuma densa',
          productsRecommended: ['Gel decapant biodegradable base aigua', 'Esponja abrasiva de gra mitjà'],
          estimatedMinutes: 60,
          safetyWarnings: 'Treballar amb màscara antipols P2.'
        }
      ]
    },
    {
      phaseNumber: 2,
      phaseName: 'Imprimació bloquejadora de tanins i esmaltat mineral contemporani',
      estimatedHours: 2.5,
      estimatedCost: 32,
      steps: [
        {
          id: 'u-step-3',
          title: 'Aplicació d\'imprimació segelladora bloquejadora de tanins',
          detailedProcedure:
            'Aplicació d\'una capa generosa d\'imprimació mineral a l\'aigua que impedeixi que els tanins de la fusta original (roure, castanyer o resines de pi) sangrin i groguegin el color final. Assecat: 4 hores.',
          tools: 'Paletina de truja sintètica fina de 40 mm, corró de microfibra de 10 cm',
          productsRecommended: ['Imprimació bloquejadora Zinsser B-I-N o Shellac Primer base alcohol'],
          estimatedMinutes: 45
        },
        {
          id: 'u-step-4',
          title: 'Esmaltat a la tiza (Chalk Paint) en dues capes creuades de tendència',
          detailedProcedure:
            'Aplicació de dues mans de pintura mineral d\'alta pigmentació en to contemporani molt demanat (Blanc Lli trencat, Verd Eucaliptus o Blau Nit profund). Deixar assecar 3 hores entre capes i fer un microescatat amb llana 0000 als relleus per un efecte envellit subtil de disseny.',
          tools: 'Pinzell rodó estilitzat d\'esbós, paper de vidre gra 400',
          productsRecommended: ['Pintura a la tisa Annie Sloan / Autentico Chalk Paint', 'Color Blanc Lli o Verd Sàlvia'],
          estimatedMinutes: 75
        }
      ]
    },
    {
      phaseNumber: 3,
      phaseName: 'Tractament de fusta nua a la tapa superior i segellat d\'alta resistència',
      estimatedHours: 2.0,
      estimatedCost: 26,
      steps: [
        {
          id: 'u-step-5',
          title: 'Acabat de fusta nua (Raw Wood Finish) amb oli-cera mat',
          detailedProcedure:
            'Escatat progressiu de la tapa de fusta massissa fins a gra 320 deixant la veta nua i suau al tacte. Aplicació de dues mans d\'oli cera Osmo mat hidròfug resistent a taques de cafè i vi.',
          tools: 'Llevadora orbital, llana 0000, drap d\'escampat',
          productsRecommended: ['Osmo Polyx-Oil Hardwax mat transparent', 'Oli de teca amb filtre UV'],
          estimatedMinutes: 60
        },
        {
          id: 'u-step-6',
          title: 'Protecció del cos pintat amb cera clara i tocs de cera fosca a les motllures',
          detailedProcedure:
            'Segellat de la pintura mineral amb cera transparent aplicant tocs minúsculs de cera d\'antiquari fosca als racons de les motllures per aportar profunditat escènica tridimensional.',
          tools: 'Pinzell de cera de pèl de porc, drap de poliment ràpid',
          productsRecommended: ['Cera clara d\'acabat mat', 'Cera fosca d\'antiquari to noguera'],
          estimatedMinutes: 45
        }
      ]
    },
    {
      phaseNumber: 4,
      phaseName: 'Modernització de ferratges i estilisme final de venda',
      estimatedHours: 1.0,
      estimatedCost: 15,
      steps: [
        {
          id: 'u-step-7',
          title: 'Poliment de llautons al contrast or vell o canvi per tiradors nous',
          detailedProcedure:
            'Neteja dels tiradors originals fins a obtenir un daurat mat elegant ("brushed brass") o substitució per nanses contemporànies de cuir/metall daurat si els originals estaven irreparables. Reinstal·lació mil·limètrica.',
          tools: 'Clau de tub, tornavís de precisió, raspall de poliment',
          productsRecommended: ['Crema de poliment de metalls Autosol / Sidol', 'Tiradors de cuir natural opcionals'],
          estimatedMinutes: 45
        }
      ]
    }
  ];

  const criticalWarnings = [
    'MAI utilitzar decapants químics d\'alta agressivitat (sosa càustica) ni màquines de raig de sorra: cremen les fibres de la fusta i destrueixen el 70% del valor de cotització.',
    'MAI utilitzar coles blanques de fusteria de poliuretà (PUR) o coles de contacte: són irreversibles i esquincen la fusta en futures intervencions.',
    'MAI polir ferratges històrics amb disc de banc fins a deixar el llautó brillant de mirall verge: la pàtina és la garantia d\'autenticitat pericial davant de compradors exigents.',
    'NO aplicar vernissos de poliuretà brillants sintètics moderns en esprai sobre fustes nobles: creen un film de plàstic groguenc impossible de retirar sense fer malbé el suport.',
    'En cas d\'atac actiu de xilòfags (serradís blanc a la base), no ometre MAI l\'embolcallat hermètic de 72 hores; si no, els ous eclosionaran al cap de 6 mesos.'
  ];

  const recommendedProducts = [
    'Sabó no iònic neutre Vulpex Liquid Soap',
    'Cera microcristal·lina Renaissance Wax',
    'White Spirit desodoritzat pur per a restauració',
    'Cola reversible de conill en perles al bany maria',
    'Biocida d\'impregnació Corpol Anticarcomas amb permetrina',
    'Alcohol etílic de 99.9º pur sense desnaturalitzants olorosos',
    'Llana d\'acer extrafina 0000 lliure d\'olis industrials',
    'Pintura mineral a la tisa Annie Sloan Chalk Paint (to Blanc Lli / Verd Sàlvia)',
    'Oli-cera de protecció Osmo Polyx-Oil 3062 mat'
  ];

  return {
    conservationPhases,
    upcyclingPhases,
    criticalWarnings,
    recommendedProducts
  };
}

export function generateAdvertisingKit(
  dossier: AppraisalDossier,
  approach: 'conservation' | 'upcycling' | 'hybrid' = 'conservation'
): AdvertisingKit {
  const name = dossier.identificacion?.nombre || 'Moble vintage restaurat';
  const tipologia = dossier.identificacion?.tipologia || 'Moble';
  const style = dossier.identificacion?.estilo || 'Artesanal clàssic';
  const period = dossier.identificacion?.periodoEstimado || 'segle XX';
  const fusta = dossier.materialesYTecnicas?.maderaPrincipal || 'fusta massissa noble';
  const price = dossier.analisisInversion?.precioVentaRealista || dossier.valoracionEconomica?.valorEstimadoAnticuario || 360;
  const margin = Math.round(price * 0.12);
  const startPrice = price + margin;

  const isUpcycling = approach === 'upcycling';

  // Titles tuned for private buyers on Wallapop, Milanuncios and Instagram
  const titleWallapop = isUpcycling
    ? `✨ ${name} Única · Fusta Massissa i Disseny Upcycled`
    : `${name} Antiga Restaurada · Fusta de ${fusta} (${style})`;

  const titleEbay = isUpcycling
    ? `Moble Vintage ${tipologia} Upcycled · Fusta Natural i Disseny Artesanal Únic`
    : `${name} Original d'Època · Restaurada a Mà amb Cera Natural`;

  const titleInstagram = isUpcycling
    ? `🌿 Nova peça al taller: ${name} redissenyada amb calidesa de fusta natural i molt d'estil.`
    : `✨ Joia amb ànima: ${name} de fusta de ${fusta}, recuperada i llesta per lluir a casa.`;

  // Warm, inspiring, consumer-friendly description (without cold appraisal jargon)
  const description = isUpcycling
    ? `Hola! Posem a la venda aquesta preciosa ${name}, restaurada i intervinguda a mà al nostre taller amb molta cura.

Hem preservat la calidesa i la veta de la fusta noble autèntica, combinant-la amb un disseny contemporani càlid que encaixa a la perfecció tant en una llar moderna com en un ambient rústic o nòrdic.

🌿 QUÈ FA ESPECIAL AQUESTA PEÇA:
• Fusta autèntica massissa completament sanejada i protegida.
• Sobre superior acabat en fusta nua ("raw wood") amb protecció hidròfuga natural: resistent a taques d'ús diari.
• Calaixos i portes que tanquen amb suavitat i facilitat.
• Ferratges i tiradors originals nets amb una pàtina daurada preciosa.
• Netejada a fons, tractada contra el corc de forma preventiva i llesta per col·locar directament a la teva estança.

📏 Mesures i estat:
En estat excel·lent, ferma i molt sòlida. No és moble de fusta premsada, és una peça per tota la vida.

📍 RECOLLIDA I ENVIAMENT:
La pots venir a veure i recollir personalment al nostre taller o bé t'ajudem a gestionar el transport a domicili amb furgoneta protegida amb mantes. Si tens qualsevol dubte o vols més fotos, escriu-nos sense compromís!`
    : `Hola! Si busques una peça autèntica amb caràcter i història, aquesta ${name} és una autèntica delícia.

Ha estat restaurada respectant al 100% la seva essència original, recuperant la lluentor sedosa de la fusta de ${fusta} amb cera natural d'abelles, sense cap producte químic plàstic modern.

✨ CARACTERÍSTIQUES I DETALLS:
• Tipologia: ${tipologia} d'estil ${style} (${period}).
• Fusta massissa de ${fusta} amb una tonalitat càlida i una veta preciosa.
• Restaurada amb mètodes artesanals: estructura ferma com el primer dia, sense moviments ni folgances.
• Calaixos ajustats i lliscants amb molta suavitat.
• Tractament preventiu fet al taller; lliure de pols i neta per dins i per fora.

📏 Estat: Impecable per als seus anys, amb el caliu únic que només té el moble antic ben cuidat.

📍 RECOLLIDA O TRANSPORT:
Disponible per recollir al taller o t'organitzem l'enviament directe a casa teva amb transportista de confiança. Pregunta'ns sense compromís!`;

  const keywords = [
    tipologia.toLowerCase(),
    'moble vintage',
    'fusta massissa',
    fusta.toLowerCase(),
    'restaurat a ma',
    isUpcycling ? 'upcycling' : 'antiguitat',
    'decoracio llar',
    'disseny interiors',
    'peça unica',
    'artesanal'
  ];

  const photoTips = [
    'Foto 1 (Principal): Vista general frontal amb bona llum natural, neta de fons i sense flaix (porta el 80% dels missatges a Wallapop).',
    'Foto 2: Detall de la veta de la fusta a la tapa superior, mostrant que és neta i ben protegida.',
    'Foto 3: Calaixos oberts per ensenyar que l\'interior és net i sa.',
    'Foto 4: Foto d\'ambient amb una planta, un gerro o una làmpada que ajudi a imaginar-se la peça a casa.',
    'Foto 5: Primer pla dels tiradors i ferratges originals per transmetre autenticitat i qualitat artesanal.'
  ];

  return {
    titleWallapop,
    titleEbay,
    titleInstagram,
    description,
    suggestedPrice: startPrice,
    negotiationMargin: margin,
    keywords,
    photoTips
  };
}

export function buildDefaultTechnicalIntervention(
  dossier: AppraisalDossier,
  preferredType?: string
): TechnicalInterventionAssessment {
  const tipologiaStr = (preferredType || dossier.identificacion?.tipologia || dossier.identificacion?.nombre || '').toLowerCase();

  let matchedDef = FURNITURE_TYPES[0];
  let scaleFactor = 1.2;
  if (tipologiaStr.includes('taul') || tipologiaStr.includes('mesa') || tipologiaStr.includes('table')) {
    matchedDef = FURNITURE_TYPES[1];
    scaleFactor = 1.1;
  } else if (tipologiaStr.includes('cadir') || tipologiaStr.includes('butac') || tipologiaStr.includes('silla') || tipologiaStr.includes('sill')) {
    matchedDef = FURNITURE_TYPES[2];
    scaleFactor = 0.85;
  } else if (tipologiaStr.includes('aparador') || tipologiaStr.includes('bufet') || tipologiaStr.includes('sideboard') || tipologiaStr.includes('trinx')) {
    matchedDef = FURNITURE_TYPES[3];
    scaleFactor = 1.6;
  } else if (tipologiaStr.includes('vitrin') || tipologiaStr.includes('llibr') || tipologiaStr.includes('armari') || tipologiaStr.includes('librer')) {
    matchedDef = FURNITURE_TYPES[4];
    scaleFactor = 1.7;
  } else if (tipologiaStr.includes('bagul') || tipologiaStr.includes('arca') || tipologiaStr.includes('baul') || tipologiaStr.includes('caja')) {
    matchedDef = FURNITURE_TYPES[5];
    scaleFactor = 0.95;
  } else if (tipologiaStr.includes('paraig') || tipologiaStr.includes('mirall') || tipologiaStr.includes('rellot') || tipologiaStr.includes('espejo')) {
    matchedDef = FURNITURE_TYPES[6];
    scaleFactor = 0.8;
  }

  // Build real piece photos
  const rawPhotos: Array<{ url: string; label?: string }> = [];
  if (dossier.clientMetadata?.mediaList) {
    for (const m of dossier.clientMetadata.mediaList) {
      if (m.url || m.data) rawPhotos.push({ url: m.url || m.data, label: m.label || m.name });
    }
  }
  if ((dossier as any).images && Array.isArray((dossier as any).images)) {
    for (const img of (dossier as any).images) {
      const src = typeof img === 'string' ? img : img?.url;
      if (src && !rawPhotos.some((p) => p.url === src)) {
        rawPhotos.push({ url: src, label: typeof img === 'object' ? img.label : undefined });
      }
    }
  }
  const previewImg = (dossier as any).previewImage || (dossier as any).imageUrl;
  if (previewImg && !rawPhotos.some((p) => p.url === previewImg)) {
    rawPhotos.push({ url: previewImg, label: 'Vista general' });
  }

  // Calculate hours realistically per part according to diagnosed condition and furniture scale
  const parts: FurniturePartAssessment[] = matchedDef.defaultParts.map((dp, idx) => {
    const isWorn = idx === 0 || idx === 1;
    const isStructural = dp.category === 'estructura' || dp.category === 'potes';
    const isSurface = dp.category === 'sobre' || dp.category === 'acabat';
    const isDrawers = dp.category === 'calaixos';

    let estimatedPartHours = 0.8 * scaleFactor;
    let estimatedPartCost = 8;
    const cond = isWorn ? 'wear' : 'impeccable';

    if (isWorn) {
      if (isSurface) {
        estimatedPartHours = 2.0 * scaleFactor;
        estimatedPartCost = 22;
      } else if (isDrawers) {
        estimatedPartHours = 1.8 * scaleFactor;
        estimatedPartCost = 15;
      } else if (isStructural) {
        estimatedPartHours = 1.5 * scaleFactor;
        estimatedPartCost = 18;
      } else {
        estimatedPartHours = 1.2 * scaleFactor;
        estimatedPartCost = 12;
      }
    }

    const roundedHours = Math.round(estimatedPartHours * 2) / 2;

    const defects = isWorn
      ? [
          {
            id: `def-${idx}-1`,
            title: dp.suggestedDefects[0] || 'Desgast suau per l\'ús',
            severity: 'lleu' as const,
            notes: 'Requereix neteja i hidratació de taller.'
          }
        ]
      : [];

    const partPhotos = rawPhotos.length > 0
      ? [rawPhotos[idx % rawPhotos.length]]
      : [];

    return {
      id: `part-${idx + 1}`,
      name: dp.name,
      category: dp.category,
      condition: cond,
      defects,
      photos: partPhotos.map((p, pIdx) => ({ id: `p-${idx}-${pIdx}`, url: p.url, label: p.label || dp.name })),
      interventionNeeded: isWorn ? 'Neteja selectiva, ajust i regeneració de pàtina' : 'Inspecció i conservació preventiva',
      estimatedHours: Math.max(0.5, roundedHours),
      estimatedCost: Math.round(estimatedPartCost)
    };
  });

  const guidelines = generateComprehensiveGuidelines(
    dossier.identificacion?.nombre || 'Moble',
    matchedDef.name,
    parts,
    dossier.materialesYTecnicas?.maderaPrincipal
  );

  const totalHours = parts.reduce((s, p) => s + p.estimatedHours, 0);
  const totalCost = parts.reduce((s, p) => s + p.estimatedCost, 0);

  const diagnosis: TechnicalInterventionDiagnosis = {
    furnitureType: matchedDef.name,
    structuralIntegrity: 'bona',
    biologicalRisk: 'corc_passat',
    surfaceCondition: 'vernis_oxidat',
    patrimonialValueRisk:
      'Pèrdua moderada de valor si s\'apliquen decapants abrasius o vernissos sintètics moderns que eliminin la pàtina centenària.',
    interventionFeasibility: 'molt_alta',
    totalEstimatedHours: totalHours,
    totalEstimatedCost: totalCost,
    requiredSkillLevel: 'avancat'
  };

  return {
    furnitureType: matchedDef.name,
    approach: 'conservation',
    parts,
    diagnosis,
    guidelines,
    criticalWarnings: guidelines.criticalWarnings,
    recommendedProducts: guidelines.recommendedProducts,
    completedStepIds: []
  };
}
