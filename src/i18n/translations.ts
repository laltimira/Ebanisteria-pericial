export type Language = 'ca' | 'es' | 'en';

export interface Translations {
  appName: string;
  appSubtitle: string;
  tagline: string;
  navEvaluate: string;
  navReport: string;
  navKnowledge: string;
  navExamples: string;
  btnNewEvaluation: string;
  btnExamples: string;
  dropzoneTitle: string;
  dropzoneSubtitle: string;
  btnSelectPhotos: string;
  btnSelectVideo: string;
  dropzoneHelp: string;
  detectingPiece: string;
  detectedTitle: string;
  detectedConfidence: string;
  step1Title: string;
  step1Subtitle: string;
  step2Title: string;
  step2Subtitle: string;
  step3Title: string;
  step3Subtitle: string;
  purchasePriceLabel: string;
  purchasePricePlaceholder: string;
  purchasePriceHelp: string;
  conditionLabel: string;
  conditionOptions: {
    excellent: string;
    good: string;
    fair: string;
    heavy: string;
  };
  locationLabel: string;
  locationOptions: {
    wallapop: string;
    fleaMarket: string;
    auction: string;
    estate: string;
    other: string;
  };
  notesLabel: string;
  notesPlaceholder: string;
  btnAnalyzeViability: string;
  btnAnalyzing: string;
  investmentVerdictTitle: string;
  roiTitle: string;
  netMarginTitle: string;
  sellingEstimateTitle: string;
  restorationCostTitle: string;
  verdictProfitable: string;
  verdictModerate: string;
  verdictUnprofitable: string;
  tabOverview: string;
  tabInvestment: string;
  tabEvidence: string;
  tabRestoration: string;
  tabComparables: string;
  tabChat: string;
  factsTitle: string;
  hypothesesTitle: string;
  blindSpotsTitle: string;
  restorationProtocolTitle: string;
  warningsTitle: string;
  comparablesTitle: string;
  btnAdjustNumbers: string;
  btnPrintReport: string;
  btnDownloadJson: string;
  btnBackToEvaluation: string;
  chatPlaceholder: string;
  chatSend: string;
  chatTitle: string;
  chatOnline: string;
  samplesTitle: string;
  samplesSubtitle: string;
  btnLoadSample: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ca: {
    appName: 'Reviu Mobles',
    appSubtitle: 'Restaura, actualitza i dona vida als teus mobles',
    tagline: 'Guia pràctica pas a pas, consells d\'upcycling i estimació de costos',
    navEvaluate: 'Diagnòstic del moble',
    navReport: 'Guia del projecte',
    navKnowledge: 'Guia d\'estils i fustes',
    navExamples: 'Exemples d\'inspiració',
    btnNewEvaluation: 'Nou moble o projecte',
    btnExamples: 'Veure exemples',
    dropzoneTitle: 'Puja o arrossega fotos del teu moble',
    dropzoneSubtitle: 'T\'ajudem a reconèixer la peça, el seu estil i com restaurar-la o transformar-la',
    btnSelectPhotos: 'Tria fotos',
    btnSelectVideo: 'Afegeix vídeo',
    dropzoneHelp: 'Pots pujar fotos generals, de la fusta, calaixos, tiradors, potes o parts a reparar',
    detectingPiece: 'Identificant el moble i revisant el seu estat...',
    detectedTitle: 'Moble identificat',
    detectedConfidence: 'Nivell de confiança',
    step1Title: '1. Fotos del moble',
    step1Subtitle: 'Puja fotos i reconeixerem el tipus de moble, estil i fusta',
    step2Title: '2. Preu i estat actual',
    step2Subtitle: 'Indica quant et costa o et demanen i quin aspecte té',
    step3Title: '3. Guia de posada a punt i valor',
    step3Subtitle: 'Passos de restauració, idees de canvi, materials necessaris i valor aproximat',
    purchasePriceLabel: 'Quant et costa o et demanen pel moble? (€)',
    purchasePricePlaceholder: 'Ex: 45',
    purchasePriceHelp: 'Preu que et demanen a Wallapop, mercat d\'ocasió o ja és teu a cost 0 €',
    conditionLabel: 'Com veus el seu estat general?',
    conditionOptions: {
      excellent: 'Molt bo (gairebé llest, només neteja o cera)',
      good: 'Bo (brutícia superficial, petits rascades)',
      fair: 'Regular (alguna peça fluixa, necessita decapat o tractament)',
      heavy: 'Molt castigat (parts trencades, falta marbre o tiradors)'
    },
    locationLabel: 'On l\'has trobat o comprat?',
    locationOptions: {
      wallapop: 'Wallapop o portal de segona mà',
      fleaMarket: 'Mercat dels Encants, rastro o brocanter',
      auction: 'Subhasta o botiga d\'ocasió',
      estate: 'Herència familiar o pis antic',
      other: 'Altre lloc'
    },
    notesLabel: 'Què t\'agradaria fer-li o quins dubtes tens?',
    notesPlaceholder: 'Ex: M\'agradaria saber si és fusta massissa i si queda millor envernissat o pintat...',
    btnAnalyzeViability: 'Descobrir estil i crear guia de restauració',
    btnAnalyzing: 'Preparant diagnòstic, passos i consells...',
    investmentVerdictTitle: 'Val la pena el projecte?',
    roiTitle: 'Estalvi o valor guanyat',
    netMarginTitle: 'Marge estimat si el revens',
    sellingEstimateTitle: 'Valor aproximat posat a punt',
    restorationCostTitle: 'Cost aproximat de materials',
    verdictProfitable: 'Molt bona opció • Gran potencial per restaurar o actualitzar',
    verdictModerate: 'Projecte interessant • Fàcil de deixar com nou amb poca inversió',
    verdictUnprofitable: 'Feina complexa • Requereix moltes hores de reparació',
    tabOverview: 'Resum del moble',
    tabInvestment: 'Costos i valor',
    tabEvidence: 'Com és el moble',
    tabRestoration: 'Passos de restauració i upcycling',
    tabComparables: 'Mobles similars al mercat',
    tabChat: 'Preguntes i trucs de taller',
    factsTitle: 'Detalls observats a les fotos',
    hypothesesTitle: 'Estil, època i tipus de fusta',
    blindSpotsTitle: 'Què et recomanem mirar bé abans de començar',
    restorationProtocolTitle: 'Passos senzills per restaurar-lo o transformar-lo',
    warningsTitle: 'Què convé evitar per no fer malbé el moble',
    comparablesTitle: 'Preus habituals per a peces semblants',
    btnAdjustNumbers: 'Ajustar pressupost de materials',
    btnPrintReport: 'Desar guia en PDF / Imprimir',
    btnDownloadJson: 'Descarregar dades JSON',
    btnBackToEvaluation: 'Tornar al moble',
    chatPlaceholder: 'Pregunta com netejar la fusta, quin acabat utilitzar o com canviar el color...',
    chatSend: 'Enviar',
    chatTitle: 'Assessor de restauració i taller',
    chatOnline: 'A punt per ajudar-te amb el teu projecte de mobles',
    samplesTitle: 'Mobles d\'exemple per provar',
    samplesSubtitle: 'Carrega exemples de mobles reals per veure com funciona la guia',
    btnLoadSample: 'Provar aquest moble'
  },
  es: {
    appName: 'Reviu Mobles',
    appSubtitle: 'Restaura, actualiza y da vida a tus muebles',
    tagline: 'Guía práctica paso a paso, ideas de upcycling y estimación de costes',
    navEvaluate: 'Diagnóstico del mueble',
    navReport: 'Guía del proyecto',
    navKnowledge: 'Guía de estilos y maderas',
    navExamples: 'Ejemplos de inspiración',
    btnNewEvaluation: 'Nuevo mueble o proyecto',
    btnExamples: 'Ver ejemplos',
    dropzoneTitle: 'Sube o arrastra fotos de tu mueble',
    dropzoneSubtitle: 'Te ayudamos a reconocer la pieza, su estilo y cómo restaurarla o transformarla',
    btnSelectPhotos: 'Elegir fotos',
    btnSelectVideo: 'Añadir vídeo',
    dropzoneHelp: 'Puedes subir fotos generales, de la madera, cajones, tiradores, patas o desperfectos',
    detectingPiece: 'Identificando el mueble y revisando su estado...',
    detectedTitle: 'Mueble identificado',
    detectedConfidence: 'Nivel de confianza',
    step1Title: '1. Fotos del mueble',
    step1Subtitle: 'Sube fotos y reconoceremos el tipo de mueble, estilo y madera',
    step2Title: '2. Precio y estado actual',
    step2Subtitle: 'Indica cuánto te cuesta o te piden y qué aspecto tiene',
    step3Title: '3. Guía de puesta a punto y valor',
    step3Subtitle: 'Pasos de restauración, ideas de cambio, materiales necesarios y valor aproximado',
    purchasePriceLabel: '¿Cuánto te cuesta o te piden por el mueble? (€)',
    purchasePricePlaceholder: 'Ej: 45',
    purchasePriceHelp: 'Precio en Wallapop, rastro, tienda de segunda mano o si ya es tuyo (0 €)',
    conditionLabel: '¿Cómo ves su estado general?',
    conditionOptions: {
      excellent: 'Muy bueno (casi listo, solo limpieza o cera)',
      good: 'Bueno (suciedad superficial, pequeños roces)',
      fair: 'Regular (alguna pieza suelta, necesita decapado o tratamiento)',
      heavy: 'Muy castigado (partes rotas, falta mármol o tiradores)'
    },
    locationLabel: '¿Dónde lo has encontrado o comprado?',
    locationOptions: {
      wallapop: 'Wallapop o portal de segunda mano',
      fleaMarket: 'Rastro, mercadillo o brocante',
      auction: 'Subasta o tienda de ocasión',
      estate: 'Herencia familiar o vaciado de piso',
      other: 'Otro lugar'
    },
    notesLabel: '¿Qué te gustaría hacerle o qué dudas tienes?',
    notesPlaceholder: 'Ej: Me gustaría saber si es madera maciza y si queda mejor barnizado o pintado...',
    btnAnalyzeViability: 'Descubrir estilo y crear guía de restauración',
    btnAnalyzing: 'Preparando diagnóstico, pasos y consejos...',
    investmentVerdictTitle: '¿Merece la pena el proyecto?',
    roiTitle: 'Ahorro o valor ganado',
    netMarginTitle: 'Margen estimado si lo revendes',
    sellingEstimateTitle: 'Valor aproximado puesto a punto',
    restorationCostTitle: 'Coste aproximado de materiales',
    verdictProfitable: 'Muy buena opción • Gran potencial para restaurar o actualizar',
    verdictModerate: 'Proyecto interesante • Fácil de dejar como nuevo con poca inversión',
    verdictUnprofitable: 'Trabajo complejo • Requiere bastantes horas de reparación',
    tabOverview: 'Resumen del mueble',
    tabInvestment: 'Costes y valor',
    tabEvidence: 'Cómo es el mueble',
    tabRestoration: 'Pasos de restauración y upcycling',
    tabComparables: 'Muebles similares en el mercado',
    tabChat: 'Preguntas y trucos de taller',
    factsTitle: 'Detalles observados en las fotos',
    hypothesesTitle: 'Estilo, época y tipo de madera',
    blindSpotsTitle: 'Qué te recomendamos mirar bien antes de empezar',
    restorationProtocolTitle: 'Pasos sencillos para restaurarlo o transformarlo',
    warningsTitle: 'Qué conviene evitar para no dañar el mueble',
    comparablesTitle: 'Precios habituales para piezas parecidas',
    btnAdjustNumbers: 'Ajustar presupuesto de materiales',
    btnPrintReport: 'Guardar guía en PDF / Imprimir',
    btnDownloadJson: 'Descargar datos JSON',
    btnBackToEvaluation: 'Volver al mueble',
    chatPlaceholder: 'Pregunta cómo limpiar la madera, qué acabado usar o cómo cambiar el color...',
    chatSend: 'Enviar',
    chatTitle: 'Asesor de restauración y taller',
    chatOnline: 'Listo para ayudarte con tu proyecto de muebles',
    samplesTitle: 'Muebles de ejemplo para probar',
    samplesSubtitle: 'Carga ejemplos de muebles reales para ver cómo funciona la guía',
    btnLoadSample: 'Probar este mueble'
  },
  en: {
    appName: 'Reviu Mobles',
    appSubtitle: 'Restore, update and give new life to your furniture',
    tagline: 'Practical step-by-step guide, upcycling ideas and cost estimation',
    navEvaluate: 'Furniture Diagnosis',
    navReport: 'Project Guide',
    navKnowledge: 'Styles & Wood Guide',
    navExamples: 'Inspiration Examples',
    btnNewEvaluation: 'New Furniture or Project',
    btnExamples: 'View Examples',
    dropzoneTitle: 'Upload or drag photos of your furniture',
    dropzoneSubtitle: 'We help you identify the piece, its style and how to restore or transform it',
    btnSelectPhotos: 'Select Photos',
    btnSelectVideo: 'Add Video',
    dropzoneHelp: 'Upload full shots, wood details, drawers, handles, legs or damaged areas',
    detectingPiece: 'Identifying furniture and checking its condition...',
    detectedTitle: 'Furniture Identified',
    detectedConfidence: 'Confidence level',
    step1Title: '1. Furniture Photos',
    step1Subtitle: 'Upload photos to discover style, era and wood type',
    step2Title: '2. Price & Current Condition',
    step2Subtitle: 'Tell us how much it costs and what condition it is in',
    step3Title: '3. Refresh Guide & Value',
    step3Subtitle: 'Restoration steps, makeover ideas, supplies and estimated value',
    purchasePriceLabel: 'How much does it cost you? (€)',
    purchasePricePlaceholder: 'E.g.: 45',
    purchasePriceHelp: 'Asking price on marketplace, thrift store or free if you already own it',
    conditionLabel: 'How would you rate its condition?',
    conditionOptions: {
      excellent: 'Very good (almost ready, only needs cleaning or wax)',
      good: 'Good (surface dirt, light scuffs)',
      fair: 'Fair (loose parts, needs stripping or treatment)',
      heavy: 'Heavily worn (broken parts, missing hardware or marble)'
    },
    locationLabel: 'Where did you find it?',
    locationOptions: {
      wallapop: 'Online marketplace (Wallapop, etc.)',
      fleaMarket: 'Flea market / Thrift store',
      auction: 'Auction / Vintage shop',
      estate: 'Family inheritance / House clearance',
      other: 'Other place'
    },
    notesLabel: 'What would you like to do to it or what questions do you have?',
    notesPlaceholder: 'E.g.: I want to know if it is solid wood and whether to paint or wax it...',
    btnAnalyzeViability: 'Discover Style & Build Restoration Guide',
    btnAnalyzing: 'Preparing diagnosis, steps and tips...',
    investmentVerdictTitle: 'Is this project worth it?',
    roiTitle: 'Savings or added value',
    netMarginTitle: 'Estimated profit if resold',
    sellingEstimateTitle: 'Estimated value once restored',
    restorationCostTitle: 'Estimated supply costs',
    verdictProfitable: 'Great choice • High potential for restoration or upcycling',
    verdictModerate: 'Interesting project • Easy to refresh with low budget',
    verdictUnprofitable: 'Challenging project • Requires extensive repairs',
    tabOverview: 'Furniture Summary',
    tabInvestment: 'Costs & Value',
    tabEvidence: 'Piece Details',
    tabRestoration: 'Restoration & Upcycling Steps',
    tabComparables: 'Similar Pieces on the Market',
    tabChat: 'Workshop Tips & Questions',
    factsTitle: 'Details visible in the photos',
    hypothesesTitle: 'Style, estimated period and wood type',
    blindSpotsTitle: 'What to check before getting started',
    restorationProtocolTitle: 'Easy steps to restore or makeover',
    warningsTitle: 'What to avoid to protect the furniture',
    comparablesTitle: 'Typical prices for similar pieces',
    btnAdjustNumbers: 'Adjust supply budget',
    btnPrintReport: 'Save Guide as PDF / Print',
    btnDownloadJson: 'Download JSON data',
    btnBackToEvaluation: 'Back to Furniture',
    chatPlaceholder: 'Ask how to clean wood, which finish to use or how to change color...',
    chatSend: 'Send',
    chatTitle: 'Restoration & Workshop Advisor',
    chatOnline: 'Ready to help with your furniture project',
    samplesTitle: 'Sample Furniture to Try',
    samplesSubtitle: 'Load real furniture examples to see how the guide works',
    btnLoadSample: 'Try this furniture'
  }
};
