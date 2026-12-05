import { useState, useEffect, type FormEvent } from 'react';
import {
  ShieldCheck,
  Check,
  X,
  Trash2,
  Database,
  Bell,
  AlertTriangle,
} from 'lucide-react';
import type {
  Hotspot,
  HotspotReport,
  LanguageCode,
  NotificationCategory,
  UserProfile,
} from '../types/wifi';
import {
  adminDeleteHotspot,
  adminPublishNotification,
  adminResolveReport,
  adminUpdateHotspotStatus,
  fetchReports,
  seedBaselineHotspotsToFirestore,
} from '../services/firebaseService';
import { BANGLADESH_DISTRICTS, HOTSPOT_CATEGORIES } from '../data/bangladeshDistricts';

interface AdminDashboardViewProps {
  lang: LanguageCode;
  user: UserProfile | null;
  hotspots: Hotspot[];
  onRefreshHotspots: () => void;
}

export function AdminDashboardView({
  lang,
  user,
  hotspots,
  onRefreshHotspots,
}: AdminDashboardViewProps) {
  const [reports, setReports] = useState<HotspotReport[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifCategory, setNotifCategory] = useState<NotificationCategory>('verified_nearby');
  const [notifDistrict, setNotifDistrict] = useState('Dhaka');

  useEffect(() => {
    if (user?.isAdmin) {
      fetchReports(true).then(setReports);
    }
  }, [user]);

  if (!user?.isAdmin) {
    return (
      <div className="max-w-lg mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Administrator Access Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Only verified administrators authorized in Firestore security rules can approve submissions, manage reports, or publish system alerts.
        </p>
      </div>
    );
  }

  const pendingHotspots = hotspots.filter((h) => h.verificationStatus === 'unverified');
  const verifiedHotspots = hotspots.filter((h) => h.verificationStatus === 'verified');
  const openReports = reports.filter((r) => r.status === 'open');
  const coveredDistricts = new Set(hotspots.map((h) => h.district)).size;

  const handlePublishNotif = async (e: FormEvent) => {
    e.preventDefault();
    if (notifTitle.trim().length < 2 || notifBody.trim().length < 2) return;
    await adminPublishNotification({
      title: notifTitle,
      body: notifBody,
      category: notifCategory,
      district: notifDistrict,
    });
    setNotifTitle('');
    setNotifBody('');
    setStatusMsg('Notification published to Firestore.');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-emerald-600" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {lang === 'bn' ? 'অ্যাডমিনিস্ট্রেটর কনসোল' : 'Administrator Dashboard'}
            </h1>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            const count = await seedBaselineHotspotsToFirestore();
            setStatusMsg(`Synced ${count} baseline public hotspots to Firestore.`);
            onRefreshHotspots();
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <Database className="w-4 h-4" />
          <span>Sync Baseline Hotspots to Firestore</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Hotspots', value: hotspots.length },
          { label: 'Verified Active', value: verifiedHotspots.length },
          { label: 'Pending Approval', value: pendingHotspots.length },
          { label: 'District Coverage', value: `${coveredDistricts} / 64` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4"
          >
            <div className="text-xs text-slate-500">{kpi.label}</div>
            <div className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-slate-100 mt-1">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Hotspot Moderation Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Hotspot Verification Queue & Directory Management
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2.5 pr-3">Name / SSID</th>
                <th className="py-2.5 px-3">District</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {hotspots.map((hs) => (
                <tr key={hs.id}>
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{hs.name}</div>
                    <div className="text-slate-500 font-mono-tabular">{hs.ssid}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{hs.district}</td>
                  <td className="py-3 px-3 font-medium">{hs.verificationStatus}</td>
                  <td className="py-3 pl-3 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminUpdateHotspotStatus(hs.id, 'verified');
                        setStatusMsg(`Verified ${hs.name}`);
                        onRefreshHotspots();
                      }}
                      aria-label={`Verify ${hs.name}`}
                      className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminUpdateHotspotStatus(hs.id, 'temporarily_unavailable');
                        setStatusMsg(`Marked ${hs.name} temporarily unavailable`);
                        onRefreshHotspots();
                      }}
                      aria-label={`Mark unavailable ${hs.name}`}
                      className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminDeleteHotspot(hs.id);
                        setStatusMsg(`Deleted ${hs.name}`);
                        onRefreshHotspots();
                      }}
                      aria-label={`Delete ${hs.name}`}
                      className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* User Reports */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Community Reports & Complaints ({openReports.length} open)
        </h2>
        {reports.length === 0 ? (
          <p className="text-xs text-slate-500">No reports submitted yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {reports.map((rep) => (
              <div key={rep.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {rep.hotspotName} · {rep.reportType} ({rep.status})
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{rep.details}</p>
                </div>
                {rep.status === 'open' && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminResolveReport(rep.id, 'resolved');
                        setReports((prev) =>
                          prev.map((r) => (r.id === rep.id ? { ...r, status: 'resolved' } : r))
                        );
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminResolveReport(rep.id, 'dismissed');
                        setReports((prev) =>
                          prev.map((r) => (r.id === rep.id ? { ...r, status: 'dismissed' } : r))
                        );
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Publish Notification & Districts/Categories Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handlePublishNotif}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Bell className="w-4 h-4 text-emerald-600" />
            <span>Publish Notification Alert</span>
          </div>
          <input
            required
            value={notifTitle}
            onChange={(e) => setNotifTitle(e.target.value)}
            placeholder="Alert title"
            className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <textarea
            required
            rows={2}
            value={notifBody}
            onChange={(e) => setNotifBody(e.target.value)}
            placeholder="Alert message"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={notifCategory}
              onChange={(e) => setNotifCategory(e.target.value as NotificationCategory)}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            >
              <option value="verified_nearby">Verified Nearby</option>
              <option value="area_update">Area Update</option>
              <option value="availability">Availability</option>
              <option value="security_warning">Security Warning</option>
            </select>
            <select
              value={notifDistrict}
              onChange={(e) => setNotifDistrict(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            >
              {BANGLADESH_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
          >
            Publish Alert
          </button>
        </form>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Active Taxonomy Registry
          </h2>
          <p className="text-xs text-slate-500">
            64 Official Districts across 8 Divisions · {HOTSPOT_CATEGORIES.length} Public Hotspot Categories
          </p>
          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
            {HOTSPOT_CATEGORIES.map((c) => c.labelEn).join(' · ')}
          </div>
        </section>
      </div>
    </div>
  );
}
