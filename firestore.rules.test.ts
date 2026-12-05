import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');
const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));

test('firestore.rules enforces global default deny catch-all', () => {
  assert.ok(rulesContent.includes('match /{document=**}'));
  assert.ok(rulesContent.includes('allow read, write: if false;'));
});

test('firestore.rules covers every collection defined in firebase-blueprint.json', () => {
  const paths = Object.keys(blueprint.firestore);
  assert.ok(paths.length >= 6);
  assert.ok(rulesContent.includes('match /hotspots/{hotspotId}'));
  assert.ok(rulesContent.includes('match /reviews/{reviewId}'));
  assert.ok(rulesContent.includes('match /reports/{reportId}'));
  assert.ok(rulesContent.includes('match /users/{userId}'));
  assert.ok(rulesContent.includes('match /favorites/{hotspotId}'));
  assert.ok(rulesContent.includes('match /history/{historyId}'));
  assert.ok(rulesContent.includes('match /admins/{adminId}'));
  assert.ok(rulesContent.includes('match /notifications/{notificationId}'));
});

test('hotspot schema and rules forbid storing Wi-Fi passwords in public records', () => {
  const hotspotProps = Object.keys(blueprint.entities.Hotspot.properties);
  assert.equal(hotspotProps.includes('password'), false);
  assert.equal(hotspotProps.includes('psk'), false);
  assert.ok(rulesContent.includes('data.keys().hasOnly(['));
  assert.equal(rulesContent.includes("'password'"), false);
});

test('firestore.rules enforces non-admin hotspot creation starts unverified with email_verified check', () => {
  assert.ok(rulesContent.includes("incoming().verificationStatus == 'unverified'"));
  assert.ok(rulesContent.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesContent.includes('incoming().createdAt == request.time'));
  assert.ok(rulesContent.includes('incoming().updatedAt == request.time'));
});

test('firestore.rules enforces PII isolation on users collection', () => {
  assert.ok(rulesContent.includes('allow get: if isValidId(userId) && (isOwner(userId) || isAdmin())'));
  assert.ok(rulesContent.includes('allow list: if isAdmin()'));
});
