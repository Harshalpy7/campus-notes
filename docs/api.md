# CampusNotes — REST API Specification

Base URL: `/api/v1`

All endpoints return JSON (except multipart file upload requests and optional redirect/stream download responses). Protected routes require `Authorization: Bearer <token>`.

---

## 1. System & Health

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Returns service health, uptime, and DB connection state (`200 OK` / `503 Service Unavailable`) |

---

## 2. Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/login` | Public | Authenticate email + password; returns `{ token, user }` |
| `GET` | `/auth/me` | Authenticated | Return current authenticated user profile |
| `PATCH` | `/auth/change-password` | Authenticated | Verify `currentPassword` and update password hash |
| `POST` | `/auth/logout` | Authenticated | Client-side token discard acknowledgment (stateless JWT) |

---

## 3. Admin Endpoints (`/api/v1/admin`)

All endpoints require `authenticate` + `authorizeRoles('ADMIN')`.

### 3.1 Dashboard & Statistics
| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/admin/stats` | — | Total students, total teachers, total subjects, total notes, recent uploads, activity breakdown (uploads by subject, uploads last 7/30 days) |

### 3.2 User Management (Students & Teachers)
| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/admin/users` | `?role=STUDENT\|TEACHER&search=&isActive=&department=&semester=&page=1&limit=20` | Paginated list of users |
| `POST` | `/admin/users` | `{ name, email, password, role, department, enrollmentId?, semester? }` | Create a student or teacher (bcrypt hashes password) |
| `GET` | `/admin/users/:userId` | — | Get user details + assigned subjects |
| `PATCH` | `/admin/users/:userId` | `{ name?, email?, department?, enrollmentId?, semester?, isActive?, password? }` | Update user profile or active status |
| `DELETE` | `/admin/users/:userId` | — | Delete/deactivate user and clean up assignments |

### 3.3 Subject Management
| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/admin/subjects` | `?search=&department=&semester=&isActive=&page=1&limit=20` | Paginated list of subjects with teacher/student/note counts |
| `POST` | `/admin/subjects` | `{ code, name, department, semester, description?, totalUnits? }` | Create a new subject |
| `GET` | `/admin/subjects/:subjectId` | — | Get subject details, assigned teachers, enrolled students |
| `PATCH` | `/admin/subjects/:subjectId` | `{ code?, name?, department?, semester?, description?, totalUnits?, isActive? }` | Update subject details |
| `DELETE` | `/admin/subjects/:subjectId` | — | Delete subject (blocked if notes exist unless `?force=true` or archived) |

### 3.4 Subject Assignments
| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/admin/assignments/teachers` | `?subjectId=&teacherId=` | List teacher-subject assignments |
| `POST` | `/admin/assignments/teachers` | `{ teacherId, subjectId }` | Assign a teacher to a subject |
| `DELETE` | `/admin/assignments/teachers/:assignmentId` | — | Unassign teacher from subject |
| `GET` | `/admin/assignments/students` | `?subjectId=&studentId=` | List student-subject enrollments |
| `POST` | `/admin/assignments/students` | `{ subjectId, studentIds: string[] }` | Enroll one or multiple students in a subject (idempotent bulk assign) |
| `DELETE` | `/admin/assignments/students/:assignmentId` | — | Unenroll student from subject |

### 3.5 Note Moderation
| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/admin/notes` | `?subjectId=&teacherId=&fileType=&search=&page=1&limit=20` | View all uploaded notes across system |
| `DELETE` | `/admin/notes/:noteId` | — | Delete inappropriate note (Cloudinary asset + DB + notifications) |

---

## 4. Teacher Endpoints (`/api/v1/teacher`)

All endpoints require `authenticate` + `authorizeRoles('TEACHER')`.

| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/teacher/dashboard` | — | Assigned subjects count, total uploaded notes, total downloads, recent uploaded notes, download stats per subject/note |
| `GET` | `/teacher/subjects` | — | List only subjects assigned to current teacher (with note counts) |
| `GET` | `/teacher/notes` | `?subjectId=&unit=&search=&page=1&limit=20` | Upload history of current teacher |
| `POST` | `/teacher/notes` | `multipart/form-data`: `subjectId`, `unit`, `title`, `description`, `file` | Verify teacher is assigned to `subjectId`, validate file, upload to Cloudinary, create `Note`, fan-out `Notification` to enrolled students |
| `PATCH` | `/teacher/notes/:noteId` | `multipart/form-data` or JSON: `title?`, `description?`, `unit?`, `file?` | Verify teacher owns note & is assigned to note's subject; update metadata and optionally replace Cloudinary file |
| `DELETE` | `/teacher/notes/:noteId` | — | Verify teacher owns note & is assigned to note's subject; delete Cloudinary file, `Note`, and related `Notification`s |

---

## 5. Student Endpoints (`/api/v1/student`)

All endpoints require `authenticate` + `authorizeRoles('STUDENT')`.

### 5.1 Dashboard & Subjects
| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/student/dashboard` | — | Assigned subjects, recent notes, recently added material, unread notification count & latest notifications |
| `GET` | `/student/subjects` | `?search=` | List only subjects assigned to current student (with teacher names & note counts) |
| `GET` | `/student/subjects/:subjectId` | `?unit=&search=&page=1&limit=20` | Verify student enrollment in `subjectId`; return subject info, teacher(s), and filtered notes list |

### 5.2 Notes & Downloads
| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/student/notes` | `?subjectId=&unit=&fileType=&search=&page=1&limit=20` | Search/filter notes across student's assigned subjects only |
| `GET` | `/student/notes/:noteId` | — | Verify student enrollment in `note.subject`; return full note details |
| `POST` | `/student/notes/:noteId/download` | — | Verify student enrollment in `note.subject`, increment `downloadCount`, return `{ downloadUrl, originalFileName, fileType }` |

### 5.3 Notifications
| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/student/notifications` | `?unreadOnly=true\|false&page=1&limit=20` | List notifications for current student + `unreadCount` |
| `PATCH` | `/student/notifications/:notificationId/read` | — | Verify `notification.recipient === req.user._id`; mark as read |
| `PATCH` | `/student/notifications/read-all` | — | Mark all unread notifications for current student as read |

---

## 6. Standard HTTP Status Codes

| Code | Usage |
|---|---|
| `200` | Successful read, update, or action |
| `201` | Resource created (`User`, `Subject`, `Assignment`, `Note`) |
| `400` | Validation error, malformed ObjectId, unsupported file type, or file too large |
| `401` | Missing, expired, or invalid JWT, or inactive account |
| `403` | Authenticated user lacks required role or subject assignment/ownership |
| `404` | Resource not found |
| `409` | Duplicate unique key (email, subject code, duplicate assignment) |
| `500` | Unexpected server/external service error |
