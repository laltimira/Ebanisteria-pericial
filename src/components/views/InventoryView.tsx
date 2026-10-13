import React, { useState } from 'react';
import {
  Boxes,
  Plus,
  Search,
  Filter,
  Wrench,
  ShoppingBag,
  DollarSign,
  Tag,
  MapPin,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Edit2,
  Trash2,
  Layers,
  LayoutGrid,
  List,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { InventoryItem, InventoryStatus } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';

interface InventoryViewProps {
  inventory: InventoryItem[];
  onSaveItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
  onNavigateToRestoration: (item: InventoryItem) => void;
  onNavigateToListing: (item: InventoryItem) => void;
  language: Language;
  initialFilter?: string;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  onSaveItem,
  onDeleteItem,
  onNavigateToRestoration,
  onNavigateToListing,
  language,
  initialFilter = 'all'
}) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [statusFilter, setStatusFilter] = useState<string>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false);

  // Form state for creating a new piece
  const [newItem, setNewItem] = useState<Partial<InventoryItem>>({
    name: '',
    category: 'Còmodes',
    style: 'Carles IV / Neoclàssic',
    period: 'Finals s. XVIII',
    acquisitionCost: 150,
    restorationCostEstimated: 60,
    shippingCost: 30,
    estimatedMarketValue: 550,
    targetSellingPrice: 480,
    status: 'comprat',
    physicalLocation: 'Taller Principal (Gràcia)',
    materialsSummary: 'Fusta de noguera massissa, marqueteria fina',
    photos: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80'
    ]
  });

  // Filtered inventory
  const filtered = inventory.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.style.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.physicalLocation.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Calculate totals
  const totalInvested = inventory.reduce(
    (sum, i) => sum + (i.totalCost || i.acquisitionCost + (i.restorationCostActual || i.restorationCostEstimated || 0)),
    0
  );
  const totalMarketValue = inventory.reduce(
    (sum, i) => sum + (i.targetSellingPrice || i.estimatedMarketValue || 0),
    0
  );
  const totalRealizedProfit = inventory
    .filter((i) => i.status === 'venut' && i.profitActual)
    .reduce((sum, i) => sum + (i.profitActual || 0), 0);

  // Kanban status columns
  const KANBAN_COLUMNS: Array<{ status: InventoryStatus; title: string; color: string }> = [
    { status: 'comprat', title: 'Comprat / En espera', color: 'border-slate-300 dark:border-slate-700' },
    { status: 'en_restauracio', title: 'En Restauració', color: 'border-amber-400 dark:border-amber-600' },
    { status: 'preparat', title: 'Preparat per a Venda', color: 'border-blue-400 dark:border-blue-600' },
    { status: 'publicat', title: 'A la Venda', color: 'border-emerald-400 dark:border-emerald-600' },
    { status: 'venut', title: 'Venut', color: 'border-purple-400 dark:border-purple-600' }
  ];

  const handleCreateNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name) return;

    const totalCost =
      (Number(newItem.acquisitionCost) || 0) +
      (Number(newItem.restorationCostEstimated) || 0) +
      (Number(newItem.shippingCost) || 0);

    const created: InventoryItem = {
      id: `inv-${Date.now()}`,
      code: `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      name: newItem.name || 'Peça d\'inventari',
      category: newItem.category || 'Moble',
      style: newItem.style || 'Antic',
      period: newItem.period || 's. XIX',
      photos: newItem.photos || [],
      status: (newItem.status as InventoryStatus) || 'comprat',
      acquisitionCost: Number(newItem.acquisitionCost) || 0,
      restorationCostEstimated: Number(newItem.restorationCostEstimated) || 0,
      restorationCostActual: 0,
      shippingCost: Number(newItem.shippingCost) || 0,
      totalCost,
      estimatedMarketValue: Number(newItem.estimatedMarketValue) || 0,
      targetSellingPrice: Number(newItem.targetSellingPrice) || 0,
      physicalLocation: newItem.physicalLocation || 'Magatzem',
      materialsSummary: newItem.materialsSummary || '',
      opportunityScore: 78,
      createdAt: new Date().toLocaleDateString('ca-ES'),
      updatedAt: new Date().toLocaleDateString('ca-ES')
    };

    onSaveItem(created);
    setIsNewItemModalOpen(false);
  };

  const handleUpdateStatus = (item: InventoryItem, newStatus: InventoryStatus) => {
    const updated: InventoryItem = {
      ...item,
      status: newStatus,
      updatedAt: new Date().toLocaleDateString('ca-ES')
    };

    if (newStatus === 'venut' && !item.actualSoldPrice) {
      updated.actualSoldPrice = item.targetSellingPrice;
      updated.profitActual = (item.targetSellingPrice || 0) - (item.totalCost || 0);
      updated.roiActual = Math.round(((updated.profitActual || 0) / (item.totalCost || 1)) * 100);
      updated.soldDate = new Date().toLocaleDateString('ca-ES');
    }

    onSaveItem(updated);
    if (selectedItem?.id === item.id) {
      setSelectedItem(updated);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner KPI TailAdmin */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Peces en estoc
          </span>
          <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {inventory.length}
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            {inventory.filter((i) => i.status === 'publicat').length} actives en venda
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Capital Invertit Total
          </span>
          <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {totalInvested.toLocaleString()} €
          </div>
          <span className="text-[11px] text-slate-500 font-medium">Compra + restauració + transport</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Valor de Venda Previst
          </span>
          <div className="mt-1 text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
            {totalMarketValue.toLocaleString()} €
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold font-mono">
            +{Math.max(0, totalMarketValue - totalInvested).toLocaleString()} € marge
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Benefici Realitzat (Venudes)
          </span>
          <div className="mt-1 text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            +{totalRealizedProfit.toLocaleString()} €
          </div>
          <span className="text-[11px] text-emerald-600 font-medium">Operacions completades</span>
        </div>
      </div>

      {/* Control Header: Filters, Switcher, Add Button */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cerca per nom, codi, ubicació..."
              className="pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500 w-56"
            />
          </div>

          {/* Status selector */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value="all">Tots els estats ({inventory.length})</option>
            <option value="comprat">Comprat / Pendent</option>
            <option value="en_restauracio">En Restauració</option>
            <option value="preparat">Preparat</option>
            <option value="publicat">A la Venda</option>
            <option value="venut">Venut</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* Switch Kanban / Table */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              title="Vista Kanban"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              title="Vista Taula"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setIsNewItemModalOpen(true)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-2xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Afegir Peça</span>
          </button>
        </div>
      </div>

      {/* VIEW MODE: KANBAN BOARD */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
          {KANBAN_COLUMNS.map((col) => {
            const itemsInCol = filtered.filter((i) => i.status === col.status);
            return (
              <div
                key={col.status}
                className="bg-slate-100/60 dark:bg-slate-900/60 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {col.title}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                      {itemsInCol.length}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 min-h-[300px]">
                  {itemsInCol.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer space-y-2.5"
                    >
                      <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={item.photos[0]}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="font-mono">{item.code}</span>
                          <span>{item.category}</span>
                        </div>
                        <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 mt-0.5">
                          {item.name}
                        </h4>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Cost Total</span>
                          <strong className="font-mono text-slate-700 dark:text-slate-300">
                            {item.totalCost} €
                          </strong>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block">
                            {item.status === 'venut' ? 'Venda Real' : 'Preu Objectiu'}
                          </span>
                          <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                            {item.actualSoldPrice || item.targetSellingPrice} €
                          </strong>
                        </div>
                      </div>
                    </div>
                  ))}

                  {itemsInCol.length === 0 && (
                    <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                      Buit
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VIEW MODE: TABLE */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5 pl-5">Peça</th>
                  <th className="p-3.5">Estat</th>
                  <th className="p-3.5">Cost Total</th>
                  <th className="p-3.5">Preu Venda</th>
                  <th className="p-3.5">Marge Previst</th>
                  <th className="p-3.5">Ubicació</th>
                  <th className="p-3.5 text-right pr-5">Accions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="p-3.5 pl-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.photos[0]}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-100"
                        />
                        <div>
                          <strong className="text-slate-900 dark:text-white block">
                            {item.name}
                          </strong>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {item.code} • {item.style}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {item.status}
                      </span>
                    </td>

                    <td className="p-3.5 font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {item.totalCost} €
                    </td>

                    <td className="p-3.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {item.actualSoldPrice || item.targetSellingPrice} €
                    </td>

                    <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      +{(item.targetSellingPrice || 0) - (item.totalCost || 0)} €
                    </td>

                    <td className="p-3.5 text-slate-500 font-medium">
                      {item.physicalLocation}
                    </td>

                    <td className="p-3.5 text-right pr-5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(item);
                        }}
                        className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 rounded-lg text-xs font-semibold"
                      >
                        Fitxa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAIL MODAL FOR SELECTED PIECE */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-slate-400 block">{selectedItem.code}</span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedItem.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Tancar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={selectedItem.photos[0]}
                  alt={selectedItem.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">Estil & Època:</span>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {selectedItem.style} ({selectedItem.period})
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Materials:</span>
                  <p className="text-slate-700 dark:text-slate-300">
                    {selectedItem.materialsSummary || 'Fusta massissa'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Ubicació Física:</span>
                  <p className="text-slate-700 dark:text-slate-300">
                    {selectedItem.physicalLocation}
                  </p>
                </div>
              </div>
            </div>

            {/* Financial breakdown */}
            <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700 text-center text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Cost Adquisició</span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">
                  {selectedItem.acquisitionCost} €
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Cost Restauració</span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">
                  {selectedItem.restorationCostActual || selectedItem.restorationCostEstimated} €
                </strong>
              </div>
              <div>
                <span className="text-emerald-600 block text-[10px] font-bold">Preu Objectiu</span>
                <strong className="font-mono text-emerald-600 text-sm">
                  {selectedItem.targetSellingPrice} €
                </strong>
              </div>
            </div>

            {/* Status change buttons */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Canviar Estat de la Peça:
              </span>
              <div className="flex flex-wrap gap-2">
                {KANBAN_COLUMNS.map((col) => (
                  <button
                    key={col.status}
                    onClick={() => handleUpdateStatus(selectedItem, col.status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectedItem.status === col.status
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {col.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Operational Links */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  onNavigateToRestoration(selectedItem);
                  setSelectedItem(null);
                }}
                className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Pla de Restauració</span>
              </button>

              <button
                onClick={() => {
                  onNavigateToListing(selectedItem);
                  setSelectedItem(null);
                }}
                className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Generar Anunci Multicanal</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW PIECE MODAL */}
      {isNewItemModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateNew}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Afegir Nova Peça a l'Inventari
              </h3>
              <button
                type="button"
                onClick={() => setIsNewItemModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                Cancel·lar
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Nom de la peça *
                </label>
                <input
                  type="text"
                  required
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="ex. Còmoda Mallorquina de tres calaixos"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Categoria
                  </label>
                  <input
                    type="text"
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Estil Històric
                  </label>
                  <input
                    type="text"
                    value={newItem.style}
                    onChange={(e) => setNewItem({ ...newItem, style: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Preu Compra (€)
                  </label>
                  <input
                    type="number"
                    value={newItem.acquisitionCost}
                    onChange={(e) => setNewItem({ ...newItem, acquisitionCost: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Cost Rest. (€)
                  </label>
                  <input
                    type="number"
                    value={newItem.restorationCostEstimated}
                    onChange={(e) => setNewItem({ ...newItem, restorationCostEstimated: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Venda Objectiu (€)
                  </label>
                  <input
                    type="number"
                    value={newItem.targetSellingPrice}
                    onChange={(e) => setNewItem({ ...newItem, targetSellingPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Ubicació Física del Moble
                </label>
                <input
                  type="text"
                  value={newItem.physicalLocation}
                  onChange={(e) => setNewItem({ ...newItem, physicalLocation: e.target.value })}
                  placeholder="ex. Taller Carrer Girona, Box 4"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsNewItemModalOpen(false)}
                className="px-3 py-2 bg-slate-100 text-slate-600 rounded-xl font-semibold"
              >
                Cancel·lar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold"
              >
                Guardar a l'Inventari
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
