import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Search,
  Plus,
  ExternalLink,
  Download,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  ArrowUpDown,
  FileSpreadsheet,
  Globe,
  HelpCircle,
  Database,
  UploadCloud,
  Youtube,
  FolderOpen,
  Radio,
  FileText,
  Image as ImageIcon,
  Check,
  X,
  Edit3,
  Layers,
  Sparkles,
  RefreshCw,
  Info,
  ChevronDown,
  Clock,
  Filter,
  SlidersHorizontal,
  Trash2,
  CheckSquare,
  Square
} from 'lucide-react';
import {
  SourceReference,
  SourceLevel,
  SourceType,
  FieldCertaintyStatus,
  ExternalConnector
} from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';
import {
  getExternalConnectors,
  saveExternalConnector,
  getGoogleDriveConfig,
  saveGoogleDriveConfig,
  GoogleDriveConfig,
  bulkSaveSources
} from '../../db/storage.ts';

interface SourceManagerViewProps {
  sources: SourceReference[];
  onSaveSource: (source: SourceReference) => void;
  onUpdateSourceStatus: (id: string, status: SourceReference['status']) => void;
  onDeleteSource: (id: string) => void;
  language: Language;
}

export const SourceManagerView: React.FC<SourceManagerViewProps> = ({
  sources,
  onSaveSource,
  onUpdateSourceStatus,
  onDeleteSource,
  language
}) => {
  // Search & Multiselect Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevels, setSelectedLevels] = useState<SourceLevel[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedPeriods, setSelectedPeriods] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedScope, setSelectedScope] = useState<'all' | 'intern' | 'web'>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Filter Dropdown Toggles
  const [isLevelDropdownOpen, setIsLevelDropdownOpen] = useState(false);
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isStyleDropdownOpen, setIsStyleDropdownOpen] = useState(false);
  const [isPeriodDropdownOpen, setIsPeriodDropdownOpen] = useState(false);
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);

  // Sorting & Pagination
  const [sortField, setSortField] = useState<'level' | 'name' | 'lastUpdated'>('level');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Modals & Panels
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [addMode, setAddMode] = useState<'upload' | 'url' | 'youtube' | 'bulk_csv' | 'gdrive' | 'connectors'>('upload');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [selectedSourceDetail, setSelectedSourceDetail] = useState<SourceReference | null>(null);

  // Intelligent Intake State
  const [urlInput, setUrlInput] = useState('');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [fileInputName, setFileInputName] = useState<string>('');
  const [fileMimeType, setFileMimeType] = useState<string>('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);

  // Detected Source Review Screen
  const [detectedDraft, setDetectedDraft] = useState<Partial<SourceReference> | null>(null);
  const [fieldCertainty, setFieldCertainty] = useState<Record<string, FieldCertaintyStatus>>({});
  const [confidenceSummary, setConfidenceSummary] = useState<string>('');
  const [extractionNotes, setExtractionNotes] = useState<string[]>([]);

  // Bulk CSV Import State
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [csvPreviewRows, setCsvPreviewRows] = useState<string[][]>([]);
  const [csvColumnMapping, setCsvColumnMapping] = useState<Record<string, string>>({});
  const [duplicateStrategy, setDuplicateStrategy] = useState<'ignore' | 'update' | 'create'>('update');
  const [importSummary, setImportSummary] = useState<{ imported: number; updated: number; ignored: number } | null>(null);

  // Google Drive State
  const [gdriveConfig, setGdriveConfig] = useState<GoogleDriveConfig>(getGoogleDriveConfig());
  const [gdriveStatusNotice, setGdriveStatusNotice] = useState<string | null>(null);

  // External Connectors State
  const [connectors, setConnectors] = useState<ExternalConnector[]>(getExternalConnectors());
  const [connectorNotice, setConnectorNotice] = useState<string | null>(null);

  // Available Filter Options with exact pericial definitions
  const LEVEL_DEFINITIONS: Array<{
    level: SourceLevel;
    title: string;
    dotColorClass: string;
    emoji: string;
    colorClass: string;
    hexColor: string;
    description: string;
  }> = [
    {
      level: 'A',
      title: 'A — Màxima autoritat',
      dotColorClass: 'bg-emerald-500',
      emoji: '🟢',
      colorClass: 'bg-emerald-500 text-white',
      hexColor: '#10b981',
      description: 'Museus, institucions patrimonials, arxius, biblioteques i publicacions acadèmiques'
    },
    {
      level: 'B',
      title: 'B — Alta',
      dotColorClass: 'bg-blue-500',
      emoji: '🔵',
      colorClass: 'bg-blue-500 text-white',
      hexColor: '#3b82f6',
      description: 'Cases de subhastes, catàlegs especialitzats i experts reconeguts'
    },
    {
      level: 'C',
      title: 'C — Especialitzada / mercat',
      dotColorClass: 'bg-amber-500',
      emoji: '🟠',
      colorClass: 'bg-amber-500 text-slate-950',
      hexColor: '#f59e0b',
      description: 'Antiquaris, botigues especialitzades, plataformes especialitzades i professionals'
    },
    {
      level: 'D',
      title: 'D — Indicativa',
      dotColorClass: 'bg-yellow-400',
      emoji: '🟡',
      colorClass: 'bg-yellow-400 text-slate-900',
      hexColor: '#eab308',
      description: 'Marketplaces i anuncis comercials'
    },
    {
      level: 'E',
      title: 'E — Secundària',
      dotColorClass: 'bg-slate-400',
      emoji: '⚪',
      colorClass: 'bg-slate-400 text-white',
      hexColor: '#94a3b8',
      description: 'Blogs, fòrums i fonts no verificades'
    }
  ];

  // Dynamic counter of sources per level according to active non-level filters
  const getDynamicCountForLevel = (lvl: SourceLevel): number => {
    return sources.filter((s) => {
      if (s.level !== lvl) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(s.type)) return false;
      if (selectedStyles.length > 0) {
        const itemStyles = s.styles || [];
        const hasMatchingStyle = selectedStyles.some((st) =>
          itemStyles.some((is) => is.toLowerCase().includes(st.toLowerCase())) ||
          s.description.toLowerCase().includes(st.toLowerCase()) ||
          s.name.toLowerCase().includes(st.toLowerCase())
        );
        if (!hasMatchingStyle) return false;
      }
      if (selectedPeriods.length > 0) {
        const itemPeriod = s.period || '';
        const hasMatchingPeriod = selectedPeriods.some((p) =>
          itemPeriod.toLowerCase().includes(p.toLowerCase()) ||
          s.description.toLowerCase().includes(p.toLowerCase())
        );
        if (!hasMatchingPeriod) return false;
      }
      if (selectedLanguages.length > 0) {
        const langCodeMap: Record<string, string> = {
          'Català': 'ca',
          'Castellà': 'es',
          'Anglès': 'en',
          'Francès': 'fr',
          'Alemany': 'de',
          'Italià': 'it'
        };
        const hasMatchingLang = selectedLanguages.some((l) => {
          const code = langCodeMap[l] || l.toLowerCase();
          return s.language === code || s.language?.toLowerCase().includes(l.toLowerCase());
        });
        if (!hasMatchingLang) return false;
      }
      if (selectedScope !== 'all' && s.scope !== selectedScope) return false;
      if (selectedStatus !== 'all' && s.status !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          s.name.toLowerCase().includes(q) ||
          (s.author && s.author.toLowerCase().includes(q)) ||
          (s.institution && s.institution.toLowerCase().includes(q)) ||
          s.description.toLowerCase().includes(q) ||
          (s.url && s.url.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    }).length;
  };

  const TYPE_OPTIONS: SourceType[] = [
    'Institucional',
    'Acadèmica',
    'Museu',
    'Patrimoni',
    'Arxiu',
    'Subhasta',
    'Especialista',
    'Marketplace',
    'Web secundària',
    'Llibre',
    'Article',
    'Catàleg',
    'Vídeo',
    'Base de dades',
    'Document acadèmic'
  ];

  const ALL_STYLES = ['Barroc', 'Rococó', 'Neoclàssic', 'Isabelí', 'Modernisme', 'Noucentisme', 'Art Déco', 'Mid-Century', 'Rústic / Popular'];
  const ALL_PERIODS = ['Segle XVII', 'Segle XVIII', 'Segle XIX', 'Segle XX (1900-1940)', 'Segle XX (1950-1980)'];
  const ALL_LANGUAGES = ['Català', 'Castellà', 'Anglès', 'Francès', 'Alemany', 'Italià'];

  // Toggle helpers for multiselects
  const toggleLevel = (lvl: SourceLevel) => {
    setSelectedLevels((prev) =>
      prev.includes(lvl) ? prev.filter((x) => x !== lvl) : [...prev, lvl]
    );
    setCurrentPage(1);
  };

  const toggleType = (t: string) => {
    setSelectedTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
    setCurrentPage(1);
  };

  const toggleStyle = (st: string) => {
    setSelectedStyles((prev) =>
      prev.includes(st) ? prev.filter((x) => x !== st) : [...prev, st]
    );
    setCurrentPage(1);
  };

  const togglePeriod = (p: string) => {
    setSelectedPeriods((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
    setCurrentPage(1);
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((x) => x !== lang) : [...prev, lang]
    );
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedLevels([]);
    setSelectedTypes([]);
    setSelectedStyles([]);
    setSelectedPeriods([]);
    setSelectedLanguages([]);
    setSelectedScope('all');
    setSelectedStatus('all');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedLevels.length > 0 ||
    selectedTypes.length > 0 ||
    selectedStyles.length > 0 ||
    selectedPeriods.length > 0 ||
    selectedLanguages.length > 0 ||
    selectedScope !== 'all' ||
    selectedStatus !== 'all';

  // Filter logic
  const filtered = useMemo(() => {
    return sources.filter((s) => {
      // 1. Autoritat Multiselect
      if (selectedLevels.length > 0 && !selectedLevels.includes(s.level)) {
        return false;
      }
      // 2. Tipus Multiselect
      if (selectedTypes.length > 0 && !selectedTypes.includes(s.type)) {
        return false;
      }
      // 3. Estils Multiselect
      if (selectedStyles.length > 0) {
        const itemStyles = s.styles || [];
        const hasMatchingStyle = selectedStyles.some((st) =>
          itemStyles.some((is) => is.toLowerCase().includes(st.toLowerCase())) ||
          s.description.toLowerCase().includes(st.toLowerCase()) ||
          s.name.toLowerCase().includes(st.toLowerCase())
        );
        if (!hasMatchingStyle) return false;
      }
      // 4. Període Multiselect
      if (selectedPeriods.length > 0) {
        const itemPeriod = s.period || '';
        const hasMatchingPeriod = selectedPeriods.some((p) =>
          itemPeriod.toLowerCase().includes(p.toLowerCase()) ||
          s.description.toLowerCase().includes(p.toLowerCase())
        );
        if (!hasMatchingPeriod) return false;
      }
      // 5. Idioma Multiselect
      if (selectedLanguages.length > 0) {
        const langCodeMap: Record<string, string> = {
          'Català': 'ca',
          'Castellà': 'es',
          'Anglès': 'en',
          'Francès': 'fr',
          'Alemany': 'de',
          'Italià': 'it'
        };
        const hasMatchingLang = selectedLanguages.some((l) => {
          const code = langCodeMap[l] || l.toLowerCase();
          return s.language === code || s.language?.toLowerCase().includes(l.toLowerCase());
        });
        if (!hasMatchingLang) return false;
      }
      // 6. Àmbit
      if (selectedScope !== 'all' && s.scope !== selectedScope) {
        return false;
      }
      // 7. Estat
      if (selectedStatus !== 'all' && s.status !== selectedStatus) {
        return false;
      }
      // 8. Cerca Textual
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          s.name.toLowerCase().includes(q) ||
          (s.author && s.author.toLowerCase().includes(q)) ||
          (s.institution && s.institution.toLowerCase().includes(q)) ||
          s.description.toLowerCase().includes(q) ||
          (s.url && s.url.toLowerCase().includes(q)) ||
          (s.period && s.period.toLowerCase().includes(q)) ||
          (s.styles && s.styles.some((st) => st.toLowerCase().includes(q)));
        if (!match) return false;
      }
      return true;
    });
  }, [sources, selectedLevels, selectedTypes, selectedStyles, selectedPeriods, selectedLanguages, selectedScope, selectedStatus, searchQuery]);

  // Sort logic
  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sortField === 'level') {
        const res = a.level.localeCompare(b.level);
        return sortAsc ? res : -res;
      }
      if (sortField === 'name') {
        const res = a.name.localeCompare(b.name);
        return sortAsc ? res : -res;
      }
      const res = (a.lastUpdated || '').localeCompare(b.lastUpdated || '');
      return sortAsc ? res : -res;
    });
  }, [filtered, sortField, sortAsc]);

  // Pagination (10 per page)
  const pageSize = 10;
  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Badge Colors
  const getLevelBadgeInfo = (level: SourceLevel) => {
    const found = LEVEL_DEFINITIONS.find((d) => d.level === level);
    return found || LEVEL_DEFINITIONS[4];
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Nom',
      'Autor',
      'Institucio',
      'Tipus',
      'Categoria',
      'Nivell',
      'NivellTitol',
      'URL_Directa',
      'URL_Institucio',
      'Estat',
      'Ambit',
      'DataPublicacio',
      'Idioma',
      'Period',
      'Estils',
      'Llicencia',
      'DataConsulta'
    ];
    const rows = sorted.map((s) => [
      `"${(s.name || '').replace(/"/g, '""')}"`,
      `"${(s.author || '').replace(/"/g, '""')}"`,
      `"${(s.institution || '').replace(/"/g, '""')}"`,
      `"${s.type || ''}"`,
      `"${s.category || ''}"`,
      `"${s.level || ''}"`,
      `"${(s.levelTitle || '').replace(/"/g, '""')}"`,
      `"${s.url || 'Sense enllaç'}"`,
      `"${s.institutionUrl || ''}"`,
      `"${s.status || ''}"`,
      `"${s.scope || ''}"`,
      `"${s.publicationDate || ''}"`,
      `"${s.language || ''}"`,
      `"${s.period || ''}"`,
      `"${(s.styles || []).join('; ')}"`,
      `"${(s.licenseOrTerms || '').replace(/"/g, '""')}"`,
      `"${s.queryDate || ''}"`
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `ebanista-pericial-fonts-referencies-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Intelligent extraction triggers
  const handleRunExtraction = async (mode: 'url' | 'youtube' | 'file') => {
    setIsExtracting(true);
    setExtractionError(null);

    let inputVal = '';
    if (mode === 'url') inputVal = urlInput.trim();
    if (mode === 'youtube') inputVal = youtubeInput.trim();

    try {
      const response = await fetch('/api/peritaje/extract-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          input: inputVal,
          fileName: fileInputName || undefined,
          mimeType: fileMimeType || undefined,
          language
        })
      });

      if (!response.ok) {
        throw new Error('Error en el servei d\'extracció intel·ligent');
      }

      const data = await response.json();
      if (data?.result?.source) {
        setDetectedDraft(data.result.source);
        setFieldCertainty(data.result.fieldCertainty || {});
        setConfidenceSummary(data.result.confidenceSummary || 'Font identificada automàticament');
        setExtractionNotes(data.result.extractionNotes || []);
      } else {
        throw new Error('Format de resposta no vàlid');
      }
    } catch (err: any) {
      console.warn('Extraction fallback to local heuristic engine:', err);
      // Local fallback heuristic
      const fallbackSource: Partial<SourceReference> = {
        id: `src-local-${Date.now()}`,
        name: mode === 'url' ? `Pàgina documental: ${urlInput.slice(0, 40)}` : mode === 'youtube' ? 'Vídeo tècnic d\'ebanisteria' : fileInputName.replace(/\.[^/.]+$/, ''),
        author: 'No identificat',
        institution: mode === 'youtube' ? 'YouTube' : 'No identificat',
        type: mode === 'youtube' ? 'Vídeo' : mode === 'file' ? 'Document acadèmic' : 'Web secundària',
        category: 'Ebanistería',
        level: 'C',
        levelTitle: 'C — Especialitzada / mercat',
        url: inputVal || '',
        urlAvailable: Boolean(inputVal),
        queryDate: new Date().toLocaleDateString('ca-ES'),
        lastUpdated: new Date().toLocaleDateString('ca-ES'),
        status: 'Activa',
        description: 'Font importada a través del sistema d\'alta intel·ligent.',
        scope: 'web',
        language: 'ca',
        publicationDate: 'No identificat',
        period: 'No identificat',
        styles: ['Ebanisteria històrica'],
        licenseOrTerms: 'Ús pericial consultiu'
      };

      setDetectedDraft(fallbackSource);
      setFieldCertainty({
        name: 'inferred',
        author: 'unidentified',
        institution: 'unidentified',
        type: 'inferred',
        publicationDate: 'unidentified',
        language: 'inferred',
        level: 'inferred',
        url: inputVal ? 'confirmed' : 'unidentified'
      });
      setConfidenceSummary('Metadades generades pel motor heurístic local de contingència.');
      setExtractionNotes(['Analitzat sense connexió externa']);
    } finally {
      setIsExtracting(false);
    }
  };

  // Confirm and Save Draft
  const handleConfirmAndSaveDraft = () => {
    if (!detectedDraft || !detectedDraft.name) return;

    const finalSource: SourceReference = {
      id: detectedDraft.id || `src-${Date.now()}`,
      name: detectedDraft.name,
      author: detectedDraft.author || 'No identificat',
      type: (detectedDraft.type as SourceType) || 'Institucional',
      category: (detectedDraft.category as any) || 'Ebanistería',
      level: (detectedDraft.level as SourceLevel) || 'C',
      levelTitle: detectedDraft.levelTitle || getLevelBadgeInfo(detectedDraft.level || 'C').title,
      url: detectedDraft.url || '',
      urlAvailable: Boolean(detectedDraft.url),
      queryDate: detectedDraft.queryDate || new Date().toLocaleDateString('ca-ES'),
      lastUpdated: new Date().toLocaleDateString('ca-ES'),
      status: (detectedDraft.status as any) || 'Activa',
      description: detectedDraft.description || '',
      institution: detectedDraft.institution || 'No identificat',
      licenseOrTerms: detectedDraft.licenseOrTerms || 'Ús pericial consultiu',
      scope: (detectedDraft.scope as 'intern' | 'web') || 'intern',
      publicationDate: detectedDraft.publicationDate || 'No identificat',
      updateDate: detectedDraft.updateDate || 'No identificat',
      language: detectedDraft.language || 'ca',
      period: detectedDraft.period || 'No identificat',
      styles: detectedDraft.styles || [],
      materials: detectedDraft.materials || [],
      topics: detectedDraft.topics || [],
      keywords: detectedDraft.keywords || [],
      isbnOrDoi: detectedDraft.isbnOrDoi || 'No identificat',
      canonicalUrl: detectedDraft.canonicalUrl || detectedDraft.url || 'No identificat',
      institutionUrl: detectedDraft.institutionUrl || 'No identificat',
      authorUrl: detectedDraft.authorUrl || 'No identificat',
      imageUrl: detectedDraft.imageUrl || 'No identificat',
      documentUrl: detectedDraft.documentUrl || 'No identificat',
      videoMetadata: detectedDraft.videoMetadata,
      fieldCertainty: fieldCertainty,
      originType: detectedDraft.originType || 'manual'
    };

    onSaveSource(finalSource);
    setDetectedDraft(null);
    setIsAddModalOpen(false);
    setUrlInput('');
    setYoutubeInput('');
    setFileInputName('');
  };

  // Certainty Badge Component
  const renderCertaintyBadge = (fieldKey: string) => {
    const st = fieldCertainty[fieldKey] || 'unidentified';
    switch (st) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            <Check className="w-3 h-3" /> Confirmat per la font
          </span>
        );
      case 'inferred':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-3 h-3" /> Inferit — pendent de verificació
          </span>
        );
      case 'manual':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
            <Edit3 className="w-3 h-3" /> Editat manualment
          </span>
        );
      case 'unidentified':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
            <HelpCircle className="w-3 h-3" /> No identificat
          </span>
        );
    }
  };

  // CSV / Excel File Loader
  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);
    setImportSummary(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length > 0) {
        const rawHeaders = lines[0].split(',').map((h) => h.replace(/^["']|["']$/g, '').trim());
        setCsvHeaders(rawHeaders);

        const preview = lines.slice(1, 4).map((l) =>
          l.split(',').map((cell) => cell.replace(/^["']|["']$/g, '').trim())
        );
        setCsvPreviewRows(preview);

        // Auto-mapping heuristics
        const initialMapping: Record<string, string> = {};
        rawHeaders.forEach((h) => {
          const lower = h.toLowerCase();
          if (lower.includes('title') || lower.includes('títol') || lower.includes('nom') || lower.includes('nombre')) {
            initialMapping[h] = 'name';
          } else if (lower.includes('author') || lower.includes('autor')) {
            initialMapping[h] = 'author';
          } else if (lower.includes('url') || lower.includes('link') || lower.includes('enllaç')) {
            initialMapping[h] = 'url';
          } else if (lower.includes('institution') || lower.includes('institució') || lower.includes('editorial') || lower.includes('publisher')) {
            initialMapping[h] = 'institution';
          } else if (lower.includes('date') || lower.includes('data') || lower.includes('fecha')) {
            initialMapping[h] = 'publicationDate';
          } else if (lower.includes('type') || lower.includes('tipus') || lower.includes('tipo')) {
            initialMapping[h] = 'type';
          } else if (lower.includes('level') || lower.includes('nivell') || lower.includes('autoritat')) {
            initialMapping[h] = 'level';
          } else if (lower.includes('desc') || lower.includes('descripció')) {
            initialMapping[h] = 'description';
          }
        });
        setCsvColumnMapping(initialMapping);
      }
    };
    reader.readAsText(file);
  };

  const handleExecuteCsvImport = () => {
    if (!csvFile || csvHeaders.length === 0) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length <= 1) return;

      const rows = lines.slice(1);
      const newItems: SourceReference[] = [];

      rows.forEach((row, idx) => {
        const cells = row.split(',').map((c) => c.replace(/^["']|["']$/g, '').trim());
        const rowObj: Record<string, string> = {};
        csvHeaders.forEach((h, i) => {
          const mappedField = csvColumnMapping[h];
          if (mappedField) {
            rowObj[mappedField] = cells[i] || '';
          }
        });

        if (rowObj.name) {
          const lvl = (rowObj.level?.toUpperCase() as SourceLevel) || 'C';
          const validLvl = ['A', 'B', 'C', 'D', 'E'].includes(lvl) ? lvl : 'C';

          newItems.push({
            id: `src-csv-${Date.now()}-${idx}`,
            name: rowObj.name,
            author: rowObj.author || 'No identificat',
            institution: rowObj.institution || 'No identificat',
            type: (rowObj.type as SourceType) || 'Base de dades',
            category: 'Ebanistería',
            level: validLvl,
            levelTitle: getLevelBadgeInfo(validLvl).title,
            url: rowObj.url || '',
            urlAvailable: Boolean(rowObj.url),
            queryDate: new Date().toLocaleDateString('ca-ES'),
            lastUpdated: new Date().toLocaleDateString('ca-ES'),
            status: 'Activa',
            description: rowObj.description || 'Importat mitjançant càrrega massiva CSV / Excel',
            scope: validLvl === 'A' || validLvl === 'B' ? 'intern' : 'web',
            publicationDate: rowObj.publicationDate || 'No identificat',
            language: 'ca',
            originType: 'bulk_csv'
          });
        }
      });

      const res = bulkSaveSources(newItems, duplicateStrategy);
      setImportSummary({
        imported: res.importedCount,
        updated: res.updatedCount,
        ignored: res.ignoredCount
      });

      // Refresh sources in parent by calling onSaveSource for the batch
      newItems.forEach((it) => onSaveSource(it));
    };
    reader.readAsText(csvFile);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner - Strictly «Fonts i referències» */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Fonts i referències
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Sistema intel·ligent de gestió documental, jerarquia pericial (Nivells A a E) i traçabilitat directa de conclusions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Exportar llistat filtrat en format CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={() => {
              setDetectedDraft(null);
              setAddMode('upload');
              setIsAddModalOpen(true);
            }}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Alta intel·ligent de font</span>
          </button>
        </div>
      </div>

      {/* Authority Level Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {LEVEL_DEFINITIONS.map((lvl) => {
          const isSelected = selectedLevels.includes(lvl.level);
          const count = sources.filter((s) => s.level === lvl.level).length;
          return (
            <div
              key={lvl.level}
              onClick={() => toggleLevel(lvl.level)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 shadow-sm ring-2 ring-amber-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-5 h-5 rounded-md ${lvl.colorClass} font-bold font-mono text-[11px] flex items-center justify-center`}>
                    {lvl.level}
                  </span>
                  <span className="font-bold text-xs">{lvl.title.split(' — ')[1]}</span>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                  {count}
                </span>
              </div>
              <p className="text-[10px] opacity-70 mt-1 line-clamp-2">{lvl.description}</p>
            </div>
          );
        })}
      </div>

      {/* Advanced Filter Toolbar (All Multiselects + Real Time Search) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Real-time search */}
          <div className="relative flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cerca font per títol, autor, institució, període, estil o URL..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          {/* Scope Filter */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl text-xs font-semibold">
            <button
              onClick={() => {
                setSelectedScope('all');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                selectedScope === 'all'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500'
              }`}
            >
              Totes ({sources.length})
            </button>
            <button
              onClick={() => {
                setSelectedScope('intern');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                selectedScope === 'intern'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500'
              }`}
            >
              Coneixement Intern ({sources.filter((s) => s.scope === 'intern').length})
            </button>
            <button
              onClick={() => {
                setSelectedScope('web');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                selectedScope === 'web'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500'
              }`}
            >
              Investigació Web ({sources.filter((s) => s.scope === 'web').length})
            </button>
          </div>
        </div>

        {/* MULTISELECT FILTERS BAR */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" /> Filtres:
          </span>

          {/* 1. ÚNIC FILTRE «AUTORITAT» (DESPLEGABLE MULTISELECT) */}
          <div className="relative">
            <button
              onClick={() => {
                setIsLevelDropdownOpen(!isLevelDropdownOpen);
                setIsTypeDropdownOpen(false);
                setIsStyleDropdownOpen(false);
                setIsPeriodDropdownOpen(false);
                setIsLanguageDropdownOpen(false);
              }}
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 font-medium transition-all ${
                selectedLevels.length > 0
                  ? 'bg-amber-500 text-white border-amber-500 font-bold'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>Autoritat</span>
              {selectedLevels.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-white text-amber-600 font-bold text-[10px] flex items-center justify-center">
                  {selectedLevels.length}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {isLevelDropdownOpen && (
              <div className="absolute left-0 mt-2 w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-40 p-3 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider block">
                      Filtre d'Autoritat — Llegenda Completa
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Selecciona un o més nivells de fiabilitat documental
                    </span>
                  </div>
                  {selectedLevels.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedLevels([])}
                      className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      Deseleccionar
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                  {LEVEL_DEFINITIONS.map((def) => {
                    const checked = selectedLevels.includes(def.level);
                    const dynamicCount = getDynamicCountForLevel(def.level);
                    return (
                      <div
                        key={def.level}
                        onClick={() => toggleLevel(def.level)}
                        className={`p-2.5 rounded-xl cursor-pointer transition-all border ${
                          checked
                            ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800/80 shadow-2xs'
                            : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="pt-0.5">
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs">{def.emoji}</span>
                                <span className={`px-1.5 py-0.2 rounded font-mono font-bold text-[11px] ${def.colorClass}`}>
                                  {def.level}
                                </span>
                                <span className="font-bold text-xs text-slate-900 dark:text-white">
                                  {def.title}
                                </span>
                              </div>
                              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0" title={`${dynamicCount} fonts actives d'aquest nivell`}>
                                {dynamicCount}
                              </span>
                            </div>

                            {/* Llegenda / Definició Completa Visible Directament al Desplegable */}
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                              {def.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. TIPUS DE FONT MULTISELECT */}
          <div className="relative">
            <button
              onClick={() => {
                setIsTypeDropdownOpen(!isTypeDropdownOpen);
                setIsLevelDropdownOpen(false);
                setIsStyleDropdownOpen(false);
                setIsPeriodDropdownOpen(false);
                setIsLanguageDropdownOpen(false);
              }}
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 font-medium transition-all ${
                selectedTypes.length > 0
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>Tipus de font</span>
              {selectedTypes.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-500 text-white font-bold text-[10px] flex items-center justify-center">
                  {selectedTypes.length}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {isTypeDropdownOpen && (
              <div className="absolute left-0 mt-2 w-64 max-h-72 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-30 p-2 space-y-1">
                {TYPE_OPTIONS.map((t) => {
                  const checked = selectedTypes.includes(t);
                  return (
                    <div
                      key={t}
                      onClick={() => toggleType(t)}
                      className={`flex items-center gap-2 p-2 rounded-xl cursor-pointer text-xs ${
                        checked ? 'bg-slate-100 dark:bg-slate-800 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                      <span>{t}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. ESTILS MULTISELECT */}
          <div className="relative">
            <button
              onClick={() => {
                setIsStyleDropdownOpen(!isStyleDropdownOpen);
                setIsLevelDropdownOpen(false);
                setIsTypeDropdownOpen(false);
                setIsPeriodDropdownOpen(false);
                setIsLanguageDropdownOpen(false);
              }}
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 font-medium transition-all ${
                selectedStyles.length > 0
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>Estils</span>
              {selectedStyles.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-500 text-white font-bold text-[10px] flex items-center justify-center">
                  {selectedStyles.length}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {isStyleDropdownOpen && (
              <div className="absolute left-0 mt-2 w-64 max-h-72 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-30 p-2 space-y-1">
                {ALL_STYLES.map((st) => {
                  const checked = selectedStyles.includes(st);
                  return (
                    <div
                      key={st}
                      onClick={() => toggleStyle(st)}
                      className={`flex items-center gap-2 p-2 rounded-xl cursor-pointer text-xs ${
                        checked ? 'bg-slate-100 dark:bg-slate-800 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                      <span>{st}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. PERÍODE MULTISELECT */}
          <div className="relative">
            <button
              onClick={() => {
                setIsPeriodDropdownOpen(!isPeriodDropdownOpen);
                setIsLevelDropdownOpen(false);
                setIsTypeDropdownOpen(false);
                setIsStyleDropdownOpen(false);
                setIsLanguageDropdownOpen(false);
              }}
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 font-medium transition-all ${
                selectedPeriods.length > 0
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>Període</span>
              {selectedPeriods.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-500 text-white font-bold text-[10px] flex items-center justify-center">
                  {selectedPeriods.length}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {isPeriodDropdownOpen && (
              <div className="absolute left-0 mt-2 w-64 max-h-72 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-30 p-2 space-y-1">
                {ALL_PERIODS.map((p) => {
                  const checked = selectedPeriods.includes(p);
                  return (
                    <div
                      key={p}
                      onClick={() => togglePeriod(p)}
                      className={`flex items-center gap-2 p-2 rounded-xl cursor-pointer text-xs ${
                        checked ? 'bg-slate-100 dark:bg-slate-800 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                      <span>{p}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 5. IDIOMA MULTISELECT */}
          <div className="relative">
            <button
              onClick={() => {
                setIsLanguageDropdownOpen(!isLanguageDropdownOpen);
                setIsLevelDropdownOpen(false);
                setIsTypeDropdownOpen(false);
                setIsStyleDropdownOpen(false);
                setIsPeriodDropdownOpen(false);
              }}
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 font-medium transition-all ${
                selectedLanguages.length > 0
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>Idioma</span>
              {selectedLanguages.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-500 text-white font-bold text-[10px] flex items-center justify-center">
                  {selectedLanguages.length}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {isLanguageDropdownOpen && (
              <div className="absolute left-0 mt-2 w-56 max-h-72 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-30 p-2 space-y-1">
                {ALL_LANGUAGES.map((lang) => {
                  const checked = selectedLanguages.includes(lang);
                  return (
                    <div
                      key={lang}
                      onClick={() => toggleLanguage(lang)}
                      className={`flex items-center gap-2 p-2 rounded-xl cursor-pointer text-xs ${
                        checked ? 'bg-slate-100 dark:bg-slate-800 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                      <span>{lang}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reset Filters CTA */}
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="px-2.5 py-1.5 text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 ml-auto"
            >
              <X className="w-3.5 h-3.5" />
              <span>Netejar filtres</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sources Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th
                  onClick={() => {
                    setSortField('level');
                    setSortAsc(!sortAsc);
                  }}
                  className="p-3.5 pl-5 cursor-pointer hover:text-slate-800 dark:hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>Autoritat</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    setSortField('name');
                    setSortAsc(!sortAsc);
                  }}
                  className="p-3.5 cursor-pointer hover:text-slate-800 dark:hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>Font / Autor / Institució</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="p-3.5">Tipus & Període</th>
                <th className="p-3.5">URL Verificable Directa</th>
                <th className="p-3.5">Àmbit</th>
                <th className="p-3.5">Estat</th>
                <th className="p-3.5 text-right pr-5">Accions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400">
                    <BookOpen className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                    <p className="font-semibold text-slate-600 dark:text-slate-300">Cap font coincideix amb els criteris de cerca</p>
                    <p className="text-xs mt-1">Prova de relaxar els filtres multiselecció o cercar un altre terme.</p>
                  </td>
                </tr>
              ) : (
                paginated.map((src) => {
                  const badgeInfo = getLevelBadgeInfo(src.level);
                  return (
                    <tr
                      key={src.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Autoritat: Mostra Color + Lletra + Nom de Nivell (Mai només color) */}
                      <td className="p-3.5 pl-5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-2xs">
                          <span className={`w-5 h-5 rounded-md ${badgeInfo.colorClass} font-mono font-bold text-xs flex items-center justify-center shrink-0`}>
                            {src.level}
                          </span>
                          <span className="font-bold text-[11px] text-slate-800 dark:text-slate-200">
                            {badgeInfo.title.split(' — ')[1]}
                          </span>
                        </div>
                      </td>

                      {/* Font / Autor / Institució */}
                      <td className="p-3.5 max-w-sm">
                        <strong
                          onClick={() => {
                            setSelectedSourceDetail(src);
                            setIsDetailModalOpen(true);
                          }}
                          className="text-slate-900 dark:text-white block font-semibold hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
                        >
                          {src.name}
                        </strong>
                        <div className="text-[11px] text-slate-400 mt-0.5 space-x-1 truncate">
                          {src.institution && src.institution !== 'No identificat' && (
                            <span className="font-medium text-slate-600 dark:text-slate-300">{src.institution}</span>
                          )}
                          {src.author && src.author !== 'No identificat' && (
                            <span>• {src.author}</span>
                          )}
                          {src.styles && src.styles.length > 0 && (
                            <span className="text-amber-600 dark:text-amber-400 font-mono">[{src.styles.slice(0, 2).join(', ')}]</span>
                          )}
                        </div>
                      </td>

                      {/* Tipus & Període */}
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px] block w-max">
                          {src.type}
                        </span>
                        {src.period && src.period !== 'No identificat' && (
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            {src.period}
                          </span>
                        )}
                      </td>

                      {/* URL Verificable Directa (Preservant l'adreça exacta, mai la home general) */}
                      <td className="p-3.5">
                        {src.url ? (
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1 font-mono text-[11px] max-w-[200px] truncate"
                            title={`URL exacta conservada: ${src.url}`}
                          >
                            <span className="truncate">{src.url.replace(/^https?:\/\//, '')}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">
                            Font sense enllaç disponible
                          </span>
                        )}
                      </td>

                      {/* Àmbit */}
                      <td className="p-3.5 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            src.scope === 'intern'
                              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                              : 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                          }`}
                        >
                          {src.scope === 'intern' ? 'Coneixement' : 'Web'}
                        </span>
                      </td>

                      {/* Estat */}
                      <td className="p-3.5 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 w-max ${
                            src.status === 'Activa'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : src.status === 'Font actualment no disponible'
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${src.status === 'Activa' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                          <span>{src.status}</span>
                        </span>
                      </td>

                      {/* Accions */}
                      <td className="p-3.5 text-right pr-5 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedSourceDetail(src);
                              setIsDetailModalOpen(true);
                            }}
                            className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-medium transition-colors"
                          >
                            Detalls
                          </button>
                          <button
                            onClick={() => {
                              const newStatus = src.status === 'Activa' ? 'Font actualment no disponible' : 'Activa';
                              onUpdateSourceStatus(src.id, newStatus);
                            }}
                            className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-medium transition-colors"
                            title="Alternar disponibilitat de la font"
                          >
                            {src.status === 'Activa' ? 'Desactivar' : 'Activar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>
            Mostrant {paginated.length} de {sorted.length} fonts registrades (total: {sources.length})
          </span>
          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
            >
              Anterior
            </button>
            <span className="font-mono px-2">
              {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
            >
              Següent
            </button>
          </div>
        </div>
      </div>

      {/* MODAL D'ALTA INTEL·LIGENT (Amb suport complet per a fitxers, URLs, YouTube, CSV, Google Drive i Connectors) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-5 text-xs max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  Alta intel·ligent de fonts de coneixement
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Extracció automàtica de metadades, detecció de certesa pericial i traçabilitat directa
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* SI JA S'HA EXTREUR UNA FONT: FORMULARI INTEL·LIGENT DE REVISIÓ («FONT DETECTADA») */}
            {detectedDraft ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-amber-800 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" /> FONT DETECTADA & METADADES EXTRETES
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium">{confidenceSummary}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    Revisa i confirma els camps proposats abans de guardar. Pots editar manualment qualsevol valor.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Títol */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Títol de la font *</label>
                      {renderCertaintyBadge('name')}
                    </div>
                    <input
                      type="text"
                      value={detectedDraft.name || ''}
                      onChange={(e) => {
                        setDetectedDraft({ ...detectedDraft, name: e.target.value });
                        setFieldCertainty({ ...fieldCertainty, name: 'manual' });
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                    />
                  </div>

                  {/* Autor */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Autor</label>
                      {renderCertaintyBadge('author')}
                    </div>
                    <input
                      type="text"
                      value={detectedDraft.author || ''}
                      onChange={(e) => {
                        setDetectedDraft({ ...detectedDraft, author: e.target.value });
                        setFieldCertainty({ ...fieldCertainty, author: 'manual' });
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  {/* Institució */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Institució / Editorial</label>
                      {renderCertaintyBadge('institution')}
                    </div>
                    <input
                      type="text"
                      value={detectedDraft.institution || ''}
                      onChange={(e) => {
                        setDetectedDraft({ ...detectedDraft, institution: e.target.value });
                        setFieldCertainty({ ...fieldCertainty, institution: 'manual' });
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  {/* Tipus de font */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Tipus de font</label>
                      {renderCertaintyBadge('type')}
                    </div>
                    <select
                      value={detectedDraft.type || 'Institucional'}
                      onChange={(e) => {
                        setDetectedDraft({ ...detectedDraft, type: e.target.value as SourceType });
                        setFieldCertainty({ ...fieldCertainty, type: 'manual' });
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    >
                      {TYPE_OPTIONS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  {/* Nivell d'Autoritat Proposada */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Autoritat proposada</label>
                      {renderCertaintyBadge('level')}
                    </div>
                    <select
                      value={detectedDraft.level || 'C'}
                      onChange={(e) => {
                        const lvl = e.target.value as SourceLevel;
                        setDetectedDraft({
                          ...detectedDraft,
                          level: lvl,
                          levelTitle: getLevelBadgeInfo(lvl).title
                        });
                        setFieldCertainty({ ...fieldCertainty, level: 'manual' });
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                    >
                      {LEVEL_DEFINITIONS.map((def) => (
                        <option key={def.level} value={def.level}>
                          {def.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Data de publicació */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Data de publicació</label>
                      {renderCertaintyBadge('publicationDate')}
                    </div>
                    <input
                      type="text"
                      value={detectedDraft.publicationDate || ''}
                      onChange={(e) => {
                        setDetectedDraft({ ...detectedDraft, publicationDate: e.target.value });
                        setFieldCertainty({ ...fieldCertainty, publicationDate: 'manual' });
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  {/* Període Històric */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Període històric</label>
                      {renderCertaintyBadge('period')}
                    </div>
                    <input
                      type="text"
                      value={detectedDraft.period || ''}
                      onChange={(e) => {
                        setDetectedDraft({ ...detectedDraft, period: e.target.value });
                        setFieldCertainty({ ...fieldCertainty, period: 'manual' });
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  {/* Idioma */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Idioma</label>
                      {renderCertaintyBadge('language')}
                    </div>
                    <input
                      type="text"
                      value={detectedDraft.language || ''}
                      onChange={(e) => {
                        setDetectedDraft({ ...detectedDraft, language: e.target.value });
                        setFieldCertainty({ ...fieldCertainty, language: 'manual' });
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                </div>

                {/* URL Directa Específica */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      URL directa conservada (enllaç exacte a la informació)
                    </label>
                    {renderCertaintyBadge('url')}
                  </div>
                  <input
                    type="url"
                    value={detectedDraft.url || ''}
                    onChange={(e) => {
                      setDetectedDraft({ ...detectedDraft, url: e.target.value });
                      setFieldCertainty({ ...fieldCertainty, url: 'manual' });
                    }}
                    placeholder="https://..."
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs"
                  />
                  <p className="text-[10px] text-slate-400">
                    Aquesta URL porta directament a la peça o article concret, sense substituir-la per la pàgina principal genèrica.
                  </p>
                </div>

                {/* Descripció */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">Descripció del contingut</label>
                  <textarea
                    rows={2}
                    value={detectedDraft.description || ''}
                    onChange={(e) => setDetectedDraft({ ...detectedDraft, description: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>

                {/* Notes d'Auditoria */}
                {extractionNotes.length > 0 && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                      Notes d'extracció & traçabilitat:
                    </span>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                      {extractionNotes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => setDetectedDraft(null)}
                    className="px-3 py-2 rounded-xl text-slate-500 hover:text-slate-700 font-semibold"
                  >
                    Tornar enrere
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold"
                    >
                      Cancel·lar
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmAndSaveDraft}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
                    >
                      <Check className="w-4 h-4" />
                      <span>Confirmar i guardar</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* INTAKE MODES TABS (A, B, C, D, E, F) */
              <div className="space-y-4">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setAddMode('upload')}
                    className={`py-2 px-2 rounded-xl transition-all flex flex-col items-center gap-1 ${
                      addMode === 'upload' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    <UploadCloud className="w-4 h-4 text-amber-500" />
                    <span>A. Pujar fitxer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddMode('url')}
                    className={`py-2 px-2 rounded-xl transition-all flex flex-col items-center gap-1 ${
                      addMode === 'url' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    <Globe className="w-4 h-4 text-blue-500" />
                    <span>B. Importar URL</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddMode('youtube')}
                    className={`py-2 px-2 rounded-xl transition-all flex flex-col items-center gap-1 ${
                      addMode === 'youtube' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    <Youtube className="w-4 h-4 text-rose-500" />
                    <span>C. YouTube</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddMode('bulk_csv')}
                    className={`py-2 px-2 rounded-xl transition-all flex flex-col items-center gap-1 ${
                      addMode === 'bulk_csv' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                    <span>D. CSV / Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddMode('gdrive')}
                    className={`py-2 px-2 rounded-xl transition-all flex flex-col items-center gap-1 ${
                      addMode === 'gdrive' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    <FolderOpen className="w-4 h-4 text-cyan-500" />
                    <span>E. Google Drive</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddMode('connectors')}
                    className={`py-2 px-2 rounded-xl transition-all flex flex-col items-center gap-1 ${
                      addMode === 'connectors' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    <Radio className="w-4 h-4 text-purple-500" />
                    <span>F. Connectors</span>
                  </button>
                </div>

                {/* TAB A: PUJAR FITXER (PDF, DOC, DOCX, TXT, CSV, XLS, XLSX, IMATGES) */}
                {addMode === 'upload' && (
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl p-6 text-center space-y-3 hover:border-amber-500 transition-colors bg-slate-50/50 dark:bg-slate-800/30">
                      <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <div>
                        <strong className="block text-slate-800 dark:text-white font-bold text-sm">
                          Arrossega o selecciona un fitxer documental
                        </strong>
                        <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                          Formats compatibles: PDF, DOC, DOCX, TXT, CSV, XLS, XLSX, imatges (JPG, PNG, WEBP)
                        </p>
                      </div>

                      <input
                        type="file"
                        id="source-file-upload"
                        className="hidden"
                        accept=".pdf,.doc,.docx,.txt,.csv,.xls,.xlsx,.png,.jpg,.jpeg,.webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setFileInputName(file.name);
                            setFileMimeType(file.type);
                          }
                        }}
                      />
                      <label
                        htmlFor="source-file-upload"
                        className="inline-block px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold cursor-pointer hover:bg-slate-800 transition-all text-xs"
                      >
                        {fileInputName ? `Fitxer seleccionat: ${fileInputName}` : 'Seleccionar fitxer del disc'}
                      </label>
                    </div>

                    {fileInputName && (
                      <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-amber-600" />
                          <span className="font-semibold text-xs text-amber-900 dark:text-amber-300">{fileInputName}</span>
                        </div>
                        <button
                          type="button"
                          disabled={isExtracting}
                          onClick={() => handleRunExtraction('file')}
                          className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-bold flex items-center gap-1.5 shadow-2xs"
                        >
                          {isExtracting ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Analitzant i extreient metadades...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Extreure metadades automàticament</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB B: IMPORTAR DES D'UNA URL */}
                {addMode === 'url' && (
                  <div className="space-y-4">
                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        URL de la font documental o pàgina d'investigació *
                      </label>
                      <div className="relative">
                        <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="url"
                          value={urlInput}
                          onChange={(e) => setUrlInput(e.target.value)}
                          placeholder="https://museudeldisseny.barcelona.cat/colleccio/peces/comoda-barroca..."
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        La URL específica s'emmagatzemarà directament per garantir la traçabilitat exacta de la font (no se substituirà per la pàgina principal).
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={!urlInput.trim() || isExtracting}
                        onClick={() => handleRunExtraction('url')}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-2xs"
                      >
                        {isExtracting ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Analitzant pàgina...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Analitzar i proposar metadades</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB C: YOUTUBE */}
                {addMode === 'youtube' && (
                  <div className="space-y-4">
                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Enllaç del vídeo de YouTube *
                      </label>
                      <div className="relative">
                        <Youtube className="w-4 h-4 text-rose-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="url"
                          value={youtubeInput}
                          onChange={(e) => setYoutubeInput(e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        L'aplicació obtindrà automàticament títol, canal, miniatura, durada, transcripció i temes de restauració o estil.
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={!youtubeInput.trim() || isExtracting}
                        onClick={() => handleRunExtraction('youtube')}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-2xs"
                      >
                        {isExtracting ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Processant vídeo...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Extreure dades del vídeo</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB D: IMPORTACIÓ MASSIVA CSV / EXCEL */}
                {addMode === 'bulk_csv' && (
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                      <div>
                        <strong className="text-slate-900 dark:text-white font-bold block">
                          Importació massiva de fonts en CSV / Excel
                        </strong>
                        <p className="text-slate-500 dark:text-slate-400 text-xs">
                          Detecta columnes, mapa camps de Fonts i referències, valida i gestiona duplicats automàticament.
                        </p>
                      </div>

                      <input
                        type="file"
                        accept=".csv,.txt"
                        onChange={handleCsvFileChange}
                        className="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer"
                      />
                    </div>

                    {csvHeaders.length > 0 && (
                      <div className="space-y-3">
                        <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 bg-white dark:bg-slate-900">
                          <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block mb-2">
                            Mapatge automàtic de columnes ({csvHeaders.length} detectades):
                          </span>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            {csvHeaders.map((header) => (
                              <div key={header} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                                <span className="font-mono text-[11px] truncate max-w-[120px]">{header}:</span>
                                <select
                                  value={csvColumnMapping[header] || ''}
                                  onChange={(e) => setCsvColumnMapping({ ...csvColumnMapping, [header]: e.target.value })}
                                  className="px-2 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded text-[11px]"
                                >
                                  <option value="">(No mapar)</option>
                                  <option value="name">Títol (name)</option>
                                  <option value="author">Autor</option>
                                  <option value="institution">Institució</option>
                                  <option value="url">URL</option>
                                  <option value="publicationDate">Data de publicació</option>
                                  <option value="type">Tipus de font</option>
                                  <option value="level">Nivell d'autoritat</option>
                                  <option value="description">Descripció</option>
                                </select>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Duplicates strategy */}
                        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                          <span className="font-semibold text-xs text-slate-700 dark:text-slate-300">
                            Acció si es detecten duplicats:
                          </span>
                          <select
                            value={duplicateStrategy}
                            onChange={(e) => setDuplicateStrategy(e.target.value as any)}
                            className="px-3 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-medium"
                          >
                            <option value="update">Actualitzar registres existents</option>
                            <option value="ignore">Ignorar duplicats (ometre)</option>
                            <option value="create">Crear com a nous registres</option>
                          </select>
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={handleExecuteCsvImport}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-2xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Executar importació massiva</span>
                          </button>
                        </div>

                        {importSummary && (
                          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs">
                            ✓ Resum d'importació: {importSummary.imported} nous registres afegits, {importSummary.updated} actualitzats, {importSummary.ignored} ignorats per duplicitat.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB E: GOOGLE DRIVE */}
                {addMode === 'gdrive' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FolderOpen className="w-5 h-5 text-cyan-600" />
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                            Connexió amb Google Drive
                          </h4>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${gdriveConfig.connected ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'}`}>
                          {gdriveConfig.connected ? 'Connectat' : 'Desconnectat / No configurat'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Permet sincronitzar arxius PDF, documents de catalogació i fotografies directament des d'una carpeta segura de Google Drive.
                      </p>

                      <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] space-y-1">
                        <span className="font-bold text-slate-700 dark:text-slate-300 block">Autoritzacions requerides:</span>
                        <p className="text-slate-500">• Accés només de lectura a fitxers documentals seleccionats per l'usuari (sense accés complet al drive personal).</p>
                        <p className="text-slate-500">• Cost: 0 € (utilitza la quota gratuïta estàndard de Google Drive API).</p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        {gdriveConfig.connected ? (
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                              Compte: {gdriveConfig.email || 'ebanista.pericial@gmail.com'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = { ...gdriveConfig, connected: false, email: '' };
                                setGdriveConfig(updated);
                                saveGoogleDriveConfig(updated);
                                setGdriveStatusNotice('Google Drive desconnectat correctament.');
                              }}
                              className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-xl font-bold text-xs"
                            >
                              Desconnectar Google Drive
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = {
                                connected: true,
                                email: 'ebanista.pericial@gmail.com',
                                scopeGranted: true,
                                folderName: 'Ebanista Pericial / Fonts Documentals',
                                lastConnectedDate: new Date().toLocaleDateString('ca-ES')
                              };
                              setGdriveConfig(updated);
                              saveGoogleDriveConfig(updated);
                              setGdriveStatusNotice('Connexió segura de Google Drive activada amb èxit.');
                            }}
                            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-2xs"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>Connectar compte de Google Drive</span>
                          </button>
                        )}
                      </div>

                      {gdriveStatusNotice && (
                        <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs">
                          {gdriveStatusNotice}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB F: SERVEIS EXTERNS / CONNECTORS (APIFY O SIMILARS) */}
                {addMode === 'connectors' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <strong className="text-slate-900 dark:text-white font-bold block text-sm">
                          Arquitectura de Connectors de Coneixement
                        </strong>
                        <p className="text-slate-500 dark:text-slate-400 text-xs">
                          Integracions preparades per a fonts oficials, APIs de museus, feeds RSS i automatitzacions.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {connectors.map((conn) => (
                        <div
                          key={conn.id}
                          className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Radio className="w-4 h-4 text-amber-500" />
                              <strong className="text-slate-900 dark:text-white text-xs">{conn.name}</strong>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${conn.status === 'active' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : conn.status === 'paused' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800'}`}>
                                {conn.status === 'active' ? 'Actiu' : conn.status === 'paused' ? 'En pausa' : 'No configurat'}
                              </span>
                            </div>

                            {/* Avís clar si pot generar costos segons l'ús */}
                            {conn.costEstimate.includes('costos') ? (
                              <span className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[10px] font-bold flex items-center gap-1 border border-rose-200 dark:border-rose-900">
                                <AlertTriangle className="w-3 h-3 text-rose-600" />
                                Pot generar costos segons l'ús
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                                {conn.costEstimate}
                              </span>
                            )}
                          </div>

                          <p className="text-[11px] text-slate-500">{conn.description}</p>

                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1 border-t border-slate-100 dark:border-slate-800">
                            <span>Endpoint: {conn.endpoint.slice(0, 45)}...</span>
                            <span>Sincronització: {conn.syncFrequency} (darrera: {conn.lastSync || 'Mai'})</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* DETAIL & AUDIT MODAL PER A UNA FONT */}
      {isDetailModalOpen && selectedSourceDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded font-mono font-bold ${getLevelBadgeInfo(selectedSourceDetail.level).colorClass}`}>
                  {selectedSourceDetail.level}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Fitxa pericial de la font documental
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Títol complet:</span>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedSourceDetail.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Institució / Editorial:</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedSourceDetail.institution || 'No identificat'}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Autor / Creador:</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedSourceDetail.author || 'No identificat'}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Tipus:</span>
                  <p>{selectedSourceDetail.type}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Període:</span>
                  <p>{selectedSourceDetail.period || 'No identificat'}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Idioma:</span>
                  <p className="uppercase">{selectedSourceDetail.language || 'ca'}</p>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">URL exacta verificable:</span>
                {selectedSourceDetail.url ? (
                  <a
                    href={selectedSourceDetail.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-600 dark:text-amber-400 font-mono hover:underline flex items-center gap-1 break-all"
                  >
                    <span>{selectedSourceDetail.url}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                ) : (
                  <span className="text-slate-400 italic">Font sense enllaç digital</span>
                )}
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Descripció:</span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedSourceDetail.description}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Condicions d'ús / Llicència:</span>
                <p className="text-slate-500 font-mono text-[11px]">{selectedSourceDetail.licenseOrTerms || 'Domini públic'}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold"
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

// Alias export to maintain clean architecture
export const SourcesAndReferencesView = SourceManagerView;
