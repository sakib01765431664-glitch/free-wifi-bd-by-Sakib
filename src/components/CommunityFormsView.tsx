import { useState, type FormEvent } from 'react';
import { PlusCircle, Flag, ArrowLeft, CheckCircle2 } from 'lucide-react';
import type {
  Hotspot,
  HotspotCategory,
  HotspotReport,
  LanguageCode,
  SecurityType,
  UserProfile,
} from '../types/wifi';
import {
  BANGLADESH_DISTRICTS,
  HOTSPOT_CATEGORIES,
  getDistrictCoordinates,
} from '../data/bangladeshDistricts';
import {
  detectDuplicateHotspot,
  validateHotspotInput,
} from '../utils/wifiLogic';
import { submitHotspotReport, submitNewHotspot } from '../services/firebaseService';
import { t } from '../utils/i18n';

interface CommunityFormsViewProps {
  lang: LanguageCode;
  mode: 'add_hotspot' | 'report_hotspot';
  hotspots: Hotspot[];
  reportTarget: Hotspot | null;
  user: UserProfile | null;
  onHotspotCreated: (hotspot: Hotspot) => void;
  onBack: () => void;
  onRequireSignIn: () => void;
}

export function CommunityFormsView({
  lang,
  mode,
  hotspots,
  reportTarget,
  user,
  onHotspotCreated,
  onBack,
  onRequireSignIn,
}: CommunityFormsViewProps) {
  // Add Hotspot Form State
  const [ssid, setSsid] = useState('');
  const [name, setName] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('23.8103');
  const [longitude, setLongitude] = useState('90.4125');
  const [provider, setProvider] = useState('');
  const [category, setCategory] = useState<HotspotCategory>('public_service');
  const [isFree, setIsFree] = useState(true);
  const [securityType, setSecurityType] = useState<SecurityType>('captive_portal');
  const [connectionInstructions, setConnectionInstructions] = useState('');
  const [operatingHours, setOperatingHours] = useState('09:00 AM - 08:00 PM');

  // Report Form State
  const [selectedReportHotspotId, setSelectedReportHotspotId] = useState(
    reportTarget?.id ?? hotspots[0]?.id ?? ''
  );
  const [reportType, setReportType] = useState<HotspotReport['reportType']>('unavailable');
  const [reportDetails, setReportDetails] = useState('');
  const [suggestedHours, setSuggestedHours] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const coords = getDistrictCoordinates(nextDistrict);
    setLatitude(String(coords.lat));
    setLongitude(String(coords.lng));
  };

  const handleAddSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || user.isGuest) {
      onRequireSignIn();
      return;
    }

    const input = {
      ssid,
      name,
      nameBn,
      district,
      upazila,
      address,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      provider,
      category,
      isFree,
      securityType,
      connectionInstructions,
      operatingHours,
    };

    const validation = validateHotspotInput(input);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const dup = detectDuplicateHotspot(input, hotspots);
    if (dup) {
      setErrors([
        lang === 'bn'
          ? `অনুরূপ হটস্পট ইতিমধ্যেই ডাটাবেসে রয়েছে: ${dup.name}`
          : `Duplicate hotspot detected in database: ${dup.name}`,
      ]);
      return;
    }

    setSubmitting(true);
    setErrors([]);
    try {
      const created = await submitNewHotspot(input, Boolean(user.isAdmin));
      onHotspotCreated(created);
      setSuccessMsg(
        user.isAdmin
          ? lang === 'bn'
            ? 'হটস্পট যাচাইকৃত হিসেবে প্রকাশিত হয়েছে।'
            : 'Hotspot published as Verified.'
          : lang === 'bn'
          ? 'ধন্যবাদ! হটস্পটটি জমা হয়েছে এবং অ্যাডমিন যাচাইয়ের পর প্রকাশিত হবে।'
          : 'Submitted! Your hotspot is queued as Unverified until administrator verification.'
      );
      setSsid('');
      setName('');
      setAddress('');
      setConnectionInstructions('');
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Submission failed']);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || user.isGuest) {
      onRequireSignIn();
      return;
    }
    const target = hotspots.find((h) => h.id === selectedReportHotspotId);
    if (!target) {
      setErrors(['Please select a valid hotspot.']);
      return;
    }
    if (reportDetails.trim().length < 5) {
      setErrors([
        lang === 'bn'
          ? 'অনুগ্রহ করে কমপক্ষে ৫ অক্ষরের বিবরণ লিখুন।'
          : 'Please provide at least 5 characters of details.',
      ]);
      return;
    }

    setSubmitting(true);
    setErrors([]);
    try {
      await submitHotspotReport(target, reportType, reportDetails, suggestedHours);
      setSuccessMsg(
        lang === 'bn'
          ? 'রিপোর্ট সফলভাবে জমা হয়েছে। অ্যাডমিন দল এটি পর্যালোচনা করবে।'
          : 'Report submitted successfully for administrator review.'
      );
      setReportDetails('');
      setSuggestedHours('');
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Report failed']);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t(lang, 'back')}</span>
      </button>

      {mode === 'add_hotspot' ? (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-2.5">
            <PlusCircle className="w-5 h-5 text-emerald-600" />
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {t(lang, 'addHotspot')}
            </h1>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'কখনোই ব্যক্তিগত বা অননুমোদিত ওয়াইফাই পাসওয়ার্ড জমা দেবেন না। কেবলমাত্র বৈধ পাবলিক হটস্পট যুক্ত করুন।'
              : 'Never submit private Wi-Fi passwords. Only submit legitimate public or authorized visitor Wi-Fi locations.'}
          </p>

          {successMsg && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errors.length > 0 && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 space-y-1">
              {errors.map((err, i) => (
                <div key={i}>{err}</div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="add-ssid" className="text-xs font-semibold">
                Network SSID *
              </label>
              <input
                id="add-ssid"
                required
                value={ssid}
                onChange={(e) => setSsid(e.target.value)}
                placeholder="e.g. Sylhet_Public_WiFi"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="add-provider" className="text-xs font-semibold">
                {t(lang, 'provider')} *
              </label>
              <input
                id="add-provider"
                required
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="e.g. City Corporation / Library"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="add-name" className="text-xs font-semibold">
                Hotspot Name (English) *
              </label>
              <input
                id="add-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Central Library Reading Zone"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="add-name-bn" className="text-xs font-semibold">
                হটস্পটের নাম (বাংলা — ঐচ্ছিক)
              </label>
              <input
                id="add-name-bn"
                value={nameBn}
                onChange={(e) => setNameBn(e.target.value)}
                placeholder="যেমন: কেন্দ্রীয় গ্রন্থাগার পাঠকক্ষ"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="add-district" className="text-xs font-semibold">
                {lang === 'bn' ? 'জেলা (৬৪ জেলা)' : 'District (64 Districts)'} *
              </label>
              <select
                id="add-district"
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {BANGLADESH_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {lang === 'bn' ? `${d.nameBn} (${d.name})` : d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="add-upazila" className="text-xs font-semibold">
                {lang === 'bn' ? 'উপজেলা / থানা *' : 'Upazila / Area *'}
              </label>
              <input
                id="add-upazila"
                required
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                placeholder="e.g. Kotwali"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="add-address" className="text-xs font-semibold">
                {lang === 'bn' ? 'সম্পূর্ণ ঠিকানা *' : 'Full Address *'}
              </label>
              <input
                id="add-address"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Road, landmark, postcode"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="add-lat" className="text-xs font-semibold">
                Latitude (20.0 – 27.0) *
              </label>
              <input
                id="add-lat"
                type="number"
                step="0.0001"
                required
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-tabular"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="add-lng" className="text-xs font-semibold">
                Longitude (87.5 – 93.0) *
              </label>
              <input
                id="add-lng"
                type="number"
                step="0.0001"
                required
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-tabular"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="add-category" className="text-xs font-semibold">
                {lang === 'bn' ? 'বিভাগ *' : 'Category *'}
              </label>
              <select
                id="add-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as HotspotCategory)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {HOTSPOT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'bn' ? c.labelBn : c.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="add-security" className="text-xs font-semibold">
                {lang === 'bn' ? 'নিরাপত্তা ধরন *' : 'Network Security Type *'}
              </label>
              <select
                id="add-security"
                value={securityType}
                onChange={(e) => setSecurityType(e.target.value as SecurityType)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="open">{t(lang, 'openNetwork')}</option>
                <option value="captive_portal">{t(lang, 'captivePortal')}</option>
                <option value="wpa2_authorized">{t(lang, 'wpa2Authorized')}</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="add-hours" className="text-xs font-semibold">
                {t(lang, 'operatingHours')} *
              </label>
              <input
                id="add-hours"
                required
                value={operatingHours}
                onChange={(e) => setOperatingHours(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="flex items-center gap-2 pt-6">
              <input
                id="add-isfree"
                type="checkbox"
                checked={isFree}
                onChange={(e) => setIsFree(e.target.checked)}
                className="w-4 h-4 accent-emerald-600"
              />
              <label htmlFor="add-isfree" className="text-sm font-medium">
                {lang === 'bn' ? 'সম্পূর্ণ বিনামূল্যে (Free Public Wi-Fi)' : 'Free Public Access'}
              </label>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="add-instructions" className="text-xs font-semibold">
                {t(lang, 'connectionInstructions')} *
              </label>
              <textarea
                id="add-instructions"
                required
                rows={3}
                value={connectionInstructions}
                onChange={(e) => setConnectionInstructions(e.target.value)}
                placeholder="Explain how legitimate visitors sign in or receive access (do NOT write private passwords)."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
          >
            {submitting
              ? t(lang, 'loading')
              : lang === 'bn'
              ? 'পর্যালোচনার জন্য জমা দিন'
              : 'Submit for Verification'}
          </button>
        </form>
      ) : (
        <form
          onSubmit={handleReportSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-2.5">
            <Flag className="w-5 h-5 text-rose-600" />
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {t(lang, 'reportIssue')}
            </h1>
          </div>

          {successMsg && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errors.length > 0 && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 space-y-1">
              {errors.map((err, i) => (
                <div key={i}>{err}</div>
              ))}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="report-hotspot" className="text-xs font-semibold">
                {lang === 'bn' ? 'হটস্পট নির্বাচন করুন' : 'Select Hotspot'}
              </label>
              <select
                id="report-hotspot"
                value={selectedReportHotspotId}
                onChange={(e) => setSelectedReportHotspotId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {hotspots.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.district})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="report-type" className="text-xs font-semibold">
                {lang === 'bn' ? 'সমস্যার ধরন' : 'Issue Type'}
              </label>
              <select
                id="report-type"
                value={reportType}
                onChange={(e) =>
                  setReportType(e.target.value as HotspotReport['reportType'])
                }
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="unavailable">
                  {lang === 'bn' ? 'হটস্পট আর চালু নেই' : 'Hotspot no longer available'}
                </option>
                <option value="incorrect_location">
                  {lang === 'bn' ? 'ভুল অবস্থান / ঠিকানা' : 'Incorrect location'}
                </option>
                <option value="incorrect_pricing">
                  {lang === 'bn' ? 'ভুল ফ্রি/পেইড তথ্য' : 'Incorrect free/paid info'}
                </option>
                <option value="update_hours">
                  {lang === 'bn' ? 'খোলার সময় হালনাগাদ প্রস্তাব' : 'Suggest updated operating hours'}
                </option>
                <option value="abuse">
                  {lang === 'bn' ? 'ভুয়া বা ক্ষতিকর তালিকা (Abuse)' : 'Fake / malicious listing'}
                </option>
              </select>
            </div>

            {reportType === 'update_hours' && (
              <div className="space-y-1">
                <label htmlFor="report-hours" className="text-xs font-semibold">
                  {lang === 'bn' ? 'সঠিক খোলার সময়' : 'Suggested Operating Hours'}
                </label>
                <input
                  id="report-hours"
                  value={suggestedHours}
                  onChange={(e) => setSuggestedHours(e.target.value)}
                  placeholder="e.g. 09:00 AM - 06:00 PM"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="report-details" className="text-xs font-semibold">
                {lang === 'bn' ? 'বিস্তারিত বিবরণ *' : 'Details *'}
              </label>
              <textarea
                id="report-details"
                required
                rows={4}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'কী সমস্যা দেখেছেন তা বিস্তারিত লিখুন...'
                    : 'Describe what you observed at this location...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
          >
            {submitting
              ? t(lang, 'loading')
              : lang === 'bn'
              ? 'রিপোর্ট জমা দিন'
              : 'Submit Report'}
          </button>
        </form>
      )}
    </div>
  );
}
