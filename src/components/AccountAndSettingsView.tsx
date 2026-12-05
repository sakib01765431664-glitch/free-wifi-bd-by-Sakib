import { useState, type FormEvent } from 'react';
import {
  User,
  LogOut,
  Trash2,
  Settings,
  Shield,
  Info,
  HelpCircle,
  Sun,
  Moon,
  Languages,
  ChevronRight,
  Lock,
} from 'lucide-react';
import type {
  AppScreen,
  Hotspot,
  LanguageCode,
  ThemeMode,
  UserProfile,
} from '../types/wifi';
import { BANGLADESH_DISTRICTS } from '../data/bangladeshDistricts';
import {
  deleteCurrentAccount,
  registerWithEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
} from '../services/firebaseService';
import { t } from '../utils/i18n';

interface AccountAndSettingsViewProps {
  lang: LanguageCode;
  theme: ThemeMode;
  selectedDistrict: string;
  screen: 'profile' | 'settings' | 'privacy' | 'about' | 'help';
  user: UserProfile | null;
  hotspots: Hotspot[];
  onChangeLang: (lang: LanguageCode) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeDistrict: (district: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onEnterGuest: () => void;
}

export function AccountAndSettingsView({
  lang,
  theme,
  selectedDistrict,
  screen,
  user,
  hotspots,
  onChangeLang,
  onChangeTheme,
  onChangeDistrict,
  onNavigate,
  onEnterGuest,
}: AccountAndSettingsViewProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setAuthError(null);
    try {
      if (authMode === 'register') {
        await registerWithEmail(name || 'User', email, password);
      } else {
        await signInWithEmail(email, password);
      }
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  if (screen === 'settings') {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-2.5">
          <Settings className="w-5 h-5 text-emerald-600" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {t(lang, 'settings')}
          </h1>
        </div>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl divide-y divide-slate-100 dark:divide-slate-800">
          {/* Language Selector */}
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Languages className="w-5 h-5 text-emerald-600" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t(lang, 'languageLabel')}
                </div>
                <div className="text-xs text-slate-500">
                  {lang === 'bn' ? 'ডিফল্ট ভাষা: বাংলা' : 'Default language: Bengali'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onChangeLang('bn')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  lang === 'bn'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  lang === 'en'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Theme Mode */}
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {theme === 'dark' ? (
                <Moon className="w-5 h-5 text-sky-400" />
              ) : (
                <Sun className="w-5 h-5 text-amber-500" />
              )}
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t(lang, 'themeLabel')}
                </div>
                <div className="text-xs text-slate-500">
                  {theme === 'dark' ? t(lang, 'darkMode') : t(lang, 'lightMode')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  theme === 'light'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t(lang, 'lightMode')}
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'bg-slate-900 text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t(lang, 'darkMode')}
              </button>
            </div>
          </div>

          {/* Preferred District */}
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label htmlFor="pref-district" className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'bn' ? 'পছন্দের জেলা' : 'Default District'}
              </label>
              <p className="text-xs text-slate-500">
                {lang === 'bn' ? 'এলাকাভিত্তিক বিজ্ঞপ্তি ও ফিল্টারের জন্য' : 'Used for area alerts & filtering'}
              </p>
            </div>
            <select
              id="pref-district"
              value={selectedDistrict}
              onChange={(e) => onChangeDistrict(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="all">{t(lang, 'allDistricts')}</option>
              {BANGLADESH_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {lang === 'bn' ? `${d.nameBn} (${d.name})` : d.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Legal & Info Links */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl divide-y divide-slate-100 dark:divide-slate-800">
          {[
            { id: 'permissions' as AppScreen, icon: Lock, label: lang === 'bn' ? 'অনুমতি নির্দেশিকা' : 'Permission Explanations' },
            { id: 'privacy' as AppScreen, icon: Shield, label: t(lang, 'privacyPolicy') },
            { id: 'about' as AppScreen, icon: Info, label: t(lang, 'aboutApp') },
            { id: 'help' as AppScreen, icon: HelpCircle, label: t(lang, 'helpSupport') },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => onNavigate(row.id)}
                className="w-full min-h-[56px] px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <span className="inline-flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                  <Icon className="w-4 h-4 text-emerald-600" />
                  {row.label}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            );
          })}
        </section>
      </div>
    );
  }

  if (screen === 'privacy') {
    return (
      <article className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {t(lang, 'privacyPolicy')} & Terms of Service
        </h1>
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            <strong>Free WiFi Bangladesh (by Al SAKIB)</strong> respects your privacy and follows strict minimal-data principles across Android and Web.
          </p>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            1. Location & Wi-Fi Scanning
          </h2>
          <p>
            Foreground location permission is used strictly when you inspect nearby hotspots or trigger a manual Android Wi-Fi scan. We never run continuous background Wi-Fi scanning or sell location telemetry.
          </p>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            2. Zero Unauthorized Password Collection
          </h2>
          <p>
            Public hotspot records in Firestore never store private Wi-Fi passphrases. If you enter an authorized venue passphrase on your device, it is passed solely to Android&apos;s local WifiNetworkSpecifier API and is never uploaded.
          </p>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            3. Account Deletion & User Control
          </h2>
          <p>
            You may scan and browse verified hotspots without creating an account. Signed-in users can permanently delete their account and profile data at any time from the Profile screen.
          </p>
        </div>
      </article>
    );
  }

  if (screen === 'about') {
    return (
      <article className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/free_wifi_bd_logo_1796487738896.jpg"
            alt="Free WiFi Bangladesh Logo"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl border border-slate-200 dark:border-slate-800 object-cover"
          />
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Free WiFi Bangladesh
            </h1>
            <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">
              Created by Al SAKIB · Production Android & Web Platform
            </p>
          </div>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Built to help citizens, students, and travelers across all 64 districts of Bangladesh find verified public Wi-Fi hotspots using OpenStreetMap, Firebase Firestore, and native Android Wi-Fi APIs (WifiManager, WifiNetworkSpecifier, and WifiNetworkSuggestion).
        </p>
      </article>
    );
  }

  if (screen === 'help') {
    return (
      <article className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {t(lang, 'helpSupport')}
        </h1>
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">
              Why does Android limit Wi-Fi scans to 4 times every 2 minutes?
            </h2>
            <p>
              Starting in Android 9 (API 28), foreground apps are throttled to 4 scans per 2-minute window to protect battery life and privacy.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">
              Why does One-Tap Connect show a system prompt on Android 10+?
            </h2>
            <p>
              Android 10+ prohibits apps from silently changing global Wi-Fi networks. WifiNetworkSpecifier shows a secure system confirmation sheet for your safety.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">
              How do I report a closed or paid hotspot?
            </h2>
            <p>
              Open any hotspot’s Details page and tap &ldquo;Report Hotspot&rdquo; to alert administrators.
            </p>
          </div>
        </div>
      </article>
    );
  }

  // Profile Screen
  const mySubmissions = user && !user.isGuest
    ? hotspots.filter((h) => h.submittedBy === user.uid)
    : [];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <User className="w-5 h-5 text-emerald-600" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {t(lang, 'profile')}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Settings className="w-4 h-4" />
          <span>{t(lang, 'settings')}</span>
        </button>
      </div>

      {!user || user.isGuest ? (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {lang === 'bn' ? 'অ্যাকাউন্টে প্রবেশ করুন' : 'Sign In to Sync Favorites & Contributions'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn'
                ? 'সাধারণ ওয়াইফাই স্ক্যানিংয়ের জন্য অ্যাকাউন্টের প্রয়োজন নেই।'
                : 'Account sign-in is optional for browsing and basic Wi-Fi scanning.'}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setAuthError(null);
              try {
                await signInWithGoogle();
              } catch (err) {
                setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed');
              } finally {
                setBusy(false);
              }
            }}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            {t(lang, 'signInGoogle')}
          </button>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            <span className="shrink mx-3 text-xs text-slate-400">
              {lang === 'bn' ? 'অথবা ইমেইল দিয়ে' : 'or with email'}
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            {authMode === 'register' && (
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'bn' ? 'আপনার নাম' : 'Full Name'}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {authMode === 'login' ? t(lang, 'signInEmail') : t(lang, 'createAccount')}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={() => setAuthMode((m) => (m === 'login' ? 'register' : 'login'))}
              className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
            >
              {authMode === 'login'
                ? lang === 'bn'
                  ? 'নতুন অ্যাকাউন্ট তৈরি করুন'
                  : 'Need an account? Register'
                : lang === 'bn'
                ? 'আগের অ্যাকাউন্টে লগইন'
                : 'Already have an account? Sign In'}
            </button>
            <button
              type="button"
              onClick={onEnterGuest}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              {t(lang, 'guestMode')}
            </button>
          </div>
        </section>
      ) : (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {user.displayName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user.email} {user.isAdmin ? '· Administrator' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>{t(lang, 'signOut')}</span>
            </button>
          </div>

          {user.isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-sm font-semibold"
            >
              {lang === 'bn' ? 'অ্যাডমিন ড্যাশবোর্ড খুলুন' : 'Open Administrator Dashboard'}
            </button>
          )}

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'bn' ? 'আপনার জমা দেওয়া হটস্পট' : 'Your Submitted Hotspots'} ({mySubmissions.length})
            </h3>
            {mySubmissions.length === 0 ? (
              <p className="text-xs text-slate-500">
                {lang === 'bn' ? 'আপনি এখনো কোনো হটস্পট জমা দেননি।' : 'No community submissions yet.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl">
                {mySubmissions.map((h) => (
                  <div key={h.id} className="p-3.5 flex items-center justify-between text-xs">
                    <span className="font-semibold">{h.name}</span>
                    <span className="text-slate-500">{h.verificationStatus}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs font-semibold text-rose-600 inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>{t(lang, 'deleteAccount')}</span>
              </button>
            ) : (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-3">
                <p className="text-xs text-rose-900 dark:text-rose-200">
                  {lang === 'bn'
                    ? 'আপনি কি নিশ্চিত যে আপনি আপনার অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলতে চান?'
                    : 'Permanently delete your account and personal profile data?'}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteCurrentAccount();
                      setConfirmDelete(false);
                    }}
                    className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                  >
                    {lang === 'bn' ? 'হ্যাঁ, মুছে ফেলুন' : 'Confirm Delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium"
                  >
                    {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
