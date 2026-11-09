import React, { useState, useEffect } from 'react';
import {
  X,
  Receipt,
  UserCheck,
  UserPlus,
  Calendar,
  Tag,
  TrendingUp,
  Percent,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import { InventoryItem, CRMContact } from '../../types/crm.ts';
import { getCRMContacts, saveCRMContact } from '../../db/storage.ts';

interface SaleRecordModalProps {
  item: InventoryItem;
  isOpen: boolean;
  onClose: () => void;
  onConfirmSale: (updatedItem: InventoryItem) => void;
}

export const SaleRecordModal: React.FC<SaleRecordModalProps> = ({
  item,
  isOpen,
  onClose,
  onConfirmSale
}) => {
  const [contacts, setContacts] = useState<CRMContact[]>([]);
  const [clientMode, setClientMode] = useState<'existing' | 'new'>('existing');

  // Form states
  const defaultPrice = item.actualSoldPrice || item.targetSellingPrice || item.estimatedMarketValue || 0;
  const [soldPrice, setSoldPrice] = useState<number>(defaultPrice);
  const [soldDate, setSoldDate] = useState<string>(
    item.soldDate || new Date().toISOString().split('T')[0]
  );
  const [soldChannel, setSoldChannel] = useState<string>(
    item.soldChannel || 'Taller directe / Particular'
  );

  // Existing contact state
  const [selectedContactId, setSelectedContactId] = useState<string>(item.buyerId || '');

  // New contact state
  const [newClientName, setNewClientName] = useState<string>('');
  const [newClientEmail, setNewClientEmail] = useState<string>('');
  const [newClientPhone, setNewClientPhone] = useState<string>('');
  const [newClientLocation, setNewClientLocation] = useState<string>('Barcelona');
  const [saveToCRM, setSaveToCRM] = useState<boolean>(true);

  useEffect(() => {
    if (isOpen) {
      const stored = getCRMContacts();
      setContacts(stored);
      if (stored.length > 0 && !selectedContactId) {
        setSelectedContactId(stored[0].id);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalCost = Number(item.totalCost) || 0;
  const priceNum = Number(soldPrice) || 0;
  const netMargin = priceNum - totalCost;
  const roi = totalCost > 0 ? Math.round((netMargin / totalCost) * 100) : 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let buyerId = selectedContactId;
    let buyerName = '';

    if (clientMode === 'existing') {
      const found = contacts.find((c) => c.id === selectedContactId);
      buyerName = found ? found.name : 'Client habitual';
      if (found) {
        // Update contact with associated piece
        const updatedContact: CRMContact = {
          ...found,
          stage: 'venut',
          associatedPieceIds: Array.from(new Set([...(found.associatedPieceIds || []), item.id])),
          totalPurchasedEur: (found.totalPurchasedEur || 0) + priceNum,
          lastContactDate: new Date().toLocaleDateString('ca-ES')
        };
        saveCRMContact(updatedContact);
      }
    } else {
      buyerName = newClientName.trim() || 'Client particular';
      if (saveToCRM && newClientName.trim()) {
        const newContact: CRMContact = {
          id: `crm-${Date.now()}`,
          name: newClientName.trim(),
          category: 'contacte',
          type: 'comprador',
          stage: 'venut',
          email: newClientEmail.trim() || 'sense-email@taller.local',
          phone: newClientPhone.trim() || '-',
          location: newClientLocation.trim() || 'Catalunya',
          favoriteStyles: [item.style || 'Vintage'],
          favoriteCategories: [item.category || 'Moble'],
          totalPurchasedEur: priceNum,
          notes: `Client creat a la venda de la peça ${item.name} (${item.code})`,
          lastContactDate: new Date().toLocaleDateString('ca-ES'),
          associatedPieceIds: [item.id]
        };
        saveCRMContact(newContact);
        buyerId = newContact.id;
      }
    }

    const updatedItem: InventoryItem = {
      ...item,
      status: 'venut',
      actualSoldPrice: priceNum,
      profitActual: netMargin,
      roiActual: roi,
      soldDate,
      soldChannel,
      buyerId,
      buyerName,
      updatedAt: new Date().toLocaleDateString('ca-ES')
    };

    onConfirmSale(updatedItem);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-2xs">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Registrar Venda de la Peça
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Introdueix les dades de transacció i client abans de marcar com a Venut
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Peça resum */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
            <img
              src={item.photos[0] || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80'}
              alt={item.name}
              className="w-16 h-16 rounded-xl object-cover bg-slate-200 dark:bg-slate-700 shrink-0 border border-slate-200 dark:border-slate-600"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1 text-[11px] text-slate-400">
                <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
                  {item.code}
                </span>
                <span className="truncate">{item.category}</span>
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                {item.name}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Cost acumulat: <strong className="font-mono text-slate-800 dark:text-slate-200">{totalCost} €</strong>
                {item.targetSellingPrice ? ` · Preu orientatiu: ${item.targetSellingPrice} €` : ''}
              </p>
            </div>
          </div>

          {/* Dades econòmiques de la venda */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Preu de venda real (€) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="1"
                  min="1"
                  required
                  value={soldPrice}
                  onChange={(e) => setSoldPrice(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-bold">€</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Data de la transacció *
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={soldDate}
                  onChange={(e) => setSoldDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Canal de venda */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Canal de venda
            </label>
            <select
              value={soldChannel}
              onChange={(e) => setSoldChannel(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="Taller directe / Particular">Taller directe / Particular</option>
              <option value="Wallapop">Wallapop</option>
              <option value="Instagram">Instagram</option>
              <option value="Botiga / Antiquari">Botiga / Antiquari</option>
              <option value="Web pròpia">Web pròpia</option>
              <option value="Altres">Altres canals</option>
            </select>
          </div>

          {/* KPI en directe de marge i ROI */}
          <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/50">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <DollarSign className="w-3 h-3" /> Marge net
              </span>
              <p className={`text-base font-bold font-mono mt-0.5 ${netMargin >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600'}`}>
                {netMargin >= 0 ? `+${netMargin} €` : `${netMargin} €`}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <Percent className="w-3 h-3" /> Rendibilitat ROI
              </span>
              <p className={`text-base font-bold font-mono mt-0.5 ${roi >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600'}`}>
                {roi >= 0 ? `+${roi}%` : `${roi}%`}
              </p>
            </div>
          </div>

          {/* Dades del Client */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Client / Comprador
              </label>
              <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setClientMode('existing')}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                    clientMode === 'existing'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <UserCheck className="w-3 h-3" /> Agenda ({contacts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setClientMode('new')}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                    clientMode === 'new'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <UserPlus className="w-3 h-3" /> Nou client
                </button>
              </div>
            </div>

            {clientMode === 'existing' ? (
              <div>
                {contacts.length > 0 ? (
                  <select
                    value={selectedContactId}
                    onChange={(e) => setSelectedContactId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white"
                  >
                    {contacts.map((contact) => (
                      <option key={contact.id} value={contact.id}>
                        {contact.name} ({contact.location || 'Client'} · {contact.phone || contact.email || 'Sense tel.'})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-xs text-slate-500 italic p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                    No hi ha clients registrats a l'agenda. Canvia a "Nou client" per donar-lo d'alta.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2.5 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Nom i cognoms del client *
                  </label>
                  <input
                    type="text"
                    required={clientMode === 'new'}
                    placeholder="Ex: Maria Vila i Soler"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Telèfon mòbil
                    </label>
                    <input
                      type="tel"
                      placeholder="600 000 000"
                      value={newClientPhone}
                      onChange={(e) => setNewClientPhone(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Correu electrònic
                    </label>
                    <input
                      type="email"
                      placeholder="client@domini.cat"
                      value={newClientEmail}
                      onChange={(e) => setNewClientEmail(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Població / Adreça de lliurament
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Gràcia, Barcelona"
                    value={newClientLocation}
                    onChange={(e) => setNewClientLocation(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-medium"
                  />
                </div>
                <label className="flex items-center gap-2 pt-1 text-xs text-slate-700 dark:text-slate-300 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveToCRM}
                    onChange={(e) => setSaveToCRM(e.target.checked)}
                    className="rounded-md border-slate-300 text-slate-900 focus:ring-slate-900"
                  />
                  <span>Desar automàticament a l'agenda de contactes (CRM)</span>
                </label>
              </div>
            )}
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel·lar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Confirmar venda i tancar fitxa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
