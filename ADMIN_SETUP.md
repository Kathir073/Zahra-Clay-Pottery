# ZAHRA — Single-Owner Administrator Setup (`ADMIN_SETUP.md`)

ZAHRA uses a **single-owner authorization model**:
- Exactly **one** Firebase UID is authorized as administrator via the backend environment variable `ADMIN_FIREBASE_UID`.
- No RBAC tables, staff accounts, or public admin registration exist.

## 1. Create the Owner's Firebase Account
1. Open the [Firebase Console](https://console.firebase.google.com) and create a project (e.g. `zahra-pottery`).
2. Enable **Authentication → Sign-in method**:
   - Email/Password
   - Google
   - Email link (passwordless) for customers
3. Create the owner account in **Authentication → Users**.

## 2. Verify the Owner's Email
Send and complete email verification for the owner account. `require_admin` **rejects** unverified emails with HTTP `403`.

## 3. Retrieve the Firebase UID
In **Authentication → Users**, copy the exact **User UID** column value for the owner account.

## 4. Configure `ADMIN_FIREBASE_UID` (Backend Only)
Set in **Render (`zahra-api` → Environment)** and locally in `apps/api/.env`:
```env
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
ADMIN_FIREBASE_UID=your-copied-owner-uid
```
Never expose `ADMIN_FIREBASE_UID` via `NEXT_PUBLIC_*` and never commit credentials to Git.

## 5. Administrator MFA & Free-Tier Note
> **Important Pricing Limitation:** Firebase TOTP/SMS multi-factor authentication requires upgrading to **Firebase Authentication with Identity Platform** (which may require linking a billing account even when usage remains inside the free tier).
> - Do **not** silently disable MFA in production.
> - Before live admin activation, approve either Identity Platform MFA (with budget alerts) or an alternative verified MFA gate.

## 6. Testing Access
- **Authorized owner:** `GET /api/v1/admin/me` with owner Bearer ID token → `200 OK`.
- **Unauthenticated:** `GET /api/v1/admin/me` without token → `401 Unauthorized`.
- **Ordinary customer:** `GET /api/v1/admin/me` with customer token → `403 Forbidden`.
- **Missing `ADMIN_FIREBASE_UID`:** fails closed → `503 Service Unavailable`.

## 7. Revoking Administrator Sessions
Revoke refresh tokens in Firebase Console (**Authentication → Users → Revoke sessions**) or via `firebase_admin.auth.revoke_refresh_tokens(ADMIN_FIREBASE_UID)`. Because `require_admin` calls `verify_firebase_token(..., check_revoked=True)`, revoked sessions are rejected immediately.

## 8. Recovering Administrator Access
1. Use Firebase Console password reset or rotate the owner account.
2. If changing the owner account completely, update `ADMIN_FIREBASE_UID` intentionally in Render Environment and redeploy.
