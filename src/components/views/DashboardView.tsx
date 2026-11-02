import React from 'react';
import {
  Boxes,
  Wrench,
  Sparkles,
  Plus,
  ArrowRight,
  Clock,
  Euro,
  Receipt,
  ChevronRight,
  ShieldCheck,
  History,
  BookOpen,
  Users,
  CheckCircle2,
  Layers,
  ArrowUpRight,
  Hammer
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
  workshopName?: string;
  contactName?: string;
  accentColor?: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  evaluations,
  inventory,
  onNavigate,
  onSelectEvaluation,
  workshopName = 'Reviu Mobles',
  contactName,
  accentColor = 'amber'
}) => {
  // Aggregate Workshop & Furniture KPIs
  const totalFurniture = evaluations.length;

  // Calculate cumulative workshop hours across dossiers
  const totalWorkshopHours = evaluations.reduce((sum, d) => {
    const hours = d.technicalIntervention?.diagnosis?.totalEstimatedHours ?? 8;
    return sum + Number(hours);
  }, 0);

  // Calculate cumulative real recorded expenses
  const totalRealExpenses = evaluations.reduce((sum, d) => {
    const expenses = (d.realExpenses || []).reduce((s, e) => s + Number(e.amount || 0), 0);
    return sum + expenses;
  }, 0);

  // Cumulative estimated market value
  const totalEstimatedValue = evaluations.reduce((sum, d) => {
    const val =
      d.advertisingKit?.suggestedPrice ||
      d.analisisInversion?.precioVentaRealista ||
      d.valoracionEconomica?.valorEstimadoAnticuario ||
      0;
    return sum + Number(val);
  }, 0);

  // Pieces in workshop inventory
  const totalInventoryPieces = inventory.length;
  const piecesInRestoration = inventory.filter((item) => item.status === 'en_restauracio').length;
  const piecesForSale = inventory.filter((item) => item.status === 'publicat' || item.status === 'preparat').length;
  const piecesDone = inventory.filter((item) => (item.status as string) === 'venut').length;

  return (
    <div className="space-y-6">
      {/* Hero Workshop Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700/60">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-primary"></span>
            <span>Taller de restauració i diagnòstic</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Panell general de {workshopName || 'Reviu Mobles'}
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            {contactName ? `Benvingut/da ${contactName}. ` : ''}Gestió centralitzada de peces, diagnòstics tècnics de 5 passos, hores de taller i viabilitat econòmica orientada a particulars.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('avaluacions_nova')}
            className="px-4 py-2.5 bg-accent-primary hover:bg-accent-hover text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Nou moble o projecte</span>
          </button>
          <button
            onClick={() => onNavigate('avaluacions_historic')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <History className="w-4 h-4 text-slate-400" />
            <span>Els meus mobles</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards - Neutral greyscale with micro color indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {/* KPI 1: Mobles registrats */}
        <div
          onClick={() => onNavigate('avaluacions_historic')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Mobles registrats
            </span>
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {totalFurniture}
            </span>
            <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>En actiu</span>
            </span>
          </div>
        </div>

        {/* KPI 2: Hores de taller estimades */}
        <div
          onClick={() => onNavigate('avaluacions_historic')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Hores de taller
            </span>
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              <Clock className="w-4 h-4 text-slate-500" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {Math.round(totalWorkshopHours)} h
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              Diagnòstics
            </span>
          </div>
        </div>

        {/* KPI 3: Despeses reals de materials */}
        <div
          onClick={() => onNavigate('avaluacions_historic')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Despeses reals
            </span>
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              <Receipt className="w-4 h-4 text-slate-500" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {totalRealExpenses.toLocaleString()} €
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              Materials reals
            </span>
          </div>
        </div>

        {/* KPI 4: Peces al taller (Inventari) */}
        <div
          onClick={() => onNavigate('inventari_totes')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Peces al taller
            </span>
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              <Boxes className="w-4 h-4 text-slate-500" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {totalInventoryPieces}
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              {piecesInRestoration} en taller
            </span>
          </div>
        </div>

        {/* KPI 5: Valor estimat de venda */}
        <div
          onClick={() => onNavigate('avaluacions_historic')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Valor estimat
            </span>
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              <Euro className="w-4 h-4 text-slate-500" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {totalEstimatedValue.toLocaleString()} €
            </span>
            <span className="text-[11px] text-slate-500 font-medium flex items-center gap-0.5">
              <span>Mercat</span>
              <ArrowUpRight className="w-3 h-3 text-slate-400" />
            </span>
          </div>
        </div>
      </div>

      {/* Darrers mobles i projectes (5-Step Technical Dossiers) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Els teus mobles i projectes recents
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-[11px]">
                {evaluations.length} projectes
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Dossier tècnic estructurat de 5 passos: identificació, peces, diagnòstic, viabilitat i venda.
            </p>
          </div>

          <button
            onClick={() => onNavigate('avaluacions_historic')}
            className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>Tots els mobles ({evaluations.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {evaluations.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Encara no has registrat cap moble
            </p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Inicia un projecte complet amb fotos, identificació d'estils i pautes de restauració de taller.
            </p>
            <button
              onClick={() => onNavigate('avaluacions_nova')}
              className="px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Registrar el primer moble
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {evaluations.slice(0, 5).map((dossier) => {
              const estimatedHours = dossier.technicalIntervention?.diagnosis?.totalEstimatedHours ?? 8;
              const previewImg =
                dossier.clientMetadata?.mediaList?.[0]?.url ||
                (dossier as any).previewImage ||
                (dossier as any).imageUrl;

              return (
                <div
                  key={dossier.id}
                  onClick={() => onSelectEvaluation(dossier)}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2.5 rounded-xl transition-colors group"
                >
                  <div className="flex items-center gap-3.5">
                    {previewImg ? (
                      <img
                        src={previewImg}
                        alt={dossier.identificacion.nombre}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
                        {dossier.identificacion.confianzaPorcentaje || 85}%
                      </div>
                    )}

                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors">
                          {dossier.identificacion.nombre}
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {dossier.expedienteNumero}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>{dossier.identificacion.estilo}</span>
                        <span>•</span>
                        <span>{dossier.identificacion.periodoEstimado || 'Època estimada'}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-mono text-[11px]">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{estimatedHours} h de taller</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-15 sm:pl-0">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Venda estimada</span>
                      <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                        {dossier.advertisingKit?.suggestedPrice ||
                          dossier.analisisInversion?.precioVentaRealista ||
                          dossier.valoracionEconomica?.valorEstimadoAnticuario ||
                          0}{' '}
                        €
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvaluation(dossier);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Obrir dossier</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Seccions del taller i accessos ràpids */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: El meu taller i inventari */}
        <div
          onClick={() => onNavigate('inventari_totes')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <Boxes className="w-4 h-4" />
              </span>
              <span className="text-xs font-mono text-slate-400">{inventory.length} peces</span>
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              El meu taller
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Control d'estoc de mobles adquirits, peces en curs de restauració i unitats preparades per a la venda.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Gestionar inventari</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
        </div>

        {/* Card 2: Agenda i proveïdors */}
        <div
          onClick={() => onNavigate('crm_contactes')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <Users className="w-4 h-4" />
              </span>
              <span className="text-xs font-mono text-slate-400">Directori</span>
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Agenda i proveïdors
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Contactes de confiança i proveïdors especialitzats: fusters, ebenistes, tapissers, serrallers i acabats.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Consultar contactes</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
        </div>

        {/* Card 3: Guia d'estils i fustes */}
        <div
          onClick={() => onNavigate('coneixement_estils')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between space-y-4 md:col-span-2 lg:col-span-1"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <BookOpen className="w-4 h-4" />
              </span>
              <span className="text-xs font-mono text-slate-400">Manual</span>
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Guia d'estils i fustes
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Biblioteca visual d'èpoques, tipologies constructives, característiques de les fustes i fonts verificades.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Explorar la biblioteca</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
        </div>
      </div>
    </div>
  );
};
