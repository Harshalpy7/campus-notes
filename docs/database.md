# CampusNotes — Database Design (MongoDB & Mongoose)

## 1. Design Principles

- **Normalized Relational References**: Core entities (`User`, `Subject`, `Note`, `Notification`) and many-to-many assignments (`TeacherSubject`, `StudentSubject`) are modeled as separate collections linked via `ObjectId` references.
- **No Unnecessary Duplication**: Subject names, teacher names, and student details are never duplicated inside `Note` or `Notification` documents (except lightweight notification display metadata where immutable snapshot context is helpful, or populated directly via `Subject` and `Note` references).
- **Integrity via Compound Unique Indexes**: Prevent duplicate teacher-subject or student-subject assignments at the database level.
- **Query Performance**: Indexes align with the primary query paths (assigned subjects by user, notes by subject + unit + creation date, unread notifications by recipient).

---

## 2. Entity-Relationship Overview

```text
User (ADMIN | TEACHER | STUDENT)
  ├──< TeacherSubject >── Subject
  ├──< StudentSubject >── Subject
  ├──< Note (uploadedBy -> User, subject -> Subject)
  └──< Notification (recipient -> User, subject -> Subject, note -> Note)
```

---

## 3. Collection Schemas

### 3.1 `User` (`users`)
Stores all accounts across Admin, Teacher, and Student roles.

| Field | Type | Constraints / Default | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated | Primary key |
| `name` | `String` | Required, trim, min 2, max 100 | Full display name |
| `email` | `String` | Required, unique, lowercase, trim | Login identifier |
| `passwordHash` | `String` | Required, `select: false` | bcrypt hash (never returned by default) |
| `role` | `String` | Enum `['ADMIN', 'TEACHER', 'STUDENT']`, required | RBAC role |
| `department` | `String` | Optional, trim, max 100 | e.g., Computer Science |
| `enrollmentId` | `String` | Optional, trim, sparse unique | Roll no. / Employee ID |
| `semester` | `Number` | Optional, min 1, max 12 | Applicable to students |
| `isActive` | `Boolean` | Default `true` | Soft disable without breaking references |
| `lastLoginAt` | `Date` | Optional | Updated on login |
| `createdAt` | `Date` | Mongoose `timestamps` | |
| `updatedAt` | `Date` | Mongoose `timestamps` | |

**Indexes**:
- `{ email: 1 }` (unique)
- `{ enrollmentId: 1 }` (unique, sparse)
- `{ role: 1, isActive: 1 }`

---

### 3.2 `Subject` (`subjects`)
Represents an academic course/subject offered by the college.

| Field | Type | Constraints / Default | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated | Primary key |
| `code` | `String` | Required, unique, uppercase, trim, max 20 | e.g., `CS301` |
| `name` | `String` | Required, trim, max 150 | e.g., `Database Management Systems` |
| `department` | `String` | Required, trim, max 100 | e.g., `Computer Science` |
| `semester` | `Number` | Required, min 1, max 12 | Academic semester |
| `description` | `String` | Optional, trim, max 1000 | Course overview |
| `totalUnits` | `Number` | Default `5`, min 1, max 12 | Controls unit options (Unit 1..N) |
| `isActive` | `Boolean` | Default `true` | Archive support |
| `createdBy` | `ObjectId` | Ref `'User'`, required | Admin who created subject |
| `createdAt` | `Date` | Mongoose `timestamps` | |
| `updatedAt` | `Date` | Mongoose `timestamps` | |

**Indexes**:
- `{ code: 1 }` (unique)
- `{ department: 1, semester: 1 }`
- `{ name: 'text', code: 'text' }`

---

### 3.3 `TeacherSubject` (`teachersubjects`)
Join collection mapping teachers to subjects they are authorized to teach and upload notes to.

| Field | Type | Constraints / Default | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated | Primary key |
| `teacher` | `ObjectId` | Ref `'User'`, required | Must have role `TEACHER` |
| `subject` | `ObjectId` | Ref `'Subject'`, required | |
| `assignedBy` | `ObjectId` | Ref `'User'`, required | Admin who created assignment |
| `isActive` | `Boolean` | Default `true` | Allows revoking access safely |
| `createdAt` | `Date` | Mongoose `timestamps` | |
| `updatedAt` | `Date` | Mongoose `timestamps` | |

**Indexes**:
- `{ teacher: 1, subject: 1 }` (unique)
- `{ subject: 1, isActive: 1 }`

---

### 3.4 `StudentSubject` (`studentsubjects`)
Join collection mapping students to subjects they are enrolled in and allowed to access.

