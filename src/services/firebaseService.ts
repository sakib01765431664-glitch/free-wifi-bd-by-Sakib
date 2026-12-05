import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
  deleteUser,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
  increment,
  type Firestore,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  ConnectionHistoryEntry,
  Hotspot,
  HotspotReport,
  HotspotReview,
  NotificationItem,
  UserProfile,
} from '../types/wifi';
import { INITIAL_NOTIFICATIONS, INITIAL_PUBLIC_HOTSPOTS } from '../data/verifiedPublicHotspots';
import { generateSafeDocId } from '../utils/wifiLogic';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const app: FirebaseApp = initializeApp(firebaseConfig);
export const db: Firestore = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth: Auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'sakib01765431664@gmail.com';

const CACHE_KEYS = {
  HOTSPOTS: 'fwb_cached_hotspots_v1',
  FAVORITES: 'fwb_local_favorites_v1',
  HISTORY: 'fwb_local_history_v1',
  RECENT: 'fwb_local_recent_v1',
  SETTINGS: 'fwb_local_settings_v1',
  NOTIF_PREFS: 'fwb_notif_prefs_v1',
};

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<{
  connected: boolean;
  error?: string;
}> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { connected: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return { connected: false, error: msg };
  }
}

function tsToIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

export function getCachedHotspots(): Hotspot[] {
  try {
    const raw = localStorage.getItem(CACHE_KEYS.HOTSPOTS);
    if (raw) {
      const parsed = JSON.parse(raw) as Hotspot[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_PUBLIC_HOTSPOTS;
}

export function saveCachedHotspots(hotspots: Hotspot[]): void {
  try {
    localStorage.setItem(CACHE_KEYS.HOTSPOTS, JSON.stringify(hotspots));
  } catch {
    // Ignore quota errors
  }
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await ensureUserProfile(result.user);
  return result.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  await ensureUserProfile(result.user);
  return result.user;
}

export async function registerWithEmail(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName: name });
  await ensureUserProfile(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function deleteCurrentAccount(): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await deleteDoc(doc(db, 'users', user.uid));
  } catch {
    // Continue to delete auth record
  }
  await deleteUser(user);
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      return {
        uid: user.uid,
        displayName: d.displayName || user.displayName || 'User',
        email: d.email || user.email || undefined,
        preferredLanguage: d.preferredLanguage === 'en' ? 'en' : 'bn',
        theme: d.theme === 'dark' ? 'dark' : 'light',
        selectedDistrict: d.selectedDistrict || 'Dhaka',
        isAdmin: user.email === ADMIN_EMAIL && user.emailVerified,
      };
    }
    const payload = {
      uid: user.uid,
      displayName: (user.displayName || user.email?.split('@')[0] || 'User').slice(0, 80),
      email: (user.email || '').slice(0, 160),
      preferredLanguage: 'bn',
      theme: 'light',
      selectedDistrict: 'Dhaka',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      uid: user.uid,
      displayName: payload.displayName,
      email: payload.email,
      preferredLanguage: 'bn',
      theme: 'light',
      selectedDistrict: 'Dhaka',
      isAdmin: user.email === ADMIN_EMAIL && user.emailVerified,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchPublicHotspots(isAdminUser = false): Promise<{
  hotspots: Hotspot[];
  fromCache: boolean;
}> {
  const path = 'hotspots';
  try {
    const q = isAdminUser
      ? query(collection(db, path), limit(100))
      : query(
          collection(db, path),
          where('verificationStatus', 'in', ['verified', 'temporarily_unavailable']),
          limit(100)
        );
    const snap = await getDocs(q);
    const remote: Hotspot[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id || d.id,
        ssid: data.ssid,
        name: data.name,
        nameBn: data.nameBn,
        district: data.district,
        upazila: data.upazila,
        address: data.address,
        latitude: Number(data.latitude),
        longitude: Number(data.longitude),
        provider: data.provider,
        category: data.category,
        isFree: Boolean(data.isFree),
        securityType: data.securityType,
        connectionInstructions: data.connectionInstructions,
        operatingHours: data.operatingHours,
        verificationStatus: data.verificationStatus,
        lastVerifiedAt: data.lastVerifiedAt,
        ratingAvg: Number(data.ratingAvg ?? 0),
        ratingCount: Number(data.ratingCount ?? 0),
        reportCount: Number(data.reportCount ?? 0),
        submittedBy: data.submittedBy,
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });

    // Merge curated public baseline with Firestore records (Firestore takes precedence by ID)
    const mergedMap = new Map<string, Hotspot>();
    for (const base of INITIAL_PUBLIC_HOTSPOTS) {
      mergedMap.set(base.id, base);
    }
    for (const r of remote) {
      mergedMap.set(r.id, r);
    }
    const merged = Array.from(mergedMap.values());
    saveCachedHotspots(merged);
    return { hotspots: merged, fromCache: false };
  } catch (err) {
    console.warn('Using cached hotspots due to Firestore read error:', err);
    return { hotspots: getCachedHotspots(), fromCache: true };
  }
}

export async function seedBaselineHotspotsToFirestore(): Promise<number> {
  const user = auth.currentUser;
  if (!user || user.email !== ADMIN_EMAIL || !user.emailVerified) {
    throw new Error('Only verified administrators can seed baseline records.');
  }
  let count = 0;
  for (const h of INITIAL_PUBLIC_HOTSPOTS) {
    const ref = doc(db, 'hotspots', h.id);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...h,
        submittedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count++;
    }
  }
  return count;
}

