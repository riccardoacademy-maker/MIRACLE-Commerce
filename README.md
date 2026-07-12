# MIRACLE Commerce

MIRACLE Commerce is a professional black-and-gold SaaS commerce platform with a separated owner dashboard and public ecommerce storefronts.

## Stack

- Frontend: Next.js 15, React, TypeScript, Tailwind CSS, Framer Motion, Recharts, React Hook Form
- Backend: FastAPI, SQLModel, SQLite for development, PostgreSQL-ready through `DATABASE_URL`
- Deploy: Docker, Vercel for the frontend, Render for the backend

## Local development

Backend:

```bash
cd backend
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Default owner login for development is `owner@miracle.test` with password `Miracle123!`.

## Docker

```bash
docker compose up --build
```

## Real application flow

1. Sign in at `/login`.
2. Open `/stores` and create a store with name, slug, slogan, logo, colors, language, currency and payment/contact data.
3. Open `/products`, select a store, upload product images from the computer and add manual products.
4. Visit `/store/{slug}` to see the separated public ecommerce site.
5. A visitor adds products to the cart and checks out.
6. The backend saves the order in the database.
7. `/dashboard`, `/orders` and `/analytics` calculate revenue, orders, products, profit and best sellers from real database rows only.

## API coverage

- `POST /stores`, `GET /stores`, `GET /stores/{slug}`, `PATCH /stores/{id}`, `DELETE /stores/{id}`
- `POST /products`, `GET /stores/{store_id}/products`, `PATCH /products/{id}`, `DELETE /products/{id}`
- `POST /orders`, `GET /stores/{store_id}/orders`
- `GET /stores/{store_id}/analytics`
- `POST /uploads/images`

Visitor and conversion tracking are intentionally not invented. Until a tracking subsystem is added, analytics returns `Tracking visite non ancora configurato`.
