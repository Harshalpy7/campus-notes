# CampusNotes — Development Roadmap

**Total Phases**: 11  
**Total Tasks**: 47  
**Execution Rule**: Implement strictly **one task at a time**, test and verify it against the acceptance criteria, update status here, and wait for approval before starting the next task.

---

## Phase 1: Project Initialization (4 Tasks)
- [x] **Task 1.1**: Initialize monorepo root (`package.json`, `.gitignore`, `README.md`), folder skeleton, ESLint configs, `.env.example` files, Express backend foundation (`GET /api/v1/health`), and React + Vite frontend foundation
- [ ] **Task 1.2**: Configure backend testing (Vitest + Supertest) with automated `/api/v1/health` tests
- [ ] **Task 1.3**: Configure frontend Tailwind CSS, shadcn/ui (`tailwind.config.js`, `components.json`, base UI primitives), and Vitest
- [ ] **Task 1.4**: Implement shared infrastructure: backend `ApiError`, `ApiResponse`, `asyncHandler`, centralized `errorHandler`, and frontend Axios client (`client/src/lib/api.js`) + toast provider

## Phase 2: Database and Configuration (4 Tasks)
- [x] **Task 2.1**: Implement backend environment validator (`server/src/config/env.js`), MongoDB Atlas connection (`config/db.js`), `helmet`, and strict `cors` configuration
- [x] **Task 2.2**: Implement Mongoose models `User` and `Subject` with schema validations and indexes
- [x] **Task 2.3**: Implement Mongoose models `TeacherSubject`, `StudentSubject`, `Note`, and `Notification` with compound unique indexes and schema unit tests
- [ ] **Task 2.4**: Create idempotent seed script (`server/src/utils/seed.js`) for initial Admin and development sample teachers/students/subjects

## Phase 3: Authentication and Authorization (5 Tasks)
- [ ] **Task 3.1**: Implement backend auth service, Zod validators, controller, and routes (`POST /auth/login`, `GET /auth/me`, `PATCH /auth/change-password`, `POST /auth/logout`) using `bcrypt` + JWT
- [ ] **Task 3.2**: Implement `authenticate`, `authorizeRoles`, and resource guards (`requireTeacherAssignedToSubject`, `requireStudentAssignedToSubject`, `requireNoteOwnership`)
- [ ] **Task 3.3**: Write Vitest + Supertest tests for auth endpoints and middleware guards (`401` / `403` / `200`)
- [ ] **Task 3.4**: Implement frontend `AuthContext`, `authService`, Zod login schema, and `LoginPage`
- [ ] **Task 3.5**: Implement frontend `AppRouter`, `ProtectedRoute`, `RoleRoute`, and responsive `DashboardLayout` shell (sidebar, topbar, mobile drawer, user menu)

## Phase 4: Admin Functionality (6 Tasks)
- [ ] **Task 4.1**: Implement Admin system statistics endpoint (`GET /api/v1/admin/stats`) + Supertest tests
- [ ] **Task 4.2**: Implement Admin user management API (CRUD for Students & Teachers with search, filters, pagination, bcrypt hashing) + Supertest tests
- [ ] **Task 4.3**: Implement Admin subject management API & assignment APIs (`TeacherSubject` & `StudentSubject` single/batch assign & remove) + Supertest tests
- [ ] **Task 4.4**: Implement Admin note moderation API (`GET /api/v1/admin/notes`, `DELETE /api/v1/admin/notes/:noteId`) + Supertest tests
- [ ] **Task 4.5**: Build reusable UI primitives (`StatCard`, `DataTable`, `ConfirmDialog`, `EmptyState`, `ErrorState`, `PageHeader`) and Admin Dashboard page
- [ ] **Task 4.6**: Build Admin Students, Teachers, Subjects, Assignments, and Notes Moderation pages + browser verification

## Phase 5: Teacher Functionality (4 Tasks)
- [ ] **Task 5.1**: Implement Teacher backend APIs (`GET /teacher/dashboard`, `GET /teacher/subjects`, `GET /teacher/notes`) with download telemetry + Supertest tests
- [ ] **Task 5.2**: Build Teacher Dashboard UI (assigned subjects, total uploaded notes, recent notes, download statistics)
- [ ] **Task 5.3**: Build Teacher Assigned Subjects page & Upload History table UI
- [ ] **Task 5.4**: Verify Teacher endpoints, UI states, and authorization checks in Vitest and Antigravity browser

