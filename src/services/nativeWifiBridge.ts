import type {
  ActiveConnectionState,
  Hotspot,
  PermissionStatusReport,
  ScannedWifiNetwork,
} from '../types/wifi';
import { matchScannedWithDatabase } from '../utils/wifiLogic';

interface NativeBridgePlugin {
  checkPermissions?: () => Promise<PermissionStatusReport>;
  requestPermissions?: () => Promise<PermissionStatusReport>;
  scanWifi?: () => Promise<{ networks: ScannedWifiNetwork[]; throttledNotice?: string }>;
  connectToNetwork?: (params: {
    ssid: string;
    securityType: string;
    password?: string;
  }) => Promise<ActiveConnectionState>;
  disconnect?: () => Promise<{ disconnected: boolean }>;
  openLocationSettings?: () => Promise<void>;
  openWifiSettings?: () => Promise<void>;
  openCaptivePortal?: (url?: string) => Promise<void>;
}

declare global {
  interface Window {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      Plugins?: {
        FreeWifiNative?: NativeBridgePlugin;
      };
    };
    FreeWifiAndroidBridge?: NativeBridgePlugin;
    FreeWifiAndroidNativeHost?: {
      getPermissionStatusJson: () => string;
      requestPermissions: () => void;
      scanWifiBlocking: () => string;
      connectBlocking: (ssid: string, securityType: string, password: string | null) => string;
      disconnect: () => boolean;
      openWifiSettings: () => void;
      openLocationSettings: () => void;
      openCaptivePortal: (url: string | null) => void;
    };
  }
}

function getNativeBridge(): NativeBridgePlugin | null {
  if (typeof window === 'undefined') return null;
  if (window.Capacitor?.Plugins?.FreeWifiNative) {
    return window.Capacitor.Plugins.FreeWifiNative;
  }
  if (window.FreeWifiAndroidBridge) {
    return window.FreeWifiAndroidBridge;
  }
  const host = window.FreeWifiAndroidNativeHost;
  if (host) {
    return {
      checkPermissions: async () => JSON.parse(host.getPermissionStatusJson()),
      requestPermissions: async () => {
        host.requestPermissions();
        return JSON.parse(host.getPermissionStatusJson());
      },
      scanWifi: async () => JSON.parse(host.scanWifiBlocking()),
      connectToNetwork: async ({ ssid, securityType, password }) =>
        JSON.parse(host.connectBlocking(ssid, securityType, password ?? null)),
      disconnect: async () => ({ disconnected: host.disconnect() }),
      openWifiSettings: async () => host.openWifiSettings(),
      openLocationSettings: async () => host.openLocationSettings(),
      openCaptivePortal: async (url) => host.openCaptivePortal(url ?? null),
    };
  }
  return null;
}

export function isRunningOnAndroidNative(): boolean {
  return Boolean(getNativeBridge());
}

export async function getPermissionAndCapabilityStatus(): Promise<PermissionStatusReport> {
  const native = getNativeBridge();
  if (native?.checkPermissions) {
    return native.checkPermissions();
  }

  // Real browser capability inspection (never faking native Android hardware state)
  let locationPermission: 'granted' | 'denied' | 'prompt' = 'prompt';
  let notificationsPermission: 'granted' | 'denied' | 'prompt' = 'prompt';

  if (typeof navigator !== 'undefined' && 'permissions' in navigator) {
    try {
      const geoStatus = await navigator.permissions.query({ name: 'geolocation' });
      locationPermission = geoStatus.state;
    } catch {
      locationPermission = 'prompt';
    }
  }

  if (typeof Notification !== 'undefined') {
    if (Notification.permission === 'granted') notificationsPermission = 'granted';
    else if (Notification.permission === 'denied') notificationsPermission = 'denied';
    else notificationsPermission = 'prompt';
  }

  const navConn = (navigator as Navigator & {
    connection?: {
      effectiveType?: string;
      downlink?: number;
      rtt?: number;
      saveData?: boolean;
    };
  }).connection;

  return {
    platform: 'web_browser',
    locationPermission,
    locationServicesEnabled: typeof navigator !== 'undefined' && 'geolocation' in navigator,
    nearbyWifiPermission: 'unsupported',
    notificationsPermission,
    wifiEnabled: typeof navigator !== 'undefined' ? navigator.onLine : true,
    browserNetworkInfo: {
      effectiveType: navConn?.effectiveType,
      downlinkMbps: navConn?.downlink,
      rttMs: navConn?.rtt,
      saveData: navConn?.saveData,
      online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    },
  };
}

