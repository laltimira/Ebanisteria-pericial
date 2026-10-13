import React, { useState } from 'react';
import { BookOpen, Search, CheckCircle2 } from 'lucide-react';
import { HISTORICAL_STYLES, TECHNICAL_EVALUATION_GUIDE } from '../server/knowledgeBase.ts';

export const KnowledgeBaseView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'estilos' | 'tecnica'>('estilos');
  const [selectedStyleId, setSelectedStyleId] = useState<string>(HISTORICAL_STYLES[0].id);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStyles = HISTORICAL_STYLES.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.period.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.typicalWoods.some((w) => w.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const currentStyle =
    HISTORICAL_STYLES.find((s) => s.id === selectedStyleId) || HISTORICAL_STYLES[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-2 shadow-xs">
        <div className="flex items-center gap-2 text-amber-600 text-xs font-bold uppercase tracking-wider">
          <BookOpen className="w-4 h-4" />
          <span>Guia Ràpida d'Estils i Datació</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
          Enciclopèdia d'Estils i Pautes de Datació
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
          Consulta ràpida de característiques, fustes i claus de datació (serres, acoblaments i claus) per no equivocar-te en la compra.
        </p>

        {/* Tab selector */}
        <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
          <button
            onClick={() => setActiveTab('estilos')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'estilos'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Estils Històrics (XV - XX)
          </button>

          <button
            onClick={() => setActiveTab('tecnica')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'tecnica'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Serres, Acoblaments i Claus
          </button>
        </div>
      </div>

      {/* TAB 1: STYLES */}
      {activeTab === 'estilos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cercar estil, fusta o període..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5 max-h-[580px] overflow-y-auto pr-1 scrollbar-thin">
              {filteredStyles.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyleId(style.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    selectedStyleId === style.id
                      ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{style.name}</span>
                    <span className="text-[10px] font-mono opacity-80">{style.period}</span>
                  </div>
                  <div className={`text-[11px] mt-0.5 ${selectedStyleId === style.id ? 'text-slate-300' : 'text-slate-400'}`}>
                    {style.region}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xs">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-baseline">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-600">{currentStyle.region}</span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">{currentStyle.name}</h3>
              </div>
              <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg">
                {currentStyle.period}
              </span>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Trets Principals
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {currentStyle.characteristics.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[11px] font-bold text-slate-700 uppercase block">Fustes Habituals</span>
                <div className="flex flex-wrap gap-1">
                  {currentStyle.typicalWoods.map((w, i) => (
                    <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                      {w}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[11px] font-bold text-slate-700 uppercase block">Acoblaments</span>
                <div className="flex flex-wrap gap-1">
                  {currentStyle.typicalJoinery.map((j, i) => (
                    <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                      {j}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TECHNICAL GUIDE */}
      {activeTab === 'tecnica' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              Marques de Serra en Darreres i Fons de Calaix
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1">
                <strong className="text-emerald-900 block font-bold">Pre-1850: Serra manual de bastidor</strong>
                <p className="text-emerald-800">{TECHNICAL_EVALUATION_GUIDE.sawMarks.pitSawOrFrameSaw}</p>
              </div>
              <div className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-1">
                <strong className="text-amber-900 block font-bold">Post-1850: Serra circular mecànica</strong>
                <p className="text-amber-800">{TECHNICAL_EVALUATION_GUIDE.sawMarks.circularSaw}</p>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <strong className="text-slate-900 block font-bold">Post-1880: Serra de cinta industrial</strong>
                <p className="text-slate-600">{TECHNICAL_EVALUATION_GUIDE.sawMarks.bandSaw}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              Cues d'Oreneta i Cargols
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <strong className="text-slate-900 block font-bold">Cues d'oreneta manuals (Pre-1800)</strong>
                <p className="text-slate-600">{TECHNICAL_EVALUATION_GUIDE.dovetails.handCutPre1800}</p>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <strong className="text-slate-900 block font-bold">Cargols de forja vs Punta Cònica (1846)</strong>
                <p className="text-slate-600">{TECHNICAL_EVALUATION_GUIDE.hardwareAndScrews.pre1800Screws}</p>
                <p className="text-amber-700 font-semibold">{TECHNICAL_EVALUATION_GUIDE.hardwareAndScrews.gimletPointPost1846}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
