import type {
  Hotspot,
  HotspotCategory,
  HotspotFilters,
  ScannedWifiNetwork,
  SecurityType,
} from '../types/wifi';

const VALID_CATEGORIES: HotspotCategory[] = [
  'government_office',
  'public_park',
  'railway_station',
  'bus_terminal',
  'airport',
  'hospital',
  'university_college',
  'library',
  'shopping_mall',
  'restaurant_cafe',
  'public_service',
  'other_authorized',
];

const VALID_SECURITY_TYPES: SecurityType[] = ['open', 'captive_portal', 'wpa2_authorized'];

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

export function formatDistance(km: number | undefined, lang: 'bn' | 'en'): string {
  if (km === undefined || Number.isNaN(km)) {
    return lang === 'bn' ? 'দূরত্ব অজানা' : 'Distance unknown';
  }
  if (km < 1) {
    const meters = Math.round(km * 1000);
    return lang === 'bn' ? `${meters} মিটার` : `${meters} m`;
  }
  return lang === 'bn' ? `${km.toFixed(1)} কি.মি.` : `${km.toFixed(1)} km`;
}

export interface SignalQuality {
  percent: number;
  bars: 1 | 2 | 3 | 4;
  labelEn: 'Excellent' | 'Good' | 'Fair' | 'Weak';
  labelBn: 'চমৎকার' | 'ভালো' | 'মাঝারি' | 'দুর্বল';
}

export function signalDbmToQuality(dbm: number): SignalQuality {
  if (dbm >= -55) {
    return { percent: 95, bars: 4, labelEn: 'Excellent', labelBn: 'চমৎকার' };
  }
  if (dbm >= -67) {
    return { percent: 75, bars: 3, labelEn: 'Good', labelBn: 'ভালো' };
  }
  if (dbm >= -78) {
    return { percent: 50, bars: 2, labelEn: 'Fair', labelBn: 'মাঝারি' };
  }
  return { percent: 25, bars: 1, labelEn: 'Weak', labelBn: 'দুর্বল' };
}

export function matchScannedWithDatabase(
  scanned: ScannedWifiNetwork[],
  hotspots: Hotspot[]
): ScannedWifiNetwork[] {
  const bySsid = new Map<string, Hotspot>();
  for (const hs of hotspots) {
    if (hs.verificationStatus !== 'rejected') {
      bySsid.set(hs.ssid.trim().toLowerCase(), hs);
    }
  }
  return scanned.map((net) => {
    const matched = bySsid.get(net.ssid.trim().toLowerCase());
    return {
      ...net,
      matchedHotspot: matched,
    };
  });
}

