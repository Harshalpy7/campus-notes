# CampusNotes — Testing & Verification Strategy

## 1. Testing Pyramid

1. **Unit Tests (Vitest)**:
   - Backend utilities (`fileValidation`, `ApiError`, `formatters`, Zod validators).
   - Frontend utilities & schemas (`formatFileSize`, Zod form schemas).
2. **Backend Integration & Authorization Tests (Vitest + Supertest)**:
   - Exercise Express `app` end-to-end against an isolated MongoDB test database (e.g., `mongodb-memory-server` or dedicated test URI) with Cloudinary service mocked for deterministic fast runs.
   - Verify every endpoint for:
     - `200`/`201` happy paths
     - `400` invalid payloads, malformed ObjectIds, unsupported file types, oversized files (> 15 MB)
     - `401` missing/invalid/expired JWT
     - `403` role mismatch and resource-level unauthorized access (unassigned teacher upload, unassigned student subject/note read/download, cross-student notification read)
     - `404` non-existent resources
     - `409` duplicate email / subject code / duplicate assignment
3. **Frontend Component Tests (Vitest + React Testing Library)**:
   - Critical reusable components (`UploadNoteModal` validation, `SubjectCard`, `NoteCard`, `ProtectedRoute`, `RoleRoute`).
4. **Live Browser & E2E Verification (Antigravity Browser)**:
   - Mandatory after every UI task and before final milestone completion.

---

## 2. Authorization Security Test Matrix (Must Pass)

| Scenario | Expected HTTP Status |
|---|---|
| Unauthenticated request to any `/admin`, `/teacher`, `/student`, or `/auth/me` route | `401` |
| `STUDENT` calls `POST /admin/users` or `GET /admin/stats` | `403` |
| `TEACHER` calls `POST /admin/subjects` | `403` |
| `TEACHER` uploads note to a subject NOT assigned in `TeacherSubject` | `403` (and Cloudinary NOT called) |
| `TEACHER` edits/deletes another teacher's note | `403` |
| `TEACHER` edits/deletes own note after their `TeacherSubject` assignment is removed | `403` |
| `STUDENT` opens `/student/subjects/:subjectId` when not enrolled in `StudentSubject` | `403` |
| `STUDENT` downloads `/student/notes/:noteId/download` belonging to an unassigned subject | `403` |
| `STUDENT` marks another student's notification as read | `403` or `404` |
| Upload `.exe` / `.js` / `.zip` or spoofed MIME file | `400` |
| Upload file larger than `MAX_FILE_SIZE_MB` (15 MB) | `400` |

---

## 3. Per-Task Verification Checklist

Before marking any task complete in `docs/roadmap.md`:
1. Run `npm.cmd test` (relevant backend/frontend Vitest suites) and ensure 100% pass with zero skipped assertions.
2. Run build check (`npm.cmd run build` in `client/` for frontend changes) to catch TypeScript/JSX/import issues.
3. For backend/full-stack tasks: start server, verify `/api/v1/health` and new endpoints directly.
4. For UI tasks: launch both backend and frontend, open in Antigravity browser, and verify:
   - Real login flow & role redirect
   - Network tab: expected `200`/`201` responses, proper `401`/`403` handling
   - Console: zero uncaught errors or React warnings
   - Responsive check at Desktop (`1280x800`), Tablet (`768x1024`), and Mobile (`390x844`)
   - Empty, loading, and error states visually verified
   - Capture verification screenshots when helpful
