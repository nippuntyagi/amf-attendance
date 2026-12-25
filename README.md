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

### Employee
- View own attendance history
- Apply for leaves
- View pending leaves and holidays
- View monthly salary

## Tech Stack

- **Backend:** Node.js + Express (TypeScript, `ts-node`/`tsc`)
- **Database:** SQLite (`better-sqlite3`)
- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Auth:** JWT (role-based: employer / employee)

## Project Structure

```
biometric-attendance-dashboard/
├── README.md
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── src/
│   │   ├── index.ts              # Express entry point
│   │   ├── db.ts                 # SQLite connection + schema init
│   │   ├── seed.ts               # Seed data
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
│       │   └── AuthContext.tsx
│       ├── components/
│       │   ├── Layout.tsx
│       │   ├── Sidebar.tsx
│       │   └── ProtectedRoute.tsx
│       └── pages/
│           ├── Login.tsx
│           ├── Register.tsx
│           ├── Dashboard.tsx
│           ├── Attendance.tsx
│           ├── Employees.tsx
│           ├── Leaves.tsx
│           ├── Holidays.tsx
│           ├── Salary.tsx
│           └── ImportCsv.tsx
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Backend

```bash
cd server
cp .env.example .env
npm install
npm run seed        # optional: seed demo data
npm run dev         # runs on http://localhost:5000 (ts-node)
# or:
npm run build       # tsc -> dist/
npm start           # node dist/index.js
```

### Frontend

```bash
cd client
npm install
npm run dev         # runs on http://localhost:5173 (proxy to :5000)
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
- `GET /api/dashboard/stats` — dashboard overview

## License

MIT