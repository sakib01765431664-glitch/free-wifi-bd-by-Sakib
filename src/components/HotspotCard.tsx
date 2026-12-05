import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Heart,
  Wifi,
  Navigation,
  ChevronRight,
  Lock,
  Globe,
} from 'lucide-react';
import type { Hotspot, LanguageCode } from '../types/wifi';
import { HOTSPOT_CATEGORIES } from '../data/bangladeshDistricts';
import { formatDistance } from '../utils/wifiLogic';
import { statusLabel, t } from '../utils/i18n';

interface HotspotCardProps {
  hotspot: Hotspot;
  lang: LanguageCode;
  isFavorite: boolean;
  onSelect: (hotspot: Hotspot) => void;
  onToggleFavorite: (hotspotId: string) => void;
  onConnect: (hotspot: Hotspot) => void;
}

export function HotspotCard({
  hotspot,
  lang,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onConnect,
}: HotspotCardProps) {
  const catMeta = HOTSPOT_CATEGORIES.find((c) => c.id === hotspot.category);
  const categoryName = catMeta ? (lang === 'bn' ? catMeta.labelBn : catMeta.labelEn) : hotspot.category;
  const displayName = lang === 'bn' && hotspot.nameBn ? hotspot.nameBn : hotspot.name;

  const StatusIcon =
    hotspot.verificationStatus === 'verified'
      ? CheckCircle2
      : hotspot.verificationStatus === 'temporarily_unavailable'
      ? XCircle
      : AlertTriangle;

  const statusColor =
    hotspot.verificationStatus === 'verified'
      ? 'text-emerald-700 dark:text-emerald-400'
      : hotspot.verificationStatus === 'temporarily_unavailable'
      ? 'text-rose-700 dark:text-rose-400'
      : 'text-amber-700 dark:text-amber-400';

  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors hover:border-emerald-500/50 dark:hover:border-emerald-500/40">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusColor} mb-1`}>
              <StatusIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{statusLabel(hotspot.verificationStatus, lang)}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-slate-500 dark:text-slate-400">{categoryName}</span>
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              <button
                type="button"
                onClick={() => onSelect(hotspot)}
                className="text-left hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
              >
                {displayName}
              </button>
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(hotspot.id)}
            aria-label={isFavorite ? `Remove ${hotspot.name} from favorites` : `Save ${hotspot.name} to favorites`}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors shrink-0"
          >
            <Heart
              className={`w-5 h-5 ${
                isFavorite ? 'fill-rose-500 text-rose-500' : ''
              }`}
            />
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-1">
          {hotspot.district} · {hotspot.upazila} — {hotspot.address}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
          <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
            <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {hotspot.ssid}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            {hotspot.securityType === 'open' ? (
              <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-slate-500" />
            )}
            {hotspot.securityType === 'open'
              ? t(lang, 'openNetwork')
              : hotspot.securityType === 'captive_portal'
              ? t(lang, 'captivePortal')
              : t(lang, 'wpa2Authorized')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{hotspot.isFree ? (lang === 'bn' ? 'ফ্রি' : 'Free') : (lang === 'bn' ? 'শর্তসাপেক্ষ' : 'Paid/Conditional')}</span>
          {hotspot.distanceKm !== undefined && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 font-medium">
                <Navigation className="w-3 h-3" />
                {formatDistance(hotspot.distanceKm, lang)}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onSelect(hotspot)}
          className="min-h-[40px] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl inline-flex items-center gap-1 transition-colors whitespace-nowrap"
        >
          <span>{lang === 'bn' ? 'বিস্তারিত' : 'Details'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onConnect(hotspot)}
          disabled={hotspot.verificationStatus === 'temporarily_unavailable'}
          className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 rounded-xl transition-colors whitespace-nowrap"
        >
          {t(lang, 'oneTapConnect')}
        </button>
      </div>
    </article>
  );
}
