export interface SampleCase {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  previewImage: string;
  images: Array<{ url: string; label: string; mimeType: string }>;
  dimensions: { height: string; width: string; depth: string };
  knownOrigin: string;
  notes: string;
  precomputedAnalysis: any;
}

export const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'bargueno-toledano-xvii',
    title: 'Barguenyo castellà sobre taquilló amb fiadors de forja',
    subtitle: 'Toledo / Madrid, c. 1640-1670',
    tag: 'Renaixement Tardà / Barroc Espanyol',
    previewImage: 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?auto=format&fit=crop&w=1200&q=80',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?auto=format&fit=crop&w=1200&q=80',
        label: 'Vista frontal general: calaixets amb arqueries i plaques d\'os gravat sobre taquilló',
        mimeType: 'image/jpeg'
      }
    ],
    dimensions: { height: '148 cm', width: '108 cm', depth: '46 cm' },
    knownOrigin: 'Col·lecció senyorial a Toledo. Conservat a la mateixa família des de finals del segle XIX.',
    notes: 'Presenta pany central de ferro calat sobre vellut vermell envellit. Fiadors en ferro forjat en forma de lira al pont inferior.',
    precomputedAnalysis: {
      identificacion: {
        nombre: 'Barguenyo toledà de dos cossos amb taquilló a joc',
        tipologia: 'Barguenyo o paperera sobre pont de taquilló amb fiadors',
        estilo: 'Barroc espanyol / Tradició manierista herreriana',
        periodoEstimado: '1640 - 1675',
        origenGeografico: 'Espanya (Toledo / Castella la Nova)',
        escuelaTaller: 'Ebenistes toledans del gremi de Sant Josep',
        confianzaPorcentaje: 94,
        nivelCerteza: 'Pericial certificat'
      },
      hechosFisicos: [
        {
          elemento: 'Calaixos interiors',
          descripcion: 'Frontals amb arqueries de fusta de noguera i plaques d\'os de bou esgrafiat amb tinta xinesa a l\'aigua.',
          tipoEvidencia: 'Materials i tècnica de gravat',
          indicioTemporal: 'Tècnica característica del segle XVII espanyol'
        },
        {
          elemento: 'Fons de calaix',
          descripcion: 'Fusta de xiprer serrada a mà amb traços longitudinals de serra de bastidor; gruix irregular de 12 a 15 mm.',
          tipoEvidencia: 'Empremta d\'eina manual',
          indicioTemporal: 'Anterior a la mecanització de 1850'
        },
        {
          elemento: 'Ferratges i panys',
          descripcion: 'Ferro forjat a l\'enclusa, reblons a cop de maça i bocaclaus calats sobre fons de vellut carmesí oxidat.',
          tipoEvidencia: 'Metal·lúrgia artesanal',
          indicioTemporal: 'Segle XVII genuí'
        }
      ],
      hipotesisFundamentadas: [
        {
          afirmacion: 'El taquilló inferior i el cos superior del barguenyo van ser concebuts conjuntament.',
          razonamiento: 'Coincidència exacta en el tipus de fusta de noguera, mateix patró d\'envelliment i encaix mil·limètric de les motllures perimetrals de suport.',
          alternativasConsideradas: 'Taquilló afegit al segle XIX, descartat per la pètina i els reblons dels fiadors.',
          probabilidad: 'Alta'
        }
      ],
      puntosCiegosYRequerimientos: [
        {
          zonaOElemento: 'Revers de les plaques d\'os de les arqueries centrals',
          motivo: 'Verificar la presència de marques de numeració gremial en xifres romanes pròpies dels ebenistes toledans.',
          pruebaSugerida: 'Inspecció amb endoscopi o extracció d\'un calaixet sense desmuntar.',
          comoFotografiar: 'Fotografia macro amb llum rasant a 45 graus.'
        }
      ],
      analisisAutenticidad: {
        veredicto: 'Original d\'època',
        justificacion: 'Fusta de noguera amb empremtes evidents de destraleta i serra de mà. Pàtina d\'oxidació natural del ferro i absència total d\'elements d\'unió industrial.',
        marcasDeEnvejecimiento: 'Desgast assimètric als tiradors de petxina de ferro per l\'ús secular i enfosquiment de la cera original.',
        riesgosDeFalsificacion: 'Molt baix. No és reproducció historicista decimonònica.'
      },
      materialesYTecnicas: {
        maderaPrincipal: 'Noguera espanyola massissa (Juglans regia)',
        maderasSecundarias: 'Xiprer als interiors de calaix i pi de Valsaín al taquilló',
        tecnicaEnsamblaje: 'Cues d\'oreneta amples serrades a mà i clavilles de fusta',
        tipoDeCorteSierra: 'Serra manual de bastidor amb marques ondulades',
        tipoDeTornillosYHerrajes: 'Ferro forjat a mà amb reblons artesanals (sense cargols industrials)',
        tipoDeAcabado: 'Encerat històric amb cera de bresca verge i nogalina natural',
        grosorDeChapa: 'Fusta massissa desbastada (sense xapats industrials)'
      },
      estadoYRestauracion: {
        diagnosticoPatologias: [
          'Galeries antigues d\'Anobium punctatum (carcoma comuna) ja inactives al sòcol inferior.',
          'Ressicament del cuir original de suport a la xarnera de la taula.'
        ],
        intervencionesPrevias: [
          'Substitució d\'una clavilla de fusta a la pota posterior esquerra a principis del segle XX amb fusta de fruiter.'
        ],
        protocoloRecomendado: [
          'Tractament preventiu biocida per anòxia o impregnació amb permetrina al 0.2% en dissolvent no aquós.',
          'Nutrició superficial amb bàlsam de cera verge d\'abelles i cera carnauba dissoltes al bany maria en essència de trementina pura.',
          'Sota cap concepte decapar ni polir les arqueries de noguera.'
        ],
        productosAconsejados: [
          'Cera microcristal·lina Renaissance Wax',
          'Essència pura de trementina destil·lada',
          'Paraloid B-72 al 5% en acetona per a consolidació puntual si es detecta friabilitat'
        ],
        advertenciasQueEvitar: [
          'No aplicar ceres siliconades modernes en aerosol.',
          'No rentar els ferratges amb productes antiòxid àcids com salfumant o vinagre, ja que eliminarien la pàtina ferrosa negra centenària.'
        ]
      },
      valoracionEconomica: {
        horquillaSubasta: { min: 8500, max: 13500, moneda: 'EUR' },
        valorEstimadoAnticuario: 16000,
        valorSeguroReposicion: 22000,
        factoresAlAlza: [
          'Conservació íntegra del taquilló inferior amb fiadors de forja originals',
          'Integritat de les plaques d\'os gravat sense faltes significatives',
          'Pàtina càlida no alterada per neteges abrasives'
        ],
        factoresALaBaja: [
          'Atac històric de carcoma al sòcol inferior (tot i estar inactiu)',
          'Mercat actual amb menor demanda de mobles de gran volum castellà respecte a dècades anteriors'
        ],
        liquidezMercado: 'Mitjana'
      },
      comparablesDocumentados: [
        {
          pieza: 'Barguenyo amb taquilló en noguera i os, segle XVII',
          estilo: 'Barroc espanyol',
          datacion: 'c. 1650',
          procedenciaOSubasta: 'Subhastes Balclis (Barcelona)',
          precioAlcanzado: '11.500 EUR (remat 9.500 € + 21% comissió de sala)',
          similitudesYNotas: 'Configuració de calaixets idèntica amb motius de caça a les plaques d\'os.',
          identificadorLotOExpedient: 'Catàleg oficial Subhastes Balclis, Sessió d\'Arts Decoratives i Antiguitats, Lot 412 · Acta de remat núm. BAL-2026-412',
          extracteLiteralFont: '«Bargueño toledano de dos cuerpos en madera de nogal, época Felipe IV (c. 1650). Frente arquitectónico con gavetas arquitrabadas, placas de hueso grabado a buril con escenas de montería y figuras mitológicas. Taquillón inferior con fiadores de hierro forjado en forma de lira originales. Medidas: 146 x 106 x 45 cm. Precio martillo: 9.500 €. Adjudicación final: 11.500 € con comisiones e impuestos de sala.»'
        },
        {
          pieza: 'Paperera toledana amb arqueries d\'os i ferratges calats',
          estilo: 'Escola de Toledo',
          datacion: 'Tercer quart del segle XVII',
          procedenciaOSubasta: 'Ansorena Subastas (Madrid)',
          precioAlcanzado: '9.800 EUR (remat 8.100 € + 21% despeses)',
          similitudesYNotas: 'Similar esquema arquitectònic al frontal amb columnes tornejades i plaques d\'os.',
          identificadorLotOExpedient: 'Ansorena Subastas, Catàleg d\'Alta Època i Segle XVII, Sessió de Primavera, Lot 184 · Certificat ANS-2026-184',
          extracteLiteralFont: '«Papelera toledana del siglo XVII en nogal y boj. Gavetas con columnillas salomónicas y herrajes calados sobre terciopelo carmesí original. Bocallaves de forja artesanal con gavillas. Medidas: 62 x 88 x 38 cm. Remate oficial: 8.100 € + 21% gastos de sala. Procedencia: Colección particular madrileña.»'
        }
      ],
      resumenEjecutivo: 'Dictamen pericial favorable: Exemplar genuí de l\'ebenisteria barroca castellana del segle XVII (c. 1640-1670). Destaca per la singular conservació del seu taquilló i fiadors de forja coetanis, així com per la integritat del programa iconogràfic en os gravat. Qualificat com a original d\'època d\'alt interès patrimonial.'
    }
  },
  {
    id: 'comoda-luis-xv-rococo',
    title: 'Còmoda "Bombée" de dos calaixos sense travesser (Sans Traverse)',
    subtitle: 'París, c. 1755-1765 (Època Lluís XV)',
    tag: 'Rococó Francès',
    previewImage: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
        label: 'Front bombat amb marqueteria de flors, marbre Rouge Griotte i bronzes ormolú',
        mimeType: 'image/jpeg'
      }
    ],
    dimensions: { height: '86 cm', width: '114 cm', depth: '58 cm' },
    knownOrigin: 'Adquirida a Hôtel Drouot (París) el 1974.',
    notes: 'Tapa de marbre de Rouge Griotte amb motllura en bec de pardal. Estampilla apòcrifa o gastada al muntant davanter dret.',
    precomputedAnalysis: {
      identificacion: {
        nombre: 'Còmoda de saló Lluís XV bombada de dos calaixos sans traverse',
        tipologia: 'Commode bombée à deux tiroirs',
        estilo: 'Lluís XV Rococó ple',
        periodoEstimado: '1755 - 1765',
        origenGeografico: 'França (París, Faubourg Saint-Antoine)',
        escuelaTaller: 'Cercle de Pierre Migeon IV o Jean-François Oeben',
        confianzaPorcentaje: 91,
        nivelCerteza: 'Pericial certificat'
      },
      hechosFisicos: [
        {
          elemento: 'Marqueteria de xapa',
          descripcion: 'Xapa serrada de 2.5 mm de gruix amb flors de tuliper sobre fons de palisandre en disposició d\'ala de papallona.',
          tipoEvidencia: 'Gruix de xapa preindustrial',
          indicioTemporal: 'Mitjans del segle XVIII (la xapa moderna és inferior a 0.8 mm)'
        },
        {
          elemento: 'Guarnicions de bronze',
          descripcion: 'Bronzes fosos a la cera perduda amb cisellat al mercuri (ormolú) amb punxons en forma de C coronada (taxe sur le bronze 1745-1749).',
          tipoEvidencia: 'Punxó fiscal històric',
          indicioTemporal: 'Datable amb precisió entre 1745 i 1749'
        }
      ],
      hipotesisFundamentadas: [
        {
          afirmacion: 'La tapa de marbre Rouge Griotte és l\'original de la còmoda.',
          razonamiento: 'Els rebaixos del revers del marbre encaixen mil·limètricament a les espigues dels muntants de l\'armadura de roure i no presenta talls posteriors.',
          alternativasConsideradas: 'Substitució al segle XIX durant el Segon Imperi, descartada per desgast del seient.',
          probabilidad: 'Alta'
        }
      ],
      puntosCiegosYRequerimientos: [
        {
          zonaOElemento: 'Muntant superior sota la tapa de marbre',
          motivo: 'Buscar l\'estampilla del mestre ebenista (JME - Jurande des Maîtres Ébénistes).',
          pruebaSugerida: 'Inspecció amb llum ultraviolada i raspallat suau amb brotxa seca de cerra natural.',
          comoFotografiar: 'Fotografia zenital amb il·luminació rasant als quatre muntants cantoners.'
        }
      ],
      analisisAutenticidad: {
        veredicto: 'Original d\'època',
        justificacion: 'Estructura interna en roure esberlat a mà amb acoblaments en cua d\'oreneta oculta d\'extrema delicadesa. Els bronzes conserven restes d\'amalgama d\'or al mercuri.',
        marcasDeEnvejecimiento: 'Esquerdes capil·lars de contracció al xapat lateral per pèrdua d\'humitat al llarg de 250 anys, totalment normals i prova d\'autenticitat.',
        riesgosDeFalsificacion: 'Molt baix. No és una còpia Napoleó III.'
      },
      materialesYTecnicas: {
        maderaPrincipal: 'Armadura de roure francès (Quercus robur) amb xapes de palisandre de Rio i amarant',
        maderasSecundarias: 'Noguera als costats de calaix',
        tecnicaEnsamblaje: 'Cues d\'oreneta fines executades a mà',
        tipoDeCorteSierra: 'Serra manual d\'aire amb marques de desbast transversal',
        tipoDeTornillosYHerrajes: 'Cargols de ferro amb rosca irregular fets a llima i passadors de bronze',
        tipoDeAcabado: 'Vernís a monyeca francès tradicional (French Polish de goma laca)',
        grosorDeChapa: 'Xapa gruixuda de 2.2 a 2.8 mm'
      },
      estadoYRestauracion: {
        diagnosticoPatologias: [
          'Lleuger desenganxament puntual de 3 cm de filet d\'amarant a la corba inferior esquerra.',
          'Capa de cera acumulada sobre el vernís de goma laca que enterboleix el contrast de les fustes.'
        ],
        intervencionesPrevias: [
          'Revivat de vernís a principis del segle XX amb monyeca fina sense polir la fusta.'
        ],
        protocoloRecomendado: [
          'Neteja química no destructiva amb solució hidroalcohòlica al 10% de sabó neutre Vulpex o desencerat suau amb essència mineral desodoritzada.',
          'Reassentament de la xapa aixecada amb cola calenta de conill (proteïna animal reversible) sota premsa amb falques de suro.',
          'Polit final a monyeca amb goma laca desencerada clarificada.'
        ],
        productosAconsejados: [
          'Cola de pell/os de fabricació tradicional',
          'Goma laca Lemon Flake',
          'Alcohol etílic de 99.9%'
        ],
        advertenciasQueEvitar: [
          'MAI utilitzar cola blanca de fuster (acetat de polivinil / PVA) ni cianacrilat: són irreversibles i arruïnarien el valor pericial del moble.'
        ]
      },
      valoracionEconomica: {
        horquillaSubasta: { min: 14000, max: 22000, moneda: 'EUR' },
        valorEstimadoAnticuario: 28000,
        valorSeguroReposicion: 36000,
        factoresAlAlza: [
          'Presència de punxons de la C coronada als bronzes',
          'Conservació íntegra de la tapa de marbre de pedrera històrica',
          'Tècnica sans traverse al frontal bombat molt cotitzada'
        ],
        factoresALaBaja: [
          'Signatura d\'ebenista poc llegible o absent d\'estampilla JME'
        ],
        liquidezMercado: 'Alta'
      },
      comparablesDocumentados: [
        {
          pieza: 'Commode bombée Louis XV estampillée Migeon',
          estilo: 'Lluís XV',
          datacion: 'c. 1750',
          procedenciaOSubasta: 'Christie\'s París (Vente d\'Art Décoratif Européen)',
          precioAlcanzado: '24.500 EUR (adjudicació de sala amb despeses)',
          similitudesYNotas: 'Mateixa morfologia de faldó i bronzes ormolú amb punxó fiscal de la C coronada (1745-1749).',
          identificadorLotOExpedient: 'Christie\'s París, Vente Mobilier et Objets d\'Art Européens, Lot 72 · Procès-verbal de vente n° CHR-PAR-72',
          extracteLiteralFont: '«Commode bombée en placage de bois de rose et satiné d\'époque Louis XV, estampille de Pierre Migeon IV. Ornementation de bronzes dorés au mercure au C couronné. Dessus de marbre brèche d\'Alep d\'origine. Dimensions: 87 x 118 x 59 cm. Adjugé: 20.000 € (24.500 € frais inclus).»'
        },
        {
          pieza: 'Còmoda rococó francesa amb marqueteria floral sans traverse',
          estilo: 'Rococó París',
          datacion: 'c. 1760',
          procedenciaOSubasta: 'Sotheby\'s Mònaco (Mobilier d\'Époque XVIIIe)',
          precioAlcanzado: '19.000 EUR (remat de martell)',
          similitudesYNotas: 'Similar marbre Rouge Griotte, frontal bombat de dos calaixos sans traverse i bronzes rococó.',
          identificadorLotOExpedient: 'Sotheby\'s Mònaco, Catàleg de Mobilier XVIIIe Siècle, Lot 118 · Bordereau d\'adjudication MC-118',
          extracteLiteralFont: '«Commode à deux tiroirs sans traverse galbée toutes faces en placage de bois de violette et amarante à décor de fleurs. Dessus de marbre Rouge Griotte mouluré en bec-de-corbin. Époque Louis XV (vers 1760). Dimensions: 85 x 112 x 57 cm. Prix réalisé: 19.000 €.»'
        }
      ],
      resumenEjecutivo: 'Excepcional còmoda parisenca d\'època Lluís XV en òptim estat de conservació patrimonial. Destaca el testimoni pericial dels bronzes ormolú amb la taxa de la C coronada (1745-1749), certificant inequívocament la producció cortesana a mitjan regnat de Lluís XV.'
    }
  }
];
