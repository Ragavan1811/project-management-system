# PMS Portal (React + MongoDB)

Full-stack project management demo:

- **Frontend**: Vite + React, charts (Recharts), animations (Framer Motion), Kanban board, bar-style navigation
- **Backend**: Express + MongoDB (Mongoose), JWT auth
- **Dev**: Vite proxies `/api` → `http://localhost:4000`

## Prerequisites

- **Node.js** 18+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/pms`) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and set `MONGODB_URI` in `.env`

## Setup

1. Copy environment file:

   ```bash
   copy .env.example .env
   ```

2. Edit `.env` — set `MONGODB_URI` and a strong `JWT_SECRET` for production.

3. Install and run **both** API and UI:

   ```bash
   npm install
   npm run dev
   ```

   This starts:

   - **UI**: [http://localhost:5173](http://localhost:5173)
   - **API**: [http://localhost:4000](http://localhost:4000) — health check: [http://localhost:4000/api/health](http://localhost:4000/api/health)

4. On first API start, demo users and sample projects/tasks are **seeded** into MongoDB.

## Demo login

| Role   | Email           | Password  |
|--------|-----------------|-----------|
| Host   | host@pms.com    | host123   |
| Client | client@pms.com | client123 |

## Scripts

| Command            | Description                          |
|--------------------|--------------------------------------|
| `npm run dev`      | API + Vite (concurrent)              |
| `npm run dev:client` | Frontend only                      |
| `npm run dev:server` | API only                           |
| `npm run build`    | Production build (frontend)        |
| `npm run preview`  | Preview production build             |

## Production notes

- Set `VITE_API_URL` if the API is on another origin, or serve the built `dist/` behind the same host as the API.
- Use a strong `JWT_SECRET` and restrict `CORS_ORIGIN` if needed.