| Field | Type | Constraints / Default | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated | Primary key |
| `_student` (`student`) | `ObjectId` | Ref `'User'`, required | Must have role `STUDENT` |
| `subject` | `ObjectId` | Ref `'Subject'`, required | |
| `assignedBy` | `ObjectId` | Ref `'User'`, required | Admin who enrolled student |
| `isActive` | `Boolean` | Default `true` | |
| `createdAt` | `Date` | Mongoose `timestamps` | |
| `updatedAt` | `Date` | Mongoose `timestamps` | |

*(Field name in schema: `student`, `subject`, `assignedBy`, `isActive`.)*

**Indexes**:
- `{ student: 1, subject: 1 }` (unique)
- `{ subject: 1, isActive: 1 }`

---

### 3.5 `Note` (`notes`)
Stores academic note metadata and Cloudinary asset references.

| Field | Type | Constraints / Default | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated | Primary key |
| `title` | `String` | Required, trim, min 3, max 200 | Note title |
| `description` | `String` | Optional, trim, max 2000 | Summary/topics covered |
| `subject` | `ObjectId` | Ref `'Subject'`, required | Parent subject |
| `uploadedBy` | `ObjectId` | Ref `'User'`, required | Teacher who uploaded |
| `unit` | `Number` | Required, min 1, max 12 | Unit number (e.g. `1` = Unit 1) |
| `topic` | `String` | Optional, trim, max 150 | Optional sub-topic label |
| `fileUrl` | `String` | Required | Cloudinary `secure_url` |
| `cloudinaryPublicId` | `String` | Required | Used for deletion/replacement |
| `cloudinaryResourceType` | `String` | Enum `['raw', 'image', 'auto']`, default `'raw'` | Needed by Cloudinary `destroy()` |
| `originalFileName` | `String` | Required, trim | Original uploaded filename |
| `fileType` | `String` | Enum `['PDF', 'DOC', 'DOCX', 'PPT', 'PPTX']`, required | Normalized file badge |
| `mimeType` | `String` | Required | Validated MIME type |
| `fileSize` | `Number` | Required, min 1 | Size in bytes |
| `downloadCount` | `Number` | Default `0`, min 0 | Incremented on download |
| `createdAt` | `Date` | Mongoose `timestamps` | Upload timestamp |
| `updatedAt` | `Date` | Mongoose `timestamps` | Last edit timestamp |

**Indexes**:
- `{ subject: 1, unit: 1, createdAt: -1 }`
- `{ uploadedBy: 1, createdAt: -1 }`
- `{ title: 'text', description: 'text', topic: 'text' }`

---

### 3.6 `Notification` (`notifications`)
Stores per-student notifications triggered when a teacher uploads a note to an assigned subject.

| Field | Type | Constraints / Default | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated | Primary key |
| `recipient` | `ObjectId` | Ref `'User'`, required | Assigned student |
| `subject` | `ObjectId` | Ref `'Subject'`, required | Subject of the new note |
| `note` | `ObjectId` | Ref `'Note'`, required | Target note |
| `triggeredBy` | `ObjectId` | Ref `'User'`, required | Teacher who uploaded |
| `type` | `String` | Enum `['NOTE_UPLOADED']`, default `'NOTE_UPLOADED'` | Extensible enum |
| `title` | `String` | Required, trim, max 200 | e.g., `New note in CS301` |
| `message` | `String` | Required, trim, max 500 | e.g., `Prof. Rao uploaded "Unit 2 Normalization"` |
| `isRead` | `Boolean` | Default `false` | Unread badge filter |
| `readAt` | `Date` | Optional | Set when marked read |
| `createdAt` | `Date` | Mongoose `timestamps` | |
| `updatedAt` | `Date` | Mongoose `timestamps` | |

**Indexes**:
- `{ recipient: 1, isRead: 1, createdAt: -1 }`
- `{ note: 1 }` (for cleanup when a note is deleted)

---

## 4. Referential Integrity & Lifecycle Rules

1. **Deleting a Note** (Teacher owner or Admin):
   - Delete Cloudinary asset using `cloudinaryPublicId` + `cloudinaryResourceType`.
   - Delete `Note` document.
   - Delete associated `Notification` documents (`Notification.deleteMany({ note: noteId })`).
2. **Deactivating a User or Subject**:
   - Prefer `isActive: false` over hard deletion when notes/history exist, preserving auditability.
   - If an Admin explicitly deletes a Subject with zero notes (or cascades on confirm), clean up `TeacherSubject` and `StudentSubject` mappings.
3. **Removing Teacher/Student Assignment**:
   - Deleting or deactivating `TeacherSubject` immediately revokes upload/edit/delete permissions for that teacher on that subject.
   - Deleting or deactivating `StudentSubject` immediately revokes student read/download access to that subject and its notes.
