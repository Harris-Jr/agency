## **School Management System**

A Laravel 8 web application for managing schools and colleges — student
records, classes, exams, grades, attendance, payments, timetables, and more.

### Project Structure

This project splits Laravel's usual single-root layout into two top-level
folders:

```
.
├── backend/            Laravel application (framework, business logic — never web-served directly)
│   ├── app/             Controllers, models, repositories, notifications, middleware
│   ├── bootstrap/        App bootstrap — redirects public/resources/lang paths into ../frontend (see below)
│   ├── config/           Framework configuration
│   ├── database/         Migrations, factories, seeders
│   ├── routes/           web.php, api.php, console.php, channels.php
│   ├── storage/          Logs, cache, framework files, user-uploaded files (via the `public` disk)
│   ├── tests/
│   ├── artisan
│   ├── composer.json / composer.lock
│   └── .env.example      Copy to backend/.env
│
├── frontend/            Everything web-facing: views, client assets, and the actual webroot
│   ├── public/           **Your webserver's document root points here** — index.php, compiled/hand-placed CSS & JS, images
│   ├── resources/
│   │   ├── views/         Blade templates
│   │   ├── sass/          Source SCSS compiled by Laravel Mix → public/css
│   │   ├── js/             Source JS compiled by Laravel Mix → public/js
│   │   └── lang/           Localization strings
│   ├── package.json
│   └── webpack.mix.js
│
├── server.php            PHP built-in server entry point (project-root fallback; see Local Development below)
├── LICENSE
├── SECURITY.md
└── README.md
```

**Why split this way:** `backend/` never needs to be reachable by a browser —
only `frontend/public/` does. Pointing your webserver's document root at
`frontend/public` instead of the project root means `app/`, `config/`,
`.env`, `database/`, and `storage/` are never network-exposed, without
needing `.htaccess`/vhost rules to block them. This is a common pattern for
shared hosting and stricter production setups; Laravel supports it natively
via container path bindings (see `backend/bootstrap/app.php` — it rebinds
`path.public`, `path.resources`, and `path.lang` to their `frontend/`
locations; everything else in the framework — `asset()`, view resolution,
`storage:link`, mail views — follows automatically from those three
bindings, no other code changes needed).

