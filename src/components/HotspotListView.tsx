import { useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import type { Hotspot, HotspotFilters, LanguageCode } from '../types/wifi';
import { BANGLADESH_DISTRICTS, HOTSPOT_CATEGORIES } from '../data/bangladeshDistricts';
import { HotspotCard } from './HotspotCard';
import { t } from '../utils/i18n';

interface HotspotListViewProps {
  lang: LanguageCode;
  mode: 'list' | 'search_filters';
  hotspots: Hotspot[];
  favorites: string[];
  filters: HotspotFilters;
  onUpdateFilters: (next: Partial<HotspotFilters>) => void;
  onResetFilters: () => void;
  onSelectHotspot: (hotspot: Hotspot) => void;
  onToggleFavorite: (hotspotId: string) => void;
  onConnectHotspot: (hotspot: Hotspot) => void;
}

export function HotspotListView({
  lang,
  mode,
  hotspots,
  favorites,
  filters,
  onUpdateFilters,
  onResetFilters,
  onSelectHotspot,
  onToggleFavorite,
  onConnectHotspot,
}: HotspotListViewProps) {
  const [pageSize, setPageSize] = useState(12);
  const visible = hotspots.slice(0, pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {mode === 'search_filters'
              ? lang === 'bn'
                ? 'অনুসন্ধান ও ফিল্টার (৬৪ জেলা)'
                : 'Search & Filters (64 Districts)'
              : lang === 'bn'
              ? 'পাবলিক ওয়াইফাই হটস্পট তালিকা'
              : 'Public Wi-Fi Hotspot Directory'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-mono-tabular">
            {hotspots.length} {lang === 'bn' ? 'টি হটস্পট পাওয়া গেছে' : 'hotspots matching criteria'}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetFilters}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-2 self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === 'bn' ? 'ফিল্টার রিসেট' : 'Reset Filters'}</span>
        </button>
      </div>

      {/* Filter Panel */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
          <span>{lang === 'bn' ? 'জেলা, বিভাগ ও অবস্থা অনুযায়ী খুঁজুন' : 'Filter by District, Category & Verification'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <label htmlFor="list-search-input" className="sr-only">
              {t(lang, 'searchPlaceholder')}
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="list-search-input"
              type="search"
              value={filters.query}
              onChange={(e) => onUpdateFilters({ query: e.target.value })}
              placeholder={t(lang, 'searchPlaceholder')}
              className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            aria-label={t(lang, 'allDistricts')}
            value={filters.district}
            onChange={(e) => onUpdateFilters({ district: e.target.value })}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="all">{t(lang, 'allDistricts')}</option>
            {BANGLADESH_DISTRICTS.map((d) => (
              <option key={d.name} value={d.name}>
                {lang === 'bn' ? `${d.nameBn} (${d.name})` : d.name}
              </option>
            ))}
          </select>

          <select
            aria-label={t(lang, 'allCategories')}
            value={filters.category}
            onChange={(e) =>
              onUpdateFilters({ category: e.target.value as HotspotFilters['category'] })
            }
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="all">{t(lang, 'allCategories')}</option>
            {HOTSPOT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'bn' ? c.labelBn : c.labelEn}
              </option>
            ))}
          </select>

          <select
            aria-label={t(lang, 'allStatuses')}
            value={filters.verificationStatus}
            onChange={(e) =>
              onUpdateFilters({
                verificationStatus: e.target.value as HotspotFilters['verificationStatus'],
              })
            }
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="all">{t(lang, 'allStatuses')}</option>
            <option value="verified">{t(lang, 'verified')}</option>
            <option value="unverified">{t(lang, 'unverified')}</option>
            <option value="temporarily_unavailable">{t(lang, 'temporarily_unavailable')}</option>
          </select>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.freeOnly}
            onChange={(e) => onUpdateFilters({ freeOnly: e.target.checked })}
            className="w-4 h-4 rounded accent-emerald-600"
          />
          <span>{t(lang, 'freeOnly')}</span>
        </label>
      </section>

      {visible.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t(lang, 'noHotspotsFound')}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">
            {lang === 'bn'
              ? 'এই জেলায় এখনো কোনো হটস্পট যুক্ত হয়নি। আপনি নিজেও কমিউনিটিতে যুক্ত করতে পারেন।'
              : 'No listings recorded for this filter yet. Community members can submit new verified public locations.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visible.map((hs) => (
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

          {hotspots.length > pageSize && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setPageSize((s) => s + 12)}
                className="min-h-[44px] px-6 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {lang === 'bn' ? 'আরও দেখুন' : 'Load More Hotspots'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
