import React from 'react';
import { Armchair, Sparkles, Plus, Globe, FileText, BookOpen, Layers } from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  activeTab: 'peritaje' | 'dossier' | 'conocimiento' | 'casos';
  setActiveTab: (tab: 'peritaje' | 'dossier' | 'conocimiento' | 'casos') => void;
  hasActiveDossier: boolean;
  onOpenSampleModal: () => void;
  onNewAppraisal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  setLanguage,
  activeTab,
  setActiveTab,
  hasActiveDossier,
  onOpenSampleModal,
  onNewAppraisal,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 lg:px-8 py-3 transition-colors shadow-xs">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand identity */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => setActiveTab('peritaje')}
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm group-hover:bg-amber-600 transition-colors">
            <Armchair className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {t.appName}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Restauració i upcycling
              </span>
            </div>
            <p className="text-xs text-slate-500 font-normal">
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Navigation & Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Navigation tabs */}
          <nav className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600">
            <button
              onClick={() => setActiveTab('peritaje')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'peritaje'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {t.navEvaluate}
            </button>

            <button
              onClick={() => setActiveTab('dossier')}
              disabled={!hasActiveDossier}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'dossier'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : hasActiveDossier
                  ? 'hover:text-slate-900 hover:bg-slate-200/60'
                  : 'text-slate-400 cursor-not-allowed opacity-50'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t.navReport}</span>
              {hasActiveDossier && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('conocimiento')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                activeTab === 'conocimiento'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t.navKnowledge}</span>
            </button>
          </nav>

          {/* Language selector: Català (default), Castellano, English */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200">
            <button
              onClick={() => setLanguage('ca')}
              className={`px-2 py-1 rounded-lg transition-all ${
                language === 'ca'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'hover:text-slate-900'
              }`}
              title="Català (per defecte)"
            >
              CAT
            </button>
            <button
              onClick={() => setLanguage('es')}
              className={`px-2 py-1 rounded-lg transition-all ${
                language === 'es'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'hover:text-slate-900'
              }`}
              title="Castellano"
            >
              ESP
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 rounded-lg transition-all ${
                language === 'en'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'hover:text-slate-900'
              }`}
              title="English"
            >
              ENG
            </button>
          </div>

          {/* Action buttons */}
          <button
            onClick={onOpenSampleModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors font-medium shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{t.btnExamples}</span>
          </button>

          <button
            onClick={onNewAppraisal}
            className="flex items-center gap-1 px-3 py-1.5 text-xs text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all font-medium shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.btnNewEvaluation}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
