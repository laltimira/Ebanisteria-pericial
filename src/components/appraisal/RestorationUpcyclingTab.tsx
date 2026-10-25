import React, { useState } from 'react';
import {
  Wrench,
  Sparkles,
  AlertTriangle,
  Clock,
  Euro,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Brush,
  Palette,
  FileCheck2,
  Info,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  HelpCircle,
  Eye,
  Check
} from 'lucide-react';
import { AppraisalDossier } from '../../types/peritaje.ts';
import { Language } from '../../i18n/translations.ts';

interface RestorationUpcyclingTabProps {
  dossier: AppraisalDossier;
  language: Language;
  onOpenChatWithQuery?: (initialPrompt: string) => void;
}

export const RestorationUpcyclingTab: React.FC<RestorationUpcyclingTabProps> = ({
  dossier,
  language,
  onOpenChatWithQuery
}) => {
  const { analisisInversion, estadoYRestauracion, materialesYTecnicas, identificacion } = dossier;

  // Mode: Conservació clàssica patrimonial vs Upcycling de valor afegit
  const [approach, setApproach] = useState<'conservation' | 'upcycling'>('conservation');
  const [expandedStep, setExpandedStep] = useState<number | null>(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const toggleStepCompleted = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const totalHours = analisisInversion?.desgloseRestauracion?.horasTrabajo || 5;
  const totalCost = analisisInversion?.costesRestauracionEstimados || 65;
  const materialsCost = analisisInversion?.desgloseRestauracion?.materiales || 25;
  const laborCost = Math.max(0, totalCost - materialsCost);

  // Estimació de valors segons enfocament
  const initialPurchasePrice = analisisInversion?.precioCompraIngresado || 60;
  const conservativeResale = analisisInversion?.precioVentaConservador || 180;
  const upcycledTargetResale = analisisInversion?.precioVentaRealista
    ? Math.round(analisisInversion.precioVentaRealista * 1.15)
    : 280;

  // Protocol clàssic patrimonial ICOM-CC
  const conservationSteps = [
    {
      title: 'Diagnòstic inicial, neteja química suau i desinsectació preventiva',
      hours: 1.5,
      cost: 15,
      tools: 'Sabó neutre Vulpex / White Spirit desodoritzat, drap de cotó, xeringa per xilòfags',
      description:
        "Retirar pols i greixos superficials acumulats sense mullar en excés el suport. Aplicació de biocida preventiu contra corc mitjançant infiltració puntual als forats actius i posterior embolcallat hermètic amb film durant 72 hores si s'aprecia serradís fresc.",
      criteria: 'Carta de Venècia: Mínima intervenció i respecte absolut per la fusta original.'
    },
    {
      title: "Consolidació mecànica d'unions i ajust de fusteria estructural",
      hours: 1.5,
      cost: 10,
      tools: 'Cola de conill o peix en calent (o PVA D3 reversible), serjants de pressió, falques de fusta',
      description:
        "Desmuntar únicament les peces que hagin perdut l'adherència. Netejar la cua cristal·litzada vella i reencolar amb adhesiu d'origen animal o sintètic totalment reversible. Anivellament de guies de calaix gastades afegint fusta de sacrifici de la mateixa espècie.",
      criteria: 'Reversibilitat: Mai utilitzar coles de poliuretà ni claus moderns que esquerdin la fusta.'
    },
    {
      title: 'Regeneració i neteja de la pàtina original',
      hours: 1.0,
      cost: 12,
      tools: 'Llana d\'acer 0000 sense oli, barreja d\'alcohol de 99º i oli de lli refinat (1:1), terpentina pura',
      description:
        "Reanimar el vernís antic oxidat ('french polish' o goma laca) sense retirar-lo completament fins a la fusta nua. Netejar marques superficials d'aigua amb fregat suau en cercles seguint la veta.",
      criteria: 'Preservació de la pàtina: La pàtina de dos segles aporta el 60% del valor de col·lecció.'
    },
    {
      title: 'Protecció final amb cera microcristal·lina o vernissat a la monyeca',
      hours: 1.0,
      cost: 18,
      tools: 'Cera microcristal·lina Renaissance o cera d\'abella amb carnauba, raspall de crin de cavall, monyeca de cotó',
      description:
        "Aplicació d'una capa fina i uniforme de cera microcristal·lina que protegeix contra la humitat, empremtes dactilars i raigs UV. Deixar assecar 20 minuts i polir amb raspall de truja natural per aconseguir una brillantor setinada sedosa.",
      criteria: 'Protecció reversible i no groguejant en el temps.'
    },
    {
      title: 'Ajust i neteja no abrasiva de ferratges de llautó o ferro',
      hours: 0.5,
      cost: 8,
      tools: 'Oli de vaselina pur, llana 0000 humitejada amb querosè suau, llapis de fibra de vidre',
      description:
        "Netejar l'òxid solt o verd-de-gris dels tiradors i bocaclaus sense polir-los a màquina fins al metall brillant verge. Conservar la pàtina fosca dels baixos relleus i lubricar panys amb grafit en pols.",
      criteria: 'Deontologia: Els ferratges excessivament brillants devaluen la peça antiga.'
    }
  ];

  // Protocol d'Upcycling creatiu & disseny comercial
  const upcyclingSteps = [
    {
      title: 'Desmuntatge de ferratges i decapat selectiu (Cos vs. Tapa)',
      hours: 1.5,
      cost: 18,
      tools: 'Gel decapant biodegradable al vapor, rasqueta corba de fuster, paper de vidre fi (gra 240)',
      description:
        "Desmuntar tiradors i frontisses originals. Aplicar decapat selectiu conservant la tapa o sobre superior en fusta massissa natural nua ('raw wood finish'), mentre es prepara el cos estructural per a l'esmaltat contemporani.",
      criteria: 'Disseny contrastat: La combinació de fusta natural a la part superior amb color al cos és la més cotitzada.'
    },
    {
      title: 'Sanejament de fusta i imprimació mineral d\'adherència',
      hours: 1.0,
      cost: 15,
      tools: 'Massilla mineral de fusta ecològica, imprimació bloquejadora de tanins a l\'aigua, corró de microfibra',
      description:
        "Omplir esquerdes antiestètiques o desperfectes del cos. Aplicar una capa d'imprimació anti-tanins per evitar que la resina del pi o els àcids del roure/castanyer groguegin la pintura en assecar.",
      criteria: 'Estabilitat del color: Evita l\'aparició de taques groguenques posteriors.'
    },
    {
      title: 'Aplicació de pintura mineral a la tiza (Chalk Paint) en dues capes creuades',
      hours: 1.5,
      cost: 22,
      tools: 'Pinzell rodó de truja natural, pintura Chalk Paint en to de tendència (Blanc lli, Blau petroli o Verd sàlvia)',
      description:
        "Aplicar dues mans fines sense diluir en excés, deixant assecar 4 hores entre capes. Efectuar un escatat molt suau a les motllures i cantells ('distressed finish' subtil) per deixar entreveure la fusta fosca original de forma elegant.",
      criteria: 'Acabat de taller artesà d\'estudi: Evitar textures gruixudes o pinzellades descuidades.'
    },
    {
      title: 'Empaperat decoratiu dels interiors de calaixos i fons',
      hours: 1.0,
      cost: 14,
      tools: 'Paper pintat de motiu botànic o geomètric, cua vegetal de midó (reversible), cutter de precisió',
      description:
        "Revestir l'interior dels calaixos o el fons del moble amb paper decoratiu d'alta qualitat protegit amb vernís mat al vapor. Això aporta un factor 'wow' determinant per a la venda a botigues d'interiorisme o portals online.",
      criteria: 'Detall d\'alta gamma que multiplica l\'atractiu comercial i justifica un preu superior.'
    },
    {
      title: 'Segellat d\'alta resistència a la cera i reinstal·lació de ferratges de llautó',
      hours: 1.0,
      cost: 16,
      tools: 'Cera d\'abella clara + cera fosca d\'envelliment, cera líquida per a la tapa, tornavís manual d\'època',
      description:
        "Segellar la pintura amb cera mineral polida a mà per a un tacte vellutat sedós. Sobre la tapa de fusta nua, aplicar dues mans d'oli-cera hidròfug resistent a l'aigua i taques. Restaurar els tiradors originals de llautó raspallat.",
      criteria: 'Protecció hidròfuga indispensable per a l\'ús diari com a bufet, aparador o consola.'
    }
  ];

  const activeSteps = approach === 'conservation' ? conservationSteps : upcyclingSteps;

  return (
    <div className="space-y-6">
      {/* 1. SELECTOR D'ESTRATÈGIA: CONSERVACIÓ vs UPCYCLING */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Pautes de Taller: Conservació i Upcycling d'Alt Rendiment
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Protocol tècnic personalitzat per a la tipologia ({identificacion.tipologia}) i materials ({materialesYTecnicas?.maderaPrincipal || 'Fusta massissa'})
            </p>
          </div>

          {/* Toggle estratègic segmented */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setApproach('conservation')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all cursor-pointer ${
                approach === 'conservation'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Conservació Patrimonial</span>
            </button>
            <button
              type="button"
              onClick={() => setApproach('upcycling')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all cursor-pointer ${
                approach === 'upcycling'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-amber-500" />
              <span>Upcycling i transformació</span>
            </button>
          </div>
        </div>

        {/* Explicació de l'enfocament seleccionat */}
        <div className={`p-4 rounded-xl border text-xs leading-relaxed ${
          approach === 'conservation'
            ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/40 text-emerald-950 dark:text-emerald-200'
            : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/70 dark:border-amber-900/40 text-amber-950 dark:text-amber-200'
        }`}>
          <div className="flex items-start gap-2.5">
            {approach === 'conservation' ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <span className="font-bold block">
                {approach === 'conservation'
                  ? 'Estratègia de restauració deontològica (ICOM-CC i Carta de Venècia)'
                  : 'Estratègia d\'upcycling comercial per a màxima rendibilitat'}
              </span>
              <p>
                {approach === 'conservation'
                  ? "Orientada a preservar el 100% de la pàtina històrica i els acabats reversibles. Recomanada si el moble posseeix valor d'antiquari, fusta noble vista (noguera, caoba) o rellevància històrica, ja que alterar la superfície original destruiria el seu valor patrimonial i històric."
                  : "Orientada a la revalorització comercial mitjançant disseny contemporani d'estudi. Molt eficaç en peces de fusta comuna (pi, faig) en brut o amb vernissos danyats: la combinació de cos en color mineral Chalk Paint i tapa de fusta nua assoleix cotitzacions un 30-50% superiors al mercat particular i d'Etsy."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TAULELL FINANCER I BALANÇ D'INTERVENCIÓ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 block">Cost total d'intervenció</span>
          <span className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-1 block">
            {approach === 'conservation' ? totalCost : Math.round(totalCost * 1.25)} €
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5 block">
            {materialsCost} € materials · {approach === 'conservation' ? totalHours : totalHours + 1.5} h taller
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 block">Preu de compra en brut</span>
          <span className="text-xl font-bold font-mono text-slate-700 dark:text-slate-300 mt-1 block">
            {initialPurchasePrice} €
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5 block">Preu d'adquisició inicial</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 block">Preu objectiu post-taller</span>
          <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1 block">
            {approach === 'conservation' ? conservativeResale : upcycledTargetResale} €
          </span>
          <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 mt-0.5 block">
            +{Math.round((approach === 'conservation' ? conservativeResale : upcycledTargetResale) - initialPurchasePrice - totalCost)} € marge afegit
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 block">Progrés del protocol</span>
          <span className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1 block">
            {completedSteps.size} / {activeSteps.length}
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5 block">
            {Math.round((completedSteps.size / activeSteps.length) * 100)}% de les fases marcades
          </span>
        </div>
      </div>

      {/* 3. DIAGNÒSTIC PATOLÒGIC DE LA PEÇA */}
      {estadoYRestauracion?.diagnosticoPatologias && estadoYRestauracion.diagnosticoPatologias.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Diagnòstic Patològic i Danys Físics Detectats
              </h4>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {estadoYRestauracion.diagnosticoPatologias.length} alteracions a tractar
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {estadoYRestauracion.diagnosticoPatologias.map((patologia, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">Alteració {idx + 1}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                    Prioritat mitjana
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {patologia}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PROTOCOL PAS A PAS DETALLAT AMB CHECKLIST INTERACTIU */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              {approach === 'conservation'
                ? 'Fases d\'Intervenció Deontològica Pas a Pas'
                : 'Fases d\'Upcycling i Transformació Comercial d\'Estudi'}
            </h4>
          </div>
          <span className="text-xs text-slate-400">
            Fes clic a cada pas per desplegar les eines, dosificacions i criteris
          </span>
        </div>

        <div className="space-y-3">
          {activeSteps.map((step, idx) => {
            const isDone = completedSteps.has(idx);
            const isExpanded = expandedStep === idx;

            return (
              <div
                key={idx}
                className={`rounded-xl border transition-all ${
                  isDone
                    ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-emerald-950/10'
                    : isExpanded
                    ? 'border-amber-400/80 dark:border-amber-600/80 bg-slate-50/60 dark:bg-slate-800/40 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {/* Header del pas */}
                <div
                  onClick={() => setExpandedStep(isExpanded ? null : idx)}
                  className="p-4 flex items-center justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={(e) => toggleStepCompleted(idx, e)}
                      className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all shrink-0 cursor-pointer ${
                        isDone
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                          : 'border-slate-300 dark:border-slate-600 text-transparent hover:border-amber-500'
                      }`}
                      title={isDone ? 'Marcar com a pendent' : 'Completat al taller'}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-mono font-bold ${isDone ? 'text-emerald-600' : 'text-amber-600'}`}>
                          Fase {idx + 1}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          ~{step.hours} h · ~{step.cost} €
                        </span>
                      </div>
                      <h5 className={`text-xs sm:text-sm font-bold truncate mt-0.5 ${
                        isDone ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
                      }`}>
                        {step.title}
                      </h5>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isDone && (
                      <span className="hidden sm:inline-flex text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md">
                        Completat
                      </span>
                    )}
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Contingut ampliat del pas */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-300 space-y-3">
                    <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                      {step.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <div className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Eines i materials requerits:
                        </span>
                        <p className="text-slate-700 dark:text-slate-200 font-medium">
                          {step.tools}
                        </p>
                      </div>

                      <div className="p-3 rounded-lg bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 block mb-1">
                          Criteri deontològic / tècnic:
                        </span>
                        <p className="text-amber-900 dark:text-amber-200">
                          {step.criteria}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. PAUTES ESPECÍFIQUES D'UPCYCLING DE TENDÈNCIA (SI S'APLICA) */}
      {approach === 'upcycling' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Palette className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Guia d'estil comercial per a upcycling (paletes de tendència)
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-[#E8E2D5] border border-slate-300 shrink-0" />
                <span className="font-bold text-slate-900 dark:text-white">Blanc lli i fusta nua</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                To blanc càlid mineral al cos amb tapa superior escatada fins a la fusta verge protegida amb oli mat hidròfug. El clàssic rústic refinat de més ràpida sortida comercial.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-[#1C3A4B] border border-slate-700 shrink-0" />
                <span className="font-bold text-slate-900 dark:text-white">Blau petroli i llautó</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                Color intens setinat combinat amb tiradors geomètrics o originals de llautó raspallat brillant. Ideal per a còmodes i aparadors d'inspiració Mid-Century o Art Déco.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-[#8A9A86] border border-slate-400 shrink-0" />
                <span className="font-bold text-slate-900 dark:text-white">Verd Sàlvia Eucalipt</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                To botànic molt sol·licitat en interiorisme orgànic contemporani. Perfecte per a vitrines, consoles d'entrada i taules auxiliars amb interior empapelat amb motius florals.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 6. REPERTORI DE MATERIALS I PRODUCTES PROFESSIONALS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Brush className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Productes i químics especialitzats recomanats
            </h4>
          </div>
          <span className="text-xs text-slate-400">
            Formulacions respectuoses de taller artesà
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 space-y-1.5">
            <span className="font-bold text-slate-900 dark:text-white block">Cera microcristal·lina</span>
            <span className="text-[10px] text-amber-600 font-semibold block">Renaissance Wax / Carnauba</span>
            <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
              pH neutre. Protegeix fusta, metall i marbre sense atacar vernissos antics ni atreure pols.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 space-y-1.5">
            <span className="font-bold text-slate-900 dark:text-white block">Goma laca descerada</span>
            <span className="text-[10px] text-amber-600 font-semibold block">Lemon / Blonde en escates</span>
            <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
              Dissolta al 20% en alcohol de 99º. Acabat clàssic a la monyeca, totalment reversible amb alcohol.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 space-y-1.5">
            <span className="font-bold text-slate-900 dark:text-white block">Cola reversible d'ebenista</span>
            <span className="text-[10px] text-amber-600 font-semibold block">Cola d'os en calent o PVA D3</span>
            <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
              Per a unions de cua d'oreneta i travessers. Es reactiva amb vapor o calor si cal desmuntar.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 space-y-1.5">
            <span className="font-bold text-slate-900 dark:text-white block">Llana d'acer 0000 ultrafina</span>
            <span className="text-[10px] text-amber-600 font-semibold block">Grau màxim d'ebenisteria</span>
            <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
              Desgreixar i matisar vernissos sense ratllar el suport de fusta ni danyar la veta natural.
            </p>
          </div>
        </div>
      </div>

      {/* 7. ADVERTÈNCIES DEONTOLÒGIQUES I LÍNIES VERMELLES */}
      <div className="bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3 text-xs text-rose-950 dark:text-rose-200">
        <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-sm">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>Línies vermelles: intervencions que mai s'han de fer</span>
        </div>

        <p className="leading-relaxed">
          Un tractament agressiu o inadequat pot <strong>destruir fins al 70% del valor de cotització</strong> d'una peça històrica o impedir la seva revenda en canals especialitzats:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3 bg-white/80 dark:bg-slate-900/60 rounded-xl border border-rose-200/70 dark:border-rose-900/50 space-y-1">
            <span className="font-bold text-rose-800 dark:text-rose-300 block">Prohibit: Decapat en bany de sosa càustica</span>
            <p className="text-[11px] text-rose-900/80 dark:text-rose-200/80">
              La sosa desseca irreversiblement la lignina, aixeca el xapat i deixa la fusta 'cremada' i sense vida.
            </p>
          </div>

          <div className="p-3 bg-white/80 dark:bg-slate-900/60 rounded-xl border border-rose-200/70 dark:border-rose-900/50 space-y-1">
            <span className="font-bold text-rose-800 dark:text-rose-300 block">Prohibit: Escatat mecànic amb polidora orbital</span>
            <p className="text-[11px] text-rose-900/80 dark:text-rose-200/80">
              Elimina les marques originals de rasqueta o serra manual d'època, deixant cercles indelebles que delaten una manipulació barroera.
            </p>
          </div>

          <div className="p-3 bg-white/80 dark:bg-slate-900/60 rounded-xl border border-rose-200/70 dark:border-rose-900/50 space-y-1">
            <span className="font-bold text-rose-800 dark:text-rose-300 block">Prohibit: Vernissos sintètics de poliuretà brillant</span>
            <p className="text-[11px] text-rose-900/80 dark:text-rose-200/80">
              Creen una capa plàstica impermeable irrecuperable que ofega la fusta i trenca el caràcter artesà antic.
            </p>
          </div>

          <div className="p-3 bg-white/80 dark:bg-slate-900/60 rounded-xl border border-rose-200/70 dark:border-rose-900/50 space-y-1">
            <span className="font-bold text-rose-800 dark:text-rose-300 block">Prohibit: Polit extrem de ferratges a metall nu</span>
            <p className="text-[11px] text-rose-900/80 dark:text-rose-200/80">
              Treure la pàtina centenària del bronze o llautó fa semblar els ferratges comprats a una ferreteria moderna.
            </p>
          </div>
        </div>
      </div>

      {/* 8. ASSISTENT I CONSULTES DE TALLER */}
      {onOpenChatWithQuery && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-amber-500 shrink-0" />
            <div>
              <span className="font-bold text-slate-900 dark:text-white block">
                Tens dubtes sobre com aplicar un acabat o retirar un corc?
              </span>
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                L'assistent de taller t'orientarà sobre dosificacions, temps d'assecat i proves discretes.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChatWithQuery(`Com hauria d'aplicar el protocol de ${approach === 'conservation' ? 'conservació' : 'upcycling'} a aquest ${identificacion.tipologia} (${identificacion.nombre}) tenint en compte les seves patologies?`)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs"
          >
            Consultar al perit de taller
          </button>
        </div>
      )}
    </div>
  );
};
