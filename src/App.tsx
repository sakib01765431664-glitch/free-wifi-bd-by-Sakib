import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Home,
  Wifi,
  Map as MapIcon,
  List,
  Bell,
  User,
  Heart,
  History,
  Settings,
} from 'lucide-react';
import type {
  ActiveConnectionState,
  AppScreen,
  ConnectionHistoryEntry,
  Hotspot,
  HotspotFilters,
  LanguageCode,
  NotificationCategory,
  NotificationItem,
  NotificationPreferences,
  PermissionStatusReport,
  ThemeMode,
  UserProfile,
} from './types/wifi';
import {
  checkIsAdmin,
  ensureUserProfile,
  fetchNotifications,
  fetchPublicHotspots,
  fetchUserFavorites,
  fetchUserHistory,
  getCachedHotspots,
  loadUserPreferencesLocal,
  recordConnectionHistory,
  saveUserPreferencesLocal,
  subscribeAuth,
  testFirestoreConnection,
  toggleUserFavorite,
} from './services/firebaseService';
import {
  getCurrentUserLocation,
  getPermissionAndCapabilityStatus,
  requestAppPermissions,
} from './services/nativeWifiBridge';
import { filterHotspots } from './utils/wifiLogic';
import { t } from './utils/i18n';
import { OnboardingFlow } from './components/OnboardingFlow';
import { HomeDashboard } from './components/HomeDashboard';
import { WifiScannerView } from './components/WifiScannerView';
import { OsmMapView } from './components/OsmMapView';
import { HotspotListView } from './components/HotspotListView';
import { HotspotDetailsView } from './components/HotspotDetailsView';
import { ConnectionFlowView } from './components/ConnectionFlowView';
import { PersonalCollectionsView } from './components/PersonalCollectionsView';
import { CommunityFormsView } from './components/CommunityFormsView';
import { NotificationsView } from './components/NotificationsView';
import { AccountAndSettingsView } from './components/AccountAndSettingsView';
import { AdminDashboardView } from './components/AdminDashboardView';

const DEFAULT_FILTERS: HotspotFilters = {
  query: '',
  district: 'all',
  category: 'all',
  verificationStatus: 'all',
  freeOnly: false,
};

