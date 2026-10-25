import React, { useState } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Copy,
  Check,
  Truck,
  Layers,
  ArrowRight,
  ExternalLink,
  DollarSign,
  Share2,
  Tag,
  Euro
} from 'lucide-react';
import { MultiChannelListing, InventoryItem } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';

interface SalesViewProps {
  listings: MultiChannelListing[];
  inventory: InventoryItem[];
  onSaveListing: (listing: MultiChannelListing) => void;
  language: Language;
  initialSubTab?: 'anuncis' | 'generador' | 'canals' | 'calculadora';
}

export const SalesView: React.FC<SalesViewProps> = ({
  listings,
  inventory,
  onSaveListing,
  language,
  initialSubTab = 'generador'
}) => {
  const [subTab, setSubTab] = useState<'anuncis' | 'generador' | 'canals' | 'calculadora'>(initialSubTab);
  const [selectedPieceId, setSelectedPieceId] = useState<string>(inventory[0]?.id || '');
  const [activeChannel, setActiveChannel] = useState<'wallapop' | 'todocoleccion' | 'ebay' | 'etsy' | 'instagram' | 'ownWeb'>('wallapop');
  const [copiedChannel, setCopiedChannel] = useState<string | null>(null);

  // Selected piece
  const piece = inventory.find((i) => i.id === selectedPieceId) || inventory[0];

  // Shipping calculator state
  const [shippingL, setShippingL] = useState<number>(110);
  const [shippingW, setShippingW] = useState<number>(55);
  const [shippingH, setShippingH] = useState<number>(85);
  const [shippingWeight, setShippingWeight] = useState<number>(38);
  const [packagingType, setPackagingType] = useState<'caixa_fusta' | 'cartro_reforcat' | 'manta'>('cartro_reforcat');

  // Calculate volumetric weight: L * W * H / 5000
  const volumetricWeight = Math.round((shippingL * shippingW * shippingH) / 5000);
  const billingWeight = Math.max(shippingWeight, volumetricWeight);

  // Estimated shipping quotes
  const packCost = packagingType === 'caixa_fusta' ? 45 : packagingType === 'cartro_reforcat' ? 18 : 8;
  const courierStandard = Math.round(billingWeight * 0.85 + packCost + 15);
  const courierPallet = Math.round(55 + packCost + (billingWeight > 50 ? 25 : 10));
  const specializedTransport = Math.round(110 + packCost);

  // Generate channel text
  const generateChannelContent = (channel: string) => {
    if (!piece) return { title: '', body: '', price: 0 };

    const title = `${piece.name} - ${piece.style} (${piece.period})`;
    const price = piece.targetSellingPrice || piece.estimatedMarketValue || 350;

    switch (channel) {
      case 'wallapop':
        return {
          title: `${piece.name} antiga original`,
          price,
          body: `Es ven ${piece.name.toLowerCase()} autèntica d'estil ${piece.style}, datada de ${piece.period}.

Estat: ${piece.materialsSummary || 'Fusta massissa en molt bon estat de conservació.'} Netejada, encerada i tractada preventivament al taller. Guies i tancaments revisats.

Pètina original magnífica, sense carcoma activa. Ideal per a decoració rústica elegant, masia o pis clàssic.

Es pot veure i recollir a ${piece.physicalLocation}. Possibilitat de transport a Barcelona i voltants per suplement segons distància.`
        };

      case 'todocoleccion':
        return {
          title: `ANTIGA ${piece.name.toUpperCase()} - ÈPOCA ${piece.period.toUpperCase()} - ESTIL ${piece.style.toUpperCase()}`,
          price,
          body: `EXEMPLAR HISTÒRIC CATALOGAT:
Tipologia: ${piece.category}
Estil: ${piece.style}
Cronologia: ${piece.period}
Materials: ${piece.materialsSummary || 'Fusta noble, acoblaments tradicionals en cua d\'oreneta.'}

Conservació: Conservació estricta segons criteris patrimonials. Conserva ferratges originals d'època amb pètina no alterada. Estructura ferma i massissa.

S'adjunta certificat descriptiu de l'estat d'intervenció del moble. Enviament professional protegit o recollida en mà.`
        };

      case 'ebay':
        return {
          title: `Antique ${piece.style} ${piece.category} - Authentic ${piece.period} Spanish Craftsmanship`,
          price,
          body: `Rare authentic antique piece originating from Spain.
Style: ${piece.style}
Period: circa ${piece.period}
Construction: Solid wood with authentic joinery. Fully stabilized and treated by professional antique conservators.

Dimensions: Approx. ${shippingL} x ${shippingW} x ${shippingH} cm (billing weight ${billingWeight} kg).
Worldwide specialized crating available upon request. Local pickup welcome.`
        };

      case 'etsy':
        return {
          title: `Vintage & Antique ${piece.style} ${piece.category} | Authentic Spanish Heritage Furniture`,
          price,
          body: `Bring history into your home with this exquisite ${piece.name.toLowerCase()}. Handcrafted during ${piece.period}, this piece carries timeless character and warmth.

• Period: ${piece.period}
• Aesthetic: ${piece.style}
• Hand-finished with organic beeswax and microcrystalline protection.

A sustainable, heirloom investment piece that elevates any contemporary interior.`
        };

      case 'instagram':
        return {
          title: `Recuperació històrica: ${piece.name}`,
          price,
          body: `✨ Nova peça disponible al nostre taller: ${piece.name} (${piece.period}).

L'estil ${piece.style} destaca per la noblesa de les seves línies i la calidesa de la pètina original de ${piece.materialsSummary}. Després d'un acurat procés de nutrició i conservació preventiva, està a punt per a la seva nova llar.

📍 Disponible per a visita privada a ${piece.physicalLocation}.
📩 Escriu-nos per a dossier tècnic i reserves.

#antiguitats #antiquedealer #decoracioclassica #ebanisteria #interiorismecat #patrimonihistoric #vintagefurniture`
        };

      case 'ownWeb':
        return {
          title: `${piece.name} | Catàleg d'Antiguitats Seleccionades`,
          price,
          body: `Dossier d'Adquisició: ${piece.code}
Estil: ${piece.style} | Datació: ${piece.period} | Preu: ${price} €

Aquesta ${piece.name.toLowerCase()} representa la maduresa artesanal de l'ebenisteria de l'època. L'examen tècnic de taller confirma l'autenticitat dels seus conjunts i l'absència d'intervencions invasives modernes.

Condicions de venda: Inclou informe d'intervenció, fitxa tècnica i opció de lliurament a domicili especialitzat.`
        };

      default:
        return { title, body: '', price };
    }
  };

  const currentContent = generateChannelContent(activeChannel);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedChannel(activeChannel);
    setTimeout(() => setCopiedChannel(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Mòdul de venda i anuncis multicanal
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Generació de textos personalitzats per canal i càlcul logístic d'enviament
            </p>
          </div>

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setSubTab('generador')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'generador'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Generador d'anuncis
            </button>
            <button
              onClick={() => setSubTab('calculadora')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'calculadora'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Calculadora d'enviament
            </button>
            <button
              onClick={() => setSubTab('canals')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                subTab === 'canals'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Recomanador de canals
            </button>
          </div>
        </div>
      </div>

      {/* SUB TAB 1: GENERADOR D'ANUNCIS MULTICANAL */}
      {subTab === 'generador' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Select Piece */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Triar peça de l'inventari:
              </label>

              <select
                value={selectedPieceId}
                onChange={(e) => setSelectedPieceId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
              >
                {inventory.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.code}) - {i.targetSellingPrice} €
                  </option>
                ))}
              </select>

              {piece && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-100">
                    <img
                      src={piece.photos[0]}
                      alt={piece.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Estil:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{piece.style}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Preu objectiu:</span>
                      <span className="font-mono font-bold text-emerald-600">{piece.targetSellingPrice} €</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Channel Switcher & Output text */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
              {/* Channel Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                {[
                  { id: 'wallapop', label: 'Wallapop' },
                  { id: 'todocoleccion', label: 'Todocolección' },
                  { id: 'ebay', label: 'eBay' },
                  { id: 'etsy', label: 'Etsy' },
                  { id: 'instagram', label: 'Instagram' },
                  { id: 'ownWeb', label: 'Web pròpia o catàleg' }
                ].map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setActiveChannel(ch.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      activeChannel === ch.id
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>

              {/* Generated Content Box */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Títol de l'anunci:
                  </span>
                  <button
                    onClick={() => handleCopy(currentContent.title)}
                    className="text-xs text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1 hover:underline"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar títol</span>
                  </button>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white">
                  {currentContent.title}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Cos de l'anunci (adaptat al to del canal):
                  </span>
                  <button
                    onClick={() => handleCopy(currentContent.body)}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
                  >
                    {copiedChannel === activeChannel ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-900" />
                        <span>Copiat al porta-retalls!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar anunci sencer</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed font-sans min-h-[220px]">
                  {currentContent.body}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 2: CALCULADORA D'ENVIAMENT */}
      {subTab === 'calculadora' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Truck className="w-5 h-5 text-amber-500" />
              <span>Dades de volum i embalatge</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Llarg (cm)</label>
                  <input
                    type="number"
                    value={shippingL}
                    onChange={(e) => setShippingL(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Ample (cm)</label>
                  <input
                    type="number"
                    value={shippingW}
                    onChange={(e) => setShippingW(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Alt (cm)</label>
                  <input
                    type="number"
                    value={shippingH}
                    onChange={(e) => setShippingH(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Pes real estimatiu (kg)</label>
                <input
                  type="number"
                  value={shippingWeight}
                  onChange={(e) => setShippingWeight(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Nivell de Protecció d'Embalatge</label>
                <select
                  value={packagingType}
                  onChange={(e) => setPackagingType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold"
                >
                  <option value="cartro_reforcat">Cartró doble canal + bombolla (18 €)</option>
                  <option value="caixa_fusta">Caixa de fusta a mida per a antiquari (45 €)</option>
                  <option value="manta">Manta de brocanter amb film estirable (8 €)</option>
                </select>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700 space-y-1">
                <div className="flex justify-between text-slate-500">
                  <span>Pes Volumètric (L·W·H / 5000):</span>
                  <span className="font-mono font-bold">{volumetricWeight} kg</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                  <span>Pes Facturable Aplicat:</span>
                  <span className="font-mono">{billingWeight} kg</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Carrier Estimates */}
          <div className="lg:col-span-7 space-y-3">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  1. Paqueteria estàndard reforçada
                </h4>
                <p className="text-xs text-slate-400">Correos Express / SEUR (24-48h, a peu de carrer)</p>
              </div>
              <strong className="text-lg font-mono text-slate-900 dark:text-white">
                ~{courierStandard} €
              </strong>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 shadow-xs flex items-center justify-between bg-amber-50/20">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    2. Paletitzat protegit (més recomanat)
                  </h4>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                    Recomanat
                  </span>
                </div>
                <p className="text-xs text-slate-400">Dachser / Palletways (Sense risc de caiguda ni desnivell)</p>
              </div>
              <strong className="text-lg font-mono text-amber-700 dark:text-amber-300">
                ~{courierPallet} €
              </strong>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  3. Transportista privat especialitzat
                </h4>
                <p className="text-xs text-slate-400">Lliurament amb pujada a domicili, desembalatge i inspecció</p>
              </div>
              <strong className="text-lg font-mono text-slate-900 dark:text-white">
                ~{specializedTransport} €
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 3: RECOMANADOR DE CANALS */}
      {subTab === 'canals' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Matriu d'idoneïtat de canals de venda
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <strong className="text-slate-900 dark:text-white block">Wallapop Catalunya</strong>
                <span className="text-slate-400">Ideal per peces de rotació ràpida (&lt; 300 €) o compradors de proximitat.</span>
              </div>
              <div className="text-right">
                <span className="text-emerald-600 font-bold block">0% Comissió</span>
                <span className="text-slate-400">Velocitat: Ràpida</span>
              </div>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <div>
                <strong className="text-slate-900 dark:text-white block">Todocolección</strong>
                <span className="text-slate-400">Especialitzat en col·leccionistes estatals i compradors de patrimoni.</span>
              </div>
              <div className="text-right">
                <span className="text-slate-700 dark:text-slate-300 font-bold block">8.5% Comissió</span>
                <span className="text-slate-400">Velocitat: Mitjana</span>
              </div>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <div>
                <strong className="text-slate-900 dark:text-white block">Galeria privada o decoradors</strong>
                <span className="text-slate-400">Peces de gamma alta (&gt; 1.000 €). Permet assolir el marge màxim.</span>
              </div>
              <div className="text-right">
                <span className="text-emerald-600 font-bold block">Marge màxim</span>
                <span className="text-slate-400">Velocitat: Lenta</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
