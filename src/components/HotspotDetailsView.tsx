import { useState, useEffect, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Heart,
  Navigation,
  Clock,
  Building2,
  Wifi,
  Star,
  Flag,
  ShieldCheck,
} from 'lucide-react';
import type { Hotspot, HotspotReview, LanguageCode, UserProfile } from '../types/wifi';
import { HOTSPOT_CATEGORIES } from '../data/bangladeshDistricts';
import { formatDistance } from '../utils/wifiLogic';
import { statusLabel, t } from '../utils/i18n';
import { fetchHotspotReviews, submitHotspotReview } from '../services/firebaseService';

interface HotspotDetailsViewProps {
  lang: LanguageCode;
  hotspot: Hotspot;
  isFavorite: boolean;
  user: UserProfile | null;
  onBack: () => void;
  onToggleFavorite: (hotspotId: string) => void;
  onConnect: (hotspot: Hotspot) => void;
  onReport: (hotspot: Hotspot) => void;
  onRequireSignIn: () => void;
}

export function HotspotDetailsView({
  lang,
  hotspot,
  isFavorite,
  user,
  onBack,
  onToggleFavorite,
  onConnect,
  onReport,
  onRequireSignIn,
}: HotspotDetailsViewProps) {
  const [reviews, setReviews] = useState<HotspotReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingReviews(true);
    fetchHotspotReviews(hotspot.id)
      .then((list) => {
        if (active) setReviews(list);
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });
    return () => {
      active = false;
    };
  }, [hotspot.id]);

  const displayName = lang === 'bn' && hotspot.nameBn ? hotspot.nameBn : hotspot.name;
  const catMeta = HOTSPOT_CATEGORIES.find((c) => c.id === hotspot.category);
  const categoryName = catMeta ? (lang === 'bn' ? catMeta.labelBn : catMeta.labelEn) : hotspot.category;

  const StatusIcon =
    hotspot.verificationStatus === 'verified'
      ? CheckCircle2
      : hotspot.verificationStatus === 'temporarily_unavailable'
      ? XCircle
      : AlertTriangle;

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || user.isGuest) {
      onRequireSignIn();
      return;
    }
    if (comment.trim().length < 2) {
      setReviewError(lang === 'bn' ? 'অনুগ্রহ করে কমপক্ষে ২ অক্ষরের মন্তব্য লিখুন।' : 'Please enter at least 2 characters.');
      return;
    }
    setSubmitting(true);
    setReviewError(null);
    try {
      const created = await submitHotspotReview(hotspot.id, rating, comment);
      setReviews((prev) => [created, ...prev]);
      setComment('');
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(lang, 'back')}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(hotspot.id)}
            aria-label="Toggle Favorite"
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{isFavorite ? (lang === 'bn' ? 'সংরক্ষিত' : 'Saved') : t(lang, 'favorites')}</span>
          </button>

          <button
            type="button"
            onClick={() => onReport(hotspot)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-rose-600 dark:text-rose-400 inline-flex items-center gap-2"
          >
            <Flag className="w-4 h-4" />
            <span>{t(lang, 'reportIssue')}</span>
          </button>
        </div>
      </div>

      {/* Main Details Card */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
              <StatusIcon className="w-4 h-4" />
              {statusLabel(hotspot.verificationStatus, lang)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{hotspot.district}, {hotspot.upazila}</span>
            {hotspot.distanceKm !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-sky-700 dark:text-sky-400">
                  {formatDistance(hotspot.distanceKm, lang)}
                </span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            {displayName}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{hotspot.address}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-4 border-y border-slate-100 dark:border-slate-800 text-sm">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5" />
              <span>SSID</span>
            </div>
            <div className="font-semibold font-mono-tabular text-slate-900 dark:text-slate-100 mt-1">
              {hotspot.ssid}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              <span>{t(lang, 'provider')}</span>
            </div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {hotspot.provider}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{t(lang, 'operatingHours')}</span>
            </div>
            <div className="font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {hotspot.operatingHours}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'সর্বশেষ যাচাই' : 'Last Verified'}</span>
            </div>
            <div className="font-semibold font-mono-tabular text-slate-900 dark:text-slate-100 mt-1">
              {hotspot.lastVerifiedAt || (lang === 'bn' ? 'অপেক্ষমাণ' : 'Pending')}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t(lang, 'connectionInstructions')}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            {hotspot.connectionInstructions}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            disabled={hotspot.verificationStatus === 'temporarily_unavailable'}
            onClick={() => onConnect(hotspot)}
            className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Wifi className="w-4 h-4" />
            <span>{t(lang, 'oneTapConnect')}</span>
          </button>

          <a
            href={`https://maps.google.com/?q=${hotspot.latitude},${hotspot.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Navigation className="w-4 h-4 text-sky-600" />
            <span>{t(lang, 'directions')}</span>
          </a>
        </div>
      </section>

      {/* Reviews & Ratings */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {lang === 'bn' ? 'ব্যবহারকারী রিভিউ ও রেটিং' : 'Community Reviews & Ratings'}
          </h2>
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 font-mono-tabular">
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span>{(hotspot.ratingAvg ?? 0).toFixed(1)}</span>
            <span className="text-xs text-slate-500">({hotspot.ratingCount ?? reviews.length})</span>
          </div>
        </div>

        <form onSubmit={handleReviewSubmit} className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <label htmlFor="review-rating" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {lang === 'bn' ? 'রেটিং:' : 'Rating:'}
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5
                </option>
              ))}
            </select>
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            maxLength={400}
            placeholder={
              lang === 'bn'
                ? 'সংযোগের গতি ও অভিজ্ঞতা সম্পর্কে লিখুন...'
                : 'Share real connection speed or availability feedback...'
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
          />

          {reviewError && <p className="text-xs text-rose-600">{reviewError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            {submitting ? t(lang, 'loading') : t(lang, 'submitReview')}
          </button>
        </form>

        {loadingReviews ? (
          <p className="text-xs text-slate-500">{t(lang, 'loading')}</p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-slate-500">
            {lang === 'bn'
              ? 'এখনো কোনো রিভিউ নেই। প্রথম রিভিউ দিন!'
              : 'No reviews yet. Be the first to share an availability update.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {reviews.map((r) => (
              <div key={r.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {r.userName}
                  </span>
                  <span className="font-mono-tabular text-amber-600">
                    {r.rating}/5 · {r.createdAt.slice(0, 10)}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
