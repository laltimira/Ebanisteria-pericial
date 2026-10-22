import React, { useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  Radar,
  Wrench,
  Package,
  ShoppingBag,
  Users,
  BookOpen,
  Settings,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Search,
  Moon,
  Sun,
  Plus,
  Bookmark,
  TrendingDown,
  History,
  FileText,
  Boxes,
  Truck,
  Sparkles,
  ShieldCheck,
  Armchair,
  Layers,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../../i18n/translations.ts';

export type NavigationPath =
  | 'dashboard'
  | 'avaluacions_nova'
  | 'avaluacions_historic'
  | 'avaluacions_watchlist'
  | 'avaluacions_fitxa'
  | 'radar_oportunitats'
  | 'radar_novetats'
  | 'radar_baixades'
  | 'radar_cerques'
  | 'radar_wallapop'
  | 'restauracio_plans'
  | 'restauracio_encurs'
  | 'restauracio_materials'
  | 'restauracio_costos'
  | 'inventari_totes'
  | 'inventari_comprades'
  | 'inventari_restauracio'
  | 'inventari_venda'
  | 'inventari_venudes'
  | 'venda_anuncis'
  | 'venda_generador'
  | 'venda_canals'
  | 'venda_calculadora_enviament'
  | 'crm_contactes'
  | 'crm_kanban'
  | 'crm_activitat'
  | 'coneixement_estils'
  | 'coneixement_materials'
  | 'coneixement_fonts'
  | 'configuracio';

interface AppLayoutProps {
  currentPath: NavigationPath;
  onNavigate: (path: NavigationPath) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onNewEvaluation: () => void;
  radarCount: number;
  inventoryCount: number;
  evaluationSource?: 'historic' | 'nova';
  activeEvaluationLabel?: string;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentPath,
  onNavigate,
  language,
  onLanguageChange,
  darkMode,
  onToggleDarkMode,
  onNewEvaluation,
  radarCount,
  inventoryCount,
  evaluationSource = 'historic',
  activeEvaluationLabel,
  children
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    avaluacions: true,
    radar: true,
    restauracio: false,
    inventari: false,
    venda: false,
    crm: false,
    coneixement: false
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const getBreadcrumbTitle = (path: NavigationPath): string => {
    if (path === 'avaluacions_fitxa') {
      if (evaluationSource === 'historic') {
        return activeEvaluationLabel
          ? `Avaluacions > Històric d'anàlisis > ${activeEvaluationLabel}`
          : `Avaluacions > Històric d'anàlisis > Fitxa pericial`;
      }
      return activeEvaluationLabel
        ? `Avaluacions > Nova avaluació > ${activeEvaluationLabel}`
        : `Avaluacions > Nova avaluació`;
    }

    const titles: Record<NavigationPath, string> = {
      dashboard: 'Dashboard',
      avaluacions_nova: 'Avaluacions > Nova avaluació',
      avaluacions_historic: 'Avaluacions > Històric d\'anàlisis',
      avaluacions_watchlist: 'Avaluacions > Watchlist',
      avaluacions_fitxa: 'Avaluacions > Fitxa pericial',
      radar_oportunitats: 'Radar de mercat > Oportunitats',
      radar_novetats: 'Radar de mercat > Novetats',
      radar_baixades: 'Radar de mercat > Baixades de preu',
      radar_cerques: 'Radar de mercat > Cerques guardades',
      radar_wallapop: 'Radar de mercat > Buscador multiproveïdor',
      restauracio_plans: 'Restauració > Plans pas a pas',
      restauracio_encurs: 'Restauració > Peces en curs',
      restauracio_materials: 'Restauració > Base de materials',
      restauracio_costos: 'Restauració > Anàlisi de costos',
      inventari_totes: 'Inventari > Totes les peces',
      inventari_comprades: 'Inventari > Comprades',
      inventari_restauracio: 'Inventari > En restauració',
      inventari_venda: 'Inventari > A la venda',
      inventari_venudes: 'Inventari > Venudes',
      venda_anuncis: 'Venda > Anuncis publicats',
      venda_generador: 'Venda > Generador multicanal d\'anuncis',
      venda_canals: 'Venda > Recomanador de canals',
      venda_calculadora_enviament: 'Venda > Calculadora d\'enviament',
      crm_contactes: 'CRM > Contactes i clients',
      crm_kanban: 'CRM > Pipeline Kanban',
      crm_activitat: 'CRM > Registre d\'activitat',
      coneixement_estils: 'Coneixement > Biblioteca visual d\'estils',
      coneixement_materials: 'Coneixement > Materials i construcció',
      coneixement_fonts: 'Coneixement > Fonts i referències',
      configuracio: 'Configuració'
    };
    return titles[path] || 'Ebanista Pericial';
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-[#EEF2F6] text-slate-900'} flex`}>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* TailAdmin-Inspired Modern Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 ${
          isCollapsed ? 'lg:w-20' : 'lg:w-64'
        } w-64 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80'
        } border-r flex flex-col transition-all duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        {isCollapsed ? (
          <div className="p-4 border-b border-slate-200/60 dark:border-slate-800/80 flex flex-col items-center gap-2">
            <div
              onClick={() => {
                onNavigate('dashboard');
                setSidebarOpen(false);
              }}
              className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold shadow-xs cursor-pointer group relative hover:bg-black transition-colors"
              title="Dashboard"
            >
              <Armchair className="w-5 h-5" />
              <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                Dashboard
              </div>
            </div>
            <button
              onClick={toggleCollapse}
              className="hidden lg:flex p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              title="Expandir menú lateral"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="p-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
            <div
              onClick={() => {
                onNavigate('dashboard');
                setSidebarOpen(false);
              }}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-bold shadow-xs">
                <Armchair className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold tracking-tight block text-slate-900 dark:text-white">
                  EBANISTA PERICIAL
                </span>
                <span className="text-[10px] text-slate-400 font-medium tracking-wide">
                  Intel·ligència i CRM d'antiguitats
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={toggleCollapse}
                className="hidden lg:flex p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title="Col·lapsar menú lateral"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 lg:hidden cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Sidebar Nav Items */}
        {isCollapsed ? (
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin text-xs">
            {[
              { path: 'dashboard' as NavigationPath, icon: LayoutDashboard, label: 'Dashboard', active: currentPath === 'dashboard' },
              { path: 'avaluacions_historic' as NavigationPath, icon: Compass, label: 'Avaluacions i expedients', active: currentPath.startsWith('avaluacions') },
              { path: 'radar_oportunitats' as NavigationPath, icon: Radar, label: `Radar de mercat (${radarCount})`, active: currentPath.startsWith('radar') },
              { path: 'inventari_totes' as NavigationPath, icon: Boxes, label: `Inventari (${inventoryCount})`, active: currentPath.startsWith('inventari') },
              { path: 'restauracio_plans' as NavigationPath, icon: Wrench, label: 'Taller de restauració', active: currentPath.startsWith('restauracio') },
              { path: 'venda_anuncis' as NavigationPath, icon: ShoppingBag, label: 'Venda i canals', active: currentPath.startsWith('venda') },
              { path: 'crm_contactes' as NavigationPath, icon: Users, label: 'CRM i clients', active: currentPath.startsWith('crm') },
              { path: 'coneixement_estils' as NavigationPath, icon: BookOpen, label: 'Biblioteca d\'estils i coneixement', active: currentPath.startsWith('coneixement') },
              { path: 'configuracio' as NavigationPath, icon: Settings, label: 'Configuració', active: currentPath === 'configuracio' }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    onNavigate(item.path);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-center p-3 rounded-xl transition-all relative group cursor-pointer ${
                    item.active
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={item.label}
                >
                  <Icon className="w-5 h-5" />
                  <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                    {item.label}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin text-xs">
          {/* DASHBOARD */}
          <button
            onClick={() => {
              onNavigate('dashboard');
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium transition-all ${
              currentPath === 'dashboard'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          {/* AVALUACIONS */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('avaluacions')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <span>Avaluacions</span>
              {expandedSections.avaluacions ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {expandedSections.avaluacions && (
              <div className="space-y-0.5 pl-2 pt-1">
                <button
                  onClick={() => {
                    onNavigate('avaluacions_nova');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'avaluacions_nova' || (currentPath === 'avaluacions_fitxa' && evaluationSource === 'nova')
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 text-slate-400" />
                  <span>Nova avaluació</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('avaluacions_historic');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'avaluacions_historic' || (currentPath === 'avaluacions_fitxa' && evaluationSource !== 'nova')
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Històric d'anàlisis</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('avaluacions_watchlist');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'avaluacions_watchlist'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Watchlist</span>
                </button>
              </div>
            )}
          </div>

          {/* RADAR DE MERCAT */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('radar')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <div className="flex items-center gap-1.5">
                <span>Radar de mercat</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              {expandedSections.radar ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {expandedSections.radar && (
              <div className="space-y-0.5 pl-2 pt-1">
                <button
                  onClick={() => {
                    onNavigate('radar_oportunitats');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'radar_oportunitats'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Radar className="w-3.5 h-3.5" />
                    <span>Oportunitats</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                    {radarCount}
                  </span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('radar_novetats');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'radar_novetats'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Novetats recents</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('radar_baixades');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'radar_baixades'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                  <span>Baixades de preu</span>
                </button>
              </div>
            )}
          </div>

          {/* INVENTARI */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('inventari')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <span>Inventari</span>
              {expandedSections.inventari ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {expandedSections.inventari && (
              <div className="space-y-0.5 pl-2 pt-1">
                <button
                  onClick={() => {
                    onNavigate('inventari_totes');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'inventari_totes'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Boxes className="w-3.5 h-3.5" />
                    <span>Totes les peces</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">({inventoryCount})</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('inventari_restauracio');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'inventari_restauracio'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>En restauració</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('inventari_venda');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'inventari_venda'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-emerald-500" />
                  <span>A la venda</span>
                </button>
              </div>
            )}
          </div>

          {/* RESTAURACIÓ */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('restauracio')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <span>Restauració</span>
              {expandedSections.restauracio ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {expandedSections.restauracio && (
              <div className="space-y-0.5 pl-2 pt-1">
                <button
                  onClick={() => {
                    onNavigate('restauracio_plans');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'restauracio_plans'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Plans pas a pas (1-8)</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('restauracio_materials');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'restauracio_materials'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Base de materials</span>
                </button>
              </div>
            )}
          </div>

          {/* VENDA */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('venda')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <span>Venda</span>
              {expandedSections.venda ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {expandedSections.venda && (
              <div className="space-y-0.5 pl-2 pt-1">
                <button
                  onClick={() => {
                    onNavigate('venda_generador');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'venda_generador'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-slate-400" />
                  <span>Generador d'anuncis</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('venda_calculadora_enviament');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'venda_calculadora_enviament'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Calculadora d'enviament</span>
                </button>
              </div>
            )}
          </div>

          {/* CRM */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('crm')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <span>CRM i clients</span>
              {expandedSections.crm ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {expandedSections.crm && (
              <div className="space-y-0.5 pl-2 pt-1">
                <button
                  onClick={() => {
                    onNavigate('crm_kanban');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'crm_kanban'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Pipeline Kanban</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('crm_contactes');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'crm_contactes'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Fitxes de contacte</span>
                </button>
              </div>
            )}
          </div>

          {/* CONEIXEMENT */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('coneixement')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <span>Coneixement</span>
              {expandedSections.coneixement ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {expandedSections.coneixement && (
              <div className="space-y-0.5 pl-2 pt-1">
                <button
                  onClick={() => {
                    onNavigate('coneixement_estils');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'coneixement_estils'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  <span>Biblioteca visual d'estils</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('coneixement_fonts');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'coneixement_fonts'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Fonts i referències</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate('coneixement_materials');
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                    currentPath === 'coneixement_materials'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Tecnologia i construcció</span>
                </button>
              </div>
            )}
          </div>

          {/* CONFIGURACIÓ */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
            <button
              onClick={() => {
                onNavigate('configuracio');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${
                currentPath === 'configuracio'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Configuració</span>
            </button>
          </div>
        </div>
      )}

        {/* User Mini Profile */}
        {isCollapsed ? (
          <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col items-center justify-center">
            <div
              className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-bold text-xs relative group cursor-pointer shadow-xs"
              title="Ebanista Pericial Pro"
            >
              EP
              <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                Ebanista Pericial (Pro)
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-bold text-[10px]">
                EP
              </div>
              <div>
                <div className="font-bold text-slate-800 dark:text-slate-200">Ebanista Pericial</div>
                <div className="text-[10px] text-slate-400">Pla Professional Pro</div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Header */}
        <header className={`sticky top-0 z-30 h-16 ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-[#EEF2F6]/90 border-transparent'} backdrop-blur-md px-4 lg:px-8 flex items-center justify-between gap-3`}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white lg:hidden rounded-full hover:bg-white dark:hover:bg-slate-800 shadow-2xs"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <div className="text-xs font-medium text-slate-400 dark:text-slate-500 hidden sm:block">
              {getBreadcrumbTitle(currentPath)}
            </div>
          </div>

          {/* Quick Header Tools */}
          <div className="flex items-center gap-2.5">
            {/* CTA Nova avaluació */}
            <button
              onClick={onNewEvaluation}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-full text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nova </span><span className="capitalize sm:normal-case">avaluació</span>
            </button>

            {/* Language Switcher */}
            <div className="flex items-center bg-white dark:bg-slate-800 p-0.5 rounded-full text-xs font-semibold border border-slate-200/80 dark:border-slate-700 shadow-2xs">
              <button
                onClick={() => onLanguageChange('ca')}
                className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  language === 'ca'
                    ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                CAT
              </button>
              <button
                onClick={() => onLanguageChange('es')}
                className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  language === 'es'
                    ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                ESP
              </button>
              <button
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                ENG
              </button>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-2xs transition-colors cursor-pointer"
              title={darkMode ? 'Canvia a mode clar' : 'Canvia a mode fosc'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
};
