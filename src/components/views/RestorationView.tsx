import React, { useState } from 'react';
import {
  Wrench,
  CheckCircle2,
  Clock,
  Package,
  AlertTriangle,
  Plus,
  Shield,
  Layers,
  ChevronDown,
  ChevronRight,
  Info,
  Euro,
  FileCheck2,
  Calendar,
  UserCheck
} from 'lucide-react';
import { RestorationPlan, MaterialRecord, RestorationStepItem } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';

interface RestorationViewProps {
  plans: RestorationPlan[];
  materials: MaterialRecord[];
  onToggleStep: (planId: string, stepNumber: number) => void;
  onSavePlan: (plan: RestorationPlan) => void;
  language: Language;
  initialSubTab?: 'plans' | 'encurs' | 'materials' | 'costos';
}

export const RestorationView: React.FC<RestorationViewProps> = ({
  plans,
  materials,
  onToggleStep,
  onSavePlan,
  language,
  initialSubTab = 'plans'
}) => {
  const [subTab, setSubTab] = useState<'plans' | 'encurs' | 'materials' | 'costos'>(initialSubTab);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[0]?.id || '');
  const [selectedMaterialCategory, setSelectedMaterialCategory] = useState<string>('all');

  const selectedPlan = plans.find((p) => p.id === selectedPlanId) || plans[0];

  // Material categories
  const materialCategories = Array.from(new Set(materials.map((m) => m.category)));
  const filteredMaterials = selectedMaterialCategory === 'all'
    ? materials
    : materials.filter((m) => m.category === selectedMaterialCategory);

  // Overall totals
  const totalPlannedHours = plans.reduce((s, p) => s + (p.totalEstimatedHours || 0), 0);
  const totalActualHours = plans.reduce((s, p) => s + (p.totalActualHours || 0), 0);
  const totalEstimatedCost = plans.reduce((s, p) => s + (p.totalEstimatedCost || 0), 0);
  const totalActualCost = plans.reduce((s, p) => s + (p.totalActualCost || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Banner Navigation */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Gestor de restauració i conservació
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Protocols segons criteris ICOM-CC i Carta de Venècia (reversibilitat, mínima intervenció i autenticitat)
            </p>
          </div>

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setSubTab('plans')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'plans'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Plans pas a pas (1-8)
            </button>
            <button
              onClick={() => setSubTab('encurs')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'encurs'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              En curs ({plans.filter((p) => p.status === 'en_curs').length})
            </button>
            <button
              onClick={() => setSubTab('materials')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'materials'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Base de materials ({materials.length})
            </button>
            <button
              onClick={() => setSubTab('costos')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'costos'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Anàlisi de costos
            </button>
          </div>
        </div>
      </div>

      {/* SUB TAB 1 & 2: PLANS PAS A PAS & EN CURS */}
      {(subTab === 'plans' || subTab === 'encurs') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Plan Selector Column */}
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              Selecciona una peça del taller:
            </div>

            <div className="space-y-2">
              {(subTab === 'encurs' ? plans.filter((p) => p.status === 'en_curs') : plans).map((plan) => {
                const completedSteps = plan.steps.filter((s) => s.completed).length;
                const totalSteps = plan.steps.length;
                const pct = Math.round((completedSteps / totalSteps) * 100);

                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      selectedPlan?.id === plan.id
                        ? 'bg-white dark:bg-slate-800 border-amber-500 shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {plan.pieceName}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          plan.status === 'en_curs'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}
                      >
                        {plan.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                      <span>{completedSteps} de {totalSteps} passos fets</span>
                      <span className="font-mono font-bold">{pct}%</span>
                    </div>

                    <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mt-1.5">
                      <div
                        className="bg-amber-500 h-full rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Plan Detail & Steps 1-8 */}
          <div className="lg:col-span-8 space-y-4">
            {selectedPlan ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
                {/* Plan Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">
                      {selectedPlan.category} • Protocol Cautelar
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      {selectedPlan.pieceName}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Hores previstes</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-xs">
                        {selectedPlan.totalEstimatedHours}h ({selectedPlan.totalEstimatedCost} €)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Warnings / Criteris de conservació */}
                {selectedPlan.securityWarnings && selectedPlan.securityWarnings.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Criteris crítics de conservació:</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
                      {selectedPlan.securityWarnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Pas a Pas 1 - 8 */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Fases i procediments d'intervenció:
                  </h4>

                  <div className="space-y-2.5">
                    {selectedPlan.steps.map((step) => (
                      <div
                        key={step.stepNumber}
                        className={`p-4 rounded-xl border transition-all ${
                          step.completed
                            ? 'bg-slate-50/80 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 opacity-80'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <button
                              onClick={() => onToggleStep(selectedPlan.id, step.stepNumber)}
                              className={`mt-0.5 p-1 rounded-lg border transition-colors ${
                                step.completed
                                  ? 'bg-emerald-500 border-emerald-500 text-white'
                                  : 'border-slate-300 dark:border-slate-600 hover:border-slate-400'
                              }`}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs text-amber-600 dark:text-amber-400">
                                  Pas {step.stepNumber}
                                </span>
                                <h5 className={`font-bold text-xs text-slate-900 dark:text-white ${step.completed ? 'line-through text-slate-400' : ''}`}>
                                  {step.stepName}
                                </h5>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                {step.procedureText}
                              </p>
                              
                              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-400">
                                <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-mono">
                                  {step.estimatedHours}h
                                </span>
                                <span>•</span>
                                <span>Materials: {step.materials.join(', ')}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
                Selecciona un pla per veure els passos
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB TAB 3: BASE DE MATERIALS */}
      {subTab === 'materials' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Catàleg tècnic de materials de conservació
              </h3>
              <p className="text-xs text-slate-400">
                Ingredients històrics, dissolvents, adhesius reversibles i segelladors compatibles
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedMaterialCategory}
                onChange={(e) => setSelectedMaterialCategory(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
              >
                <option value="all">Totes les famílies ({materials.length})</option>
                {materialCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMaterials.map((mat) => (
              <div
                key={mat.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      {mat.category}
                    </span>
                    <span className="font-mono text-slate-500 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                      {mat.averageCostUnit}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {mat.name}
                  </h4>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-800 dark:text-slate-200">Ús:</strong> {mat.usage}
                  </p>

                  <div className="text-[11px] space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800 text-slate-500">
                    <p>
                      <strong>Compatibilitat:</strong> {mat.compatibility}
                    </p>
                    <p className="text-amber-700 dark:text-amber-400">
                      <strong>Precaució:</strong> {mat.risks}
                    </p>
                  </div>
                </div>

                <div className="pt-2 text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <span>Font: {mat.verifiedSource}</span>
                  <span className="text-emerald-600 font-semibold">100% Reversible</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB TAB 4: ANÀLISI DE COSTOS */}
      {subTab === 'costos' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Balanç econòmic del taller de restauració
            </h3>
            <p className="text-xs text-slate-400">
              Control de desviacions entre hores pressupostades i hores dedicades
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">Hores planificades</span>
              <strong className="text-xl font-mono text-slate-900 dark:text-white">{totalPlannedHours} h</strong>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">Hores reals executades</span>
              <strong className="text-xl font-mono text-amber-600">{totalActualHours} h</strong>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">Cost de materials estimat</span>
              <strong className="text-xl font-mono text-slate-900 dark:text-white">{totalEstimatedCost} €</strong>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">Cost de materials real</span>
              <strong className="text-xl font-mono text-emerald-600">{totalActualCost} €</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
