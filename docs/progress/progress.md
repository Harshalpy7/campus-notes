# CampusNotes — Development Progress

## Phase 1: Project Initialization — Foundation Complete
- **Status**: Verified (Task 1.1 complete; Tasks 1.2–1.4 testing/UI framework setup queued as needed)
- **Deliverables**:
  - Monorepo root (`package.json`, `.gitignore`, `README.md`, `AGENTS.md`, `docs/`)
  - Express backend foundation (`server/src/app.js`, `server/src/server.js`, `GET /api/v1/health`, ESLint, `.env.example`)
  - React + Vite frontend foundation (`client/src/App.jsx`, ESLint, `.env.example`)

## Phase 2: Database Design and Models — Complete
- **Status**: Complete & Verified (`vitest`: 9/9 passing, `eslint`: 0 errors, `vite build`: passing)
- **Deliverables**:
  - Zod environment validator (`server/src/config/env.js`)
  - Mongoose connection manager (`server/src/config/db.js`) with placeholder detection, health telemetry (`getDbStatus()`), and clean disconnect
  - Mongoose models (`server/src/models/`):
    - `User` (`ADMIN`, `TEACHER`, `STUDENT` roles, `passwordHash` hidden by `select: false`, sparse unique `enrollmentId`, unique lowercase `email`, timestamps)
    - `Subject` (`code` unique uppercase, `name`, `department`, `semester`, `description`, `totalUnits`, `createdBy` ref, text index, timestamps)
    - `TeacherSubject` (`teacher` + `subject` refs, `assignedBy` ref, compound unique `{ teacher, subject }`, timestamps)
    - `StudentSubject` (`student` + `subject` refs, `assignedBy` ref, compound unique `{ student, subject }`, timestamps)
    - `Note` (`title`, `description`, `subject`, `uploadedBy`, `unit`, `topic`, Cloudinary metadata, `fileType`, `mimeType`, `fileSize`, `downloadCount`, indexes, timestamps)
    - `Notification` (`recipient`, `subject`, `note`, `triggeredBy`, `type`, `title`, `message`, `isRead`, `readAt`, indexes, timestamps)
  - Vitest + `mongodb-memory-server` test suite (`server/tests/phase2.models.test.js`) covering connection, creation, validation, `.populate()` references, unique constraints, and invalid data rejection.
- **Next**: Phase 3 (Authentication and Authorization) — awaiting approval.
