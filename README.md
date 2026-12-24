# E-Store

Vue 3 + Vite + Tailwind storefront with an Express + PostgreSQL API.

## Run with Docker (recommended)

Requires Docker Desktop with Compose. This starts PostgreSQL, the API and the built frontend:

```bash
cp .env.example .env      # optional: override defaults
docker compose up --build
```

- App: <http://localhost:5173>
- API: <http://localhost:5173/api> (proxied to the backend container; port 3000 is not published to the host)
- PostgreSQL: `localhost:5433` (user `postgres`, password `rootpassword`, database `ecommerce`)

On first start the backend container waits for PostgreSQL, runs migrations and seeders, then starts the API. Data lives in the `postgres-data` volume and uploads in the `uploads` volume, so it survives restarts. Use `docker compose down` to stop, and `docker compose down -v` to erase the data and start fresh.

If your database was seeded before the management roles existed, apply just the new seeder without wiping data:

```bash
docker compose exec backend npx sequelize-cli db:seed:all
```

To follow logs: `docker compose logs -f backend` (or `frontend`, `db`).

> Stop the local frontend `npm run dev` server first — it uses port 5173, which would otherwise shadow the Docker app at <http://localhost:5173>. (The Docker API is reached through the frontend proxy, so a local backend on port 3000 does not conflict.)

## Quick start (without Docker)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then edit the DB credentials
npm run dev               # http://localhost:3000
```

Required `.env` values:

| Variable | Meaning |
| --- | --- |
| `DB_HOST`, `DB_PORT` | PostgreSQL host/port (defaults `127.0.0.1:5432`) |
| `DB_NAME` | Database name (this machine uses `ecommerce`) |
| `DB_USER`, `DB_PASSWORD` | PostgreSQL credentials |
| `DB_DIALECT` | `postgres` |
| `JWT_SECRET` | Any long random string for local development |
| `STRIPE_SECRET_KEY` | A Stripe **test** key; a placeholder is included so the server can boot |
| `STRIPE_WEBHOOK_SECRET` | Needed only for Stripe webhooks |

If you need to create the schema from scratch:

```bash
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env      # optional: Stripe publishable key
npm run dev               # http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:3000`, so keep the backend running.

### 3. Open the app

- Storefront: <http://localhost:5173>
- Login: <http://localhost:5173/login>
- Admin: <http://localhost:5173/admin/dashboard> (requires an admin account)

Seeded demo accounts:

| Role | Email | Password | Access |
| --- | --- | --- | --- |
| Administrator | `admin@gmail.com` | `admin123` | Everything, including users and system settings |
| Manager | `manager@gmail.com` | `manager123` | Catalog, orders, promotions, banners, analytics, users (view only) |
| Staff | `staff@gmail.com` | `staff123` | Products, orders, and read-only content/campaign pages |
| Customer | `user@gmail.com` | `user123` | Storefront, cart, checkout, own orders and profile |

### Roles and permissions

Role ids and permission names are defined in `backend/constants/access.js` and mirrored in
`frontend/src/constants/permissions.js`. The same permission names drive the API middleware,
the admin route guards, the sidebar links, and action buttons.

| Area | Admin | Manager | Staff | Customer |
| --- | :---: | :---: | :---: | :---: |
| Dashboard | Full | Full | Full | — |
| Users | Full | View | — | — |
| Products / brands | Full | Full | Edit | View |
| Categories | Full | Full | View | View |
| Orders | Full | Full | View / status | Own only |
| Promotions / banners | Full | Full | View | View |
| Analytics | Full | Full | — | — |
| Settings | Full | Own profile | Own profile | Own profile |
| Roles | Full | — | — | — |

The admin Settings page (`/admin/settings`) loads and saves the signed-in account through
`GET/PUT /api/profile` and `PUT /api/profile/password`, and shows the permissions for that role.

## Useful commands

| Command | Where | Purpose |
| --- | --- | --- |
| `npm run dev` | `frontend/` | Vite dev server with hot reload |
| `npm run build` | `frontend/` | Production build to `frontend/dist` |
| `npm run preview` | `frontend/` | Preview the production build |
| `npm run dev` | `backend/` | Express API with nodemon |
| `npm start` | `backend/` | Express API without nodemon |

## UI design system

Shared design tokens live in `frontend/tailwind.config.js` and `frontend/src/assets/main.css`.
Reusable classes: `.container-page`, `.section`, `.section-title`, `.card`, `.btn-primary`, `.btn-outline`, `.input`, `.chip`, and color scales `brand-*` / `ink-*`.

## Notes

- Uploaded images are served by the backend from `backend/uploads`.
- Card payments require real Stripe test keys; the rest of the UI works with placeholders.