export async function requestAppPermissions(): Promise<PermissionStatusReport> {
  const native = getNativeBridge();
  if (native?.requestPermissions) {
    return native.requestPermissions();
  }

  if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
    await new Promise<void>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        () => resolve(),
        () => resolve(),
        { timeout: 5000 }
      );
    });
  }

  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {
      // Ignore if blocked by iframe policy
    }
  }

  return getPermissionAndCapabilityStatus();
}

export interface ScanOutcome {
  platform: 'android_native' | 'web_browser';
  networks: ScannedWifiNetwork[];
  throttledNotice?: string;
  requiresAndroidApp: boolean;
  error?: string;
}

/**
 * Executes real Android WifiManager scanning via native bridge when running inside the Android APK.
 * On standard web browsers, honestly reports that 802.11 SSID scanning requires the Android APK
 * rather than fabricating fake SSIDs.
 */
export async function scanNearbyWifiNetworks(
  knownHotspots: Hotspot[]
): Promise<ScanOutcome> {
  const native = getNativeBridge();
  if (native?.scanWifi) {
    try {
      const res = await native.scanWifi();
      const matched = matchScannedWithDatabase(res.networks, knownHotspots);
      return {
        platform: 'android_native',
        networks: matched,
        throttledNotice: res.throttledNotice,
        requiresAndroidApp: false,
      };
    } catch (err) {
      return {
        platform: 'android_native',
        networks: [],
        requiresAndroidApp: false,
        error: err instanceof Error ? err.message : 'Native Wi-Fi scan failed',
      };
    }
  }

  return {
    platform: 'web_browser',
    networks: [],
    requiresAndroidApp: true,
  };
}

export async function connectToHotspotNative(
  hotspot: Hotspot,
  authorizedPassword?: string
): Promise<ActiveConnectionState> {
  const native = getNativeBridge();
  if (native?.connectToNetwork) {
    return native.connectToNetwork({
      ssid: hotspot.ssid,
      securityType: hotspot.securityType,
      password: authorizedPassword,
    });
  }

  return {
    phase: 'failed',
    hotspot,
    ssid: hotspot.ssid,
    errorMessage:
      'Browser sandboxes cannot switch device Wi-Fi networks directly. Use the Android APK for WifiNetworkSpecifier / WifiNetworkSuggestion one-tap connection, or select this SSID manually in your device Wi-Fi settings.',
  };
}

export async function disconnectHotspotNative(): Promise<boolean> {
  const native = getNativeBridge();
  if (native?.disconnect) {
    const res = await native.disconnect();
    return res.disconnected;
  }
  return true;
}

export async function openSystemWifiSettings(): Promise<void> {
  const native = getNativeBridge();
  if (native?.openWifiSettings) {
    await native.openWifiSettings();
  }
}

export async function openSystemLocationSettings(): Promise<void> {
  const native = getNativeBridge();
  if (native?.openLocationSettings) {
    await native.openLocationSettings();
  }
}

export async function openCaptivePortalScreen(url?: string): Promise<void> {
  const native = getNativeBridge();
  if (native?.openCaptivePortal) {
    await native.openCaptivePortal(url);
  }
}

export async function getCurrentUserLocation(): Promise<{
  lat: number;
  lng: number;
  source: 'gps' | 'unavailable';
}> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return { lat: 23.8103, lng: 90.4125, source: 'unavailable' };
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          source: 'gps',
        });
      },
      () => {
        resolve({ lat: 23.8103, lng: 90.4125, source: 'unavailable' });
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
    );
  });
}