## Phase 6: Student Functionality (4 Tasks)
- [ ] **Task 6.1**: Implement Student backend APIs (`GET /student/dashboard`, `GET /student/subjects`, `GET /student/subjects/:subjectId`, `GET /student/notes`) enforcing `StudentSubject` enrollment + tests
- [ ] **Task 6.2**: Build Student Dashboard UI (assigned subjects, recent notes, recently added material)
- [ ] **Task 6.3**: Build Student Subjects list & Subject Detail page (subject name, code, teacher name, search bar, unit filter, notes list)
- [ ] **Task 6.4**: Build Student Note Detail modal & cross-subject Notes search/filter page UI + browser verification

## Phase 7: Notes and File Management (5 Tasks)
- [ ] **Task 7.1**: Configure Cloudinary SDK (`config/cloudinary.js`) and Multer upload middleware (extension, MIME, magic-byte validation, 15 MB limit) + unit tests
- [ ] **Task 7.2**: Implement Teacher note upload (`POST /teacher/notes`), edit (`PATCH /teacher/notes/:noteId`), and delete (`DELETE /teacher/notes/:noteId`) with Cloudinary storage & `TeacherSubject` guard + Supertest tests
- [ ] **Task 7.3**: Implement Student note download endpoint (`POST /student/notes/:noteId/download`) with `StudentSubject` check and atomic `downloadCount` increment + tests
- [ ] **Task 7.4**: Build `UploadNoteModal`, `EditNoteModal`, `FileBadge`, and `NoteCard` frontend components with Zod validation & upload states
- [ ] **Task 7.5**: Integrate upload/edit/delete in Teacher UI and download flow in Student UI + full browser verification

## Phase 8: Notifications (4 Tasks)
- [ ] **Task 8.1**: Implement Notification fan-out service (creating `Notification` records for enrolled students on new note upload, plus cleanup on note deletion)
- [ ] **Task 8.2**: Implement Student notification endpoints (`GET /student/notifications`, `PATCH /student/notifications/:id/read`, `PATCH /student/notifications/read-all`) with ownership check + Supertest tests
- [ ] **Task 8.3**: Build `NotificationBell`, `NotificationPopover`, and `NotificationsPage` frontend components
- [ ] **Task 8.4**: Integrate unread notifications into Student Dashboard & topbar + end-to-end verification

## Phase 9: UI/UX Refinement (4 Tasks)
- [ ] **Task 9.1**: Polish visual hierarchy, typography, spacing, and Framer Motion transitions (with reduced-motion support)
- [ ] **Task 9.2**: Audit and standardize skeleton loaders, empty states, error retry states, toast feedback, and confirmation dialogs across all pages
- [ ] **Task 9.3**: Perform full responsive pass across Desktop (`1280px`), Tablet (`768px`), and Mobile (`390px`) in Antigravity browser
- [ ] **Task 9.4**: Accessibility and form validation polish (ARIA attributes, keyboard focus management, Zod error clarity)

## Phase 10: Testing and Security (4 Tasks)
- [ ] **Task 10.1**: Expand Supertest suite to cover complete authorization & negative security test matrix (`docs/testing.md`)
- [ ] **Task 10.2**: Add frontend Vitest + React Testing Library unit/component tests for schemas, formatters, route guards, and note components
- [ ] **Task 10.3**: Perform security audit (no leaked secrets, strict CORS/helmet, bcrypt/JWT hygiene, file upload abuse checks, `.env` git exclusion)
- [ ] **Task 10.4**: Execute full end-to-end multi-role browser test (Admin -> Teacher -> Student) inspecting console, network requests, and responsive behavior

## Phase 11: Deployment (3 Tasks)
- [ ] **Task 11.1**: Finalize production build scripts, `.env.example` templates, and `README.md` setup/deployment guide
- [ ] **Task 11.2**: Verify clean production client build (`client/dist`) and production Express boot (`NODE_ENV=production`)
- [ ] **Task 11.3**: Complete pre-deployment verification checklist in `docs/deployment.md`
