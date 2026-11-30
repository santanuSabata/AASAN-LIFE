# Firestore Security Specification (Phase 0 — Payload-First Security TDD)

## 1. Data Invariants

1. **Default-Deny Safety Net**: Every unspecified path in `/databases/{database}/documents` is strictly denied for both read and write.
2. **CMS Public Read / Admin-Only Write**:
   - `/cms_pages/{pageId}` and `/cms_settings/{settingId}` are readable by visitors only when `isPublic == true` (for list queries) and with validated document IDs (`isValidId`).
   - Only verified administrators (`isAdmin()`, requiring `request.auth.token.email_verified == true` and either the bootstrapped owner email `sabatasantanu@gmail.com` or an existing `/admins/$(request.auth.uid)` record) may create, update, or delete CMS pages or settings.
3. **Strict Schema & Boundary Enforcement**:
   - Every string field has explicit `.size() <= MAX` limits mirroring `firebase-blueprint.json`.
   - `sections` list is bounded (`size() <= 30`) and validated for map structure when non-empty.
   - Shadow/unknown fields are rejected via `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.
4. **Temporal & Identity Integrity**:
   - `updatedAt` MUST equal `request.time` on every create/update.
   - `updatedBy` MUST equal `request.auth.uid`.
   - `pageId` and `settingId` MUST match the document path variable and remain immutable on update.
5. **PII Isolation on `/admins/{uid}`**:
   - Contains administrator email addresses (PII). Non-admin users cannot read other users' admin records (`get` restricted to owner `uid == request.auth.uid` or `isAdmin()`; `list` restricted strictly to `isBootstrappedAdmin()` with `resource.data.role == 'admin'`).
   - Non-admins cannot self-assign admin roles by writing to `/admins/{uid}`.
   - `createdAt` and `createdBy` are immutable after creation.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Category | Target Path | Adversarial Payload / Action | Expected Result |
|---|-----------------|-------------|------------------------------|-----------------|
| 1 | Unauthenticated Write | `/cms_pages/home` | Unauthenticated client creates or updates `home` page | `PERMISSION_DENIED` |
| 2 | Non-Admin Authenticated Write | `/cms_pages/home` | Regular verified Google user (`user@example.com`) updates `home` page | `PERMISSION_DENIED` |
| 3 | Unverified Email Spoofing | `/cms_pages/home` | Auth token has `email: "sabatasantanu@gmail.com"` with `email_verified: false` | `PERMISSION_DENIED` |
| 4 | Self-Assigned Admin Escalation | `/admins/attackerUid` | Regular user attempts to create `/admins/attackerUid` with `{ role: "admin" }` | `PERMISSION_DENIED` |
| 5 | Shadow Field Injection | `/cms_pages/home` | Admin sends valid `CmsPage` payload plus extra ghost field `isVerified: true` | `PERMISSION_DENIED` |
| 6 | Path ID Poisoning | `/cms_pages/../../evil$id!` | Admin attempts create with invalid characters or >64-char ID | `PERMISSION_DENIED` |
| 7 | Identity Spoofing (`updatedBy`) | `/cms_pages/home` | Admin sets `updatedBy: "other-user-uid"` instead of `request.auth.uid` | `PERMISSION_DENIED` |
| 8 | Client Timestamp Forgery | `/cms_pages/home` | Admin sets `updatedAt` to a backdated client timestamp instead of `serverTimestamp()` | `PERMISSION_DENIED` |
| 9 | Value / Size Poisoning | `/cms_settings/site-config` | Admin sends `companyName` of 500 chars (>150 maxLength) or wrong type (`12345`) | `PERMISSION_DENIED` |
| 10 | Unbounded Array Exhaustion | `/cms_pages/home` | Admin sends `sections` array with 35 items (>30 limit) | `PERMISSION_DENIED` |
| 11 | PII Blanket Read on `/admins` | `/admins/otherAdminUid` | Non-admin authenticated user attempts `get` or `list` on `/admins` | `PERMISSION_DENIED` |
| 12 | Immutable Field Mutation | `/cms_pages/home` | Admin attempts to mutate `pageId` from `"home"` to `"about-us"` during update | `PERMISSION_DENIED` |
| 13 | Unauthorized Media Upload | `/cms_media/img_evil` | Non-admin user attempts to upload a media manifest or chunk | `PERMISSION_DENIED` |
| 14 | Orphaned Media Chunk Write | `/cms_media/missing_parent/chunks/chunk_0` | Admin attempts to write a media chunk without an existing parent `/cms_media/missing_parent` document | `PERMISSION_DENIED` |
| 15 | Disallowed MIME Type or Oversized Chunk | `/cms_media/img_xss` | Admin sends `mimeType: "text/html"` or chunk `data` > 750,000 chars | `PERMISSION_DENIED` |
| 16 | Student PII Blanket Read on `/payment_transactions` | `/payment_transactions/pay_abc123` | Unauthenticated or non-admin user attempts `get` or `list` on `/payment_transactions` | `PERMISSION_DENIED` |
| 17 | Unauthorized Payment Forgery | `/payment_transactions/pay_fake001` | Regular user attempts to create a fake `captured` transaction in `/payment_transactions` | `PERMISSION_DENIED` |
| 18 | Invalid Payment Status or Financial Tampering | `/payment_transactions/pay_abc123` | Admin attempts to write `status: "failed"`, negative `amountInr`, or mutate `amountInr`/`razorpayPaymentId` on update | `PERMISSION_DENIED` |