**Working with Blade/CSS/JS day to day:** all of that still lives under
`frontend/resources` and `frontend/public/assets` exactly like a normal
Laravel project — the split only affects *where the folders sit*, not how
you write views, controllers, or run artisan commands. Artisan commands run
from inside `backend/` (that's where `artisan` lives); `npm`/`composer`
frontend tooling runs from inside `frontend/`.

### Requirements

Check the [Laravel 8 requirements](https://laravel.com/docs/8.x/deployment#server-requirements) before installing.

### Installation

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan storage:link      # creates frontend/public/storage automatically
```

Point your webserver's document root at `frontend/public/`. For local
development, either:

- `cd backend && php artisan serve` (Laravel resolves `frontend/public`
  itself via the path bindings — no extra flags needed), or
- run the PHP built-in server from the project root against `server.php`:
  `php -S localhost:8000 server.php`

If you also want to build/watch the Sass/JS sources in `frontend/resources`:

```bash
cd frontend
npm install
npm run dev       # or: npm run watch
```

### Design System

The frontend uses a fixed palette and typography, defined in
`frontend/public/assets/css/theme.css` (loaded after the base Limitless
theme so it can override it) — change values there, not per-page:

| Token | Value | Usage |
| --- | --- | --- |
| Primary Yellow | `#FCDC73` | CTAs, highlights, active nav state |
| Accent Red | `#E76268` | Alerts, delete actions, warnings |
| Dark Navy | `#193948` | Text, headers, navigation, primary buttons |
| Teal/Cyan | `#4FADC0` | Secondary buttons, links, info states |
| Background | `#F5F0E1` | Page background |
| White | `#FFFFFF` | Card/input backgrounds |

- **Font:** [Paytone One](https://fonts.google.com/specimen/Paytone+One)
  for headings, buttons, and brand elements; body copy stays on Roboto for
  readability.
- **Radii:** 16px cards, 24px containers/modals, 8px buttons.
- **Shadow:** `0 4px 20px rgba(25, 57, 72, 0.08)` on cards.
- **Collapsible sidebar:** built into the underlying Limitless admin theme
  (the toggle in the top nav bar) — the design system re-skins it (white
  surface, navy text/icons, yellow active state) rather than replacing it.

### Email & Queue Setup

Queued mail (invitation emails, absence alerts — see below) sits in the
`jobs` table until something processes it. `.env.example` defaults
`QUEUE_CONNECTION` to `database`, backed by the included `jobs`/`failed_jobs`
migrations (already covered by `php artisan migrate` above).

In production you need a worker process running continuously:

```
php artisan queue:work --tries=3
```

Run this under a process supervisor (e.g. Supervisor, systemd) so it restarts
on crash and after deploys — a `queue:work` process doesn't pick up code
changes until restarted, so redeploy scripts should include a
`php artisan queue:restart`. Failed sends (after retries are exhausted) land
in `failed_jobs` and can be inspected with `php artisan queue:failed` and
retried with `php artisan queue:retry`.

If you'd rather not run a worker process at all, set `QUEUE_CONNECTION=sync`
in `.env` instead — queued mail will then send inline during the request.

### Default Accounts (after seeding)

| Account Type | Username | Email | Password |
| --- | --- | --- | --- |
| Super Admin | superadmin | superadmin@myschool.com | cj |
| Admin | admin | admin@admin.com | cj |
| Principal | principal | principal@principal.com | cj |
| HOD | hod | hod@hod.com | cj |
| Teacher | teacher | teacher@teacher.com | cj |
| Parent | parent | parent@parent.com | cj |
| Accountant | accountant | accountant@accountant.com | cj |
| Librarian | librarian | librarian@librarian.com | cj |
| Student | student | student@student.com | cj |

**Change these passwords before deploying anywhere reachable by the public.**

### User Roles & Permissions

Access control runs on a permission table (`permissions` + `role_permissions`,
seeded by `PermissionsTableSeeder`), not just role-name checks — see
`docs/AUDIT.md` for the full rationale and permission list. In short:

- **Super Admin** — full access, including deleting records, creating any account type, issuing invitations, and system settings
- **Admin** — manage classes/sections/subjects, exams, grades, students, users, invitations, departments, announcements, library, fees, and attendance
- **Principal** — read-only oversight across students, staff, classes, attendance, exams, marks, fees, departments, plus announcements
- **HOD** — oversight of their assigned department's teachers/subjects/marks/attendance (view-only; no separate mark-approval workflow yet — see "Known Work-in-Progress Areas")
- **Accountant** — manage payments/fees, print payment receipts, generate/manage pins, view the outstanding-fees report
- **Librarian** — manage the book catalogue, approve/issue/return book requests, view overdue books and library reports
- **Teacher** — manage own class/subject exam records, mark and report attendance for assigned section(s) ("Class Teacher" = a teacher assigned as a section's `teacher_id` — not a separate account type), timetable if class teacher, "My Classes & Students", and own profile
- **Student** — view marks, own attendance history, class timetable, own fee balance/receipts ("My Fees"), library catalogue (browse + request), announcements/events, and manage own profile
- **Parent** — view each child's marksheets, attendance history, timetable, fee balance/receipts, announcements/events, and manage own profile

### Features Added in This Fork

- **Invite-only registration** — replaces open self-registration; admins issue single-use, expiring invite links (optionally pre-linked to a specific child for parent invites)
- **Attendance tracking** — teachers mark present/absent/late/excused per section per day, with a 24-hour edit lock, class-wide reports, and student/parent self-view history
- **In-app + email notifications** — a shared notification system (Laravel's database + mail channels); currently wired to send parents an absence alert the moment a student's consecutive-absence streak hits 3 days
- **Permission system** — a lightweight in-house permission table (`permissions` + `role_permissions`) enforced server-side via route + controller middleware, replacing reliance on the old `teamSA`/`teamSAT`/`teamAccount` role-group helpers as the *only* gate; those helpers are fully superseded now except one legitimate non-authorization use, see `docs/AUDIT.md`
- **Principal & HOD roles** — Principal has school-wide oversight (enrollment, staff, attendance, finance, academic average); HOD gets a real department view (teachers, subjects, per-subject academic performance, per-section attendance overview), not just a name list. A `departments` table links teachers/subjects to a department.
- **Ownership-scoped teacher access** — a teacher with the role-wide "enter marks" or "mark attendance" permission can still only do so for subjects/sections they're actually assigned to (`subjects.teacher_id` / `sections.teacher_id`) — verified by an automated ownership test suite, not just assumed
- **"My Classes & Students"** — a teacher's own dashboard of assigned sections, subjects, and students, distinct from the staff-wide student directory
- **Library module** — book catalogue, browsing, requests, approve/issue/return workflow, overdue tracking, and a librarian reports page (previously existed only as unused stub controllers with a namespace bug)
- **Announcements & Events modules** — DB-backed, per-role audience targeting, replacing the admin template's hardcoded 2014 demo calendar events that were showing on every dashboard
- **Self-service "My Fees"** — students/parents can see their own (or their children's) fee balances and receipts, built on top of the existing Payment/PaymentRecord/Receipt system, strictly scoped to their own records
- **Outstanding Fees report** — a real, cross-class report for Accountant/Admin/Principal with an actual aggregated total, not a placeholder
- **Reports hub** — a single page linking every report that actually exists (attendance, marks tabulation, timetables, finance, library), gated per-card by the same permission its target already requires; explicitly says so where something (a consolidated report card) doesn't exist yet, rather than linking to nothing
- **Admin vs Super Admin, actually different** — Admin has full day-to-day operational access; system Settings is view-only for Admin and edit-only for Super Admin (both the route and the form itself enforce this, not just the sidebar)
- **Role-specific dashboards** — real, role-scoped metrics (enrollment, attendance rate, today's collections, book availability, department academic performance, etc.) instead of one generic dashboard for every staff role; a metric that can't be computed yet is omitted rather than faked
- **Design system** — see above

### Known Work-in-Progress Areas

- Admin dashboard analytics/charts
- A live in-app UI for editing roles/permissions — currently managed via `PermissionsTableSeeder` (edit + re-run), see `docs/PERMISSIONS.md`
- Online payment gateway integration
- CSV bulk enrollment import
- Grade weighting and HOD mark-moderation/approval workflow (HOD has real, read-only academic/attendance oversight, but no approval action)
- Timetable conflict detection
- RSVP tracking on Events (Events themselves are implemented — date/time/location/audience, DB-backed)
- Receptionist/Front-Office, School Nurse, and Transport Coordinator roles (no code or data model yet)
- Consolidated report-card PDF (combining marks, attendance, and teacher remarks in one document) — the Reports hub links to the closest existing thing (marks tabulation) and says so
- Laravel 8 → current LTS upgrade (Laravel 8 is past its security-support window; deliberately not bundled into this pass — see `docs/AUDIT.md` for the upgrade plan)

See `docs/AUDIT.md` for the full audit, what was fixed, what was deferred, and why.

### License

MIT — see [LICENSE](LICENSE). This project is a fork; the original license notice is preserved as required.
