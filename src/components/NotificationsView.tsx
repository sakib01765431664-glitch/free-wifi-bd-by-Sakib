import { Bell, ShieldAlert, CheckCircle2, MapPin, Wifi, RefreshCw } from 'lucide-react';
import type {
  LanguageCode,
  NotificationCategory,
  NotificationItem,
  NotificationPreferences,
} from '../types/wifi';
import { t } from '../utils/i18n';

interface NotificationsViewProps {
  lang: LanguageCode;
  notifications: NotificationItem[];
  prefs: NotificationPreferences;
  onTogglePref: (category: NotificationCategory) => void;
  onRefresh: () => void;
}

export function NotificationsView({
  lang,
  notifications,
  prefs,
  onTogglePref,
  onRefresh,
}: NotificationsViewProps) {
  const categories: { id: NotificationCategory; labelBn: string; labelEn: string }[] = [
    { id: 'verified_nearby', labelBn: 'নতুন যাচাইকৃত নিকটবর্তী হটস্পট', labelEn: 'Newly verified nearby hotspots' },
    { id: 'area_update', labelBn: 'নির্বাচিত জেলায় নতুন হটস্পট', labelEn: 'New hotspots in selected district' },
    { id: 'availability', labelBn: 'গুরুত্বপূর্ণ সচল/বন্ধ আপডেট', labelEn: 'Important availability updates' },
    { id: 'security_warning', labelBn: 'নিরাপত্তা সতর্কতা', labelEn: 'Security warnings' },
    { id: 'connection', labelBn: 'সংযোগ স্ট্যাটাস বিজ্ঞপ্তি', labelEn: 'Connection status notifications' },
  ];

  const filtered = notifications.filter((n) => prefs[n.category]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-emerald-600" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {t(lang, 'notifications')}
          </h1>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t(lang, 'refresh')}</span>
        </button>
      </div>

      {/* Granular Notification Preferences */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {lang === 'bn' ? 'বিজ্ঞপ্তি বিভাগ নিয়ন্ত্রণ (ব্যাটারি সাশ্রয়ী)' : 'Notification Categories (Battery-Efficient FCM)'}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'ব্যাকগ্রাউন্ডে অবিরাম ওয়াইফাই স্ক্যানিং করা হয় না। আপনি যেকোনো বিভাগ বন্ধ করতে পারেন।'
            : 'Continuous background Wi-Fi scanning is never used. Disable any notification category below.'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                {lang === 'bn' ? cat.labelBn : cat.labelEn}
              </span>
              <input
                type="checkbox"
                checked={prefs[cat.id]}
                onChange={() => onTogglePref(cat.id)}
                className="w-4 h-4 accent-emerald-600"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Feed */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {lang === 'bn' ? 'কোনো সক্রিয় বিজ্ঞপ্তি নেই।' : 'No notifications matching your active categories.'}
          </div>
        ) : (
          filtered.map((item) => {
            const Icon =
              item.category === 'security_warning'
                ? ShieldAlert
                : item.category === 'verified_nearby'
                ? CheckCircle2
                : item.category === 'connection'
                ? Wifi
                : MapPin;
            const iconColor =
              item.category === 'security_warning'
                ? 'text-amber-600'
                : 'text-emerald-600';

            return (
              <article key={item.id} className="p-5 flex items-start gap-4">
                <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {lang === 'bn' && item.titleBn ? item.titleBn : item.title}
                    </h3>
                    <span className="text-xs font-mono-tabular text-slate-400">
                      {item.createdAt.slice(0, 10)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lang === 'bn' && item.bodyBn ? item.bodyBn : item.body}
                  </p>
                  {item.district && (
                    <div className="text-xs text-sky-700 dark:text-sky-400">
                      {item.district}
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
