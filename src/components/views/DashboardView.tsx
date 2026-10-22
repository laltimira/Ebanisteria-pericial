import React, { useState } from 'react';
import {
  TrendingUp,
  Radar,
  Boxes,
  Wrench,
  ShoppingBag,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Plus,
  ArrowRight,
  Clock,
  Euro,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Filter,
  Layers,
  BarChart3,
  Calendar,
  Radio
} from 'lucide-react';
import { InventoryItem, RadarOpportunity, WatchlistItem } from '../../types/crm.ts';
import { AppraisalDossier } from '../../types/peritaje.ts';
import { NavigationPath } from '../layout/AppLayout.tsx';
import { Language } from '../../i18n/translations.ts';

interface DashboardViewProps {
  evaluations: AppraisalDossier[];
  inventory: InventoryItem[];
  radarOpportunities: RadarOpportunity[];
  watchlist: WatchlistItem[];
  onNavigate: (path: NavigationPath) => void;
  onSelectEvaluation: (dossier: AppraisalDossier) => void;
  onEvaluateOpportunity: (op: RadarOpportunity) => void;
  onToggleWatchlist: (op: RadarOpportunity) => void;
  language: Language;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  evaluations,
  inventory,
  radarOpportunities,
  watchlist,
  onNavigate,
  onSelectEvaluation,
  onEvaluateOpportunity,
  onToggleWatchlist,
  language
}) => {
  // Aggregate KPIs
  const totalEvaluations = evaluations.length;
  const newRadarOpportunities = radarOpportunities.filter((o) => o.stage === 'nou').length;
  const highPotentialOpportunities = radarOpportunities.filter(
    (o) => (o.opportunityScore !== undefined && o.opportunityScore >= 75) || o.stage === 'alt_potencial'
  ).length;

  const totalInventoryPieces = inventory.length;
  const totalInvestedCapital = inventory.reduce((sum, item) => sum + (item.totalCost || item.acquisitionCost || 0), 0);
  const totalEstimatedValue = inventory.reduce(
    (sum, item) => sum + (item.targetSellingPrice || item.estimatedMarketValue || 0),
    0
  );
  const potentialProfit = Math.max(0, totalEstimatedValue - totalInvestedCapital);

  const piecesInRestoration = inventory.filter((item) => item.status === 'en_restauracio').length;
  const piecesForSale = inventory.filter((item) => item.status === 'publicat' || item.status === 'preparat').length;
  const piecesSold = inventory.filter((item) => item.status === 'venut').length;

  // Top Opportunities sorted by Opportunity Score
  const topOpportunities = [...radarOpportunities]
    .sort((a, b) => (b.opportunityScore || 0) - (a.opportunityScore || 0))
    .slice(0, 6);

  // Category breakdown
  const categoryCount: Record<string, number> = {};
  radarOpportunities.forEach((op) => {
    categoryCount[op.category] = (categoryCount[op.category] || 0) + 1;
  });
  const sortedCategories = Object.entries(categoryCount).sort((a, b) => b[1] - a[1]);

  // Style breakdown
  const styleCount: Record<string, number> = {};
  radarOpportunities.forEach((op) => {
    styleCount[op.style] = (styleCount[op.style] || 0) + 1;
  });
  const sortedStyles = Object.entries(styleCount).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Plataforma d'intel·ligència i valoració professional</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ebanista Pericial
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            Detecta, valora i troba oportunitats en mobles i objectes antics. Analitza marge d'inversió, costos de restauració i revenda amb evidència documental.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('avaluacions_nova')}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nova avaluació</span>
          </button>
          <button
            onClick={() => onNavigate('radar_oportunitats')}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl backdrop-blur-xs transition-colors flex items-center gap-2 border border-white/10"
          >
            <Radar className="w-4 h-4 text-emerald-400" />
            <span>Explorar el radar</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards - TailAdmin Style */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {/* KPI 1 */}
        <div
          onClick={() => onNavigate('avaluacions_historic')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs group"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Avaluacions
            </span>
            <span className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {totalEvaluations}
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center">
              Actives <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* KPI 2 */}
        <div
          onClick={() => onNavigate('radar_oportunitats')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs group"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Radar d'oportunitats
            </span>
            <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <Radar className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {radarOpportunities.length}
            </span>
            <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
              {highPotentialOpportunities} d'alt potencial
            </span>
          </div>
        </div>

        {/* KPI 3 */}
        <div
          onClick={() => onNavigate('inventari_totes')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs group"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Peces d'inventari
            </span>
            <span className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
              <Boxes className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {totalInventoryPieces}
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              {piecesForSale} en venda
            </span>
          </div>
        </div>

        {/* KPI 4 */}
        <div
          onClick={() => onNavigate('inventari_totes')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs group"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Valor d'inventari
            </span>
            <span className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
              <Euro className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {totalEstimatedValue.toLocaleString()} €
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              {totalInvestedCapital.toLocaleString()} € inv.
            </span>
          </div>
        </div>

        {/* KPI 5 */}
        <div
          onClick={() => onNavigate('inventari_totes')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs group col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Benefici potencial
            </span>
            <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              +{potentialProfit.toLocaleString()} €
            </span>
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded">
              +{totalInvestedCapital > 0 ? Math.round((potentialProfit / totalInvestedCapital) * 100) : 0}% ROI
            </span>
          </div>
        </div>
      </div>

      {/* TOP OPORTUNITATS DEL RADAR */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Top oportunitats de mercat
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 font-bold text-[10px]">
                Score &gt; 70
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Troballes amb major diferencial entre preu demanat i cotització estimada d'antiquari
            </p>
          </div>

          <button
            onClick={() => onNavigate('radar_oportunitats')}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 flex items-center gap-1"
          >
            <span>Veure totes ({radarOpportunities.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Opportunity Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topOpportunities.map((op) => (
            <div
              key={op.id}
              className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={op.imageUrl}
                    alt={op.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[10px] font-semibold backdrop-blur-xs">
                      {op.source}
                    </span>
                    {op.isPossibleMispricing && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-bold shadow-xs">
                        Mal preu detectat!
                      </span>
                    )}
                  </div>
                  <div className="absolute top-2 right-2">
                    <button
                      onClick={() => onToggleWatchlist(op)}
                      className="p-1.5 rounded-lg bg-slate-950/60 hover:bg-slate-950 text-white transition-colors"
                      title="Guardar a watchlist"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-amber-700 dark:text-amber-400 font-semibold text-[11px]">
                      {op.category} • {op.style}
                    </span>
                    <span className="font-mono text-slate-400 text-[11px]">{op.location}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-1">
                    {op.title}
                  </h3>

                  {/* Financials pill */}
                  <div className="grid grid-cols-3 gap-1 bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200/80 dark:border-slate-800 text-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Demanat</span>
                      <strong className="text-xs font-mono text-slate-900 dark:text-white">
                        {op.askingPrice} €
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Estimat</span>
                      <strong className="text-xs font-mono text-slate-700 dark:text-slate-300">
                        {op.isAnalyzed && op.probableValue !== undefined ? `${op.probableValue} €` : 'Pendent'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block">Marge net</span>
                      <strong className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                        {op.isAnalyzed && op.potentialNetMargin !== undefined ? `+${op.potentialNetMargin} €` : '—'}
                      </strong>
                    </div>
                  </div>

                  {/* Compact Dates Block (Normativa Pericial) */}
                  <div className="bg-white/80 dark:bg-slate-900/80 p-2 rounded-lg border border-slate-200/80 dark:border-slate-800 text-[10px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1 font-medium">
                        <Calendar className="w-2.5 h-2.5 text-emerald-600" />
                        <span>Publicat:</span>
                      </span>
                      {op.adPublishedDate ? (
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {op.adPublishedDate}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">«Data no disponible»</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1 font-medium">
                        <Clock className="w-2.5 h-2.5 text-amber-500" />
                        <span>Actualitzat:</span>
                      </span>
                      {op.adUpdatedDate ? (
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {op.adUpdatedDate}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">«Data no disponible»</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1 font-medium">
                        <Radio className="w-2.5 h-2.5 text-purple-500" />
                        <span>Detectat:</span>
                      </span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {op.detectedDate || op.discoveredDate || 'Data no disponible'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="p-3.5 pt-0 flex items-center justify-between gap-2 border-t border-slate-200/50 dark:border-slate-800/80 mt-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold text-xs font-mono">
                    {op.opportunityScore}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Score
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={op.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Obrir anunci"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => onEvaluateOpportunity(op)}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1"
                  >
                    <span>Avaluar</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Gràfics & Distribució de Mercat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gràfic 1: Oportunitats per Categoria */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-500" />
                <span>Oportunitats per categoria de peça</span>
              </h3>
              <p className="text-xs text-slate-400">Distribució dels actius detectats al mercat</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {sortedCategories.slice(0, 5).map(([cat, count]) => {
              const pct = Math.round((count / radarOpportunities.length) * 100) || 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{cat}</span>
                    <span className="font-mono text-slate-400">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gràfic 2: Oportunitats per Estil Històric */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-500" />
                <span>Distribució per estil històric</span>
              </h3>
              <p className="text-xs text-slate-400">Concentració de mercat per corrent artístic</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {sortedStyles.slice(0, 5).map(([style, count]) => {
              const pct = Math.round((count / radarOpportunities.length) * 100) || 0;
              return (
                <div key={style} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{style}</span>
                    <span className="font-mono text-slate-400">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Darreres avaluacions realitzades */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Històric d'avaluacions recents
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Expedients d'autenticitat, dictàmens pericials i càlcul de rendibilitat
            </p>
          </div>

          <button
            onClick={() => onNavigate('avaluacions_historic')}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 flex items-center gap-1"
          >
            <span>Tots els expedients ({evaluations.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {evaluations.slice(0, 4).map((dossier) => (
            <div
              key={dossier.id}
              onClick={() => onSelectEvaluation(dossier)}
              className="py-3 sm:py-3.5 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold text-xs">
                  {dossier.identificacion.confianzaPorcentaje}%
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {dossier.identificacion.nombre}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                    <span>{dossier.expedienteNumero}</span>
                    <span>•</span>
                    <span>{dossier.identificacion.estilo}</span>
                    <span>•</span>
                    <span>{dossier.fechaCreacion}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <span className="text-[10px] text-slate-400 block">Venda estimada</span>
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                    {dossier.analisisInversion?.precioVentaRealista || dossier.valoracionEconomica?.valorEstimadoAnticuario || 0} €
                  </span>
                </div>
                <div className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold flex items-center gap-1">
                  <span>Veure expedient</span>
                  <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
