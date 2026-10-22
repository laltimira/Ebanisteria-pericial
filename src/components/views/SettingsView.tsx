import React, { useEffect, useState } from 'react';
import {
  Settings,
  Sliders,
  DollarSign,
  Shield,
  Download,
  RotateCcw,
  Check,
  Save,
  Globe,
  Radar
} from 'lucide-react';
import { PlatformSettings } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';

interface CategoryNode { id: number; name: string; subcategories?: CategoryNode[] }

interface SettingsViewProps {
  settings: PlatformSettings;
  onSaveSettings: (settings: PlatformSettings) => void;
  onResetData: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onRefreshWallapopCatalog: () => Promise<{ fetchedAt?: string; categories?: CategoryNode[] }>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetData,
  language,
  onLanguageChange,
  onRefreshWallapopCatalog
}) => {
  const [localSettings, setLocalSettings] = useState<PlatformSettings>(settings);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [wallapopCategories, setWallapopCategories] = useState<CategoryNode[]>([]);
  const [catalogFetchedAt, setCatalogFetchedAt] = useState<string | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [catalogBusy, setCatalogBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/wallapop/categories?language=${language}`).then((response) => response.json()).then((data) => {
      if (active && Array.isArray(data.categories)) {
        setWallapopCategories(data.categories);
        setCatalogFetchedAt(data.fetchedAt || null);
      }
    }).catch((error) => { if (active) setCatalogError(error?.message || 'No s’ha pogut carregar el catàleg.'); });
    return () => { active = false; };
  }, [language]);

  const toggleVisibleCategory = (id: number) => {
    const current = localSettings.wallapopVisibleCategoryIds;
    const collectIds = (node: CategoryNode): number[] => [node.id, ...(node.subcategories || []).flatMap(collectIds)];
    const findNode = (nodes: CategoryNode[]): CategoryNode | undefined => nodes.find((node) => node.id === id) || nodes.map((node) => findNode(node.subcategories || [])).find(Boolean);
    const branchIds = findNode(wallapopCategories) ? collectIds(findNode(wallapopCategories)!) : [id];
    const allIds = (nodes: CategoryNode[]): number[] => nodes.flatMap(collectIds);
    const effective = current === undefined ? allIds(wallapopCategories) : current;
    const next = effective.includes(id) ? effective.filter((item) => !branchIds.includes(item)) : [...new Set([...effective, ...branchIds])];
    setLocalSettings({ ...localSettings, wallapopVisibleCategoryIds: next });
  };

  const refreshCatalog = async () => {
    setCatalogBusy(true);
    setCatalogError(null);
    try {
      const catalog = await onRefreshWallapopCatalog();
      setWallapopCategories(catalog.categories || []);
      setCatalogFetchedAt(catalog.fetchedAt || null);
    } catch (error: any) { setCatalogError(error?.message || 'No s’ha pogut actualitzar el catàleg.'); }
    finally { setCatalogBusy(false); }
  };

  const renderCategoryOptions = (nodes: CategoryNode[], depth = 0): React.ReactNode => nodes.map((node) => (
    <div key={node.id} className="py-1" style={{ paddingLeft: `${depth * 18}px` }}>
      <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
        <input type="checkbox" checked={localSettings.wallapopVisibleCategoryIds === undefined || localSettings.wallapopVisibleCategoryIds.includes(node.id)} onChange={() => toggleVisibleCategory(node.id)} />
        {node.name}
      </label>
      {node.subcategories?.length ? renderCategoryOptions(node.subcategories, depth + 1) : null}
    </div>
  ));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(localSettings);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(localStorage));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `ebanista-pericial-backup-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Configuració de la plataforma
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Ajusta els criteris de l'Opportunity Score, llindars financers de rendibilitat i fonts de rastreig
          </p>
        </div>

        <button
          type="submit"
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5 transition-colors"
        >
          {savedSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-950" />
              <span>Guardat!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Desar canvis</span>
            </>
          )}
        </button>
      </div>

      {/* Grid Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Catàleg de categories de Wallapop</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Selecciona les categories i subcategories que vols veure als filtres del Radar. Les categories actuals es mostren totes mentre no canviïs aquesta configuració.</p>
              {catalogFetchedAt && <p className="text-[11px] text-slate-400 mt-1">Actualitzat: {new Date(catalogFetchedAt).toLocaleString(language === 'ca' ? 'ca-ES' : language === 'es' ? 'es-ES' : 'en-GB')}</p>}
            </div>
            <button type="button" onClick={refreshCatalog} disabled={catalogBusy} className="px-3 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-semibold disabled:opacity-50">{catalogBusy ? 'Actualitzant…' : 'Actualitzar catàleg'}</button>
          </div>
          {catalogError && <p className="text-xs text-rose-600">{catalogError}</p>}
          <div className="max-h-72 overflow-auto rounded-lg border border-slate-100 dark:border-slate-800 p-3">{renderCategoryOptions(wallapopCategories)}</div>
        </div>
        {/* Left: Financial Goals */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <span>Objectius financers d'inversió</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Marge Net Objectiu (%)
                </label>
                <input
                  type="number"
                  value={localSettings.targetNetMarginPercent}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, targetNetMarginPercent: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  ROI Mínim Desitjat (%)
                </label>
                <input
                  type="number"
                  value={localSettings.minTargetROI}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, minTargetROI: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Límit Compra per Defecte (€)
                </label>
                <input
                  type="number"
                  value={localSettings.maxPurchaseBudgetDefault}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, maxPurchaseBudgetDefault: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Pressupost de taller estàndard (€)
                </label>
                <input
                  type="number"
                  value={localSettings.maxRestorationCostDefault}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, maxRestorationCostDefault: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Opportunity Score Algorithm Weights */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-500" />
            <span>Ponderació de l'Opportunity Score (Total: 100 punts)</span>
          </h3>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300">Diferencial econòmic (marge/preu)</span>
              <span className="font-mono font-bold">{localSettings.opportunityWeights.economicDifferential} pts</span>
            </div>
            <input
              type="range"
              min="10"
              max="40"
              value={localSettings.opportunityWeights.economicDifferential}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  opportunityWeights: {
                    ...localSettings.opportunityWeights,
                    economicDifferential: Number(e.target.value)
                  }
                })
              }
              className="w-full accent-amber-500"
            />

            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-600 dark:text-slate-300">Índex de confiança en la datació</span>
              <span className="font-mono font-bold">{localSettings.opportunityWeights.confidence} pts</span>
            </div>
            <input
              type="range"
              min="10"
              max="30"
              value={localSettings.opportunityWeights.confidence}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  opportunityWeights: {
                    ...localSettings.opportunityWeights,
                    confidence: Number(e.target.value)
                  }
                })
              }
              className="w-full accent-amber-500"
            />

            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-600 dark:text-slate-300">Coherència d'autenticitat i marques</span>
              <span className="font-mono font-bold">{localSettings.opportunityWeights.authenticityCoherence} pts</span>
            </div>
            <input
              type="range"
              min="5"
              max="25"
              value={localSettings.opportunityWeights.authenticityCoherence}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  opportunityWeights: {
                    ...localSettings.opportunityWeights,
                    authenticityCoherence: Number(e.target.value)
                  }
                })
              }
              className="w-full accent-amber-500"
            />
          </div>
        </div>

        {/* Bottom: Sources & Data Reset */}
        <div className="lg:col-span-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Còpia de seguretat i dades de prova
              </h3>
              <p className="text-xs text-slate-400">
                Pots descarregar les teves dades o tornar a carregar les dades de demostració del taller
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descarregar còpia de seguretat</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Vols restablir les dades inicials de prova? Es sobreescriuran els canvis locals.')) {
                    onResetData();
                  }
                }}
                className="px-3 py-1.5 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablir Dades Demo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
