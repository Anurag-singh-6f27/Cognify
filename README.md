<div align="center">

<img src="frontend/src/assets/brand/logo.png" alt="Cognify logo" width="110" />

# Cognify

### Learning & Course Analytics Platform

**Teachers build courses from YouTube lessons. Students watch them. Cognify measures how they *really* watch.**

<br/>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)
<br/>
![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring_Security-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![YouTube](https://img.shields.io/badge/YouTube_API-FF0000?style=for-the-badge&logo=youtube&logoColor=white)

<br/>

[Features](#-features) ·
[How it works](#-how-progress-tracking-works) ·
[Folder structure](#-folder-structure) ·
[Getting started](#-getting-started) ·
[API](#-api-reference) ·
[Roadmap](#-notes--roadmap)

</div>

---

## 📖 Overview

**Cognify** is a role-based learning platform with two separate portals: one for **teachers** and one for **students**.

- 🎓 **Teachers** create courses, add YouTube lessons, enroll learners and monitor engagement.
- 🧑‍💻 **Students** open their enrolled courses, watch lessons in the app and track their own progress.
- 📊 **Analytics** turn raw playback events (play, pause, seek, buffer) into course, cohort and student-level insights.

There is no "mark as complete" button. A lesson is completed only when the student has genuinely watched it.

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🧑‍🎓 Student portal
- Dashboard and enrolled-course views with search and status filters
- Lesson player with an embedded YouTube video, previous/next navigation and a watched-segments bar
- Course progress summaries, completion indicators, status donut and time spent
- Automatic progress tracking
- Assignments and Study Planner sections *(UI placeholders for now)*

</td>
<td width="50%" valign="top">

### 👩‍🏫 Teacher portal
- Dashboard with KPI cards, active learners, "needs attention" list and top learners
- Create courses; add or remove YouTube videos (title, thumbnail and duration fetched automatically)
- Search students, enroll them and manage rosters
- Course-level and student-level analytics
- Lesson funnels, drop-off heatmaps, event timelines and cohort comparison
- CSV export utilities

</td>
</tr>
</table>

### 🧩 Platform

| | |
|---|---|
| 🔐 **Auth** | Stateless JWT with `STUDENT` and `TEACHER` roles |
| 🛡️ **Protection** | Protected frontend routes plus role-based backend authorization |
| 🔌 **API client** | Shared Axios client that attaches the token and clears the session on `401` |
| 🌗 **Theming** | Light and dark themes (dark by default), saved per browser |
| ⚡ **Caching** | Cached frontend data and a 30-second backend cache for heavy analytics queries |
| 🎬 **Landing page** | Animated public landing page with a 3D hero scene |

---

## 🧠 How progress tracking works

The browser only **reports what the player did**. The server decides how much of it counts. All rules live in `ProgressEngine`, a pure Java class with no Spring or database code, so it is easy to test.

```mermaid
flowchart LR
    A["YouTube IFrame<br/>Player"] --> B["Playback tracker<br/>+ event queue"]
    B -- "POST /progress/video<br/>(seq-numbered events)" --> C["ProgressEngine<br/>anti-cheat rules"]
    C --> D[("Database<br/>progress + watch events")]
    C -- "snapshot" --> B
    D --> E["Teacher analytics<br/>heatmaps · flags · timelines"]
```

| Rule | Behaviour |
|------|-----------|
| ✅ **Unique watch time** | Watched ranges are stored as merged segments. Re-watching the same part adds nothing. |
| 🏁 **Completion** | A lesson completes at **90 %** unique watch time and never reverts. Reaching the end of the video alone does not complete it. |
| 🚫 **Anti-cheat credit** | Credit is capped by real elapsed time × 2× max speed. Claiming 20 minutes in 5 seconds earns only the allowance. |
| ⏩ **Skips** | Forward jumps are recorded. Jumped-over parts never watched afterwards count as *skipped*. |
| 🪟 **One session per lesson** | A second tab gets `409 Conflict` until the first has been silent for 30 seconds. |
| 🔁 **Idempotent events** | Each event has a sequence number, so retries are never double counted. |
| 🚦 **Rate limiting** | About 2 requests per second per student and video, with a burst of 8. |
| 💯 **Course percentage** | A completed lesson counts as 100 %, so finishing everything shows 100 %, not 90 %. |

<details>
<summary><b>🔄 Client-side resilience (click to expand)</b></summary>

<br/>

The tracking client includes an event queue and classifies failures:

| Response | Action |
|----------|--------|
| Network failure, `429`, `5xx` | Retry later with the **same** sequence number |
| `409` | Another tab owns this lesson, so stop tracking |
| `401` | Session is no longer valid, so stop tracking |
| Any other `4xx` | Request is wrong and cannot succeed, so drop it |

When the page closes or the tab is hidden, a best-effort `keepalive` request sends a final progress checkpoint.

</details>

<details>
<summary><b>🚩 Engagement flags shown to teachers (click to expand)</b></summary>

<br/>

| Flag | Default trigger |
|------|-----------------|
| `NOT_STARTED` | Enrolled 7+ days ago, nothing watched |
| `STALLED` | No activity for 14+ days |
| `LOW_COMPLETION` | Under 30 % after 14+ days |
| `SKIP_HEAVY` | 40 %+ of watched content skipped |
| `UNUSUAL_ACTIVITY` | 5+ anomalous events |

Flags are worded as "review", never as an accusation. All thresholds are configurable (see [Configuration](#️-configuration)).

</details>

---

## 🗂️ Folder structure

```text
Online Platform/
├── .git/
├── .github/
├── .idea/
├── .vscode/
├── Backend/                      ☕ Spring Boot API
│   └── main/
│       ├── MainApplication.java
│       ├── auth/                 Login, registration, JWT, users, YouTube metadata
│       ├── course/               Courses, videos, enrollments, dashboard stats
│       ├── videoprogress/        Progress endpoints, tracking engine, rate limiter
│       ├── analytics/            Teacher analytics, calculations, DTOs, caching
│       └── exceptionHandling/    Uniform error responses and custom exceptions
├── frontend/                     ⚛️ React + TypeScript app
│   └── src/
│       ├── main.tsx
│       ├── App.tsx               All route definitions
│       ├── index.css
│       ├── assets/               Brand logos and auth illustrations
│       ├── modules/
│       │   ├── landing/          Public landing page and 3D hero
│       │   ├── auth/             Login, register, OAuth callback, route guard
│       │   ├── student/          Student portal, lesson player, video tracking
│       │   └── teacher/          Teacher portal, course management, analytics
│       └── shared/
│           ├── components/       UI kit and charts
│           ├── layouts/          Dashboard shell and top navbar
│           ├── services/         Axios client and shared API calls
│           ├── theme/            Theme provider and design tokens
│           └── utils/            Formatting and helpers
└── .gitignore
```

> **Frontend rule of thumb:** code used by one role stays inside that role's module. Code used by two or more modules goes in `shared/`. Modules never import from each other.

---

## 🚀 Getting started

### Prerequisites

| Tool | Notes |
|------|-------|
| ☕ **Java 17+** | With Maven or Gradle, whichever the backend project uses |
| 🟢 **Node.js 18+** and npm | For the frontend |
| 🗄️ **A relational database** | Configured in the backend properties |
| 🔑 **YouTube Data API v3 key** | Needed so teachers can add videos with automatic metadata |

### 1️⃣ Clone

```bash
git clone <your-repository-url>
cd "Online Platform"
```

### 2️⃣ Start the backend

```bash
cd Backend
./mvnw spring-boot:run          # Windows: mvnw.cmd spring-boot:run
```

The API runs on **http://localhost:8080**.

### 3️⃣ Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on **http://localhost:5173**.

### 4️⃣ Try it out

1. Register one **Teacher** and one **Student** account.
2. As the teacher: **Create Course** → add YouTube videos → enroll the student.
3. As the student: open the course and play a lesson.
4. As the teacher: open **Analytics** to see heatmaps, flags and timelines.

---

## ⚙️ Configuration

### Backend properties

```properties
# JWT (required)
jwt.secret=${JWT_SECRET}                 # long random string, 32+ characters
jwt.expiration=${JWT_EXPIRATION}         # milliseconds, e.g. 86400000

# YouTube (required to add videos)
youtube.api-key=${YOUTUBE_API_KEY}

# Database (adapt to your database)
spring.datasource.url=${DATABASE_URL}
spring.datasource.username=${DATABASE_USERNAME}
spring.datasource.password=${DATABASE_PASSWORD}
```

<details>
<summary><b>📈 Optional analytics settings (defaults shown)</b></summary>

<br/>

```properties
cognify.analytics.not-started-days=7
cognify.analytics.stalled-days=14
cognify.analytics.low-completion-pct=30
cognify.analytics.low-completion-days=14
cognify.analytics.skip-heavy-ratio=0.40
cognify.analytics.anomaly-limit=5
cognify.analytics.small-cohort=3
cognify.analytics.drop-off-min-stoppers=3
cognify.analytics.drop-off-share=0.40
cognify.analytics.event-retention-days=90        # watch events older than this are purged nightly
cognify.analytics.retention-cron=0 30 3 * * *    # 03:30 server time
```

</details>

### URLs to change when deploying

| Setting | Location | Current value |
|---------|----------|---------------|
| API base URL | `frontend/src/shared/services/api.ts` → `API_BASE_URL` | `http://localhost:8080` |
| Allowed CORS origin | `Backend/.../auth/config/CorsConfig.java` | `http://localhost:5173` |

> 🔒 **Never commit** JWT secrets, YouTube keys, database credentials, OAuth client secrets or production `.env` files. Use environment variables or a secrets manager.

---

## 🔌 API reference

All endpoints except `/auth/**` need the header `Authorization: Bearer <token>`.

<details open>
<summary><b>🔐 Authentication</b></summary>

<br/>

| Method | Endpoint | Purpose |
|:------:|----------|---------|
| `POST` | `/auth/register` | Register a user |
| `POST` | `/auth/login` | Log in and receive a JWT |

</details>

<details>
<summary><b>📚 Courses and enrollment</b> — <code>/api/courses</code></summary>

<br/>

| Method | Endpoint | Role | Purpose |
|:------:|----------|:----:|---------|
| `POST` | `/api/courses` | Teacher | Create a course |
| `GET` | `/api/courses/teacher` | Any signed-in user | Get teacher courses |
| `GET` | `/api/courses/teacher/dashboard` | Teacher | Dashboard statistics |
| `GET` | `/api/courses/student` | Student | Get student courses |
| `GET` | `/api/courses/student/v2` | Student | Student courses (v2 response) |
| `GET` | `/api/courses/student/progress` | Student | Progress across courses |
| `GET` | `/api/courses/{courseId}` | Student, Teacher | Course details |
| `GET` | `/api/courses/{courseId}/videos` | Student, Teacher | Course videos |
| `POST` | `/api/courses/{courseId}/videos` | Teacher | Add a YouTube video |
| `DELETE` | `/api/courses/videos/{videoId}` | Teacher | Delete a video |
| `GET` | `/api/courses/students/search?query=...` | Teacher | Search students |
| `POST` | `/api/courses/{courseId}/enroll` | Teacher | Enroll a student |
| `GET` | `/api/courses/{courseId}/students` | Teacher | List enrolled students |
| `DELETE` | `/api/courses/{courseId}/students/{studentId}` | Teacher | Remove a student |

</details>

<details>
<summary><b>🎬 Video progress</b> — <code>/progress</code> (students only)</summary>

<br/>

| Method | Endpoint | Purpose |
|:------:|----------|---------|
| `POST` | `/progress/video` | Submit a playback event; returns the updated snapshot |
| `GET` | `/progress/video/{videoId}` | Progress for one lesson |
| `GET` | `/progress/course/{courseId}` | Progress for a whole course |

</details>

<details>
<summary><b>📊 Teacher analytics</b> — <code>/api/analytics</code> (teachers, own courses only)</summary>

<br/>

| Method | Endpoint | Purpose |
|:------:|----------|---------|
| `GET` | `/api/analytics/rosters` | Teacher-owned courses and rosters |
| `GET` | `/api/analytics/courses/{courseId}` | Course roster and student summaries |
| `GET` | `/api/analytics/courses/{courseId}/students/{studentId}` | One student's course analytics |
| `GET` | `/api/analytics/courses/{courseId}/videos` | Cohort stats and lesson funnel |
| `GET` | `/api/analytics/videos/{videoId}/heatmap` | Lesson engagement heatmap |
| `GET` | `/api/analytics/courses/{courseId}/students/{studentId}/videos/{videoId}/timeline` | Student's event timeline |

</details>

**Error responses** share one JSON shape. Common statuses: `400` bad input · `401` not signed in · `403` forbidden · `404` not found · `409` lesson open in another tab · `429` too many progress updates.

---

## 🧭 Frontend routes

| Route | Access | Description |
|-------|:------:|-------------|
| `/` | 🌐 Public | Landing page |
| `/login` · `/register` | 🌐 Public | Authentication |
| `/oauth/callback` | 🌐 Public | OAuth callback |
| `/dashboard` | 🎓 Student | Student dashboard |
| `/courses` | 🎓 Student | My courses |
| `/progress` | 🎓 Student | Progress overview |
| `/course/:id` | 🎓 Student | Course and lesson player |
| `/assignments` · `/study-planner` | 🎓 Student | Placeholder sections |
| `/teacher/dashboard` | 👩‍🏫 Teacher | Teacher dashboard |
| `/teacher/courses` | 👩‍🏫 Teacher | Course list |
| `/teacher/create` | 👩‍🏫 Teacher | Create a course |
| `/teacher/course/:id` | 👩‍🏫 Teacher | Manage a course |
| `/teacher/course/:id/videos` | 👩‍🏫 Teacher | Add or manage videos |
| `/teacher/course/:courseId/student/:studentId` | 👩‍🏫 Teacher | Student analytics detail |
| `/teacher/students` | 👩‍🏫 Teacher | Student management |
| `/teacher/analytics` | 👩‍🏫 Teacher | Analytics overview |

---

## 🔐 Authentication & authorization

- Users register as `STUDENT` or `TEACHER`.
- Passwords are encoded with Spring Security's password encoder.
- Login returns a JWT (HS256) with the email as subject and the role as a claim.
- The frontend stores the token as `token` and sends it as a Bearer token on every request. Any `401` logs the user out.
- The backend is stateless, with a JWT filter and method-level `@PreAuthorize` checks.
- Teacher analytics enforce **course ownership**, so a teacher only sees their own courses.

> Frontend route guards are a convenience, not a security boundary. All real checks happen on the backend.

---

## 🎨 Theming

Dark is the default and the choice is saved in `localStorage` under `cognify-theme`. New components should use the `cg-*` classes and `--cg-*` variables from `frontend/src/shared/theme/theme.css`. Older components still use Tailwind `slate-*` classes, which a compatibility layer remaps in light mode.

---

## 📝 Notes & roadmap

- 🔑 **OAuth (Google / GitHub):** the frontend buttons and callback page exist, but no OAuth provider setup is present in the supplied backend code. Configure and verify it, or hide the buttons.
- 📅 **Assignments and Study Planner** are UI sections only; no backend exists for them yet.
- 🌐 The backend URL is hard-coded to `http://localhost:8080`. Move it to an environment variable before deploying.
- 🚦 The progress rate limiter is in-memory and per instance. Use a shared limiter if you scale the API horizontally.
- 🗄️ The database type, schema migration strategy and exact dependency versions are set in your build and configuration files.
- 🎥 YouTube metadata lookups are subject to Google API quotas.

---

## 🤝 Contributing

1. Create a feature branch.
2. Keep feature code inside its own module (`Backend/.../<domain>` or `frontend/src/modules/<role>`).
3. Put reusable frontend code in `shared/`.
4. Enforce role and ownership checks on the backend.
5. Test the affected API and UI flows.
6. Open a pull request with a short summary and screenshots where relevant.

## 📄 License

No license has been chosen yet. Add a `LICENSE` file (for example MIT) before distributing this project publicly.

<div align="center">
<br/>

**Built with ☕ Spring Boot and ⚛️ React**

</div>
