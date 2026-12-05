import { useState } from 'react';
import {
  MapPin,
  Wifi,
  Bell,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { LanguageCode, PermissionStatusReport } from '../types/wifi';
import { t } from '../utils/i18n';

interface OnboardingFlowProps {
  screen: 'splash' | 'onboarding' | 'permissions';
  lang: LanguageCode;
  permissions: PermissionStatusReport | null;
  onChangeLang: (lang: LanguageCode) => void;
  onFinishSplash: () => void;
  onFinishOnboarding: () => void;
  onRequestPermissions: () => Promise<void>;
  onCompleteSetup: () => void;
}

export function OnboardingFlow({
  screen,
  lang,
  permissions,
  onChangeLang,
  onFinishSplash,
  onFinishOnboarding,
  onRequestPermissions,
  onCompleteSetup,
}: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [requesting, setRequesting] = useState(false);

  if (screen === 'splash') {
    return (
      <main className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full space-y-6">
          <div className="w-24 h-24 mx-auto rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
            <img
              src="/src/assets/images/free_wifi_bd_logo_1796487738896.jpg"
              alt="Free WiFi Bangladesh"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {t(lang, 'appName')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t(lang, 'appSubtitle')}
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium pt-1">
              {t(lang, 'byAuthor')}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onChangeLang('bn')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                lang === 'bn'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                lang === 'en'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              English
            </button>
          </div>
          <button
            type="button"
            onClick={onFinishSplash}
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <span>{t(lang, 'getStarted')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    );
  }

  if (screen === 'onboarding') {
    const slides = [
      {
        title:
          lang === 'bn'
            ? '৬৪ জেলায় যাচাইকৃত পাবলিক ওয়াইফাই খুঁজুন'
            : 'Discover Verified Public Wi-Fi Across 64 Districts',
        desc:
          lang === 'bn'
            ? 'বিমানবন্দর, রেলওয়ে স্টেশন, বিশ্ববিদ্যালয়, গ্রন্থাগার ও সরকারি অফিসের অনুমোদিত ওয়াইফাই হটস্পট দেখুন।'
            : 'Explore authorized public hotspots at airports, railway stations, universities, libraries, and municipal plazas.',
        image: '/src/assets/images/bd_connectivity_hero_1796487740397.jpg',
      },
      {
        title:
          lang === 'bn'
            ? 'বাস্তব সিগন্যাল স্ক্যান ও নিরাপত্তা যাচাই'
            : 'Real Signal Scanning & Security Verification',
        desc:
          lang === 'bn'
            ? 'dBm সিগন্যাল শক্তি, ফ্রিকোয়েন্সি এবং নিরাপত্তা ধরন দেখুন। অজানা খোলা নেটওয়ার্ককে নিরাপদ ধরে নেবেন না।'
            : 'Inspect signal strength in dBm, band frequency, and security capabilities. Never assume an unknown open network is free.',
        image: '/src/assets/images/wifi_scanner_visual_1796487740394.jpg',
      },
      {
        title:
          lang === 'bn'
            ? 'এক ট্যাপে অনুমোদিত সংযোগ ও অফলাইন ক্যাশ'
            : 'One-Tap Authorized Connect & Offline Map Cache',
        desc:
          lang === 'bn'
            ? 'অ্যান্ড্রয়েডের অফিসিয়াল WifiNetworkSpecifier ব্যবহার করে সংযুক্ত হোন এবং অফলাইনেও হটস্পট তালিকা দেখুন।'
            : 'Connect via official Android Wi-Fi system prompts with captive portal support and cached hotspot access offline.',
        image: '/src/assets/images/bd_connectivity_hero_1796487740397.jpg',
      },
    ];

    const current = slides[step];

    return (
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden">
          <div className="aspect-video w-full bg-emerald-50 dark:bg-slate-800 relative">
            <img
              src={current.image}
              alt={current.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setStep(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === step
                        ? 'w-6 bg-emerald-600'
                        : 'w-2 bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={onFinishOnboarding}
                className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              >
                {t(lang, 'skip')}
              </button>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 text-balance">
                {current.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {current.desc}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              {step < slides.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{t(lang, 'next')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onFinishOnboarding}
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{t(lang, 'allowContinue')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Permission Explanation Screen
  const permItems = [
    {
      icon: MapPin,
      title:
        lang === 'bn'
          ? 'অবস্থান ও নিকটতম ওয়াইফাই (Location)'
          : 'Location & Nearby Wi-Fi Discovery',
      desc:
        lang === 'bn'
          ? 'অ্যান্ড্রয়েড সিস্টেম অনুযায়ী কাছাকাছি ওয়াইফাই স্ক্যান এবং মানচিত্রে আপনার দূরত্ব হিসাব করতে অবস্থান অনুমতি প্রয়োজন। ব্যাকগ্রাউন্ড লোকেশন ট্র্যাকিং করা হয় না।'
          : 'Android OS requires Location permission (API 29–32) to return Wi-Fi scan results and calculate distance to nearby hotspots. Background location tracking is never used.',
      status: permissions?.locationPermission ?? 'prompt',
    },
    {
      icon: Wifi,
      title:
        lang === 'bn'
          ? 'নিকটবর্তী ওয়াইফাই ডিভাইস (Android 13+)'
          : 'Nearby Wi-Fi Devices (Android 13+)',
      desc:
        lang === 'bn'
          ? 'NEARBY_WIFI_DEVICES অনুমতি (neverForLocation ফ্ল্যাগসহ) অ্যান্ড্রয়েড ১৩ ও তার পরের সংস্করণে ওয়াইফাই সংযোগ ব্যবস্থাপনার জন্য ব্যবহৃত হয়।'
          : 'Used on Android 13+ with neverForLocation where applicable to manage Wi-Fi scan and connection requests securely.',
      status: permissions?.nearbyWifiPermission ?? 'not_required',
    },
    {
      icon: Bell,
      title:
        lang === 'bn'
          ? 'গুরুত্বপূর্ণ বিজ্ঞপ্তি (ঐচ্ছিক)'
          : 'Important Alerts (Optional)',
      desc:
        lang === 'bn'
          ? 'নিরাপত্তা সতর্কতা ও নতুন যাচাইকৃত হটস্পট আপডেটের জন্য। আপনি সেটিংস থেকে যেকোনো বিভাগ বন্ধ করতে পারবেন।'
          : 'Optional alerts for security warnings and newly verified area hotspots. Individual categories can be disabled anytime.',
      status: permissions?.notificationsPermission ?? 'prompt',
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-2xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {lang === 'bn' ? 'স্বচ্ছ অনুমতি নির্দেশিকা' : 'Transparent Permission Guide'}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {lang === 'bn'
              ? 'কেন এই অনুমতিগুলো প্রয়োজন?'
              : 'Why These Permissions Are Requested'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {lang === 'bn'
              ? 'অপ্রয়োজনীয় কোনো অনুমতি চাওয়া হয় না। অনুমতি না দিলেও আপনি সকল জেলার হটস্পট তালিকা ও মানচিত্র ব্রাউজ করতে পারবেন।'
              : 'We never request unnecessary permissions. Even if denied, you can still browse verified hotspots across all 64 districts.'}
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl">
          {permItems.map((item, idx) => {
            const Icon = item.icon;
            const isGranted = item.status === 'granted' || item.status === 'not_required';
            return (
              <div key={idx} className="p-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                      {isGranted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 text-sky-600" />
                      )}
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            disabled={requesting}
            onClick={async () => {
              setRequesting(true);
              await onRequestPermissions();
              setRequesting(false);
              onCompleteSetup();
            }}
            className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            {requesting
              ? t(lang, 'loading')
              : lang === 'bn'
              ? 'অনুমতি দিন ও প্রবেশ করুন'
              : 'Grant Permissions & Continue'}
          </button>
          <button
            type="button"
            onClick={onCompleteSetup}
            className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
          >
            {lang === 'bn' ? 'অনুমতি ছাড়া চালিয়ে যান' : 'Continue Without Location'}
          </button>
        </div>
      </div>
    </main>
  );
}
