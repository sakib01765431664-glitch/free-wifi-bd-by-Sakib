import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Navigation, LocateFixed, ExternalLink } from 'lucide-react';
import type {
  Hotspot,
  HotspotFilters,
  LanguageCode,
} from '../types/wifi';
import {
  BANGLADESH_DISTRICTS,
  HOTSPOT_CATEGORIES,
  getDistrictCoordinates,
} from '../data/bangladeshDistricts';
import { formatDistance } from '../utils/wifiLogic';
import { statusLabel, t } from '../utils/i18n';

interface OsmMapViewProps {
  lang: LanguageCode;
  hotspots: Hotspot[];
  filters: HotspotFilters;
  userLocation: { lat: number; lng: number } | null;
  onUpdateFilters: (next: Partial<HotspotFilters>) => void;
  onSelectHotspot: (hotspot: Hotspot) => void;
  onRequestCenterUser: () => void;
}

export function OsmMapView({
  lang,
  hotspots,
  filters,
  userLocation,
  onUpdateFilters,
  onSelectHotspot,
  onRequestCenterUser,
}: OsmMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCenter = userLocation ?? { lat: 23.8103, lng: 90.4125 };
    const map = L.map(mapContainerRef.current, {
      center: [initialCenter.lat, initialCenter.lng],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layer;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recenter when district filter changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (filters.district && filters.district !== 'all') {
      const coords = getDistrictCoordinates(filters.district);
      map.setView([coords.lat, coords.lng], 12);
    }
  }, [filters.district]);

  // Render markers cleanly on filter/hotspot updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (userLocation) {
      L.circleMarker([userLocation.lat, userLocation.lng], {
        radius: 9,
        fillColor: '#0284C7',
        color: '#ffffff',
        weight: 3,
        opacity: 1,
        fillOpacity: 0.95,
      })
        .bindPopup(lang === 'bn' ? 'আপনার বর্তমান অবস্থান' : 'Your Location')
        .addTo(layer);
    }

    for (const hs of hotspots) {
      const color =
        hs.verificationStatus === 'verified'
          ? '#059669'
          : hs.verificationStatus === 'temporarily_unavailable'
          ? '#DC2626'
          : '#D97706';

      const marker = L.circleMarker([hs.latitude, hs.longitude], {
        radius: 10,
        fillColor: color,
        color: '#ffffff',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.92,
      });

      const title = lang === 'bn' && hs.nameBn ? hs.nameBn : hs.name;
      const dist = formatDistance(hs.distanceKm, lang);
      const status = statusLabel(hs.verificationStatus, lang);

      const popupEl = document.createElement('div');
      popupEl.className = 'space-y-1.5 min-w-[200px]';

      const titleEl = document.createElement('div');
      titleEl.className = 'font-semibold text-sm text-slate-900';
      titleEl.textContent = title;

      const metaEl = document.createElement('div');
      metaEl.className = 'text-xs text-slate-600';
      metaEl.textContent = `${hs.ssid} · ${status} · ${dist}`;

      const btnRow = document.createElement('div');
      btnRow.className = 'flex items-center gap-2 pt-1';

      const detailsBtn = document.createElement('button');
      detailsBtn.type = 'button';
      detailsBtn.className =
        'px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-medium cursor-pointer';
      detailsBtn.textContent = lang === 'bn' ? 'বিস্তারিত দেখুন' : 'View Details';
      detailsBtn.onclick = () => onSelectHotspot(hs);

      const dirLink = document.createElement('a');
      dirLink.href = `https://www.openstreetmap.org/directions?from=${userLocation?.lat ?? ''},${userLocation?.lng ?? ''}&to=${hs.latitude},${hs.longitude}`;
      dirLink.target = '_blank';
      dirLink.rel = 'noopener noreferrer';
      dirLink.className = 'text-xs text-sky-700 underline';
      dirLink.textContent = t(lang, 'directions');

      btnRow.appendChild(detailsBtn);
      btnRow.appendChild(dirLink);
      popupEl.appendChild(titleEl);
      popupEl.appendChild(metaEl);
      popupEl.appendChild(btnRow);

      marker.bindPopup(popupEl);
      marker.addTo(layer);
    }
  }, [hotspots, userLocation, lang, onSelectHotspot]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {lang === 'bn' ? 'ইন্টারেক্টিভ OpenStreetMap মানচিত্র' : 'Interactive OpenStreetMap'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {lang === 'bn'
              ? 'সবুজ = যাচাইকৃত · হলুদ = অযাচাইকৃত · লাল = সাময়িকভাবে বন্ধ'
              : 'Green = Verified · Amber = Unverified · Red = Temporarily Unavailable'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onRequestCenterUser();
            if (userLocation && mapInstanceRef.current) {
              mapInstanceRef.current.setView([userLocation.lat, userLocation.lng], 13);
            }
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
        >
          <LocateFixed className="w-4 h-4 text-sky-600" />
          <span>{lang === 'bn' ? 'আমার অবস্থান' : 'My Location'}</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onUpdateFilters({ query: e.target.value })}
          placeholder={t(lang, 'searchPlaceholder')}
          aria-label={t(lang, 'searchPlaceholder')}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
        />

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

      {/* Map Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[420px] sm:min-h-[520px] relative">
          <div
            ref={mapContainerRef}
            data-testid="osm-map-canvas"
            className="w-full h-[420px] sm:h-[520px] z-10"
          />
        </div>

        {/* Nearby Markers List */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-3 max-h-[520px] overflow-y-auto">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {lang === 'bn' ? `মানচিত্রে হটস্পট (${hotspots.length})` : `Map Listings (${hotspots.length})`}
          </h2>
          {hotspots.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              {t(lang, 'noHotspotsFound')}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {hotspots.map((hs) => (
                <div key={hs.id} className="py-3 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      mapInstanceRef.current?.setView([hs.latitude, hs.longitude], 15);
                    }}
                    className="text-left w-full text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-emerald-600 transition-colors"
                  >
                    {lang === 'bn' && hs.nameBn ? hs.nameBn : hs.name}
                  </button>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular flex items-center justify-between gap-2">
                    <span>
                      {hs.district} · {formatDistance(hs.distanceKm, lang)}
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href={`https://maps.google.com/?q=${hs.latitude},${hs.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Directions to ${hs.name}`}
                        className="text-sky-600 dark:text-sky-400 inline-flex items-center gap-1 hover:underline"
                      >
                        <Navigation className="w-3 h-3" />
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onSelectHotspot(hs)}
                        className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
                      >
                        {lang === 'bn' ? 'দেখুন' : 'Open'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