export async function submitNewHotspot(
  input: Omit<
    Hotspot,
    'id' | 'verificationStatus' | 'submittedBy' | 'createdAt' | 'updatedAt' | 'ratingAvg' | 'ratingCount' | 'reportCount'
  >,
  isAdminUser = false
): Promise<Hotspot> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Verified sign-in is required to submit a new hotspot.');
  }
  const id = generateSafeDocId('hs');
  const status = isAdminUser ? 'verified' : 'unverified';
  const payload = {
    id,
    ssid: input.ssid.trim().slice(0, 64),
    name: input.name.trim().slice(0, 120),
    nameBn: (input.nameBn ?? '').trim().slice(0, 120),
    district: input.district.trim().slice(0, 60),
    upazila: input.upazila.trim().slice(0, 80),
    address: input.address.trim().slice(0, 240),
    latitude: Number(input.latitude),
    longitude: Number(input.longitude),
    provider: input.provider.trim().slice(0, 120),
    category: input.category,
    isFree: Boolean(input.isFree),
    securityType: input.securityType,
    connectionInstructions: input.connectionInstructions.trim().slice(0, 500),
    operatingHours: input.operatingHours.trim().slice(0, 100),
    verificationStatus: status,
    ratingAvg: 0,
    ratingCount: 0,
    reportCount: 0,
    submittedBy: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'hotspots', id), payload);
    return {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Hotspot;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `hotspots/${id}`);
  }
}

export async function adminUpdateHotspotStatus(
  hotspotId: string,
  verificationStatus: Hotspot['verificationStatus']
): Promise<void> {
  try {
    await updateDoc(doc(db, 'hotspots', hotspotId), {
      verificationStatus,
      lastVerifiedAt: new Date().toISOString().slice(0, 10),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `hotspots/${hotspotId}`);
  }
}

export async function adminDeleteHotspot(hotspotId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'hotspots', hotspotId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `hotspots/${hotspotId}`);
  }
}

