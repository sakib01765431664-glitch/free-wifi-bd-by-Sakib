import { useState, useEffect } from 'react';
import {
  Wifi,
  RefreshCw,
  ShieldAlert,
  Lock,
  Globe,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Smartphone,
  Signal,
} from 'lucide-react';
import type {
  AppScreen,
  Hotspot,
  LanguageCode,
  PermissionStatusReport,
  ScannedWifiNetwork,
} from '../types/wifi';
import {
  getPermissionAndCapabilityStatus,
  requestAppPermissions,
  scanNearbyWifiNetworks,
  openSystemLocationSettings,
} from '../services/nativeWifiBridge';
import { signalDbmToQuality } from '../utils/wifiLogic';
import { t } from '../utils/i18n';

interface WifiScannerViewProps {
  lang: LanguageCode;
  hotspots: Hotspot[];
  onSelectHotspot: (hotspot: Hotspot) => void;
  onConnectHotspot: (hotspot: Hotspot) => void;
  onNavigate: (screen: AppScreen) => void;
}

export function WifiScannerView({
  lang,
  hotspots,
  onSelectHotspot,
  onConnectHotspot,
  onNavigate,
}: WifiScannerViewProps) {
  const [scanning, setScanning] = useState(false);
  const [permStatus, setPermStatus] = useState<PermissionStatusReport | null>(null);
  const [networks, setNetworks] = useState<ScannedWifiNetwork[]>([]);
  const [throttledNotice, setThrottledNotice] = useState<string | undefined>();
  const [requiresAndroid, setRequiresAndroid] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [lastScannedAt, setLastScannedAt] = useState<string | null>(null);

  const runScan = async () => {
    setScanning(true);
    setError(undefined);
    const status = await getPermissionAndCapabilityStatus();
    setPermStatus(status);

    const outcome = await scanNearbyWifiNetworks(hotspots);
    setNetworks(outcome.networks);
    setThrottledNotice(outcome.throttledNotice);
    setRequiresAndroid(outcome.requiresAndroidApp);
    setError(outcome.error);
    setLastScannedAt(new Date().toLocaleTimeString());
    setScanning(false);
  };

  useEffect(() => {
    void runScan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNetworks = networks.filter((n) => n.isOpen);
  const securedNetworks = networks.filter((n) => !n.isOpen);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {lang === 'bn' ? 'উন্নত ওয়াইফাই স্ক্যানার' : 'Advanced Wi-Fi Scanner'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {lang === 'bn'
              ? 'আসল ডিভাইস হার্ডওয়্যার স্ক্যানিং ও ফায়ারবেস হটস্পট যাচাইকরণ'
              : 'Real Android WifiManager hardware scanning & Firebase hotspot verification'}
          </p>
        </div>
        <button
          type="button"
          onClick={runScan}
          disabled={scanning}
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
          <span>{scanning ? t(lang, 'loading') : t(lang, 'scanNearbyBtn')}</span>
        </button>
      </div>

      {/* Hardware & Permission Diagnostics */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {permStatus?.platform === 'android_native'
                ? lang === 'bn'
                  ? 'অ্যান্ড্রয়েড নেটিভ ওয়াইফাই স্ক্যানার সক্রিয়'
                  : 'Native Android WifiManager Active'
                : lang === 'bn'
                ? 'ওয়েব ব্রাউজার এনভায়রনমেন্ট (স্যান্ডবক্স সীমাবদ্ধতা)'
                : 'Web Browser Environment (OS Sandbox Limitation)'}
            </h2>
          </div>
          {lastScannedAt && (
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'সর্বশেষ পরীক্ষা:' : 'Last checked:'} {lastScannedAt}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800 pt-4 text-xs">
          <div className="py-2 sm:py-0 sm:pr-4">
            <div className="text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'লোকেশন অনুমতি' : 'Location Permission'}
            </div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 flex items-center gap-1.5">
              {permStatus?.locationPermission === 'granted' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span>{permStatus?.locationPermission ?? 'checking...'}</span>
            </div>
          </div>

          <div className="py-2 sm:py-0 sm:px-4">
            <div className="text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'নেটওয়ার্ক সংযোগ' : 'Device Network State'}
            </div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 font-mono-tabular">
              {permStatus?.browserNetworkInfo?.online
                ? `${lang === 'bn' ? 'অনলাইন' : 'Online'}${
                    permStatus.browserNetworkInfo.effectiveType
                      ? ` · ${permStatus.browserNetworkInfo.effectiveType.toUpperCase()}`
                      : ''
                  }${
                    permStatus.browserNetworkInfo.downlinkMbps
                      ? ` · ${permStatus.browserNetworkInfo.downlinkMbps} Mbps`
                      : ''
                  }`
                : lang === 'bn'
                ? 'অফলাইন'
                : 'Offline'}
            </div>
          </div>

          <div className="py-2 sm:py-0 sm:pl-4">
            <div className="text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'অ্যান্ড্রয়েড স্ক্যান থ্রটলিং' : 'Android Scan Throttling'}
            </div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {lang === 'bn' ? 'সর্বোচ্চ ৪ স্ক্যান / ২ মিনিট (Android 9+)' : 'Max 4 scans / 2 min (Android 9+)'}
            </div>
          </div>
        </div>

        {permStatus?.locationPermission !== 'granted' && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'bn'
                  ? 'নিকটতম হটস্পট ও স্ক্যান ফলাফলের জন্য লোকেশন সার্ভিস এবং অনুমতি প্রয়োজন।'
                  : 'Location services and permissions are required on Android to access nearby Wi-Fi scan results.'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const next = await requestAppPermissions();
                  setPermStatus(next);
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold"
              >
                {lang === 'bn' ? 'অনুমতি দিন' : 'Allow Location'}
              </button>
              {permStatus?.platform === 'android_native' && (
                <button
                  type="button"
                  onClick={() => openSystemLocationSettings()}
                  className="px-3 py-1.5 rounded-lg border border-amber-400 font-semibold"
                >
                  {lang === 'bn' ? 'লোকেশন সেটিংস' : 'Location Settings'}
                </button>
              )}
            </div>
          </div>
        )}

        {throttledNotice && (
          <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-xs text-sky-900 dark:text-sky-200">
            {throttledNotice}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200">
            {error}
          </div>
        )}
      </section>

      {/* Honest Disclaimer about Open Networks */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
          <div className="font-semibold text-slate-900 dark:text-slate-100">
            {t(lang, 'securityNotice')}
          </div>
          <p>{t(lang, 'openNetworkDisclaimer')}</p>
        </div>
      </div>

      {/* Web vs Native Android Scan Results */}
      {requiresAndroid ? (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5">
            <img
              src="/src/assets/images/wifi_scanner_visual_1796487740394.jpg"
              alt="Wi-Fi Scanner Visual"
              referrerPolicy="no-referrer"
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 object-cover aspect-[4/3]"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {lang === 'bn'
                ? 'নেটিভ অ্যান্ড্রয়েড APK ছাড়া আসল SSID স্ক্যান অনুপলব্ধ'
                : 'Live 802.11 SSID Scanning Requires the Native Android APK'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t(lang, 'androidBridgeNoticeWeb')}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn'
                ? 'আমরা কখনোই ভুয়া বা বানানো ওয়াইফাই স্ক্যান তালিকা দেখাই না। আপনি এখন আমাদের ফায়ারবেস ডাটাবেস ও OpenStreetMap থেকে যাচাইকৃত পাবলিক হটস্পট দেখতে পারেন।'
                : 'We never fabricate fake nearby Wi-Fi scan results in the browser. You can browse verified Bangladesh public hotspots from our Firebase database and OpenStreetMap right now.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('list')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                {lang === 'bn' ? 'যাচাইকৃত হটস্পট তালিকা' : 'Browse Verified Hotspots'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium"
              >
                {t(lang, 'map')}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Open Networks */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Globe className="w-4 h-4 text-sky-600" />
                <span>
                  {lang === 'bn' ? 'উন্মুক্ত নেটওয়ার্ক' : 'Open Networks'} ({openNetworks.length})
                </span>
              </h2>
            </div>

            {openNetworks.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                {lang === 'bn' ? 'কোনো উন্মুক্ত নেটওয়ার্ক পাওয়া যায়নি' : 'No open networks detected nearby'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {openNetworks.map((net) => {
                  const quality = signalDbmToQuality(net.levelDbm);
                  return (
                    <div key={`${net.ssid}_${net.bssid}`} className="py-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <Wifi className="w-4 h-4 text-emerald-600" />
                            <span>{net.ssid || '(Hidden SSID)'}</span>
                          </div>
                          <div className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                            {net.levelDbm} dBm · {net.frequencyMhz} MHz · {lang === 'bn' ? quality.labelBn : quality.labelEn} ({quality.percent}%)
                          </div>
                        </div>
                        <Signal className="w-4 h-4 text-emerald-600 shrink-0" />
                      </div>

                      {net.matchedHotspot ? (
                        <div className="flex items-center justify-between gap-2 text-xs bg-emerald-50 dark:bg-emerald-950/40 p-2.5 rounded-xl">
                          <span className="text-emerald-800 dark:text-emerald-300 font-medium">
                            ✓ {lang === 'bn' ? 'ডাটাবেসে মিলেছে:' : 'Matched in Database:'} {net.matchedHotspot.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectHotspot(net.matchedHotspot!)}
                              className="underline font-semibold text-emerald-700 dark:text-emerald-300"
                            >
                              {lang === 'bn' ? 'বিস্তারিত' : 'Details'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onConnectHotspot(net.matchedHotspot!)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold"
                            >
                              {t(lang, 'oneTapConnect')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-amber-700 dark:text-amber-400">
                          {lang === 'bn'
                            ? 'অযাচাইকৃত খোলা নেটওয়ার্ক — সরকারি বা অনুমোদিত ফ্রি হিসেবে ধরে নেবেন না।'
                            : 'Unlisted open network — do not assume this network is officially free or safe.'}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Secured Networks */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <span>
                {lang === 'bn' ? 'সুরক্ষিত নেটওয়ার্ক' : 'Secured Networks'} ({securedNetworks.length})
              </span>
            </h2>
            {securedNetworks.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                {lang === 'bn' ? 'কোনো সুরক্ষিত নেটওয়ার্ক পাওয়া যায়নি' : 'No secured networks detected nearby'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {securedNetworks.map((net) => {
                  const quality = signalDbmToQuality(net.levelDbm);
                  return (
                    <div key={`${net.ssid}_${net.bssid}`} className="py-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {net.ssid || '(Hidden SSID)'}
                          </div>
                          <div className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                            {net.levelDbm} dBm · {net.frequencyMhz} MHz · {net.capabilities} · {quality.percent}%
                          </div>
                        </div>
                      </div>
                      {net.matchedHotspot && (
                        <div className="flex items-center justify-between gap-2 text-xs bg-sky-50 dark:bg-sky-950/40 p-2.5 rounded-xl">
                          <span className="text-sky-900 dark:text-sky-200 font-medium">
                            {net.matchedHotspot.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => onConnectHotspot(net.matchedHotspot!)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold"
                          >
                            {t(lang, 'oneTapConnect')}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
