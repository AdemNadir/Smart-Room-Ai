# Smart Room AI

**AI-powered room booking & scheduling platform for universities** — built for the university hackathon.

---

## Overview

Smart Room AI is a full-stack web application that streamlines classroom management for universities. Professors can search and book rooms using natural language, view their official timetable, manage additional sessions, and administrators get AI-powered analytics, conversational reports, and user management — all in a modern, accessible, RTL-ready interface.

---

## Key Features

| Area | Capabilities |
|------|--------------|
| **Room Discovery** | Filter by capacity, building, equipment, date/time; real-time availability |
| **AI Natural Language Search** | "Find a lab for 30 students with a projector tomorrow 10–12" → parsed criteria + available rooms |
| **Booking Management** | Week/Day calendar views, create/edit/cancel bookings, conflict detection |
| **Official Timetable** | View university-programmed sessions by promotion (read-only) |
| **Admin Dashboard** | Quick stats (rooms, professors, bookings, utilization), recent alerts, quick navigation |
| **AI Analytics** | KPIs, trend charts (line/area/bar), room utilization heatmap, **AI-generated insights** |
| **AI Reports (Chat)** | Conversational assistant with templates: platform report, professor analysis, room usage, conflict detection, recommendations |
| **User Management** | Search, filter, edit roles/status, view activity logs, add users |
| **Internationalization** | English, French, Arabic with full RTL support via CSS logical properties |
| **Theming** | Light/dark mode with CSS custom properties (design tokens) |

---

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 19, TypeScript, Vite 8 |
| **Routing** | React Router 8 (declarative routes, lazy-loaded pages, `RequireAuth`/`RequireRole` guards) |
| **Styling** | CSS Modules + CSS Custom Properties (design tokens), logical properties for RTL |
| **Animations** | GSAP + Lenis (smooth scroll) |
| **Icons/Fonts** | Lucide React, Figtree + IBM Plex Sans Arabic |
| **API Layer** | Swappable mock/real clients via Vite proxy (`/api/*`) |
| **Ai model** | Ollama: qwen2.5:7b (localhost) |
| **State/Data** | Custom `useApiResource` hook (loading, error, retry), React Context for Auth & i18n |
| **Charts** | Recharts (statistics dashboard) |

---

## How It Works

```
┌─────────────────────────────────────────────────────────────┐
│                      Browser (React 19)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   Pages      │  │   Hooks      │  │   Contexts       │  │
│  │  (lazy)      │──│ useApiResource│──│ AuthContext    │  │
│  │              │  │ useI18n      │  │ I18nProvider   │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────┘  │
│         │                 │                                    │
│         ▼                 ▼                                    │
│  ┌──────────────────────────────────────────────┐             │
│  │              api (abstraction layer)         │             │
│  │  auth │ rooms │ bookings │ users │ stats │ ai │             │
│  └──────────────────┬───────────────────────────┘             │
│                     │                                         │
│          ┌──────────┴──────────┐                               │
│          ▼                     ▼                               │
│    ┌─────────┐           ┌─────────────┐                       │
│    │  Mock   │           │    Real     │                       │
│    │  Auth   │           │  Backend    │                       │
│    │ (demo)  │           │  (REST)     │                       │
│    └─────────┘           └──────┬──────┘                       │
│                                 │                               │
│                    ┌────────────┴────────────┐                  │
│                    │   Vite Proxy: /api/*    │                  │
│                    └─────────────────────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

- **API abstraction** (`src/api/index.ts`): UI imports `api` — unaware of mock vs. real. Auth uses mock for demo login; all other endpoints hit the real backend via Vite proxy.
- **Role-based routing**: `RequireAuth` protects all app routes; `RequireRole("admin")` guards `/admin/*`.
- **i18n**: `I18nProvider` sets `document.documentElement.lang` & `dir` (RTL for Arabic), persists locale in `localStorage`.

---

## Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   ├── index.ts          # Unified API surface (mock ↔ real)
│   │   ├── mock/             # Demo auth & data
│   │   ├── real/             # Real backend calls (/api/*)
│   │   └── types.ts          # Shared TypeScript types
│   ├── auth/
│   │   └── AuthContext.tsx   # Session, login, role guards
│   ├── components/
│   │   ├── ui/               # Button, Surface, Field, Modal, Table, Pagination
│   │   ├── PageHeader.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── Sidebar.tsx
│   ├── lib/
│   │   ├── i18n.tsx          # i18n context (en/fr/ar + RTL)
│   │   ├── useApi.ts         # useApiResource hook
│   │   ├── useDocumentTitle.tsx
│   │   └── cx.ts             # classNames utility
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── SearchPage.tsx        # Room search + AI natural language
│   │   ├── MyBookingsPage.tsx
│   │   ├── SchedulingPage.tsx    # Week/Day view + booking CRUD
│   │   ├── AdminPage.tsx         # Dashboard + quick stats + alerts
│   │   ├── AdminStatisticsPage.tsx  # Charts, KPIs, AI insights
│   │   ├── AdminAiReportsPage.tsx   # Conversational AI assistant
│   │   ├── AdminUsersPage.tsx
│   │   └── ...
│   ├── styles/
│   │   ├── globals.css       # Design tokens, reset, utilities
│   │   └── variables.css     # CSS custom properties (light/dark)
│   ├── App.tsx               # Routes + guards + lazy loading
│   └── main.tsx              # Entry: providers + router
├── package.json
├── vite.config.ts            # Proxy: /api → backend
└── tsconfig.json
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- Backend API running (or use demo mode with mock auth)

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
# With backend (configure Vite proxy in vite.config.ts)
npm run dev

# Demo mode (mock auth, no backend needed)
# Set IS_DEMO = true in src/api/index.ts (default)
npm run dev
```

Open `http://localhost:5173` — demo accounts are shown on the login page.

### Build

```bash
npm run build      # Production build to dist/
npm run preview    # Preview production build
```

### Lint / Format

```bash
npm run lint       # ESLint
npm run format     # Prettier
```

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Professor | `prof.a@univ.test` | `demo-123` |
| Administrator | `admin@univ.test` | `demo-123` |

*(Displayed on the login page when `IS_DEMO = true`)*

---

## AI Capabilities (Implemented)

| Feature | Endpoint | Description |
|---------|----------|-------------|
| **AI Room Search** | `POST /rooms/ai-search` | Natural language → structured criteria + available rooms |
| **AI Parse** | `POST /rooms/ai-parse` | Extract filters from free text (capacity, equipment, time, date) |
| **AI Analytics Insights** | `GET /admin/metrics/*` + client-side | Auto-generated observations (utilization trends, peak hours, conflicts, underused rooms) |
| **AI Reports (Chat)** | `POST /ai/analyze` | Conversational assistant with templates & custom prompts |

---

## Accessibility & Internationalization

- **WCAG 2.1 AA**: Semantic HTML, focus management, ARIA labels, color contrast (design tokens)
- **RTL Support**: Arabic via `dir="rtl"` + CSS logical properties (`margin-inline`, `padding-inline`)
- **Locales**: English, French, Arabic — switchable in header, persisted locally
- **Responsive**: Mobile-first, works down to 320px

---

## License

MIT — free for academic and hackathon use.

---

*Built with ❤️ for the university hackathon. Smart Room AI — where AI meets classroom management.*
