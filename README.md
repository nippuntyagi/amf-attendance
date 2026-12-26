# Biometric Attendance Dashboard

A full-stack attendance management dashboard where employers track employee punches (in/out) from biometric devices or CSV uploads, manage employees, leave types, leave approvals, and monthly salary records — while employees view their own attendance, apply for leaves, and track holidays.

Built with **TypeScript** throughout.

## Features

### Employer
- Track employee attendance (punched in / punched out)
- Import attendance data from biometric device (internet) or CSV
- Register and remove employees
- Create different leave types
- Approve/reject employee leave requests
- Track late logins, early logouts
- View monthly salary records and total salary paid
- View org-wide dashboard stats (org-wide attendance overview)

### Employee
- View own attendance history (personal dashboard)
- Apply for leaves
- View own leave applications and holidays
- View monthly salary
- Role-aware dashboard with data visualization (attendance trend chart)

## Authentication Persistence

The user stays logged in across page refreshes and back/forward navigation. Auth state (token + user) is persisted in `localStorage` and a cookie, and the app hydrates before rendering protected routes.

## Tech Stack

- **Backend:** Node.js + Express (TypeScript, `ts-node`/`tsc`)
- **Database:** PostgreSQL (Neon) via `pg` Pool
- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Auth:** JWT (role-based: employer / employee), bcryptjs

## Project Structure

```
biometric-attendance-dashboard/
├── README.md
├── CLAUDE.md
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── src/
│   │   ├── index.ts              # Express entry point (port 5001)
│   │   ├── db.ts                 # PostgreSQL connection + schema init
│   │   ├── seed.ts               # Seed data (links users to employees)
│   │   ├── types.ts              # Shared TypeScript interfaces
│   │   ├── middleware/
│   │   │   ├── auth.ts           # JWT auth + role guard
│   │   │   └── upload.ts         # Multer CSV upload
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── employees.ts
│   │   │   ├── attendance.ts
│   │   │   ├── leaves.ts
│   │   │   ├── holidays.ts
│   │   │   ├── salary.ts
│   │   │   └── dashboard.ts
│   │   └── uploads/              # CSV uploads directory
│   └── dist/                     # compiled output (gitignored)
├── client/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── api.ts                # Axios instance + auth interceptor
│       ├── context/
│       │   └── AuthContext.tsx   # Auth provider + localStorage hydration
│       ├── components/
│       │   ├── Layout.tsx        # Sidebar + Outlet
│       │   ├── Sidebar.tsx       # Role-aware navigation
│       │   └── ProtectedRoute.tsx
│       └── pages/
│           ├── attendance/
│           │   ├── index.tsx     # Route entry
│           │   ├── layout.tsx    # UI (Tailwind)
│           │   └── use-layout.ts # Logic (state + API)
│           ├── dashboard/
│           │   ├── index.tsx     # Role-aware dispatcher
│           │   ├── layout.tsx    # Employer dashboard UI
│           │   ├── use-layout.ts # Employer dashboard logic
│           │   ├── employee-layout.tsx   # Employee dashboard UI
│           │   └── use-employee.ts       # Employee dashboard logic
│           ├── employees/
│           │   ├── index.tsx
│           │   ├── layout.tsx
│           │   └── use-layout.ts
│           ├── holidays/
│           │   ├── index.tsx
│           │   ├── layout.tsx
│           │   └── use-layout.ts
│           ├── leaves/
│           │   ├── index.tsx
│           │   ├── layout.tsx
│           │   └── use-layout.ts
│           ├── salary/
│           │   ├── index.tsx
│           │   ├── layout.tsx
│           │   └── use-layout.ts
│           ├── import-csv/
│           │   ├── index.tsx
│           │   ├── layout.tsx
│           │   └── use-layout.ts
│           ├── login/
│           │   ├── index.tsx
│           │   ├── layout.tsx
│           │   └── use-layout.ts
│           └── register/
│               ├── index.tsx
│               ├── layout.tsx
│               └── use-layout.ts
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm
- PostgreSQL database (Neon or local)

### Backend

```bash
cd server
cp .env.example .env
# Edit .env with your SQL_CONNECTION_STRING, JWT_SECRET, etc.
npm install
npm run seed        # optional: seed demo data
npm run dev         # runs on http://localhost:5001 (ts-node)
# or:
npm run build       # tsc -> dist/
npm start           # node dist/index.js
```

### Frontend

```bash
cd client
npm install
npm run dev         # runs on http://localhost:5173 (proxy to :5001)
```

### Demo Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Employer | employer@demo.com | password |
| Employee | john@demo.com | password |

## API Endpoints

- `POST /api/auth/register` — register user
- `POST /api/auth/login` — login
- `GET /api/auth/me` — current user
- `GET/POST/DELETE /api/employees` — employee CRUD (employer)
- `GET /api/attendance` — list attendance
- `POST /api/attendance/punch` — record punch
- `POST /api/attendance/punch-out` — punch out today
- `POST /api/attendance/import-csv` — CSV import (employer)
- `GET/POST /api/leaves/types` — leave types
- `GET/POST /api/leaves` — leave applications
- `PATCH /api/leaves/:id/review` — approve/reject (employer)
- `GET/POST /api/holidays` — holidays
- `GET/POST/PATCH /api/salary` — salary records
- `GET /api/dashboard/stats` — dashboard overview (role-aware)
- `GET /api/dashboard/recent-attendance` — recent attendance (role-aware)
- `GET /api/dashboard/pending-leaves` — pending leaves (role-aware)

## Page Architecture

Each page follows a **layout + logic** split:
- `layout.tsx` — pure UI rendering (Tailwind + lucide-react)
- `use-layout.ts` — all React state, API calls, and handlers
- `index.tsx` — thin wrapper that renders `<Layout />`

The dashboard is role-aware: employers see org-wide stats, employees see personalized data with a visualization chart.

## License

MIT