export async function fetchHotspotReviews(hotspotId: string): Promise<HotspotReview[]> {
  try {
    const q = query(
      collection(db, 'hotspots', hotspotId, 'reviews'),
      where('hotspotId', '==', hotspotId),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id || d.id,
        hotspotId: data.hotspotId,
        userId: data.userId,
        userName: data.userName,
        rating: Number(data.rating),
        comment: data.comment,
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch {
    return [];
  }
}

export async function submitHotspotReview(
  hotspotId: string,
  rating: number,
  comment: string
): Promise<HotspotReview> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Verified sign-in is required to submit a review.');
  }
  const id = generateSafeDocId('rev');
  const userName = (user.displayName || user.email?.split('@')[0] || 'User').slice(0, 80);
  const payload = {
    id,
    hotspotId,
    userId: user.uid,
    userName,
    rating: Math.max(1, Math.min(5, Math.round(rating))),
    comment: comment.trim().slice(0, 400),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'hotspots', hotspotId, 'reviews', id), payload);
    return {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `hotspots/${hotspotId}/reviews/${id}`);
  }
}

export async function submitHotspotReport(
  hotspot: Hotspot,
  reportType: HotspotReport['reportType'],
  details: string,
  suggestedHours?: string
): Promise<HotspotReport> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Verified sign-in is required to submit a report.');
  }
  const id = generateSafeDocId('rep');
  const payload: Record<string, unknown> = {
    id,
    hotspotId: hotspot.id,
    hotspotName: hotspot.name.slice(0, 120),
    userId: user.uid,
    reportType,
    details: details.trim().slice(0, 500),
    status: 'open',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (suggestedHours && suggestedHours.trim().length > 0) {
    payload.suggestedHours = suggestedHours.trim().slice(0, 100);
  }
  try {
    await setDoc(doc(db, 'reports', id), payload);
    return {
      id,
      hotspotId: hotspot.id,
      hotspotName: hotspot.name,
      userId: user.uid,
      reportType,
      details: details.trim(),
      suggestedHours,
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `reports/${id}`);
  }
}

export async function fetchReports(isAdminUser: boolean): Promise<HotspotReport[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const q = isAdminUser
      ? query(collection(db, 'reports'), limit(50))
      : query(collection(db, 'reports'), where('userId', '==', user.uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id || d.id,
        hotspotId: data.hotspotId,
        hotspotName: data.hotspotName,
        userId: data.userId,
        reportType: data.reportType,
        details: data.details,
        suggestedHours: data.suggestedHours,
        status: data.status,
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch {
    return [];
  }
}

export async function adminResolveReport(
  reportId: string,
  status: 'resolved' | 'dismissed'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `reports/${reportId}`);
  }
}

export async function fetchNotifications(): Promise<NotificationItem[]> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('category', 'in', [
        'verified_nearby',
        'area_update',
        'availability',
        'security_warning',
        'connection',
      ]),
      limit(30)
    );
    const snap = await getDocs(q);
    const remote = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id || d.id,
        title: data.title,
        titleBn: data.titleBn,
        body: data.body,
        bodyBn: data.bodyBn,
        category: data.category,
        district: data.district,
        createdAt: tsToIso(data.createdAt),
      };
    });
    return remote.length > 0 ? remote : INITIAL_NOTIFICATIONS;
  } catch {
    return INITIAL_NOTIFICATIONS;
  }
}

export async function adminPublishNotification(
  input: Omit<NotificationItem, 'id' | 'createdAt'>
): Promise<NotificationItem> {
  const id = generateSafeDocId('notif');
  const payload = {
    id,
    title: input.title.trim().slice(0, 120),
    titleBn: (input.titleBn ?? '').trim().slice(0, 120),
    body: input.body.trim().slice(0, 400),
    bodyBn: (input.bodyBn ?? '').trim().slice(0, 400),
    category: input.category,
    district: (input.district ?? '').trim().slice(0, 60),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'notifications', id), payload);
    return {
      ...payload,
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `notifications/${id}`);
  }
}

