# MIRACLE Commerce

MIRACLE Commerce is a professional SaaS commerce operating system with a premium black-and-gold dashboard and separated public storefronts.

## Stack

- Frontend: Next.js 15, React, TypeScript, Tailwind CSS, Framer Motion, Recharts, React Hook Form
- Backend: FastAPI, SQLModel, SQLite for development, PostgreSQL-ready via `DATABASE_URL`
- Deploy: Docker, Vercel frontend, Render backend

## Development

```bash
cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload
cd frontend && npm install && npm run dev
```

Default owner login: `owner@miracle.test` / `Miracle123!`.

## Docker

```bash
docker compose up --build
```

## Features

- JWT authentication with hashed passwords.
- Manual product management with supplier fields, variants, tags, margin and status.
- Store generator that creates separated online storefront routes.
- Orders, payment settings and analytics REST APIs.
- Premium dashboard with metrics, charts, recent orders, top products, skeleton loading and responsive glassmorphism UI.
