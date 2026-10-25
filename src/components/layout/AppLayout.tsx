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
          ? `Els meus mobles > Històric > ${activeEvaluationLabel}`
          : `Els meus mobles > Històric > Guia del moble`;
      }
      return activeEvaluationLabel
        ? `Els meus mobles > Nou projecte > ${activeEvaluationLabel}`
        : `Els meus mobles > Nou projecte`;
    }

    const titles: Record<NavigationPath, string> = {
      dashboard: 'Inici',
      avaluacions_nova: 'Els meus mobles > Nou moble o projecte',
      avaluacions_historic: 'Els meus mobles > Històric de mobles',
      avaluacions_watchlist: 'Els meus mobles > Mobles preferits',
      avaluacions_fitxa: 'Els meus mobles > Guia del moble',
      radar_oportunitats: 'Troballes > Oportunitats de segona mà',
      radar_novetats: 'Troballes > Novetats recents',
      radar_baixades: 'Troballes > Baixades de preu',
      radar_cerques: 'Troballes > Cerques guardades',
      radar_wallapop: 'Troballes > Buscador de segona mà',
      restauracio_plans: 'Restauració > Plans pas a pas',
      restauracio_encurs: 'Restauració > Mobles en curs',
      restauracio_materials: 'Restauració > Guia de materials',
      restauracio_costos: 'Restauració > Pressupost i costos',
      inventari_totes: 'El meu taller > Tots els mobles',
      inventari_comprades: 'El meu taller > Comprats',
      inventari_restauracio: 'El meu taller > En restauració',
      inventari_venda: 'El meu taller > A la venda',
      inventari_venudes: 'El meu taller > Venuts o acabats',
      venda_anuncis: 'Venda > Anuncis de mobles',
      venda_generador: 'Venda > Generador d\'anuncis',
      venda_canals: 'Venda > Canals recomanats',
      venda_calculadora_enviament: 'Venda > Calculadora d\'enviament',
      crm_contactes: 'Agenda > Contactes i compradors',
      crm_kanban: 'Agenda > Estat de contactes',
      crm_activitat: 'Agenda > Registre d\'activitat',
      coneixement_estils: 'Guia d\'estils > Biblioteca d\'estils',
      coneixement_materials: 'Guia d\'estils > Materials i construcció',
      coneixement_fonts: 'Guia d\'estils > Fonts i referències',
      configuracio: 'Configuració'
    };
    return titles[path] || 'Reviu Mobles';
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
              title="Reviu Mobles"
            >
              <Armchair className="w-5 h-5" />
              <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                Reviu Mobles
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
                  REVIU MOBLES
                </span>
                <span className="text-[10px] text-slate-400 font-medium tracking-wide">
                  Restaura i dona vida als teus mobles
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
              { path: 'dashboard' as NavigationPath, icon: LayoutDashboard, label: 'Inici', active: currentPath === 'dashboard' },
              { path: 'avaluacions_historic' as NavigationPath, icon: Compass, label: 'Els meus mobles', active: currentPath.startsWith('avaluacions') },
              { path: 'inventari_totes' as NavigationPath, icon: Boxes, label: `El meu taller (${inventoryCount})`, active: currentPath.startsWith('inventari') },
              { path: 'crm_contactes' as NavigationPath, icon: Users, label: 'Agenda i Proveïdors', active: currentPath.startsWith('crm') },
              { path: 'coneixement_estils' as NavigationPath, icon: BookOpen, label: 'Guia d\'estils i fustes', active: currentPath.startsWith('coneixement') },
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
            <span>Inici</span>
          </button>

          {/* ELS MEUS MOBLES */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('avaluacions')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <span>Els meus mobles</span>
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
                  <span>Nou moble o projecte</span>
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
                  <span>Tots els meus mobles</span>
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
                  <span>Mobles preferits</span>
                </button>
              </div>
            )}
          </div>



          {/* EL MEU TALLER */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('inventari')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <span>El meu taller</span>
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



          {/* AGENDA */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('crm')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <span>Agenda i Proveïdors</span>
              {expandedSections.crm ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {expandedSections.crm && (
              <div className="space-y-0.5 pl-2 pt-1">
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
                  <span>Contactes i Proveïdors</span>
                </button>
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
                  <span>Tauler d'estats</span>
                </button>
              </div>
            )}
          </div>

          {/* GUIA D'ESTILS I FUSTES */}
          <div className="pt-2">
            <button
              onClick={() => toggleSection('coneixement')}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <span>Guia d'estils i fustes</span>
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
              title="Reviu Mobles"
            >
              RM
              <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                Reviu Mobles
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-bold text-[10px]">
                RM
              </div>
              <div>
                <div className="font-bold text-slate-800 dark:text-slate-200">Reviu Mobles</div>
                <div className="text-[10px] text-slate-400">Taller de restauració</div>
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
            {/* CTA Nou projecte */}
            <button
              onClick={onNewEvaluation}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-full text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nou </span><span className="capitalize sm:normal-case">projecte</span>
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
