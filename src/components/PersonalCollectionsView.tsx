import { Heart, History, Clock, Wifi } from 'lucide-react';
import type { ConnectionHistoryEntry, Hotspot, LanguageCode } from '../types/wifi';
import { HotspotCard } from './HotspotCard';
import { t } from '../utils/i18n';

interface PersonalCollectionsViewProps {
  lang: LanguageCode;
  mode: 'favorites' | 'history';
  hotspots: Hotspot[];
  favorites: string[];
  recentIds: string[];
  history: ConnectionHistoryEntry[];
  onSelectHotspot: (hotspot: Hotspot) => void;
  onToggleFavorite: (hotspotId: string) => void;
  onConnectHotspot: (hotspot: Hotspot) => void;
}

export function PersonalCollectionsView({
  lang,
  mode,
  hotspots,
  favorites,
  recentIds,
  history,
  onSelectHotspot,
  onToggleFavorite,
  onConnectHotspot,
}: PersonalCollectionsViewProps) {
  if (mode === 'favorites') {
    const favHotspots = hotspots.filter((h) => favorites.includes(h.id));
    const recentHotspots = recentIds
      .map((id) => hotspots.find((h) => h.id === id))
      .filter((h): h is Hotspot => Boolean(h));

    return (
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-rose-500" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {t(lang, 'favorites')} ({favHotspots.length})
            </h1>
          </div>

          {favHotspots.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
              {lang === 'bn'
                ? 'এখনো কোনো প্রিয় হটস্পট সংরক্ষণ করা হয়নি।'
                : 'No favorite hotspots saved yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favHotspots.map((hs) => (
                <HotspotCard
                  key={hs.id}
                  hotspot={hs}
                  lang={lang}
                  isFavorite={true}
                  onSelect={onSelectHotspot}
                  onToggleFavorite={onToggleFavorite}
                  onConnect={onConnectHotspot}
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {lang === 'bn' ? 'সম্প্রতি দেখা হটস্পট' : 'Recently Viewed Hotspots'}
          </h2>
          {recentHotspots.length === 0 ? (
            <p className="text-sm text-slate-500">
              {lang === 'bn' ? 'কোনো সম্প্রতি দেখা হটস্পট নেই।' : 'No recently viewed hotspots.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentHotspots.map((hs) => (
                <HotspotCard
                  key={hs.id}
                  hotspot={hs}
                  lang={lang}
                  isFavorite={favorites.includes(hs.id)}
                  onSelect={onSelectHotspot}
                  onToggleFavorite={onToggleFavorite}
                  onConnect={onConnectHotspot}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-2.5">
        <History className="w-5 h-5 text-emerald-600" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {lang === 'bn' ? 'ওয়াইফাই সংযোগ ইতিহাস' : 'Connection History'}
        </h1>
      </div>

      {history.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
          {lang === 'bn'
            ? 'এখনো কোনো সংযোগের ইতিহাস রেকর্ড হয়নি।'
            : 'No Wi-Fi connection attempts recorded yet.'}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          {history.map((entry) => (
            <div key={entry.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate">{entry.hotspotName}</span>
                </div>
                <div className="text-xs text-slate-500 font-mono-tabular flex items-center gap-2">
                  <span>SSID: {entry.ssid}</span>
                  {entry.district && (
                    <>
                      <span>·</span>
                      <span>{entry.district}</span>
                    </>
                  )}
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {entry.createdAt.slice(0, 16).replace('T', ' ')}
                  </span>
                </div>
              </div>
              <span className="text-xs font-semibold capitalize text-slate-700 dark:text-slate-300 shrink-0">
                {entry.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
