import React, { useState, useEffect } from 'react';
import {
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Calendar,
  Clock,
  MapPin,
  Image as ImageIcon,
  Radio,
  CheckCircle2,
  Tag
} from 'lucide-react';

export interface WallapopItemImage {
  image_id?: string;
  small?: string;
  medium?: string;
  big?: string;
}

export interface WallapopItem {
  source?: string;
  listing_id?: string;
  title?: string;
  description?: string;
  price_eur?: number;
  price_amount?: number;
  currency?: string;
  listing_url?: string;
  web_slug?: string;
  images?: WallapopItemImage[];
  image_count?: number;
  created_at?: number | string;
  modified_at?: number | string;
  city?: string;
  postal_code?: string;
  latitude?: number;
  longitude?: number;
  country_code?: string;
  region?: string;
  region2?: string;
  category_id?: number;
  [key: string]: any;
}

const DEFAULT_APIFY_PAYLOAD = {
  categoryId: 12467,
  subcategoryIds: [24214],
  orderBy: 'newest',
  maxResults: 10,
  latitude: 40.4168,
  longitude: -3.7038
};

/**
 * Transforma created_at y modified_at a formato legible sin mutar el valor original
 */
function formatReadableDate(ts?: number | string): string {
  if (ts === undefined || ts === null || ts === '') {
    return 'Data no disponible';
  }
  try {
    const num = typeof ts === 'number' ? ts : Number(ts);
    const date = !isNaN(num) ? new Date(num) : new Date(String(ts));
    if (isNaN(date.getTime())) {
      return String(ts);
    }
    return date.toLocaleString('ca-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return String(ts);
  }
}

export const WallapopSearchResultsView: React.FC = () => {
  const [items, setItems] = useState<WallapopItem[]>([]);
  const [runId, setRunId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWallapopResults = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/apify/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(DEFAULT_APIFY_PAYLOAD)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || `Error del servidor (${response.status})`);
      }

      setRunId(data.runId || null);
      setItems(data.items || []);
    } catch (err: any) {
      console.error('Error al obtenir els resultats de Wallapop:', err);
      setError(err?.message || 'Error en connectar amb el servei de Wallapop');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallapopResults();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Radio className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Resultats de cerca en directe: Wallapop
              </h2>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Dades reals capturades mitjançant l'Actor d'Apify (Cómodas y cajoneras — Cat: 12467, Subcat: 24214)
            </p>
          </div>

          <button
            onClick={fetchWallapopResults}
            disabled={loading}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl transition-all flex items-center gap-2 disabled:opacity-50 self-start sm:self-auto shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Executant Actor...' : 'Actualitzar cerca'}</span>
          </button>
        </div>

        {/* Informative Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1 font-mono bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg text-[11px]">
              <Tag className="w-3 h-3 text-slate-400" />
              <span>Ordre: <strong>newest</strong></span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg text-[11px]">
              <MapPin className="w-3 h-3 text-slate-400" />
              <span>Madrid (40.4168, -3.7038)</span>
            </span>
            {runId && (
              <span className="inline-flex items-center gap-1 font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-emerald-200/50 dark:border-emerald-900/50">
                <CheckCircle2 className="w-3 h-3" />
                <span>Apify Run: {runId}</span>
              </span>
            )}
          </div>

          <div className="text-xs font-medium">
            {!loading && !error && (
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {items.length} anuncis reals recuperats
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
            <RefreshCw className="w-6 h-6 animate-spin" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Executant l'Actor de Wallapop a Apify...
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
              S'està contactant amb el servidor per executar l'Actor <code>bi9uEviVY2B8waeew</code> i descarregar les fitxes de producte reals. Aquest procés sol trigar entre 10 i 20 segons.
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200 space-y-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="text-sm font-bold block">Error en executar la cerca de Wallapop</strong>
              <p className="text-xs text-rose-800 dark:text-rose-300">{error}</p>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              onClick={fetchWallapopResults}
              className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tornar a provar</span>
            </button>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item, idx) => {
            // Imagen principal real del campo images[].big
            const mainImageUrl = item.images && item.images.length > 0 && item.images[0]?.big
              ? item.images[0].big
              : (item.images && item.images.length > 0 && item.images[0]?.medium ? item.images[0].medium : undefined);

            const totalImages = item.images?.length || item.image_count || 0;

            return (
              <div
                key={item.listing_id || idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs flex flex-col justify-between"
              >
                <div>
                  {/* Photo Container with Real Image */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    {mainImageUrl ? (
                      <img
                        src={mainImageUrl}
                        alt={item.title || 'Anunci Wallapop'}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                        <ImageIcon className="w-8 h-8 opacity-40" />
                        <span className="text-xs">Sense imatge disponible</span>
                      </div>
                    )}

                    {/* Source & Image Count Badges */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[10px] font-semibold backdrop-blur-xs">
                        Wallapop
                      </span>
                    </div>

                    <div className="absolute top-2.5 right-2.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[10px] font-semibold backdrop-blur-xs flex items-center gap-1">
                        <ImageIcon className="w-3 h-3" />
                        <span>{totalImages} {totalImages === 1 ? 'imatge' : 'imatges'}</span>
                      </span>
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-4 space-y-3">
                    {/* Location */}
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>{item.city || 'Ubicació no indicada'}</span>
                        {item.postal_code && (
                          <span className="font-mono text-slate-400">({item.postal_code})</span>
                        )}
                      </span>
                      {item.listing_id && (
                        <span className="font-mono text-[10px] text-slate-400">
                          #{item.listing_id}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2" title={item.title}>
                      {item.title || 'Sense títol'}
                    </h3>

                    {/* Price in Euros */}
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-400">
                        Preu demanat
                      </span>
                      <strong className="text-base font-bold font-mono text-slate-900 dark:text-white">
                        {item.price_eur !== undefined ? item.price_eur : (item.price_amount !== undefined ? item.price_amount : '-')} €
                      </strong>
                    </div>

                    {/* Preserved Dates with Readable Formatting */}
                    <div className="bg-slate-50/90 dark:bg-slate-800/60 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-800 text-[11px] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>Publicat:</span>
                        </span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {formatReadableDate(item.created_at)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-amber-500 shrink-0" />
                          <span>Actualitzat:</span>
                        </span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {formatReadableDate(item.modified_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Action: EXACT listing_url received from Actor */}
                <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800 mt-2">
                  {item.listing_url ? (
                    <a
                      href={item.listing_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-2xs"
                    >
                      <span>Ver anuncio en Wallapop</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      disabled
                      className="w-full py-2 px-3 bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-medium rounded-xl cursor-not-allowed"
                    >
                      Enllaç no disponible
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && items.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <Radio className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            No s'han rebut elements de Wallapop
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            La cerca ha finalitzat correctament però el conjunt de dades del dataset està buit per als paràmetres actuals.
          </p>
        </div>
      )}
    </div>
  );
};
