import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Sliders,
  DollarSign,
  ArrowUpRight,
  Wrench,
  Percent,
  Check,
  HelpCircle,
  AlertCircle,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  BookOpen,
  Scale,
  Sparkles,
  Info
} from 'lucide-react';
import { InvestmentAnalysis, PhysicalFact, Hypothesis, BlindSpot, EconomicValuation } from '../types/peritaje.ts';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';

interface InvestmentCardProps {
  analysis: InvestmentAnalysis;
  language: Language;
  hechosFisicos?: PhysicalFact[];
  hipotesisFundamentadas?: Hypothesis[];
  puntosCiegos?: BlindSpot[];
  resumenEjecutivo?: string;
  valoracionEconomica?: EconomicValuation;
  groundingCitations?: Array<{ title: string; url: string; snippet?: string }>;
  onOpenChatWithQuery?: (query: string) => void;
}

export const InvestmentCard: React.FC<InvestmentCardProps> = ({
  analysis,
  language,
  hechosFisicos = [],
  hipotesisFundamentadas = [],
  puntosCiegos = [],
  resumenEjecutivo,
  valoracionEconomica,
  groundingCitations = [],
  onOpenChatWithQuery
}) => {
  const t = TRANSLATIONS[language];

  // Valors inicials de l'avaluació pericial
  const defaultPurchasePrice = analysis.precioCompraIngresado || 60;
  const defaultRestorationCost = analysis.costesRestauracionEstimados || 40;
  const defaultCommissionRate = 10;

  // Estat del simulador interactiu / Calculadora d'inversió
  const [simulatedPurchasePrice, setSimulatedPurchasePrice] = useState<number>(defaultPurchasePrice);
  const [simulatedRestorationCost, setSimulatedRestorationCost] = useState<number>(defaultRestorationCost);
  const [commissionRate, setCommissionRate] = useState<number>(defaultCommissionRate);

  // Estat de seccions col·lapsables
  const [openSections, setOpenSections] = useState<{
    calculator: boolean;
    diagnosis: boolean;
    evidence: boolean;
    blindSpots: boolean;
    methodology: boolean;
  }>({
    calculator: true,
    diagnosis: true,
    evidence: true,
    blindSpots: true,
    methodology: false
  });

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAll = (expand: boolean) => {
    setOpenSections({
      calculator: expand,
      diagnosis: expand,
      evidence: expand,
      blindSpots: expand,
      methodology: expand
    });
  };

  const handleResetToAppraisal = () => {
    setSimulatedPurchasePrice(defaultPurchasePrice);
    setSimulatedRestorationCost(defaultRestorationCost);
    setCommissionRate(defaultCommissionRate);
  };

  // Càlculs financers dinàmics
  const sellingPrice = analysis.precioVentaRealista || 0;
  const sellingConservative = analysis.precioVentaConservador || (sellingPrice ? Math.round(sellingPrice * 0.8) : 0);
  const sellingOptimistic = analysis.precioVentaOptimista || (sellingPrice ? Math.round(sellingPrice * 1.3) : 0);

  const platformCommission = Math.round(sellingPrice * (commissionRate / 100));
  const totalCost = simulatedPurchasePrice + simulatedRestorationCost;
  const simulatedNetProfit = sellingPrice - totalCost - platformCommission;
  const simulatedROI = totalCost > 0 ? Math.round((simulatedNetProfit / totalCost) * 100) : 0;

  const conservativeCommission = Math.round(sellingConservative * (commissionRate / 100));
  const optimisticCommission = Math.round(sellingOptimistic * (commissionRate / 100));
  const conservativeNetProfit = sellingConservative - totalCost - conservativeCommission;
  const optimisticNetProfit = sellingOptimistic - totalCost - optimisticCommission;

  // Llindars de viabilitat econòmica
  const isHighProfit = simulatedNetProfit >= 50 && simulatedROI >= 30;
  const isModerateProfit = !isHighProfit && simulatedNetProfit >= 15 && simulatedROI >= 10;
  const isDeficit = simulatedNetProfit < 0;
  const isLowMargin = !isDeficit && !isModerateProfit && !isHighProfit;
  const isAiOnlyEstimate = valoracionEconomica?.valuationStatus === 'provisional';

  // Títol i insígnia dinàmica del veredicte
  const dynamicVerdictTitle = isAiOnlyEstimate
    ? isHighProfit
      ? 'Escenari orientatiu favorable'
      : isModerateProfit
      ? 'Escenari orientatiu amb marge moderat'
      : isDeficit
      ? 'Escenari orientatiu deficitari'
      : 'Escenari orientatiu amb marge estret'
    : isHighProfit
    ? "Oportunitat d'alta rendibilitat (Marge ampli)"
    : isModerateProfit
    ? 'Oportunitat viable amb marge moderat'
    : isDeficit
    ? 'Operació deficitària (Pèrdues previstes)'
    : 'Marge molt estret / Risc elevat';

  // Llindar màxim recomanat de preu de compra
  const maxRecommendedPurchasePrice = Math.max(
    0,
    Math.round(sellingPrice * 0.45 - simulatedRestorationCost - platformCommission)
  );

  // Ha canviat respecte als valors de l'informe pericial inicial?
  const isModifiedFromDefault =
    simulatedPurchasePrice !== defaultPurchasePrice ||
    simulatedRestorationCost !== defaultRestorationCost ||
    commissionRate !== defaultCommissionRate;

  // Diagnòstic d'oportunitat dinàmic reevaluat en temps real
  const dynamicDiagnosisText = useMemo(() => {
    if (isDeficit) {
      return `Al preu de compra simulat de ${simulatedPurchasePrice} € més ${simulatedRestorationCost} € de restauració i ${platformCommission} € de comissió comercial (${commissionRate}%), l'operació genera una pèrdua neta de ${Math.abs(
        simulatedNetProfit
      )} €. El cost total acumulat (${totalCost + platformCommission} €) supera el preu de sortida estimat (${sellingPrice} €).`;
    }
    if (isLowMargin) {
      return `Marge net residual molt ajustat de només +${simulatedNetProfit} € (${simulatedROI}% ROI). Qualsevol hora extra de taller imprevista o petita rebaixa en la negociació farà entrar l'operació en pèrdues. Es recomana negociar la compra per sota dels ${Math.max(
        15,
        simulatedPurchasePrice - 15
      )} € abans de desemborsar els diners.`;
    }
    if (isModerateProfit) {
      return `Amb compra a ${simulatedPurchasePrice} € i ${simulatedRestorationCost} € de taller, l'escenari obté un marge net simulat de +${simulatedNetProfit} € (${simulatedROI}% ROI). A la banda conservadora estimada (${sellingConservative} €), el marge queda en ${
        conservativeNetProfit >= 0 ? `+${conservativeNetProfit}` : conservativeNetProfit
      } €. Es recomana venda per canals directes per no perdre marge en intermediaris.`;
    }
    return `Marge simulat de +${simulatedNetProfit} € (+${simulatedROI}% ROI). Amb la banda orientativa baixa de ${sellingConservative} €, el marge simulat seria de +${conservativeNetProfit} €. Com que el preu de sortida és una estimació d’IA sense vendes verificades, tracta aquest resultat com un escenari provisional, no com una oportunitat confirmada.`;
  }, [
    simulatedPurchasePrice,
    simulatedRestorationCost,
    commissionRate,
    platformCommission,
    totalCost,
    simulatedNetProfit,
    simulatedROI,
    sellingPrice,
    sellingConservative,
    conservativeNetProfit,
    maxRecommendedPurchasePrice,
    isDeficit,
    isLowMargin,
    isModerateProfit
  ]);

  // Canals recomanats adaptats dinàmicament al marge
  const dynamicChannels = useMemo(() => {
    if (isDeficit || isLowMargin) {
      return [
        'Venda directa en mà sense comissions (Wallapop / particulars locals)',
        'Xarxa pròpia de clients habituals o encàrrec directe de decoració',
        'Evitar absolutament portals amb comissió alta (>10%) per no anul·lar el marge'
      ];
    }
    if (isModerateProfit) {
      return [
        'Wallapop i Todocoleccion (prioritzant tracte directe)',
        'Fires de brocanters, mercats de segona mà o desembalatges',
        'Tallers de decoració vintage o interioristes que busquen peces ja restaurades'
      ];
    }
    return [
      'Portals generals i especialitzats de col·leccionisme (Wallapop, Todocoleccion, Pamono, Selency)',
      'Venda directa a antiquaris o botigues de decoració d’alta gamma',
      'Consignació a sala de subhasta especialitzada si la peça conserva documentació d’origen'
    ];
  }, [isDeficit, isLowMargin, isModerateProfit]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6 shadow-xs">
      {/* 1. Capçalera del veredicte amb marge net i ROI dinàmics */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Veredicte d'inversió
            </h3>
            {isModifiedFromDefault && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                Simulació activa
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {isHighProfit ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-800/60">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{dynamicVerdictTitle}</span>
              </span>
            ) : isModerateProfit ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold text-xs border border-amber-200 dark:border-amber-800/60">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{dynamicVerdictTitle}</span>
              </span>
            ) : isDeficit ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-bold text-xs border border-rose-200 dark:border-rose-800/60">
                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>{dynamicVerdictTitle}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 font-bold text-xs border border-orange-200 dark:border-orange-800/60">
                <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                <span>{dynamicVerdictTitle}</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => toggleSection('methodology')}
              className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline decoration-slate-300 flex items-center gap-1 ml-1 cursor-pointer"
              title="Veure com es calcula la conveniència de la inversió a partir de l'estimació orientativa"
            >
              <Info className="w-3.5 h-3.5 text-amber-500" />
              <span>Com s'estableix la conveniència?</span>
            </button>
          </div>
        </div>

        {/* Destacats de marge net i ROI + Controls de col·lapse */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                Marge net estimat
              </span>
              <span
                className={`text-lg sm:text-xl font-bold font-mono ${
                  simulatedNetProfit >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {simulatedNetProfit >= 0 ? `+${simulatedNetProfit}` : simulatedNetProfit} €
              </span>
            </div>

            <div className="h-7 w-[1px] bg-slate-200 dark:bg-slate-700"></div>

            <div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                Retorn inversió (ROI)
              </span>
              <span
                className={`text-lg sm:text-xl font-bold font-mono ${
                  simulatedROI >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {simulatedROI >= 0 ? `+${simulatedROI}%` : `${simulatedROI}%`}
              </span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1 text-[11px] text-slate-500">
            <button
              type="button"
              onClick={() => toggleAll(true)}
              className="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-600 dark:text-slate-400 cursor-pointer"
            >
              Expandir tot
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => toggleAll(false)}
              className="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-600 dark:text-slate-400 cursor-pointer"
            >
              Col·lapsar tot
            </button>
          </div>
        </div>
      </div>

      {/* GUIA PEDAGÒGICA: Lògica de conveniència basada en una estimació provisional */}
      {openSections.methodology && (
        <div className="p-4 sm:p-5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs space-y-3 transition-all animate-fadeIn">
          <div className="flex items-center justify-between pb-2 border-b border-amber-200/80 dark:border-amber-900/60">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300">
              <Scale className="w-4 h-4 text-amber-600" />
              <span className="text-sm">Com interpretar l’escenari econòmic orientatiu</span>
            </div>
            <button
              type="button"
              onClick={() => toggleSection('methodology')}
              className="text-amber-700 hover:text-amber-900 dark:text-amber-400 p-1"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-slate-700 dark:text-slate-300">
            <div className="space-y-1">
              <strong className="text-amber-950 dark:text-amber-200 font-bold block">
                1. Estimació orientativa de la IA:
              </strong>
              <p className="leading-relaxed">
                El preu de sortida és una <strong>estimació generada per IA</strong> amb les dades disponibles de la peça. En aquesta avaluació no s’ha contrastat amb vendes verificades; no és un preu observat ni una taxació de mercat.
              </p>
            </div>

            <div className="space-y-1">
              <strong className="text-amber-950 dark:text-amber-200 font-bold block">
                2. Deducció de costos i marge de seguretat:
              </strong>
              <p className="leading-relaxed">
                Els marges es calculen amb operacions aritmètiques sobre l’estimació, el preu de compra, la restauració i la comissió configurada. El càlcul és exacte per a aquests inputs, però la previsió de venda continua sent incerta.
              </p>
            </div>

            <div className="space-y-1">
              <strong className="text-amber-950 dark:text-amber-200 font-bold block">
                3. Ajust per fets físics i punts cecs:
              </strong>
              <p className="leading-relaxed">
                Els fets físics, l’estat i les incerteses de la fitxa poden influir en l’estimació. Els punts cecs alerten de riscos que podrien canviar el cost de restauració o el preu de sortida; cal validar-los abans de prendre una decisió.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* BLOC 1: CALCULADORA D'INVERSIÓ I SIMULADOR DE MARGES (MOSTRAT PRIMER) */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-850">
        <button
          type="button"
          onClick={() => toggleSection('calculator')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/80 transition-colors cursor-pointer select-none"
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 dark:bg-amber-400/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                1. Calculadora d'inversió i simulador interactiu de marges
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Ajusta el preu negociat de compra, el cost de taller i la comissió per reavaluar la peça
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isModifiedFromDefault && (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  handleResetToAppraisal();
                }}
                className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 px-2 py-1 rounded bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900/60"
                title="Restablir valors originals del perit"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Restablir</span>
              </span>
            )}
            {openSections.calculator ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </div>
        </button>

        {openSections.calculator && (
          <div className="p-4 sm:p-5 pt-1 space-y-4 border-t border-slate-200/80 dark:border-slate-800">
            {/* Controls de lliscament */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs space-y-2">
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span className="font-semibold">Preu negociat de compra:</span>
                  <strong className="font-mono text-base text-slate-900 dark:text-white">
                    {simulatedPurchasePrice} €
                  </strong>
                </div>
                <input
                  type="range"
                  min="0"
                  max={Math.max(200, (analysis.precioCompraIngresado || 100) * 2.5)}
                  step="5"
                  value={simulatedPurchasePrice}
                  onChange={(e) => setSimulatedPurchasePrice(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Mín: 0 €</span>
                  <span>Màx recomanat: {maxRecommendedPurchasePrice} €</span>
                </div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs space-y-2">
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span className="font-semibold">Cost previst de taller:</span>
                  <strong className="font-mono text-base text-slate-900 dark:text-white">
                    {simulatedRestorationCost} €
                  </strong>
                </div>
                <input
                  type="range"
                  min="0"
                  max="250"
                  step="5"
                  value={simulatedRestorationCost}
                  onChange={(e) => setSimulatedRestorationCost(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Mín: 0 € (sense taller)</span>
                  <span>Est. perit: {analysis.costesRestauracionEstimados || 40} €</span>
                </div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs space-y-2">
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span className="font-semibold">Comissió de venda:</span>
                  <strong className="font-mono text-base text-slate-900 dark:text-white">
                    {commissionRate}% ({platformCommission} €)
                  </strong>
                </div>
                <input
                  type="range"
                  min="0"
                  max="25"
                  step="1"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>0% (en mà)</span>
                  <span>10% (Wallapop/portal)</span>
                  <span>20% (Subhasta)</span>
                </div>
              </div>
            </div>

            {/* Graella financera de síntesi */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs pt-1">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">
                  Cost de compra
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white font-mono mt-0.5 block">
                  {simulatedPurchasePrice} €
                </span>
                <span className="text-[10px] text-slate-400">Inversió inicial</span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">
                  Taller i materials
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white font-mono mt-0.5 block">
                  {simulatedRestorationCost} €
                </span>
                <span className="text-[10px] text-slate-400 truncate block">
                  {analysis.desgloseRestauracion?.horasTrabajo
                    ? `~${analysis.desgloseRestauracion.horasTrabajo} h mà d'obra`
                    : 'Feina artesana'}
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">
                  Comissió plataforma
                </span>
                <span className="text-sm font-bold text-amber-700 dark:text-amber-400 font-mono mt-0.5 block">
                  -{platformCommission} €
                </span>
                <span className="text-[10px] text-slate-400 truncate block">
                  {commissionRate}% sobre venda
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">
                  Venda realista
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white font-mono mt-0.5 block">
                  {sellingPrice} €
                </span>
                <span className="text-[10px] text-slate-400 truncate block">
                  {sellingConservative} - {sellingOptimistic} €
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">
                  Facilitat de venda
                </span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">
                  {analysis.facilidadReventa || 'Mitjana'}
                </span>
                <span className="text-[10px] text-slate-400 truncate block">
                  Rotació estimada
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BLOC 2: DIAGNÒSTIC D'OPORTUNITAT DE COMPRA (REEVALUAT DINÀMICAMENT) */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-850">
        <button
          type="button"
          onClick={() => toggleSection('diagnosis')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/80 transition-colors cursor-pointer select-none"
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  2. Diagnòstic d'oportunitat de compra
                </h4>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Reavaluat automàticament en funció dels valors introduïts a la calculadora
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hidden sm:inline-block">
              {isHighProfit ? 'Marge excel·lent' : isModerateProfit ? 'Marge acceptable' : 'Risc econòmic'}
            </span>
            {openSections.diagnosis ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </div>
        </button>

        {openSections.diagnosis && (
          <div className="p-4 sm:p-5 pt-1 space-y-4 border-t border-slate-200/80 dark:border-slate-800">
            {/* Diagnòstic dinàmic calculat */}
            <div
              className={`p-4 rounded-xl border leading-relaxed text-xs sm:text-sm shadow-2xs ${
                isHighProfit
                  ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60 text-emerald-950 dark:text-emerald-200'
                  : isModerateProfit
                  ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-200'
                  : 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-950 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5 font-bold text-xs uppercase tracking-wide">
                <span>Veredicte en temps real:</span>
                <span>{dynamicVerdictTitle}</span>
              </div>
              <p className="font-medium">{dynamicDiagnosisText}</p>
            </div>

            {/* Resum executiu original del perit */}
            {resumenEjecutivo && (
              <div className="p-3.5 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                <span className="font-semibold text-slate-500 dark:text-slate-400 not-italic block text-[10px] uppercase mb-1">
                  Dictamen inicial de l'expert pericial:
                </span>
                "{resumenEjecutivo}"
              </div>
            )}

            {/* Escenaris de marge i Canals recomanats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs">
              {/* Canals dinàmics */}
              <div className="p-3.5 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px] uppercase tracking-wide">
                  Canals recomanats de venda (segons el marge simulat):
                </span>
                <ul className="text-slate-600 dark:text-slate-400 space-y-1.5 list-disc list-inside">
                  {dynamicChannels.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>

              {/* Tasació subhasta i escenaris */}
              <div className="p-3.5 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px] uppercase tracking-wide">
<<<<<<< Updated upstream
                  Contrast de rang de mercat i subhasta:
=======
                  {valoracionEconomica?.valuationStatus === 'provisional'
                    ? 'Rang orientatiu generat per IA:'
                    : 'Estimació econòmica:'}
>>>>>>> Stashed changes
                </span>
                <div className="text-base font-bold font-mono text-slate-900 dark:text-white">
                  {valoracionEconomica?.horquillaSubasta?.min != null
                    ? `${valoracionEconomica.horquillaSubasta.min.toLocaleString()} - ${valoracionEconomica.horquillaSubasta.max.toLocaleString()} ${
                        valoracionEconomica.horquillaSubasta.moneda || '€'
                      }`
                    : sellingPrice > 0 ? `${sellingConservative} - ${sellingOptimistic} €` : 'Sense estimació disponible'}
                </div>
                {valoracionEconomica?.valuationStatus === 'provisional' && (
                  <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 p-2 text-[11px] text-amber-900 dark:text-amber-200">
                    <p>{valoracionEconomica.valuationLimitations || 'Estimació orientativa de l’IA; no està basada en testimonis de venda verificats.'}</p>
                    <p className="mt-1 font-semibold">Confiança baixa · no utilitzar com a preu de mercat contrastat.</p>
                    {groundingCitations.length > 0 && (
                      <ul className="mt-1 list-disc list-inside">
                        {groundingCitations.map((source, index) => (
                          <li key={`${source.url}-${index}`}><a className="underline" href={source.url} target="_blank" rel="noreferrer">{source.title}</a> <span>(referència contextual, no comparable de preu)</span></li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                <div className="space-y-1 pt-1 text-[11px] border-t border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between text-slate-500">
                    <span>Marge a la banda conservadora ({sellingConservative} €):</span>
                    <strong className={conservativeNetProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {conservativeNetProfit >= 0 ? `+${conservativeNetProfit}` : conservativeNetProfit} €
                    </strong>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Marge a la banda optimista ({sellingOptimistic} €):</span>
                    <strong className={optimisticNetProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {optimisticNetProfit >= 0 ? `+${optimisticNetProfit}` : optimisticNetProfit} €
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BLOC 3: FETS FÍSICS I HIPÒTESIS CLAU (DESPRÉS DE LA CALCULADORA) */}
      {(hechosFisicos.length > 0 || hipotesisFundamentadas.length > 0) && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-850">
          <button
            type="button"
            onClick={() => toggleSection('evidence')}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/80 transition-colors cursor-pointer select-none"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-500/10 dark:bg-blue-400/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  3. Fets físics observats i hipòtesis pericials
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Evidències materials clau que determinen el preu de venda i justifiquen el marge calculat
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hidden sm:inline-block">
                {hechosFisicos.length} fets / {hipotesisFundamentadas.length} hipòtesis
              </span>
              {openSections.evidence ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </div>
          </button>

          {openSections.evidence && (
            <div className="p-4 sm:p-5 pt-1 space-y-4 border-t border-slate-200/80 dark:border-slate-800">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Fets físics comprovats */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block uppercase tracking-wide">
                    Fets físics comprovats ({hechosFisicos.length})
                  </span>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {hechosFisicos.map((fact, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 space-y-1 shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <strong className="text-slate-900 dark:text-white font-semibold">
                            {fact.elemento}
                          </strong>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                            Observat
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                          {fact.descripcion}
                        </p>
                        {fact.indicioTemporal && (
                          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono block">
                            Indici de datació: {fact.indicioTemporal}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hipòtesis fonamentades */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block uppercase tracking-wide">
                    Hipòtesis fonamentades ({hipotesisFundamentadas.length})
                  </span>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {hipotesisFundamentadas.map((hypo, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 space-y-1 shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <strong className="text-slate-900 dark:text-white font-semibold">
                            {hypo.afirmacion}
                          </strong>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                            Probabilitat {hypo.probabilidad}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                          {hypo.razonamiento}
                        </p>
                        {hypo.alternativasConsideradas && (
                          <span className="text-[10px] text-slate-400 block">
                            Alternativa considerada: {hypo.alternativasConsideradas}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BLOC 4: PUNTS CECS A VERIFICAR ABANS DE COMPRAR */}
      {puntosCiegos.length > 0 && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-850">
          <button
            type="button"
            onClick={() => toggleSection('blindSpots')}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/80 transition-colors cursor-pointer select-none"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 dark:bg-amber-400/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  4. Punts cecs a comprovar abans de tancar la compra
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Verificacions crítiques per evitar costos ocults o danys estructurals no reflectits a les fotos
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-900/60 hidden sm:inline-block">
                {puntosCiegos.length} punts crítics
              </span>
              {openSections.blindSpots ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </div>
          </button>

          {openSections.blindSpots && (
            <div className="p-4 sm:p-5 pt-1 space-y-4 border-t border-slate-200/80 dark:border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {puntosCiegos.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 rounded-xl space-y-1.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-slate-900 dark:text-white font-bold">
                        #{idx + 1} {item.zonaOElemento}
                      </strong>
                      <span className="text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 rounded">
                        Punt crític
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      <strong>Motiu:</strong> {item.motivo}
                    </p>
                    <div className="text-[11px] text-slate-700 dark:text-slate-300 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <span>
                        <strong>Comprovar:</strong> {item.pruebaSugerida}
                      </span>
                      {item.comoFotografiar && (
                        <span className="block text-[10px] text-slate-500 mt-0.5">
                          Com mirar-ho: {item.comoFotografiar}
                        </span>
                      )}
                    </div>
                    {onOpenChatWithQuery && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenChatWithQuery(
                            `Com puc comprovar exactament el punt crític: "${item.zonaOElemento}"?`
                          )
                        }
                        className="mt-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>Preguntar al perit com verificar-ho</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
