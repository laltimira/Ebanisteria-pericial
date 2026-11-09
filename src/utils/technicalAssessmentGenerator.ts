import {
  FurniturePartAssessment,
  TechnicalInterventionAssessment,
  TechnicalInterventionDiagnosis,
  InterventionPhase,
  AdvertisingKit,
  AppraisalDossier,
  UpcyclingTrendOption,
  PlannedExpense
} from '../types/peritaje.ts';
import { getWorkshopCustomMaterials } from '../db/storage.ts';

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
    id: 'tauleta_auxiliar',
    name: 'Tauleta Auxiliar / De Centre / Vetllador',
    iconName: 'LayoutGrid',
    defaultParts: [
      {
        name: 'Tauler superior / Sobre',
        category: 'sobre',
        suggestedDefects: ['Taques superficials d\'aigua o gots', 'Desgast suau del vernís', 'Fissura lleu a la fusta massissa']
      },
      {
        name: 'Potes (rectes, tornejades o cabriolé)',
        category: 'potes',
        suggestedDefects: ['Inestabilitat o petit desnivell', 'Fissura superficial per ús']
      },
      {
        name: 'Xassís estructural i travessers d\'unió',
        category: 'estructura',
        suggestedDefects: ['Folgança a les caixes i metxes', 'Cua vella cristal·litzada']
      },
      {
        name: 'Pàtina i acabat de la fusta',
        category: 'acabat',
        suggestedDefects: ['Oxidació de la goma laca', 'Fusta resseca que demana cera']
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
    id: 'tamboret',
    name: 'Tamboret / Banqueta / Escambell',
    iconName: 'Armchair',
    defaultParts: [
      {
        name: 'Seient o base superior massissa',
        category: 'sobre',
        suggestedDefects: ['Desgast superficial per fricció d\'ús', 'Petita clivella a la testa de la fusta massissa', 'Taques superficials d\'aigua o cera']
      },
      {
        name: 'Potes (tornejades, rectes o còniques)',
        category: 'potes',
        suggestedDefects: ['Desnivell de recolzament (coixesa lleu)', 'Atac antic de corc a la base', 'Fissura per sobrecàrrega']
      },
      {
        name: 'Travessers de reforç i reposapeus',
        category: 'estructura',
        suggestedDefects: ['Folgança a l\'espiga amb la pota', 'Cola d\'origen cristal·litzada', 'Desgast de calçat al travesser frontal']
      },
      {
        name: 'Acabat de protecció i pàtina',
        category: 'acabat',
        suggestedDefects: ['Cera resseca', 'Pèrdua de lluentor sedosa històrica']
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
  },
  {
    id: 'escriptori_persiana',
    name: 'Escriptori de persiana / Roll-Top Desk / Secreter',
    iconName: 'Archive',
    defaultParts: [
      {
        name: 'Persiana corbada de llistons articulats (Tambour)',
        category: 'estructura',
        suggestedDefects: ['Tela de suport de lli/cotó resseca o despresa', 'Llistons de fusta desalineats', 'Punt de bloqueig en lliscar per la corba']
      },
      {
        name: 'Guies ranurades corbades de la persiana',
        category: 'estructura',
        suggestedDefects: ['Acumulació de cera vella i brutícia a la ranura', 'Falta de lubricació seca (fricció excessiva)', 'Fusta amb desgast suau a la corba']
      },
      {
        name: 'Tauler d\'escriptori lliscant / Sobre de treball',
        category: 'sobre',
        suggestedDefects: ['Desgast superficial per fregament', 'Taques antigues de tinta o aigua', 'Xapa de fusta noble deshidratada']
      },
      {
        name: 'Niu interior de calaixets, arxivadors i secrets',
        category: 'calaixos',
        suggestedDefects: ['Calaixets petits encallats', 'Tiradors de fusta tornejada amb folgança', 'Pols acumulada als separadors']
      },
      {
        name: 'Calaixos inferiors i mòdul de calaixera lateral',
        category: 'calaixos',
        suggestedDefects: ['Desgast a les guies de fusta', 'Cua d\'oreneta amb folgança', 'Fons de calaix lleugerament descendit']
      },
      {
        name: 'Pany de persiana central i bocaclaus de llautó',
        category: 'ferratges',
        suggestedDefects: ['Pestell corb de tancament desajustat', 'Clau d\'època doblada o absent', 'Oxidació superficial del llautó']
      },
      {
        name: 'Acabat de fusta noble i vernís de goma laca',
        category: 'acabat',
        suggestedDefects: ['Goma laca matisada pel pas del temps', 'Pàtina resseca que requereix hidratació amb cera verge']
      }
    ]
  }
];

export function generateUpcyclingTrendOptions(
  furnitureType: string,
  pieceName: string,
  mainWood: string = 'fusta noble'
): UpcyclingTrendOption[] {
  const fTypeLower = (furnitureType || '').toLowerCase();
  const isDesk =
    fTypeLower.includes('escriptori') ||
    fTypeLower.includes('roll-top') ||
    fTypeLower.includes('buro') ||
    fTypeLower.includes('persiana');
  const isSideboard =
    fTypeLower.includes('aparador') ||
    fTypeLower.includes('bufet') ||
    fTypeLower.includes('comoda') ||
    fTypeLower.includes('vitrina');

  return [
    {
      id: 'trend-japandi',
      title: 'Japandi & Fusta Nua (Raw Wood)',
      subtitle: 'Minimalisme càlid nòrdic-japonès amb sobre en fusta nua i tons neutres',
      paletteName: 'Roure Cru, Blanc Lli & Arena',
      paletteColors: ['#E8DCC4', '#F4F1EA', '#8C8275'],
      finishStyle: 'Oli-cera hidròfug Osmo Polyx mat i pintura mineral a la tisa ultra-mat',
      trendPopularity: 'Tendència líder 2025/2026 (+35% visites a xarxes)',
      targetAudience: 'Comprador jove d\'apartament urbà que busca calidesa orgànica i serenor',
      hardwareRecommendation: 'Tiradors integrats de fusta nua o perfils minimalistes de metall mat',
      description: `Inclou tant les reparacions estructurals indispensables (reencolat d'encaixos, calaixos i bastidor) com l'acabat contemporani: textura massissa de fusta de ${mainWood} nua al sobre i pintura mineral en blanc lli.`,
      estimatedHours: isDesk ? 9.5 : isSideboard ? 8.5 : 6.0,
      estimatedCost: 52,
      phases: [
        {
          phaseNumber: 1,
          phaseName: 'Sanejament i Reparació Estructural Prèvia (Estabilitat bàsica de taller)',
          estimatedHours: isDesk ? 2.5 : isSideboard ? 2.5 : 1.5,
          estimatedCost: 20,
          steps: [
            {
              id: 'u-jap-0a',
              title: 'Reencolat d\'encaixos folgats, bastidor i potes amb serjants',
              detailedProcedure: 'Infiltració de cola estructural de fusta en caixes i metxes amb joc o fissures. Subjecció amb serjants Bessey intercalant falques de suro durant 8 hores per assegurar un xassís 100% rígid i segur.',
              tools: 'Serjants de fusteria, falques de suro, broqueta d\'aplicació',
              productsRecommended: ['Cola blanca D3 resistent a la humitat o cola animal tècnica'],
              estimatedMinutes: 60
            },
            {
              id: 'u-jap-0b',
              title: 'Ajust mecànic de guies, fons de calaix o portes i desinsectació preventiva',
              detailedProcedure: 'Ajust i ribotat suau de guies de calaix o marcs que s\'encallen, fixació de fons solts i tractament preventiu antixilòfags a les zones de base i interiors.',
              tools: 'Ribot petit d\'ajust, tornavís, pinzell de cerres dures',
              productsRecommended: ['Biocida Corpol antixilòfags', 'Parafina sòlida per a guies'],
              estimatedMinutes: 60
            }
          ]
        },
        {
          phaseNumber: 2,
          phaseName: 'Decapat i escatat selectiu a fusta nua (Raw Wood Focus)',
          estimatedHours: isDesk ? 2.5 : 2.0,
          estimatedCost: 15,
          steps: [
            {
              id: 'u-jap-1',
              title: `Escatat progressiu de la fusta de ${mainWood} fins a gra 320`,
              detailedProcedure: `Retirar vernissos oxidats anteriors de les zones principals i del sobre de treball. Escatat suau fins a fusta nua deixant la veta visible i càlida.`,
              tools: 'Llevadora orbital, paper de vidre gra 120-240-320, aspirador',
              productsRecommended: ['White spirit suau', 'Drap de cotó'],
              estimatedMinutes: 60
            },
            {
              id: 'u-jap-2',
              title: 'Segellat hidròfug mat amb oli-cera Osmo Polyx',
              detailedProcedure: 'Aplicació de dues capes fines d\'oli-cera mat. Retirar excés als 20 minuts per mantenir la textura de fusta oberta hidròfuga.',
              tools: 'Paletina plana o drap de cotó sense borrissol',
              productsRecommended: ['Osmo Polyx-Oil 3062 mat incolor'],
              estimatedMinutes: 45
            }
          ]
        },
        {
          phaseNumber: 3,
          phaseName: 'Esmaltat mineral neutre en Blanc Lli o Guix Càlid',
          estimatedHours: isDesk ? 3.0 : 2.5,
          estimatedCost: 17,
          steps: [
            {
              id: 'u-jap-3',
              title: 'Imprimació mineral i dues capes de Chalk Paint lli trencat',
              detailedProcedure: 'Aplicació de pintura a la tisa en contrast amb la fusta nua. Segellat final amb cera blanca suau.',
              tools: 'Corró de microfibra, pinzell d\'esbós',
              productsRecommended: ['Chalk Paint to Blanc Lli', 'Cera transparent de carnauba'],
              estimatedMinutes: 75
            }
          ]
        }
      ]
    },
    {
      id: 'trend-dark-chic',
      title: 'Dark Chic & Carbó Mineral',
      subtitle: 'Profunditat contemporània amb negre mat setinat i llautons daurats',
      paletteName: 'Gris Carbó, Grafit & Llautó Daurat',
      paletteColors: ['#23272A', '#3C4043', '#D4AF37'],
      finishStyle: 'Esmalt mineral grafit fosc amb perfils decapitats i ferratges d\'or vell',
      trendPopularity: 'Molt alta demanda en decoració boutique i despatxos (+20% preu mitjà)',
      targetAudience: 'Professionals del disseny, estudis creatius i amants del contrast sofisticat',
      hardwareRecommendation: 'Tiradors i bocaclaus originals polits a "brushed brass" daurat mat',
      description: `Reparació estructural integral prèvia combinada amb esmaltat sofisticat en to carbó mineral profund. El contrast amb ferratges daurats i l'interior en fusta natural crea una peça icònica d'alta gamma.`,
      estimatedHours: isDesk ? 10.0 : isSideboard ? 9.0 : 6.5,
      estimatedCost: 58,
      phases: [
        {
          phaseNumber: 1,
          phaseName: 'Sanejament i Reparació Estructural Prèvia (Consolidació de bastidor)',
          estimatedHours: isDesk ? 2.5 : isSideboard ? 2.5 : 1.5,
          estimatedCost: 20,
          steps: [
            {
              id: 'u-dark-0a',
              title: 'Alineació i reencolat de potes, sòcol i assemblatges folgats',
              detailedProcedure: 'Reparació d\'esquerdes estructurals, encolat de travessers amb serjants paral·lels i enrasament de superfícies de suport.',
              tools: 'Serjants, falques, cola de fuster D3 d\'alta tracció',
              productsRecommended: ['Cola estructural Titebond / Cua de conill tècnica'],
              estimatedMinutes: 60
            },
            {
              id: 'u-dark-0b',
              title: 'Ajust de calaixos/portes i massillat de fissures profundes',
              detailedProcedure: 'Reintegració volumètrica de clivelles amb massilla de fusta tintada en fosc i comprovació de lliscament suau.',
              tools: 'Espàtula japonesa, paper de vidre 150',
              productsRecommended: ['Massilla de fusta sintètica bicomponent to noguera fosca'],
              estimatedMinutes: 60
            }
          ]
        },
        {
          phaseNumber: 2,
          phaseName: 'Preparació de superfície i aplicació de to carbó mineral',
          estimatedHours: isDesk ? 3.0 : 2.5,
          estimatedCost: 18,
          steps: [
            {
              id: 'u-dark-1',
              title: 'Esmaltat mat en to Grafit / Carbó profund',
              detailedProcedure: 'Aplicació de dues mans d\'esmalt a l\'aigua d\'alta resistència en to negre carbó setinat amb protecció anti-empremtes.',
              tools: 'Corró vellut per a laca, pinzell angular',
              productsRecommended: ['Esmalt laca mat grafit d\'alta resistència', 'Imprimació bloquejadora'],
              estimatedMinutes: 80
            }
          ]
        },
        {
          phaseNumber: 3,
          phaseName: 'Poliment daurat de ferratges i contrast interior',
          estimatedHours: isDesk ? 2.5 : 2.0,
          estimatedCost: 20,
          steps: [
            {
              id: 'u-dark-2',
              title: 'Tractament de llautons a daurat raspallat ("Brushed Brass")',
              detailedProcedure: 'Poliment selectiu dels tiradors i bocaclaus històrics sense retirar el relleu per obtenir una lluentor daurada mat de boutique.',
              tools: 'Llana 0000, pasta Autosol, raspall de truja fina',
              productsRecommended: ['Crema de polir metalls Autosol', 'Protector antioxidant de metalls'],
              estimatedMinutes: 60
            }
          ]
        }
      ]
    },
    {
      id: 'trend-botanical',
      title: 'Botànic Mediterrani & Verd Sàlvia',
      subtitle: 'Frescor orgànica en verd sàlvia/oliva amb fibra natural o teixit de lli',
      paletteName: 'Verd Sàlvia, Terracotta & Lli Natural',
      paletteColors: ['#7A8D76', '#C87D55', '#EFE9DE'],
      finishStyle: 'Pintura mineral mate d\'inspiració botànica combinada amb fibres vegetals',
      trendPopularity: 'Creixement ràpid (+30% cerques a Pinterest i Wallapop)',
      targetAudience: 'Famílies i amants de la decoració càlida mediterrània, rústica o boho-chic',
      hardwareRecommendation: 'Poms de ceràmica artesana o tiradors de cuir natural cru',
      description: `Consolidació estructural del moble acompanyada d'un acabat verd sàlvia lluminós, interiors folrats en lli rentat i detalls orgànics molt càlids per a la llar.`,
      estimatedHours: isDesk ? 9.0 : isSideboard ? 8.0 : 5.5,
      estimatedCost: 50,
      phases: [
        {
          phaseNumber: 1,
          phaseName: 'Sanejament i Reparació Estructural Prèvia (Seguretat de taller)',
          estimatedHours: isDesk ? 2.5 : isSideboard ? 2.0 : 1.5,
          estimatedCost: 18,
          steps: [
            {
              id: 'u-bot-0a',
              title: 'Revisió d\'estabilitat i reencolat d\'assemblatges',
              detailedProcedure: 'Encolat de bastidor, potes i reforços per eliminar qualsevol balanceig. Desinsectació preventiva d\'interiors.',
              tools: 'Serjants, pinzell de cua, màscara',
              productsRecommended: ['Cola blanca D3', 'Biocida antixilòfags Corpol'],
              estimatedMinutes: 60
            }
          ]
        },
        {
          phaseNumber: 2,
          phaseName: 'Esmaltat mineral orgànic en Verd Sàlvia / Eucaliptus',
          estimatedHours: isDesk ? 3.0 : 2.5,
          estimatedCost: 18,
          steps: [
            {
              id: 'u-bot-1',
              title: 'Aplicació de pintura mineral to Verd Sàlvia',
              detailedProcedure: 'Dues capes de pintura a la tisa ecològica en to verd sàlvia suau amb acabat mat apelfat.',
              tools: 'Pinzell rodó d\'ebenista, corró d\'escuma densa',
              productsRecommended: ['Chalk paint to Verd Sàlvia mediterrani', 'Cera de segellat'],
              estimatedMinutes: 75
            }
          ]
        },
        {
          phaseNumber: 3,
          phaseName: 'Detalls interiors amb tela de lli o cannage i cera aromàtica',
          estimatedHours: isDesk ? 2.5 : 2.0,
          estimatedCost: 17,
          steps: [
            {
              id: 'u-bot-2',
              title: 'Folrat d\'interiors de calaixos amb tela de lli o paper botànic',
              detailedProcedure: 'Col·locació de feltre o tela de lli cru als calaixos per un acabat artesanal perfumat amb cera d\'abelles.',
              tools: 'Cúter de precisió, regle, pinzell de cua vinílica',
              productsRecommended: ['Tela de lli natural rentat', 'Cera d\'abelles verge perfumada'],
              estimatedMinutes: 60
            }
          ]
        }
      ]
    }
  ];
}

export function deriveDiagnosisFromParts(
  furnitureType: string,
  parts: FurniturePartAssessment[],
  guidelines?: any,
  approach?: string
): TechnicalInterventionDiagnosis {
  const isAllImpeccable = parts.length > 0 && parts.every((p) => p.condition === 'impeccable');

  const hasCritical = parts.some(
    (p) =>
      p.condition === 'critical' ||
      p.defects.some(
        (d) =>
          d.severity === 'greu' ||
          d.title.toLowerCase().includes('fissura') ||
          d.title.toLowerCase().includes('trencat')
      )
  );
  const hasDamaged = parts.some(
    (p) =>
      p.condition === 'damaged' ||
      p.condition === 'missing' ||
      p.defects.some(
        (d) =>
          d.title.toLowerCase().includes('desencolatge') ||
          d.title.toLowerCase().includes('mobilitat')
      )
  );

  let structuralIntegrity: 'bona' | 'compromesa_lleu' | 'compromesa_greu' = 'bona';
  if (hasCritical) {
    structuralIntegrity = 'compromesa_greu';
  } else if (hasDamaged) {
    structuralIntegrity = 'compromesa_lleu';
  }

  const hasActiveBorer = parts.some((p) =>
    p.defects.some((d) => d.title.toLowerCase().includes('actiu'))
  );
  const hasOldBorer = parts.some((p) =>
    p.defects.some(
      (d) => d.title.toLowerCase().includes('corc') || d.title.toLowerCase().includes('xilòfag')
    )
  );
  const hasHumidity = parts.some((p) =>
    p.defects.some(
      (d) =>
        d.title.toLowerCase().includes('humitat') ||
        d.title.toLowerCase().includes('fong') ||
        d.title.toLowerCase().includes('taques')
    )
  );

  let biologicalRisk: 'cap' | 'corc_passat' | 'corc_actiu' | 'fongs_humitat' = 'cap';
  if (hasActiveBorer) {
    biologicalRisk = 'corc_actiu';
  } else if (hasOldBorer) {
    biologicalRisk = 'corc_passat';
  } else if (hasHumidity) {
    biologicalRisk = 'fongs_humitat';
  }

  const hasOxidizedFinish = parts.some((p) =>
    p.defects.some(
      (d) =>
        d.title.toLowerCase().includes('vernís oxidat') ||
        d.title.toLowerCase().includes('goma laca') ||
        d.title.toLowerCase().includes('blanquejada')
    )
  );
  const hasRepaint = parts.some((p) =>
    p.defects.some(
      (d) => d.title.toLowerCase().includes('repintat') || d.title.toLowerCase().includes('sintètic')
    )
  );
  const hasRawWood = parts.some((p) =>
    p.defects.some(
      (d) => d.title.toLowerCase().includes('fusta nua') || d.title.toLowerCase().includes('decapat')
    )
  );

  let surfaceCondition: 'original_bona' | 'vernis_oxidat' | 'repintat_no_original' | 'fusta_nua' =
    'original_bona';
  if (hasRepaint) {
    surfaceCondition = 'repintat_no_original';
  } else if (hasOxidizedFinish) {
    surfaceCondition = 'vernis_oxidat';
  } else if (hasRawWood) {
    surfaceCondition = 'fusta_nua';
  }

  const totalEstimatedHours =
    Math.round(parts.reduce((acc, p) => acc + (Number(p.estimatedHours) || 0), 0) * 10) / 10;
  const totalEstimatedCost = Math.round(
    parts.reduce((acc, p) => acc + (Number(p.estimatedCost) || 0), 0)
  );

  let requiredSkillLevel: 'principiant' | 'avancat' | 'mestre_artesa' = 'principiant';
  if (
    structuralIntegrity === 'compromesa_greu' ||
    parts.some((p) => p.defects.some((d) => d.title.toLowerCase().includes('xapa')))
  ) {
    requiredSkillLevel = 'mestre_artesa';
  } else if (structuralIntegrity === 'compromesa_lleu' || biologicalRisk === 'corc_actiu') {
    requiredSkillLevel = 'avancat';
  }

  let interventionFeasibility: 'molt_alta' | 'alta' | 'moderada' | 'desaconsellada' = 'alta';
  if (isAllImpeccable) {
    interventionFeasibility = 'molt_alta';
  } else if (structuralIntegrity === 'compromesa_greu' && totalEstimatedHours > 18) {
    interventionFeasibility = 'moderada';
  }

  let patrimonialValueRisk = 'Preservació de la pàtina històrica i acabat original';
  if (isAllImpeccable) {
    patrimonialValueRisk =
      'Peça en estat impecable: risc patrimonial nul, es recomana conservació preventiva no invasiva.';
  } else if (biologicalRisk === 'corc_actiu') {
    patrimonialValueRisk =
      "Risc per activitat de xilòfags: cal tractament d'immediat per aturar la degradació interna.";
  } else if (structuralIntegrity === 'compromesa_greu') {
    patrimonialValueRisk =
      "Risc d'inestabilitat estructural greu: prioritat a les unions abans de qualsevol acabat estètic.";
  }

  return {
    furnitureType: furnitureType || 'Moble',
    structuralIntegrity,
    biologicalRisk,
    surfaceCondition,
    patrimonialValueRisk,
    interventionFeasibility,
    totalEstimatedHours,
    totalEstimatedCost,
    requiredSkillLevel,
  };
}

export function generateComprehensiveGuidelines(
  furnitureName: string,
  furnitureType: string,
  parts: FurniturePartAssessment[],
  materialsSummary: string = 'Fusta noble, ferratges històrics'
): {
  conservationPhases: InterventionPhase[];
  upcyclingPhases: InterventionPhase[];
  upcyclingTrendOptions: UpcyclingTrendOption[];
  criticalWarnings: string[];
  recommendedProducts: string[];
} {
  const fTypeLower = (furnitureType || '').toLowerCase();
  const isLarge =
    fTypeLower.includes('aparador') ||
    fTypeLower.includes('bufet') ||
    fTypeLower.includes('armari') ||
    fTypeLower.includes('vitrina');
  const isMedium =
    fTypeLower.includes('comoda') ||
    (fTypeLower.includes('taula') &&
      !fTypeLower.includes('auxiliar') &&
      !fTypeLower.includes('centre')) ||
    fTypeLower.includes('escriptori');
  const isSmallPiece =
    fTypeLower.includes('auxiliar') ||
    fTypeLower.includes('centre') ||
    fTypeLower.includes('centro') ||
    fTypeLower.includes('tauleta') ||
    fTypeLower.includes('mesita') ||
    fTypeLower.includes('vetllador') ||
    fTypeLower.includes('velador') ||
    fTypeLower.includes('cadira') ||
    fTypeLower.includes('tamboret') ||
    fTypeLower.includes('pedestal');

  const isAllImpeccable = parts.length > 0 && parts.every((p) => p.condition === 'impeccable');
  const hasCorc = parts.some((p) =>
    p.defects.some((d) => d.title.toLowerCase().includes('corc') || d.title.toLowerCase().includes('xilòfag'))
  );
  const hasStructuralIssues = parts.some((p) => p.condition === 'damaged' || p.condition === 'critical');
  const hasVeneerIssues = parts.some((p) => p.defects.some((d) => d.title.toLowerCase().includes('xapa')));
  const hasHardware = parts.some(
    (p) =>
      p.category === 'ferratges' ||
      p.name.toLowerCase().includes('ferratge') ||
      p.name.toLowerCase().includes('tirador') ||
      p.name.toLowerCase().includes('frontissa') ||
      p.name.toLowerCase().includes('mecanisme')
  );
  const hasHardwareIssues =
    hasHardware && parts.some((p) => p.category === 'ferratges' && p.condition !== 'impeccable');
  const hasLocks = parts.some(
    (p) =>
      p.name.toLowerCase().includes('pany') ||
      p.name.toLowerCase().includes('clau') ||
      p.defects.some((d) => d.title.toLowerCase().includes('pany'))
  );

  const cleaningHours = isAllImpeccable
    ? 0.5
    : hasCorc
    ? (isLarge ? 3.5 : isMedium ? 2.5 : isSmallPiece ? 1.0 : 1.5)
    : (isLarge ? 2.0 : isMedium ? 1.5 : isSmallPiece ? 0.75 : 1.0);
  const structuralHours = isAllImpeccable
    ? 0.25
    : hasStructuralIssues
    ? (isLarge ? 4.5 : isMedium ? 3.5 : isSmallPiece ? 1.5 : 2.0)
    : (hasVeneerIssues ? (isLarge ? 3.0 : isSmallPiece ? 1.0 : 2.0) : (isLarge ? 1.5 : isSmallPiece ? 0.5 : 0.75));
  const surfaceFinishHours = isAllImpeccable
    ? 0.5
    : (isLarge ? 4.5 : isMedium ? 3.0 : isSmallPiece ? 1.5 : 2.0);
  const hardwareHours = isAllImpeccable
    ? 0.25
    : (hasHardware ? (hasHardwareIssues ? (isLarge ? 2.0 : 1.5) : 1.0) : 0);

  // Protocol Conservació Patrimonial (Carta de Venècia & ICOM-CC)
  const conservationPhases: InterventionPhase[] = isAllImpeccable
    ? [
        {
          phaseNumber: 1,
          phaseName: 'Neteja superficial i conservació preventiva',
          estimatedHours: cleaningHours,
          estimatedCost: 8,
          steps: [
            {
              id: 'c-step-1',
              title: 'Despolsat mecànic en sec i neteja superficial',
              detailedProcedure:
                'Aspiració amb broquet de truja suau a baixa potència de motllures i ranures. Neteja superficial amb drap de microfibra electroestàtic. La peça es manté en estat impecable sense acumulació de greixos ni brutícia secular profunda.',
              tools: 'Aspirador regulable a baixa potència, drap de microfibra',
              productsRecommended: ['Aire comprimit suau', 'Drap de cotó 100%'],
              estimatedMinutes: 20,
              reversibilityNote: 'Procés físic no invasiu.',
            },
          ],
        },
        {
          phaseNumber: 2,
          phaseName: "Inspecció de seguretat estructural i estabilitat d'unions",
          estimatedHours: structuralHours,
          estimatedCost: 6,
          steps: [
            {
              id: 'c-step-4',
              title: "Verificació d'estabilitat i caixes/metxes",
              detailedProcedure:
                "Inspecció tècnica de totes les caixes, metxes i elements d'unió. Comprovat que tots els elements estan ferms, sòlids i lliures d'oscil·lacions, sense requerir desmuntatge ni reencolat estructural.",
              tools: "Regle d'ebenista, galga de tolerància",
              productsRecommended: ['Feltres protectors per a les potes'],
              estimatedMinutes: 15,
              reversibilityNote: 'Conservació preventiva sense intervenció física.',
            },
          ],
        },
        {
          phaseNumber: 3,
          phaseName: "Nutrició protectora i encerat noble d'alta conservació",
          estimatedHours: surfaceFinishHours,
          estimatedCost: 12,
          steps: [
            {
              id: 'c-step-8',
              title: 'Encerat final protector amb cera microcristal·lina Renaissance',
              detailedProcedure:
                'Aplicació a mà d\'una fina pel·lícula homogènia de cera microcristal·lina pura Renaissance Wax per nodrir la fusta i protegir el vernís original intacte contra la humitat i empremtes.',
              tools: 'Raspall de crin de cavall natural, drap de franela de cotó',
              productsRecommended: ['Cera microcristal·lina Renaissance Wax'],
              estimatedMinutes: 30,
            },
          ],
        },
        ...(hasHardware
          ? [
              {
                phaseNumber: 4,
                phaseName: 'Manteniment preventiu de ferratges',
                estimatedHours: hardwareHours,
                estimatedCost: 6,
                steps: [
                  {
                    id: 'c-step-9',
                    title: 'Lubricació seca i neteja superficial de metalls',
                    detailedProcedure:
                      'Neteja superficial no abrasiva de metalls amb drap sec i microaplicació de grafit sec o vaselina neutra als mecanismes.',
                    tools: 'Drap de microfibra, hisop de cotó',
                    productsRecommended: ['Oli de vaselina farmacèutic'],
                    estimatedMinutes: 15,
                  },
                ],
              },
            ]
          : []),
      ]
    : [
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
              reversibilityNote: 'Procés físic no invasiu.',
            },
            {
              id: 'c-step-2',
              title: 'Neteja de greixos i brutícia superficial amb sabó neutre',
              detailedProcedure:
                'Neteja puntual amb emulsió aquosa-solvent de sabó neutre no iònic Vulpex (al 2% en White Spirit o aigua desionitzada tèbia). Fregat molt controlat amb cotó en cercles suaus sense saturar la fusta per no estovar la cua animal subjacent. Assecat immediat amb drap eixut.',
              tools: 'Cotó hidròfil pur, hisops de fusta, pinzell rodó pla',
              productsRecommended: ['Sabó líquid no iònic Vulpex', 'White Spirit desodoritzat / Aigua desmineralitzada'],
              estimatedMinutes: 45,
              safetyWarnings: 'Treballar en espai ventilat si s\'utilitza solvent orgànic.',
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
                    safetyWarnings: 'Ús obligatori de guants de nitril i màscara amb filtre per a vapors orgànics (A2P3).',
                  },
                ]
              : []),
          ],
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
              reversibilityNote: 'Preservació íntegra dels talls d\'eina originals.',
            },
            {
              id: 'c-step-5',
              title: 'Encolat tradicional reversible amb cua d\'origen animal en calent',
              detailedProcedure:
                'Preparació de cua de conill o peix al bany maria a 60ºC. Aplicació ràpida a les metxes i assemblatges. Premsat mitjançant serjants amb taquetes de fusta de sacrifici folrades de suro per evitar marques de pressió a les motllures. Temps de premsat: 12 hores.',
              tools: 'Pote elèctric de cola amb termòstat, serjants paral·lels Bessey, falques de fusta tova',
              productsRecommended: ['Cola d\'ossos / cua de conill en grànuls', 'Cola reversible de peix líquida Milligan & Higgins'],
              estimatedMinutes: 60,
              reversibilityNote: 'Totalment reversible amb aigua tèbia segons la Carta de Venècia.',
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
                    estimatedMinutes: 50,
                  },
                ]
              : []),
          ],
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
              reversibilityNote: 'Preserva la pàtina centenària, que representa el 65% de la cotització de la peça.',
            },
            {
              id: 'c-step-8',
              title: 'Encerat final d\'alta conservació amb cera microcristal·lina',
              detailedProcedure:
                'Aplicació a mà d\'una capa microscòpica i homogènia de cera microcristal·lina pura. Deixar eixugar 25 minuts i polir manualment amb raspall de crin de cavall natural i drap de franela fins a obtenir una brillantor sedosa i hidròfoba.',
              tools: 'Raspall de crin de cavall, drap de franela de cotó',
              productsRecommended: ['Cera microcristal·lina Renaissance Wax (utilitzada pel British Museum)', 'Cera d\'abella natural verge'],
              estimatedMinutes: 40,
            },
          ],
        },
        ...(hasHardware
          ? [
              {
                phaseNumber: 4,
                phaseName: hasLocks
                  ? 'Conservació conservadora de ferratges i panyeria'
                  : 'Conservació conservadora de ferratges i ferramentes',
                estimatedHours: hardwareHours,
                estimatedCost: 14,
                steps: [
                  {
                    id: 'c-step-9',
                    title: 'Neteja superficial no agressiva de llautons o forja',
                    detailedProcedure: hasLocks
                      ? 'Neteja de brutícia superficial amb oli mineral de vaselina i llana d\'acer 0000. Mai polir a màquina ni utilitzar banys d\'àcid que retirin el relleu fosc dels buits. Lubricació interna dels mecanismes de pany amb grafit en pols sec.'
                      : 'Neteja de brutícia superficial amb oli mineral de vaselina i llana d\'acer 0000 sense alterar la pàtina original dels metalls.',
                    tools: 'Llana d\'acer 0000, hisops, raspall de llautó fi',
                    productsRecommended: hasLocks
                      ? ['Grafit micronitzat sec per a panys', 'Oli de vaselina farmacèutic']
                      : ['Oli de vaselina farmacèutic'],
                    estimatedMinutes: 40,
                    safetyWarnings:
                      'No usar productes àcids com vinagre o abrillantadors químics que cremin el bronze.',
                  },
                ],
              },
            ]
          : []),
      ];

  // Identification of piece archetype for specialized guidelines
  const isDesk =
    fTypeLower.includes('escriptori') ||
    fTypeLower.includes('escritorio') ||
    fTypeLower.includes('roll-top') ||
    fTypeLower.includes('roll top') ||
    fTypeLower.includes('persiana') ||
    fTypeLower.includes('buro') ||
    fTypeLower.includes('buró') ||
    fTypeLower.includes('secreter');
  const isChair = fTypeLower.includes('cadir') || fTypeLower.includes('butac') || fTypeLower.includes('silla') || fTypeLower.includes('sill') || fTypeLower.includes('balanc');
  const isChest = fTypeLower.includes('bagul') || fTypeLower.includes('arca') || fTypeLower.includes('baul');
  const isSideboard = fTypeLower.includes('aparador') || fTypeLower.includes('bufet') || fTypeLower.includes('buffet') || fTypeLower.includes('trinx');

  // Protocol Upcycling Creatiu & Valor Afegit Comercial (personalitzat per tipologia)
  // CRÍTIC: Totes les opcions d'upcycling inclouen SEMPRE Fase 1 de reparació i consolidació estructural prèvia
  let upcyclingPhases: InterventionPhase[] = [];

  if (isDesk) {
    upcyclingPhases = [
      {
        phaseNumber: 1,
        phaseName: 'Sanejament, Desmuntatge i Consolidació Estructural Prèvia',
        estimatedHours: 3.5,
        estimatedCost: 36,
        steps: [
          {
            id: 'u-desk-struct-1',
            title: 'Consolidació de caixes, metxes i bastidor estructural',
            detailedProcedure:
              'Infiltració de cola estructural de fuster d\'alta tracció a les unions folgades del bastidor i cossos de calaixos. Premsat amb serjants paral·lels Bessey per garantir un xassís rígid, anivellat i lliure de vibracions abans de qualsevol intervenció estètica.',
            tools: 'Serjants paral·lels Bessey, falques de fusta tova, xeringa d\'infiltració de cua',
            productsRecommended: ['Cola estructural Titebond II / Cua de fuster d\'alta resistència', 'Falques d\'anivellament'],
            estimatedMinutes: 60
          },
          {
            id: 'u-desk-struct-2',
            title: 'Tractament preventiu antixilòfags i neteja d\'interiors de calaixeres',
            detailedProcedure:
              'Aspirat a fons de serradís i pols de les ranures interiors. Infiltració preventiva de biocida Corpol a totes les zones no vistes de fusta massissa i embolcallat de seguretat.',
            tools: 'Aspirador amb broquet estret, xeringa dosificadora',
            productsRecommended: ['Biocida preventiu Corpol / Xylamon'],
            estimatedMinutes: 45
          },
          {
            id: 'u-desk-1',
            title: 'Extracció protegida de la persiana corbada de llistons articulats',
            detailedProcedure:
              'Retirar el topall posterior del calaix superior i fer lliscar la persiana tambour fora de les guies corbes. Revisar la tela de suport posterior: si està desfeta, retirar la tela vella amb vapor suau sense malmetre els llistons de noguera/roure.',
            tools: 'Tornavís d\'ebenista, ganiveta suau, cinta d\'emmascarar japonesa Washi tape',
            productsRecommended: ['Alcohol etílic 96º per retirar residus de cua vella', 'Safata numerada per a calaixets interiors'],
            estimatedMinutes: 60
          },
          {
            id: 'u-desk-2',
            title: 'Neteja de les guies ranurades corbades i lubricació seca',
            detailedProcedure:
              'Netejar la ranura corba amb rasqueta de fusta i broqueta embolicada amb cotó i dissolvent suau. Lubricar exclusivament amb sabó sec o parafina sòlida (MAI olis ni ceres líquides que atraparien pols i encallarien la persiana).',
            tools: 'Espàtula de fusta calibrada, broquetes de fusta, drap de microfibra',
            productsRecommended: ['Parafina sòlida pura de fusteria', 'Sabó sec de Marsella'],
            estimatedMinutes: 45
          }
        ]
      },
      {
        phaseNumber: 2,
        phaseName: 'Aïllament, imprimació bloquejadora i esmaltat contemporani mineral',
        estimatedHours: 3.0,
        estimatedCost: 35,
        steps: [
          {
            id: 'u-desk-3',
            title: 'Aïllament del sobre de treball i reserva de fusta noble',
            detailedProcedure:
              'Encintar amb cinta Washi d\'alta definició el sobre lliscant de treball i la persiana tambour de fusta massissa que es mantindran en fusta natural nua.',
            tools: 'Cinta d\'emmascarar Washi tape, cutter de precisió',
            productsRecommended: ['Washi tape d\'alta precisió per a vores nítides'],
            estimatedMinutes: 30
          },
          {
            id: 'u-desk-4',
            title: 'Imprimació bloquejadora de tanins sobre el cos exterior',
            detailedProcedure:
              'Aplicar una capa d\'imprimació mineral Shellac Primer sobre les zones que s\'esmaraltaran (costats, potes i frontals de calaixos inferiors) per evitar que els tanins de la fusta noble groguegin la pintura.',
            tools: 'Paletina de pèl sintètic fi de 40 mm, corró d\'escuma d\'alta densitat',
            productsRecommended: ['Zinsser B-I-N o imprimació a l\'alcohol bloquejadora de tanins'],
            estimatedMinutes: 60
          },
          {
            id: 'u-desk-5',
            title: 'Esmaltat mineral mat en to contemporani molt demanat (Blau Nit, Antracita o Terracota)',
            detailedProcedure:
              'Aplicar dues capes creuades de pintura mineral d\'alta resistència en un to de tendència per a espais de treball a la llar. Fer un microescatat suau entre capes amb llana d\'acer 0000.',
            tools: 'Pinzell rodó estilitzat d\'esbós, llana d\'acer 0000',
            productsRecommended: ['Pintura mineral Fusion Mineral Paint / Annie Sloan to Blau Nit Profund'],
            estimatedMinutes: 90
          }
        ]
      },
      {
        phaseNumber: 3,
        phaseName: 'Tractament de fusta nua (Raw Wood) al sobre i reencolat de la persiana',
        estimatedHours: 2.5,
        estimatedCost: 26,
        steps: [
          {
            id: 'u-desk-6',
            title: 'Reencolat de tela nova de cotó de gramatge històric a la persiana tambour',
            detailedProcedure:
              'Posicionar els llistons de fusta perfectament alineats de bocaterrosa sobre plantilla plana. Encolar tela de cotó 100% amb cola calenta reversible de conill i premsar amb llistó de fusta i pesos calibrats durant 6 hores.',
            tools: 'Plantilla d\'alineament, pote elèctric de cua al bany maria, pesos de plom',
            productsRecommended: ['Tela de cotó cru 100% de 220 g/m²', 'Cua de conill en perles'],
            estimatedMinutes: 75
          },
          {
            id: 'u-desk-7',
            title: 'Acabat del sobre de treball i persiana amb oli-cera d\'alta resistència Osmo',
            detailedProcedure:
              'Escatar el sobre fins a gra 320 deixant la veta de noguera nua i càlida. Aplicar dues capes d\'oli-cera hidròfug Osmo Polyx-Oil 3062 mat, assegurant resistència contra taques de cafè, aigua i ús intens d\'ordinador.',
            tools: 'Llevadora orbital, llana 0000, espàtula d\'aplicació d\'oli',
            productsRecommended: ['Oli-cera Osmo Polyx-Oil mat 3062'],
            estimatedMinutes: 75
          }
        ]
      },
      {
        phaseNumber: 4,
        phaseName: 'Modernització de l\'interior: feltre, ferratges i ajust mecànic final',
        estimatedHours: 1.5,
        estimatedCost: 22,
        steps: [
          {
            id: 'u-desk-8',
            title: 'Folrat de feltre protector als calaixets del niu interior',
            detailedProcedure:
              'Tallar i instal·lar làmines de feltre de llana verd ampolla o gris carbó a l\'interior dels calaixets i arxivadors del niu secret per protegir objectes de valor, plomes i rellotges.',
            tools: 'Regle metàl·lic, ganiveta rotatòria de precisió',
            productsRecommended: ['Feltre de llana d\'alta densitat d\'1 mm'],
            estimatedMinutes: 45
          },
          {
            id: 'u-desk-9',
            title: 'Reinstal·lació mil·limètrica de la persiana, tiradors de llautó daurat raspallat i test funcional',
            detailedProcedure:
              'Introduir la persiana restaurada a les guies parafinades, verificar lliscament continu i suau sense estrebades, reinstal·lar tiradors i ajustar el mecanisme central de pany.',
            tools: 'Tornavís d\'ebenista, drap de poliment',
            productsRecommended: ['Cera microcristal·lina per a acabat final'],
            estimatedMinutes: 45
          }
        ]
      }
    ];
  } else if (isChair) {
    upcyclingPhases = [
      {
        phaseNumber: 1,
        phaseName: 'Sanejament, Desmuntatge i Consolidació Estructural del Bastidor',
        estimatedHours: 2.0,
        estimatedCost: 18,
        steps: [
          {
            id: 'u-chair-1',
            title: 'Retirada de tapisseria i cingles degradats',
            detailedProcedure:
              'Desclavar la tapisseria vella, cingles de jute ressecs i claus d\'origen. Aspirar el bastidor i sanejar el marc de fusta.',
            tools: 'Desclavador de tapisser, tenalles de bec rodó, aspirador',
            productsRecommended: ['Bossa de residus'],
            estimatedMinutes: 45
          },
          {
            id: 'u-chair-2',
            title: 'Reencolat d\'encaixos de caixa i metxa amb serjants',
            detailedProcedure:
              'Infiltrar cua estructural a les unions folgades del seient i potes, fixant amb serjants paral·lels Bessey per garantir una estabilitat estructural perfecta sense oscil·lacions.',
            tools: 'Serjants paral·lels, falques de suro',
            productsRecommended: ['Cua d\'alta tracció per a unions de fusta'],
            estimatedMinutes: 45
          },
          {
            id: 'u-chair-struct-3',
            title: 'Tractament antixilòfags preventiu i segellat de porus a les potes',
            detailedProcedure:
              'Infiltració de biocida preventiu Corpol a la base de les potes i segellat de ranures amb massilla de fusta noble per assegurar durabilitat de per vida.',
            tools: 'Xeringa dosificadora, espàtula petita',
            productsRecommended: ['Biocida Corpol', 'Massilla de fusta'],
            estimatedMinutes: 30
          }
        ]
      },
      {
        phaseNumber: 2,
        phaseName: 'Tractament de fusta nua o contrast contemporani al xassís',
        estimatedHours: 1.5,
        estimatedCost: 18,
        steps: [
          {
            id: 'u-chair-3',
            title: 'Microescatat a fusta nua (Naked Wood) o laca negra setinada',
            detailedProcedure:
              'Escriure el xassís per retirar vernissos foscos antics i deixar la veta de la fusta clara visible, o aplicar esmalt negre setinat contemporani de disseny.',
            tools: 'Paper de vidre gra 180-320, drap de cotó',
            productsRecommended: ['Pintura mineral o oli-cera transparent mat'],
            estimatedMinutes: 90
          }
        ]
      },
      {
        phaseNumber: 3,
        phaseName: 'Retapissat contemporani amb teixit noble de tendència',
        estimatedHours: 2.0,
        estimatedCost: 38,
        steps: [
          {
            id: 'u-chair-4',
            title: 'Instal·lació de noves cingles elàstiques i escuma d\'alta densitat',
            detailedProcedure:
              'Tensar cingles elàstiques creuades amb tensador de tapisser, col·locar escuma HR35 de 4 cm d\'alta resiliència i guata acrílica blanca.',
            tools: 'Tensador de cingles, grapadora pneumàtica o manual de tapisser',
            productsRecommended: ['Cingles elàstiques de cautxú i cotó', 'Escuma HR35 alta densitat'],
            estimatedMinutes: 60
          },
          {
            id: 'u-chair-5',
            title: 'Col·locació de teixit de lli natural o bouclé amb acabat invisible',
            detailedProcedure:
              'Tensar i grapar el teixit de tendència seleccionat (lli rentat beix, bouclé blanc o vellut mostassa) assegurant simetria de la veta i rematar amb viu a joc.',
            tools: 'Grapadora, estisores de tapisser, martell de tapisser imantat',
            productsRecommended: ['Teixit de lli natural 100% d\'alta resistència al frec'],
            estimatedMinutes: 60
          }
        ]
      }
    ];
  } else if (isSideboard) {
    upcyclingPhases = [
      {
        phaseNumber: 1,
        phaseName: 'Sanejament i Reparació Estructural Prèvia del Bastidor',
        estimatedHours: 2.5,
        estimatedCost: 30,
        steps: [
          {
            id: 'u-buf-struct-1',
            title: 'Reencolat i reforç d\'unions de caixa i metxa del cos i potes',
            detailedProcedure:
              'Desmuntar portes i calaixos. Infiltrar cola estructural a les unions del bastidor principal, reforçant l\'assemblatge amb serjants paral·lels per garantir que l\'aparador quedi totalment rígid i anivellat.',
            tools: 'Serjants paral·lels Bessey, falques de protecció de fusta tova',
            productsRecommended: ['Cola estructural de fuster d\'alta adherència', 'Massilla per a fusta'],
            estimatedMinutes: 60
          },
          {
            id: 'u-buf-struct-2',
            title: 'Reparació i calçat de guies de calaix i galeries de fusta',
            detailedProcedure:
              'Revisar les guies de fusta dels calaixos. Encolar llistons de fusta noble per suplir el desgast històric, parafinar les zones de fregament i assegurar un lliscament suau sense cabeceig.',
            tools: 'Enformador, rasqueta, paper de vidre 150',
            productsRecommended: ['Llistons de fusta dura per a empelts', 'Parafina sòlida'],
            estimatedMinutes: 45
          },
          {
            id: 'u-buf-struct-3',
            title: 'Tractament preventiu antixilòfags i neteja interna',
            detailedProcedure:
              'Aspirat profund del fons i racons. Aplicació de biocida preventiu a totes les zones estructurals no envernissades.',
            tools: 'Aspirador de taller, pinzell pla per a biocida',
            productsRecommended: ['Biocida Corpol Anticarcomas'],
            estimatedMinutes: 45
          }
        ]
      },
      {
        phaseNumber: 2,
        phaseName: 'Decapat selectiu i preparació de superfícies per a contrast',
        estimatedHours: 2.0,
        estimatedCost: 22,
        steps: [
          {
            id: 'u-buf-1',
            title: 'Desmuntatge de ferratges i reserva del sobre de fusta noble',
            detailedProcedure:
              'Desmuntar tiradors i frontisses. Reservar el sobre de fusta noble per a tractament de fusta nua encintant amb cinta Washi tape d\'alta precisió.',
            tools: 'Tornavís d\'ebenista, safates d\'emmagatzematge, cinta Washi',
            productsRecommended: ['Washi tape de precisió'],
            estimatedMinutes: 45
          },
          {
            id: 'u-buf-2',
            title: 'Decapat ecològic i escatat suau del cos exterior',
            detailedProcedure:
              'Retirar vernissos sintètics vells amb gel decapant biodegradable i escatar a gra 180 per generar ancoratge òptim de la pintura mineral.',
            tools: 'Rasqueta corba, paper de vidre 180-240',
            productsRecommended: ['Gel decapant biodegradable a l\'aigua'],
            estimatedMinutes: 75
          }
        ]
      },
      {
        phaseNumber: 3,
        phaseName: 'Disseny bicolor contemporani (Cos esmaltat i sobre en fusta massissa)',
        estimatedHours: 2.5,
        estimatedCost: 32,
        steps: [
          {
            id: 'u-buf-3',
            title: 'Imprimació bloquejadora i dues capes d\'esmalt mineral en Verd Sàlvia o Blau Boira',
            detailedProcedure:
              'Aplicar imprimació bloquejadora de tanins seguida de dues mans de pintura mineral d\'acabat ultramat de tendència, amb microescatat suau entre capes.',
            tools: 'Corró de microfibra, paletina sintètica, paper de vidre 400',
            productsRecommended: ['Pintura a la tisa ecològica to Verd Sàlvia o Blau Boira'],
            estimatedMinutes: 90
          },
          {
            id: 'u-buf-4',
            title: 'Tractament de fusta nua (Raw Wood) amb oli-cera al sobre superior',
            detailedProcedure:
              'Escatar el sobre massís fins a gra 320 deixant visible la veta natural. Aplicar oli-cera mat resistent a taques de vi i greix.',
            tools: 'Llevadora orbital, llana 0000, drap de cotó',
            productsRecommended: ['Osmo Polyx-Oil 3062 mat'],
            estimatedMinutes: 60
          }
        ]
      },
      {
        phaseNumber: 4,
        phaseName: 'Modernització de ferratges i estilisme de venda',
        estimatedHours: 1.0,
        estimatedCost: 20,
        steps: [
          {
            id: 'u-buf-5',
            title: 'Instal·lació de nous tiradors de llautó or mat o polit dels originals',
            detailedProcedure:
              'Instal·lar nanses contemporànies de llautó raspallat ("brushed brass") o recuperar els originals eliminant la lluentor antiga per un or setinat elegant.',
            tools: 'Tornavís de precisió, nivell',
            productsRecommended: ['Tiradors tubulars contemporanis de llautó daurat mat'],
            estimatedMinutes: 60
          }
        ]
      }
    ];
  } else if (isChest) {
    upcyclingPhases = [
      {
        phaseNumber: 1,
        phaseName: 'Sanejament Estructural, Consolidació de Juntes i Adaptació Funcional',
        estimatedHours: 2.2,
        estimatedCost: 28,
        steps: [
          {
            id: 'u-chest-struct-1',
            title: 'Reencolat de juntes d\'inglet, fons i potes del bagul',
            detailedProcedure:
              'Reforçar les unions cantoneres del bagul amb cua d\'alta resistència i serjants de cinta. Fixar i consolidar el tauler de fons per assegurar que pugui suportar càrrega sense cedir.',
            tools: 'Serjants de cinta per a marcs, falques de cantonera',
            productsRecommended: ['Cola estructural Titebond II', 'Massilla per a fusta'],
            estimatedMinutes: 45
          },
          {
            id: 'u-chest-1',
            title: 'Sanejament intern i desinsectació preventiva',
            detailedProcedure:
              'Neteja de brutícia acumulada a l\'interior, eliminació d\'olors d\'humitat amb vinagre de poma diluït i tractament preventiu antitèmits.',
            tools: 'Aspirador, raspall de truja, polvoritzador',
            productsRecommended: ['Biocida preventiu Corpol'],
            estimatedMinutes: 45
          },
          {
            id: 'u-chest-2',
            title: 'Instal·lació de pistó hidràulic de fre de tancament segur',
            detailedProcedure:
              'Instal·lar un compàs de gas hidràulic que impedeixi que la tapa massissa caigui bruscament en obrir-la, fent-la segura per a llars com a taula de centre.',
            tools: 'Tornavís, punxó de marcar, regle',
            productsRecommended: ['Pistó hidràulic de seguretat de fre suau (Soft-Close)'],
            estimatedMinutes: 45
          }
        ]
      },
      {
        phaseNumber: 2,
        phaseName: 'Tractament superficial i folrat interior contemporani',
        estimatedHours: 2.0,
        estimatedCost: 26,
        steps: [
          {
            id: 'u-chest-3',
            title: 'Acabat de fusta massissa raspallada a la cera o esmaltat suau',
            detailedProcedure:
              'Escriure la fusta per ressaltar la textura històrica i segellar amb cera verge d\'abelles combinada amb oli de llinosa pur.',
            tools: 'Raspall de fil de llautó, drap de poliment',
            productsRecommended: ['Cera verge d\'abelles amb trementina pura'],
            estimatedMinutes: 60
          },
          {
            id: 'u-chest-4',
            title: 'Folrat interior amb paper geomètric vinílic o tela de lli',
            detailedProcedure:
              'Entapissar o folrar l\'interior del bagul amb tela de lli natural o paper vinílic d\'inspiració vintage rentable, creant un contenidor net i elegant per a mantes de sofà.',
            tools: 'Estisores, brotxa de cola, espàtula de feltre',
            productsRecommended: ['Cola d\'empaperar vinílica', 'Tela de lli cru / Paper geomètric'],
            estimatedMinutes: 60
          }
        ]
      }
    ];
  } else {
    // Standard default upcycling for tables, side tables, and other furniture
    upcyclingPhases = [
      {
        phaseNumber: 1,
        phaseName: 'Sanejament i Reparació Estructural Prèvia (Consolidació de bastidor i potes)',
        estimatedHours: isSmallPiece ? 1.0 : 1.75,
        estimatedCost: isSmallPiece ? 14 : 22,
        steps: [
          {
            id: 'u-step-struct-1',
            title: 'Reencolat d\'espigues, caixes i metxes amb serjants',
            detailedProcedure:
              'Infiltració de cola d\'ebenisteria d\'alta tracció a les unions de les potes i bastidor. Fixació amb serjants paral·lels Bessey per garantir una estabilitat mecànica ferma i sense moviments abans d\'iniciar el disseny contemporani.',
            tools: 'Serjants paral·lels Bessey, falques de protecció de fusta tova, xeringa d\'infiltració',
            productsRecommended: ['Cola estructural d\'alta resistència Titebond II', 'Falques d\'anivellament'],
            estimatedMinutes: isSmallPiece ? 30 : 45
          },
          {
            id: 'u-step-struct-2',
            title: 'Tractament preventiu antixilòfags i sanejament d\'imperfeccions',
            detailedProcedure:
              'Aplicació de biocida preventiu Corpol als buits de fusta i segellat de petites fenedures o folgances estructurals amb massilla de fusta noble.',
            tools: 'Espàtula petita, pinzell dosificador',
            productsRecommended: ['Biocida preventiu Corpol', 'Massilla per a fusta'],
            estimatedMinutes: isSmallPiece ? 30 : 45
          }
        ]
      },
      {
        phaseNumber: 2,
        phaseName: 'Preparació de disseny, desmuntatge i decapat selectiu de contrast',
        estimatedHours: isSmallPiece ? 1.0 : 1.75,
        estimatedCost: isSmallPiece ? 14 : 20,
        steps: [
          {
            id: 'u-step-1',
            title: hasHardware
              ? 'Desmuntatge de ferratges i aïllament de la tapa superior'
              : 'Aïllament i protecció del sobre o superfícies nobles',
            detailedProcedure: hasHardware
              ? (hasLocks
                  ? 'Desmuntatge complet de tiradors, panys i frontisses per a tractament diferenciat. Si la tapa o sobre és de fusta massissa o xapa noble, protegir-la amb cinta d\'emmascarar d\'alta precisió per reservar-la en fusta nua natural.'
                  : 'Desmuntatge complet de tiradors i frontisses per a tractament diferenciat. Protecció de la tapa de fusta massissa amb cinta d\'emmascarar d\'alta precisió per reservar-la en fusta nua natural.')
              : 'Neteja superficial i encintat d\'alta precisió de les zones que romandran en fusta natural (tapa superior o motllures segons el disseny) per delimitar clarament el contrast amb les zones a esmaltar.',
            tools: hasHardware
              ? 'Tornavís d\'ebenista, cinta d\'emmascarar japonesa Washi tape, safates d\'emmagatzematge'
              : 'Cinta d\'emmascarar japonesa Washi tape, drap de microfibra, ganiveta de precisió',
            productsRecommended: ['Cinta d\'emmascarar d\'alta precisió per a línies perfectes'],
            estimatedMinutes: isSmallPiece ? 20 : 30
          },
          {
            id: 'u-step-2',
            title: 'Decapat i escatat selectiu del cos o estructura',
            detailedProcedure:
              'Aplicació de gel decapant ecològic d\'acció ràpida sobre les superfícies que es pintaran. Retirada amb espàtula d\'angle suau i escatat fi amb gra 180-240 per generar ancoratge mecànic.',
            tools: 'Rasqueta corba de fuster, paper de vidre de gra 180 i 240, corró d\'escuma densa',
            productsRecommended: ['Gel decapant biodegradable base aigua', 'Esponja abrasiva de gra mitjà'],
            estimatedMinutes: isSmallPiece ? 40 : 60,
            safetyWarnings: 'Treballar amb màscara antipols P2.'
          }
        ]
      },
      {
        phaseNumber: 3,
        phaseName: 'Imprimació bloquejadora de tanins i esmaltat mineral contemporani',
        estimatedHours: isSmallPiece ? 1.5 : 2.5,
        estimatedCost: isSmallPiece ? 22 : 32,
        steps: [
          {
            id: 'u-step-3',
            title: 'Aplicació d\'imprimació segelladora bloquejadora de tanins',
            detailedProcedure:
              'Aplicació d\'una capa generosa d\'imprimació mineral a l\'aigua que impedeixi que els tanins de la fusta original (roure, castanyer o resines de pi) sangrin i groguegin el color final. Assecat: 4 hores.',
            tools: 'Paletina de truja sintètica fina de 40 mm, corró de microfibra de 10 cm',
            productsRecommended: ['Imprimació bloquejadora Zinsser B-I-N o Shellac Primer base alcohol'],
            estimatedMinutes: isSmallPiece ? 30 : 45
          },
          {
            id: 'u-step-4',
            title: 'Esmaltat a la tisa (Chalk Paint) en dues capes creuades de tendència',
            detailedProcedure:
              'Aplicació de dues mans de pintura mineral d\'alta pigmentació en to contemporani molt demanat (Blanc Lli trencat, Verd Eucaliptus o Blau Nit profund). Deixar assecar 3 hores entre capes i fer un microescatat amb llana 0000 als relleus per un efecte envellit subtil de disseny.',
            tools: 'Pinzell rodó estilitzat d\'esbós, paper de vidre gra 400',
            productsRecommended: ['Pintura a la tisa Annie Sloan / Autentico Chalk Paint', 'Color Blanc Lli o Verd Sàlvia'],
            estimatedMinutes: isSmallPiece ? 45 : 75
          }
        ]
      },
      {
        phaseNumber: 4,
        phaseName: 'Tractament de fusta nua a la tapa superior i segellat d\'alta resistència',
        estimatedHours: isSmallPiece ? 1.25 : 2.0,
        estimatedCost: isSmallPiece ? 18 : 26,
        steps: [
          {
            id: 'u-step-5',
            title: 'Acabat de fusta nua (Raw Wood Finish) amb oli-cera mat',
            detailedProcedure:
              'Escatat progressiu de la tapa de fusta massissa fins a gra 320 deixant la veta nua i suau al tacte. Aplicació de dues mans d\'oli cera Osmo mat hidròfug resistent a taques de cafè i vi.',
            tools: 'Llevadora orbital, llana 0000, drap d\'escampat',
            productsRecommended: ['Osmo Polyx-Oil Hardwax mat transparent', 'Oli de teca amb filtre UV'],
            estimatedMinutes: isSmallPiece ? 40 : 60
          },
          {
            id: 'u-step-6',
            title: 'Protecció del cos pintat amb cera clara i tocs de cera fosca a les motllures',
            detailedProcedure:
              'Segellat de la pintura mineral amb cera transparent aplicant tocs minúsculs de cera d\'antiquari fosca als racons de les motllures per aportar profunditat escènica tridimensional.',
            tools: 'Pinzell de cera de pèl de porc, drap de poliment ràpid',
            productsRecommended: ['Cera clara d\'acabat mat', 'Cera fosca d\'antiquari to noguera'],
            estimatedMinutes: isSmallPiece ? 30 : 45
          }
        ]
      },
      {
        phaseNumber: 5,
        phaseName: hasHardware ? 'Modernització de ferratges i estilisme final de venda' : 'Estabilització, protecció de bases i estilisme final',
        estimatedHours: isSmallPiece ? 0.5 : 1.0,
        estimatedCost: hasHardware ? 15 : 8,
        steps: [
          {
            id: 'u-step-7',
            title: hasHardware
              ? 'Poliment de llautons al contrast or vell o canvi per tiradors nous'
              : 'Anivellament i col·locació de patins protectors de feltre a les potes',
            detailedProcedure: hasHardware
              ? 'Neteja dels tiradors originals fins a obtenir un daurat mat elegant ("brushed brass") o substitució per nanses contemporànies de cuir/metall daurat si els originals estaven irreparables. Reinstal·lació mil·limètrica.'
              : 'Revisió d\'estabilitat de les potes sobre superfície plana calibrada. Col·locació de patins de feltre de llana d\'alta densitat a la base de les potes per protegir el terra del comprador i assegurar un lliscament silenciós i suau.',
            tools: hasHardware
              ? 'Clau de tub, tornavís de precisió, raspall de poliment'
              : 'Nivell de bombolla, maces petites de goma, punxó',
            productsRecommended: hasHardware
              ? ['Crema de poliment de metalls Autosol / Sidol', 'Tiradors de cuir natural opcionals']
              : ['Patins de feltre de llana d\'alta densitat'],
            estimatedMinutes: isSmallPiece ? 25 : 45
          }
        ]
      }
    ];
  }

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

  let finalUpcyclingPhases = upcyclingPhases;
  let finalUpcyclingTrendOptions = generateUpcyclingTrendOptions(furnitureType, furnitureName, materialsSummary);

  if (isAllImpeccable) {
    finalUpcyclingPhases = upcyclingPhases.map((phase) => {
      if (phase.phaseNumber === 1) {
        return {
          ...phase,
          phaseName: "Neteja tècnica, desgreixat suau i comprovació d'estabilitat",
          estimatedHours: 0.5,
          estimatedCost: 8,
          steps: [
            {
              id: `${phase.steps[0]?.id || 'u-step'}-impeccable`,
              title: "Verificació preventiva d'estabilitat i desgreixat suau",
              detailedProcedure:
                "Comprovació d'estabilitat del bastidor i unions. La peça es troba en estat impecable: no requereix desmuntatge ni reencolat estructural. Es procedeix directament a la neteja tècnica i desgreixat suau previ a l'acabat contemporani.",
              tools: "Drap de cotó 100%, broquet suau d'aspiració",
              productsRecommended: ['Sabó neutre Vulpex', 'Drap de microfibra'],
              estimatedMinutes: 30,
            },
          ],
        };
      }
      return phase;
    });

    finalUpcyclingTrendOptions = finalUpcyclingTrendOptions.map((opt) => ({
      ...opt,
      estimatedHours: Math.max(3.5, Math.round(opt.estimatedHours * 0.65 * 10) / 10),
      estimatedCost: Math.max(28, Math.round(opt.estimatedCost * 0.7)),
      phases: opt.phases.map((p) => {
        if (p.phaseNumber === 1) {
          return {
            ...p,
            phaseName: "Neteja tècnica, desgreixat suau i comprovació d'estabilitat",
            estimatedHours: 0.5,
            estimatedCost: 8,
            steps: [
              {
                id: `${p.steps[0]?.id || 'u-opt'}-impeccable`,
                title: "Verificació preventiva d'estabilitat i desgreixat",
                detailedProcedure:
                  "Peça en estat impecable: no cal reencolat estructural. Només revisió ràpida de solidesa i desgreixat suau previ a la intervenció estètica.",
                tools: 'Drap de cotó 100%, raspall suau',
                productsRecommended: ['Sabó neutre', 'Alcohol desgreixant suau'],
                estimatedMinutes: 30,
              },
            ],
          };
        }
        return p;
      }),
    }));
  }

  return {
    conservationPhases,
    upcyclingPhases: finalUpcyclingPhases,
    upcyclingTrendOptions: finalUpcyclingTrendOptions,
    criticalWarnings,
    recommendedProducts
  };
}

