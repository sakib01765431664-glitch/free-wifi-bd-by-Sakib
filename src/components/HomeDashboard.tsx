import {
  Wifi,
  Search,
  RefreshCw,
  Map as MapIcon,
  Heart,
  History,
  User,
  PlusCircle,
  ShieldCheck,
  Radio,
} from 'lucide-react';
import type { AppScreen, Hotspot, LanguageCode } from '../types/wifi';
import { HotspotCard } from './HotspotCard';
import { t } from '../utils/i18n';

interface HomeDashboardProps {
  lang: LanguageCode;
  hotspots: Hotspot[];
  favorites: string[];
  searchQuery: string;
  loading: boolean;
  fromCache: boolean;
  userLocationSource: 'gps' | 'unavailable';
  onSearchChange: (q: string) => void;
  onRefresh: () => void;
  onNavigate: (screen: AppScreen) => void;
  onSelectHotspot: (hotspot: Hotspot) => void;
  onToggleFavorite: (hotspotId: string) => void;
  onConnectHotspot: (hotspot: Hotspot) => void;
}

export function HomeDashboard({
  lang,
  hotspots,
  favorites,
  searchQuery,
  loading,
  fromCache,
  userLocationSource,
  onSearchChange,
  onRefresh,
  onNavigate,
  onSelectHotspot,
  onToggleFavorite,
  onConnectHotspot,
}: HomeDashboardProps) {
  const verifiedCount = hotspots.filter((h) => h.verificationStatus === 'verified').length;
  const nearestHotspots = hotspots.slice(0, 6);

  return (
    <div className="space-y-8">
      {fromCache && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs text-sky-900 dark:text-sky-200 flex items-center justify-between gap-3"
        >
          <span>{t(lang, 'offlineBanner')}</span>
          <button
            type="button"
            onClick={onRefresh}
            className="font-semibold underline underline-offset-2 shrink-0"
          >
            {t(lang, 'retry')}
          </button>
        </div>
      )}

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/src/assets/images/free_wifi_bd_logo_1796487738896.jpg"
                alt="Free WiFi Bangladesh Logo"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-2xl border border-slate-200 dark:border-slate-800 object-cover shrink-0"
              />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 text-balance leading-tight">
                  {t(lang, 'appName')}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {t(lang, 'appSubtitle')} · {t(lang, 'byAuthor')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
              <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                {verifiedCount} {t(lang, 'nearbyFreeCount')}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Radio className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                {userLocationSource === 'gps'
                  ? lang === 'bn'
                    ? 'জিপিএস অবস্থান সক্রিয়'
                    : 'GPS location active'
                  : lang === 'bn'
                  ? 'ডিফল্ট কেন্দ্র: ঢাকা (লোকেশন অনুমতি দিন)'
                  : 'Centered on Dhaka (enable GPS for exact distance)'}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="flex-1 min-h-[52px] px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 transition-colors shadow-sm"
              >
                <Wifi className="w-5 h-5" />
                <span>{t(lang, 'scanNearbyBtn')}</span>
              </button>

              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                aria-label={t(lang, 'refresh')}
                className="min-h-[52px] px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>{t(lang, 'refresh')}</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <label htmlFor="home-search-input" className="sr-only">
                {t(lang, 'searchPlaceholder')}
              </label>
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="home-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t(lang, 'searchPlaceholder')}
                className="w-full min-h-[48px] pl-11 pr-16 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={() => onNavigate('search_filters')}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
              >
                {lang === 'bn' ? 'ফিল্টার' : 'Filters'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-emerald-900 relative min-h-[220px]">
          <img
            src="/src/assets/images/bd_connectivity_hero_1796487740397.jpg"
            alt="Public Wi-Fi connectivity in Bangladesh"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-slate-950/15 p-6 flex flex-col justify-end">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === 'bn' ? 'নিরাপদ পাবলিক অ্যাক্সেস' : 'Verified Public Access'}</span>
            </div>
            <p className="text-sm text-white/95 leading-snug">
              {t(lang, 'openNetworkDisclaimer')}
            </p>
          </div>
        </div>
      </section>

      {/* Quick Access Grid */}
      <section aria-label="Quick access">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { id: 'map' as AppScreen, icon: MapIcon, label: t(lang, 'map'), desc: lang === 'bn' ? 'OpenStreetMap দেখুন' : 'Interactive Map' },
            { id: 'favorites' as AppScreen, icon: Heart, label: t(lang, 'favorites'), desc: `${favorites.length} ${lang === 'bn' ? 'সংরক্ষিত' : 'saved'}` },
            { id: 'history' as AppScreen, icon: History, label: t(lang, 'history'), desc: lang === 'bn' ? 'সংযোগ লগ' : 'Connection Log' },
            { id: 'add_hotspot' as AppScreen, icon: PlusCircle, label: t(lang, 'addHotspot'), desc: lang === 'bn' ? 'কমিউনিটি অবদান' : 'Contribute' },
            { id: 'profile' as AppScreen, icon: User, label: t(lang, 'profile'), desc: lang === 'bn' ? 'অ্যাকাউন্ট ও সেটিংস' : 'Account' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="min-h-[76px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 text-left flex items-start gap-3 transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Nearest Available Hotspots */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {t(lang, 'nearestHotspots')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('list')}
            className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors whitespace-nowrap"
          >
            {lang === 'bn' ? `সকল (${hotspots.length}) দেখুন` : `View All (${hotspots.length})`}
          </button>
        </div>

        {loading && hotspots.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse"
              />
            ))}
          </div>
        ) : nearestHotspots.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t(lang, 'noHotspotsFound')}
            </p>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
            >
              {lang === 'bn' ? 'সার্চ রিসেট করুন' : 'Reset Search'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {nearestHotspots.map((hotspot) => (
              <HotspotCard
                key={hotspot.id}
                hotspot={hotspot}
                lang={lang}
                isFavorite={favorites.includes(hotspot.id)}
                onSelect={onSelectHotspot}
                onToggleFavorite={onToggleFavorite}
                onConnect={onConnectHotspot}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
