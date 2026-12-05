export type LanguageCode = 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';

export type HotspotCategory =
  | 'government_office'
  | 'public_park'
  | 'railway_station'
  | 'bus_terminal'
  | 'airport'
  | 'hospital'
  | 'university_college'
  | 'library'
  | 'shopping_mall'
  | 'restaurant_cafe'
  | 'public_service'
  | 'other_authorized';

export type SecurityType = 'open' | 'captive_portal' | 'wpa2_authorized';

export type VerificationStatus =
  | 'verified'
  | 'unverified'
  | 'temporarily_unavailable'
  | 'rejected';

export interface Hotspot {
  id: string;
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
  verificationStatus: VerificationStatus;
  lastVerifiedAt?: string;
  ratingAvg?: number;
  ratingCount?: number;
  reportCount?: number;
  submittedBy: string;
  createdAt: string;
  updatedAt: string;
  distanceKm?: number;
}

export interface HotspotReview {
  id: string;
  hotspotId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export type ReportType =
  | 'incorrect_location'
  | 'unavailable'
  | 'incorrect_pricing'
  | 'update_hours'
  | 'abuse';

export type ReportStatus = 'open' | 'resolved' | 'dismissed';

export interface HotspotReport {
  id: string;
  hotspotId: string;
  hotspotName: string;
  userId: string;
  reportType: ReportType;
  details: string;
  suggestedHours?: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ScannedWifiNetwork {
  ssid: string;
  bssid: string;
  levelDbm: number;
  frequencyMhz: number;
  capabilities: string;
  isOpen: boolean;
  channelWidthMhz?: number;
  timestampMs: number;
  matchedHotspot?: Hotspot;
}

export type ConnectionPhase =
  | 'idle'
  | 'requesting_approval'
  | 'connecting'
  | 'captive_portal_required'
  | 'connected'
  | 'failed'
  | 'disconnected';

export interface ActiveConnectionState {
  phase: ConnectionPhase;
  hotspot: Hotspot | null;
  ssid: string;
  ipAddress?: string;
  linkSpeedMbps?: number;
  frequencyMhz?: number;
  errorMessage?: string;
  captivePortalUrl?: string;
  connectedAt?: string;
}

export interface ConnectionHistoryEntry {
  id: string;
  userId: string;
  hotspotId?: string;
  ssid: string;
  hotspotName: string;
  district?: string;
  status: 'connected' | 'disconnected' | 'failed' | 'cancelled';
  createdAt: string;
}

export type NotificationCategory =
  | 'verified_nearby'
  | 'area_update'
  | 'availability'
  | 'security_warning'
  | 'connection';

export interface NotificationItem {
  id: string;
  title: string;
  titleBn?: string;
  body: string;
  bodyBn?: string;
  category: NotificationCategory;
  district?: string;
  createdAt: string;
  read?: boolean;
}

export interface NotificationPreferences {
  verified_nearby: boolean;
  area_update: boolean;
  availability: boolean;
  security_warning: boolean;
  connection: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  preferredLanguage: LanguageCode;
  theme: ThemeMode;
  selectedDistrict?: string;
  isAdmin?: boolean;
  isGuest?: boolean;
}

export interface HotspotFilters {
  query: string;
  district: string;
  category: HotspotCategory | 'all';
  verificationStatus: VerificationStatus | 'all';
  freeOnly: boolean;
}

export interface PermissionStatusReport {
  platform: 'android_native' | 'web_browser';
  locationPermission: 'granted' | 'denied' | 'prompt';
  locationServicesEnabled: boolean;
  nearbyWifiPermission: 'granted' | 'denied' | 'not_required' | 'unsupported';
  notificationsPermission: 'granted' | 'denied' | 'prompt';
  wifiEnabled: boolean;
  scanThrottledNotice?: string;
  browserNetworkInfo?: {
    effectiveType?: string;
    downlinkMbps?: number;
    rttMs?: number;
    saveData?: boolean;
    online: boolean;
  };
}

export type AppScreen =
  | 'splash'
  | 'onboarding'
  | 'permissions'
  | 'home'
  | 'scanner'
  | 'list'
  | 'map'
  | 'details'
  | 'connect'
  | 'connection_status'
  | 'favorites'
  | 'history'
  | 'add_hotspot'
  | 'report_hotspot'
  | 'search_filters'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'privacy'
  | 'about'
  | 'help'
  | 'admin';
