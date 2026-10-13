import React, { useState } from 'react';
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

interface SettingsViewProps {
  settings: PlatformSettings;
  onSaveSettings: (settings: PlatformSettings) => void;
  onResetData: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetData,
  language,
  onLanguageChange
}) => {
  const [localSettings, setLocalSettings] = useState<PlatformSettings>(settings);
  const [savedSuccess, setSavedSuccess] = useState(false);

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
              Configuració de la Plataforma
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
              <span>Guardar Canvis</span>
            </>
          )}
        </button>
      </div>

      {/* Grid Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Financial Goals */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <span>Objectius Financers d'Inversió</span>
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
                  Pressupost Taller Estàndard (€)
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
              <span className="text-slate-600 dark:text-slate-300">Diferencial Econòmic (Marge/Preu)</span>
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
              <span className="text-slate-600 dark:text-slate-300">Índex de Confiança en la Datació</span>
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
              <span className="text-slate-600 dark:text-slate-300">Coherència d'Autenticitat & Marques</span>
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
                Còpia de Seguretat & Dades de Prova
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
                <span>Descarregar Còpia de Seguretat</span>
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
