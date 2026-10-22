import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowRight,
  CheckCircle2,
  DollarSign,
  Tag,
  MessageSquare,
  X,
  Calendar,
  Building2,
  Briefcase
} from 'lucide-react';
import { CRMContact, ContactType, CRMPipelineStage } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';

interface CRMViewProps {
  contacts: CRMContact[];
  onSaveContact: (contact: CRMContact) => void;
  onUpdateStage: (id: string, stage: CRMPipelineStage) => void;
  language: Language;
  initialSubTab?: 'contactes' | 'kanban' | 'activitat';
}

export const CRMView: React.FC<CRMViewProps> = ({
  contacts,
  onSaveContact,
  onUpdateStage,
  language,
  initialSubTab = 'kanban'
}) => {
  const [subTab, setSubTab] = useState<'contactes' | 'kanban' | 'activitat'>(initialSubTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedContact, setSelectedContact] = useState<CRMContact | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New contact form state
  const [newContact, setNewContact] = useState<Partial<CRMContact>>({
    name: '',
    type: 'comprador',
    company: '',
    email: '',
    phone: '',
    location: 'Barcelona',
    favoriteStyles: ['Carles IV', 'Art Déco'],
    favoriteCategories: ['Còmodes', 'Taules'],
    stage: 'nou',
    notes: ''
  });

  const filtered = contacts.filter((c) => {
    if (typeFilter !== 'all' && c.type !== typeFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        c.name.toLowerCase().includes(q) ||
        (c.company && c.company.toLowerCase().includes(q)) ||
        (c.location && c.location.toLowerCase().includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  const KANBAN_STAGES: Array<{ stage: CRMPipelineStage; title: string }> = [
    { stage: 'nou', title: '1. Nou contacte' },
    { stage: 'interessat', title: '2. Interessat' },
    { stage: 'contactat', title: '3. Contactat' },
    { stage: 'negociacio', title: '4. En negociació' },
    { stage: 'venut', title: '5. Venda tancada' }
  ];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.name) return;

    const contact: CRMContact = {
      id: `contact-${Date.now()}`,
      name: newContact.name,
      type: (newContact.type as ContactType) || 'comprador',
      company: newContact.company || '',
      email: newContact.email || '',
      phone: newContact.phone || '',
      location: newContact.location || 'Barcelona',
      favoriteStyles: newContact.favoriteStyles || [],
      favoriteCategories: newContact.favoriteCategories || [],
      stage: newContact.stage || 'nou',
      notes: newContact.notes || '',
      lastContactDate: 'Avui',
      isDemo: false
    };

    onSaveContact(contact);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                CRM de compradors, venedors i brocanters
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Gestió d'oportunitats de compra directa, contactes de taller i compradors VIP
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setSubTab('kanban')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  subTab === 'kanban'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Pipeline Kanban
              </button>
              <button
                onClick={() => setSubTab('contactes')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  subTab === 'contactes'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Llistat ({contacts.length})
              </button>
              <button
                onClick={() => setSubTab('activitat')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  subTab === 'activitat'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Activitat
              </button>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nou contacte</span>
            </button>
          </div>
        </div>
      </div>

      {/* SUB TAB 1: PIPELINE KANBAN */}
      {subTab === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
          {KANBAN_STAGES.map((col) => {
            const items = contacts.filter((c) => c.stage === col.stage);
            return (
              <div
                key={col.stage}
                className="bg-slate-100/60 dark:bg-slate-900/60 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {col.title}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-2.5 min-h-[350px]">
                  {items.map((contact) => (
                    <div
                      key={contact.id}
                      onClick={() => setSelectedContact(contact)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                          {contact.type}
                        </span>
                        <span className="text-slate-400">{contact.location}</span>
                      </div>

                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                        {contact.name}
                      </h4>

                      {contact.company && (
                        <p className="text-[11px] text-slate-400">{contact.company}</p>
                      )}

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Contacte: {contact.lastContactDate}</span>
                        {contact.totalPurchasedEur && (
                          <strong className="font-mono text-emerald-600">
                            {contact.totalPurchasedEur} €
                          </strong>
                        )}
                      </div>
                    </div>
                  ))}

                  {items.length === 0 && (
                    <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                      Sense contactes
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUB TAB 2: LLISTAT DE CONTACTES */}
      {subTab === 'contactes' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca per nom, empresa, ciutat..."
                className="pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs w-64"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
            >
              <option value="all">Tots els perfils ({contacts.length})</option>
              <option value="comprador">Compradors</option>
              <option value="venedor">Venedors</option>
              <option value="anticuari">Brocanters i antiquaris</option>
              <option value="restaurador">Restauradors i col·laboradors</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedContact(c)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs hover:border-slate-300 transition-all cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider text-amber-600 text-[10px]">
                    {c.type}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 font-semibold">
                    {c.stage}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{c.name}</h4>
                  {c.company && <p className="text-xs text-slate-400">{c.company}</p>}
                </div>

                <div className="text-xs space-y-1 text-slate-500">
                  {c.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.phone}</span>
                    </div>
                  )}
                  {c.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.location}</span>
                    </div>
                  )}
                </div>

                {c.favoriteStyles && c.favoriteStyles.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1">
                    {c.favoriteStyles.map((style, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-400"
                      >
                        {style}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB TAB 3: REGISTRE D'ACTIVITAT */}
      {subTab === 'activitat' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Historial de contactes i negociacions
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <div className="py-3.5 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block">
                  Visita al taller tancada amb col·leccionista privat
                </strong>
                <p className="text-slate-400">
                  Interessat en la Còmoda Catalana Carles IV. Enviada fitxa tècnica i confirmada cita per dissabte a les 11h.
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">Fa 2 hores</span>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white block">
                  Contraoferta enviada a venedor de Wallapop (Girona)
                </strong>
                <p className="text-slate-400">
                  Proposta de 180 € pel Paraigüer de ferro colat modernista (preu original 240 €).
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">Ahir, 17:30</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD CONTACT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubmit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Afegir nou contacte
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                Cancel·lar
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Nom complet *
                </label>
                <input
                  type="text"
                  required
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  placeholder="ex. Jordi Valls"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Tipus de contacte
                  </label>
                  <select
                    value={newContact.type}
                    onChange={(e) => setNewContact({ ...newContact, type: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="comprador">Comprador</option>
                    <option value="venedor">Venedor</option>
                    <option value="anticuari">Antiquari / Brocanter</option>
                    <option value="restaurador">Restaurador</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Població o zona
                  </label>
                  <input
                    type="text"
                    value={newContact.location}
                    onChange={(e) => setNewContact({ ...newContact, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Telèfon o contacte
                </label>
                <input
                  type="text"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  placeholder="+34 600 000 000"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Notes
                </label>
                <textarea
                  value={newContact.notes}
                  onChange={(e) => setNewContact({ ...newContact, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-2 bg-slate-100 text-slate-600 rounded-xl font-semibold"
              >
                Cancel·lar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold"
              >
                Desar contacte
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
