# CampusNotes — Deployment & Environment Guide

## 1. Environment Variables

Never commit `.env` files. Provide `.env.example` templates in `server/` and `client/`.

### 1.1 Backend (`server/.env.example`)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/campusnotes?retryWrites=true&w=majority
JWT_SECRET=replace_with_at_least_32_char_random_secret
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12
CLIENT_ORIGIN=http://localhost:5173
MAX_FILE_SIZE_MB=15
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_FOLDER=campusnotes/notes
```

### 1.2 Frontend (`client/.env.example`)
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_APP_NAME=CampusNotes
```
> **Security Rule**: Only non-secret public configuration may use the `VITE_` prefix. Never place database URIs, JWT secrets, or Cloudinary secrets in `client/`.

---

## 2. External Service Provisioning

### 2.1 MongoDB Atlas
1. Create a dedicated cluster and database (`campusnotes`).
2. Create a least-privilege database user (`readWrite` on `campusnotes` only).
3. Restrict Network Access (IP allowlist to server egress IPs or VPC peering in production).
4. Enable automated backups on Atlas.

### 2.2 Cloudinary
1. Create a dedicated folder (`campusnotes/notes`) for isolation.
2. Use **signed server-side uploads** via the official `cloudinary` Node SDK inside `server/src/services/storageService.js` (never expose `CLOUDINARY_API_SECRET` to the client).
3. Configure `resource_type: 'raw'` (or `'auto'` mapped cleanly per MIME/extension) and store `cloudinaryPublicId` + `cloudinaryResourceType` in MongoDB so deletions cleanly remove orphaned files.

---

## 3. Production Hosting Topology

- **Frontend (`client/`)**: Static SPA build (`npm run build` -> `client/dist/`) hosted on **Vercel** or **Netlify**, configured with SPA fallback rewrite (`/* -> /index.html`) and `VITE_API_BASE_URL` pointing to the production API domain.
- **Backend (`server/`)**: Node.js service hosted on **Render**, **Railway**, or **Fly.io** (`node src/server.js`), with:
  - `NODE_ENV=production`
  - `app.set('trust proxy', 1)` if behind a reverse proxy
  - `CLIENT_ORIGIN` set strictly to the production frontend HTTPS URL
  - Health check probe pointing to `GET /api/v1/health`

---

## 4. Pre-Deployment Checklist

- [ ] All Vitest + Supertest tests passing (`npm test`)
- [ ] Production client build succeeds cleanly (`client/npm run build`)
- [ ] `.env` excluded in `.gitignore` and verified absent from `git status`
- [ ] `JWT_SECRET` rotated to high-entropy production secret
- [ ] Initial Admin account seeded securely via one-time seed script (not hardcoded in app routes)
- [ ] `CLIENT_ORIGIN` updated to production HTTPS origin
- [ ] Health endpoint (`/api/v1/health`) verified post-deploy