export function filterHotspots(
  hotspots: Hotspot[],
  filters: HotspotFilters,
  userLocation?: { lat: number; lng: number } | null
): Hotspot[] {
  const q = filters.query.trim().toLowerCase();

  const withDistance = hotspots
    .filter((h) => h.verificationStatus !== 'rejected')
    .map((h) => ({
      ...h,
      distanceKm: userLocation
        ? haversineDistanceKm(userLocation.lat, userLocation.lng, h.latitude, h.longitude)
        : h.distanceKm,
    }));

  const filtered = withDistance.filter((h) => {
    if (filters.district && filters.district !== 'all') {
      if (h.district.toLowerCase() !== filters.district.toLowerCase()) return false;
    }
    if (filters.category && filters.category !== 'all') {
      if (h.category !== filters.category) return false;
    }
    if (filters.verificationStatus && filters.verificationStatus !== 'all') {
      if (h.verificationStatus !== filters.verificationStatus) return false;
    }
    if (filters.freeOnly && !h.isFree) {
      return false;
    }
    if (q.length > 0) {
      const haystack = [
        h.name,
        h.nameBn ?? '',
        h.ssid,
        h.district,
        h.upazila,
        h.address,
        h.provider,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (a.distanceKm !== undefined && b.distanceKm !== undefined) {
      return a.distanceKm - b.distanceKm;
    }
    if (a.verificationStatus === 'verified' && b.verificationStatus !== 'verified') return -1;
    if (b.verificationStatus === 'verified' && a.verificationStatus !== 'verified') return 1;
    return (b.ratingAvg ?? 0) - (a.ratingAvg ?? 0);
  });

  return filtered;
}

export interface NewHotspotInput {
  ssid: string;
  name: string;
  nameBn?: string;
  district: string;
  upazila: string;
  address: string;
  latitude: number;
  longitude: number;
  provider: string;
  category: HotspotCategory;
  isFree: boolean;
  securityType: SecurityType;
  connectionInstructions: string;
  operatingHours: string;
}

export function validateHotspotInput(input: NewHotspotInput): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!input.ssid || input.ssid.trim().length < 1 || input.ssid.trim().length > 64) {
    errors.push('SSID must be 1 to 64 characters.');
  }
  if (!input.name || input.name.trim().length < 2 || input.name.trim().length > 120) {
    errors.push('Hotspot name must be 2 to 120 characters.');
  }
  if (!input.district || input.district.trim().length < 2 || input.district.trim().length > 60) {
    errors.push('District is required.');
  }
  if (!input.upazila || input.upazila.trim().length < 1 || input.upazila.trim().length > 80) {
    errors.push('Upazila or area is required.');
  }
  if (!input.address || input.address.trim().length < 3 || input.address.trim().length > 240) {
    errors.push('Full address must be 3 to 240 characters.');
  }
  if (
    typeof input.latitude !== 'number' ||
    Number.isNaN(input.latitude) ||
    input.latitude < 20.0 ||
    input.latitude > 27.0
  ) {
    errors.push('Latitude must be within Bangladesh bounds (20.0 to 27.0).');
  }
  if (
    typeof input.longitude !== 'number' ||
    Number.isNaN(input.longitude) ||
    input.longitude < 87.5 ||
    input.longitude > 93.0
  ) {
    errors.push('Longitude must be within Bangladesh bounds (87.5 to 93.0).');
  }
  if (!input.provider || input.provider.trim().length < 2 || input.provider.trim().length > 120) {
    errors.push('Provider or establishment name is required.');
  }
  if (!VALID_CATEGORIES.includes(input.category)) {
    errors.push('Invalid hotspot category.');
  }
  if (!VALID_SECURITY_TYPES.includes(input.securityType)) {
    errors.push('Invalid security type.');
  }
  if (
    !input.connectionInstructions ||
    input.connectionInstructions.trim().length < 3 ||
    input.connectionInstructions.trim().length > 500
  ) {
    errors.push('Connection instructions must be 3 to 500 characters.');
  }
  if (
    !input.operatingHours ||
    input.operatingHours.trim().length < 2 ||
    input.operatingHours.trim().length > 100
  ) {
    errors.push('Operating hours must be 2 to 100 characters.');
  }

  return { valid: errors.length === 0, errors };
}

export function detectDuplicateHotspot(
  candidate: Pick<NewHotspotInput, 'ssid' | 'name' | 'district' | 'latitude' | 'longitude'>,
  existingHotspots: Hotspot[]
): Hotspot | null {
  const ssidLower = candidate.ssid.trim().toLowerCase();
  const nameLower = candidate.name.trim().toLowerCase();

  for (const h of existingHotspots) {
    if (h.verificationStatus === 'rejected') continue;
    const dist = haversineDistanceKm(
      candidate.latitude,
      candidate.longitude,
      h.latitude,
      h.longitude
    );
    if (h.ssid.trim().toLowerCase() === ssidLower && dist < 0.15) {
      return h;
    }
    if (
      h.name.trim().toLowerCase() === nameLower &&
      h.district.toLowerCase() === candidate.district.toLowerCase()
    ) {
      return h;
    }
  }
  return null;
}

export function generateSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32) || 'doc';
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${cleanPrefix}_${ts}_${rand}`;
}
