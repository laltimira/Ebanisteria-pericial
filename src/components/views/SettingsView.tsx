import React, { useState, useEffect } from 'react';
import {
  Settings,
  Building,
  Mail,
  Phone,
  MapPin,
  Palette,
  Sun,
  Moon,
  Monitor,
  Download,
  RotateCcw,
  Check,
  Save,
  Wrench,
  DollarSign,
  TrendingUp,
  Percent,
  Sliders,
  BookOpen,
  Armchair
} from 'lucide-react';
import { PlatformSettings, WorkshopProfile, DesignThemeConfig } from '../../types/crm.ts';
import { KnowledgeUploadSection } from './KnowledgeUploadSection.tsx';
import { WorkshopTablesSettings } from './WorkshopTablesSettings.tsx';

interface SettingsViewProps {
  settings: PlatformSettings;
  onSaveSettings: (settings: PlatformSettings) => void;
  onResetData: () => void;
}

export type SettingsTab = 'perfil' | 'objectius_pautes' | 'coneixement';

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetData
}) => {
  // Tabs estrictament en l'ordre requerit:
  // 1. Perfil de taller
  // 2. Objectius i Pautes
  // 3. Fonts de coneixement
  const [activeTab, setActiveTab] = useState<SettingsTab>('perfil');

  const [localSettings, setLocalSettings] = useState<PlatformSettings>({
    ...settings,
    profile: settings.profile || {
      workshopName: 'Ebenisteria & Restauració Reviu Mobles',
      contactName: 'Mestre Artesà',
      email: 'taller@reviumobles.cat',
      phone: '+34 932 100 200',
      city: 'Barcelona (Gràcia)',
      address: 'Carrer de la Fusta, 14, 08012 Barcelona',
      specialty: 'Restauració de mobiliari antic i transformació artesanal',
      defaultHourlyRateEur: 32
    },
    themeConfig: settings.themeConfig || {
      colorMode: settings.darkMode ? 'dark' : 'light',
      accentColor: 'slate',
      density: 'comfortable'
    }
  });

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleProfileChange = (field: keyof WorkshopProfile, value: any) => {
    setLocalSettings((prev) => {
      const updatedProfile = {
        ...(prev.profile as WorkshopProfile),
        [field]: value
      };
      return {
        ...prev,
        profile: updatedProfile
      };
    });
  };

  const handleThemeChange = (field: keyof DesignThemeConfig, value: any) => {
    const updatedTheme: DesignThemeConfig = {
      ...(localSettings.themeConfig as DesignThemeConfig),
      [field]: value
    };
    const isDark =
      field === 'colorMode'
        ? value === 'dark' || (value === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
        : localSettings.darkMode;

    const updated: PlatformSettings = {
      ...localSettings,
      darkMode: isDark,
      themeConfig: updatedTheme
    };

    setLocalSettings(updated);
    document.documentElement.classList.toggle('dark', isDark);
    if (field === 'accentColor') {
      document.documentElement.setAttribute('data-accent', value);
    }
    onSaveSettings(updated);
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onSaveSettings(localSettings);
    if (localSettings.darkMode !== undefined) {
      document.documentElement.classList.toggle('dark', !!localSettings.darkMode);
    }
    const accent = localSettings.themeConfig?.accentColor || 'slate';
    document.documentElement.setAttribute('data-accent', accent);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(localStorage));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `reviumobles-backup-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const profile = localSettings.profile || {
    workshopName: '',
    contactName: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    specialty: '',
    defaultHourlyRateEur: 32
  };

  const themeConfig = localSettings.themeConfig || {
    colorMode: 'light',
    accentColor: 'slate',
    density: 'comfortable'
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header - Estil minimalista blanc i negre */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center font-bold">
              <Settings className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Configuració del Taller
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Perfil de taller, pautes i taules de viabilitat econòmica i fonts de coneixement
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSave()}
          className="px-5 py-2.5 bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
        >
          {savedSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
              <span>Guardat correctament</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Desar canvis</span>
            </>
          )}
        </button>
      </div>

      {/* Tabs de navegació: Perfil de taller | Objectius i Pautes | Fonts de coneixement */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 text-xs overflow-x-auto">
        {/* TAB 1: Perfil de taller */}
        <button
          type="button"
          onClick={() => setActiveTab('perfil')}
          className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'perfil'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Perfil de taller</span>
        </button>

        {/* TAB 2: Objectius i Pautes */}
        <button
          type="button"
          onClick={() => setActiveTab('objectius_pautes')}
          className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'objectius_pautes'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Objectius i Pautes</span>
        </button>

        {/* TAB 3: Fonts de coneixement */}
        <button
          type="button"
          onClick={() => setActiveTab('coneixement')}
          className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'coneixement'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Fonts de coneixement</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 1. PERFIL DE TALLER: Dades del taller, tema i còpies                      */}
      {/* ========================================================================= */}
      {activeTab === 'perfil' && (
        <div className="space-y-6">
          {/* Bloc A: Dades del taller */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center font-bold">
                <Building className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Dades del Taller i Mestre Artesà
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Informació oficial visible a la documentació pericial, pressupostos i informes
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                    Nom del Taller / Negoci
                  </label>
                  <input
                    type="text"
                    value={profile.workshopName}
                    onChange={(e) => handleProfileChange('workshopName', e.target.value)}
                    placeholder="Ex: Taller Reviu Mobles"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>

                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                    Nom del Responsable / Mestre
                  </label>
                  <input
                    type="text"
                    value={profile.contactName}
                    onChange={(e) => handleProfileChange('contactName', e.target.value)}
                    placeholder="Ex: Mestre Joan"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>Correu electrònic</span>
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => handleProfileChange('email', e.target.value)}
                    placeholder="taller@exemple.cat"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>

                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Telèfon de contacte</span>
                  </label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => handleProfileChange('phone', e.target.value)}
                    placeholder="+34 600 000 000"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Població / Ubicació</span>
                  </label>
                  <input
                    type="text"
                    value={profile.city}
                    onChange={(e) => handleProfileChange('city', e.target.value)}
                    placeholder="Barcelona, Girona, Manresa..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>

                <div>
                  <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                    Adreça del taller (per a recollides o lliuraments)
                  </label>
                  <input
                    type="text"
                    value={profile.address || ''}
                    onChange={(e) => handleProfileChange('address', e.target.value)}
                    placeholder="Carrer, número, barri..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-1">
                  Especialitat del taller
                </label>
                <input
                  type="text"
                  value={profile.specialty}
                  onChange={(e) => handleProfileChange('specialty', e.target.value)}
                  placeholder="Ex: Restauració conservadora, Upcycling, Fusteria clàssica..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white"
                />
              </div>
            </div>
          </div>

          {/* Bloc B: Tema i Disseny Visual */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center font-bold">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Tema i Disseny Visual
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Preferència de contrast visual, mode de color i accent gràfic
                </p>
              </div>
            </div>

            <div className="space-y-5 text-xs">
              {/* Mode de color */}
              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-2">
                  Mode de pantalla
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleThemeChange('colorMode', 'light')}
                    className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      themeConfig.colorMode === 'light'
                        ? 'border-slate-900 dark:border-white bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    <span className="text-[11px]">Clar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleThemeChange('colorMode', 'dark')}
                    className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      themeConfig.colorMode === 'dark'
                        ? 'border-slate-900 dark:border-white bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    <span className="text-[11px]">Fosc</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleThemeChange('colorMode', 'system')}
                    className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      themeConfig.colorMode === 'system'
                        ? 'border-slate-900 dark:border-white bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Monitor className="w-4 h-4" />
                    <span className="text-[11px]">Automàtic</span>
                  </button>
                </div>
              </div>

              {/* Paleta d'accent */}
              <div>
                <label className="text-slate-700 dark:text-slate-300 font-semibold block mb-2">
                  Paleta d'accent del taller
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'slate' as const, name: 'Negre Minimalista', bg: 'bg-slate-900 dark:bg-slate-100' },
                    { id: 'amber' as const, name: 'Àmbar Fusta Noble', bg: 'bg-amber-600' },
                    { id: 'emerald' as const, name: 'Maragda Artesana', bg: 'bg-emerald-600' },
                    { id: 'indigo' as const, name: 'Safir Nòrdic', bg: 'bg-indigo-600' }
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleThemeChange('accentColor', p.id)}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
                        themeConfig.accentColor === p.id
                          ? 'border-slate-900 dark:border-white bg-slate-100/90 dark:bg-slate-800 font-bold text-slate-900 dark:text-white shadow-xs ring-1 ring-slate-900/20 dark:ring-white/20'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full ${p.bg} shrink-0 ring-2 ring-white dark:ring-slate-900`} />
                      <span className="text-[11px] truncate">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Previsualització en viu */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Previsualització en directe
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-900 dark:bg-white animate-pulse" />
                    <span>Paleta {themeConfig.accentColor} activa</span>
                  </span>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xs space-y-2.5 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center font-bold text-xs shadow-2xs shrink-0 transition-colors">
                        <Armchair className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <strong className="text-xs font-bold text-slate-900 dark:text-white block truncate">
                          {profile.workshopName || 'Nom del Taller'}
                        </strong>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {profile.specialty || 'Restauració de mobiliari'}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-900 dark:text-white shrink-0">
                      {profile.defaultHourlyRateEur} €/h
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bloc C: Còpies de Seguretat i Dades */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center font-bold">
                <Download className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Còpies de Seguretat i Dades
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Exportació integral de dades locals i restauració del sistema
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
              <button
                type="button"
                onClick={handleExportBackup}
                className="px-4.5 py-2.5 bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Descarregar Còpia de Seguretat (JSON)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Vols restablir les dades inicials? Es sobreescriuran els canvis locals del taller.')) {
                    onResetData();
                  }
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-800 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restablir Dades de Fàbrica</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. OBJECTIUS I PAUTES: Tarifes, objectius, taules i multiplicadors de temps */}
      {/* ========================================================================= */}
      {activeTab === 'objectius_pautes' && (
        <div className="space-y-6">
          {/* Bloc 1: Tarifes de Mà d'Obra */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center font-bold">
                <Wrench className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Tarifes de Mà d'Obra del Taller
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tarifa horària fonamental aplicada al càlcul transparent de costos de restauració i viabilitat econòmica
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="font-bold text-slate-900 dark:text-white block text-sm">
                  Preu hora de mà d'obra de taller
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
                  Aquesta tarifa es multiplica per les hores efectives de taller ponderades per tipologia, material i degradació per fixar el cost exacte de la mà d'obra a la fitxa.
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <input
                  type="number"
                  min="10"
                  max="300"
                  step="1"
                  value={profile.defaultHourlyRateEur}
                  onChange={(e) => handleProfileChange('defaultHourlyRateEur', Math.max(1, Number(e.target.value)))}
                  className="w-28 px-3.5 py-2.5 text-right font-mono font-bold text-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white shadow-2xs focus:border-slate-900 dark:focus:border-white focus:outline-none"
                />
                <span className="font-bold text-slate-900 dark:text-white text-sm">€ / hora</span>
              </div>
            </div>
          </div>

          {/* Bloc 2: Objectius de Rendibilitat */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center font-bold">
                <DollarSign className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Objectius de Rendibilitat
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Paràmetres per al càlcul de viabilitat econòmica, marges comercials i retorn de la inversió
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                  <Percent className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  <span>Marge Net Objectiu (%)</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Percentatge mínim de benefici net considerat viable per acceptar o adquirir una peça.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    min="5"
                    max="100"
                    step="1"
                    value={localSettings.targetNetMarginPercent}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, targetNetMarginPercent: Number(e.target.value) })
                    }
                    className="w-24 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl font-mono font-bold text-sm text-slate-900 dark:text-white text-right focus:outline-none focus:border-slate-900 dark:focus:border-white"
                  />
                  <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">%</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                  <TrendingUp className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  <span>ROI Mínim Desitjat (%)</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Retorn de la inversió objectiu sobre la suma de cost de compra, materials i hores de taller.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    min="5"
                    max="200"
                    step="1"
                    value={localSettings.minTargetROI}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, minTargetROI: Number(e.target.value) })
                    }
                    className="w-24 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl font-mono font-bold text-sm text-slate-900 dark:text-white text-right focus:outline-none focus:border-slate-900 dark:focus:border-white"
                  />
                  <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bloc 3: Taules i Multiplicadors de Temps */}
          <WorkshopTablesSettings />
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. FONTS DE CONEIXEMENT                                                   */}
      {/* ========================================================================= */}
      {activeTab === 'coneixement' && (
        <div className="space-y-4">
          <KnowledgeUploadSection />
        </div>
      )}
    </div>
  );
};
