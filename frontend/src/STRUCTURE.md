# Frontend structure

```
src/
├── main.tsx / App.tsx / index.css      App entry point and all route definitions
│
├── modules/                            One folder per feature area ("who is this for?")
│   ├── auth/       Login, Register, OAuth callback, ProtectedRoute, auth API
│   ├── student/    Student pages, StudentLayout, top-nav menu, student API + hooks
│   └── teacher/    Teacher pages, teacher-only components, sidebar menu, teacher APIs
│
├── shared/                             Used by more than one module
│   ├── layouts/    DashboardLayout + TopNavbar (the page shell used by BOTH portals)
│   ├── components/ ui/* (cards, buttons, search...), charts/* (BarList, DonutChart,
│   │               ColumnChart), ThemeToggle, MyProfile modal
│   ├── services/   api.ts (axios + token handling), course.service.ts (used by both roles)
│   ├── utils/      formatDuration, timeAgo, mapSettled, session (clearSession)
│   └── theme/      ThemeProvider (light/dark + localStorage) and theme.css (design tokens)
│
├── assets/         brand/ (logos), auth/ (login & register art), _unused/
└── _deprecated/    Old files nothing imports any more (incl. the old sidebar layout) — safe to delete
```

## Where do I find...?

| I want to change...              | Look in                                              |
|----------------------------------|------------------------------------------------------|
| Login / Register page            | `modules/auth/pages/`                                |
| Google / GitHub buttons          | `modules/auth/components/OAuthButtons.tsx`           |
| Route protection by role         | `modules/auth/components/ProtectedRoute.tsx`         |
| Student pages                    | `modules/student/pages/`                             |
| Student course card / lesson list| `modules/student/components/`                        |
| Student navbar links             | `modules/student/menu.ts`                            |
| Teacher dashboard                | `modules/teacher/pages/Dashboard.tsx` + `modules/teacher/components/dashboard/` |
| Teacher "My Courses" list        | `modules/teacher/pages/Courses.tsx` + `components/courses/` |
| Teacher course page (tabs)       | `modules/teacher/pages/CourseManage.tsx` + `components/course-manage/` |
| Student analytics (teacher view) | `modules/teacher/pages/StudentAnalytics.tsx` + `components/analytics/` |
| Navbar / page shell (both roles) | `shared/layouts/`                                    |
| Buttons, cards, search bar, etc. | `shared/components/ui/`                              |
| Backend API calls                | `modules/<role>/services/` (or `shared/services/` if both roles use it) |

## Rules of thumb
- Used by only one role? Put it inside that role's module.
- Used by two or more modules? Move it to `shared/`.
- Modules should not import from each other (only from `shared/`). The one exception is
  `shared/layouts/Sidebar.tsx`, which reads each role's `menu.ts`.

## Teacher portal (top-navbar design)

- `TeacherLayout` (modules/teacher/components) = `DashboardLayout` + the teacher menu + notification bell.
- `StudentLayout` (modules/student/components) = `DashboardLayout` + the student menu. Its profile card
  loads the student's real course numbers the first time it is opened.
- Pages: Dashboard, My Courses, Create Course, Course manage, Students, Analytics.
- **Where the dashboard numbers come from** (no backend changes):
  - the four KPI cards: `GET /api/dashboard/teacher` (existing)
  - everything else: `getTeacherCourses` + `getCourseAnalytics` for each course, combined in
    `modules/teacher/hooks/useTeacherInsights.ts` and calculated by the pure functions in
    `modules/teacher/utils/insights.ts` (active learners, needs-attention, completion buckets...)
  - Analytics > single course: `getStudentCourseAnalytics` per student (first 40) for video engagement
  - Recent Activity and the notification bell use each student's `lastAccessed` time.

## Student portal
- Pages: My Courses (summary cards, search, status filters), Progress (KPIs, per-course details,
  status donut, time spent), Course lesson player (responsive video, previous/next lesson),
  Assignments and Study Planner (placeholders, restyled).
- Data: `getStudentCourses`, `getStudentProgress` and `getCourseVideos` (all existing endpoints).
  Progress numbers are calculated by `modules/student/utils/progress.ts`.

## Theming
- Dark is the default. The choice is saved in `localStorage` under `cognify-theme`.
- New components should use the `cg-*` classes / `--cg-*` variables from `shared/theme/theme.css`.
- Older components still use Tailwind `slate-*` classes; `theme.css` contains a compatibility layer
  that remaps them in light mode. If you add a new dark-only utility to an old component, either use
  a `cg-*` class instead or add a matching line to that compatibility layer.
- Theme is applied inside `DashboardLayout` (teacher and student portals). The login/register
  pages keep the original dark look.
