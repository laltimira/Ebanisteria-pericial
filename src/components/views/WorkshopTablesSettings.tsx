import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Clock,
  Layers,
  AlertTriangle,
  RotateCcw,
  Check,
  Save,
  HelpCircle,
  Sliders,
  Sparkles
} from 'lucide-react';
import {
  TabelConfig,
  getWorkshopTables,
  saveWorkshopTables,
  resetWorkshopTables,
  BASE_WORKSHOP_CONFIG
} from '../../utils/workshopCalculationEngine.ts';

export const WorkshopTablesSettings: React.FC = () => {
  const [tables, setTables] = useState<TabelConfig>(() => getWorkshopTables());
  const [activeTab, setActiveTab] = useState<'interventi' | 'pezzi' | 'materiali' | 'danni'>('interventi');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setTables(getWorkshopTables());
  }, []);

  const handleUpdateInterventoOre = (id: string, ore: number) => {
    setTables((prev) => ({
      ...prev,
      interventi: prev.interventi.map((item) =>
        item.id === id ? { ...item, ore: Math.max(0.1, Math.round(ore * 10) / 10) } : item
      )
    }));
  };

  const handleUpdatePezzoK = (id: string, k: number) => {
    setTables((prev) => ({
      ...prev,
      pezzi: prev.pezzi.map((item) =>
        item.id === id ? { ...item, k: Math.max(0.1, Math.round(k * 100) / 100) } : item
      )
    }));
  };

  const handleUpdateMaterialeK = (id: string, k: number) => {
    setTables((prev) => ({
      ...prev,
      materiali: prev.materiali.map((item) =>
        item.id === id ? { ...item, k: Math.max(0.1, Math.round(k * 100) / 100) } : item
      )
    }));
  };

  const handleUpdateDannoK = (id: string, k: number) => {
    setTables((prev) => ({
      ...prev,
      danni: prev.danni.map((item) =>
        item.id === id ? { ...item, k: Math.max(0.1, Math.round(k * 100) / 100) } : item
      )
    }));
  };

  const handleSave = () => {
    saveWorkshopTables(tables);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleReset = () => {
    if (confirm('Vols restablir totes les taules d\'hores i multiplicadors als valors predeterminats de taller?')) {
      const def = resetWorkshopTables();
      setTables(def);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header explicatiu */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center font-bold">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Taules de Temps i Multiplicadors de Taller
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Personalitza les hores base de cada intervenció i els coeficients de tipologia, material i degradació
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Restablir valors</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                  <span>Desat!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Desar taules</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Targeta de la fórmula */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-slate-700 dark:text-slate-300 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <strong className="block font-semibold text-slate-900 dark:text-white">Com s'apliquen aquests paràmetres a la viabilitat:</strong>
            <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              Cada tasca de taller es calcula com: <code className="font-mono font-bold bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white">Hores = Hores_base × Factor_peça × Factor_material × Factor_dany</code>.
              El total s'arrodoneix automàticament a mitges hores per generar pressupostos coherents i viables.
            </p>
          </div>
        </div>

        {/* Sub-tabs de les taules en blanc i negre minimalista */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl text-xs overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('interventi')}
            className={`px-3.5 py-2 font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'interventi'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>1. Intervencions ({tables.interventi.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pezzi')}
            className={`px-3.5 py-2 font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'pezzi'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>2. Tipologies ({tables.pezzi.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('materiali')}
            className={`px-3.5 py-2 font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'materiali'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3. Materials ({tables.materiali.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('danni')}
            className={`px-3.5 py-2 font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'danni'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>4. Graus de Dany ({tables.danni.length})</span>
          </button>
        </div>
      </div>

      {/* TAULA 1: INTERVENCIONS */}
      {activeTab === 'interventi' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Hores base per operació de taller (hBase)
              </h4>
              <p className="text-xs text-slate-400">
                Temps estàndard estimat per a una peça de referència (tauleta de nit en fusta massissa amb desgast mitjà)
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              17 operacions
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tables.interventi.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <strong className="block text-xs font-bold text-slate-900 dark:text-white truncate" title={item.nome}>
                    {item.nome}
                  </strong>
                  <span className="text-[10px] text-slate-400 font-mono">id: {item.id}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <input
                    type="number"
                    min="0.1"
                    max="50"
                    step="0.5"
                    value={item.ore}
                    onChange={(e) => handleUpdateInterventoOre(item.id, parseFloat(e.target.value) || 0.5)}
                    className="w-16 px-2 py-1 text-center font-mono font-bold text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                  <span className="text-xs font-bold text-slate-500 font-mono">h</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAULA 2: TIPOLOGIES DE PEÇA */}
      {activeTab === 'pezzi' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Multiplicador per tipologia de moble
              </h4>
              <p className="text-xs text-slate-400">
                Pondera la superfície, volum i complexitat del moble respecte a la referència (1.0 = tauleta)
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              17 tipologies
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tables.pezzi.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <strong className="block text-xs font-bold text-slate-900 dark:text-white truncate" title={item.nome}>
                    {item.nome}
                  </strong>
                  <span className="text-[10px] text-slate-400 font-mono">id: {item.id}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[11px] font-bold text-slate-400">×</span>
                  <input
                    type="number"
                    min="0.1"
                    max="10"
                    step="0.1"
                    value={item.k}
                    onChange={(e) => handleUpdatePezzoK(item.id, parseFloat(e.target.value) || 1.0)}
                    className="w-16 px-2 py-1 text-center font-mono font-bold text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAULA 3: MATERIALS I ACABATS */}
      {activeTab === 'materiali' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Multiplicador per material o acabat
              </h4>
              <p className="text-xs text-slate-400">
                Pondera la dificultat de treball (ex: xapa de fusta requereix major cura i temps que fusta massissa)
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              5 materials
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tables.materiali.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-3"
              >
                <div>
                  <strong className="block text-sm font-bold text-slate-900 dark:text-white">
                    {item.nome}
                  </strong>
                  <span className="text-[11px] text-slate-400 font-mono">id: {item.id}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-xs font-bold text-slate-400">×</span>
                  <input
                    type="number"
                    min="0.1"
                    max="5"
                    step="0.05"
                    value={item.k}
                    onChange={(e) => handleUpdateMaterialeK(item.id, parseFloat(e.target.value) || 1.0)}
                    className="w-20 px-2 py-1.5 text-center font-mono font-bold text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAULA 4: GRAUS DE DANY */}
      {activeTab === 'danni' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Multiplicador per grau de dany
              </h4>
              <p className="text-xs text-slate-400">
                Pondera l'estat de conservació i el volum de reintegració o sanejament necessari
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              4 nivells
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tables.danni.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-3"
              >
                <div>
                  <strong className="block text-sm font-bold text-slate-900 dark:text-white">
                    {item.nome}
                  </strong>
                  <span className="text-[11px] text-slate-400 font-mono">id: {item.id}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-xs font-bold text-slate-400">×</span>
                  <input
                    type="number"
                    min="0.1"
                    max="5"
                    step="0.1"
                    value={item.k}
                    onChange={(e) => handleUpdateDannoK(item.id, parseFloat(e.target.value) || 1.0)}
                    className="w-20 px-2 py-1.5 text-center font-mono font-bold text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
