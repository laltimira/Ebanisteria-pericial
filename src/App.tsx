import React, { lazy, Suspense, useState, useEffect } from 'react';
import { AppLayout, NavigationPath } from './components/layout/AppLayout.tsx';
const DashboardView = lazy(() => import('./components/views/DashboardView.tsx').then((module) => ({ default: module.DashboardView })));
const EvaluationsListView = lazy(() => import('./components/views/EvaluationsListView.tsx').then((module) => ({ default: module.EvaluationsListView })));
const RadarView = lazy(() => import('./components/views/RadarView.tsx').then((module) => ({ default: module.RadarView })));
const InventoryView = lazy(() => import('./components/views/InventoryView.tsx').then((module) => ({ default: module.InventoryView })));
const RestorationView = lazy(() => import('./components/views/RestorationView.tsx').then((module) => ({ default: module.RestorationView })));
const SalesView = lazy(() => import('./components/views/SalesView.tsx').then((module) => ({ default: module.SalesView })));
const CRMView = lazy(() => import('./components/views/CRMView.tsx').then((module) => ({ default: module.CRMView })));
const KnowledgeCombinedView = lazy(() => import('./components/views/KnowledgeCombinedView.tsx').then((module) => ({ default: module.KnowledgeCombinedView })));
const VisualStylesLibraryView = lazy(() => import('./components/views/VisualStylesLibraryView.tsx').then((module) => ({ default: module.VisualStylesLibraryView })));
const SourceManagerView = lazy(() => import('./components/views/SourceManagerView.tsx').then((module) => ({ default: module.SourceManagerView })));
const SettingsView = lazy(() => import('./components/views/SettingsView.tsx').then((module) => ({ default: module.SettingsView })));
const GuidedWizard = lazy(() => import('./components/GuidedWizard.tsx').then((module) => ({ default: module.GuidedWizard })));
const AppraisalView = lazy(() => import('./components/AppraisalView.tsx').then((module) => ({ default: module.AppraisalView })));
const ChatPerito = lazy(() => import('./components/ChatPerito.tsx').then((module) => ({ default: module.ChatPerito })));
const OfficialDossier = lazy(() => import('./components/OfficialDossier.tsx').then((module) => ({ default: module.OfficialDossier })));
const SampleCasesModal = lazy(() => import('./components/SampleCasesModal.tsx').then((module) => ({ default: module.SampleCasesModal })));

import { MediaFile, AppraisalDossier, DetectedPieceInfo } from './types/peritaje.ts';
import {
  buildDefaultTechnicalIntervention,
  generateAdvertisingKit
} from './utils/technicalAssessmentGenerator.ts';
import {
  InventoryItem,
  RadarOpportunity,
  WatchlistItem,
  RestorationPlan,
  CRMContact,
  MultiChannelListing,
  PlatformSettings,
  StyleVisualRecord,
  SourceReference
} from './types/crm.ts';
import { Language, TRANSLATIONS } from './i18n/translations.ts';
import {
  getSettings,
  saveSettings,
  getEvaluations,
  saveEvaluation,
  deleteEvaluation,
  clearAllEvaluationsAndComparisons,
  getInventory,
  saveInventoryItem,
  deleteInventoryItem,
  getRadarOpportunities,
  getDiscardedRadarOpportunities,
  discardRadarOpportunity,
  saveRadarOpportunity,
  getWatchlist,
  saveWatchlistItem,
  removeFromWatchlist,
  getRestorationPlans,
  saveRestorationPlan,
  toggleRestorationStep,
  getMaterials,
  getCRMContacts,
  saveCRMContact,
  updateContactStage,
  deleteCRMContact,
  getListings,
  saveListing,
  getSources,
  saveSource,
  updateSourceStatus,
  deleteSource,
  getVisualStyles,
  saveVisualStyle
} from './db/storage.ts';
import { INITIAL_DEMO_DATA } from './db/demoData.ts';
import { AlertCircle, RefreshCw, MessageSquare, ArrowLeft, Printer, Trash2, X, Wrench } from 'lucide-react';

