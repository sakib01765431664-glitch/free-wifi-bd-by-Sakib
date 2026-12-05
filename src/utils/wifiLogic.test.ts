import test from 'node:test';
import assert from 'node:assert/strict';
import {
  haversineDistanceKm,
  formatDistance,
  signalDbmToQuality,
  matchScannedWithDatabase,
  filterHotspots,
  validateHotspotInput,
  detectDuplicateHotspot,
  generateSafeDocId,
} from './wifiLogic';
import { INITIAL_PUBLIC_HOTSPOTS } from '../data/verifiedPublicHotspots';
import { BANGLADESH_DISTRICTS } from '../data/bangladeshDistricts';
import type { ScannedWifiNetwork } from '../types/wifi';

test('includes all 64 districts of Bangladesh', () => {
  assert.equal(BANGLADESH_DISTRICTS.length, 64);
  const uniqueNames = new Set(BANGLADESH_DISTRICTS.map((d) => d.name));
  assert.equal(uniqueNames.size, 64);
});

test('haversineDistanceKm computes realistic Dhaka distance', () => {
  // Kamalapur to Dhaka University TSC is roughly ~3.1 km
  const km = haversineDistanceKm(23.7322, 90.4263, 23.7329, 90.3956);
  assert.ok(km > 2.5 && km < 4.0, `Expected ~3.1km, got ${km}`);
});

test('formatDistance formats meters and kilometers in bn and en', () => {
  assert.equal(formatDistance(0.45, 'en'), '450 m');
  assert.equal(formatDistance(0.45, 'bn'), '450 মিটার');
  assert.equal(formatDistance(3.4, 'en'), '3.4 km');
});

test('signalDbmToQuality maps dBm thresholds accurately', () => {
  assert.equal(signalDbmToQuality(-48).bars, 4);
  assert.equal(signalDbmToQuality(-62).bars, 3);
  assert.equal(signalDbmToQuality(-72).bars, 2);
  assert.equal(signalDbmToQuality(-88).bars, 1);
});

test('matchScannedWithDatabase matches verified SSIDs without assuming unknown open networks are free', () => {
  const scanned: ScannedWifiNetwork[] = [
    {
      ssid: 'HSIA_Free_WiFi',
      bssid: '00:11:22:33:44:55',
      levelDbm: -58,
      frequencyMhz: 5180,
      capabilities: '[ESS]',
      isOpen: true,
      timestampMs: Date.now(),
    },
    {
      ssid: 'Random_Open_Router',
      bssid: 'aa:bb:cc:dd:ee:ff',
      levelDbm: -70,
      frequencyMhz: 2412,
      capabilities: '[ESS]',
      isOpen: true,
      timestampMs: Date.now(),
    },
  ];

  const matched = matchScannedWithDatabase(scanned, INITIAL_PUBLIC_HOTSPOTS);
  assert.equal(matched[0].matchedHotspot?.id, 'hsia_dhaka_terminal');
  assert.equal(matched[1].matchedHotspot, undefined);
});

test('filterHotspots filters by district, category, and sorts by distance', () => {
  const dhakaLoc = { lat: 23.733, lng: 90.396 };
  const results = filterHotspots(
    INITIAL_PUBLIC_HOTSPOTS,
    {
      query: '',
      district: 'Dhaka',
      category: 'all',
      verificationStatus: 'verified',
      freeOnly: true,
    },
    dhakaLoc
  );
  assert.ok(results.length >= 3);
  assert.equal(results[0].id, 'du_tsc_campus_dhaka');
  assert.ok(results.every((r) => r.district === 'Dhaka' && r.verificationStatus === 'verified'));
});

test('validateHotspotInput enforces Bangladesh coordinate bounds and field lengths', () => {
  const validResult = validateHotspotInput({
    ssid: 'Sylhet_Library_WiFi',
    name: 'Sylhet Central Public Library',
    district: 'Sylhet',
    upazila: 'Sylhet Sadar',
    address: 'Zindabazar, Sylhet 3100',
    latitude: 24.8949,
    longitude: 91.8687,
    provider: 'Public Library Department',
    category: 'library',
    isFree: true,
    securityType: 'captive_portal',
    connectionInstructions: 'Request daily visitor voucher at front desk.',
    operatingHours: '09:00 AM - 07:00 PM',
  });
  assert.equal(validResult.valid, true);

  const outOfBounds = validateHotspotInput({
    ssid: 'Outside_BD',
    name: 'Outside Coordinates',
    district: 'Dhaka',
    upazila: 'Sadar',
    address: 'Invalid address',
    latitude: 51.5074,
    longitude: -0.1278,
    provider: 'Test',
    category: 'library',
    isFree: true,
    securityType: 'open',
    connectionInstructions: 'Test instructions',
    operatingHours: '24 Hours',
  });
  assert.equal(outOfBounds.valid, false);
  assert.ok(outOfBounds.errors.some((e) => e.includes('Latitude')));
});

test('detectDuplicateHotspot flags close duplicate SSIDs', () => {
  const dup = detectDuplicateHotspot(
    {
      ssid: 'HSIA_Free_WiFi',
      name: 'Airport Duplicate',
      district: 'Dhaka',
      latitude: 23.8434,
      longitude: 90.3979,
    },
    INITIAL_PUBLIC_HOTSPOTS
  );
  assert.equal(dup?.id, 'hsia_dhaka_terminal');
});

test('generateSafeDocId produces Firestore rule compliant IDs', () => {
  const id = generateSafeDocId('hs!@#');
  assert.match(id, /^[a-zA-Z0-9_-]+$/);
});
