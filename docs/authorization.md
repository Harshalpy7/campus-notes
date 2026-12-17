# CampusNotes — Authorization & Security Architecture

## 1. Defense-in-Depth Principle

Frontend route guards (`ProtectedRoute`, `RoleRoute`) and conditional UI controls improve user experience, **but provide zero security guarantees**. Every API endpoint enforces authorization independently on the server before performing any read, write, file upload, or deletion.

---

## 2. Role-Based Access Control (RBAC)

Middleware: `authorizeRoles(...allowedRoles)`
- Must always run **after** `authenticate`.
- Verifies `allowedRoles.includes(req.user.role)`.
- Rejects with `403 Forbidden` (`code: 'FORBIDDEN_ROLE'`) if the user's role is not permitted.

| Capability | ADMIN | TEACHER | STUDENT |
|---|:---:|:---:|:---:|
| Manage Users (Students/Teachers) | Yes | No | No |
| Manage Subjects | Yes | No | No |
| Assign Teachers / Students to Subjects | Yes | No | No |
| View System Stats | Yes | No | No |
| View All Notes / Delete Any Note | Yes | No | No |
| View Assigned Subjects | — | Yes (own) | Yes (own) |
| Upload / Edit / Delete Notes | No | Yes (assigned subject + own note) | No |
| Search / Filter / Download Notes | — | — | Yes (assigned subjects only) |
| Receive & Mark Notifications Read | No | No | Yes (own notifications only) |

---

## 3. Resource-Level Ownership & Assignment Guards

RBAC alone is insufficient because a `TEACHER` must not upload to another teacher's subject, and a `STUDENT` must not view or download notes from a subject they are not enrolled in.

### 3.1 Teacher Subject Upload & Management Guard
1. **Create Note (`POST /api/v1/teacher/notes`)**:
   - Check `Subject.findOne({ _id: subjectId, isActive: true })`.
   - Check `TeacherSubject.exists({ teacher: req.user._id, subject: subjectId, isActive: true })`.
   - If false -> reject with `403 Forbidden` (`FORBIDDEN_SUBJECT_ASSIGNMENT`) **before uploading any file to Cloudinary**.
2. **Edit / Delete Note (`PATCH|DELETE /api/v1/teacher/notes/:noteId`)**:
   - Fetch `Note` by `noteId`. If missing -> `404`.
   - Verify `note.uploadedBy.equals(req.user._id)`.
   - Verify `TeacherSubject.exists({ teacher: req.user._id, subject: note.subject, isActive: true })` (revoking a teacher's assignment immediately revokes edit/delete access too).

### 3.2 Student Subject & Note Access Guard
1. **Subject Detail (`GET /api/v1/student/subjects/:subjectId`)**:
   - Check `StudentSubject.exists({ student: req.user._id, subject: subjectId, isActive: true })`.
   - If false -> `403 Forbidden` (`FORBIDDEN_SUBJECT_ACCESS`).
2. **Cross-Subject Notes Search (`GET /api/v1/student/notes`)**:
   - Query `StudentSubject.find({ student: req.user._id, isActive: true }).distinct('subject')`.
   - Restrict `Note.find({ subject: { $in: assignedSubjectIds }, ...filters })`.
   - If `query.subjectId` is supplied and not in `assignedSubjectIds` -> `403 Forbidden`.
3. **Note Details & Download (`GET /api/v1/student/notes/:noteId`, `POST /api/v1/student/notes/:noteId/download`)**:
   - Fetch `Note` by `noteId`. If missing -> `404`.
   - Verify `StudentSubject.exists({ student: req.user._id, subject: note.subject, isActive: true })`.
   - If false -> `403 Forbidden`.

### 3.3 Notification Ownership Guard
- `PATCH /api/v1/student/notifications/:notificationId/read`:
  - Query `{ _id: notificationId, recipient: req.user._id }`.
  - If notification exists for another student -> `403 Forbidden` (or `404` if not found).

---

## 4. Upload & File Security

1. **Multer Memory Storage**: Avoids writing untrusted temp files to server disk.
2. **Size Limit**: Enforced by Multer (`limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 }`, default `15 MB`).
3. **Extension + MIME Allowlist**:
   - `.pdf` -> `application/pdf`
   - `.doc` -> `application/msword`
   - `.docx` -> `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
   - `.ppt` -> `application/vnd.ms-powerpoint`
   - `.pptx` -> `application/vnd.openxmlformats-officedocument.presentationml.presentation`
4. **Magic-Byte / Signature Check**: Verify file header bytes (e.g., `%PDF-` for PDF, `PK\x03\x04` for DOCX/PPTX ZIP containers, OLE2 header `D0 CF 11 E0` for legacy DOC/PPT) before uploading to Cloudinary to defeat simple extension/MIME spoofing.
5. **Pre-Upload Authorization Order**: Note that multipart form parsing (`Multer`) runs before `req.body.subjectId` is available, so **Multer memory buffer only holds <= 15 MB temporarily**, then `validate` + `TeacherSubject` check run **before** any Cloudinary upload occurs. If unauthorized, the buffer is discarded immediately without touching Cloudinary.

---

## 5. HTTP & Secret Security

- `helmet()` enabled for secure HTTP headers.
- `cors({ origin: env.CLIENT_ORIGIN, credentials: true })` blocks unauthorized cross-origin requests.
- `express.json({ limit: '1mb' })` prevents oversized JSON DoS payloads.
- All secrets read from `server/src/config/env.js` (validated at startup; fails fast if required secrets are missing in non-test environments).
- Centralized error handler never leaks stack traces or raw Mongo/Cloudinary secrets when `NODE_ENV === 'production'`.