export default function App() {
  // Català by default as explicitly requested!
  const [language, setLanguage] = useState<Language>('ca');
  const [currentPath, setCurrentPath] = useState<NavigationPath>('dashboard');

  const t = TRANSLATIONS[language];

  // Global Platform Data from Storage
  const [settings, setSettingsState] = useState<PlatformSettings>(() => getSettings());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const s = getSettings();
    return !!(s.darkMode || s.themeConfig?.colorMode === 'dark');
  });
  const [evaluations, setEvaluationsState] = useState<AppraisalDossier[]>(getEvaluations());
  const [inventory, setInventoryState] = useState<InventoryItem[]>(getInventory());
  const [radarOpportunities, setRadarState] = useState<RadarOpportunity[]>(getRadarOpportunities());
  const [discardedRadarOpportunities, setDiscardedRadarState] = useState(getDiscardedRadarOpportunities());
  const [watchlist, setWatchlistState] = useState<WatchlistItem[]>(getWatchlist());
  const [restorationPlans, setPlansState] = useState<RestorationPlan[]>(getRestorationPlans());
  const [materials] = useState(getMaterials());
  const [crmContacts, setContactsState] = useState<CRMContact[]>(getCRMContacts());
  const [listings, setListingsState] = useState<MultiChannelListing[]>(getListings());
  const [sources, setSourcesState] = useState<SourceReference[]>(getSources());
  const [visualStyles, setVisualStylesState] = useState<StyleVisualRecord[]>(getVisualStyles());

  // Evaluation Flow State
  const [furnitureType, setFurnitureType] = useState<string>('Còmoda');
  const [mediaList, setMediaList] = useState<MediaFile[]>([]);
  const [purchasePrice, setPurchasePrice] = useState<number | ''>(65);
  const [perceivedCondition, setPerceivedCondition] = useState<string>('good');
  const [foundLocation, setFoundLocation] = useState<string>('wallapop');
  const [userNotes, setUserNotes] = useState('');
  const [detectedInfo, setDetectedInfo] = useState<DetectedPieceInfo | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [currentDossier, setCurrentDossier] = useState<AppraisalDossier | null>(null);
  const [dossierToDeleteInFitxa, setDossierToDeleteInFitxa] = useState<AppraisalDossier | null>(null);
  const [evaluationSource, setEvaluationSource] = useState<'historic' | 'nova'>('nova');
  const [isViewingDossierPrint, setIsViewingDossierPrint] = useState(false);
  const [showChatPanel, setShowChatPanel] = useState(false);
  const [externalChatQuery, setExternalChatQuery] = useState<string | null>(null);
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);

  // Sync settings, dark mode and palette
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const accent = settings.themeConfig?.accentColor || 'amber';
    document.documentElement.setAttribute('data-accent', accent);
  }, [settings.themeConfig?.accentColor]);

  // Sincronització dinàmica del títol de la pestanya amb el nom del taller de la configuració i l'estat actual
  useEffect(() => {
    const workshop = settings.profile?.workshopName?.trim() || 'Reviu Mobles';
    if (currentPath === 'avaluacions_fitxa' && currentDossier) {
      const pieceName =
        currentDossier.identificacion?.nombre ||
        currentDossier.identificacion?.tipologia ||
        'Fitxa del moble';
      document.title = `${pieceName} | ${workshop}`;
    } else if (currentPath === 'avaluacions_historic') {
      document.title = `Tots els mobles | ${workshop}`;
    } else if (currentPath === 'avaluacions_nova') {
      document.title = `Nova Avaluació | ${workshop}`;
    } else if (currentPath === 'configuracio') {
      document.title = `Configuració | ${workshop}`;
    } else if (currentPath.startsWith('inventari_')) {
      document.title = `Inventari | ${workshop}`;
    } else if (currentPath.startsWith('restauracio_')) {
      document.title = `Projectes de Taller | ${workshop}`;
    } else if (currentPath.startsWith('venda_')) {
      document.title = `Vendes i Anuncis | ${workshop}`;
    } else if (currentPath.startsWith('radar_')) {
      document.title = `Radar d'Oportunitats | ${workshop}`;
    } else if (currentPath.startsWith('crm_')) {
      document.title = `Clients i Contactes | ${workshop}`;
    } else {
      document.title = `${workshop} · Gestió i Peritatge de Mobles`;
    }
  }, [settings.profile?.workshopName, currentPath, currentDossier]);

  // Quan s'accedeix a la fitxa des de qualsevol llistat o navegació, carregar a dalt de tot
  useEffect(() => {
    if (currentPath === 'avaluacions_fitxa') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [currentPath, currentDossier?.id, currentDossier?.expedienteNumero]);

  // Actions on Evaluation & Storage
  const handleSaveEvaluation = (dossier: AppraisalDossier) => {
    saveEvaluation(dossier);
    setEvaluationsState(getEvaluations());
    setCurrentDossier(dossier);
  };

  const handleDeleteEvaluation = (id: string) => {
    deleteEvaluation(id);
    setEvaluationsState(getEvaluations());
    if (currentDossier?.id === id || currentDossier?.expedienteNumero === id) {
      setCurrentDossier(null);
      setCurrentPath('avaluacions_historic');
    }
  };

  const handleClearAllEvaluations = () => {
    clearAllEvaluationsAndComparisons();
    setEvaluationsState([]);
    setCurrentDossier(null);
    if (currentPath === 'avaluacions_fitxa') {
      setCurrentPath('avaluacions_historic');
    }
  };

  const handleSaveInventoryItem = (item: InventoryItem) => {
    saveInventoryItem(item);
    setInventoryState(getInventory());
  };

  const handleDeleteInventoryItem = (id: string) => {
    deleteInventoryItem(id);
    setInventoryState(getInventory());
  };

  const handleSaveContact = (contact: CRMContact) => {
    saveCRMContact(contact);
    setContactsState(getCRMContacts());
  };

  const handleDeleteContact = (contactId: string) => {
    deleteCRMContact(contactId);
    setContactsState(getCRMContacts());
  };

  const handleSaveSource = (source: SourceReference) => {
    saveSource(source);
    setSourcesState(getSources());
  };

  const handleUpdateSourceStatus = (id: string, status: SourceReference['status']) => {
    updateSourceStatus(id, status);
    setSourcesState(getSources());
  };

  const handleDeleteSource = (id: string) => {
    deleteSource(id);
    setSourcesState(getSources());
  };

  const handleSaveVisualStyle = (style: StyleVisualRecord) => {
    saveVisualStyle(style);
    setVisualStylesState(getVisualStyles());
  };

  const handleUpdateContactStage = (id: string, stage: CRMContact['stage']) => {
    updateContactStage(id, stage);
    setContactsState(getCRMContacts());
  };

  const handleToggleRestorationStep = (planId: string, stepNumber: number) => {
    toggleRestorationStep(planId, stepNumber);
    setPlansState(getRestorationPlans());
  };

  const handleSaveRestorationPlan = (plan: RestorationPlan) => {
    saveRestorationPlan(plan);
    setPlansState(getRestorationPlans());
  };

  const handleSaveSettings = (newSettings: PlatformSettings) => {
    saveSettings(newSettings);
    setSettingsState(newSettings);
    if (newSettings.darkMode !== undefined) {
      setDarkMode(newSettings.darkMode);
      document.documentElement.classList.toggle('dark', newSettings.darkMode);
    }
    const accent = newSettings.themeConfig?.accentColor || 'amber';
    document.documentElement.setAttribute('data-accent', accent);
  };

  const handleDiscardRadarOpportunity = (op: RadarOpportunity) => {
    discardRadarOpportunity(op);
    setRadarState(getRadarOpportunities());
    setDiscardedRadarState(getDiscardedRadarOpportunities());
  };

  const handleToggleWatchlist = (op: RadarOpportunity) => {
    const existing = watchlist.find((w) => w.id === op.id);
    if (existing) {
      removeFromWatchlist(op.id);
    } else {
      const detectedOn = op.detectedDate || op.discoveredDate || '05/10/2026';
      const newItem: WatchlistItem = {
        id: op.id,
        opportunityId: op.id,
        title: op.title,
        source: op.source,
        url: op.url,
        imageUrl: op.imageUrl,
        initialPrice: op.askingPrice,
        currentPrice: op.askingPrice,
        firstDetectedDate: detectedOn,
        lastCheckedDate: 'Avui',
        priceHistory: [{ date: detectedOn, price: op.askingPrice }],
        score: op.opportunityScore || 0,
        probableValue: op.probableValue || op.askingPrice,
        alerts: op.isPossibleMispricing ? ['Mal preu detectat'] : []
      };
      saveWatchlistItem(newItem);
    }
    setWatchlistState(getWatchlist());
  };

  const handleRemoveWatchlist = (id: string) => {
    removeFromWatchlist(id);
    setWatchlistState(getWatchlist());
  };

  const handleAddWatchlistItem = (item: WatchlistItem) => {
    saveWatchlistItem(item);
    setWatchlistState(getWatchlist());
  };

  const handleEvaluateWatchlistItem = (item: WatchlistItem) => {
    setCurrentDossier(null);
    setIsViewingDossierPrint(false);
    if (item.imageUrl) {
      setMediaList([
        {
          id: `watch-img-${item.id}`,
          url: item.imageUrl,
          data: item.imageUrl,
          mimeType: 'image/jpeg',
          name: `${item.title}.jpg`,
          size: 120000,
          label: 'Vista general font'
        }
      ]);
    } else {
      setMediaList([]);
    }
    setPurchasePrice(item.currentPrice || item.initialPrice || 0);
    setPerceivedCondition('good');
    setFoundLocation((item.source || 'internet').toLowerCase());
    setUserNotes(`Moble procedent de ${item.source || 'internet'}: ${item.url}. ${item.notes || ''}`);
    setDetectedInfo({
      name: item.title,
      category: item.category || 'Moble',
      periodHint: item.period || item.style || 'segle XX',
      keyFeatures: [item.style, item.period, 'Seguiment de mercat'].filter(Boolean) as string[],
      confidence: 85
    });
    setCurrentPath('avaluacions_nova');
  };

  const handleAddOpportunityToInventory = (op: RadarOpportunity) => {
    const newItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      code: `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      name: op.title,
      category: op.category,
      style: op.style,
      period: 'c. s. XIX',
      photos: [op.imageUrl],
      status: 'comprat',
      acquisitionCost: op.askingPrice,
      restorationCostEstimated: op.estimatedRestoration || 80,
      restorationCostActual: 0,
      shippingCost: op.estimatedShipping || 35,
      totalCost: op.askingPrice + (op.estimatedRestoration || 80) + (op.estimatedShipping || 35),
      estimatedMarketValue: op.probableValue || op.askingPrice,
      targetSellingPrice: op.probableValue || op.askingPrice,
      physicalLocation: 'Magatzem Gràcia',
      materialsSummary: 'Fusta massissa històrica',
      opportunityScore: op.opportunityScore || 0,
      createdAt: new Date().toLocaleDateString('ca-ES'),
      updatedAt: new Date().toLocaleDateString('ca-ES')
    };

    handleSaveInventoryItem(newItem);
    setCurrentPath('inventari_totes');
  };

  const handleEvaluateOpportunity = (op: RadarOpportunity) => {
    setCurrentDossier(null);
    setIsViewingDossierPrint(false);
    setMediaList([
      {
        id: `op-img-${op.id}`,
        url: op.imageUrl,
        data: op.imageUrl,
        mimeType: 'image/jpeg',
        name: `${op.title}.jpg`,
        size: 120000,
        label: 'Vista general font'
      }
    ]);
    setPurchasePrice(op.askingPrice);
    setPerceivedCondition('good');
    setFoundLocation(op.source.toLowerCase());
    setUserNotes(`Oportunitat rastrejada a ${op.source}: ${op.opportunityReason || 'Anunci en directe'}`);
    setDetectedInfo({
      name: op.title,
      category: op.category,
      periodHint: op.style,
      keyFeatures: [op.style, 'Pètina original', 'Oportunitat de marge'],
      confidence: op.confidenceScore || 75
    });
    setCurrentPath('avaluacions_nova');
  };

  // Perform Gemini AI Appraisal & Investment Analysis
  const handleStartAnalysis = async () => {
    if (mediaList.length === 0) return;

    setIsAnalyzing(true);
    setError(null);
    setAnalysisStep(1);

    const stepInterval = setInterval(() => {
      setAnalysisStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 2000);

    try {
      const res = await fetch('/api/peritaje/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          furnitureType,
          images: mediaList.filter((m) => !m.isVideo).map((m) => ({
            data: m.data,
            mimeType: m.mimeType,
            label: m.label
          })),
          videoKeyframes: mediaList.filter((m) => m.isVideo).map((m) => ({
            data: m.data,
            mimeType: m.mimeType,
            label: m.label,
            timestamp: m.timestamp
          })),
          purchasePrice: Number(purchasePrice) || 0,
          perceivedCondition,
          foundLocation,
          userNotes,
          language
        })
      });

      clearInterval(stepInterval);

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Error del servidor: ${res.status}`);
      }

      const data = await res.json();
      if (!data.dossier) {
        throw new Error('No s\'ha pogut generar l\'anàlisi de la peça.');
      }

      // If furnitureType was entered by user, preserve it in the identification
      if (furnitureType && data.dossier.identificacion) {
        data.dossier.identificacion.tipologia = furnitureType;
      }

      data.dossier.clientMetadata = {
        purchasePrice: Number(purchasePrice) || 0,
        perceivedCondition,
        foundLocation,
        notes: userNotes,
        mediaList,
        language
      };

      const generatedIntervention = buildDefaultTechnicalIntervention(data.dossier, furnitureType);
      if (furnitureType) {
        generatedIntervention.furnitureType = furnitureType;
      }
      const generatedKit = generateAdvertisingKit(data.dossier, generatedIntervention.approach);

      const newDossier: AppraisalDossier = {
        ...data.dossier,
        id: `dossier-${Date.now()}`,
        expedienteNumero: `EXP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        fechaCreacion: new Date().toLocaleDateString(language === 'ca' ? 'ca-ES' : language === 'es' ? 'es-ES' : 'en-US', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        }),
        technicalIntervention: generatedIntervention,
        advertisingKit: generatedKit,
        realExpenses: [],
        shippingCalculation: {
          widthCm: 100,
          heightCm: 90,
          depthCm: 50,
          calculatedVolumeM3: 0.45,
          selectedOption: 'recollida',
          estimatedCostEur: 0
        },
        clientMetadata: data.dossier.clientMetadata
      };

      setCurrentDossier(newDossier);
      handleSaveEvaluation(newDossier);
      setIsViewingDossierPrint(false);
      setEvaluationSource('nova');
      setCurrentPath('avaluacions_fitxa');
    } catch (err: any) {
      console.error('Error en peritaje:', err);
      setError(err?.message || 'Error en analitzar la peça. Comprova la connexió i torna-ho a intentar.');
    } finally {
      clearInterval(stepInterval);
      setIsAnalyzing(false);
    }
  };

  const handleSelectEvaluation = (dossier: AppraisalDossier) => {
    setCurrentDossier(dossier);
    if (dossier.clientMetadata?.mediaList) {
      setMediaList(dossier.clientMetadata.mediaList);
    }
    if (dossier.clientMetadata?.purchasePrice) {
      setPurchasePrice(dossier.clientMetadata.purchasePrice);
    }
    setIsViewingDossierPrint(false);
    setEvaluationSource('historic');
    setCurrentPath('avaluacions_fitxa');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  const handleNewEvaluation = () => {
    setCurrentDossier(null);
    setIsViewingDossierPrint(false);
    setMediaList([]);
    setPurchasePrice(65);
    setPerceivedCondition('good');
    setUserNotes('');
    setDetectedInfo(null);
    setError(null);
    setEvaluationSource('nova');
    setCurrentPath('avaluacions_nova');
  };

  const handleResetData = () => {
    localStorage.clear();
    setEvaluationsState(INITIAL_DEMO_DATA.evaluations as any);
    setInventoryState(INITIAL_DEMO_DATA.inventory as any);
    setRadarState([] as any);
    setDiscardedRadarState([]);
    setWatchlistState(INITIAL_DEMO_DATA.watchlist as any);
    setPlansState(INITIAL_DEMO_DATA.restorationPlans as any);
    setContactsState(INITIAL_DEMO_DATA.crmContacts as any);
    setListingsState(INITIAL_DEMO_DATA.listings as any);
    alert('Dades restablertes correctament!');
  };

  return (
    <AppLayout
      currentPath={currentPath}
      onNavigate={(path) => {
        setIsViewingDossierPrint(false);
        if (path === 'avaluacions_nova') {
          handleNewEvaluation();
        } else {
          setCurrentPath(path);
        }
      }}
      language={language}
      onLanguageChange={setLanguage}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode(!darkMode)}
      onNewEvaluation={handleNewEvaluation}
      radarCount={radarOpportunities.length}
      inventoryCount={inventory.length}
      evaluationSource={evaluationSource}
      activeEvaluationLabel={currentDossier?.identificacion?.nombre || currentDossier?.expedienteNumero}
      workshopName={settings.profile?.workshopName}
      workshopSpecialty={settings.profile?.specialty}
      accentColor={settings.themeConfig?.accentColor}
    >
      <Suspense fallback={<div role="status" className="p-6 text-sm text-slate-500">Carregant secció…</div>}>
      {/* 1. DASHBOARD */}
      {currentPath === 'dashboard' && (
        <DashboardView
          evaluations={evaluations}
          inventory={inventory}
          radarOpportunities={radarOpportunities}
          watchlist={watchlist}
          onNavigate={setCurrentPath}
          onSelectEvaluation={handleSelectEvaluation}
          onEvaluateOpportunity={handleEvaluateOpportunity}
          onToggleWatchlist={handleToggleWatchlist}
          language={language}
          workshopName={settings.profile?.workshopName}
          contactName={settings.profile?.contactName}
          accentColor={settings.themeConfig?.accentColor}
        />
      )}

      {/* 2. NOVA AVALUACIÓ (O AVALUACIÓ ACTIVA) */}
      {(currentPath === 'avaluacions_nova' || currentPath === 'avaluacions_fitxa') && (
        <div className="space-y-6">
          {/* Error Banner */}
          {error && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold block">Avis d'anàlisi:</strong>
                  <p className="mt-0.5 text-amber-800 dark:text-amber-300">{error}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={handleStartAnalysis}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-2xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Torna-ho a provar</span>
                </button>
                <button
                  onClick={() => setError(null)}
                  className="text-amber-700 hover:text-amber-950 dark:text-amber-400 text-xs font-semibold px-2 py-1"
                >
                  Tancar
                </button>
              </div>
            </div>
          )}

          {/* Loading Indicator */}
          {isAnalyzing && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center space-y-5 shadow-xs max-w-lg mx-auto">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 flex items-center justify-center relative">
                <div className="w-10 h-10 border-3 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Avaluant la viabilitat de la inversió
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium animate-pulse">
                  Identificant peça, autenticitat, pètina i marge de revenda...
                </p>
              </div>
            </div>
          )}

          {/* Wizard or Dossier */}
          {!isAnalyzing && (
            <>
              {isViewingDossierPrint && currentDossier ? (
                <div className="space-y-4">
                  <button
                    onClick={() => setIsViewingDossierPrint(false)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Tornar al Peritatge</span>
                  </button>
                  <OfficialDossier
                    dossier={currentDossier}
                    language={language}
                    onBackToInspection={() => setIsViewingDossierPrint(false)}
                  />
                </div>
              ) : !currentDossier ? (
                <GuidedWizard
                  language={language}
                  furnitureType={furnitureType}
                  setFurnitureType={setFurnitureType}
                  mediaList={mediaList}
                  setMediaList={setMediaList}
                  purchasePrice={purchasePrice}
                  setPurchasePrice={setPurchasePrice}
                  perceivedCondition={perceivedCondition}
                  setPerceivedCondition={setPerceivedCondition}
                  foundLocation={foundLocation}
                  setFoundLocation={setFoundLocation}
                  userNotes={userNotes}
                  setUserNotes={setUserNotes}
                  onStartAnalysis={handleStartAnalysis}
                  isAnalyzing={isAnalyzing}
                  detectedInfo={detectedInfo}
                  setDetectedInfo={setDetectedInfo}
                />
              ) : (
                <div className="space-y-6">
                  {/* Barra superior: només botó de dossier i eliminar peça (sense títol ni expedient) */}
                  <div className="flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsViewingDossierPrint(true)}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl transition-all font-semibold text-xs cursor-pointer shadow-2xs"
                      title="Dossier tècnic de la peça"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Dossier</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDossierToDeleteInFitxa(currentDossier)}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-all font-semibold text-xs cursor-pointer shadow-2xs"
                      title="Eliminar aquesta peça"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar peça</span>
                    </button>
                  </div>

                  <div className="w-full space-y-6">
                    <AppraisalView
                      dossier={currentDossier}
                      language={language}
                      onDeleteDossier={(d) => setDossierToDeleteInFitxa(d)}
                      onSaveDossier={(updated) => {
                        handleSaveEvaluation(updated);
                        setCurrentDossier(updated);
                      }}
                      onOpenDossierPrint={() => setIsViewingDossierPrint(true)}
                      onOpenChatWithQuery={(query) => {
                        setShowChatPanel(true);
                        setExternalChatQuery(query);
                      }}
                      onNavigateToStyle={(styleId) => {
                        setCurrentPath('coneixement_estils');
                      }}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* 3. HISTÒRIC D'AVALUACIONS I WATCHLIST */}
      {(currentPath === 'avaluacions_historic' || currentPath === 'avaluacions_watchlist') && (
        <EvaluationsListView
          key={currentPath}
          evaluations={evaluations}
          watchlist={watchlist}
          onSelectEvaluation={handleSelectEvaluation}
          onDeleteEvaluation={handleDeleteEvaluation}
          onClearAllEvaluations={handleClearAllEvaluations}
          onStartNewEvaluation={handleNewEvaluation}
          onRemoveWatchlist={handleRemoveWatchlist}
          onAddWatchlistItem={handleAddWatchlistItem}
          onEvaluateWatchlistItem={handleEvaluateWatchlistItem}
          onOpenSampleCases={() => setIsSampleModalOpen(true)}
          language={language}
          activeSection={currentPath === 'avaluacions_watchlist' ? 'watchlist' : 'historic'}
        />
      )}

      {/* 4. RADAR DE MERCAT (BUSCADOR UNIFICAT MULTIPROVEÏDOR) */}
      {(currentPath === 'radar_oportunitats' ||
        currentPath === 'radar_novetats' ||
        currentPath === 'radar_baixades' ||
        currentPath === 'radar_cerques' ||
        currentPath === 'radar_wallapop') && (
        <RadarView
          opportunities={radarOpportunities}
          discardedOpportunities={discardedRadarOpportunities}
          visibleWallapopCategoryIds={[]}
          watchlist={watchlist}
          onEvaluateOpportunity={handleEvaluateOpportunity}
          onAddToInventory={handleAddOpportunityToInventory}
          onToggleWatchlist={handleToggleWatchlist}
          onDiscardOpportunity={handleDiscardRadarOpportunity}
          onUpdateOpportunity={(op) => {
            saveRadarOpportunity(op);
            setRadarState(getRadarOpportunities());
          }}
          language={language}
          initialSubTab={
            currentPath === 'radar_novetats'
              ? 'novetats'
              : currentPath === 'radar_baixades'
              ? 'baixades'
              : currentPath === 'radar_cerques'
              ? 'cerques'
              : 'oportunitats'
          }
        />
      )}

      {/* 5. INVENTARI */}
      {(currentPath === 'inventari_totes' ||
        currentPath === 'inventari_valoracio' ||
        currentPath === 'inventari_comprades' ||
        currentPath === 'inventari_restauracio' ||
        currentPath === 'inventari_venda' ||
        currentPath === 'inventari_venudes') && (
        <InventoryView
          inventory={inventory}
          evaluations={evaluations}
          watchlist={watchlist}
          onSelectEvaluation={handleSelectEvaluation}
          onEvaluateWatchlistItem={handleEvaluateWatchlistItem}
          onSaveItem={handleSaveInventoryItem}
          onDeleteItem={handleDeleteInventoryItem}
          onNavigateToRestoration={(item) => setCurrentPath('restauracio_plans')}
          onNavigateToListing={(item) => setCurrentPath('venda_generador')}
          language={language}
          initialFilter={
            currentPath === 'inventari_valoracio'
              ? 'en_valoracio'
              : currentPath === 'inventari_comprades'
              ? 'comprat'
              : currentPath === 'inventari_restauracio'
              ? 'en_restauracio'
              : currentPath === 'inventari_venda'
              ? 'publicat'
              : currentPath === 'inventari_venudes'
              ? 'venut'
              : 'all'
          }
        />
      )}

      {/* 6. RESTAURACIÓ */}
      {(currentPath === 'restauracio_plans' ||
        currentPath === 'restauracio_encurs' ||
        currentPath === 'restauracio_materials' ||
        currentPath === 'restauracio_costos') && (
        <RestorationView
          plans={restorationPlans}
          materials={materials}
          onToggleStep={handleToggleRestorationStep}
          onSavePlan={handleSaveRestorationPlan}
          language={language}
          initialSubTab={
            currentPath === 'restauracio_encurs'
              ? 'encurs'
              : currentPath === 'restauracio_materials'
              ? 'materials'
              : currentPath === 'restauracio_costos'
              ? 'costos'
              : 'plans'
          }
        />
      )}

      {/* 7. VENDA & ANUNCIS */}
      {(currentPath === 'venda_anuncis' ||
        currentPath === 'venda_generador' ||
        currentPath === 'venda_canals' ||
        currentPath === 'venda_calculadora_enviament') && (
        <SalesView
          listings={listings}
          inventory={inventory}
          onSaveListing={(l) => {
            saveListing(l);
            setListingsState(getListings());
          }}
          language={language}
          initialSubTab={
            currentPath === 'venda_anuncis'
              ? 'anuncis'
              : currentPath === 'venda_canals'
              ? 'canals'
              : currentPath === 'venda_calculadora_enviament'
              ? 'calculadora'
              : 'generador'
          }
        />
      )}

      {/* 8. CRM */}
      {(currentPath === 'crm_contactes' || currentPath === 'crm_kanban' || currentPath === 'crm_activitat') && (
        <CRMView
          contacts={crmContacts}
          onSaveContact={handleSaveContact}
          onDeleteContact={handleDeleteContact}
          onUpdateStage={handleUpdateContactStage}
          language={language}
          initialSubTab={
            currentPath === 'crm_contactes'
              ? 'contactes'
              : currentPath === 'crm_activitat'
              ? 'activitat'
              : 'kanban'
          }
        />
      )}

      {/* 9. CONEIXEMENT */}
      {currentPath === 'coneixement_estils' && (
        <VisualStylesLibraryView
          styles={visualStyles}
          onSaveStyle={handleSaveVisualStyle}
          language={language}
        />
      )}

      {currentPath === 'coneixement_fonts' && (
        <SourceManagerView
          sources={sources}
          onSaveSource={handleSaveSource}
          onUpdateSourceStatus={handleUpdateSourceStatus}
          onDeleteSource={handleDeleteSource}
          language={language}
        />
      )}

      {currentPath === 'coneixement_materials' && (
        <KnowledgeCombinedView initialSubTab="materials" />
      )}

      {/* 10. CONFIGURACIÓ */}
      {currentPath === 'configuracio' && (
        <SettingsView
          settings={settings}
          onSaveSettings={handleSaveSettings}
          onResetData={handleResetData}
        />
      )}

      {/* Samples modal */}
      {isSampleModalOpen && <SampleCasesModal
        language={language}
        isOpen={isSampleModalOpen}
        onClose={() => setIsSampleModalOpen(false)}
        onSelectCase={(sample) => {
          const isBargueno = sample.id === 'bargueno-toledano-xvii';
          const isComoda = sample.id === 'comoda-luis-xv-rococo';
          const defaultPurchasePrice = isBargueno ? 1200 : isComoda ? 3200 : 150;
          const defaultSellingPrice = isBargueno ? 4900 : isComoda ? 7900 : (sample.precomputedAnalysis.valoracionEconomica?.valorEstimadoAnticuario || 500);
          const defaultRestCost = isBargueno ? 140 : isComoda ? 470 : 60;

          const sampleDossier: AppraisalDossier = {
            id: sample.id,
            expedienteNumero: isBargueno ? 'INV-2026-001' : isComoda ? 'INV-2026-003' : `EXP-DEMO-${sample.id.toUpperCase()}`,
            fechaCreacion: new Date().toLocaleDateString(language === 'ca' ? 'ca-ES' : language === 'es' ? 'es-ES' : 'en-US', {
              day: '2-digit',
              month: 'long',
              year: 'numeric'
            }),
            evaluationStatus: 'Interessant',
            opportunityScore: 92,
            ...sample.precomputedAnalysis,
            analisisInversion: {
              ...(sample.precomputedAnalysis.analisisInversion || {}),
              precioCompraIngresado: defaultPurchasePrice,
              precioVentaRealista: defaultSellingPrice,
              precioVentaSugerido: defaultSellingPrice,
              costesRestauracionEstimados: defaultRestCost
            },
            clientMetadata: {
              purchasePrice: defaultPurchasePrice,
              perceivedCondition: 'Exemplar històric de referència',
              foundLocation: sample.knownOrigin,
              notes: sample.notes,
              mediaList: sample.images.map((img, i) => ({
                id: `img-${sample.id}-${i}`,
                name: img.label,
                url: img.url,
                data: img.url,
                mimeType: img.mimeType || 'image/jpeg'
              })),
              language
            }
          };
          setCurrentDossier(sampleDossier);
          handleSaveEvaluation(sampleDossier);
          setCurrentPath('avaluacions_fitxa');
          setIsSampleModalOpen(false);
        }}
        savedDossiers={evaluations}
        onSelectSavedDossier={handleSelectEvaluation}
      />}

      {/* Floating Chat Launcher (Closed by default, zero layout displacement) */}
      {!showChatPanel && (
        <button
          type="button"
          onClick={() => setShowChatPanel(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-bold text-xs rounded-full shadow-2xl transition-all hover:scale-105 cursor-pointer border border-slate-700/50 dark:border-amber-400 group"
          title="Obrir assistent de peritatge"
        >
          <div className="relative">
            <MessageSquare className="w-4 h-4 text-amber-400 dark:text-slate-950" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <span>Assistent de taller</span>
        </button>
      )}

      {/* Floating Chat Window (Overlay without displacing page blocks, kept mounted to preserve conversation on minimize) */}
      <div
        className={`fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] h-[580px] max-h-[85vh] rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex-col ${
          showChatPanel ? 'flex animate-in fade-in slide-in-from-bottom-4 duration-200' : 'hidden'
        }`}
      >
        <ChatPerito
          language={language}
          currentDossier={currentDossier}
          externalQuery={externalChatQuery}
          onClearExternalQuery={() => setExternalChatQuery(null)}
          onClose={() => setShowChatPanel(false)}
          onMinimize={() => setShowChatPanel(false)}
        />
      </div>

      {/* MODAL DE CONFIRMACIÓ PER ELIMINAR LA PEÇA DES DE LA FITXA */}
      {dossierToDeleteInFitxa && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-rose-50/40 dark:bg-rose-950/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    Eliminar moble
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Guia i registre del moble
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDossierToDeleteInFitxa(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Segur que vols eliminar definitivament aquest moble dels teus projectes guardats?
              </p>

              {/* Fitxa resum de la peça */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <div className="font-bold text-sm text-slate-900 dark:text-white">
                  {dossierToDeleteInFitxa.identificacion?.nombre}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 dark:text-slate-400 text-[11px]">
                  <span><strong>Ref:</strong> {dossierToDeleteInFitxa.expedienteNumero || 'S/N'}</span>
                  <span>•</span>
                  <span><strong>Estil:</strong> {dossierToDeleteInFitxa.identificacion?.estilo || 'No indicat'}</span>
                </div>
                {dossierToDeleteInFitxa.fechaCreacion && (
                  <div className="text-[11px] text-slate-400">
                    Data de registre: {dossierToDeleteInFitxa.fechaCreacion}
                  </div>
                )}
              </div>

              {/* Avís */}
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-[11px] text-amber-900 dark:text-amber-300 space-y-1">
                <strong>Atenció:</strong> S'esborrarà la guia de restauració, les fotos i les pautes de taller associades. Tornaràs automàticament a la llista de mobles. Aquesta acció no es pot desfer.
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDossierToDeleteInFitxa(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
              >
                Cancel·lar
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = dossierToDeleteInFitxa.id || dossierToDeleteInFitxa.expedienteNumero || '';
                  if (id) {
                    handleDeleteEvaluation(id);
                  }
                  setDossierToDeleteInFitxa(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 cursor-pointer shadow-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar definitivament</span>
              </button>
            </div>
          </div>
        </div>
      )}
      </Suspense>
    </AppLayout>
  );
}
