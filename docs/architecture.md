# CampusNotes — System Architecture

## 1. High-Level Architecture

CampusNotes follows a decoupled client–server web architecture organized inside a single monorepo:

```text
+--------------------------+        HTTPS / REST (JSON + Multipart)        +-------------------------------+
|   React + Vite Client    | <-------------------------------------------> |   Express.js REST API Server  |
|  (Tailwind, shadcn/ui,   |     JWT Bearer Auth + Zod Validation          |  (Middleware, Services, Zod)  |
|   Router, Axios, Motion) |                                               +---------------+---------------+
+--------------------------+                                                       |       |
                                                                                   |       |
                                                      Mongoose ODM                 |       | Cloudinary SDK
                                                                                   v       v
                                                                       +----------------+ +-------------------+
                                                                       | MongoDB Atlas  | |    Cloudinary     |
                                                                       |  (Metadata &   | | (Binary Files:    |
                                                                       |   Relations)   | |  PDF/DOC/PPT)     |
                                                                       +----------------+ +-------------------+
```

---

## 2. Monorepo Folder Structure

```text
/
├── client/
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── components.json
│   ├── .env.example
│   └── src/
│       ├── assets/             # Static images, logos, illustrations
│       ├── components/         # Reusable UI & domain components
│       │   ├── ui/             # shadcn/ui primitives (Button, Card, Dialog, Table, etc.)
│       │   ├── common/         # EmptyState, ErrorState, ConfirmDialog, StatCard, PageHeader
│       │   ├── notes/          # NoteCard, NoteDetailModal, UploadNoteModal, FileBadge
│       │   ├── subjects/       # SubjectCard, UnitFilter, SubjectHeader
│       │   └── notifications/  # NotificationBell, NotificationPopover, NotificationItem
│       ├── context/            # AuthContext (user session, token, role)
│       ├── hooks/              # Custom hooks (useAuth, useDebounce, useNotifications, etc.)
│       ├── layouts/            # AuthLayout, DashboardLayout (Sidebar + Topbar)
│       ├── lib/                # Axios instance, cn() utility, constants
│       ├── pages/              # Route views grouped by role/domain
│       │   ├── auth/           # LoginPage
│       │   ├── admin/          # AdminDashboard, UsersPage, SubjectsPage, AssignmentsPage, AdminNotesPage
│       │   ├── teacher/        # TeacherDashboard, TeacherSubjectsPage, TeacherNotesPage
│       │   ├── student/        # StudentDashboard, StudentSubjectsPage, SubjectDetailPage, NotificationsPage
│       │   └── shared/         # ProfilePage, NotFoundPage, UnauthorizedPage
│       ├── routes/             # AppRouter, ProtectedRoute, RoleRoute
│       ├── schemas/            # Zod schemas for client-side form validation
│       ├── services/           # API client wrappers (authService, adminService, teacherService, studentService)
│       ├── utils/              # Formatters (file size, date, role labels)
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── vitest.config.js
│   └── src/
│       ├── config/             # env.js, db.js, cloudinary.js, cors.js
│       ├── controllers/        # HTTP request/response handlers
│       ├── middleware/         # auth, roleGuard, assignmentGuard, upload (Multer), validate, errorHandler
│       ├── models/             # Mongoose schemas: User, Subject, TeacherSubject, StudentSubject, Note, Notification
│       ├── routes/             # Express routers mounted under /api/v1
│       ├── services/           # Business logic, Cloudinary integration, notification fan-out
│       ├── utils/              # ApiError, ApiResponse, asyncHandler, fileValidation, logger
│       ├── validators/         # Zod request schemas for body, params, query
│       ├── app.js              # Express app configuration (exportable for Supertest)
│       └── server.js           # Server bootstrap (DB connection + HTTP listen)
├── docs/                       # Architecture, specs, security, testing, deployment, roadmap
├── .gitignore
├── README.md
├── AGENTS.md
└── package.json                # Root workspace scripts (dev, build, test, lint)
```

---

## 3. Architectural Layers

### 3.1 Frontend Layers (`client/src`)
1. **Routing & Access Control (`routes/`)**: React Router with `ProtectedRoute` (requires authenticated user) and `RoleRoute` (redirects unauthorized roles). Note: UX-only; backend enforces real security.
2. **Layout Shell (`layouts/`)**: `DashboardLayout` renders role-aware collapsible sidebar navigation, responsive mobile drawer, top bar with search/user menu/notification bell, and main content outlet.
3. **State & Data (`context/`, `services/`, `hooks/`)**:
   - `AuthContext` manages JWT token lifecycle, current user profile (`/auth/me`), login, and logout.
   - `services/*` wrap the central `api` Axios instance (with request interceptor attaching `Authorization: Bearer <token>` and response interceptor handling `401` expiry).
