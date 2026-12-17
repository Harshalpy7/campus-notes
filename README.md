# CampusNotes — Teacher–Student Notes Management System

A college-level educational SaaS web application where administrators manage users and subjects, teachers upload unit-wise lecture notes to assigned subjects, and students search, filter, and download study materials for their enrolled subjects.

## Project Structure

```text
/
├── client/          # React + Vite frontend
├── server/          # Node.js + Express backend
├── docs/            # Architecture, database, API, security, UI, and roadmap docs
├── AGENTS.md        # Permanent engineering & workflow rules
└── package.json     # Monorepo scripts
```

## Documentation

- [Architecture](docs/architecture.md)
- [Requirements](docs/requirements.md)
- [Database Design](docs/database.md)
- [API Specification](docs/api.md)
- [Authentication](docs/authentication.md)
- [Authorization & Security](docs/authorization.md)
- [UI Design System](docs/ui-design.md)
- [Testing Strategy](docs/testing.md)
- [Deployment Guide](docs/deployment.md)
- [Development Roadmap](docs/roadmap.md)

## Quick Start

1. Copy environment templates:
   - `server/.env.example` -> `server/.env`
   - `client/.env.example` -> `client/.env`
2. Install dependencies:
   ```bash
   npm run install:all
   ```
   *(On Windows PowerShell if script execution is restricted, use `npm.cmd`.)*
3. Start development servers:
   ```bash
   npm run dev
   ```
   - Backend API: `http://localhost:5000/api/v1/health`
   - Frontend App: `http://localhost:5173`
