import { RadarOpportunity } from '../types/crm.ts';

export type OpportunitySortOption =
  | 'recents'
  | 'adPublishedDate'
  | 'adUpdatedDate'
  | 'detectedDate'
  | 'recordCreatedAt'
  | 'recordUpdatedAt'
  | 'score'
  | 'margin';

/**
 * Parses date string in DD/MM/YYYY or YYYY-MM-DD or standard parseable format.
 * Returns millisecond timestamp or null if not available or invalid.
 */
export function parseDateString(str?: string | null): number | null {
  if (!str) return null;
  const trimmed = str.trim();
  if (
    trimmed === '' ||
    trimmed.toLowerCase().includes('no disponible') ||
    trimmed === '-'
  ) {
    return null;
  }

  // Handle DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10) - 1;
    const year = parseInt(dmyMatch[3], 10);
    const date = new Date(year, month, day);
    if (!isNaN(date.getTime())) {
      return date.getTime();
    }
  }

  // Handle ISO or standard strings
  const timestamp = Date.parse(trimmed);
  if (!isNaN(timestamp)) {
    return timestamp;
  }

  return null;
}

/**
 * Returns formatted text or standard placeholder «Data no disponible».
 * NEVER infers date if not available.
 */
export function formatOrUnavailable(dateStr?: string | null): string {
  if (!dateStr || dateStr.trim() === '' || dateStr.toLowerCase().includes('no disponible')) {
    return 'Data no disponible';
  }
  return dateStr.trim();
}

/**
 * Calculates days on market and whether it is based on publication or detection.
 */
export function getMarketTimeAnalysis(op: RadarOpportunity): {
  days: number | null;
  origin: 'publicacio' | 'deteccio' | 'desconegut';
  displayText: string;
  isStale: boolean; // > 15 dies al mercat
  isRecent: boolean; // <= 3 dies
} {
  const now = new Date('2026-10-05T12:00:00Z').getTime(); // Reference date of the system
  const pubTime = parseDateString(op.adPublishedDate);
  const detTime = parseDateString(op.detectedDate);

  if (pubTime !== null) {
    const diffDays = Math.max(0, Math.floor((now - pubTime) / (1000 * 60 * 60 * 24)));
    return {
      days: diffDays,
      origin: 'publicacio',
      displayText: `${diffDays} dies al mercat (des de la publicació)`,
      isStale: diffDays >= 15,
      isRecent: diffDays <= 3
    };
  }

  if (detTime !== null) {
    const diffDays = Math.max(0, Math.floor((now - detTime) / (1000 * 60 * 60 * 24)));
    return {
      days: diffDays,
      origin: 'deteccio',
      displayText: `${diffDays} dies des de la detecció pel radar (publicació no disponible)`,
      isStale: diffDays >= 15,
      isRecent: diffDays <= 3
    };
  }

  return {
    days: null,
    origin: 'desconegut',
    displayText: 'Temps al mercat no disponible',
    isStale: false,
    isRecent: false
  };
}

/**
 * Sorts radar opportunities by the selected criteria.
 * Default 'recents' prioritizes adPublishedDate if available,
 * fallback to detectedDate, flagging when fallback is used.
 */
export function sortOpportunitiesList(
  items: RadarOpportunity[],
  sortOption: OpportunitySortOption,
  sortOrder: 'desc' | 'asc' = 'desc'
): {
  sorted: RadarOpportunity[];
  fallbackUsedMap: Record<string, boolean>;
} {
  const fallbackUsedMap: Record<string, boolean> = {};

  const sorted = [...items].sort((a, b) => {
    let valA: number | null = null;
    let valB: number | null = null;

    switch (sortOption) {
      case 'recents': {
        // Priority: adPublishedDate; fallback: detectedDate
        const pubA = parseDateString(a.adPublishedDate);
        if (pubA !== null) {
          valA = pubA;
          fallbackUsedMap[a.id] = false;
        } else {
          valA = parseDateString(a.detectedDate);
          fallbackUsedMap[a.id] = true;
        }

        const pubB = parseDateString(b.adPublishedDate);
        if (pubB !== null) {
          valB = pubB;
          fallbackUsedMap[b.id] = false;
        } else {
          valB = parseDateString(b.detectedDate);
          fallbackUsedMap[b.id] = true;
        }
        break;
      }

      case 'adPublishedDate':
        valA = parseDateString(a.adPublishedDate);
        valB = parseDateString(b.adPublishedDate);
        break;

      case 'adUpdatedDate':
        valA = parseDateString(a.adUpdatedDate);
        valB = parseDateString(b.adUpdatedDate);
        break;

      case 'detectedDate':
        valA = parseDateString(a.detectedDate);
        valB = parseDateString(b.detectedDate);
        break;

      case 'recordCreatedAt':
        valA = parseDateString(a.recordCreatedAt);
        valB = parseDateString(b.recordCreatedAt);
        break;

      case 'recordUpdatedAt':
        valA = parseDateString(a.recordUpdatedAt);
        valB = parseDateString(b.recordUpdatedAt);
        break;

      case 'score':
        valA = a.opportunityScore !== undefined ? a.opportunityScore : null;
        valB = b.opportunityScore !== undefined ? b.opportunityScore : null;
        break;

      case 'margin':
        valA = a.potentialNetMargin !== undefined ? a.potentialNetMargin : null;
        valB = b.potentialNetMargin !== undefined ? b.potentialNetMargin : null;
        break;
    }

    // Nulls go to the bottom regardless of asc/desc
    if (valA === null && valB === null) return 0;
    if (valA === null) return 1;
    if (valB === null) return -1;

    if (sortOrder === 'desc') {
      return valB - valA;
    } else {
      return valA - valB;
    }
  });

  return { sorted, fallbackUsedMap };
}
