# Security Specification: Free WiFi Bangladesh

## 1. Data Invariants
1. **No Public Wi-Fi Passwords**: Hotspot documents never contain a `password` or `psk` field.
2. **Community Submissions Must Start Unverified**: Non-admin users creating a `/hotspots/{hotspotId}` document MUST set `verificationStatus == 'unverified'`, `submittedBy == request.auth.uid`, `reportCount == 0`, `ratingCount == 0`, `ratingAvg == 0`, and timestamps equal to `request.time`.
3. **Admin-Only Verification & Moderation**: Only verified admins (`isAdmin()`) can change `verificationStatus` to `verified`, `temporarily_unavailable`, or `rejected`, delete hotspots, resolve reports, or publish system notifications.
4. **PII Isolation**: User documents (`/users/{userId}`) and subcollections (`favorites`, `history`) are readable and writable ONLY by the owning UID (`request.auth.uid == userId`) or an admin.
5. **Immutable Creator & Timestamps**: `submittedBy`, `userId`, and `createdAt` cannot be modified after creation; `updatedAt` must equal `request.time` on updates.
6. **Master Gate on Subcollections**: Reviews under `/hotspots/{hotspotId}/reviews/{reviewId}` verify the parent hotspot exists before allowing creation.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Self-Verification Bypass**: Non-admin creates hotspot with `verificationStatus: "verified"`.
2. **Shadow Password Injection**: User submits hotspot with extra `"password": "secret123"` field (`hasOnly` rejects).
3. **Identity Spoofing on Hotspot**: User A creates hotspot with `submittedBy: "user_B"`.
4. **Client Timestamp Tampering**: User creates hotspot with backdated `createdAt`.
5. **ID Poisoning**: User writes to `/hotspots/${"a".repeat(200)}` (`isValidId` rejects >128 chars or invalid chars).
6. **Unauthorized Hotspot Deletion**: Regular user attempts to delete a verified hotspot.
7. **PII Leak (Get Other User)**: User A attempts `get(/users/user_B)`.
8. **PII Leak (List Users)**: Non-admin attempts `list(/users)`.
9. **Report Status Hijack**: Regular user creates report with `status: "resolved"` or updates own report status to `"resolved"`.
10. **Admin Registry Escalation**: Non-admin attempts to write `/admins/{uid}`.
11. **Unverified Email Admin Spoof**: Token has admin email but `email_verified == false`.
12. **Orphan Review**: User attempts to write review under `/hotspots/non_existent_id/reviews/r1`.
