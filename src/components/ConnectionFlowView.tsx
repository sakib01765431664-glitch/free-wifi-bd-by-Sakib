import { useState } from 'react';
import {
  Wifi,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
  ShieldCheck,
  Lock,
  ArrowLeft,
  Settings,
} from 'lucide-react';
import type { ActiveConnectionState, Hotspot, LanguageCode } from '../types/wifi';
import {
  connectToHotspotNative,
  disconnectHotspotNative,
  isRunningOnAndroidNative,
  openCaptivePortalScreen,
  openSystemWifiSettings,
} from '../services/nativeWifiBridge';
import { t } from '../utils/i18n';

interface ConnectionFlowViewProps {
  lang: LanguageCode;
  mode: 'connect' | 'connection_status';
  hotspot: Hotspot | null;
  connectionState: ActiveConnectionState;
  onUpdateConnection: (state: ActiveConnectionState) => void;
  onLogHistory: (hotspot: Hotspot, status: 'connected' | 'disconnected' | 'failed' | 'cancelled') => void;
  onBack: () => void;
}

export function ConnectionFlowView({
  lang,
  hotspot,
  connectionState,
  onUpdateConnection,
  onLogHistory,
  onBack,
}: ConnectionFlowViewProps) {
  const [authorizedPassword, setAuthorizedPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const isNative = isRunningOnAndroidNative();

  const targetHotspot = hotspot ?? connectionState.hotspot;

  if (!targetHotspot) {
    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {lang === 'bn'
            ? 'কোনো সক্রিয় বা নির্বাচিত ওয়াইফাই হটস্পট নেই।'
            : 'No active or selected Wi-Fi hotspot.'}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
        >
          {t(lang, 'back')}
        </button>
      </div>
    );
  }

  const handleConnect = async () => {
    setBusy(true);
    onUpdateConnection({
      phase: 'requesting_approval',
      hotspot: targetHotspot,
      ssid: targetHotspot.ssid,
    });

    const result = await connectToHotspotNative(
      targetHotspot,
      targetHotspot.securityType === 'wpa2_authorized' ? authorizedPassword : undefined
    );
    onUpdateConnection(result);
    if (result.phase === 'connected' || result.phase === 'captive_portal_required') {
      onLogHistory(targetHotspot, 'connected');
    } else if (result.phase === 'failed') {
      onLogHistory(targetHotspot, 'failed');
    }
    setBusy(false);
  };

  const handleDisconnect = async () => {
    setBusy(true);
    await disconnectHotspotNative();
    onUpdateConnection({
      phase: 'disconnected',
      hotspot: targetHotspot,
      ssid: targetHotspot.ssid,
    });
    onLogHistory(targetHotspot, 'disconnected');
    setBusy(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t(lang, 'back')}</span>
      </button>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {lang === 'bn' ? 'এক ট্যাপ সংযোগ ও স্ট্যাটাস' : 'One-Tap Connection & Status'}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {lang === 'bn' && targetHotspot.nameBn ? targetHotspot.nameBn : targetHotspot.name}
            </h1>
            <p className="text-sm font-mono-tabular text-slate-500 dark:text-slate-400">
              SSID: {targetHotspot.ssid} · {targetHotspot.district}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Wifi className="w-6 h-6" />
          </div>
        </div>

        {/* Status Indicator */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            {connectionState.phase === 'connected' ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span className="text-emerald-700 dark:text-emerald-400">
                  {lang === 'bn' ? 'সংযুক্ত হয়েছে' : 'Connected'}
                </span>
              </>
            ) : connectionState.phase === 'requesting_approval' || connectionState.phase === 'connecting' ? (
              <>
                <Loader2 className="w-5 h-5 text-sky-600 animate-spin" />
                <span className="text-sky-700 dark:text-sky-400">
                  {lang === 'bn' ? 'অ্যান্ড্রয়েড সিস্টেম অনুমোদন অপেক্ষমাণ...' : 'Requesting Android system approval...'}
                </span>
              </>
            ) : connectionState.phase === 'captive_portal_required' ? (
              <>
                <ExternalLink className="w-5 h-5 text-amber-600" />
                <span className="text-amber-700 dark:text-amber-400">
                  {lang === 'bn' ? 'ক্যাপটিভ পোর্টাল লগইন প্রয়োজন' : 'Captive Portal Sign-In Required'}
                </span>
              </>
            ) : connectionState.phase === 'failed' ? (
              <>
                <XCircle className="w-5 h-5 text-rose-600" />
                <span className="text-rose-700 dark:text-rose-400">
                  {lang === 'bn' ? 'স্বয়ংক্রিয় সংযোগ সম্পন্ন হয়নি' : 'Connection Requires Manual / Native Step'}
                </span>
              </>
            ) : (
              <>
                <Wifi className="w-5 h-5 text-slate-500" />
                <span className="text-slate-700 dark:text-slate-300">
                  {lang === 'bn' ? 'সংযোগের জন্য প্রস্তুত' : 'Ready to Connect'}
                </span>
              </>
            )}
          </div>

          {connectionState.errorMessage && (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {connectionState.errorMessage}
            </p>
          )}

          {connectionState.ipAddress && (
            <div className="text-xs font-mono-tabular text-slate-500">
              IP: {connectionState.ipAddress} · {connectionState.linkSpeedMbps ?? '--'} Mbps
            </div>
          )}
        </div>

        {/* Authorized Password Input ONLY for authorized password-protected public spots */}
        {targetHotspot.securityType === 'wpa2_authorized' && (
          <div className="space-y-2">
            <label
              htmlFor="authorized-psk-input"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>
                {lang === 'bn'
                  ? 'প্রতিষ্ঠান প্রদত্ত অনুমোদিত পাসওয়ার্ড (কখনো সংরক্ষণ/শেয়ার করা হয় না)'
                  : 'Authorized Public Passphrase (provided legitimately on-site, never uploaded)'}
              </span>
            </label>
            <input
              id="authorized-psk-input"
              type="password"
              value={authorizedPassword}
              onChange={(e) => setAuthorizedPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          {connectionState.phase !== 'connected' ? (
            <button
              type="button"
              disabled={busy}
              onClick={handleConnect}
              className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              {busy ? t(lang, 'loading') : t(lang, 'oneTapConnect')}
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={handleDisconnect}
              className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors"
            >
              {t(lang, 'disconnect')}
            </button>
          )}

          {connectionState.phase === 'captive_portal_required' && (
            <button
              type="button"
              onClick={() => openCaptivePortalScreen(connectionState.captivePortalUrl)}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{lang === 'bn' ? 'পোর্টাল খুলুন' : 'Open Sign-In Portal'}</span>
            </button>
          )}

          {isNative && (
            <button
              type="button"
              onClick={() => openSystemWifiSettings()}
              className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-medium inline-flex items-center justify-center gap-2"
            >
              <Settings className="w-4 h-4" />
              <span>{lang === 'bn' ? 'ওয়াইফাই সেটিংস' : 'Wi-Fi Settings'}</span>
            </button>
          )}
        </div>

        {/* Honest Android Limitations */}
        <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 leading-relaxed">
            <div className="font-semibold">{t(lang, 'androidLimitationTitle')}</div>
            <p>{t(lang, 'androidLimitationBody')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