4. **Validation (`schemas/`)**: Zod schemas paired with form state to provide immediate inline field errors matching backend constraints.
5. **Presentation (`components/`, `pages/`)**: Design-system primitives (`components/ui`) composed into domain components (`StatCard`, `SubjectCard`, `NoteCard`, `DataTable`, `ConfirmDialog`).

### 3.2 Backend Layers (`server/src`)
1. **App & Config (`app.js`, `config/`)**:
   - Validates required environment variables on startup (`env.js`).
   - Separates `app.js` (Express setup) from `server.js` (DB connection + port bind) so Supertest can test `app` cleanly without port collisions.
2. **Middleware Pipeline**:
   - `helmet()` security headers
   - `cors()` strict origin check
   - `express.json()` & `express.urlencoded()`
   - Route-specific `authenticate` (JWT verification)
   - `authorizeRoles(...roles)` (RBAC check)
   - Resource guards (`requireTeacherAssignedToSubject`, `requireStudentAssignedToSubject`, `requireNoteOwnership`)
   - `uploadNoteFile` (Multer memory storage + MIME/extension/size guard)
   - `validate(zodSchema)` (validates `body`, `params`, `query`)
   - Centralized `notFoundHandler` & `errorHandler`
3. **Controllers (`controllers/`)**: Thin handlers wrapped in `asyncHandler`; extract validated inputs, call services, return standardized `ApiResponse`.
4. **Services (`services/`)**:
   - Encapsulate Mongoose queries, authorization assertions, Cloudinary upload/delete operations, and notification fan-out.
5. **Models (`models/`)**: Normalized Mongoose schemas with strict references and compound indexes.

---

## 4. Key Data Flows

### 4.1 Teacher Note Upload & Notification Fan-Out
1. Teacher submits multipart form (`subjectId`, `unit`, `title`, `description`, `file`) via `UploadNoteModal`.
2. Backend runs:
   `authenticate` -> `authorizeRoles('TEACHER')` -> `uploadNoteFile` (Multer checks extension, MIME type, size <= 15 MB) -> `validate(createNoteSchema)`.
3. Service checks `TeacherSubject.exists({ teacher: user._id, subject: subjectId, isActive: true })`. If false -> throws `403 Forbidden` before touching Cloudinary.
4. Service streams/uploads buffer to Cloudinary (`campusnotes/notes/<subjectId>`).
5. Service persists `Note` document in MongoDB with Cloudinary URL, `publicId`, `fileType`, `fileSize`, `originalFileName`.
6. Notification service queries all active `StudentSubject` records for `subjectId` and bulk-inserts `Notification` documents (`insertMany`) for assigned students.
7. Returns `201 Created` with populated note metadata.

### 4.2 Student Subject Access & Note Download
1. Student navigates to `/student/subjects/:subjectId`.
2. Backend runs `authenticate` -> `authorizeRoles('STUDENT')` -> `StudentSubject.exists({ student: user._id, subject: subjectId, isActive: true })`. If false -> `403 Forbidden`.
3. Backend returns subject details, assigned teachers, and filtered notes (by `unit` and text search `q`).
4. When student clicks **Download** on a note (`GET /api/v1/student/notes/:noteId/download` or `POST .../download`):
   - Backend verifies the note exists and the student is assigned to `note.subject`.
   - Atomically increments `note.downloadCount` (`$inc: { downloadCount: 1 }`).
   - Returns a signed/direct Cloudinary download URL (or streams/redirects with `Content-Disposition: attachment`), ensuring students cannot bypass subject enrollment checks via guessed note IDs.

---

## 5. Error Handling & Response Contract

All API responses follow a consistent envelope:

**Success**:
```json
{
  "success": true,
  "message": "Notes fetched successfully",
  "data": { ... },
  "meta": { "page": 1, "limit": 20, "total": 45 }
}
```

**Error**:
```json
{
  "success": false,
  "message": "You are not assigned to upload notes for this subject",
  "code": "FORBIDDEN_SUBJECT_ACCESS",
  "errors": []
}
```

Operational errors use a custom `ApiError` class (`statusCode`, `code`, `errors`). Unexpected Mongoose `ValidationError`, duplicate key (`11000`), invalid `ObjectId` (`CastError`), Multer file size/type errors, and JWT errors are normalized in `errorHandler.js`.