export default function App() {
  const initialPrefs = useMemo(() => loadUserPreferencesLocal(), []);
  const skipIntro =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [screen, setScreen] = useState<AppScreen>(skipIntro ? 'home' : 'splash');
  const [lang, setLang] = useState<LanguageCode>(initialPrefs.language);
  const [theme, setTheme] = useState<ThemeMode>(initialPrefs.theme);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    initialPrefs.selectedDistrict
  );

  const [user, setUser] = useState<UserProfile | null>(null);
  const [hotspots, setHotspots] = useState<Hotspot[]>(() => getCachedHotspots());
  const [loadingHotspots, setLoadingHotspots] = useState(true);
  const [fromCache, setFromCache] = useState(false);

  const [filters, setFilters] = useState<HotspotFilters>(DEFAULT_FILTERS);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [reportTarget, setReportTarget] = useState<Hotspot | null>(null);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [history, setHistory] = useState<ConnectionHistoryEntry[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>({
    verified_nearby: true,
    area_update: true,
    availability: true,
    security_warning: true,
    connection: true,
  });

  const [permissions, setPermissions] = useState<PermissionStatusReport | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [userLocationSource, setUserLocationSource] = useState<'gps' | 'unavailable'>('unavailable');

  const [connectionState, setConnectionState] = useState<ActiveConnectionState>({
    phase: 'idle',
    hotspot: null,
    ssid: '',
  });

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    root.lang = lang;
    saveUserPreferencesLocal({ language: lang, theme, selectedDistrict });
  }, [theme, lang, selectedDistrict]);

  // Startup Firestore connection check & auth listener
  useEffect(() => {
    void testFirestoreConnection();

    const unsubscribe = subscribeAuth(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await ensureUserProfile(firebaseUser);
          const isAdmin = await checkIsAdmin(firebaseUser);
          setUser({ ...profile, isAdmin, isGuest: false });
        } catch {
          setUser({
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'User',
            email: firebaseUser.email || undefined,
            preferredLanguage: lang,
            theme,
            isAdmin: false,
            isGuest: false,
          });
        }
      } else {
        setUser(null);
      }
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAllHotspots = useCallback(async (isAdminUser = false) => {
    setLoadingHotspots(true);
    const res = await fetchPublicHotspots(isAdminUser);
    setHotspots(res.hotspots);
    setFromCache(res.fromCache);
    setLoadingHotspots(false);
  }, []);

  useEffect(() => {
    void loadAllHotspots(Boolean(user?.isAdmin));
    void fetchUserFavorites().then(setFavorites);
    void fetchUserHistory().then(setHistory);
    void fetchNotifications().then(setNotifications);
    void getPermissionAndCapabilityStatus().then(setPermissions);
    void getCurrentUserLocation().then((loc) => {
      setUserLocation({ lat: loc.lat, lng: loc.lng });
      setUserLocationSource(loc.source);
    });
  }, [user?.uid, user?.isAdmin, loadAllHotspots]);

  const filteredHotspots = useMemo(
    () => filterHotspots(hotspots, filters, userLocation),
    [hotspots, filters, userLocation]
  );

  const handleSelectHotspot = useCallback((hs: Hotspot) => {
    setSelectedHotspot(hs);
    setRecentIds((prev) => [hs.id, ...prev.filter((id) => id !== hs.id)].slice(0, 10));
    setScreen('details');
  }, []);

  const handleToggleFavorite = useCallback(
    async (hotspotId: string) => {
      const isFav = favorites.includes(hotspotId);
      const next = await toggleUserFavorite(hotspotId, isFav);
      setFavorites(next);
    },
    [favorites]
  );

  const handleConnectHotspot = useCallback((hs: Hotspot) => {
    setSelectedHotspot(hs);
    setConnectionState({
      phase: 'idle',
      hotspot: hs,
      ssid: hs.ssid,
    });
    setScreen('connect');
  }, []);

  const handleLogHistory = useCallback(
    async (
      hs: Hotspot,
      status: 'connected' | 'disconnected' | 'failed' | 'cancelled'
    ) => {
      const entry = await recordConnectionHistory({
        hotspotId: hs.id,
        ssid: hs.ssid,
        hotspotName: hs.name,
        district: hs.district,
        status,
      });
      setHistory((prev) => [entry, ...prev]);
    },
    []
  );

  if (screen === 'splash' || screen === 'onboarding' || screen === 'permissions') {
    return (
      <OnboardingFlow
        screen={screen}
        lang={lang}
        permissions={permissions}
        onChangeLang={setLang}
        onFinishSplash={() => setScreen('onboarding')}
        onFinishOnboarding={() => setScreen('permissions')}
        onRequestPermissions={async () => {
          const updated = await requestAppPermissions();
          setPermissions(updated);
          const loc = await getCurrentUserLocation();
          setUserLocation({ lat: loc.lat, lng: loc.lng });
          setUserLocationSource(loc.source);
        }}
        onCompleteSetup={() => setScreen('home')}
      />
    );
  }

  const navItems: { id: AppScreen; label: string }[] = [
    { id: 'home', label: t(lang, 'home') },
    { id: 'scanner', label: t(lang, 'scanner') },
    { id: 'map', label: t(lang, 'map') },
    { id: 'list', label: t(lang, 'hotspots') },
    { id: 'notifications', label: t(lang, 'notifications') },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Desktop & Mobile Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-40 h-14 sm:h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="text-base sm:text-lg font-bold tracking-tight text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0 text-left"
          >
            {t(lang, 'appName')}
          </button>

          {/* Zone 2: 5 concise single-line text nav links (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-emerald-700 dark:hover:text-emerald-400 ${
                  screen === item.id
                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold underline underline-offset-8 decoration-2'
                    : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('profile')}
              aria-label={t(lang, 'profile')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>{user ? user.displayName.split(' ')[0] : t(lang, 'profile')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {screen === 'home' && (
          <HomeDashboard
            lang={lang}
            hotspots={filteredHotspots}
            favorites={favorites}
            searchQuery={filters.query}
            loading={loadingHotspots}
            fromCache={fromCache}
            userLocationSource={userLocationSource}
            onSearchChange={(q) => setFilters((prev) => ({ ...prev, query: q }))}
            onRefresh={() => void loadAllHotspots(Boolean(user?.isAdmin))}
            onNavigate={setScreen}
            onSelectHotspot={handleSelectHotspot}
            onToggleFavorite={handleToggleFavorite}
            onConnectHotspot={handleConnectHotspot}
          />
        )}

        {screen === 'scanner' && (
          <WifiScannerView
            lang={lang}
            hotspots={hotspots}
            onSelectHotspot={handleSelectHotspot}
            onConnectHotspot={handleConnectHotspot}
            onNavigate={setScreen}
          />
        )}

        {screen === 'map' && (
          <OsmMapView
            lang={lang}
            hotspots={filteredHotspots}
            filters={filters}
            userLocation={userLocation}
            onUpdateFilters={(next) => setFilters((prev) => ({ ...prev, ...next }))}
            onSelectHotspot={handleSelectHotspot}
            onRequestCenterUser={async () => {
              const loc = await getCurrentUserLocation();
              setUserLocation({ lat: loc.lat, lng: loc.lng });
              setUserLocationSource(loc.source);
            }}
          />
        )}

        {(screen === 'list' || screen === 'search_filters') && (
          <HotspotListView
            lang={lang}
            mode={screen}
            hotspots={filteredHotspots}
            favorites={favorites}
            filters={filters}
            onUpdateFilters={(next) => setFilters((prev) => ({ ...prev, ...next }))}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onSelectHotspot={handleSelectHotspot}
            onToggleFavorite={handleToggleFavorite}
            onConnectHotspot={handleConnectHotspot}
          />
        )}

        {screen === 'details' && selectedHotspot && (
          <HotspotDetailsView
            lang={lang}
            hotspot={selectedHotspot}
            isFavorite={favorites.includes(selectedHotspot.id)}
            user={user}
            onBack={() => setScreen('list')}
            onToggleFavorite={handleToggleFavorite}
            onConnect={handleConnectHotspot}
            onReport={(hs) => {
              setReportTarget(hs);
              setScreen('report_hotspot');
            }}
            onRequireSignIn={() => setScreen('profile')}
          />
        )}

        {(screen === 'connect' || screen === 'connection_status') && (
          <ConnectionFlowView
            lang={lang}
            mode={screen}
            hotspot={selectedHotspot}
            connectionState={connectionState}
            onUpdateConnection={setConnectionState}
            onLogHistory={handleLogHistory}
            onBack={() => setScreen(selectedHotspot ? 'details' : 'home')}
          />
        )}

        {(screen === 'favorites' || screen === 'history') && (
          <PersonalCollectionsView
            lang={lang}
            mode={screen}
            hotspots={hotspots}
            favorites={favorites}
            recentIds={recentIds}
            history={history}
            onSelectHotspot={handleSelectHotspot}
            onToggleFavorite={handleToggleFavorite}
            onConnectHotspot={handleConnectHotspot}
          />
        )}

        {(screen === 'add_hotspot' || screen === 'report_hotspot') && (
          <CommunityFormsView
            lang={lang}
            mode={screen}
            hotspots={hotspots}
            reportTarget={reportTarget}
            user={user}
            onHotspotCreated={(hs) => setHotspots((prev) => [hs, ...prev])}
            onBack={() => setScreen('home')}
            onRequireSignIn={() => setScreen('profile')}
          />
        )}

        {screen === 'notifications' && (
          <NotificationsView
            lang={lang}
            notifications={notifications}
            prefs={notifPrefs}
            onTogglePref={(cat: NotificationCategory) =>
              setNotifPrefs((prev) => ({ ...prev, [cat]: !prev[cat] }))
            }
            onRefresh={() => void fetchNotifications().then(setNotifications)}
          />
        )}

        {(screen === 'profile' ||
          screen === 'settings' ||
          screen === 'privacy' ||
          screen === 'about' ||
          screen === 'help') && (
          <AccountAndSettingsView
            lang={lang}
            theme={theme}
            selectedDistrict={selectedDistrict}
            screen={screen}
            user={user}
            hotspots={hotspots}
            onChangeLang={setLang}
            onChangeTheme={setTheme}
            onChangeDistrict={(d) => {
              setSelectedDistrict(d);
              setFilters((prev) => ({ ...prev, district: d }));
            }}
            onNavigate={setScreen}
            onEnterGuest={() => {
              setUser({
                uid: 'guest',
                displayName: lang === 'bn' ? 'অতিথি ব্যবহারকারী' : 'Guest User',
                preferredLanguage: lang,
                theme,
                isGuest: true,
              });
              setScreen('home');
            }}
          />
        )}

        {screen === 'admin' && (
          <AdminDashboardView
            lang={lang}
            user={user}
            hotspots={hotspots}
            onRefreshHotspots={() => void loadAllHotspots(Boolean(user?.isAdmin))}
          />
        )}
      </main>

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Free WiFi Bangladesh · {t(lang, 'byAuthor')}
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => setScreen('favorites')} className="hover:text-emerald-600 inline-flex items-center gap-1">
              <Heart className="w-3.5 h-3.5" /> {t(lang, 'favorites')}
            </button>
            <button type="button" onClick={() => setScreen('history')} className="hover:text-emerald-600 inline-flex items-center gap-1">
              <History className="w-3.5 h-3.5" /> {t(lang, 'history')}
            </button>
            <button type="button" onClick={() => setScreen('add_hotspot')} className="hover:text-emerald-600">
              {t(lang, 'addHotspot')}
            </button>
            <button type="button" onClick={() => setScreen('settings')} className="hover:text-emerald-600 inline-flex items-center gap-1">
              <Settings className="w-3.5 h-3.5" /> {t(lang, 'settings')}
            </button>
            <button type="button" onClick={() => setScreen('privacy')} className="hover:text-emerald-600">
              {t(lang, 'privacyPolicy')}
            </button>
            <button type="button" onClick={() => setScreen('about')} className="hover:text-emerald-600">
              {t(lang, 'aboutApp')}
            </button>
            <button type="button" onClick={() => setScreen('help')} className="hover:text-emerald-600">
              {t(lang, 'helpSupport')}
            </button>
            {user?.isAdmin && (
              <button type="button" onClick={() => setScreen('admin')} className="text-emerald-700 dark:text-emerald-400 font-semibold">
                {t(lang, 'admin')}
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Navigation (<= 15% total sticky height with top bar) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
      >
        {[
          { id: 'home' as AppScreen, icon: Home, label: t(lang, 'home') },
          { id: 'scanner' as AppScreen, icon: Wifi, label: t(lang, 'scanner') },
          { id: 'map' as AppScreen, icon: MapIcon, label: t(lang, 'map') },
          { id: 'list' as AppScreen, icon: List, label: t(lang, 'hotspots') },
          { id: 'notifications' as AppScreen, icon: Bell, label: t(lang, 'notifications') },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = screen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScreen(tab.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[64px]">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
