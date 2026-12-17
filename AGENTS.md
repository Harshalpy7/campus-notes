# AGENTS.md — CampusNotes Development Rules

This file defines the permanent engineering, architecture, security, testing, and workflow rules for **CampusNotes** (Teacher–Student Notes Management System). Every contributor and AI agent working on this repository must follow these rules without exception.

---

## 1. Project Identity & Core Principles

- **Project**: CampusNotes — College-level Teacher–Student Notes Management System.
- **Standard**: Production-grade educational SaaS quality — clean architecture, strict backend authorization, reusable UI components, and verified behavior at every step.
- **No Uncontrolled Execution**: Never build multiple phases or unapproved future tasks in one batch. Work strictly **one task at a time** from `docs/roadmap.md`.

---

## 2. Tech Stack Contract

- **Frontend (`client/`)**: React, Vite, Tailwind CSS, shadcn/ui, React Router, Axios, Lucide React, Framer Motion, Zod.
- **Backend (`server/`)**: Node.js, Express.js, Mongoose (MongoDB Atlas), JWT (`jsonwebtoken`), `bcrypt`, Multer, Cloudinary SDK, Zod (or Express validation paired with Zod schemas), `helmet`, `cors`.
- **Testing**: Vitest, Supertest, React Testing Library (where applicable), and Antigravity Browser verification for UI tasks.

---

## 3. Repository Structure Rules

Maintain the strict monorepo structure:

```text
/
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── hooks/
│       ├── services/
│       ├── context/
│       ├── routes/
│       ├── schemas/
│       ├── utils/
│       ├── lib/
│       └── assets/
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── validators/
│       ├── utils/
│       └── server.js
├── docs/
├── .gitignore
├── README.md
├── AGENTS.md
└── package.json
```

- Keep business logic in `server/src/services/`, HTTP handling in `server/src/controllers/`, schema validation in `server/src/validators/`, and Mongoose definitions in `server/src/models/`.
- Keep API calls encapsulated in `client/src/services/`, reusable UI in `client/src/components/`, page views in `client/src/pages/`, and validation schemas in `client/src/schemas/`.
- Do not duplicate UI blocks across Admin/Teacher/Student pages; build shared primitives and composable domain components.

---

## 4. Phase & Task Execution Rule

1. Always check `docs/roadmap.md` to identify the current active task.
2. Implement **only one task** at a time.
3. After implementing the task:
   - Run relevant automated tests (`vitest`, `supertest`, lint/build checks).
   - Start the relevant server/client and verify live behavior (backend endpoints, frontend UI, browser console, network requests, responsive viewports, and authorization rules as applicable).
   - Fix all issues before marking the task complete.
   - Update `docs/roadmap.md` (and any affected docs) to record completion.
4. Wait for explicit user approval before moving to the next task or phase unless explicitly instructed otherwise.

---

## 5. Security & Authorization Rules (Non-Negotiable)

- **Zero Trust on Client**: Frontend route guards and hidden buttons are UX conveniences only. Every protected action MUST enforce authentication and authorization on the backend.
- **Role & Assignment Enforcement**:
  - `ADMIN` can manage users, subjects, teacher-subject assignments, student-subject assignments, view all notes, delete inappropriate notes, and view system statistics.
  - `TEACHER` can view only assigned subjects, upload notes **only** to subjects where an active `TeacherSubject` mapping exists for that teacher, and edit/delete **only** their own notes on assigned subjects.
  - `STUDENT` can view/search/filter/download notes **only** for subjects where an active `StudentSubject` mapping exists for that student, and access/update **only** their own notifications.
- **Passwords**: Hash with `bcrypt` (cost factor >= 10). Never store plaintext passwords. Never return `passwordHash` in any API response or log.
- **Secrets**: Store MongoDB URI, JWT secret, Cloudinary credentials, and API keys exclusively in `.env` files (ignored by git). Maintain `.env.example` with placeholder keys only. Never expose server secrets in `client/` or `VITE_*` variables.
- **Input & File Validation**:
  - Validate all request params, query strings, and JSON bodies on the backend before hitting controllers/services.
  - Validate uploaded files by extension, MIME type, and size limit (`Multer` + server-side validation) before uploading to Cloudinary.
  - Supported file types: `PDF`, `DOC`, `DOCX`, `PPT`, `PPTX` (max 15 MB default, configurable via env).
- **HTTP Hardening**:
  - Configure strict CORS using `CLIENT_ORIGIN` from environment variables.
  - Use centralized error-handling middleware that strips stack traces in production.

---

## 6. Database & File Storage Rules

- Use Mongoose models (`User`, `Subject`, `TeacherSubject`, `StudentSubject`, `Note`, `Notification`) with `ObjectId` references and proper indexes.
- Avoid unnecessary data duplication across collections; populate referenced fields when needed.
- Store uploaded binaries in **Cloudinary** only. Store only metadata (`fileUrl`, `cloudinaryPublicId`, `fileType`, `fileSize`, `originalFileName`, `resourceType`) in MongoDB `Note` documents.
- When deleting a `Note`, remove the corresponding asset from Cloudinary as well as the MongoDB document (with graceful logging if the remote asset is already missing).

---

## 7. Testing & Verification Rules

- Every backend feature must include automated tests (Vitest + Supertest) covering:
  - Happy path
  - Validation errors (`400`)
  - Unauthenticated access (`401`)
  - Unauthorized role or unassigned subject access (`403`)
- Every UI feature must be verified in a real browser (Antigravity browser):
  - Check desktop, tablet, and mobile layouts
  - Confirm zero uncaught console errors and zero unexpected failed network requests
  - Inspect loading skeletons, empty states, error states, and toast feedback
- On Windows PowerShell environments where `npm.ps1` script execution is restricted, invoke `npm.cmd` / `npx.cmd` instead.

---

## 8. Git & Documentation Rules

- **Never** delete branches, force push, or reset the repository (`git reset --hard`) without explicit user permission.
- Create clean, logical commits only after a task/milestone is verified and tested.
- Keep `docs/` synchronized whenever architecture, schemas, endpoints, or roadmap status change.
- Preserve existing unrelated comments and documentation.
