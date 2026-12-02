# Architecture Overview — Grandeur HMS

## Workspace Structure

```text
/
├── server.ts                  # Unified Express + Socket.IO + Vite entry point (Port 3000)
├── backend/
│   ├── config/                # Env & MongoDB connection management
│   ├── models/                # Mongoose schemas for all SRS collections
│   ├── controllers/           # REST API request handlers
│   ├── routes/                # Express route definitions with RBAC middleware
│   ├── middleware/            # JWT auth, role checks, rate limiters, error handler
│   ├── services/              # Data persistence service (MongoDB + local store fallback)
│   ├── sockets/               # Authenticated Socket.IO server & role-based rooms
│   ├── validators/            # Zod request validation schemas
│   └── utils/                 # JWT & logger utilities
├── src/
│   ├── api/                   # Typed fetch API client with in-memory Bearer auth
│   ├── context/               # AuthContext (bootstrap check, login, silent refresh)
│   ├── layouts/               # Responsive AdminLayout (sidebar + drawer + top bar)
│   ├── pages/                 # AuthPage, DashboardPage, StaffPage, AuditLogsPage, SettingsPage, RoadmapPage
│   ├── types/                 # Shared frontend TypeScript interfaces
│   ├── App.tsx                # Protected routes & app router
│   └── main.tsx               # React entry point
├── documentation/
│   └── ARCHITECTURE.md
└── PROJECT_STATUS.md
```

## Security Design

1. **In-Memory Access Tokens + HttpOnly Refresh Cookie**: Short-lived JWT access tokens live strictly in React memory (`Authorization: Bearer`), paired with an `HttpOnly; Secure; SameSite=None; Partitioned` refresh cookie scoped to `/api/auth`.
2. **First-Run Admin Claim**: When zero users exist, `/api/auth/bootstrap` lets the operator create the initial `HOTEL_ADMIN` account with a bcrypt-hashed password and atomically locks once initialized.
3. **RBAC Enforcement**: Every protected route validates both JWT signature and current user active status in the database, then enforces allowed roles (`SUPER_ADMIN`, `HOTEL_ADMIN`, etc.).
4. **Input Validation**: All API payloads are parsed with Zod schemas before reaching the database layer.
