import React, { useState, useRef } from 'react';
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
  ArrowRight,
  X,
  GripVertical,
  ArrowRightLeft
} from 'lucide-react';
import { InventoryItem, InventoryStatus, WatchlistItem } from '../../types/crm.ts';
import { AppraisalDossier } from '../../types/peritaje.ts';
import { Language } from '../../i18n/translations.ts';
import { SaleRecordModal } from './SaleRecordModal.tsx';
import { getFurnitureDeduplicationKey, deduplicateInventory } from '../../db/storage.ts';

interface DraggedCardInfo {
  type: 'inventory' | 'evaluation' | 'watchlist';
  id: string;
  sourceStatus: string;
  item?: InventoryItem;
  dossier?: AppraisalDossier;
  watchlistItem?: WatchlistItem;
}

interface InventoryViewProps {
  inventory: InventoryItem[];
  evaluations?: AppraisalDossier[];
  watchlist?: WatchlistItem[];
  onSelectEvaluation?: (dossier: AppraisalDossier) => void;
  onEvaluateWatchlistItem?: (item: WatchlistItem) => void;
  onSaveItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
  onNavigateToRestoration: (item: InventoryItem) => void;
  onNavigateToListing: (item: InventoryItem) => void;
  language: Language;
  initialFilter?: string;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  evaluations = [],
  watchlist = [],
  onSelectEvaluation,
  onEvaluateWatchlistItem,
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
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false);
  const [saleModalItem, setSaleModalItem] = useState<InventoryItem | null>(null);
  const [draggedCard, setDraggedCard] = useState<DraggedCardInfo | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);
  const draggedCardRef = useRef<DraggedCardInfo | null>(null);

  React.useEffect(() => {
    if (initialFilter) {
      setStatusFilter(initialFilter);
    }
  }, [initialFilter]);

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

  // Clean & deduplicated inventory
  const cleanInventory = React.useMemo(() => deduplicateInventory(inventory), [inventory]);

  // Filtered inventory
  const filtered = cleanInventory.filter((item) => {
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

  // Conjunt de claus canòniques de mobles presents a l'inventari
  const inventoryCanonicalKeys = new Set(
    cleanInventory.map((i) => getFurnitureDeduplicationKey(i))
  );
  const existingInventoryDossierIds = new Set(
    cleanInventory.map((i) => i.dossierId).filter(Boolean)
  );
  const existingInventoryCodes = new Set(
    cleanInventory.map((i) => i.code?.toLowerCase().trim()).filter(Boolean)
  );

  const isDossierInInventory = (d: AppraisalDossier) => {
    const dId = d.id;
    const dExp = d.expedienteNumero?.toLowerCase().trim();
    const canonKey = getFurnitureDeduplicationKey({
      id: d.id,
      dossierId: d.id,
      code: d.expedienteNumero,
      name: d.identificacion?.nombre || d.identificacion?.tipologia
    });

    if (inventoryCanonicalKeys.has(canonKey)) return true;
    if (dId && existingInventoryDossierIds.has(dId)) return true;
    if (dExp && existingInventoryCodes.has(dExp)) return true;
    return false;
  };

  const isWatchlistInInventory = (w: WatchlistItem) => {
    const canonKey = getFurnitureDeduplicationKey({
      id: w.id,
      watchlistId: w.id,
      name: w.title
    });
    return (
      inventoryCanonicalKeys.has(canonKey) ||
      cleanInventory.some((i) => (i as any).watchlistId === w.id)
    );
  };

  // Filtered active appraisals for "En valoració" (excloent les que ja són a l'inventari)
  const filteredEvaluations = evaluations
    .filter((d) => !isDossierInInventory(d))
    .filter((d) => {
      if (statusFilter !== 'all' && statusFilter !== 'en_valoracio') return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const name = d.identificacion?.nombre?.toLowerCase() || '';
        const tipo = d.identificacion?.tipologia?.toLowerCase() || '';
        const exp = d.expedienteNumero?.toLowerCase() || '';
        if (!name.includes(q) && !tipo.includes(q) && !exp.includes(q)) return false;
      }
      return true;
    });

  // Filtered watchlist furniture for "En valoració" (excloent els que ja són a l'inventari)
  const filteredWatchlist = watchlist
    .filter((w) => !isWatchlistInInventory(w))
    .filter((w) => {
      if (statusFilter !== 'all' && statusFilter !== 'en_valoracio') return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const title = w.title?.toLowerCase() || '';
        const source = w.source?.toLowerCase() || '';
        if (!title.includes(q) && !source.includes(q)) return false;
      }
      return true;
    });

  const inventoryInValoracio = filtered.filter((i) => i.status === 'en_valoracio');
  const totalInValoracio = inventoryInValoracio.length + filteredEvaluations.length + filteredWatchlist.length;

  // Calculate totals
  const totalInvested = cleanInventory.reduce(
    (sum, i) => sum + (i.totalCost || i.acquisitionCost + (i.restorationCostActual || i.restorationCostEstimated || 0)),
    0
  );
  const totalMarketValue = cleanInventory.reduce(
    (sum, i) => sum + (i.targetSellingPrice || i.estimatedMarketValue || 0),
    0
  );
  const totalRealizedProfit = cleanInventory
    .filter((i) => i.status === 'venut' && i.profitActual)
    .reduce((sum, i) => sum + (i.profitActual || 0), 0);

  // Kanban status columns: En valoració is column 1 (sense 'preparat', renumerat 1 a 5)
  const KANBAN_COLUMNS: Array<{ status: string; title: string; color: string }> = [
    { status: 'en_valoracio', title: '1. En valoració', color: 'border-amber-400 dark:border-amber-600' },
    { status: 'comprat', title: '2. Comprat / Magatzem', color: 'border-slate-300 dark:border-slate-700' },
    { status: 'en_restauracio', title: '3. En restauració', color: 'border-blue-400 dark:border-blue-600' },
    { status: 'publicat', title: '4. A la venda', color: 'border-emerald-400 dark:border-emerald-600' },
    { status: 'venut', title: '5. Venut', color: 'border-purple-400 dark:border-purple-600' }
  ];

  const handleCreateNew = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = (newItem.name || '').trim();
    if (!cleanName) return;

    const totalCost =
      (Number(newItem.acquisitionCost) || 0) +
      (Number(newItem.restorationCostEstimated) || 0) +
      (Number(newItem.shippingCost) || 0);

    const created: InventoryItem = {
      id: `inv-${Date.now()}`,
      code: `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      name: cleanName,
      category: newItem.category || 'Moble',
      style: newItem.style || 'Antic',
      period: newItem.period || 's. XIX',
      photos: newItem.photos && newItem.photos.length > 0 ? newItem.photos : [
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80'
      ],
      status: (newItem.status as InventoryStatus) || 'comprat',
      acquisitionCost: Number(newItem.acquisitionCost) || 0,
      restorationCostEstimated: Number(newItem.restorationCostEstimated) || 0,
      restorationCostActual: 0,
      shippingCost: Number(newItem.shippingCost) || 0,
      totalCost,
      estimatedMarketValue: Number(newItem.estimatedMarketValue) || 0,
      targetSellingPrice: Number(newItem.targetSellingPrice) || 0,
      physicalLocation: newItem.physicalLocation || 'Taller Principal (Gràcia)',
      materialsSummary: newItem.materialsSummary || '',
      opportunityScore: 78,
      createdAt: new Date().toLocaleDateString('ca-ES'),
      updatedAt: new Date().toLocaleDateString('ca-ES')
    };

    onSaveItem(created);
    setNewItem({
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
    setIsNewItemModalOpen(false);
  };

  const handleUpdateStatus = (item: InventoryItem, newStatus: InventoryStatus) => {
    if (newStatus === 'venut') {
      setSaleModalItem(item);
      return;
    }

    const updated: InventoryItem = {
      ...item,
      status: newStatus,
      // Quan es mou a una fase anterior (no venut), restablim les dades de venda
      actualSoldPrice: undefined,
      profitActual: undefined,
      buyerId: undefined,
      buyerName: undefined,
      soldDate: undefined,
      soldChannel: undefined,
      updatedAt: new Date().toLocaleDateString('ca-ES')
    };

    onSaveItem(updated);
    if (selectedItem?.id === item.id) {
      setSelectedItem(updated);
    }
  };

  const handleDropToStatus = (itemId: string, targetStatus: InventoryStatus) => {
    const item = cleanInventory.find((i) => i.id === itemId) || inventory.find((i) => i.id === itemId);
    if (!item) return;
    handleExecuteDrop({ type: 'inventory', id: itemId, sourceStatus: item.status, item }, targetStatus);
  };

  const handleExecuteDrop = (card: DraggedCardInfo, targetStatus: string) => {
    // Si es deixa anar a la mateixa columna, no cal fer res
    if (card.sourceStatus === targetStatus) return;

    if (card.type === 'inventory') {
      const item = card.item || cleanInventory.find((i) => i.id === card.id) || inventory.find((i) => i.id === card.id);
      if (!item) return;

      if (targetStatus === 'venut') {
        setSaleModalItem(item);
      } else {
        handleUpdateStatus(item, targetStatus as InventoryStatus);
      }
    } else if (card.type === 'evaluation') {
      const dossier = card.dossier || evaluations.find((e) => (e.id || e.expedienteNumero) === card.id);
      if (!dossier) return;

      const dossierKey = dossier.id || dossier.expedienteNumero || '';
      const canonicalKey = getFurnitureDeduplicationKey({
        id: dossier.id,
        dossierId: dossierKey,
        code: dossier.expedienteNumero,
        name: dossier.identificacion?.nombre || dossier.identificacion?.tipologia
      });

      const purchase =
        dossier.clientMetadata?.purchasePrice ??
        dossier.analisisInversion?.precioCompraIngresado ??
        0;
      const sale =
        dossier.analisisInversion?.precioVentaRealista ||
        dossier.valoracionEconomica?.valorEstimadoAnticuario ||
        0;
      const restCost = dossier.analisisInversion?.costesRestauracionEstimados || 0;

      // Si ja existeix aquesta peça a l'inventari, actualitzem el seu estat conservant intactes els preus
      const existing = cleanInventory.find(
        (i) =>
          getFurnitureDeduplicationKey(i) === canonicalKey ||
          (i.dossierId && i.dossierId === dossierKey) ||
          (dossier.expedienteNumero && i.code?.toLowerCase().trim() === dossier.expedienteNumero.toLowerCase().trim())
      );

      if (existing) {
        const updatedExisting: InventoryItem = {
          ...existing,
          status: targetStatus as InventoryStatus,
          acquisitionCost: existing.acquisitionCost || purchase,
          targetSellingPrice: existing.targetSellingPrice || sale,
          estimatedMarketValue: existing.estimatedMarketValue || sale,
          totalCost: existing.totalCost || (existing.acquisitionCost || purchase) + (existing.restorationCostEstimated || restCost),
          updatedAt: new Date().toLocaleDateString('ca-ES')
        };

        if (targetStatus === 'venut') {
          setSaleModalItem(updatedExisting);
        } else {
          onSaveItem(updatedExisting);
        }
        return;
      }

      const photo =
        dossier.clientMetadata?.mediaList?.[0]?.url ||
        (dossier as any).fotografias?.[0]?.url ||
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80';

      const newItem: InventoryItem = {
        id: dossier.id ? (dossier.id.startsWith('inv-') ? dossier.id : `inv-${dossier.id}`) : `inv-${Date.now()}`,
        code: dossier.expedienteNumero || `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        dossierId: dossierKey,
        name: dossier.identificacion?.nombre || dossier.identificacion?.tipologia || 'Moble en peritatge',
        category: dossier.identificacion?.tipologia || 'Moble',
        style: dossier.identificacion?.estilo || 'Antic',
        period: dossier.identificacion?.periodoEstimado || 's. XIX',
        photos: [photo],
        status: targetStatus as InventoryStatus,
        acquisitionCost: purchase,
        restorationCostEstimated: restCost,
        restorationCostActual: 0,
        shippingCost: 0,
        totalCost: purchase + restCost,
        estimatedMarketValue: sale,
        targetSellingPrice: sale,
        physicalLocation: 'Taller Principal (Gràcia)',
        materialsSummary: (dossier.identificacion as any)?.materialesPrincipales?.join(', ') || (dossier as any).materialesYTecnicas?.materialPrincipal || '',
        opportunityScore: 85,
        createdAt: new Date().toLocaleDateString('ca-ES'),
        updatedAt: new Date().toLocaleDateString('ca-ES')
      };

      if (targetStatus === 'venut') {
        setSaleModalItem(newItem);
      } else {
        onSaveItem(newItem);
      }
    } else if (card.type === 'watchlist') {
      const wItem = card.watchlistItem || watchlist.find((w) => w.id === card.id);
      if (!wItem) return;

      const purchase = wItem.currentPrice || wItem.initialPrice || 0;
      const sale = wItem.probableValue || (purchase ? Math.round(purchase * 2) : 250);

      const canonicalKey = getFurnitureDeduplicationKey({
        id: wItem.id,
        watchlistId: wItem.id,
        name: wItem.title
      });

      const existing = cleanInventory.find(
        (i) =>
          getFurnitureDeduplicationKey(i) === canonicalKey ||
          (i as any).watchlistId === wItem.id
      );

      if (existing) {
        const updatedExisting: InventoryItem = {
          ...existing,
          status: targetStatus as InventoryStatus,
          acquisitionCost: existing.acquisitionCost || purchase,
          targetSellingPrice: existing.targetSellingPrice || sale,
          estimatedMarketValue: existing.estimatedMarketValue || sale,
          totalCost: existing.totalCost || existing.acquisitionCost || purchase,
          updatedAt: new Date().toLocaleDateString('ca-ES')
        };

        if (targetStatus === 'venut') {
          setSaleModalItem(updatedExisting);
        } else {
          onSaveItem(updatedExisting);
        }
        return;
      }

      const newItem: InventoryItem = {
        id: `inv-${wItem.id}`,
        code: `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        name: wItem.title || 'Moble de cerca',
        category: wItem.category || 'Moble',
        style: 'Antic',
        period: 's. XIX',
        photos: [wItem.imageUrl || 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80'],
        status: targetStatus as InventoryStatus,
        acquisitionCost: purchase,
        restorationCostEstimated: 40,
        restorationCostActual: 0,
        shippingCost: 0,
        totalCost: purchase + 40,
        estimatedMarketValue: sale,
        targetSellingPrice: sale,
        physicalLocation: 'Taller Principal (Gràcia)',
        materialsSummary: '',
        opportunityScore: 80,
        createdAt: new Date().toLocaleDateString('ca-ES'),
        updatedAt: new Date().toLocaleDateString('ca-ES')
      };
      (newItem as any).watchlistId = wItem.id;

      if (targetStatus === 'venut') {
        setSaleModalItem(newItem);
      } else {
        onSaveItem(newItem);
      }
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
            {cleanInventory.length}
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            {cleanInventory.filter((i) => i.status === 'publicat').length} actives en venda
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Capital invertit total
          </span>
          <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {totalInvested.toLocaleString()} €
          </div>
          <span className="text-[11px] text-slate-500 font-medium">Compra + restauració + transport</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Valor de venda previst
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
            Benefici realitzat (venudes)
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
            <option value="all">Tots els estats ({cleanInventory.length + totalInValoracio})</option>
            <option value="en_valoracio">En valoració ({totalInValoracio})</option>
            <option value="comprat">Comprat o pendent ({cleanInventory.filter(i => i.status === 'comprat').length})</option>
            <option value="en_restauracio">En restauració ({cleanInventory.filter(i => i.status === 'en_restauracio').length})</option>
            <option value="publicat">A la venda ({cleanInventory.filter(i => i.status === 'publicat' || i.status === 'preparat').length})</option>
            <option value="venut">Venut ({cleanInventory.filter(i => i.status === 'venut').length})</option>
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
            <span>Afegir peça</span>
          </button>
        </div>
      </div>

      {/* VIEW MODE: KANBAN BOARD */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
          {KANBAN_COLUMNS.filter((c) => statusFilter === 'all' || c.status === statusFilter).map((col) => {
            if (col.status === 'en_valoracio') {
              const totalValItems = inventoryInValoracio.length + filteredEvaluations.length + filteredWatchlist.length;
              const isCol1DropTarget = dragOverCol === col.status && draggedCard?.sourceStatus !== col.status;

              return (
                <div
                  key={col.status}
                  data-kanban-col={col.status}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverCol !== col.status) setDragOverCol(col.status);
                  }}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverCol(col.status);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    const related = e.relatedTarget as Node | null;
                    if (!e.currentTarget.contains(related)) {
                      if (dragOverCol === col.status) setDragOverCol(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverCol(null);
                    const card = draggedCardRef.current;
                    if (card) handleExecuteDrop(card, col.status);
                    draggedCardRef.current = null;
                    setDraggedCard(null);
                  }}
                  className={`rounded-2xl p-3 border space-y-3 transition-all duration-150 ${
                    isCol1DropTarget
                      ? 'ring-2 ring-amber-500 bg-amber-100/50 dark:bg-amber-950/40 border-amber-400 dark:border-amber-600 shadow-md scale-[1.01]'
                      : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between px-1 pointer-events-none select-none">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-amber-950 dark:text-amber-200">
                        {col.title}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100 font-bold">
                        {totalValItems}
                      </span>
                    </div>
                    {isCol1DropTarget && (
                      <span className="text-[9px] font-bold text-amber-700 dark:text-amber-300 bg-amber-200/60 dark:bg-amber-900/60 px-1.5 py-0.5 rounded-md animate-pulse">
                        Deixa anar aquí
                      </span>
                    )}
                  </div>

                  <div className="space-y-3 min-h-[300px]">
                    {isCol1DropTarget && (
                      <div className="p-3 border-2 border-dashed border-amber-400 dark:border-amber-500 bg-amber-100/50 dark:bg-amber-950/40 rounded-xl text-center text-xs font-bold text-amber-800 dark:text-amber-200 animate-pulse pointer-events-none">
                        Deixa anar per moure a Valoració
                      </div>
                    )}

                    {/* Mobles d'inventari en valoració */}
                    {inventoryInValoracio.map((item) => {
                      const isBeingDragged = draggedCard?.id === item.id;
                      return (
                        <div
                          key={item.id}
                          draggable={true}
                          onDragStart={(e) => {
                            if ((e.target as HTMLElement).closest('button, select, input, a, textarea')) {
                              e.preventDefault();
                              return;
                            }
                            const info: DraggedCardInfo = {
                              type: 'inventory',
                              id: item.id,
                              sourceStatus: item.status,
                              item
                            };
                            draggedCardRef.current = info;
                            setDraggedCard(info);
                            e.dataTransfer.setData('text/plain', item.id);
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragEnd={() => {
                            draggedCardRef.current = null;
                            setDraggedCard(null);
                            setDragOverCol(null);
                          }}
                          onClick={() => setSelectedItem(item)}
                          className={`kanban-card bg-white dark:bg-slate-900 border rounded-xl p-3 shadow-xs hover:border-amber-400 dark:hover:border-amber-600 transition-all cursor-grab active:cursor-grabbing space-y-2.5 group select-none ${
                            isBeingDragged
                              ? 'opacity-40 border-dashed border-amber-500 scale-[0.98]'
                              : 'border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 group select-none">
                            <img
                              src={item.photos[0]}
                              alt={item.name}
                              draggable={false}
                              className="w-full h-full object-cover select-none pointer-events-none"
                            />
                            <button
                              type="button"
                              draggable={false}
                              onMouseDown={(e) => e.stopPropagation()}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                setItemToDelete(item);
                              }}
                              className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-slate-900/80 hover:bg-rose-600 text-white backdrop-blur-xs transition-colors cursor-pointer shadow-xs opacity-90 hover:opacity-100 z-10"
                              title="Eliminar de l'inventari"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-[10px] text-slate-400 select-none">
                              <div className="flex items-center gap-1.5 pointer-events-none">
                                <GripVertical className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors shrink-0" />
                                <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">{item.code}</span>
                              </div>
                              <div
                                className="flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                                onPointerDown={(e) => e.stopPropagation()}
                                onMouseDown={(e) => e.stopPropagation()}
                              >
                                <select
                                  value={item.status === 'preparat' ? 'publicat' : item.status}
                                  draggable={false}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    const target = e.target.value as InventoryStatus;
                                    if (target !== item.status) {
                                      handleDropToStatus(item.id, target);
                                    }
                                  }}
                                  title="Moure peça a una altra fase"
                                  className="text-[10px] py-0.5 px-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer transition-colors"
                                >
                                  <option value="en_valoracio">1. Valoració</option>
                                  <option value="comprat">2. Comprat</option>
                                  <option value="en_restauracio">3. Restauració</option>
                                  <option value="publicat">4. A la venda</option>
                                  <option value="venut">5. Venut</option>
                                </select>
                              </div>
                            </div>
                            <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 mt-1 select-none pointer-events-none">
                              {item.name}
                            </h4>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-xs select-none pointer-events-none">
                            <div>
                              <span className="text-[10px] text-slate-400 block">Preu Compra</span>
                              <strong className="font-mono text-slate-700 dark:text-slate-300">
                                {item.acquisitionCost} €
                              </strong>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 block">Preu Venda</span>
                              <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                                {item.targetSellingPrice} €
                              </strong>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {/* Avaluacions existents */}
                    {filteredEvaluations.map((dossier) => {
                      const photo =
                        dossier.clientMetadata?.mediaList?.[0]?.url ||
                        (dossier as any).fotografias?.[0]?.url ||
                        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80';
                      const purchase = dossier.analisisInversion?.precioCompraIngresado || dossier.clientMetadata?.purchasePrice || 0;
                      const sale = dossier.analisisInversion?.precioVentaRealista || dossier.valoracionEconomica?.valorEstimadoAnticuario || 0;
                      const cardId = dossier.id || dossier.expedienteNumero;
                      const isBeingDragged = draggedCard?.id === cardId;

                      return (
                        <div
                          key={cardId}
                          draggable={true}
                          onDragStart={(e) => {
                            if ((e.target as HTMLElement).closest('button, select, input, a, textarea')) {
                              e.preventDefault();
                              return;
                            }
                            const info: DraggedCardInfo = {
                              type: 'evaluation',
                              id: cardId,
                              sourceStatus: 'en_valoracio',
                              dossier
                            };
                            draggedCardRef.current = info;
                            setDraggedCard(info);
                            e.dataTransfer.setData('text/plain', cardId);
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragEnd={() => {
                            draggedCardRef.current = null;
                            setDraggedCard(null);
                            setDragOverCol(null);
                          }}
                          onClick={() => onSelectEvaluation?.(dossier)}
                          className={`kanban-card bg-white dark:bg-slate-900 border rounded-xl p-3 shadow-xs hover:border-amber-500 hover:shadow-md transition-all cursor-grab active:cursor-grabbing space-y-2.5 relative group select-none ${
                            isBeingDragged
                              ? 'opacity-40 border-dashed border-amber-500 scale-[0.98]'
                              : 'border-amber-300 dark:border-amber-700/60'
                          }`}
                        >
                          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800">
                            <img src={photo} alt="" draggable={false} className="w-full h-full object-cover pointer-events-none select-none" />
                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-amber-600/90 text-white font-bold text-[9px] uppercase tracking-wider backdrop-blur-xs">
                              Avaluació activa
                            </span>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-[10px] text-slate-400">
                              <span className="font-mono text-amber-700 dark:text-amber-300 font-semibold">{dossier.expedienteNumero}</span>
                              <span className="truncate max-w-[85px]">{dossier.identificacion?.tipologia || 'Moble'}</span>
                            </div>
                            <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 mt-0.5">
                              {dossier.identificacion?.nombre || dossier.identificacion?.tipologia || 'Moble en peritatge'}
                            </h4>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                            <div>
                              <span className="text-[10px] text-slate-400 block">Preu Compra</span>
                              <strong className="font-mono text-slate-700 dark:text-slate-300">{purchase} €</strong>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 block">Preu Venda</span>
                              <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                                {sale} €
                              </strong>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Mobles del Wishlist */}
                    {filteredWatchlist.map((wItem) => {
                      const isBeingDragged = draggedCard?.id === wItem.id;
                      return (
                        <div
                          key={wItem.id}
                          draggable={true}
                          onDragStart={(e) => {
                            if ((e.target as HTMLElement).closest('button, select, input, a, textarea')) {
                              e.preventDefault();
                              return;
                            }
                            const info: DraggedCardInfo = {
                              type: 'watchlist',
                              id: wItem.id,
                              sourceStatus: 'en_valoracio',
                              watchlistItem: wItem
                            };
                            draggedCardRef.current = info;
                            setDraggedCard(info);
                            e.dataTransfer.setData('text/plain', wItem.id);
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragEnd={() => {
                            draggedCardRef.current = null;
                            setDraggedCard(null);
                            setDragOverCol(null);
                          }}
                          onClick={() => onEvaluateWatchlistItem?.(wItem)}
                          className={`kanban-card bg-white dark:bg-slate-900 border rounded-xl p-3 shadow-xs hover:border-purple-400 hover:shadow-md transition-all cursor-grab active:cursor-grabbing space-y-2.5 relative group select-none ${
                            isBeingDragged
                              ? 'opacity-40 border-dashed border-purple-500 scale-[0.98]'
                              : 'border-purple-200 dark:border-purple-800/60'
                          }`}
                        >
                          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800">
                            <img
                              src={wItem.imageUrl || 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80'}
                              alt=""
                              draggable={false}
                              className="w-full h-full object-cover pointer-events-none select-none"
                            />
                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-purple-600/90 text-white font-bold text-[9px] uppercase tracking-wider backdrop-blur-xs">
                              Wishlist / Seguit
                            </span>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-[10px] text-slate-400">
                              <span className="font-mono text-purple-600 dark:text-purple-400 font-semibold">{wItem.source || 'En línia'}</span>
                              <span className="truncate max-w-[85px]">{wItem.category || 'Moble'}</span>
                            </div>
                            <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 mt-0.5">
                              {wItem.title}
                            </h4>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                            <div>
                              <span className="text-[10px] text-slate-400 block">Preu Compra</span>
                              <strong className="font-mono text-slate-700 dark:text-slate-300">
                                {wItem.currentPrice || wItem.initialPrice || 0} €
                              </strong>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 block">Preu Venda</span>
                              <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                                {wItem.probableValue || Math.round((wItem.currentPrice || 0) * 2)} €
                              </strong>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {totalValItems === 0 && (
                      <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-amber-200 dark:border-amber-800 rounded-xl">
                        Cap moble en valoració
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            const itemsInCol = filtered.filter((i) =>
              col.status === 'publicat'
                ? i.status === 'publicat' || i.status === 'preparat'
                : i.status === col.status
            );
            const isDropTarget = dragOverCol === col.status && draggedCard?.sourceStatus !== col.status;

            return (
              <div
                key={col.status}
                data-kanban-col={col.status}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverCol !== col.status) setDragOverCol(col.status);
                }}
                onDragEnter={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragOverCol(col.status);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  const related = e.relatedTarget as Node | null;
                  if (!e.currentTarget.contains(related)) {
                    if (dragOverCol === col.status) setDragOverCol(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragOverCol(null);
                  const card = draggedCardRef.current;
                  if (card) handleExecuteDrop(card, col.status);
                  draggedCardRef.current = null;
                  setDraggedCard(null);
                }}
                className={`rounded-2xl p-3 border space-y-3 transition-all duration-150 ${
                  isDropTarget
                    ? 'ring-2 ring-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600 shadow-md scale-[1.01]'
                    : 'bg-slate-100/60 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between px-1 pointer-events-none select-none">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {col.title}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                      {itemsInCol.length}
                    </span>
                  </div>
                  {isDropTarget && (
                    <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/50 px-1.5 py-0.5 rounded-md animate-pulse">
                      Deixa anar aquí
                    </span>
                  )}
                </div>

                <div
                  className="space-y-3 min-h-[300px]"
                  data-kanban-col={col.status}
                >
                  {isDropTarget && (
                    <div className="p-3 border-2 border-dashed border-indigo-400 dark:border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 rounded-xl text-center text-xs font-bold text-indigo-700 dark:text-indigo-300 animate-pulse pointer-events-none">
                      Deixa anar per moure la peça aquí
                    </div>
                  )}

                  {itemsInCol.map((item) => {
                    const isBeingDragged = draggedCard?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        draggable={true}
                        onDragStart={(e) => {
                          if ((e.target as HTMLElement).closest('button, select, input, a, textarea')) {
                            e.preventDefault();
                            return;
                          }
                          const info: DraggedCardInfo = {
                            type: 'inventory',
                            id: item.id,
                            sourceStatus: item.status,
                            item
                          };
                          draggedCardRef.current = info;
                          setDraggedCard(info);
                          e.dataTransfer.setData('text/plain', item.id);
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragEnd={() => {
                          draggedCardRef.current = null;
                          setDraggedCard(null);
                          setDragOverCol(null);
                        }}
                        onClick={() => setSelectedItem(item)}
                        className={`kanban-card bg-white dark:bg-slate-900 border rounded-xl p-3 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-grab active:cursor-grabbing space-y-2.5 group select-none ${
                          isBeingDragged
                            ? 'opacity-40 border-dashed border-indigo-400 dark:border-indigo-600 scale-[0.98]'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 group select-none">
                          <img
                            src={item.photos[0]}
                            alt={item.name}
                            draggable={false}
                            className="w-full h-full object-cover select-none pointer-events-none"
                          />
                          <button
                            type="button"
                            draggable={false}
                            onMouseDown={(e) => e.stopPropagation()}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              setItemToDelete(item);
                            }}
                            className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-slate-900/80 hover:bg-rose-600 text-white backdrop-blur-xs transition-colors cursor-pointer shadow-xs opacity-90 hover:opacity-100 z-10"
                            title="Eliminar de l'inventari"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 select-none">
                            <div className="flex items-center gap-1.5 pointer-events-none">
                              <GripVertical className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors shrink-0" />
                              <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">{item.code}</span>
                            </div>
                            <div
                              className="flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                              onPointerDown={(e) => e.stopPropagation()}
                              onMouseDown={(e) => e.stopPropagation()}
                            >
                              <select
                                value={item.status === 'preparat' ? 'publicat' : item.status}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  const target = e.target.value as InventoryStatus;
                                  if (target !== item.status) {
                                    handleDropToStatus(item.id, target);
                                  }
                                }}
                                title="Moure peça a una altra fase"
                                className="text-[10px] py-0.5 px-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer transition-colors"
                              >
                                <option value="en_valoracio">1. Valoració</option>
                                <option value="comprat">2. Comprat</option>
                                <option value="en_restauracio">3. Restauració</option>
                                <option value="publicat">4. A la venda</option>
                                <option value="venut">5. Venut</option>
                              </select>
                            </div>
                          </div>
                          <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 mt-1 select-none pointer-events-none">
                            {item.name}
                          </h4>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-xs select-none pointer-events-none">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Preu Compra</span>
                            <strong className="font-mono text-slate-700 dark:text-slate-300">
                              {item.acquisitionCost} €
                            </strong>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block">
                              {item.status === 'venut' && item.actualSoldPrice ? 'Venda Real' : 'Preu Venda'}
                            </span>
                            <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                              {item.status === 'venut' && item.actualSoldPrice ? item.actualSoldPrice : item.targetSellingPrice} €
                            </strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {itemsInCol.length === 0 && (
                    <div
                      className={`p-6 text-center text-xs rounded-xl border border-dashed transition-all ${
                        isDropTarget
                          ? 'border-indigo-400 text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-100/30 dark:bg-indigo-900/20'
                          : 'border-slate-200 dark:border-slate-800 text-slate-400'
                      }`}
                    >
                      {isDropTarget ? 'Deixa anar aquí per moure la peça' : 'Buit (arrossega una peça aquí)'}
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
                  <th className="p-3.5">Cost total</th>
                  <th className="p-3.5">Preu de venda</th>
                  <th className="p-3.5">Marge previst</th>
                  <th className="p-3.5">Ubicació</th>
                  <th className="p-3.5 text-right pr-5">Accions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {/* 1. Files d'avaluacions en valoració */}
                {filteredEvaluations.map((dossier) => {
                  const photo =
                    dossier.clientMetadata?.mediaList?.[0]?.url ||
                    (dossier as any).fotografias?.[0]?.url ||
                    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80';
                  const purchase = dossier.analisisInversion?.precioCompraIngresado || dossier.clientMetadata?.purchasePrice || 0;
                  const sale = dossier.analisisInversion?.precioVentaRealista || dossier.valoracionEconomica?.valorEstimadoAnticuario || 0;
                  const margin = Math.max(0, sale - purchase);
                  return (
                    <tr
                      key={dossier.id || dossier.expedienteNumero}
                      onClick={() => onSelectEvaluation?.(dossier)}
                      className="hover:bg-amber-50/50 dark:hover:bg-amber-950/20 cursor-pointer transition-colors"
                    >
                      <td className="p-3.5 pl-5">
                        <div className="flex items-center gap-3">
                          <img src={photo} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                          <div>
                            <strong className="text-slate-900 dark:text-white block">
                              {dossier.identificacion?.nombre || dossier.identificacion?.tipologia || 'Moble en valoració'}
                            </strong>
                            <span className="text-[10px] text-amber-700 dark:text-amber-400 font-mono font-semibold">
                              {dossier.expedienteNumero} • {dossier.identificacion?.tipologia || 'Moble'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                          En valoració (Avaluació)
                        </span>
                      </td>
                      <td className="p-3.5 font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {purchase} €
                      </td>
                      <td className="p-3.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {sale} €
                      </td>
                      <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                        +{margin} €
                      </td>
                      <td className="p-3.5 text-slate-500 font-medium">
                        Peritatge actiu
                      </td>
                      <td className="p-3.5 text-right pr-5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectEvaluation?.(dossier);
                          }}
                          className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Veure expedient
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {/* 2. Files de Wishlist */}
                {filteredWatchlist.map((wItem) => {
                  const currentPrice = wItem.currentPrice || wItem.initialPrice || 0;
                  const estimatedVal = wItem.probableValue || Math.round(currentPrice * 1.8);
                  return (
                    <tr
                      key={wItem.id}
                      onClick={() => onEvaluateWatchlistItem?.(wItem)}
                      className="hover:bg-purple-50/50 dark:hover:bg-purple-950/20 cursor-pointer transition-colors"
                    >
                      <td className="p-3.5 pl-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={wItem.imageUrl || 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80'}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover bg-slate-100"
                          />
                          <div>
                            <strong className="text-slate-900 dark:text-white block">
                              {wItem.title}
                            </strong>
                            <span className="text-[10px] text-purple-600 dark:text-purple-400 font-mono font-semibold">
                              {wItem.source || 'En línia'} • {wItem.category || 'Moble'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300">
                          En valoració (Wishlist)
                        </span>
                      </td>
                      <td className="p-3.5 font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {currentPrice} €
                      </td>
                      <td className="p-3.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {estimatedVal} €
                      </td>
                      <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                        +{Math.max(0, estimatedVal - currentPrice)} €
                      </td>
                      <td className="p-3.5 text-slate-500 font-medium">
                        Seguiment extern
                      </td>
                      <td className="p-3.5 text-right pr-5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEvaluateWatchlistItem?.(wItem);
                          }}
                          className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Avaluar moble
                        </button>
                      </td>
                    </tr>
                  );
                })}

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
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {item.status}
                      </span>
                    </td>

                    <td className="p-3.5 font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {item.totalCost} €
                    </td>

                    <td className="p-3.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {(item.status === 'venut' && item.actualSoldPrice ? item.actualSoldPrice : item.targetSellingPrice)} €
                    </td>

                    <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      +{(item.targetSellingPrice || 0) - (item.totalCost || 0)} €
                    </td>

                    <td className="p-3.5 text-slate-500 font-medium">
                      {item.physicalLocation}
                    </td>

                    <td className="p-3.5 text-right pr-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItem(item);
                          }}
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Fitxa
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setItemToDelete(item);
                          }}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Eliminar de l'inventari"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
                  <span className="text-slate-400">Estil i època:</span>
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
                  <span className="text-slate-400">Ubicació física:</span>
                  <p className="text-slate-700 dark:text-slate-300">
                    {selectedItem.physicalLocation}
                  </p>
                </div>
              </div>
            </div>

            {/* Financial breakdown */}
            <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700 text-center text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Cost d'adquisició</span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">
                  {selectedItem.acquisitionCost} €
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Cost de restauració</span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">
                  {selectedItem.restorationCostActual || selectedItem.restorationCostEstimated} €
                </strong>
              </div>
              <div>
                <span className="text-emerald-600 block text-[10px] font-bold">Preu objectiu</span>
                <strong className="font-mono text-emerald-600 text-sm">
                  {selectedItem.targetSellingPrice} €
                </strong>
              </div>
            </div>

            {/* Status change buttons */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Canviar estat de la peça:
              </span>
              <div className="flex flex-wrap gap-2">
                {KANBAN_COLUMNS.filter((c) => c.status !== 'en_valoracio').map((col) => (
                  <button
                    key={col.status}
                    onClick={() => handleUpdateStatus(selectedItem, col.status as InventoryStatus)}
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setItemToDelete(selectedItem);
                }}
                className="px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar peça de l'inventari</span>
              </button>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateToRestoration(selectedItem);
                    setSelectedItem(null);
                  }}
                  className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Pla de restauració</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onNavigateToListing(selectedItem);
                    setSelectedItem(null);
                  }}
                  className="px-3 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Generar anunci multicanal</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓ PER ELIMINAR ARTICLE DE L'INVENTARI */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-rose-50/40 dark:bg-rose-950/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    Eliminar peça de l'inventari
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    {itemToDelete.code}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Segur que vols eliminar definitivament aquesta peça de l'inventari?
              </p>

              {/* Resum de la peça */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-center gap-3">
                {itemToDelete.photos?.[0] && (
                  <img
                    src={itemToDelete.photos[0]}
                    alt={itemToDelete.name}
                    className="w-14 h-14 rounded-lg object-cover bg-slate-200 dark:bg-slate-700 shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <strong className="text-sm text-slate-900 dark:text-white block truncate">
                    {itemToDelete.name}
                  </strong>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                    {itemToDelete.category} · {itemToDelete.style}
                  </span>
                  <span className="text-[11px] font-mono text-slate-700 dark:text-slate-300 font-semibold block mt-0.5">
                    Cost: {itemToDelete.totalCost} € · Preu: {itemToDelete.targetSellingPrice} €
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-[11px] text-amber-900 dark:text-amber-300 leading-relaxed">
                <strong>Atenció:</strong> S'eliminarà el registre de costos, estat d'estoc i seguiment de taller d'aquesta peça. Aquesta acció no es pot desfer.
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
              >
                Cancel·lar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteItem(itemToDelete.id);
                  if (selectedItem?.id === itemToDelete.id) {
                    setSelectedItem(null);
                  }
                  setItemToDelete(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 cursor-pointer shadow-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar de l'inventari</span>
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
                Afegir nova peça a l'inventari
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
                    Estil històric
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
                    Preu de compra (€)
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
                    Cost rest. (€)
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
                    Venda objectiu (€)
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
                  Ubicació física del moble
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
                Desar a l'inventari
              </button>
            </div>
          </form>
        </div>
      )}


      {/* Modal intermitja de registre de venda i client */}
      {saleModalItem && (
        <SaleRecordModal
          item={saleModalItem}
          isOpen={!!saleModalItem}
          onClose={() => setSaleModalItem(null)}
          onConfirmSale={(updated) => {
            onSaveItem(updated);
            if (selectedItem?.id === updated.id) {
              setSelectedItem(updated);
            }
            setSaleModalItem(null);
          }}
        />
      )}
    </div>
  );
};
