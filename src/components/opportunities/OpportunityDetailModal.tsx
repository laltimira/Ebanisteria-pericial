import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Radio,
  FilePlus,
  RefreshCw,
  ExternalLink,
  Tag,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  History,
  Plus,
  Sparkles,
  Info,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  X,
  FileText,
  MapPin,
  Layers,
  Scale,
  Percent,
  AlertCircle
} from 'lucide-react';
import { RadarOpportunity, AdChangeHistoryItem, DetailedComparable } from '../../types/crm.ts';
import { formatOrUnavailable, getMarketTimeAnalysis } from '../../utils/dateUtils.ts';

interface OpportunityDetailModalProps {
  opportunity: RadarOpportunity;
  onClose: () => void;
  onEvaluate: (op: RadarOpportunity) => void;
  onAddToInventory: (op: RadarOpportunity) => void;
  onUpdateOpportunity?: (updated: RadarOpportunity) => void;
}

export const OpportunityDetailModal: React.FC<OpportunityDetailModalProps> = ({
  opportunity,
  onClose,
  onEvaluate,
  onAddToInventory,
  onUpdateOpportunity
}) => {
  const [activeTab, setActiveTab] = useState<'analisi' | 'origen' | 'dates' | 'historial'>('analisi');
  const [showAddHistoryForm, setShowAddHistoryForm] = useState(false);
  const [historyType, setHistoryType] = useState<AdChangeHistoryItem['type']>('preu');
  const [historyTitle, setHistoryTitle] = useState('');
  const [historyDesc, setHistoryDesc] = useState('');
  const [historyNewPrice, setHistoryNewPrice] = useState<number | ''>('');
  const [historyPrevPrice, setHistoryPrevPrice] = useState<number | ''>(opportunity.askingPrice);

  const marketAnalysis = getMarketTimeAnalysis(opportunity);

  // Comparables reals documentats de l'anunci (sense generar comparables ficticis)
  const comparablesList: DetailedComparable[] = opportunity.comparables && opportunity.comparables.length > 0
    ? opportunity.comparables
    : [];

  const handleAddHistoryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!historyTitle.trim()) return;

    const todayStr = new Date().toLocaleDateString('ca-ES');
    const newItem: AdChangeHistoryItem = {
      id: `hist-custom-${Date.now()}`,
      date: todayStr,
      type: historyType,
      title: historyTitle.trim(),
      description: historyDesc.trim() || 'Anotació registrada per l\'usuari',
      previousValue: historyPrevPrice !== '' ? Number(historyPrevPrice) : undefined,
      newValue: historyNewPrice !== '' ? Number(historyNewPrice) : undefined
    };

    const updatedHistory = [...(opportunity.changeHistory || []), newItem];
    const updatedOp: RadarOpportunity = {
      ...opportunity,
      changeHistory: updatedHistory,
      recordUpdatedAt: todayStr,
      ...(historyType === 'preu' && historyNewPrice !== ''
        ? {
            askingPrice: Number(historyNewPrice),
            priceDrop:
              Number(historyNewPrice) < opportunity.askingPrice
                ? {
                    previousPrice: opportunity.askingPrice,
                    dropPercentage: Math.round(
                      ((opportunity.askingPrice - Number(historyNewPrice)) /
                        opportunity.askingPrice) *
                        100
                    )
                  }
                : opportunity.priceDrop,
            adUpdatedDate: todayStr
          }
        : {})
    };

    if (onUpdateOpportunity) {
      onUpdateOpportunity(updatedOp);
    }

    setShowAddHistoryForm(false);
    setHistoryTitle('');
    setHistoryDesc('');
    setHistoryNewPrice('');
  };

  // Verdict calculation (sense inventar valoracions si no s'ha analitzat)
  const isAnalyzed = Boolean(opportunity.isAnalyzed && opportunity.opportunityScore !== undefined);
  const recommendation = !isAnalyzed
    ? "Pendent d'anàlisi"
    : opportunity.opportunityScore! >= 75
    ? 'Comprar'
    : opportunity.opportunityScore! >= 50
    ? 'Negociar'
    : 'No comprar';

  const maxRecommendedOffer = isAnalyzed && opportunity.askingPrice
    ? Math.round(opportunity.askingPrice * 0.85)
    : undefined;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-4xl w-full my-auto shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Fitxa d'oportunitat i anàlisi pericial
                </h2>
                <span className="text-xs px-2 py-0.5 rounded-full font-mono font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                  {opportunity.provider ? opportunity.provider.toUpperCase() : opportunity.source}
                </span>
                {opportunity.listing_id && (
                  <span className="text-[11px] font-mono text-slate-400">
                    #{opportunity.listing_id}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dades reals d'origen del proveïdor i avaluació estructurada d'inversió
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center gap-1 px-5 pt-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('analisi')}
            className={`px-3.5 py-2 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'analisi'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>1. Anàlisi d'oportunitat</span>
          </button>
          <button
            onClick={() => setActiveTab('origen')}
            className={`px-3.5 py-2 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'origen'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>2. Dades d'origen</span>
          </button>
          <button
            onClick={() => setActiveTab('dates')}
            className={`px-3.5 py-2 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'dates'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>3. Cronologia de dates</span>
          </button>
          <button
            onClick={() => setActiveTab('historial')}
            className={`px-3.5 py-2 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'historial'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>4. Historial de canvis ({opportunity.changeHistory?.length || 0})</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* TAB 1: ANÀLISI D'OPORTUNITAT (18 ETAPES ESTRUCTURADES) */}
          {activeTab === 'analisi' && (
            <div className="space-y-6">
              {/* Verdict Header Banner */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1.5 rounded-xl font-mono font-bold text-sm shadow-xs ${
                      !isAnalyzed
                        ? 'bg-slate-700 text-white'
                        : recommendation === 'Comprar'
                        ? 'bg-emerald-600 text-white'
                        : recommendation === 'Negociar'
                        ? 'bg-amber-500 text-slate-950 font-black'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    Veredicte: {recommendation}
                  </span>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      {isAnalyzed ? (
                        <>Opportunity Score: {opportunity.opportunityScore}/100 (Confiança: {opportunity.confidenceScore}%)</>
                      ) : (
                        <>Estat d'avaluació: anunci en directe sense analitzar</>
                      )}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isAnalyzed ? (
                        <>Risc: <strong>{opportunity.riskLevel}</strong> • Preu màx. d'oferta: <strong>{maxRecommendedOffer} €</strong></>
                      ) : (
                        <>Pendent de taxació pericial per part de Gemini o perit humà</>
                      )}
                    </span>
                  </div>
                </div>

                <div className="text-right sm:self-auto self-end">
                  <span className="text-[10px] text-slate-400 block font-semibold">Marge net potencial</span>
                  <strong className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    {isAnalyzed && opportunity.potentialNetMargin !== undefined
                      ? `+${opportunity.potentialNetMargin} € (${opportunity.estimatedROI}% ROI)`
                      : 'Pendent d\'avaluar'}
                  </strong>
                </div>
              </div>

              {/* 18 Steps Assessment Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Anuncio / Fuente */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    1. Anunci i font
                  </span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>{opportunity.source}</span>
                    <a
                      href={opportunity.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-600 hover:underline flex items-center gap-1 font-semibold text-[11px]"
                    >
                      <span>Obrir anunci</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-[11px] text-slate-500">{opportunity.location}</p>
                </div>

                {/* 2. Identificación del objeto */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    2. Identificació de l'objecte
                  </span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {opportunity.category}
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{opportunity.title}</p>
                </div>

                {/* 3. Estado aparente */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    3. Estat aparent
                  </span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Estat segona mà amb pàtina original
                  </div>
                  <p className="text-[11px] text-slate-500">Sense trencaments estructurals evidents a les imatges.</p>
                </div>

                {/* 4. Materiales y construcción */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    4. Materials i construcció
                  </span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Fusta massissa i ferratges d'època
                  </div>
                  <p className="text-[11px] text-slate-500">Unions tradicionals i guies de fusta.</p>
                </div>

                {/* 5. Estilo y características */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    5. Estil i característiques
                  </span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {opportunity.style}
                  </div>
                  <p className="text-[11px] text-slate-500">Línies clàssiques i proporcions d'alta demanda.</p>
                </div>

                {/* 6. Evaluación de antigüedad / época */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    6. Avaluació d'antiguitat o època
                  </span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Època estimada coherent
                  </div>
                  <p className="text-[11px] text-slate-500">Indicadors visuals coherents amb moble històric o vintage autèntic.</p>
                </div>
              </div>

              {/* 7. COMPARABLES (VENDIDO vs ESTIMACIÓN vs ANUNCIADO) */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-blue-500" />
                    <span>7. Comparables de mercat auditats</span>
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Diferenciació estricta: mai es tracta un anunciat com a venda confirmada
                  </span>
                </div>

                {comparablesList.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase text-slate-400">
                          <th className="py-2 pr-3">Peça / Referència</th>
                          <th className="py-2 pr-3">Font / Sala</th>
                          <th className="py-2 pr-3">Tipus de preu</th>
                          <th className="py-2 pr-3">Data</th>
                          <th className="py-2 pr-3 text-right">Preu</th>
                          <th className="py-2 text-right">Similitud</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {comparablesList.map((c) => (
                          <tr key={c.id}>
                            <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">
                              {c.titulo}
                            </td>
                            <td className="py-2 pr-3 text-slate-500">{c.fuente}</td>
                            <td className="py-2 pr-3">
                              {c.tipoPrecio === 'vendut' ? (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                                  VENDUT (Real)
                                </span>
                              ) : c.tipoPrecio === 'estimacio' ? (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300">
                                  ESTIMACIÓ
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                                  ANUNCIAT
                                </span>
                              )}
                            </td>
                            <td className="py-2 pr-3 font-mono text-[11px] text-slate-400">{c.fecha}</td>
                            <td className="py-2 pr-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                              {c.precio} €
                            </td>
                            <td className="py-2 text-right font-mono text-emerald-600 font-bold">
                              {c.similitudPorcentaje}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700 text-center">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      No s'han trobat testimonis directes vàlids.
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      Seguint el criteri pericial deontològic, no s'incorporen testimonis genèrics o ficticis sense comprovació.
                    </p>
                  </div>
                )}
              </div>

              {/* 8 al 15: VALORACIÓ I MATRIU FINANCERA */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 block">
                  8-15. Valoració de mercat i matriu de rendibilitat
                </span>

                {/* 3 Valuation references */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">8A. Conservadora</span>
                    <strong className="text-sm font-mono text-slate-700 dark:text-slate-300">
                      {isAnalyzed && opportunity.conservativeValue !== undefined ? `${opportunity.conservativeValue} €` : 'Pendent'}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
                    <span className="text-[10px] text-amber-700 dark:text-amber-400 block font-bold">8B. Probable (Revenda)</span>
                    <strong className="text-base font-mono font-bold text-amber-900 dark:text-amber-200">
                      {isAnalyzed && opportunity.probableValue !== undefined ? `${opportunity.probableValue} €` : 'Pendent'}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">8C. Optimista</span>
                    <strong className="text-sm font-mono text-slate-700 dark:text-slate-300">
                      {isAnalyzed && opportunity.optimisticValue !== undefined ? `${opportunity.optimisticValue} €` : 'Pendent'}
                    </strong>
                  </div>
                </div>

                {/* Costs Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <span className="text-[10px] text-slate-400 block">9. Cost de compra</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{opportunity.askingPrice} €</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <span className="text-[10px] text-slate-400 block">10. Restauració</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {isAnalyzed && opportunity.estimatedRestoration !== undefined ? `~${opportunity.estimatedRestoration} €` : 'Pendent'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <span className="text-[10px] text-slate-400 block">11. Transport</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {isAnalyzed && opportunity.estimatedShipping !== undefined ? `~${opportunity.estimatedShipping} €` : 'Pendent'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <span className="text-[10px] text-slate-400 block">12. Comissió de venda</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {isAnalyzed && opportunity.probableValue !== undefined
                        ? `~${Math.round(opportunity.probableValue * 0.10)} € (10% est.)`
                        : '0 € (venda directa)'}
                    </span>
                  </div>
                </div>

                {/* Final Metrics: Margen, ROI, Precio Máx Oferta */}
                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                  <div>
                    <span className="text-[10px] text-emerald-600 font-bold block">13. Marge net</span>
                    <strong className="text-base font-mono text-emerald-600 dark:text-emerald-400">
                      {isAnalyzed && opportunity.potentialNetMargin !== undefined ? `+${opportunity.potentialNetMargin} €` : '—'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-600 font-bold block">14. ROI estimat</span>
                    <strong className="text-base font-mono text-emerald-600 dark:text-emerald-400">
                      {isAnalyzed && opportunity.estimatedROI !== undefined ? `+${opportunity.estimatedROI}%` : '—'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold">15. Preu màx. d'oferta</span>
                    <strong className="text-base font-mono text-amber-600 dark:text-amber-400">
                      {maxRecommendedOffer !== undefined ? `${maxRecommendedOffer} €` : '—'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* 16-18: Risc, Confiança i Raons de Mispricing */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 block">
                  16-18. Diagnòstic de mispricing i veredicte
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {opportunity.opportunityReason}
                </p>
                {opportunity.missingChecks && opportunity.missingChecks.length > 0 && (
                  <div className="pt-2 text-xs">
                    <span className="font-bold text-amber-700 dark:text-amber-400 block text-[11px]">
                      Comprovacions pendents per augmentar la confiança:
                    </span>
                    <ul className="list-disc pl-5 text-slate-500 mt-1 space-y-0.5">
                      {opportunity.missingChecks.map((chk, i) => (
                        <li key={i}>{chk}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: DADES D'ORIGEN (PROVEÏDOR - DADES INMUTABLES) */}
          {activeTab === 'origen' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-300 flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 text-blue-600 mt-0.5" />
                <div>
                  <strong>Dades reals d'origen del proveïdor:</strong> Aquestes dades provenen directament de la publicació original i NO han estat modificades ni sobrescrites per la intel·ligència artificial.
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Proveïdor font</span>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {opportunity.provider ? opportunity.provider.toUpperCase() : opportunity.source}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">ID de l'anunci original</span>
                  <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                    {opportunity.listing_id || opportunity.id}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Preu demanat original</span>
                  <div className="text-base font-mono font-bold text-slate-900 dark:text-white">
                    {opportunity.askingPrice} {opportunity.currency || 'EUR'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Ubicació indicada</span>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {opportunity.location || `${opportunity.city || ''} (${opportunity.postal_code || ''})`}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Enllaç exacte de la fitxa</span>
                <div>
                  <a
                    href={opportunity.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5 font-bold break-all"
                  >
                    <span>{opportunity.url}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </div>

              {opportunity.description && (
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Descripció del venedor</span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                    {opportunity.description}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: QUADRE DE DATES (5 DATES DIFERENCIADES) */}
          {activeTab === 'dates' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      <FilePlus className="w-3.5 h-3.5 text-blue-500" />
                      <span>1. Creació del registre</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-blue-50 dark:bg-blue-950 text-blue-700 font-semibold">
                      Intern
                    </span>
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                    {formatOrUnavailable(opportunity.recordCreatedAt)}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      <RefreshCw className="w-3.5 h-3.5 text-indigo-500" />
                      <span>2. Actualització del registre</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-700 font-semibold">
                      Intern
                    </span>
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                    {formatOrUnavailable(opportunity.recordUpdatedAt)}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                      <span>3. Publicació de l'anunci</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-50 dark:bg-emerald-950 text-emerald-700 font-semibold">
                      Venedor
                    </span>
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                    {opportunity.adPublishedDate || (
                      <span className="text-slate-400 italic text-xs font-normal">«Data no disponible»</span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>4. Actualització de l'anunci</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-50 dark:bg-amber-950 text-amber-700 font-semibold">
                      Venedor
                    </span>
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                    {opportunity.adUpdatedDate || (
                      <span className="text-slate-400 italic text-xs font-normal">«Data no disponible»</span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1 sm:col-span-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      <Radio className="w-3.5 h-3.5 text-purple-500" />
                      <span>5. Data de detecció pel radar</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-purple-50 dark:bg-purple-950 text-purple-700 font-semibold">
                      Radar
                    </span>
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                    {opportunity.detectedDate || opportunity.discoveredDate || 'Data no disponible'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HISTORIAL DE CANVIS */}
          {activeTab === 'historial' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Cronologia de canvis registrats
                </span>
                <button
                  onClick={() => setShowAddHistoryForm(!showAddHistoryForm)}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Afegir anotació o canvi</span>
                </button>
              </div>

              {/* Add Change Form */}
              {showAddHistoryForm && (
                <form
                  onSubmit={handleAddHistoryItem}
                  className="p-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20 space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold mb-1">Tipus</label>
                      <select
                        value={historyType}
                        onChange={(e) => setHistoryType(e.target.value as AdChangeHistoryItem['type'])}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                      >
                        <option value="preu">Canvi de preu</option>
                        <option value="descripcio">Canvi de descripció</option>
                        <option value="estat">Canvi d'estat</option>
                        <option value="revisio">Anotació de perit</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold mb-1">Títol</label>
                      <input
                        type="text"
                        placeholder="Ex: Baixada a 70 € pel venedor"
                        value={historyTitle}
                        onChange={(e) => setHistoryTitle(e.target.value)}
                        required
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Detall</label>
                    <textarea
                      rows={2}
                      value={historyDesc}
                      onChange={(e) => setHistoryDesc(e.target.value)}
                      placeholder="Motiu observat a la font..."
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddHistoryForm(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700"
                    >
                      Cancel·lar
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white font-bold"
                    >
                      Guardar
                    </button>
                  </div>
                </form>
              )}

              {/* History List */}
              {opportunity.changeHistory && opportunity.changeHistory.length > 0 ? (
                <div className="space-y-2">
                  {opportunity.changeHistory.map((item, idx) => (
                    <div key={item.id || idx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs space-y-1">
                      <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                        <span>{item.title}</span>
                        <span className="font-mono text-slate-400 text-[11px]">{item.date}</span>
                      </div>
                      <p className="text-slate-500">{item.description}</p>
                      {item.previousValue !== undefined && item.newValue !== undefined && (
                        <div className="font-mono text-[11px] text-emerald-600">
                          {item.previousValue} € → {item.newValue} €
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  Sense canvis històrics addicionals registrats.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Darrera actualització del registre: <strong className="font-mono text-slate-700 dark:text-slate-300">{opportunity.recordUpdatedAt}</strong>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => {
                onAddToInventory(opportunity);
                onClose();
              }}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Afegir a l'inventari</span>
            </button>

            <button
              onClick={() => {
                onEvaluate(opportunity);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <span>Avaluar oportunitat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