export function sanitizeFurnitureTitle(tipologia: string, rawName: string): string {
  if (!rawName) return tipologia || 'Moble vintage restaurat';
  let clean = rawName.trim();

  // Deduplicate consecutive identical words at the beginning (e.g. "Aparador aparador modernista..." -> "Aparador modernista...")
  const words = clean.split(/\s+/);
  while (words.length >= 2 && words[0].toLowerCase() === words[1].toLowerCase()) {
    words.shift();
    clean = words.join(' ');
  }

  const cleanTipo = (tipologia || '').trim();
  if (cleanTipo && clean.toLowerCase().startsWith(cleanTipo.toLowerCase())) {
    return clean;
  }

  const firstWordTipo = cleanTipo.split(/[\s/]/)[0]?.toLowerCase();
  const firstWordClean = clean.split(/[\s/]/)[0]?.toLowerCase();
  if (firstWordTipo && firstWordClean && firstWordTipo === firstWordClean) {
    return clean;
  }

  return clean;
}

export function generateAdvertisingKit(
  dossier: AppraisalDossier,
  approach: 'conservation' | 'upcycling' | 'hybrid' = 'conservation'
): AdvertisingKit {
  const tipologia = dossier.identificacion?.tipologia || 'Moble';
  const rawName = dossier.identificacion?.nombre || 'Moble vintage restaurat';
  const name = sanitizeFurnitureTitle(tipologia, rawName);
  const style = dossier.identificacion?.estilo || 'Artesanal clàssic';
  const period = dossier.identificacion?.periodoEstimado || 'segle XX';
  const isUpcycling = approach === 'upcycling';
  const fusta = dossier.materialesYTecnicas?.maderaPrincipal || 'fusta noble';
  const rawBasePrice = dossier.analisisInversion?.precioVentaRealista || dossier.valoracionEconomica?.valorEstimadoAnticuario || 360;
  // L'upcycling contemporani gaudeix d'una demanda comercial més dinàmica en plataformes de decoració i particulars (+20% per valor de disseny acabat), mentre la conservació preserva el valor patrimonial de col·leccionista.
  const suggestedPriceConservation = rawBasePrice;
  const suggestedPriceUpcycling = Math.round(rawBasePrice * 1.20);
  const price = isUpcycling ? suggestedPriceUpcycling : suggestedPriceConservation;
  const margin = Math.round(price * 0.12);
  const startPrice = price;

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
    suggestedPrice: price,
    suggestedPriceConservation,
    suggestedPriceUpcycling,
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

  let matchedDef = FURNITURE_TYPES.find((t) => t.id === 'comoda') || FURNITURE_TYPES[0];
  let scaleFactor = 1.2;

  if (
    tipologiaStr.includes('escriptori') ||
    tipologiaStr.includes('escritorio') ||
    tipologiaStr.includes('roll-top') ||
    tipologiaStr.includes('roll top') ||
    tipologiaStr.includes('persiana') ||
    tipologiaStr.includes('buro') ||
    tipologiaStr.includes('buró') ||
    tipologiaStr.includes('secreter') ||
    tipologiaStr.includes('secretaire') ||
    tipologiaStr.includes('bureau')
  ) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'escriptori_persiana') || FURNITURE_TYPES[0];
    scaleFactor = 1.35;
  } else if (
    tipologiaStr.includes('tamboret') ||
    tipologiaStr.includes('taburet') ||
    tipologiaStr.includes('banqueta') ||
    tipologiaStr.includes('escambell') ||
    tipologiaStr.includes('banquet') ||
    tipologiaStr.includes('taburete') ||
    tipologiaStr.includes('stool')
  ) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'tamboret') || FURNITURE_TYPES[0];
    scaleFactor = 0.55;
  } else if (
    tipologiaStr.includes('aparador') ||
    tipologiaStr.includes('bufet') ||
    tipologiaStr.includes('buffet') ||
    tipologiaStr.includes('sideboard') ||
    tipologiaStr.includes('trinx') ||
    tipologiaStr.includes('credenza') ||
    tipologiaStr.includes('enfilade')
  ) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'aparador') || FURNITURE_TYPES[0];
    scaleFactor = 1.6;
  } else if (
    tipologiaStr.includes('cadir') ||
    tipologiaStr.includes('butac') ||
    tipologiaStr.includes('silla') ||
    tipologiaStr.includes('sill') ||
    tipologiaStr.includes('balanc') ||
    tipologiaStr.includes('armchair') ||
    tipologiaStr.includes('chair')
  ) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'cadira') || FURNITURE_TYPES[0];
    scaleFactor = 0.85;
  } else if (
    tipologiaStr.includes('auxiliar') ||
    tipologiaStr.includes('centre') ||
    tipologiaStr.includes('centro') ||
    tipologiaStr.includes('tauleta') ||
    tipologiaStr.includes('mesita') ||
    tipologiaStr.includes('vetllador') ||
    tipologiaStr.includes('velador') ||
    tipologiaStr.includes('nit') ||
    tipologiaStr.includes('noche')
  ) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'tauleta_auxiliar') || FURNITURE_TYPES[0];
    scaleFactor = 0.65;
  } else if (tipologiaStr.includes('taul') || tipologiaStr.includes('mesa') || tipologiaStr.includes('table')) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'taula') || FURNITURE_TYPES[0];
    scaleFactor = 1.1;
  } else if (
    tipologiaStr.includes('vitrin') ||
    tipologiaStr.includes('llibr') ||
    tipologiaStr.includes('armari') ||
    tipologiaStr.includes('librer') ||
    tipologiaStr.includes('alacena')
  ) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'vitrina') || FURNITURE_TYPES[0];
    scaleFactor = 1.7;
  } else if (tipologiaStr.includes('bagul') || tipologiaStr.includes('arca') || tipologiaStr.includes('baul') || tipologiaStr.includes('caja')) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'bagul') || FURNITURE_TYPES[0];
    scaleFactor = 0.95;
  } else if (tipologiaStr.includes('paraig') || tipologiaStr.includes('mirall') || tipologiaStr.includes('rellot') || tipologiaStr.includes('espejo')) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'objecte_decoracio') || FURNITURE_TYPES[0];
    scaleFactor = 0.8;
  } else if (tipologiaStr.includes('comod') || tipologiaStr.includes('xifon') || tipologiaStr.includes('sinfon') || tipologiaStr.includes('gavet')) {
    matchedDef = FURNITURE_TYPES.find((t) => t.id === 'comoda') || FURNITURE_TYPES[0];
    scaleFactor = 1.2;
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

  // Check if AI analysis in Step 1 returned identified constructive parts
  let parts: FurniturePartAssessment[] = [];
  const rawAiParts = (dossier as any).partesConstructivas || (dossier as any).parts;

  // Validate that AI parts are strictly coherent with the furniture type
  const isStool = matchedDef.id === 'tamboret';
  const isCabinet = matchedDef.id === 'aparador' || matchedDef.id === 'comoda' || matchedDef.id === 'vitrina';
  const isChair = matchedDef.id === 'cadira';
  const isSmallTable = matchedDef.id === 'tauleta_auxiliar';

  const validAiParts = Array.isArray(rawAiParts)
    ? rawAiParts.filter((ap: any) => {
        const nameLower = (ap?.name || '').toLowerCase();
        const catLower = (ap?.category || '').toLowerCase();

        if (isStool) {
          // Stools never have drawers, drawer fronts, doors or locks
          if (nameLower.includes('calaix') || nameLower.includes('cajon') || nameLower.includes('drawer') ||
              nameLower.includes('frontal') || nameLower.includes('porta') || nameLower.includes('puerta') ||
              nameLower.includes('pany') || nameLower.includes('cerradura') || catLower === 'calaixos' || catLower === 'portes') {
            return false;
          }
        }
        if (isCabinet) {
          // Cabinets/sideboards never have chair backrests or chair seats
          if (nameLower.includes('respatller') || nameLower.includes('respaldo') || nameLower.includes('reixeta') ||
              nameLower.includes('canyís') || nameLower.includes('braç de butaca') || nameLower.includes('seient de reixeta')) {
            return false;
          }
        }
        if (isChair) {
          // Chairs never have drawers or locks
          if (nameLower.includes('calaix') || nameLower.includes('pany') || catLower === 'calaixos') {
            return false;
          }
        }
        if (isSmallTable) {
          if (nameLower.includes('respatller') || nameLower.includes('pany') || nameLower.includes('reixeta')) {
            return false;
          }
        }
        return true;
      })
    : [];

  if (validAiParts.length >= 2) {
    parts = validAiParts.map((ap: any, idx: number) => {
      // Find matching photos by photoIndices (1-based from Gemini)
      const partPhotos: Array<{ id: string; url: string; label?: string }> = [];
      if (Array.isArray(ap.photoIndices) && ap.photoIndices.length > 0) {
        for (const pIdx of ap.photoIndices) {
          const raw = rawPhotos[pIdx - 1];
          if (raw && !partPhotos.some((p) => p.url === raw.url)) {
            partPhotos.push({
              id: `p-${idx}-${pIdx}`,
              url: raw.url,
              label: raw.label || ap.name
            });
          }
        }
      }
      // If no photo was mapped by index, map by modulo or category
      if (partPhotos.length === 0 && rawPhotos.length > 0) {
        const fallbackRaw = rawPhotos[idx % rawPhotos.length];
        if (fallbackRaw) {
          partPhotos.push({
            id: `p-${idx}-0`,
            url: fallbackRaw.url,
            label: fallbackRaw.label || ap.name
          });
        }
      }

      return {
        id: `part-${idx + 1}`,
        name: ap.name || `Part ${idx + 1}`,
        category: ap.category || 'estructura',
        condition: (ap.condition as any) || 'wear',
        defects: Array.isArray(ap.defects)
          ? ap.defects.map((d: any, dIdx: number) => ({
              id: `def-${idx}-${dIdx + 1}`,
              title: d.title || 'Desgast identificat',
              severity: (d.severity as any) || 'lleu',
              notes: d.notes || ''
            }))
          : [],
        photos: partPhotos,
        interventionNeeded: ap.interventionNeeded || 'Neteja i conservació preventiva',
        estimatedHours: Math.max(0.5, Math.round((Number(ap.estimatedHours) || (0.8 * scaleFactor)) * 2) / 2),
        estimatedCost: Math.max(5, Math.round(Number(ap.estimatedCost) || 15))
      };
    });
  } else {
    // Calculate hours realistically per part according to diagnosed condition and furniture scale
    parts = matchedDef.defaultParts.map((dp, idx) => {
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

      // Link corresponding photo from Step 1 upload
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
  }

  const guidelines = generateComprehensiveGuidelines(
    dossier.identificacion?.nombre || 'Moble',
    matchedDef.name,
    parts,
    dossier.materialesYTecnicas?.maderaPrincipal
  );

  const initialPhases = guidelines.conservationPhases;
  const totalHours = Math.round(initialPhases.reduce((s, p) => s + p.estimatedHours, 0) * 10) / 10;
  const totalCost = Math.round(initialPhases.reduce((s, p) => s + p.estimatedCost, 0));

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
    selectedUpcyclingTrendId: 'trend-japandi',
    parts,
    diagnosis,
    guidelines,
    criticalWarnings: guidelines.criticalWarnings,
    recommendedProducts: guidelines.recommendedProducts,
    completedStepIds: []
  };
}

export function calibrateExpenseWithWorkshopMaterials(expenses: PlannedExpense[]): PlannedExpense[] {
  try {
    const customMaterials = getWorkshopCustomMaterials();
    if (!customMaterials || customMaterials.length === 0) return expenses;

    return expenses.map((exp) => {
      const expConceptLower = exp.concept.toLowerCase();
      const matched = customMaterials.find((m) => {
        const mConceptLower = m.concept.toLowerCase();
        if (expConceptLower.includes(mConceptLower) || mConceptLower.includes(expConceptLower)) return true;
        if ((expConceptLower.includes('pintura') || expConceptLower.includes('chalk')) && (mConceptLower.includes('pintura') || mConceptLower.includes('chalk'))) return true;
        if (expConceptLower.includes('cera') && mConceptLower.includes('cera')) return true;
        if ((expConceptLower.includes('vernís') || expConceptLower.includes('vernis')) && (mConceptLower.includes('vernís') || mConceptLower.includes('vernis'))) return true;
        if (expConceptLower.includes('imprimaci') && mConceptLower.includes('imprimaci')) return true;
        if (expConceptLower.includes('cola') && mConceptLower.includes('cola')) return true;
        if ((expConceptLower.includes('biocida') || expConceptLower.includes('carcoma') || expConceptLower.includes('xilòfag')) && (mConceptLower.includes('biocida') || mConceptLower.includes('carcoma'))) return true;
        if (expConceptLower.includes('decapant') && mConceptLower.includes('decapant')) return true;
        if ((expConceptLower.includes('paper de vidre') || expConceptLower.includes('abrasíus') || expConceptLower.includes('abrasives') || expConceptLower.includes('llana')) && (mConceptLower.includes('paper de vidre') || mConceptLower.includes('llana'))) return true;
        if ((expConceptLower.includes('tirador') || expConceptLower.includes('ferratge')) && (mConceptLower.includes('tirador') || mConceptLower.includes('ferratge'))) return true;
        return false;
      });

      if (matched) {
        return {
          ...exp,
          amount: matched.amount,
          notes: matched.supplier ? `Preu del proveïdor habitual (${matched.supplier})` : exp.notes
        };
      }
      return exp;
    });
  } catch {
    return expenses;
  }
}

function generateRawPlannedExpenses(
  approach: 'conservation' | 'upcycling' | 'hybrid',
  upcyclingTrendId?: string,
  furnitureType?: string,
  parts?: FurniturePartAssessment[]
): PlannedExpense[] {
  const isAllImpeccable =
    parts && parts.length > 0 && parts.every((p) => p.condition === 'impeccable');
  const hasCorc = parts
    ? parts.some((p) =>
        p.defects.some(
          (d) =>
            d.title.toLowerCase().includes('corc') || d.title.toLowerCase().includes('xilòfag')
        )
      )
    : true;
  const hasStructuralIssues = parts
    ? parts.some(
        (p) =>
          p.condition === 'damaged' || p.condition === 'critical' || p.condition === 'missing'
      )
    : true;
  const hasVeneerIssues = parts
    ? parts.some((p) => p.defects.some((d) => d.title.toLowerCase().includes('xapa')))
    : false;

  if (isAllImpeccable) {
    if (approach === 'upcycling' || approach === 'hybrid') {
      const paintConcept =
        upcyclingTrendId === 'trend-dark-chic'
          ? 'Esmalt mineral mat profund to Negre Grafit / Carbó fumat (resistent a frecs)'
          : upcyclingTrendId === 'trend-botanical'
          ? 'Pintura a la tisa ecològica to Verd Sàlvia / Eucaliptus empolsat (Chalk Paint)'
          : 'Pintura mineral a la tisa to Blanc Lli / Ivori i fons segellador';

      const oilWaxConcept =
        upcyclingTrendId === 'trend-dark-chic'
          ? 'Oli de tung i cera fosca antiquària per contrast de fusta nua'
          : upcyclingTrendId === 'trend-botanical'
          ? 'Cera protectora incolora verge d\'abelles i carnauba per a un tacte sedós'
          : 'Oli-cera mat hidròfug Osmo Polyx-Oil efecte natural per a sobre de fusta nua';

      return [
        {
          id: 'exp-paint-impeccable',
          concept: paintConcept,
          category: 'acabats',
          amount: 24,
        },
        {
          id: 'exp-oilwax-impeccable',
          concept: oilWaxConcept,
          category: 'acabats',
          amount: 18,
        },
        {
          id: 'exp-abrasives-impeccable',
          concept: 'Llana d\'acer 0000 per a suavitza entre capes i cinta de precisió Washi',
          category: 'materials',
          amount: 10,
        },
      ];
    }

    // Conservation impeccable: minimal maintenance materials
    return [
      {
        id: 'exp-wax-c',
        concept: 'Cera microcristal·lina pura Renaissance Wax d\'alta conservació',
        category: 'acabats',
        amount: 14,
      },
      {
        id: 'exp-cleaning-c',
        concept: 'Productes de neteja neutra: drap de microfibra electroestàtic i sabó Vulpex suau',
        category: 'materials',
        amount: 8,
      },
    ];
  }

  if (approach === 'upcycling' || approach === 'hybrid') {
    // Totes les opcions d'upcycling inclouen primer els materials de sanejament i reparació estructural de taller
    const structuralBaseExpenses: PlannedExpense[] = [];
    if (hasStructuralIssues || hasVeneerIssues) {
      structuralBaseExpenses.push({
        id: 'exp-struct-glue',
        concept:
          'Cola de fuster estructural d\'alta resistència, massilla noble i falques d\'anivellament',
        category: 'materials',
        amount: 14,
      });
    }
    if (hasCorc) {
      structuralBaseExpenses.push({
        id: 'exp-struct-biocide',
        concept: 'Tractament biocida preventiu antixilòfags Corpol i neteja d\'interiors',
        category: 'materials',
        amount: 12,
      });
    }

    if (upcyclingTrendId === 'trend-dark-chic') {
      return [
        ...structuralBaseExpenses,
        {
          id: 'exp-paint-1',
          concept: 'Esmalt mineral mat profund to Negre Grafit / Carbó fumat (resistent a frecs)',
          category: 'acabats',
          amount: 26,
        },
        {
          id: 'exp-primer-1',
          concept: 'Imprimació bloquejadora de tanins i fons segellador adherència fosca',
          category: 'materials',
          amount: 18,
        },
        {
          id: 'exp-oil-1',
          concept: 'Oli de tung i cera fosca antiquària per contrast de vetes nobles en fusta nua',
          category: 'acabats',
          amount: 18,
        },
        {
          id: 'exp-hardware-1',
          concept: 'Tiradors de llautó massís raspallat contemporanis o restauració dels originals',
          category: 'ferratges',
          amount: 20,
        },
        {
          id: 'exp-abrasives-1',
          concept: 'Paper de vidre fi (gra 120-320), paletines sintètiques i cinta de carrosser Washi',
          category: 'materials',
          amount: 14,
        },
        {
          id: 'exp-interior-1',
          concept: 'Folrat interior de calaixos amb feltre o vellut gris antracita',
          category: 'materials',
          amount: 12,
        },
      ];
    }

    if (upcyclingTrendId === 'trend-botanical') {
      return [
        ...structuralBaseExpenses,
        {
          id: 'exp-paint-2',
          concept: 'Pintura a la tisa ecològica to Verd Sàlvia / Eucaliptus empolsat (Chalk Paint)',
          category: 'acabats',
          amount: 24,
        },
        {
          id: 'exp-primer-2',
          concept: 'Imprimació segelladora ecològica a l\'aigua bloquejadora de taques',
          category: 'materials',
          amount: 16,
        },
        {
          id: 'exp-wax-2',
          concept: 'Cera protectora incolora verge d\'abelles i carnauba per a un tacte sedós',
          category: 'acabats',
          amount: 16,
        },
        {
          id: 'exp-hardware-2',
          concept:
            'Embellidors i tiradors botànics o neteja de ferratges originals amb Autosol daurat',
          category: 'ferratges',
          amount: 16,
        },
        {
          id: 'exp-abrasives-2',
          concept: 'Esponges de polir, paletina rodona per a guix i draps de cotó sense borrissol',
          category: 'materials',
          amount: 12,
        },
        {
          id: 'exp-paper-2',
          concept: 'Paper decoratiu d\'empaperar motius botànics o lli per al fons dels calaixos',
          category: 'materials',
          amount: 14,
        },
      ];
    }

    // Default Japandi / Fusta Nua & Blanc Lli
    return [
      ...structuralBaseExpenses,
      {
        id: 'exp-paint-0',
        concept:
          'Pintura mineral a la tisa (Chalk Paint) to Blanc Lli / Ivori i imprimació bloquejadora',
        category: 'acabats',
        amount: 24,
      },
      {
        id: 'exp-oil-0',
        concept: 'Oli-cera mat hidròfug Osmo Polyx-Oil efecte natural per a tapa de fusta nua',
        category: 'acabats',
        amount: 22,
      },
      {
        id: 'exp-abrasives-0',
        concept: 'Abrasíus fins (gra 120, 180, 240), llana d\'acer 0000 i cinta de precisió Washi',
        category: 'materials',
        amount: 12,
      },
      {
        id: 'exp-hardware-0',
        concept: 'Tractament de ferratges: desoxidant i crema daurat raspallat Autosol mat',
        category: 'ferratges',
        amount: 14,
      },
      {
        id: 'exp-textile-0',
        concept: 'Folrat interior de calaixos amb tela de lli rentat natural o feltre cru',
        category: 'materials',
        amount: 12,
      },
    ];
  }

  // Conservation
  const conservationExpenses: PlannedExpense[] = [];
  if (hasStructuralIssues) {
    conservationExpenses.push({
      id: 'exp-glue-c',
      concept: 'Cola reversible orgànica de conill i d\'ossos en perles (bany maria)',
      category: 'materials',
      amount: 12,
    });
  }
  conservationExpenses.push(
    {
      id: 'exp-wax-c',
      concept: 'Cera microcristal·lina pura Renaissance Wax i cera d\'abelles verge tradicional',
      category: 'acabats',
      amount: 18,
    },
    {
      id: 'exp-shellac-c',
      concept: 'Vernís de goma laca Lemon descerada en escates i alcohol etílic pur 99.9º',
      category: 'acabats',
      amount: 18,
    }
  );
  if (hasCorc) {
    conservationExpenses.push({
      id: 'exp-biocide-c',
      concept: 'Tractament biocida preventiu antixilòfags Corpol amb permetrina i xeringues',
      category: 'materials',
      amount: 16,
    });
  }
  conservationExpenses.push({
    id: 'exp-cleaning-c',
    concept: 'Productes de neteja neutra: sabó d\'esmaltat Vulpex i essència de trementina pura',
    category: 'materials',
    amount: 14,
  });
  if (hasStructuralIssues || hasVeneerIssues) {
    conservationExpenses.push({
      id: 'exp-wood-c',
      concept: 'Fustes nobles d\'època recuperades per a empelts, falques i reposició estructural',
      category: 'fusta',
      amount: 18,
    });
  }
  return conservationExpenses;
}

export function generateCoherentPlannedExpenses(
  approach: 'conservation' | 'upcycling' | 'hybrid',
  upcyclingTrendId?: string,
  furnitureType?: string,
  parts?: FurniturePartAssessment[]
): PlannedExpense[] {
  const rawExpenses = generateRawPlannedExpenses(approach, upcyclingTrendId, furnitureType, parts);
  return calibrateExpenseWithWorkshopMaterials(rawExpenses);
}
