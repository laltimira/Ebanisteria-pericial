/**
 * Utilitat d'imatges i fallbacks visuals per als estils històrics d'ebenisteria
 * Proporciona URLs d'alta resolució i fallbacks SVG amb disseny artesanal
 */

export const CURATED_STYLE_IMAGES: Record<string, { main: string; secondary?: string }> = {
  'modernisme-catala': {
    main: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80',
    secondary: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80'
  },
  'art-nouveau': {
    main: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1200&q=80'
  },
  'noucentisme': {
    main: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80'
  },
  'art-deco': {
    main: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80'
  },
  'neoclassic-carles-iv': {
    main: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80'
  },
  'barroc-espanyol': {
    main: 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?auto=format&fit=crop&w=1200&q=80'
  },
  'mid-century': {
    main: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80'
  },
  'rococo-lluis-xv': {
    main: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'
  },
  'isabelino': {
    main: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80'
  },
  'industrial': {
    main: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80'
  },
  'reina-anna': {
    main: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80'
  },
  'mirall-barroc': {
    main: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80'
  }
};

/**
 * Genera un SVG data-URI de gran bellesa visual que actua com a fallback immediat
 * si la imatge externa triga o falla, evitant qualsevol símbol de "imatge trencada".
 */
export function getStyleFallbackSvg(title: string, styleOrPeriod?: string): string {
  const cleanTitle = (title || 'Mobiliari d\'Ebenisteria').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const cleanStyle = (styleOrPeriod || 'Arxiu Pericial de Restauració').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2c1e14" />
        <stop offset="50%" stop-color="#1f160e" />
        <stop offset="100%" stop-color="#120c08" />
      </linearGradient>
      <linearGradient id="wood" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#8a5a36" />
        <stop offset="50%" stop-color="#693e22" />
        <stop offset="100%" stop-color="#4d2c14" />
      </linearGradient>
      <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#e2b168" />
        <stop offset="50%" stop-color="#fdf3a7" />
        <stop offset="100%" stop-color="#d49b42" />
      </linearGradient>
      <pattern id="grain" width="100" height="20" patternUnits="userSpaceOnUse">
        <path d="M0 10 Q 25 5, 50 10 T 100 10" fill="none" stroke="#ffffff" stroke-opacity="0.03" stroke-width="2"/>
        <path d="M0 18 Q 30 14, 60 18 T 100 18" fill="none" stroke="#ffffff" stroke-opacity="0.02" stroke-width="1.5"/>
      </pattern>
    </defs>

    <!-- Fons càlid de fusta noble -->
    <rect width="800" height="500" fill="url(#bg)" />
    <rect width="800" height="500" fill="url(#grain)" />

    <!-- Marc ornamental d'ebanista -->
    <rect x="24" y="24" width="752" height="452" rx="16" fill="none" stroke="url(#gold)" stroke-width="1.5" stroke-opacity="0.4" />
    <rect x="32" y="32" width="736" height="436" rx="12" fill="none" stroke="#ffffff" stroke-width="0.5" stroke-opacity="0.1" />

    <!-- Silueta arquitectònica de moble antic centrada -->
    <g transform="translate(400, 210) scale(1.1)" stroke="url(#gold)" stroke-width="2" fill="none" opacity="0.85" stroke-linecap="round" stroke-linejoin="round">
      <!-- Frontis / Copet motllurat -->
      <path d="M-90 -70 C-50 -90, -20 -80, 0 -95 C20 -80, 50 -90, 90 -70 L90 -55 L-90 -55 Z" fill="url(#wood)" fill-opacity="0.6"/>
      <!-- Cos principal del moble -->
      <rect x="-90" y="-55" width="180" height="120" rx="3" fill="url(#wood)" fill-opacity="0.4"/>
      <!-- Calaixos i portes motllurades -->
      <rect x="-80" y="-45" width="160" height="30" rx="2" stroke-opacity="0.7"/>
      <circle cx="-1" cy="-30" r="3" fill="#e2b168"/>
      <rect x="-80" y="-8" width="75" height="65" rx="2" stroke-opacity="0.7"/>
      <rect x="5" y="-8" width="75" height="65" rx="2" stroke-opacity="0.7"/>
      <!-- Tiradors i bocavoltes -->
      <circle cx="-42" cy="24" r="2.5" fill="#e2b168"/>
      <circle cx="42" cy="24" r="2.5" fill="#e2b168"/>
      <!-- Potes corbes cabriolet -->
      <path d="M-85 65 C-95 90, -85 105, -75 105 C-70 105, -75 90, -70 65"/>
      <path d="M85 65 C95 90, 85 105, 75 105 C70 105, 75 90, 70 65"/>
      <path d="M-70 65 L70 65" stroke-opacity="0.5"/>
    </g>

    <!-- Segell d'Arxiu Pericial -->
    <g transform="translate(700, 80)">
      <circle cx="0" cy="0" r="28" fill="#1f160e" stroke="url(#gold)" stroke-width="1.5" stroke-opacity="0.6"/>
      <text x="0" y="4" font-family="system-ui, sans-serif" font-size="9" font-weight="bold" fill="#e2b168" text-anchor="middle" letter-spacing="1">ARXIU</text>
    </g>

    <!-- Textos i tipografia del moble -->
    <text x="400" y="380" font-family="system-ui, sans-serif" font-size="20" font-weight="bold" fill="#ffffff" text-anchor="middle" letter-spacing="0.5">
      ${cleanTitle.length > 55 ? cleanTitle.slice(0, 52) + '...' : cleanTitle}
    </text>
    <text x="400" y="415" font-family="system-ui, sans-serif" font-size="13" font-weight="500" fill="#e2b168" text-anchor="middle" letter-spacing="1.2">
      ${cleanStyle.toUpperCase()}
    </text>
    <text x="400" y="445" font-family="system-ui, sans-serif" font-size="10" font-weight="400" fill="#a38974" text-anchor="middle">
      EBANISTERIA HISTÒRICA • PATRIMONI I CONSERVACIÓ DOCUMENTADA
    </text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Event handler per a etiquetes <img /> que substitueix imatges fallides
 * pel fallback SVG artesanal sense provocar bucles d'error.
 */
export function handleImageFallback(
  event: React.SyntheticEvent<HTMLImageElement, Event>,
  title?: string,
  style?: string
) {
  const target = event.currentTarget;
  const fallback = getStyleFallbackSvg(title || 'Moble d\'estil', style || 'Ebenisteria');
  if (target.src !== fallback) {
    target.onerror = null; // impedeix bucles si fallés
    target.src = fallback;
  }
}
