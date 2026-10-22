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
    appName: 'Ebanista Pericial',
    appSubtitle: 'Avaluador d\'inversió i peritatge de mobles antics',
    tagline: 'Valora si la compra, restauració i venda és rendible',
    navEvaluate: 'Avaluació i inversió',
    navReport: 'Informe imprimible',
    navKnowledge: 'Guia d\'estils',
    navExamples: 'Exemples reals',
    btnNewEvaluation: 'Nova avaluació',
    btnExamples: 'Veure exemples',
    dropzoneTitle: 'Puja o arrossega fotos del moble',
    dropzoneSubtitle: 'La IA detectarà automàticament de quina peça es tracta',
    btnSelectPhotos: 'Seleccionar fotos',
    btnSelectVideo: 'Importar vídeo',
    dropzoneHelp: 'Pots pujar fotos generals, de calaixos, unions, darreres o herratges',
    detectingPiece: 'Identificant la peça automàticament...',
    detectedTitle: 'Peça detectada automàticament',
    detectedConfidence: 'Certesa d\'identificació',
    step1Title: '1. Imatges i detecció',
    step1Subtitle: 'Puja fotos i el sistema reconeixerà el tipus de moble i estil',
    step2Title: '2. Dades de compra i estat',
    step2Subtitle: 'Indica el preu que et demanen i l\'estat per calcular la rendibilitat',
    step3Title: '3. Anàlisi i rendibilitat',
    step3Subtitle: 'Marge calculat, datació, fets vs hipòtesis i comparables de venda',
    purchasePriceLabel: 'Quant et demanen per la peça? (€)',
    purchasePricePlaceholder: 'Ex: 85',
    purchasePriceHelp: 'Preu d\'adquisició que et demanen al rastro, Wallapop o particular',
    conditionLabel: 'En quin estat el veus aproximadament?',
    conditionOptions: {
      excellent: 'Molt bo (gairebé llest per vendre, només cera)',
      good: 'Bo (brutícia superficial, petits rascades)',
      fair: 'Regular (alguna peça solta, cal desparasitar o decapar)',
      heavy: 'Molt deteriorat (parts trencades, falta herratges o marbre)'
    },
    locationLabel: 'On l\'has trobat?',
    locationOptions: {
      wallapop: 'Wallapop / Milanuncios',
      fleaMarket: 'Mercat dels Encants / Rastro / Brocanter',
      auction: 'Subhasta / Sala d\'art',
      estate: 'Herència / Buidatge de pis',
      other: 'Altre lloc'
    },
    notesLabel: 'Tens algun dubte concret o detall addicional?',
    notesPlaceholder: 'Ex: Diuen que és del s. XVIII però sospito que les potes són posteriors...',
    btnAnalyzeViability: 'Calcular rendibilitat i peritatge',
    btnAnalyzing: 'Analitzant peça i calculant marge...',
    investmentVerdictTitle: 'Veredicte d\'inversió',
    roiTitle: 'Retorn estimat (ROI)',
    netMarginTitle: 'Marge net estimat',
    sellingEstimateTitle: 'Preu de venda realista',
    restorationCostTitle: 'Cost estimat restauració',
    verdictProfitable: 'Molt recomanable / Alta rendibilitat',
    verdictModerate: 'Rendibilitat ajustada / Risc moderat',
    verdictUnprofitable: 'No recomanable / Poc o cap marge',
    tabOverview: 'Resum i veredicte',
    tabInvestment: 'Calculadora d\'inversió',
    tabEvidence: 'Fets vs hipòtesis',
    tabRestoration: 'Pautes de restauració',
    tabComparables: 'Preus de mercat',
    tabChat: 'Xat amb el perit',
    factsTitle: 'Fets físics observats',
    hypothesesTitle: 'Hipòtesis de datació i taller',
    blindSpotsTitle: 'Punts cecs (què cal comprovar)',
    restorationProtocolTitle: 'Com restaurar-lo sense restar-li valor',
    warningsTitle: 'Què NO fer mai (evitar pèrdua de valor)',
    comparablesTitle: 'Vendes similars documentades',
    btnAdjustNumbers: 'Ajustar números d\'inversió',
    btnPrintReport: 'Imprimir / PDF',
    btnDownloadJson: 'Descarregar JSON',
    btnBackToEvaluation: 'Tornar a l\'avaluació',
    chatPlaceholder: 'Pregunta el que vulguis al perit (ex: val la pena canviar els tiradors?)...',
    chatSend: 'Enviar',
    chatTitle: 'Consultor de restauració i compra',
    chatOnline: 'Actiu per respondre dubtes de compra i tècnica',
    samplesTitle: 'Mobles de mostra per provar',
    samplesSubtitle: 'Carrega exemples reals documentats amb anàlisi completa',
    btnLoadSample: 'Carregar'
  },
  es: {
    appName: 'Ebanista Pericial',
    appSubtitle: 'Evaluador de inversión y peritaje de muebles antiguos',
    tagline: 'Valora si la compra, restauración y venta es rentable',
    navEvaluate: 'Evaluación e inversión',
    navReport: 'Informe imprimible',
    navKnowledge: 'Guía de estilos',
    navExamples: 'Ejemplos reales',
    btnNewEvaluation: 'Nueva evaluación',
    btnExamples: 'Ver ejemplos',
    dropzoneTitle: 'Sube o arrastra fotos del mueble',
    dropzoneSubtitle: 'La IA detectará automáticamente de qué pieza se trata',
    btnSelectPhotos: 'Seleccionar fotos',
    btnSelectVideo: 'Importar vídeo',
    dropzoneHelp: 'Puedes subir fotos generales, de cajones, uniones, traseras o herrajes',
    detectingPiece: 'Identificando la pieza automáticamente...',
    detectedTitle: 'Pieza detectada automáticamente',
    detectedConfidence: 'Certeza de identificación',
    step1Title: '1. Imágenes y detección',
    step1Subtitle: 'Sube fotos y el sistema reconocerá el tipo de mueble y estilo',
    step2Title: '2. Datos de compra y estado',
    step2Subtitle: 'Indica el precio que te piden y el estado para calcular la rentabilidad',
    step3Title: '3. Análisis y rentabilidad',
    step3Subtitle: 'Margen calculado, datación, hechos vs hipótesis y comparables de venta',
    purchasePriceLabel: '¿Cuánto te piden por la pieza? (€)',
    purchasePricePlaceholder: 'Ej: 85',
    purchasePriceHelp: 'Precio de adquisición que te piden en el rastro, Wallapop o particular',
    conditionLabel: '¿En qué estado lo ves aproximadamente?',
    conditionOptions: {
      excellent: 'Muy bueno (casi listo para vender, solo cera)',
      good: 'Bueno (suciedad superficial, pequeños roces)',
      fair: 'Regular (alguna pieza suelta, requiere desparasitar o decapar)',
      heavy: 'Muy deteriorado (partes rotas, faltan herrajes o mármol)'
    },
    locationLabel: '¿Dónde lo has encontrado?',
    locationOptions: {
      wallapop: 'Wallapop / Milanuncios',
      fleaMarket: 'Rastro / Mercadillo / Anticuario',
      auction: 'Subasta / Sala de arte',
      estate: 'Herencia / Vaciado de piso',
      other: 'Otro lugar'
    },
    notesLabel: '¿Tienes alguna duda concreta o detalle adicional?',
    notesPlaceholder: 'Ej: Dicen que es del s. XVIII pero sospecho que las patas son posteriores...',
    btnAnalyzeViability: 'Calcular rentabilidad y peritaje',
    btnAnalyzing: 'Analizando pieza y calculando margen...',
    investmentVerdictTitle: 'Veredicto de inversión',
    roiTitle: 'Retorno estimado (ROI)',
    netMarginTitle: 'Margen neto estimado',
    sellingEstimateTitle: 'Precio de venta realista',
    restorationCostTitle: 'Coste estimado restauración',
    verdictProfitable: 'Muy recomendable / Alta rentabilidad',
    verdictModerate: 'Rentabilidad ajustada / Riesgo moderado',
    verdictUnprofitable: 'No recomendable / Poco o ningún margen',
    tabOverview: 'Resumen y veredicto',
    tabInvestment: 'Calculadora de inversión',
    tabEvidence: 'Hechos vs hipótesis',
    tabRestoration: 'Pautes de restauración',
    tabComparables: 'Precios de mercado',
    tabChat: 'Chat con el perito',
    factsTitle: 'Hechos físicos observados',
    hypothesesTitle: 'Hipótesis de datación y taller',
    blindSpotsTitle: 'Puntos ciegos (qué conviene comprobar)',
    restorationProtocolTitle: 'Cómo restaurarlo sin restarle valor',
    warningsTitle: 'Qué NO hacer nunca (evitar devaluación)',
    comparablesTitle: 'Ventas similares documentadas',
    btnAdjustNumbers: 'Ajustar números de inversión',
    btnPrintReport: 'Imprimir / PDF',
    btnDownloadJson: 'Descargar JSON',
    btnBackToEvaluation: 'Volver a la evaluación',
    chatPlaceholder: 'Pregunta lo que quieras al perito (ej: ¿merece la pena cambiar los tiradores?)...',
    chatSend: 'Enviar',
    chatTitle: 'Consultor de restauración y compra',
    chatOnline: 'Activo para responder dudas de compra y técnica',
    samplesTitle: 'Muebles de muestra para probar',
    samplesSubtitle: 'Carga ejemplos reales documentados con análisis completo',
    btnLoadSample: 'Cargar'
  },
  en: {
    appName: 'Ebanista Pericial',
    appSubtitle: 'Antique furniture investment & appraisal evaluator',
    tagline: 'Assess if buying, restoring and selling is profitable',
    navEvaluate: 'Evaluation & Investment',
    navReport: 'Printable Report',
    navKnowledge: 'Style Guide',
    navExamples: 'Real Examples',
    btnNewEvaluation: 'New Evaluation',
    btnExamples: 'View Examples',
    dropzoneTitle: 'Upload or drag furniture photos',
    dropzoneSubtitle: 'AI will automatically detect what piece it is',
    btnSelectPhotos: 'Select Photos',
    btnSelectVideo: 'Import Video',
    dropzoneHelp: 'Upload general views, drawers, joints, backs or hardware',
    detectingPiece: 'Automatically identifying the piece...',
    detectedTitle: 'Automatically Detected Piece',
    detectedConfidence: 'Identification confidence',
    step1Title: '1. Images & Detection',
    step1Subtitle: 'Upload photos and the system recognizes the furniture type and style',
    step2Title: '2. Purchase & Condition Details',
    step2Subtitle: 'Enter the asking price and condition to calculate profitability',
    step3Title: '3. Analysis & Profitability',
    step3Subtitle: 'Calculated margin, dating, facts vs hypotheses and sales comparables',
    purchasePriceLabel: 'How much are they asking for it? (€)',
    purchasePricePlaceholder: 'E.g.: 85',
    purchasePriceHelp: 'Asking acquisition price on marketplace, flea market or estate',
    conditionLabel: 'What is its approximate condition?',
    conditionOptions: {
      excellent: 'Very good (almost ready to sell, only wax needed)',
      good: 'Good (surface dirt, light scuffs)',
      fair: 'Fair (loose joints, needs pest treatment or stripping)',
      heavy: 'Heavily deteriorated (broken parts, missing hardware or marble)'
    },
    locationLabel: 'Where did you find it?',
    locationOptions: {
      wallapop: 'Online Marketplace (Wallapop, etc.)',
      fleaMarket: 'Flea Market / Brocanteur / Antique dealer',
      auction: 'Auction / Art house',
      estate: 'Estate sale / House clearance',
      other: 'Other place'
    },
    notesLabel: 'Any specific questions or additional details?',
    notesPlaceholder: 'E.g.: Seller claims 18th century, but I suspect legs were replaced...',
    btnAnalyzeViability: 'Calculate Profitability & Appraisal',
    btnAnalyzing: 'Analyzing piece and calculating margins...',
    investmentVerdictTitle: 'Investment Verdict',
    roiTitle: 'Estimated Return (ROI)',
    netMarginTitle: 'Estimated Net Margin',
    sellingEstimateTitle: 'Realistic Selling Price',
    restorationCostTitle: 'Estimated Restoration Cost',
    verdictProfitable: 'Highly Recommended / High Profit',
    verdictModerate: 'Tight Margin / Moderate Risk',
    verdictUnprofitable: 'Not Recommended / Little to No Margin',
    tabOverview: 'Overview & Verdict',
    tabInvestment: 'Investment Calculator',
    tabEvidence: 'Facts vs Hypotheses',
    tabRestoration: 'Restoration Guide',
    tabComparables: 'Market Prices',
    tabChat: 'Chat with Appraiser',
    factsTitle: 'Observed Physical Facts',
    hypothesesTitle: 'Dating & Workshop Hypotheses',
    blindSpotsTitle: 'Blind Spots (What to verify)',
    restorationProtocolTitle: 'How to restore without devaluing',
    warningsTitle: 'What NEVER to do (Avoid devaluating)',
    comparablesTitle: 'Similar Documented Sales',
    btnAdjustNumbers: 'Adjust investment numbers',
    btnPrintReport: 'Print / PDF',
    btnDownloadJson: 'Download JSON',
    btnBackToEvaluation: 'Back to Evaluation',
    chatPlaceholder: 'Ask anything to the appraiser (e.g., is it worth replacing handles?)...',
    chatSend: 'Send',
    chatTitle: 'Restoration & Purchase Advisor',
    chatOnline: 'Active for purchase and technical advice',
    samplesTitle: 'Sample Furniture for Testing',
    samplesSubtitle: 'Load documented real examples with complete analysis',
    btnLoadSample: 'Load'
  }
};