export async function fetchUserFavorites(): Promise<string[]> {
  const user = auth.currentUser;
  if (user) {
    try {
      const q = query(
        collection(db, 'users', user.uid, 'favorites'),
        where('userId', '==', user.uid),
        limit(100)
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.id);
    } catch {
      // Fallback to local
    }
  }
  try {
    const raw = localStorage.getItem(CACHE_KEYS.FAVORITES);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export async function toggleUserFavorite(
  hotspotId: string,
  currentlyFavorited: boolean
): Promise<string[]> {
  const current = await fetchUserFavorites();
  const next = currentlyFavorited
    ? current.filter((id) => id !== hotspotId)
    : Array.from(new Set([hotspotId, ...current]));
  localStorage.setItem(CACHE_KEYS.FAVORITES, JSON.stringify(next));

  const user = auth.currentUser;
  if (user) {
    const ref = doc(db, 'users', user.uid, 'favorites', hotspotId);
    try {
      if (currentlyFavorited) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, {
          hotspotId,
          userId: user.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/favorites/${hotspotId}`);
    }
  }
  return next;
}

export async function fetchUserHistory(): Promise<ConnectionHistoryEntry[]> {
  const user = auth.currentUser;
  if (user) {
    try {
      const q = query(
        collection(db, 'users', user.uid, 'history'),
        where('userId', '==', user.uid),
        limit(50)
      );
      const snap = await getDocs(q);
      return snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: data.id || d.id,
            userId: data.userId,
            hotspotId: data.hotspotId,
            ssid: data.ssid,
            hotspotName: data.hotspotName,
            district: data.district,
            status: data.status,
            createdAt: tsToIso(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch {
      // fallback
    }
  }
  try {
    const raw = localStorage.getItem(CACHE_KEYS.HISTORY);
    return raw ? (JSON.parse(raw) as ConnectionHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export async function recordConnectionHistory(
  entry: Omit<ConnectionHistoryEntry, 'id' | 'userId' | 'createdAt'>
): Promise<ConnectionHistoryEntry> {
  const user = auth.currentUser;
  const id = generateSafeDocId('hist');
  const fullEntry: ConnectionHistoryEntry = {
    id,
    userId: user?.uid ?? 'guest',
    hotspotId: entry.hotspotId,
    ssid: entry.ssid.slice(0, 64),
    hotspotName: entry.hotspotName.slice(0, 120),
    district: entry.district,
    status: entry.status,
    createdAt: new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(CACHE_KEYS.HISTORY);
    const list = raw ? (JSON.parse(raw) as ConnectionHistoryEntry[]) : [];
    localStorage.setItem(CACHE_KEYS.HISTORY, JSON.stringify([fullEntry, ...list].slice(0, 50)));
  } catch {
    // Ignore storage error
  }

  if (user) {
    try {
      await setDoc(doc(db, 'users', user.uid, 'history', id), {
        id,
        userId: user.uid,
        hotspotId: entry.hotspotId ?? '',
        ssid: fullEntry.ssid,
        hotspotName: fullEntry.hotspotName,
        district: entry.district ?? '',
        status: entry.status,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Don't block UX on non-critical history logging
    }
  }
  return fullEntry;
}

export function saveUserPreferencesLocal(prefs: {
  language: 'bn' | 'en';
  theme: 'light' | 'dark';
  selectedDistrict: string;
}): void {
  try {
    localStorage.setItem(CACHE_KEYS.SETTINGS, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadUserPreferencesLocal(): {
  language: 'bn' | 'en';
  theme: 'light' | 'dark';
  selectedDistrict: string;
} {
  try {
    const raw = localStorage.getItem(CACHE_KEYS.SETTINGS);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        language: p.language === 'en' ? 'en' : 'bn',
        theme: p.theme === 'dark' ? 'dark' : 'light',
        selectedDistrict: typeof p.selectedDistrict === 'string' ? p.selectedDistrict : 'all',
      };
    }
  } catch {
    // ignore
  }
  return { language: 'bn', theme: 'light', selectedDistrict: 'all' };
}

// Re-export increment for optional admin counters
export { increment };
