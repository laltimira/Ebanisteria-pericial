import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Plus,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Calendar,
  MapPin,
  Image as ImageIcon,
  X,
  ArrowRight,
  Info,
  CheckCircle2,
  AlertTriangle,
  CheckSquare,
  Square,
  BadgeCheck,
  Building,
  User,
  Wrench,
  Hash,
  FileText
} from 'lucide-react';
import { StyleVisualRecord, StyleGalleryImage, ImageValidationCriteria } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';
import { handleImageFallback } from '../../utils/styleImages.ts';

interface VisualStylesLibraryViewProps {
  styles: StyleVisualRecord[];
  onSaveStyle: (style: StyleVisualRecord) => void;
  language: Language;
  onOpenStyleDetail?: (style: StyleVisualRecord) => void;
}

export const VisualStylesLibraryView: React.FC<VisualStylesLibraryViewProps> = ({
  styles,
  onSaveStyle,
  language,
  onOpenStyleDetail
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedVerificationFilter, setSelectedVerificationFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [selectedStyle, setSelectedStyle] = useState<StyleVisualRecord | null>(styles[0] || null);
  const [activeImageModal, setActiveImageModal] = useState<StyleGalleryImage | null>(null);
  const [isAddStyleModalOpen, setIsAddStyleModalOpen] = useState(false);

  // New custom style form state
  const [newStyle, setNewStyle] = useState<Partial<StyleVisualRecord>>({
    name: '',
    period: '',
    region: 'Catalunya',
    description: '',
    characteristics: [''],
    typicalTypologies: [''],
    materials: [''],
    constructionElements: [''],
    decorativeElements: [''],
    differencesWithSimilarStyles: [],
    gallery: [],
    sources: []
  });

  const filteredStyles = styles.filter((st) => {
    if (selectedRegion !== 'all' && !st.region.toLowerCase().includes(selectedRegion.toLowerCase())) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        st.name.toLowerCase().includes(q) ||
        st.period.toLowerCase().includes(q) ||
        st.region.toLowerCase().includes(q) ||
        st.description.toLowerCase().includes(q) ||
        st.characteristics.some((c) => c.toLowerCase().includes(q)) ||
        st.materials.some((m) => m.toLowerCase().includes(q)) ||
        st.gallery.some((img) => (img.title || '').toLowerCase().includes(q) || (img.typology || '').toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  // Calculate global verification statistics across all styles
  const allImages = styles.flatMap((s) => s.gallery);
  const totalImagesCount = allImages.length;
  const verifiedImagesCount = allImages.filter((img) => img.verificationStatus === 'verificat').length;
  const pendingImagesCount = totalImagesCount - verifiedImagesCount;

  // Filter gallery images of current selected style based on verification filter
  const currentGalleryImages = (selectedStyle?.gallery || []).filter((img) => {
    if (selectedVerificationFilter === 'verified') return img.verificationStatus === 'verificat';
    if (selectedVerificationFilter === 'pending') return img.verificationStatus !== 'verificat';
    return true;
  });

  const handleToggleImageVerification = (image: StyleGalleryImage) => {
    if (!selectedStyle) return;

    const currentStatus = image.verificationStatus === 'verificat' ? 'no_verificat' : 'verificat';
    const newLabel = currentStatus === 'verificat' ? 'Verificada' : 'Pendent de verificació';
    const allCriteriaTrue: ImageValidationCriteria = {
      styleMatch: currentStatus === 'verificat',
      chronologyMatch: currentStatus === 'verificat',
      originMatch: currentStatus === 'verificat',
      typologyMatch: currentStatus === 'verificat',
      descriptionMatch: currentStatus === 'verificat',
      sourceIdentified: currentStatus === 'verificat',
      traceabilityDirect: currentStatus === 'verificat'
    };

    const updatedImage: StyleGalleryImage = {
      ...image,
      verificationStatus: currentStatus,
      statusLabel: newLabel,
      validationCriteria: allCriteriaTrue
    };

    const updatedGallery = selectedStyle.gallery.map((img) =>
      img.id === image.id ? updatedImage : img
    );

    const updatedStyleRecord: StyleVisualRecord = {
      ...selectedStyle,
      gallery: updatedGallery
    };

    onSaveStyle(updatedStyleRecord);
    setSelectedStyle(updatedStyleRecord);
    setActiveImageModal(updatedImage);
  };

  const handleToggleCriterion = (criterionKey: keyof ImageValidationCriteria) => {
    if (!selectedStyle || !activeImageModal) return;

    const currentCriteria: ImageValidationCriteria = activeImageModal.validationCriteria || {
      styleMatch: true,
      chronologyMatch: true,
      originMatch: true,
      typologyMatch: true,
      descriptionMatch: true,
      sourceIdentified: true,
      traceabilityDirect: true
    };

    const updatedCriteria: ImageValidationCriteria = {
      ...currentCriteria,
      [criterionKey]: !currentCriteria[criterionKey]
    };

    const allPassed = Object.values(updatedCriteria).every(Boolean);
    const newStatus = allPassed ? 'verificat' : 'parcial';
    const newLabel = allPassed ? 'Verificada' : 'Pendent de verificació';

    const updatedImage: StyleGalleryImage = {
      ...activeImageModal,
      validationCriteria: updatedCriteria,
      verificationStatus: newStatus,
      statusLabel: newLabel
    };

    const updatedGallery = selectedStyle.gallery.map((img) =>
      img.id === activeImageModal.id ? updatedImage : img
    );

    const updatedStyleRecord: StyleVisualRecord = {
      ...selectedStyle,
      gallery: updatedGallery
    };

    onSaveStyle(updatedStyleRecord);
    setSelectedStyle(updatedStyleRecord);
    setActiveImageModal(updatedImage);
  };

  const handleCreateStyle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStyle.name || !newStyle.period) return;

    const created: StyleVisualRecord = {
      id: `style-${Date.now()}`,
      name: newStyle.name,
      period: newStyle.period,
      region: newStyle.region || 'Catalunya',
      description: newStyle.description || '',
      characteristics: newStyle.characteristics?.filter(Boolean) || [],
      typicalTypologies: newStyle.typicalTypologies?.filter(Boolean) || [],
      materials: newStyle.materials?.filter(Boolean) || [],
      constructionElements: newStyle.constructionElements?.filter(Boolean) || [],
      decorativeElements: newStyle.decorativeElements?.filter(Boolean) || [],
      differencesWithSimilarStyles: newStyle.differencesWithSimilarStyles || [],
      gallery: [
        {
          id: `img-${Date.now()}`,
          url: 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?auto=format&fit=crop&w=1200&q=80',
          title: `Exemplar representatiu d'estil ${newStyle.name}`,
          typology: newStyle.typicalTypologies?.[0] || 'Mobiliari',
          style: newStyle.name,
          periodMade: newStyle.period,
          origin: newStyle.region || 'Catalunya',
          institution: 'Arxiu d\'Ebenisteria',
          source: 'Col·lecció de referència documental',
          license: 'Domini públic / Ús docent',
          queryDate: new Date().toLocaleDateString('ca-ES'),
          verificationStatus: 'no_verificat',
          statusLabel: 'Pendent de verificació',
          validationCriteria: {
            styleMatch: true,
            chronologyMatch: false,
            originMatch: false,
            typologyMatch: false,
            descriptionMatch: false,
            sourceIdentified: false,
            traceabilityDirect: false
          }
        }
      ],
      sources: [],
      isCustom: true
    };

    onSaveStyle(created);
    setSelectedStyle(created);
    setIsAddStyleModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Biblioteca visual d'estils històrics
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-xs font-bold">
              {styles.length} estils catalogats
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Galeria visual de referència amb procedència institucional estricta, verificació documental i traçabilitat auditada de cada imatge
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {/* Global verification indicator */}
          <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{verifiedImagesCount} verificades</span>
            </div>
            {pendingImagesCount > 0 && (
              <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-semibold border-l border-slate-200 dark:border-slate-700 pl-3">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>{pendingImagesCount} pendents</span>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsAddStyleModalOpen(true)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
            <span>Afegir nou estil</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl shadow-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca estil, fusta, creador (ex. Homar, noguera, laca, aparador)..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>

        {/* Region filter */}
        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
          >
            <option value="all">Totes les regions</option>
            <option value="Catalunya">Catalunya</option>
            <option value="França">França</option>
            <option value="Espanya">Espanya</option>
            <option value="Dinamarca">Escandinàvia</option>
            <option value="Anglaterra">Gran Bretanya</option>
          </select>
        </div>

        {/* Image Verification Filter Button Group */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setSelectedVerificationFilter('all')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              selectedVerificationFilter === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Totes ({totalImagesCount})
          </button>
          <button
            onClick={() => setSelectedVerificationFilter('verified')}
            className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
              selectedVerificationFilter === 'verified'
                ? 'bg-emerald-500 text-white shadow-2xs font-bold'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Verificades ({verifiedImagesCount})</span>
          </button>
          <button
            onClick={() => setSelectedVerificationFilter('pending')}
            className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
              selectedVerificationFilter === 'pending'
                ? 'bg-amber-500 text-white shadow-2xs font-bold'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>Pendents ({pendingImagesCount})</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Styles Master / Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Styles List */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-3 shadow-xs space-y-2 max-h-[820px] overflow-y-auto">
          <div className="px-3 py-2 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Estils registrats ({filteredStyles.length})
            </span>
          </div>

          <div className="space-y-1.5">
            {filteredStyles.map((st) => {
              const isSelected = selectedStyle?.id === st.id;
              const verifiedInStyle = st.gallery.filter((g) => g.verificationStatus === 'verificat').length;
              return (
                <div
                  key={st.id}
                  onClick={() => setSelectedStyle(st)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold shadow-xs'
                      : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="font-bold text-xs truncate text-slate-900 dark:text-white">
                        {st.name}
                      </h4>
                      {st.isCustom && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                          Personalitzat
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span>{st.period}</span>
                      <span>•</span>
                      <span className="truncate">{st.region.split(',')[0]}</span>
                    </div>
                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" /> {verifiedInStyle} verificada{verifiedInStyle !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 opacity-50 shrink-0" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Full Style Dossier & Verified Visual Gallery */}
        <div className="lg:col-span-8">
          {selectedStyle ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
              {/* Header */}
              <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{selectedStyle.period}</span>
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{selectedStyle.region}</span>
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {selectedStyle.name}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {selectedStyle.description}
                </p>
              </div>

              {/* Visual Gallery with Full Provenance (CRITICAL REQUIREMENT) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-slate-400" />
                    <span>Galeria visual de referència amb procedència institucional</span>
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Mostrant {currentGalleryImages.length} de {selectedStyle.gallery.length} fotografies
                  </span>
                </div>

                {currentGalleryImages.length === 0 ? (
                  <div className="p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-slate-400 text-xs">
                    No hi ha imatges que coincideixin amb el filtre de verificació seleccionat.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {currentGalleryImages.map((img) => {
                      const isVerified = img.verificationStatus === 'verificat';
                      return (
                        <div
                          key={img.id}
                          onClick={() => setActiveImageModal(img)}
                          className="group border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between"
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                            <img
                              src={img.url}
                              alt={img.title}
                              onError={(e) => handleImageFallback(e, img.title, img.style || selectedStyle.name)}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />

                            {/* Verification Badge */}
                            <div className="absolute top-2 left-2">
                              {isVerified ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600/90 text-white text-[10px] font-bold backdrop-blur-xs shadow-xs">
                                  <BadgeCheck className="w-3 h-3" />
                                  <span>Verificada (7/7)</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/90 text-white text-[10px] font-bold backdrop-blur-xs shadow-xs">
                                  <AlertTriangle className="w-3 h-3" />
                                  <span>Pendent de verificació</span>
                                </span>
                              )}
                            </div>

                            {/* Typology & Period badge */}
                            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[10px] font-semibold backdrop-blur-xs font-mono">
                              {img.periodMade || selectedStyle.period}
                            </div>
                          </div>

                          <div className="p-3.5 space-y-1.5 text-xs">
                            <div className="flex items-center gap-2">
                              {img.typology && (
                                <span className="px-2 py-0.2 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 text-[10px] font-bold">
                                  {img.typology}
                                </span>
                              )}
                              {img.inventoryNumber && (
                                <span className="text-[10px] text-slate-400 font-mono">
                                  Inv: {img.inventoryNumber}
                                </span>
                              )}
                            </div>

                            <h5 className="font-bold text-slate-900 dark:text-white line-clamp-1">
                              {img.title}
                            </h5>

                            {img.authorOrPhotographer && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                <strong>Autor o creador:</strong> {img.authorOrPhotographer}
                              </p>
                            )}

                            <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                              <strong>Institució:</strong> {img.institution}
                            </p>

                            <p className="text-[10px] text-slate-400 line-clamp-1">
                              <strong>Font:</strong> {img.source}
                            </p>
                          </div>

                          <div className="px-3.5 py-2 border-t border-slate-200/50 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                            <span className="truncate max-w-[150px]">Llicència: {img.license || 'Domini Públic'}</span>
                            <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-0.5 shrink-0">
                              <span>Fitxa Completa</span>
                              <ArrowRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Technical Tabs Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Characteristics */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2">
                  <strong className="text-slate-900 dark:text-white block font-bold text-xs">
                    Trets i característiques clau:
                  </strong>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {selectedStyle.characteristics.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                {/* Materials & Typologies */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2">
                  <strong className="text-slate-900 dark:text-white block font-bold text-xs">
                    Materials i fustes habituals:
                  </strong>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStyle.materials.map((m, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-medium"
                      >
                        {m}
                      </span>
                    ))}
                  </div>

                  <strong className="text-slate-900 dark:text-white block font-bold text-xs pt-2">
                    Tipologies representatives:
                  </strong>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {selectedStyle.typicalTypologies.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>

                {/* Elements Constructius & Decoratius */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2">
                  <strong className="text-slate-900 dark:text-white block font-bold text-xs">
                    Elements constructius d'ebanisteria:
                  </strong>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {selectedStyle.constructionElements.map((ce, i) => (
                      <li key={i}>{ce}</li>
                    ))}
                  </ul>
                </div>

                {/* Elements Decoratius */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2">
                  <strong className="text-slate-900 dark:text-white block font-bold text-xs">
                    Elements decoratius i ferratges:
                  </strong>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {selectedStyle.decorativeElements.map((de, i) => (
                      <li key={i}>{de}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Differences with similar styles */}
              {selectedStyle.differencesWithSimilarStyles && selectedStyle.differencesWithSimilarStyles.length > 0 && (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2 text-xs">
                  <strong className="text-slate-900 dark:text-white flex items-center gap-2 font-bold text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-900 dark:bg-white" />
                    <span>Diferències diagnòstiques respecte a estils similars:</span>
                  </strong>
                  <div className="space-y-2">
                    {selectedStyle.differencesWithSimilarStyles.map((diff, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-0.5">
                        <strong className="text-slate-900 dark:text-white font-bold block">
                          Comparat amb {diff.otherStyle}:
                        </strong>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {diff.keyDifferences}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reference Sources linked */}
              {selectedStyle.sources && selectedStyle.sources.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <strong className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                    Fonts documentals i bibliogràfiques de l'estil:
                  </strong>
                  <div className="space-y-1.5">
                    {selectedStyle.sources.map((src) => (
                      <div
                        key={src.id}
                        className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs bg-slate-50/40 dark:bg-slate-800/20"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.2 rounded font-bold font-mono text-[10px] bg-amber-500 text-slate-950">
                              {src.level}
                            </span>
                            <strong className="text-slate-900 dark:text-white">{src.name}</strong>
                          </div>
                          <span className="text-[11px] text-slate-500 mt-0.5 block">
                            {src.author || src.institution} • {src.description}
                          </span>
                        </div>
                        {src.url && (
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
              Selecciona un estil per veure la seva fitxa visual i bibliogràfica
            </div>
          )}
        </div>
      </div>

      {/* DETAILED IMAGE PROVENANCE & VALIDATION MODAL (FITXA DE CADA IMATGE) */}
      {activeImageModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full p-6 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Fitxa d'auditoria d'imatge patrimonial
                  </span>
                  {activeImageModal.verificationStatus === 'verificat' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                      <BadgeCheck className="w-3 h-3" /> Verificada
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                      <AlertTriangle className="w-3 h-3" /> Pendent de verificació
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {activeImageModal.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveImageModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* High-Resolution Image Presentation */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-inner">
              <img
                src={activeImageModal.url}
                alt={activeImageModal.title}
                onError={(e) => handleImageFallback(e, activeImageModal.title, activeImageModal.style || selectedStyle?.name)}
                className="w-full h-full object-contain"
              />
            </div>

            {/* Complete Data Sheet Fields (FITXA DE CADA IMATGE) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 dark:bg-slate-800/60 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700 text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <FileText className="w-3 h-3 text-amber-500" /> Tipologia comprovada:
                </span>
                <strong className="text-slate-900 dark:text-white font-semibold">
                  {activeImageModal.typology || 'No especificada'}
                </strong>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-amber-500" /> Estil històric:
                </span>
                <strong className="text-slate-900 dark:text-white font-semibold">
                  {activeImageModal.style || selectedStyle?.name || 'No especificat'}
                </strong>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-amber-500" /> Període o cronologia exacta:
                </span>
                <strong className="text-slate-900 dark:text-white font-mono">
                  {activeImageModal.periodMade || selectedStyle?.period || 'No determinada'}
                </strong>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-amber-500" /> Origen geogràfic:
                </span>
                <strong className="text-slate-900 dark:text-white">
                  {activeImageModal.origin || selectedStyle?.region || 'No determinat'}
                </strong>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <User className="w-3 h-3 text-amber-500" /> Autor o creador:
                </span>
                <strong className="text-slate-900 dark:text-white">
                  {activeImageModal.authorOrPhotographer || 'Anònim / Mestre gremial'}
                </strong>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <Wrench className="w-3 h-3 text-amber-500" /> Fabricant o taller d'ebenisteria:
                </span>
                <strong className="text-slate-900 dark:text-white">
                  {activeImageModal.workshopOrMaker || 'Taller d\'ebenisteria històric'}
                </strong>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <Building className="w-3 h-3 text-amber-500" /> Institució o museu de procedència:
                </span>
                <strong className="text-slate-900 dark:text-white font-semibold">
                  {activeImageModal.institution}
                </strong>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <Hash className="w-3 h-3 text-amber-500" /> Número d'inventari o referència:
                </span>
                <strong className="text-slate-900 dark:text-white font-mono text-[11px]">
                  {activeImageModal.inventoryNumber || 'Referència de col·lecció'}
                </strong>
              </div>

              {activeImageModal.artisticDescription && (
                <div className="col-span-1 sm:col-span-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-400 font-semibold block mb-1">
                    Descripció historicoartística:
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-[11px]">
                    {activeImageModal.artisticDescription}
                  </p>
                </div>
              )}
            </div>

            {/* AUDITORIA DELS 7 CRITERIS DE VALIDACIÓ */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Auditoria dels 7 criteris de validació</span>
                  </h4>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Criteris pericials exigits abans d'incorporar una imatge com a referència fefaent
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleImageVerification(activeImageModal)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeImageModal.verificationStatus === 'verificat'
                      ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {activeImageModal.verificationStatus === 'verificat' ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Revisar / Posar en dubte</span>
                    </>
                  ) : (
                    <>
                      <BadgeCheck className="w-3.5 h-3.5" />
                      <span>Validar tots els criteris (🟢)</span>
                    </>
                  )}
                </button>
              </div>

              {/* 7-Point Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                {[
                  {
                    key: 'styleMatch' as keyof ImageValidationCriteria,
                    num: '1',
                    label: 'ESTIL',
                    desc: 'La peça correspon realment a l\'estil indicat'
                  },
                  {
                    key: 'chronologyMatch' as keyof ImageValidationCriteria,
                    num: '2',
                    label: 'CRONOLOGIA',
                    desc: 'Coherent amb el període històric indicat'
                  },
                  {
                    key: 'originMatch' as keyof ImageValidationCriteria,
                    num: '3',
                    label: 'ORIGEN',
                    desc: 'Coherent amb l\'origen geogràfic acreditat'
                  },
                  {
                    key: 'typologyMatch' as keyof ImageValidationCriteria,
                    num: '4',
                    label: 'TIPOLOGIA',
                    desc: 'La fotografia mostra realment la tipologia descrita'
                  },
                  {
                    key: 'descriptionMatch' as keyof ImageValidationCriteria,
                    num: '5',
                    label: 'DESCRIPCIÓ',
                    desc: 'Mostra les característiques que afirma el text'
                  },
                  {
                    key: 'sourceIdentified' as keyof ImageValidationCriteria,
                    num: '6',
                    label: 'FONT',
                    desc: 'Font institucional o catàleg identificable'
                  },
                  {
                    key: 'traceabilityDirect' as keyof ImageValidationCriteria,
                    num: '7',
                    label: 'TRAÇABILITAT',
                    desc: 'Es pot arribar directament a la font original'
                  }
                ].map((crit) => {
                  const passed = activeImageModal.validationCriteria
                    ? activeImageModal.validationCriteria[crit.key]
                    : activeImageModal.verificationStatus === 'verificat';
                  return (
                    <div
                      key={crit.key}
                      onClick={() => handleToggleCriterion(crit.key)}
                      className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-all cursor-pointer ${
                        passed
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                          : 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/60'
                      }`}
                    >
                      <div className="pt-0.5">
                        {passed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-rose-500 shrink-0" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-[11px] text-slate-900 dark:text-white">
                            {crit.num}. {crit.label}
                          </span>
                          <span className={`text-[10px] font-semibold ${passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {passed ? 'Verificat' : 'Pendent'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                          {crit.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Direct Provenance Link to Original Museum/Archive (CRITICAL REQUIREMENT) */}
            {activeImageModal.sourceUrl && (
              <div className="p-3.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <ExternalLink className="w-4 h-4 text-amber-600" />
                    <span>Enllaç directe a la fitxa original del museu o catàleg:</span>
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-mono truncate max-w-md">
                    {activeImageModal.sourceUrl}
                  </p>
                </div>
                <a
                  href={activeImageModal.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-colors shrink-0 self-start sm:self-auto"
                >
                  <span>Obrir fitxa al museu</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {/* Trets d'Ebenisteria Assenyalats */}
            {activeImageModal.keyFeaturesHighlighted && (
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-slate-900 dark:text-white block">
                  Trets d'ebanisteria assenyalats a la imatge:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {activeImageModal.keyFeaturesHighlighted.map((f, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-200 border border-amber-200/60 dark:border-amber-900/40 text-[11px] font-medium">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-[11px] text-slate-400">
                Consulta tècnica registrada el {activeImageModal.queryDate}
              </span>
              <button
                onClick={() => setActiveImageModal(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl transition-colors"
              >
                Tancar fitxa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE STYLE MODAL */}
      {isAddStyleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateStyle}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Afegir nou estil a la biblioteca
              </h3>
              <button
                type="button"
                onClick={() => setIsAddStyleModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nom de l'estil *
                </label>
                <input
                  type="text"
                  required
                  value={newStyle.name}
                  onChange={(e) => setNewStyle({ ...newStyle, name: e.target.value })}
                  placeholder="Ex. Rococó Català / Moble de Masia s. XVIII"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Període o cronologia *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStyle.period}
                    onChange={(e) => setNewStyle({ ...newStyle, period: e.target.value })}
                    placeholder="Ex. 1740 - 1780"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Regió o àmbit geogràfic
                  </label>
                  <input
                    type="text"
                    value={newStyle.region}
                    onChange={(e) => setNewStyle({ ...newStyle, region: e.target.value })}
                    placeholder="Ex. Catalunya (Empordà, Vic)"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Descripció historicoartística
                </label>
                <textarea
                  rows={3}
                  value={newStyle.description}
                  onChange={(e) => setNewStyle({ ...newStyle, description: e.target.value })}
                  placeholder="Descripció raonada dels trets fonamentals de l'estil..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsAddStyleModalOpen(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl"
              >
                Cancel·lar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-xs"
              >
                Desar estil
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
