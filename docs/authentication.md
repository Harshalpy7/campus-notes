# CampusNotes — Authentication Architecture

## 1. Strategy Overview

CampusNotes uses **stateless JWT Bearer authentication** paired with **bcrypt password hashing**.
Users are provisioned by Administrators (no public self-registration so role integrity and institutional enrollment are strictly controlled).

---

## 2. Password Security

- **Hashing Algorithm**: `bcrypt` with cost factor (`BCRYPT_SALT_ROUNDS`, default `12`, minimum `10`).
- **Storage**: Stored in `User.passwordHash` with Mongoose schema option `select: false` so queries never accidentally serialize password hashes.
- **Verification**: `bcrypt.compare(candidatePassword, user.passwordHash)` inside `authService.login`.
- **Password Policy (Zod)**:
  - Minimum 8 characters, maximum 128 characters
  - Must include at least 1 uppercase, 1 lowercase, 1 number (enforced on admin user creation & password change)

---

## 3. JWT Token Design

### 3.1 Payload Claims
```json
{
  "sub": "6761b2f3c8a91a0012ab3456",
  "role": "TEACHER",
  "iat": 1765980000,
  "exp": 1766584800
}
```
- Minimal claims (`sub` = User `_id`, `role`). No sensitive PII or mutable profile fields baked into token beyond `sub` and `role`.
- Signed using `HS256` with `process.env.JWT_SECRET` (minimum 32-character cryptographically random secret).
- Default expiry: `JWT_EXPIRES_IN=7d` (configurable via env).

### 3.2 Transport & Client Storage
- **Transport**: `Authorization: Bearer <token>` header sent by Axios request interceptor.
- **Client Handling**:
  - Token persisted in `localStorage` under a namespaced key (`campusnotes_token`) alongside `AuthContext` hydration via `GET /api/v1/auth/me` on app boot.
  - Because `localStorage` is readable by JS, strict XSS hygiene is enforced: no `dangerouslySetInnerHTML`, React automatic escaping, `helmet` headers, and Zod sanitization.
  - Axios response interceptor detects `401 Unauthorized`, clears stored credentials, resets `AuthContext`, and redirects to `/login`.

---

## 4. Authentication Middleware (`authenticate`)

Execution flow for every protected route:
1. Extract `Authorization` header; verify format `Bearer <token>`. If missing -> `401 UNAUTHORIZED`.
2. Verify signature and expiration with `jwt.verify(token, env.JWT_SECRET)`. If invalid/expired -> `401 INVALID_TOKEN`.
3. Query `User.findById(decoded.sub).select('-passwordHash')`.
4. Confirm user exists and `user.isActive === true`. If not -> `401 ACCOUNT_INACTIVE`.
5. Attach `req.user` to the Express request object and call `next()`.

---

## 5. Login Flow

1. User submits email + password on `/login` (`zod` validates client-side).
2. `POST /api/v1/auth/login` validates payload with `loginSchema`.
3. `authService.login`:
   - Looks up `User.findOne({ email: email.toLowerCase() }).select('+passwordHash')`.
   - Returns generic `401 Invalid email or password` whether email is unknown or password mismatches (prevents user enumeration).
   - Checks `user.isActive` (returns `403 Account has been deactivated` if disabled).
   - Updates `user.lastLoginAt = new Date()`.
   - Generates signed JWT and returns sanitized user DTO (`_id`, `name`, `email`, `role`, `department`, `enrollmentId`, `semester`).
4. Client stores token, populates `AuthContext`, and redirects by role:
   - `ADMIN` -> `/admin/dashboard`
   - `TEACHER` -> `/teacher/dashboard`
   - `STUDENT` -> `/student/dashboard`
