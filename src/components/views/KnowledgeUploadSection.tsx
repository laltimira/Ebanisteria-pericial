import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  FileText,
  BookOpen,
  Wrench,
  TreePine,
  DollarSign,
  Building,
  Key,
  Trash2,
  ExternalLink,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  File,
  Eye,
  Download,
  Plus,
  Sparkles,
  Layers,
  X,
  FileCheck
} from 'lucide-react';
import { SourceReference, KnowledgeCategory, SourceLevel } from '../../types/crm.ts';
import { getSources, saveSource, deleteSource, FILE_BLOB_CACHE } from '../../db/storage.ts';

const CATEGORIES: Array<{
  id: KnowledgeCategory;
  name: string;
  description: string;
  icon: React.FC<{ className?: string }>;
  color: string;
  badgeBg: string;
}> = [
  {
    id: 'Estil',
    name: 'Estils i èpoques històriques',
    description: 'Manuals de datació, trets estètics, marcs temporals i anàlisi formal de períodes.',
    icon: BookOpen,
    color: 'text-amber-600 dark:text-amber-400',
    badgeBg: 'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300 border-amber-300 dark:border-amber-800'
  },
  {
    id: 'Tècniques de restauració',
    name: 'Tècniques de restauració i conservació',
    description: 'Vernís a monyeca, goma laca, desinsectació, consolidació i encolats reversibles.',
    icon: Wrench,
    color: 'text-blue-600 dark:text-blue-400',
    badgeBg: 'bg-blue-100 text-blue-900 dark:bg-blue-950/50 dark:text-blue-300 border-blue-300 dark:border-blue-800'
  },
  {
    id: 'Fustes i materials',
    name: 'Identificació de fustes i materials',
    description: 'Vetes, densitat, xapes exòtiques, marbres, ivoris, metalls i col·les animals.',
    icon: TreePine,
    color: 'text-emerald-600 dark:text-emerald-400',
    badgeBg: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
  },
  {
    id: 'Criteris de mercat',
    name: 'Criteris de mercat, preus i valoració',
    description: 'Preus de remat, cotitzacions, taules de depreciació per desgast i tarifes pericials.',
    icon: DollarSign,
    color: 'text-violet-600 dark:text-violet-400',
    badgeBg: 'bg-violet-100 text-violet-900 dark:bg-violet-950/50 dark:text-violet-300 border-violet-300 dark:border-violet-800'
  },
  {
    id: 'Arxiu i museu',
    name: 'Arxius, museus i legislació patrimonial',
    description: 'Catàlegs raonats oficials, fons de museus nacionals i normes deontològiques ICOM.',
    icon: Building,
    color: 'text-rose-600 dark:text-rose-400',
    badgeBg: 'bg-rose-100 text-rose-900 dark:bg-rose-950/50 dark:text-rose-300 border-rose-300 dark:border-rose-800'
  },
  {
    id: 'Ferratges i eines',
    name: 'Ferratges, panys i cronologia d\'eines',
    description: 'Marques de serra mecànica vs bastidor, cargols fets a màquina, forja i panys.',
    icon: Key,
    color: 'text-orange-600 dark:text-orange-400',
    badgeBg: 'bg-orange-100 text-orange-900 dark:bg-orange-950/50 dark:text-orange-300 border-orange-300 dark:border-orange-800'
  }
];

