# CampusNotes — UI Design System & Architecture

## 1. Visual Aesthetic & Brand Direction

CampusNotes targets the clarity, polish, and focus of modern academic SaaS tools (inspired by Linear, Notion, and modern LMS platforms) — structured, calm, high-contrast, and distraction-free.

### 1.1 Color Tokens (Tailwind / CSS Variables)
- **Canvas Background**: `#F8FAFC` (`slate-50`) — crisp light neutral surface
- **Card / Surface**: `#FFFFFF` with subtle `1px solid #E2E8F0` (`slate-200`) borders and soft elevation
- **Primary Brand Accent**: `#4F46E5` (`indigo-600`, hover `#4338CA`) — academic authority & action focus
- **Secondary Accent**: `#0F766E` (`teal-700`) — academic progress/verified states
- **Semantic States**:
  - Success: `#16A34A` (`emerald-600`)
  - Warning: `#D97706` (`amber-600`)
  - Destructive: `#DC2626` (`red-600`)
  - Info / New: `#2563EB` (`blue-600`)
- **Text Hierarchy**:
  - Primary Ink: `#0F172A` (`slate-900`)
  - Secondary Ink: `#475569` (`slate-600`)
  - Muted / Meta: `#64748B` (`slate-500`)
- **File Type Badges**:
  - `PDF`: Rose (`bg-rose-50 text-rose-700 border-rose-200`)
  - `DOC` / `DOCX`: Blue (`bg-blue-50 text-blue-700 border-blue-200`)
  - `PPT` / `PPTX`: Amber (`bg-amber-50 text-amber-700 border-amber-200`)

### 1.2 Typography
- **Primary Sans**: `Inter` / system-ui fallback (`font-sans`)
- **Monospace**: `JetBrains Mono` / `ui-monospace` for Subject Codes (`CS301`), file sizes, and IDs
- **Scale**:
  - Page Title: `text-2xl font-semibold tracking-tight` (24px)
  - Section Heading: `text-lg font-semibold` (18px)
  - Card Title: `text-base font-semibold` (16px)
  - Body: `text-sm leading-6` (14px)
  - Metadata / Table Header: `text-xs font-medium uppercase tracking-wider text-slate-500`

---

## 2. Layout & Navigation Architecture

### 2.1 Application Shell (`DashboardLayout`)
- **Desktop (`>= 1024px`)**:
  - Fixed collapsible left sidebar (`256px` expanded, `72px` collapsed) with CampusNotes logo, role badge, primary navigation links, and bottom user card.
  - Top bar (`64px` height): Page breadcrumb/title, quick search trigger (where applicable), notification bell (Student), and user dropdown (Profile, Change Password, Logout).
  - Scrollable main workspace (`max-w-7xl mx-auto p-6 lg:p-8`).
- **Tablet & Mobile (`< 1024px`)**:
  - Sidebar transforms into a slide-over Sheet/Drawer triggered from the top-left menu button.
  - Data tables gracefully switch to responsive horizontal scroll or stacked card rows on small screens (`< 640px`).

### 2.2 Role Navigation Trees
- **Admin**: Dashboard, Students, Teachers, Subjects, Assignments, Notes Moderation
- **Teacher**: Dashboard, My Subjects, Upload & Notes
- **Student**: Dashboard, My Subjects, All Notes, Notifications

---

## 3. Reusable Component Architecture (`client/src/components/`)

### 3.1 shadcn/ui Primitives (`components/ui/`)
`Button`, `Card`, `Input`, `Label`, `Textarea`, `Select`, `Dialog`, `Sheet`, `DropdownMenu`, `Table`, `Badge`, `Tabs`, `Skeleton`, `Avatar`, `Separator`, `Sonner` (Toast).

### 3.2 Shared Domain Components (`components/common/`, `components/subjects/`, `components/notes/`, `components/notifications/`)
- **`PageHeader`**: Title, subtitle, optional breadcrumb, primary CTA slot.
- **`StatCard`**: Icon, metric label, large tabular number, optional delta/subtext, skeleton state.
- **`DataTable`**: Generic sortable/paginated table with search bar, filter slot, loading skeleton rows, empty state, and mobile-friendly overflow.
- **`ConfirmDialog`**: Standardized destructive-action confirmation modal with loading spinner state.
- **`EmptyState` & `ErrorState`**: Clean Lucide icon illustration, descriptive copy, and primary action/retry button.
- **`SubjectCard`**: Subject code pill, title, department & semester badge, teacher name(s), note count, hover lift, click to open subject.
- **`NoteCard` / `NoteRow`**: Title, `Unit X` badge, teacher name, relative + formatted upload date, `FileBadge` (`PDF`/`DOCX`/`PPTX`), formatted file size (`2.4 MB`), download button & detail trigger.
- **`UploadNoteModal`**: Subject select (teacher's assigned subjects only), Unit select (dynamically 1..`subject.totalUnits`), Title, Description, drag-and-drop file zone with client-side extension & 15 MB size check, Zod validation, and upload progress state.
- **`NoteDetailModal`**: Full description, subject/unit metadata, uploader, download count, and primary Download CTA.
- **`NotificationBell`**: Unread count badge + dropdown popover showing recent notifications, mark-read button, and "View all" link.

---

## 4. Key Screen Blueprints

1. **Login Page (`/login`)**:
   - Split modern SaaS layout: left academic brand panel (value props, clean geometric/gradient accent) + right centered login card with email, password visibility toggle, Zod inline errors, and submit loading state.
2. **Admin Dashboard**:
   - 4-column `StatCard` grid (Total Students, Total Teachers, Total Subjects, Total Notes)
   - Activity insights panel (uploads by subject bar summary / recent activity timeline)
   - Recent Uploads table with quick preview/delete moderation action
3. **Teacher Dashboard**:
   - KPI row (Assigned Subjects, Uploaded Notes, Total Downloads)
   - Assigned Subjects quick-card grid + "Upload Note" primary button
   - Recent Uploads & Top Downloaded Notes table
4. **Student Dashboard**:
   - Greeting header + unread notifications highlight banner/card
   - Assigned Subjects grid (`SubjectCard`)
   - "Recently Added Material" feed with one-click download
5. **Student Subject Detail Page (`/student/subjects/:subjectId`)**:
   - `SubjectHeader`: Subject name, code badge, department/semester, assigned teacher name(s)
   - Filter toolbar: Search input (debounced) + Unit selector (`All Units`, `Unit 1`..`Unit N`)
   - Notes list/grid displaying Title, Unit, Teacher, Upload date, File type, File size, and Download button

---

## 5. Motion & Accessibility Standards

- **Framer Motion**: Subtle, fast transitions (`duration: 0.18–0.25s`, `easeOut`) for page entrance, modal popovers, and card list stagger (`staggerChildren: 0.04`). Respect `prefers-reduced-motion`.
- **Accessibility**: Semantic landmarks (`<aside>`, `<header>`, `<main>`), `aria-label` on icon buttons, keyboard-navigable dialogs/dropdowns via Radix/shadcn primitives, visible focus rings (`focus-visible:ring-2`).
