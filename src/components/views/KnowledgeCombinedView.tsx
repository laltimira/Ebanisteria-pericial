import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  Compass,
  Wrench,
  Search,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Layers,
  HelpCircle,
  Award
} from 'lucide-react';
import { HISTORICAL_STYLES, TECHNICAL_EVALUATION_GUIDE } from '../../server/knowledgeBase.ts';

interface KnowledgeCombinedViewProps {
  initialSubTab?: 'estils' | 'materials' | 'fonts' | 'proves';
}

export const KnowledgeCombinedView: React.FC<KnowledgeCombinedViewProps> = ({
  initialSubTab = 'estils'
}) => {
  const [subTab, setSubTab] = useState<'estils' | 'materials' | 'fonts' | 'proves'>(initialSubTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStyleId, setSelectedStyleId] = useState<string>(HISTORICAL_STYLES[0]?.id || '');

  const selectedStyle = HISTORICAL_STYLES.find((s) => s.id === selectedStyleId) || HISTORICAL_STYLES[0];

  return (
    <div className="space-y-6">
      {/* Header with Navigation */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Base de coneixement i documentació de taller
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Corrents estilístics (segles XV a XX), cronologia de tecnologies constructives i criteris d'autenticitat
            </p>
          </div>

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setSubTab('estils')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'estils'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Guia d'estils ({HISTORICAL_STYLES.length})
            </button>
            <button
              onClick={() => setSubTab('materials')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'materials'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Tecnologia i ebanisteria
            </button>
            <button
              onClick={() => setSubTab('fonts')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'fonts'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Jerarquia de fonts
            </button>
            <button
              onClick={() => setSubTab('proves')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'proves'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Proves de taller
            </button>
          </div>
        </div>
      </div>

      {/* SUB TAB 1: GUIA D'ESTILS */}
      {subTab === 'estils' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block px-1">
              Cronologia estilística:
            </span>
            <div className="space-y-1.5">
              {HISTORICAL_STYLES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setSelectedStyleId(st.id)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between ${
                    selectedStyle?.id === st.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <span className="block font-semibold">{st.name}</span>
                    <span className={`text-[10px] ${selectedStyle?.id === st.id ? 'text-amber-400 dark:text-amber-600' : 'text-slate-400'}`}>
                      {st.period}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono">{st.region}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            {selectedStyle && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400 font-bold mb-1">
                    <span>{selectedStyle.period}</span>
                    <span>{selectedStyle.region}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {selectedStyle.name}
                  </h3>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-2 space-y-1">
                    {selectedStyle.characteristics.map((c, i) => (
                      <p key={i}>• {c}</p>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                    <strong className="text-slate-900 dark:text-white block">Fustes principals:</strong>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedStyle.typicalWoods.map((w, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300">
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                    <strong className="text-slate-900 dark:text-white block">Tècniques de construcció:</strong>
                    <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                      {selectedStyle.typicalJoinery.map((tech, i) => (
                        <li key={i}>{tech}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/30 dark:bg-amber-950/20 text-xs space-y-2">
                  <strong className="text-amber-900 dark:text-amber-300 block font-bold">
                    Ferratges i influències clau:
                  </strong>
                  <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                    {selectedStyle.hardwareTypes.map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB TAB 2: TECNOLOGIA & CONSTRUCCIÓ */}
      {subTab === 'materials' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                1. Evolució de les serres i marcatge
              </h4>
              <ul className="text-xs space-y-2 text-slate-600 dark:text-slate-400">
                <li>
                  <strong className="text-slate-900 dark:text-white">Serra de bastidor (manual, abans de 1780-1820):</strong> Marques paral·leles lleugerament ondulades o amb angles variables, espaiades de forma irregular. Fons rugosos.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Serra circular mecànica (després de 1820-1840):</strong> Marques d'arc circular concèntriques visibles a contrallum a les parts no vistes (traseres o fons de calaix).
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Xapes de fusta tallades a mà vs fulles mecàniques:</strong> Les xapes anteriors a 1830 tenen un gruix de 2 a 3 mm; a finals del s. XIX i s. XX el gruix baixa a 0.5 - 0.8 mm.
                </li>
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                2. Unió de calaixos (cues d'oreneta)
              </h4>
              <ul className="text-xs space-y-2 text-slate-600 dark:text-slate-400">
                <li>
                  <strong className="text-slate-900 dark:text-white">Segle XVII i principis del XVIII:</strong> Molt amples, escasses en nombre (dues o tres per lateral), traçades a mà i sovint amb passadors de fusta.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">Segle XVIII - finals XIX:</strong> Cues d'oreneta més fines i elegants, espaiades regularment però tallades manualment (marques de serreta sobrepassades).
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-white">A partir de 1890 (Mecanitzades):</strong> Absolutament simètriques i perfectes, de fons arrodonit fetes amb tupí industrial.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 3: JERARQUIA DE FONTS DOCUMENTALS */}
      {subTab === 'fonts' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Jerarquia de fiabilitat de fonts pericials (classificació A a F)
            </h3>
            <p className="text-xs text-slate-400">
              Protocol deontològic: Mai presentar una inferència o deducció digital com un fet provat documentalment.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { grade: 'A', name: 'Font primària fefaent', desc: 'Inventaris notarials d\'època, marques a foc gremials, etiquetes impreses d\'ebenista registrat, punxons reials de bronze (ex. C coronada 1745-1749).' },
              { grade: 'B', name: 'Monografies museístiques i catàlegs raonats', desc: 'Bibliografia històrica acadèmica de referència, catàlegs de patrimoni nacional, inventaris de museus d\'arts decoratives.' },
              { grade: 'C', name: 'Arxius de subhastes internacionals acreditades', desc: 'Remats verificats en sales com Balclis, Christie\'s, Sotheby\'s, Hôtel Drouot amb número de lot i peritatge previ.' },
              { grade: 'D', name: 'Comparables de galeries d\'antiquari', desc: 'Catàlegs d\'antiquaris de prestigi amb preu de venda al públic documentat.' },
              { grade: 'E', name: 'Portals digitals generals (marketplaces)', desc: 'Wallapop, Todocolección, eBay. S\'ha de tractar com a preu d\'oferta subjecte a negociació, mai com a valor de mercat consolidat.' },
              { grade: 'F', name: 'Tradició oral o afirmació del venedor', desc: 'Sense valor documental acreditat. Només serveix com a pista inicial a contrastar físicament amb la fusta.' }
            ].map((f) => (
              <div
                key={f.grade}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-3 bg-slate-50/50 dark:bg-slate-800/30"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 font-bold font-mono text-sm flex items-center justify-center shrink-0">
                  {f.grade}
                </div>
                <div className="space-y-0.5 text-xs">
                  <strong className="text-slate-900 dark:text-white block font-bold">
                    {f.name}
                  </strong>
                  <p className="text-slate-500 dark:text-slate-400">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB TAB 4: PROVES DE TALLER */}
      {subTab === 'proves' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              1. Llum Ultraviolada (UV 365 nm)
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              La goma laca històrica presenta una fluorescència ataronjada brillant sota 365 nm. Els vernissos sintètics i coles viníliques modernes no fluorescen o presenten una tonalitat blavosa/verdosa apagada, delatant immediatament intervencions recents.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              2. Contracció Transversal
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              La fusta viva s'encongeix amb els segles de forma perpendicular a la veta, no longitudinalment. En taules rodones antigues de massís, mesurar els dos diàmetres sol revelar una ovalització d'entre 5 i 15 mm, prova física innegable d'antiguitat real.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              3. Galeries de Xilòfags
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Els forats fets artificialment amb agulla o trepant són completament rectes i perpendiculars. Les galeries naturals segueixen trajectòries corbes de la veta tova i acumulen serradís oxidat de color fosc en el seu interior.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
