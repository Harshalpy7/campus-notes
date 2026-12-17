# CampusNotes — System Requirements

## 1. Project Overview

**CampusNotes** is a college-level educational SaaS web application designed for structured academic resource management. Administrators manage users (students and teachers), academic subjects, and enrollments/assignments. Teachers upload, organize, and manage unit-wise lecture notes for their assigned subjects. Students browse their enrolled subjects, search and filter notes by unit or keyword, view note details, download study materials, and receive real-time/in-app notifications when new notes are published.

---

## 2. User Roles & Functional Requirements

### 2.1 Admin (`ADMIN`)
- **Authentication**: Secure login via email and password; persistent session via JWT.
- **Dashboard**:
  - View aggregate metrics: total students, total teachers, total subjects, total notes.
  - View recent note uploads across the system.
  - View basic activity statistics (e.g., uploads over time, top subjects by notes/downloads, active user distribution).
- **Student Management**:
  - Create, list, search, filter (active/inactive, department/semester), edit, and deactivate/delete student accounts.
- **Teacher Management**:
  - Create, list, search, filter, edit, and deactivate/delete teacher accounts.
- **Subject Management**:
  - Create, list, search, edit, and archive/delete subjects (subject code, name, department, semester/credits, description, units).
- **Subject Assignments**:
  - Assign one or more teachers to a subject (`TeacherSubject`) and remove assignments.
  - Assign/enroll students into subjects (`StudentSubject`) individually or in batches, and remove enrollments.
- **Content Moderation**:
  - View all notes across all subjects with filtering by subject, teacher, file type, or search query.
  - Delete inappropriate or outdated notes (removing both DB record and Cloudinary file).

### 2.2 Teacher (`TEACHER`)
- **Authentication**: Secure login; role-restricted access.
- **Dashboard**:
  - View assigned subjects.
  - View total uploaded notes count.
  - View recent uploaded notes.
  - View download statistics (total downloads, per-note and per-subject breakdown).
- **Assigned Subjects**:
  - View only subjects assigned to the authenticated teacher.
- **Note Upload & Management**:
  - Upload a new note by selecting: assigned subject, unit (e.g., Unit 1–5 or subject units), title, description, and file (`PDF`, `DOC`, `DOCX`, `PPT`, `PPTX`).
  - Backend strictly verifies teacher assignment to the selected subject before accepting the upload.
  - Edit note metadata (title, description, unit) or replace attached file for own notes on assigned subjects.
  - Delete own notes (removes Cloudinary file and database entry).
  - View upload history with download counts per note.

### 2.3 Student (`STUDENT`)
- **Authentication**: Secure login; role-restricted access.
- **Dashboard**:
  - View assigned subjects.
  - View recent notes across enrolled subjects.
  - View recently added material highlight feed.
  - View unread notifications badge and list.
- **Subject Page**:
  - Open an assigned subject to view:
    - Subject name, subject code, and assigned teacher name(s)
    - Search bar (matches note title/description)
    - Unit filter (All Units, Unit 1..N)
    - Notes list displaying: Title, Unit, Teacher, Upload date, File type, File size, and Download button
- **Note Details & Download**:
  - Open a note detail drawer/modal or page to view full description, metadata, and download action.
  - Triggering download records download telemetry (`downloadCount` increment) and serves/redirects securely to the file.
- **Notifications**:
  - Automatically receive notifications when a teacher uploads a note to an assigned subject.
  - Mark individual notifications or all notifications as read.

---

## 3. Non-Functional Requirements

### 3.1 Security
- Passwords hashed with `bcrypt` (minimum 10 salt rounds); plaintext passwords never stored or logged.
- Stateless JWT authentication with secure middleware verification.
- Strict backend RBAC + resource-level ownership/assignment authorization on every endpoint.
- Strict validation of all request payloads (Zod) and uploaded files (extension, MIME type, max file size <= 15 MB).
- CORS configured to allow only trusted frontend origin(s).
- HTTP security headers via `helmet` and centralized error handling.
- All credentials (`MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_*`) stored in `.env` and excluded from version control and client builds.

### 3.2 File Storage & Supported Formats
- Binary files stored exclusively in Cloudinary (`campusnotes/notes/<subjectId>/...`).
- Supported extensions & MIME types:
  - `.pdf` (`application/pdf`)
  - `.doc` (`application/msword`)
  - `.docx` (`application/vnd.openxmlformats-officedocument.wordprocessingml.document`)
  - `.ppt` (`application/vnd.ms-powerpoint`)
  - `.pptx` (`application/vnd.openxmlformats-officedocument.presentationml.presentation`)
- Maximum file size: `15 MB` per upload (configurable via `MAX_FILE_SIZE_MB`).

### 3.3 UI/UX & Responsiveness
- Modern educational SaaS aesthetic with crisp typography, clear visual hierarchy, and consistent spacing.
- Full responsiveness across Desktop (`>= 1024px`), Tablet (`768px–1023px`), and Mobile (`< 768px`).
- Accessible interactive elements (keyboard navigation, ARIA labels, focus rings, semantic contrast).
- Explicit UI states for every data view: skeleton loaders, empty states, error states with retry, confirmation dialogs for destructive actions, and toast notifications.

### 3.4 Quality & Maintainability
- Modular monorepo separating `client/` and `server/`.
- Automated test suite (Vitest + Supertest) covering authentication, authorization boundaries, validation, and core flows.
- Browser verification for every UI milestone.
