# EventPulse — Event Intelligence & Management System

Full-stack geospatial event discovery, lifecycle management, and analytics platform built with **React + Vite + Tailwind + Leaflet + Recharts** (`Frontend/`) and **Java 21 + Spring Boot 3 + MySQL 8 / H2** (`Backend/`).

## Prerequisites

- **Node.js** 18+ and **npm**
- **Java 21+** and **Maven**
- **MySQL 8** (optional for `dev` profile, which uses embedded H2 in MySQL compatibility mode)

## Quick Start

1. **Install frontend dependencies:**
   ```bash
   npm run install:frontend
   ```

2. **Start the Spring Boot backend (`http://localhost:8080`):**
   - Zero-setup dev mode (H2 file DB):
     ```bash
     npm run backend:dev
     ```
   - Or MySQL 8 mode (uses `DB_USERNAME` / `DB_PASSWORD`, defaults `root` / `root`):
     ```bash
     npm run backend
     ```

3. **Start the React frontend (`http://localhost:5173`):**
   ```bash
   npm run dev
   ```

## Testing & Verification

- **Backend integration tests:**
  ```bash
  npm run backend:test
  ```
- **Frontend production build:**
  ```bash
  npm run build
  ```

## Deployment

* **Frontend (`Frontend/` on Vercel):**
  * Set **Root Directory** to `Frontend` (`vercel.json` handles SPA routing).
  * Set env var `VITE_API_BASE_URL=https://<your-backend-domain>/api` (see `Frontend/.env.example`).
* **Backend (`Backend/` via Docker on Render / Railway / Fly.io):**
  * Use `Backend/Dockerfile` with Root Directory `Backend`.
  * Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, and `CORS_ALLOWED_ORIGINS=https://<your-app>.vercel.app,https://*.vercel.app` (or set `SPRING_PROFILES_ACTIVE=dev` for embedded H2).

## Contributing

1. Pull latest `main` and create a feature branch:
   ```bash
   git checkout -b feat/your-feature
   ```
2. Make changes and run `npm run backend:test` and `npm run build` before committing.
3. Open a Pull Request against `main`.

See [`Frontend/README.md`](Frontend/README.md) and [`Backend/README.md`](Backend/README.md) for module-specific details.