export const KnowledgeUploadSection: React.FC = () => {
  const [sources, setSources] = useState<SourceReference[]>([]);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedSourceDetail, setSelectedSourceDetail] = useState<SourceReference | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [formCategory, setFormCategory] = useState<KnowledgeCategory | ''>('');
  const [formTitle, setFormTitle] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formInstitution, setFormInstitution] = useState('');
  const [formLevel, setFormLevel] = useState<SourceLevel>('C');
  const [formDescription, setFormDescription] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formStyles, setFormStyles] = useState('');
  const [formMaterials, setFormMaterials] = useState('');
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: number;
    type: string;
    content: string; // base64 o text
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Carrega fonts de coneixement
  const loadSourcesData = () => {
    const list = getSources();
    setSources(list);
  };

  useEffect(() => {
    loadSourcesData();
  }, []);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  /**
   * Identificació automàtica del contingut i etiquetatge quan l'usuari no tria temàtica
   */
  const detectCategoryAndTags = (text: string): {
    category: KnowledgeCategory;
    detectedStyles: string[];
    detectedMaterials: string[];
  } => {
    const lower = text.toLowerCase();

    // Detecció d'estils històrics
    const styleMap: Record<string, string> = {
      'modernisme': 'Modernisme Català',
      'modernista': 'Modernisme Català',
      'art nouveau': 'Art Nouveau',
      'art déco': 'Art Déco',
      'art deco': 'Art Déco',
      'barroc': 'Barroc',
      'barroco': 'Barroc',
      'renaixement': 'Renaixement',
      'isabelí': 'Isabelí',
      'isabelino': 'Isabelí',
      'alfonsí': 'Alfonsí',
      'imperi': 'Estil Imperi',
      'biedermeier': 'Biedermeier',
      'rústic': 'Rústic Català',
      'mid century': 'Mid-Century Modern'
    };
    const detectedStyles: string[] = [];
    for (const [k, v] of Object.entries(styleMap)) {
      if (lower.includes(k) && !detectedStyles.includes(v)) {
        detectedStyles.push(v);
      }
    }

    // Detecció de materials i tècniques
    const materialMap: Record<string, string> = {
      'noguera': 'Noguera',
      'roure': 'Roure',
      'castanyer': 'Castanyer',
      'pi': 'Pi',
      'faig': 'Faig',
      'caoba': 'Caoba',
      'xapa': 'Fusta xapada',
      'marqueteria': 'Marqueteria',
      'goma laca': 'Goma laca a monyeca',
      'cera': 'Cera natural',
      'oli': 'Oli de llinosa',
      'vernís': 'Vernís',
      'decapat': 'Decapat',
      'massilla': 'Massillat',
      'corc': 'Tractament antcorc',
      'llautó': 'Llautó',
      'bronze': 'Bronze',
      'forja': 'Forja'
    };
    const detectedMaterials: string[] = [];
    for (const [k, v] of Object.entries(materialMap)) {
      if (lower.includes(k) && !detectedMaterials.includes(v)) {
        detectedMaterials.push(v);
      }
    }

    // Heurística de categoria
    const scoreStyle = (lower.match(/estil|època|segle|cronologia|modernisme|barroc|renaixement|ornament|disseny|estils/g) || []).length;
    const scoreRestoration = (lower.match(/restauraci|neteja|decap|lleixat|vernís|goma laca|cera|oli|corc|fusta|massill|adhesiu|cola|taller/g) || []).length;
    const scoreMarket = (lower.match(/preu|taxaci|cotitzaci|subhasta|mercat|wallapop|venda|compra|marge|tasca/g) || []).length;
    const scoreHardware = (lower.match(/ferratge|pany|clau|serra|cargol|tirador|marques de serra|acoblam/g) || []).length;

    let category: KnowledgeCategory = 'Tècniques de restauració';
    if (scoreHardware > scoreRestoration && scoreHardware > scoreStyle) {
      category = 'Ferratges i eines';
    } else if (scoreMarket > scoreRestoration && scoreMarket > scoreStyle) {
      category = 'Criteris de mercat';
    } else if (scoreStyle > scoreRestoration) {
      category = 'Estil';
    } else {
      category = 'Tècniques de restauració';
    }

    return { category, detectedStyles, detectedMaterials };
  };

  const handleFileProcess = (file: File) => {
    // Validar mida (màx 8MB)
    if (file.size > 8 * 1024 * 1024) {
      showNotification('L\'arxiu és massa gran. El límit màxim recomanat és de 8 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    const isText = file.type.includes('text') || file.name.endsWith('.md') || file.name.endsWith('.txt') || file.name.endsWith('.json');

    reader.onload = (e) => {
      const result = e.target?.result as string;
      setUploadedFile({
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        content: result
      });

      // Si el títol està buit, autocompleta amb el nom de l'arxiu net
      if (!formTitle) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setFormTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
      }

      // Si no hi ha temàtica triada, analitzar i suggerir etiquetes
      if (!formCategory) {
        const sampleText = `${file.name} ${typeof result === 'string' && isText ? result.slice(0, 3000) : ''}`;
        const auto = detectCategoryAndTags(sampleText);
        if (auto.detectedStyles.length > 0 && !formStyles) {
          setFormStyles(auto.detectedStyles.join(', '));
        }
        if (auto.detectedMaterials.length > 0 && !formMaterials) {
          setFormMaterials(auto.detectedMaterials.join(', '));
        }
      }

      showNotification(`Arxiu "${file.name}" carregat correctament.`, 'success');
    };

    if (isText) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleSaveNewSource = (e?: React.FormEvent) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    if (!formTitle.trim()) {
      showNotification('Cal indicar com a mínim el títol de la font o document.', 'error');
      return;
    }

    let finalCategory = formCategory;
    let finalStyles = formStyles ? formStyles.split(',').map((s) => s.trim()).filter(Boolean) : [];
    let finalMaterials = formMaterials ? formMaterials.split(',').map((m) => m.trim()).filter(Boolean) : [];

    // Si no s'ha seleccionat temàtica, identificar automàticament el contingut
    let autoAssigned = false;
    if (!finalCategory) {
      const fullText = `${formTitle} ${formDescription} ${uploadedFile?.name || ''} ${uploadedFile?.content ? uploadedFile.content.slice(0, 5000) : ''} ${formUrl}`;
      const detected = detectCategoryAndTags(fullText);
      finalCategory = detected.category;
      if (finalStyles.length === 0 && detected.detectedStyles.length > 0) {
        finalStyles = detected.detectedStyles;
      }
      if (finalMaterials.length === 0 && detected.detectedMaterials.length > 0) {
        finalMaterials = detected.detectedMaterials;
      }
      autoAssigned = true;
    }

    const newId = `src-custom-${Date.now()}`;

    // Si hi ha arxiu carregat, guardem la versió completa a la memòria cau en viu
    if (uploadedFile && uploadedFile.content) {
      FILE_BLOB_CACHE.set(newId, uploadedFile.content);
    }

    // Per a localStorage, guardem contingut compactat si és pesat per evitar QuotaExceeded
    const safeContent = uploadedFile?.content
      ? uploadedFile.content.length > 40000
        ? uploadedFile.content.slice(0, 1000) + '... [arxiu complet disponible en memòria]'
        : uploadedFile.content
      : undefined;

    const newSource: SourceReference = {
      id: newId,
      name: formTitle.trim(),
      author: formAuthor.trim() || 'Arxiu d\'Ebenisteria del Taller',
      type: uploadedFile ? 'Document de taller' : formUrl ? 'Base de dades' : 'Arxiu',
      category: finalCategory,
      level: 'C',
      levelTitle: 'Document de taller',
      url: formUrl.trim() || undefined,
      urlAvailable: !!formUrl.trim(),
      queryDate: new Date().toLocaleDateString('ca-ES'),
      lastUpdated: new Date().toLocaleDateString('ca-ES'),
      status: 'Activa',
      description: formDescription.trim() || 'Document indexat al taller.',
      institution: formInstitution.trim() || 'Taller Reviu Mobles',
      scope: 'intern',
      originType: uploadedFile ? 'file_upload' : formUrl ? 'url_import' : 'manual',
      styles: finalStyles.length > 0 ? finalStyles : undefined,
      materials: finalMaterials.length > 0 ? finalMaterials : undefined,
      fileName: uploadedFile?.name,
      fileSize: uploadedFile?.size,
      fileType: uploadedFile?.type,
      fileContent: safeContent
    };

    saveSource(newSource);
    loadSourcesData();
    setIsUploadModalOpen(false);
    resetForm();

    const tagMsg = finalStyles.length > 0 || finalMaterials.length > 0
      ? ` (etiquetes: ${[...finalStyles, ...finalMaterials].slice(0, 3).join(', ')})`
      : '';
    showNotification(
      autoAssigned
        ? `Font "${newSource.name}" indexada! S'ha assignat automàticament a "${finalCategory}"${tagMsg}.`
        : `Font "${newSource.name}" indexada correctament a "${finalCategory}"!`,
      'success'
    );
  };

  const resetForm = () => {
    setFormTitle('');
    setFormAuthor('');
    setFormInstitution('');
    setFormCategory('');
    setFormLevel('C');
    setFormDescription('');
    setFormUrl('');
    setFormStyles('');
    setFormMaterials('');
    setUploadedFile(null);
  };

  const handleDeleteSource = (id: string, name: string) => {
    if (confirm(`Vols eliminar la font de coneixement "${name}"?`)) {
      deleteSource(id);
      loadSourcesData();
      if (selectedSourceDetail?.id === id) {
        setSelectedSourceDetail(null);
      }
      showNotification(`Font "${name}" eliminada.`, 'success');
    }
  };

  const handleDownloadFile = (src: SourceReference) => {
    const rawContent = FILE_BLOB_CACHE.get(src.id) || src.fileContent;
    if (!rawContent) {
      if (src.url) {
        window.open(src.url, '_blank');
      }
      return;
    }

    let downloadHref = rawContent;
    if (!rawContent.startsWith('data:') && !rawContent.startsWith('blob:')) {
      downloadHref = `data:text/plain;charset=utf-8,${encodeURIComponent(rawContent)}`;
    }

    const element = document.createElement('a');
    element.setAttribute('href', downloadHref);
    element.setAttribute('download', src.fileName || `${src.name}.txt`);
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Filtrar fonts
  const filteredSources = sources.filter((s) => {
    const matchesCategory =
      selectedCategoryFilter === 'all' ||
      s.category === selectedCategoryFilter ||
      (selectedCategoryFilter === 'Estil' && (s.category === 'Estil' || s.category === 'Datació')) ||
      (selectedCategoryFilter === 'Tècniques de restauració' && (s.category === 'Conservació' || s.category === 'Tècniques de restauració' || s.category === 'Ebanistería' || s.category === 'Marqueteria')) ||
      (selectedCategoryFilter === 'Criteris de mercat' && (s.category === 'Cotitzacions' || s.category === 'Criteris de mercat')) ||
      (selectedCategoryFilter === 'Arxiu i museu' && (s.category === 'Arxiu' || s.category === 'Legislació/ICOM' || s.category === 'Arxiu i museu'));

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      s.name.toLowerCase().includes(query) ||
      (s.author || '').toLowerCase().includes(query) ||
      (s.institution || '').toLowerCase().includes(query) ||
      (s.description || '').toLowerCase().includes(query) ||
      (s.styles || []).some((st) => st.toLowerCase().includes(query)) ||
      (s.materials || []).some((m) => m.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-2 ${
            notification.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/80 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Hero Banner: Knowledge Engine en estil minimal blanc i negre */}
      <div className="bg-slate-950 dark:bg-black text-white rounded-3xl p-6 sm:p-7 border border-slate-800 shadow-xs relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Base de Coneixement de Taller i Peritatge</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Pujada i Gestió de Fonts Especialitzades
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Puja i indexa documents tècnics, manuals d'ebenisteria, catàlegs de museu i criteris pericials.
                Aquest coneixement alimenta directament el càlcul d'hores de restauració, els costos de material, la identificació d'estils i la viabilitat econòmica de les peces.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setIsUploadModalOpen(true);
              }}
              className="px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-slate-950" />
              <span>Pujar Nova Font</span>
            </button>
          </div>

          {/* Quick Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const count = sources.filter((s) => {
                if (cat.id === 'Estil') return s.category === 'Estil' || s.category === 'Datació';
                if (cat.id === 'Tècniques de restauració') return s.category === 'Tècniques de restauració' || s.category === 'Conservació' || s.category === 'Ebanistería' || s.category === 'Marqueteria';
                if (cat.id === 'Criteris de mercat') return s.category === 'Criteris de mercat' || s.category === 'Cotitzacions';
                if (cat.id === 'Arxiu i museu') return s.category === 'Arxiu i museu' || s.category === 'Arxiu' || s.category === 'Legislació/ICOM';
                return s.category === cat.id;
              }).length;

              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    selectedCategoryFilter === cat.id
                      ? 'bg-white/20 border-white ring-1 ring-white/30 text-white font-bold'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <Icon className="w-4 h-4 text-slate-300" />
                    <span className="font-mono font-bold text-white text-sm">{count}</span>
                  </div>
                  <div className="text-[11px] font-semibold text-slate-200 line-clamp-1">
                    {cat.name.split(' ')[0]} {cat.name.split(' ')[1] || ''}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cerca per títol, autor, institució, tècnica o estil..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedCategoryFilter('all');
              setSearchQuery('');
            }}
            className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            Netejar filtres
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <button
            type="button"
            onClick={() => setSelectedCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedCategoryFilter === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            Totes ({sources.length})
          </button>

          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                selectedCategoryFilter === cat.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSources.map((src) => {
          const catMeta = CATEGORIES.find((c) => c.id === src.category) || CATEGORIES[0];
          const CatIcon = catMeta.icon;
          const hasFile = !!src.fileContent || !!src.fileName;

          return (
            <div
              key={src.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600 rounded-2xl p-5 shadow-xs transition-all flex flex-col justify-between group space-y-4"
            >
              <div className="space-y-3">
                {/* Header Badge */}
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${catMeta.badgeBg}`}
                  >
                    <CatIcon className="w-3 h-3" />
                    <span className="truncate max-w-[140px]">{src.category}</span>
                  </span>

                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {hasFile ? (src.fileName?.split('.').pop()?.toUpperCase() || 'ARXIU') : src.url ? 'ENLLAÇ' : 'MANUAL'}
                  </span>
                </div>

                {/* Title and Author */}
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2 leading-snug group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    {src.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                    {src.author || src.institution || 'Arxiu de Taller'}
                  </p>
                </div>

                {/* Description Snippet */}
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                  {src.description}
                </p>

                {/* File Attachment / Tags */}
                {hasFile && (
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 truncate">
                        {src.fileName || 'Document indexat'}
                      </span>
                    </div>
                    {src.fileSize && (
                      <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-2">
                        {formatFileSize(src.fileSize)}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedSourceDetail(src)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Fitxa</span>
                </button>

                <div className="flex items-center gap-1">
                  {hasFile && (
                    <button
                      type="button"
                      onClick={() => handleDownloadFile(src)}
                      title="Descarregar document"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}

                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Obrir enllaç extern"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteSource(src.id, src.name)}
                    title="Eliminar font"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSources.length === 0 && (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">
            No s'han trobat fonts de coneixement
          </h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No hi ha documents que coincideixin amb el filtre seleccionat. Pots afegir nous manuals o fitxes fent clic a "Pujar Nova Font".
          </p>
        </div>
      )}

      {/* MODAL 1: PUJAR NOVA FONT */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Pujar Nova Font de Coneixement
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Afegeix manuals, arxius tècnics, documents o vincles d'arxiu
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewSource} className="space-y-4 text-xs">
              {/* Dropzone d'arxius */}
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-200 block mb-1.5">
                  Arxiu documental (Opcional - PDF, TXT, MD, DOCX, Imatge, Màx 8MB)
                </span>
                <label
                  htmlFor="knowledge-file-picker"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`block p-6 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                >
                  <input
                    id="knowledge-file-picker"
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileProcess(e.target.files[0]);
                      }
                    }}
                    accept=".pdf,.txt,.md,.doc,.docx,.json,.jpg,.jpeg,.png,.webp"
                    className="sr-only"
                  />

                  {uploadedFile ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileCheck className="w-6 h-6 text-emerald-500" />
                      <div className="text-left">
                        <strong className="block text-slate-900 dark:text-white font-semibold">
                          {uploadedFile.name}
                        </strong>
                        <span className="text-[11px] text-slate-400">
                          {formatFileSize(uploadedFile.size)} • Fes clic per canviar d'arxiu
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <Upload className="w-6 h-6 text-amber-500 mx-auto" />
                      <div className="text-slate-700 dark:text-slate-200 font-semibold">
                        Arrossega aquí l'arxiu o fes clic per explorar
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Compatible amb tractats d'ebenisteria, fitxes tècniques, fotografies de marques i catàlegs
                      </p>
                    </div>
                  )}
                </label>
              </div>

              {/* Títol del document */}
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                  Títol del document o manual *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ex: Manual de vernissat a monyeca amb goma laca descerada"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 font-medium"
                />
              </div>

              {/* Temàtica de la font (Opcional - per defecte cap, amb autodetecció) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-slate-700 dark:text-slate-200">
                    Temàtica o àmbit (Opcional)
                  </label>
                  {!formCategory ? (
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-900/50 flex items-center gap-1">
                      <span>✨</span>
                      <span>Autoclassificació automàtica activa</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setFormCategory('')}
                      className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline cursor-pointer"
                    >
                      Deseleccionar (deixar en autodetecció)
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mb-2">
                  Si no en selecciones cap, el contingut s'analitzarà i s'etiquetarà automàticament en desar.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = formCategory === cat.id;
                    return (
                      <div
                        key={cat.id}
                        onClick={() => setFormCategory(formCategory === cat.id ? '' : cat.id)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                          isSelected
                            ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 ring-2 ring-amber-500/20'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <Icon className={`w-4 h-4 mt-0.5 ${cat.color} shrink-0`} />
                        <div>
                          <strong className="font-bold text-slate-900 dark:text-white block text-[11px]">
                            {cat.name}
                          </strong>
                          <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                            {cat.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Origen / Autor i Enllaç URL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                    Autor o procedència (Opcional)
                  </label>
                  <input
                    type="text"
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    placeholder="Ex: Taller propi, MNAC, Gremi d'Ebenistes..."
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                    Enllaç web URL (Opcional)
                  </label>
                  <input
                    type="url"
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    placeholder="https://... o enllaç de referència"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Enllaç extern URL */}
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                  Enllaç web oficial o catàleg digital (Opcional)
                </label>
                <input
                  type="url"
                  value={formUrl}
                  onChange={(e) => setFormUrl(e.target.value)}
                  placeholder="https://museunacional.cat/... o fitxa CERES"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              {/* Estils i Materials relacionats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                    Estils històrics vinculats (separats per coma)
                  </label>
                  <input
                    type="text"
                    value={formStyles}
                    onChange={(e) => setFormStyles(e.target.value)}
                    placeholder="Ex: Modernisme Català, Art Déco, Barroc"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                    Fustes o materials tractats (separats per coma)
                  </label>
                  <input
                    type="text"
                    value={formMaterials}
                    onChange={(e) => setFormMaterials(e.target.value)}
                    placeholder="Ex: Noguera, Goma laca, Caoba, Llautó"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Descripció / Resum */}
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                  Resum tècnic o extracte del document
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Descriu els aspectes clau del document: proporcions, temps d'assecat, criteris de datació o precaucions de conservació..."
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              {/* Botons d'acció */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Cancel·lar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-xs flex items-center gap-2 hover:bg-black dark:hover:bg-slate-100 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
                  <span>Indexar Font a la Plataforma</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: FITXA DETALLADA DE LA FONT */}
      {selectedSourceDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                  {selectedSourceDetail.category}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedSourceDetail.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSourceDetail(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Autor:</span>
                  <strong className="text-slate-900 dark:text-white font-semibold">
                    {selectedSourceDetail.author || 'No indicat'}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Institució:</span>
                  <strong className="text-slate-900 dark:text-white font-semibold">
                    {selectedSourceDetail.institution || 'Taller de restauració'}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Format / Tipus:</span>
                  <strong className="text-slate-900 dark:text-white font-semibold">
                    {selectedSourceDetail.fileName ? `Document (${selectedSourceDetail.fileName.split('.').pop()?.toUpperCase()})` : selectedSourceDetail.url ? 'Enllaç web' : 'Arxiu de taller'}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Data d'indexació:</span>
                  <strong className="text-slate-900 dark:text-white font-semibold font-mono">
                    {selectedSourceDetail.lastUpdated || selectedSourceDetail.queryDate}
                  </strong>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Descripció i contingut pericial:
                </span>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  {selectedSourceDetail.description}
                </div>
              </div>

              {/* Fitxer adjunt */}
              {selectedSourceDetail.fileName && (
                <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <div>
                      <strong className="text-slate-900 dark:text-white block font-semibold text-xs">
                        {selectedSourceDetail.fileName}
                      </strong>
                      <span className="text-[10px] text-slate-400">
                        Arxiu original de taller ({formatFileSize(selectedSourceDetail.fileSize)})
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadFile(selectedSourceDetail)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descarregar</span>
                  </button>
                </div>
              )}

              {/* Estils i materials */}
              {(selectedSourceDetail.styles?.length || selectedSourceDetail.materials?.length) && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {selectedSourceDetail.styles && selectedSourceDetail.styles.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Estils històrics vinculats:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedSourceDetail.styles.map((st, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            {st}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedSourceDetail.materials && selectedSourceDetail.materials.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Fustes i materials:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedSourceDetail.materials.map((m, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              {selectedSourceDetail.url ? (
                <a
                  href={selectedSourceDetail.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center gap-1.5 hover:bg-slate-200"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Obrir enllaç original</span>
                </a>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => setSelectedSourceDetail(null)}
                className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-xs"
              >
                Tancar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
