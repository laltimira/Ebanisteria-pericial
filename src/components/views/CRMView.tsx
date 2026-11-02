import React, { useState, useEffect } from 'react';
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
  Briefcase,
  Wrench,
  Truck,
  ShoppingBag,
  Sparkles,
  Pencil,
  Trash2
} from 'lucide-react';
import { CRMContact, ContactType, CRMPipelineStage, CRMContactCategory } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';

interface CRMViewProps {
  contacts: CRMContact[];
  onSaveContact: (contact: CRMContact) => void;
  onDeleteContact?: (id: string) => void;
  onUpdateStage: (id: string, stage: CRMPipelineStage) => void;
  language: Language;
  initialSubTab?: 'contactes' | 'kanban' | 'activitat';
}

export const CRMView: React.FC<CRMViewProps> = ({
  contacts,
  onSaveContact,
  onDeleteContact,
  onUpdateStage,
  language,
  initialSubTab = 'contactes'
}) => {
  const [subTab, setSubTab] = useState<'contactes' | 'kanban' | 'activitat'>(initialSubTab);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'contacte' | 'proveidor'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedContact, setSelectedContact] = useState<CRMContact | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<CRMContact | null>(null);
  const [contactToDelete, setContactToDelete] = useState<CRMContact | null>(null);

  // Sync subTab with lateral menu navigation
  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  // New contact form state
  const [newContact, setNewContact] = useState<Partial<CRMContact>>({
    name: '',
    category: 'contacte',
    type: 'comprador',
    specialty: '',
    company: '',
    email: '',
    phone: '',
    location: 'Barcelona',
    favoriteStyles: ['Modernisme Català', 'Mid-Century Modern'],
    favoriteCategories: ['Taules', 'Còmodes'],
    stage: 'nou',
    notes: ''
  });

  const getEffectiveCategory = (c: CRMContact): CRMContactCategory => {
    if (c.category) return c.category;
    if (c.type === 'restaurador' || c.type === 'transportista' || c.type === 'venedor') {
      return 'proveidor';
    }
    return 'contacte';
  };

  const filtered = contacts.filter((c) => {
    const cat = getEffectiveCategory(c);
    if (categoryFilter !== 'all' && cat !== categoryFilter) return false;
    if (typeFilter !== 'all' && c.type !== typeFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        c.name.toLowerCase().includes(q) ||
        (c.company && c.company.toLowerCase().includes(q)) ||
        (c.location && c.location.toLowerCase().includes(q)) ||
        (c.specialty && c.specialty.toLowerCase().includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  const contactCount = contacts.filter((c) => getEffectiveCategory(c) === 'contacte').length;
  const providerCount = contacts.filter((c) => getEffectiveCategory(c) === 'proveidor').length;

  const KANBAN_STAGES: Array<{ stage: CRMPipelineStage; title: string }> = [
    { stage: 'nou', title: '1. Nou contacte' },
    { stage: 'interessat', title: '2. Interessat' },
    { stage: 'contactat', title: '3. Contactat' },
    { stage: 'negociacio', title: '4. En negociació' },
    { stage: 'venut', title: '5. Venda / Acord tancat' }
  ];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.name) return;

    const contact: CRMContact = {
      id: `contact-${Date.now()}`,
      name: newContact.name,
      category: newContact.category || 'contacte',
      type: (newContact.type as ContactType) || (newContact.category === 'proveidor' ? 'restaurador' : 'comprador'),
      specialty: newContact.specialty || '',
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
    setNewContact({
      name: '',
      category: 'contacte',
      type: 'comprador',
      specialty: '',
      company: '',
      email: '',
      phone: '',
      location: 'Barcelona',
      favoriteStyles: [],
      favoriteCategories: [],
      stage: 'nou',
      notes: ''
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContact || !editingContact.name) return;

    onSaveContact(editingContact);
    if (selectedContact && selectedContact.id === editingContact.id) {
      setSelectedContact(editingContact);
    }
    setEditingContact(null);
  };

  const handleConfirmDelete = () => {
    if (!contactToDelete) return;
    if (onDeleteContact) {
      onDeleteContact(contactToDelete.id);
    }
    if (selectedContact && selectedContact.id === contactToDelete.id) {
      setSelectedContact(null);
    }
    setContactToDelete(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {subTab === 'kanban' ? "Panell d'estats dels Contactes" : "Agenda de Contactes i Proveïdors"}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Directori de clients particulars, compradors, ebenistes, tapissers, transportistes i magatzems
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Afegir contacte o proveïdor</span>
          </button>
        </div>

        {/* Filter bar: Cercador a l'esquerra dels filtres */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          {/* Cercador a l'esquerra */}
          <div className="relative w-full lg:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cerca nom, especialitat, ciutat..."
              className="pl-8.5 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs w-full text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400/20"
            />
          </div>

          {/* Filtres de tipus a la dreta */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
                categoryFilter === 'all'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>Tots</span>
              <span className="font-mono text-[10px] opacity-75">({contacts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setCategoryFilter('contacte')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
                categoryFilter === 'contacte'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                  : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 hover:bg-blue-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Contactes</span>
              <span className="font-mono text-[10px] opacity-75">({contactCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setCategoryFilter('proveidor')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
                categoryFilter === 'proveidor'
                  ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Proveïdors de Taller</span>
              <span className="font-mono text-[10px] opacity-75">({providerCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* LLISTAT DE CONTACTES (FITXES) */}
      {subTab === 'contactes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((contact) => {
            const isProvider = getEffectiveCategory(contact) === 'proveidor';
            return (
              <div
                key={contact.id}
                onClick={() => setSelectedContact(contact)}
                className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer space-y-3.5 flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  {/* Badge de categoria amb la mateixa línia gràfica que els filtres */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
                        isProvider
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                          : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                      }`}
                    >
                      {isProvider ? (
                        <Wrench className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                      ) : (
                        <Users className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                      )}
                      <span>{isProvider ? 'Proveïdor' : 'Contacte'}</span>
                    </span>

                    {/* Botons d'acció ràpida a la targeta: Modificar i Eliminar */}
                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingContact(contact);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                        title="Modificar contacte"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setContactToDelete(contact);
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer transition-colors"
                        title="Eliminar contacte"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {contact.name}
                    </h3>
                    {contact.company && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        {contact.company}
                      </p>
                    )}
                  </div>

                  {contact.specialty && (
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>{contact.specialty}</span>
                    </div>
                  )}

                  {contact.notes && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {contact.notes}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    {contact.phone && (
                      <span className="flex items-center gap-1 font-mono text-[11px]">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {contact.phone}
                      </span>
                    )}
                    {contact.location && (
                      <span className="flex items-center gap-1 text-[11px] text-slate-400">
                        <MapPin className="w-3 h-3" />
                        {contact.location}
                      </span>
                    )}
                  </div>

                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-400 capitalize">
                    {contact.stage}
                  </span>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="col-span-full p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-2">
              <Users className="w-8 h-8 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Sense contactes o proveïdors trobats
              </h4>
              <p className="text-xs text-slate-400">
                Afegeix el teu primer proveïdor de fusta, transportista o client particular
              </p>
            </div>
          )}
        </div>
      )}

      {/* PIPELINE KANBAN (Accedit des del menú lateral) */}
      {subTab === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
          {KANBAN_STAGES.map((col) => {
            const items = filtered.filter((c) => c.stage === col.stage);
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

                <div className="space-y-2.5 min-h-[300px]">
                  {items.map((contact) => {
                    const isProvider = getEffectiveCategory(contact) === 'proveidor';
                    return (
                      <div
                        key={contact.id}
                        onClick={() => setSelectedContact(contact)}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer space-y-2.5 group"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 border ${
                              isProvider
                                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                            }`}
                          >
                            {isProvider ? <Wrench className="w-2.5 h-2.5" /> : <Users className="w-2.5 h-2.5" />}
                            <span>{isProvider ? 'Proveïdor' : 'Contacte'}</span>
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingContact(contact);
                              }}
                              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white"
                              title="Modificar"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setContactToDelete(contact);
                              }}
                              className="p-1 rounded text-rose-400 hover:text-rose-600"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                          {contact.name}
                        </h4>

                        {contact.specialty && (
                          <p className="text-[11px] text-amber-700 dark:text-amber-400 truncate font-medium">
                            {contact.specialty}
                          </p>
                        )}

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                          <span>{contact.location}</span>
                          {contact.phone && <span className="font-mono">{contact.phone}</span>}
                        </div>
                      </div>
                    );
                  })}

                  {items.length === 0 && (
                    <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                      Sense contactes en aquesta fase
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL FITXA DE CONTACTE (DETALL) */}
      {selectedContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <span
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border ${
                    getEffectiveCategory(selectedContact) === 'proveidor'
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                      : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                  }`}
                >
                  {getEffectiveCategory(selectedContact) === 'proveidor' ? (
                    <Wrench className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <Users className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                  )}
                  <span>{getEffectiveCategory(selectedContact) === 'proveidor' ? 'Proveïdor de taller' : 'Contacte o client'}</span>
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                  {selectedContact.name}
                </h3>
                {selectedContact.company && (
                  <p className="text-xs text-slate-400">{selectedContact.company}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {selectedContact.specialty && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900">
                  <span className="font-bold text-amber-900 dark:text-amber-200 block mb-0.5">
                    Especialitat o servei ofert:
                  </span>
                  <p className="text-amber-800 dark:text-amber-300">{selectedContact.specialty}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <div>
                  <span className="text-slate-400 block mb-0.5">Telèfon:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
                    {selectedContact.phone || 'Sense especificar'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Correu:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                    {selectedContact.email || 'Sense especificar'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Ubicació:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedContact.location || 'Barcelona'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Estat actual:</span>
                  <select
                    value={selectedContact.stage}
                    onChange={(e) => {
                      const newStage = e.target.value as CRMPipelineStage;
                      onUpdateStage(selectedContact.id, newStage);
                      setSelectedContact({ ...selectedContact, stage: newStage });
                    }}
                    className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-semibold"
                  >
                    {KANBAN_STAGES.map((s) => (
                      <option key={s.stage} value={s.stage}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedContact.notes && (
                <div className="space-y-1">
                  <span className="text-slate-400 font-semibold">Observacions:</span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    {selectedContact.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setContactToDelete(selectedContact);
                }}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar fitxa</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingContact(selectedContact);
                  }}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Modificar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedContact(null)}
                  className="px-4 py-2 bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-bold text-xs cursor-pointer"
                >
                  Tancar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CREAR NOU CONTACTE O PROVEÏDOR */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <form
            onSubmit={handleAddSubmit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-xs"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Afegir a l'Agenda
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Selector de Categoria: Contacte vs Proveïdor */}
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Tipus de fitxa *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewContact({ ...newContact, category: 'contacte', type: 'comprador' })}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer font-bold flex items-center justify-center gap-2 ${
                    newContact.category === 'contacte'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Users className="w-4 h-4 text-blue-500" />
                  <span>Contacte</span>
                </button>

                <button
                  type="button"
                  onClick={() => setNewContact({ ...newContact, category: 'proveidor', type: 'restaurador' })}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer font-bold flex items-center justify-center gap-2 ${
                    newContact.category === 'proveidor'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 ring-2 ring-amber-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Wrench className="w-4 h-4 text-amber-500" />
                  <span>Proveïdor de Taller</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Nom de la persona o negoci *
                </label>
                <input
                  type="text"
                  required
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  placeholder={newContact.category === 'proveidor' ? 'ex. Fusteria i Ebanisteria Soler' : 'ex. Marta Soler'}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              {newContact.category === 'proveidor' ? (
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Especialitat o servei del proveïdor
                  </label>
                  <input
                    type="text"
                    value={newContact.specialty || ''}
                    onChange={(e) => setNewContact({ ...newContact, specialty: e.target.value })}
                    placeholder="ex. Fustes nobles, tapisseria clàssica, transport amb mantes..."
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              ) : (
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Empresa o estudi (opcional)
                  </label>
                  <input
                    type="text"
                    value={newContact.company || ''}
                    onChange={(e) => setNewContact({ ...newContact, company: e.target.value })}
                    placeholder="ex. Estudi d'Interiorisme"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Telèfon
                  </label>
                  <input
                    type="text"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    placeholder="+34 600 000 000"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Població
                  </label>
                  <input
                    type="text"
                    value={newContact.location}
                    onChange={(e) => setNewContact({ ...newContact, location: e.target.value })}
                    placeholder="Barcelona, Girona..."
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Correu electrònic
                </label>
                <input
                  type="email"
                  value={newContact.email}
                  onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                  placeholder="contacte@exemple.cat"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Notes i observacions
                </label>
                <textarea
                  value={newContact.notes}
                  onChange={(e) => setNewContact({ ...newContact, notes: e.target.value })}
                  rows={2}
                  placeholder="Detalls d'interès, tarifes acordades o preferències..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-semibold cursor-pointer"
              >
                Cancel·lar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-bold cursor-pointer shadow-xs"
              >
                Desar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL MODIFICAR CONTACTE O PROVEÏDOR */}
      {editingContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <form
            onSubmit={handleEditSubmit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-xs"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Modificar fitxa
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingContact(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tipus de fitxa */}
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Tipus de fitxa *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEditingContact({ ...editingContact, category: 'contacte', type: 'comprador' })}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer font-bold flex items-center justify-center gap-2 ${
                    getEffectiveCategory(editingContact) === 'contacte'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Users className="w-4 h-4 text-blue-500" />
                  <span>Contacte</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditingContact({ ...editingContact, category: 'proveidor', type: 'restaurador' })}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer font-bold flex items-center justify-center gap-2 ${
                    getEffectiveCategory(editingContact) === 'proveidor'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 ring-2 ring-amber-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Wrench className="w-4 h-4 text-amber-500" />
                  <span>Proveïdor de Taller</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Nom de la persona o negoci *
                </label>
                <input
                  type="text"
                  required
                  value={editingContact.name}
                  onChange={(e) => setEditingContact({ ...editingContact, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              {getEffectiveCategory(editingContact) === 'proveidor' ? (
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Especialitat o servei del proveïdor
                  </label>
                  <input
                    type="text"
                    value={editingContact.specialty || ''}
                    onChange={(e) => setEditingContact({ ...editingContact, specialty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              ) : (
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Empresa o estudi
                  </label>
                  <input
                    type="text"
                    value={editingContact.company || ''}
                    onChange={(e) => setEditingContact({ ...editingContact, company: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Telèfon
                  </label>
                  <input
                    type="text"
                    value={editingContact.phone}
                    onChange={(e) => setEditingContact({ ...editingContact, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Població
                  </label>
                  <input
                    type="text"
                    value={editingContact.location}
                    onChange={(e) => setEditingContact({ ...editingContact, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Correu electrònic
                  </label>
                  <input
                    type="email"
                    value={editingContact.email}
                    onChange={(e) => setEditingContact({ ...editingContact, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Estat al pipeline
                  </label>
                  <select
                    value={editingContact.stage}
                    onChange={(e) => setEditingContact({ ...editingContact, stage: e.target.value as CRMPipelineStage })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  >
                    {KANBAN_STAGES.map((s) => (
                      <option key={s.stage} value={s.stage}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Notes i observacions
                </label>
                <textarea
                  value={editingContact.notes}
                  onChange={(e) => setEditingContact({ ...editingContact, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingContact(null)}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-semibold cursor-pointer"
              >
                Cancel·lar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-bold cursor-pointer shadow-xs"
              >
                Guardar canvis
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRMACIÓ D'ELIMINAR CONTACTE */}
      {contactToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Eliminar contacte
                </h3>
                <p className="text-xs text-slate-400">
                  Agenda de taller
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Segur que vols eliminar <strong className="text-slate-900 dark:text-white font-semibold">"{contactToDelete.name}"</strong>? Aquesta acció no es pot desfer.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setContactToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel·lar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar definitivament</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
