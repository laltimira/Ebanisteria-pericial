import React, { useState, useEffect } from 'react';
import {
  Settings,
  User,
  Palette,
  DollarSign,
  Download,
  RotateCcw,
  Check,
  Save,
  Sun,
  Moon,
  Monitor,
  Wrench,
  Building,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  Armchair
} from 'lucide-react';
import { PlatformSettings, WorkshopProfile, DesignThemeConfig } from '../../types/crm.ts';
import { Language } from '../../i18n/translations.ts';

interface SettingsViewProps {
  settings: PlatformSettings;
  onSaveSettings: (settings: PlatformSettings) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetData
}) => {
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
      accentColor: 'amber',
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
    const isDark = field === 'colorMode'
      ? (value === 'dark' || (value === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches))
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

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(localSettings);
    if (localSettings.darkMode !== undefined) {
      document.documentElement.classList.toggle('dark', !!localSettings.darkMode);
    }
    const accent = localSettings.themeConfig?.accentColor || 'amber';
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
    accentColor: 'amber',
    density: 'comfortable'
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Configuració del Taller i Plataforma
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gestiona les dades del teu taller, la tarifa horària, el tema visual i els paràmetres de rendibilitat
          </p>
        </div>

        <button
          type="submit"
          className="px-4.5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all hover:bg-black dark:hover:bg-slate-100 cursor-pointer"
        >
          {savedSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
              <span>Guardat correctament!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Desar canvis</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 1. SECCIÓ PERFIL DEL TALLER */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Perfil del Taller i Artesà
              </h3>
              <p className="text-[11px] text-slate-400">
                Informació visible a la documentació, anuncis i càlculs d'hores
              </p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  Nom del Taller / Negoci
                </label>
                <input
                  type="text"
                  value={profile.workshopName}
                  onChange={(e) => handleProfileChange('workshopName', e.target.value)}
                  placeholder="Ex: Taller Reviu Mobles"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  Nom del Responsable / Mestre
                </label>
                <input
                  type="text"
                  value={profile.contactName}
                  onChange={(e) => handleProfileChange('contactName', e.target.value)}
                  placeholder="Ex: Mestre Joan"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>Correu electrònic</span>
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleProfileChange('email', e.target.value)}
                  placeholder="taller@exemple.cat"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>Telèfon de contacte</span>
                </label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => handleProfileChange('phone', e.target.value)}
                  placeholder="+34 600 000 000"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>Població / Ubicació</span>
                </label>
                <input
                  type="text"
                  value={profile.city}
                  onChange={(e) => handleProfileChange('city', e.target.value)}
                  placeholder="Barcelona, Girona, Manresa..."
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  Adreça del taller (per a recollides)
                </label>
                <input
                  type="text"
                  value={profile.address || ''}
                  onChange={(e) => handleProfileChange('address', e.target.value)}
                  placeholder="Carrer, número, barri..."
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                Especialitat del taller
              </label>
              <input
                type="text"
                value={profile.specialty}
                onChange={(e) => handleProfileChange('specialty', e.target.value)}
                placeholder="Ex: Restauració conservadora, Upcycling, Fusteria clàssica..."
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            {/* Tarifa horària base de taller */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-900 dark:text-white block text-xs">
                    Preu hora de mà d'obra de taller (€/h)
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tarifa horària per defecte aplicada al càlcul de costos de restauració i viabilitat econòmica
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    type="number"
                    min="10"
                    max="200"
                    step="1"
                    value={profile.defaultHourlyRateEur}
                    onChange={(e) => handleProfileChange('defaultHourlyRateEur', Math.max(1, Number(e.target.value)))}
                    className="w-20 px-3 py-1.5 text-right font-mono font-bold text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white shadow-2xs focus:border-slate-900 dark:focus:border-white focus:outline-none"
                  />
                  <span className="font-bold text-slate-600 dark:text-slate-300 text-xs">€ / h</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. SECCIÓ TEMA I DISSENY VISUAL */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Tema i Disseny Visual
                </h3>
                <p className="text-[11px] text-slate-400">
                  Personalitza l'aspecte gràfic de l'aplicació
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* Mode de color */}
              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-2">
                  Mode de pantalla
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleThemeChange('colorMode', 'light')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      themeConfig.colorMode === 'light'
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 font-bold ring-2 ring-amber-500/20'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span className="text-[11px]">Clar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleThemeChange('colorMode', 'dark')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      themeConfig.colorMode === 'dark'
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 font-bold ring-2 ring-amber-500/20'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Moon className="w-4 h-4 text-slate-700 dark:text-slate-200" />
                    <span className="text-[11px]">Fosc</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleThemeChange('colorMode', 'system')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      themeConfig.colorMode === 'system'
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 font-bold ring-2 ring-amber-500/20'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Monitor className="w-4 h-4 text-indigo-500" />
                    <span className="text-[11px]">Automàtic</span>
                  </button>
                </div>
              </div>

              {/* Paleta d'accent */}
              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-2">
                  Paleta d'accent del taller
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'amber' as const, name: 'Àmbar Fusta Noble', bg: 'bg-amber-500' },
                    { id: 'slate' as const, name: 'Negre Ebenisteria', bg: 'bg-slate-900 dark:bg-slate-200' },
                    { id: 'emerald' as const, name: 'Maragda Artesana', bg: 'bg-emerald-600' },
                    { id: 'indigo' as const, name: 'Safir Nòrdic', bg: 'bg-indigo-600' }
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleThemeChange('accentColor', p.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
                        themeConfig.accentColor === p.id
                          ? 'border-slate-900 dark:border-white bg-slate-100/90 dark:bg-slate-800 font-bold text-slate-900 dark:text-white shadow-2xs ring-2 ring-slate-900/10 dark:ring-white/10'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full ${p.bg} shrink-0 ring-2 ring-white dark:ring-slate-900`} />
                      <span className="text-[11px] truncate">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Previsualització en viu de la paleta i taller abans de desar */}
              <div className="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Previsualització en directe abans de desar
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-accent-subtle text-accent-themed border border-accent-themed">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-primary animate-pulse" />
                    <span>Paleta {themeConfig.accentColor} activa</span>
                  </span>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xs space-y-2.5 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-accent-primary text-white flex items-center justify-center font-bold text-xs shadow-2xs shrink-0 transition-colors">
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
                    <span className="text-xs font-mono font-bold text-accent-primary shrink-0">
                      {profile.defaultHourlyRateEur} €/h
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded-xl bg-accent-primary hover:bg-accent-hover text-white font-bold text-[11px] shadow-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Sparkles className="w-3 h-3 text-white" />
                      <span>Botó d'acció</span>
                    </button>
                    <span className="px-2.5 py-1 rounded-xl text-[10px] font-semibold bg-accent-subtle text-accent-themed border border-accent-themed">
                      Etiqueta destacada
                    </span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  En clicar qualsevol paleta, s'aplica a l'instant tant a aquesta targeta de mostra com a la capçalera, icones i botons de tota la plataforma.
                </p>
              </div>

              {/* Idioma fixat en Català */}
              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1.5">
                  Idioma de la interfície
                </label>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 ring-4 ring-emerald-500/20" />
                  <span>Català (Plataforma configurada exclusivament en català)</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Objectius financers i Còpies de Seguretat */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              <span>Objectius de rendibilitat</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-500 dark:text-slate-400 block mb-1">
                  Marge Net Objectiu (%)
                </label>
                <input
                  type="number"
                  value={localSettings.targetNetMarginPercent}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, targetNetMarginPercent: Number(e.target.value) })
                  }
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-500 dark:text-slate-400 block mb-1">
                  ROI Mínim Desitjat (%)
                </label>
                <input
                  type="number"
                  value={localSettings.minTargetROI}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, minTargetROI: Number(e.target.value) })
                  }
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Còpia de seguretat</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Vols restablir les dades inicials? Es sobreescriuran els canvis locals.')) {
                    onResetData();
                  }
                }}
                className="px-3 py-1.5 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablir Dades</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
