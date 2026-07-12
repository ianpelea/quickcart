# QuickCart

A mini full-stack e-commerce app built for a technical exam. Browse products, add
them to a cart, check out, and view your order history. Runs **out of the box**
with a single command — no accounts, keys, or external services required.

## Features

**Two workflows across four core screens** (plus auth and an analytics extra):

| Screen | What it does |
| ------ | ------------ |
| Product listing (`/products`) | Server-rendered catalogue with responsive grid, loading/empty/error states |
| Product detail (`/products/:id`) | SSR page with dynamic SEO metadata, quantity selector, add to cart |
| Cart & checkout (`/cart`) | **Workflow 1** — edit quantities, live total, place an order |
| Order history (`/orders`) | **Workflow 2** — the logged-in user's past orders with line items |
| Login / Signup | Email/password auth; protected pages redirect to login |
| Analytics (`/stats`) | Nice-to-have — page-view tracking dashboard |

**Highlights:** TypeScript end-to-end · layered backend + **event-driven inventory**
(stock deducted via a decoupled `order.created` handler) · SSR + SEO · zod validation ·
centralized error handling · toast notifications · mobile-responsive · unit tests ·
Postman collection · fully Dockerized.

## Tech stack

| Layer     | Technology                                              |
| --------- | ------------------------------------------------------- |
| Frontend  | Next.js (App Router) + TypeScript + Bootstrap           |
| Backend   | Node.js + Express + TypeScript (layered)                |
| Database  | PostgreSQL (`pg`)                                        |
| Auth      | Local email/password — bcrypt hashing + JWT sessions    |
| Infra     | Docker Compose (db + backend + frontend)                |
| API docs  | Postman collection (`/postman`)                         |

## Quick start (Docker — recommended)

The only prerequisite is **Docker Desktop** (or Docker Engine + Compose v2).

```bash
docker compose up --build
```

Then open **http://localhost:3000**. That's it — Postgres is created and seeded
automatically, the backend and frontend build and start, and you can register an
account and place an order immediately.

> **Open http://localhost:3000** — not any `http://<hostname>:3000` URL the logs
> may print. Inside Docker, Next.js prints the container's internal hostname, which
> your browser can't resolve; the app is always reachable at `localhost` via the
> mapped port.

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Postgres: localhost:5432 (user `postgres`, password `postgres`, db `quickcart`)

Stop and wipe everything (including the database volume):

```bash
docker compose down -v
```

## Repository layout

```
QuickCart/
  backend/            Express + TypeScript API (layered: routes -> controllers -> services -> repositories)
  frontend/           Next.js App Router frontend
  db/init/            schema.sql + seed.sql (auto-run by the Postgres container)
  postman/            Postman collection + environment
  docker-compose.yml  db + backend + frontend
  package.json        root scripts (docker:up, dev via concurrently)
```

## Architecture overview

The backend follows a **layered architecture** so each concern lives in one place:

```
HTTP request
  -> routes/          define paths, attach auth + validation middleware
  -> controllers/     parse the request, call a service, shape the response
  -> services/        business logic (order pricing, auth, orchestration)
  -> repositories/    all PostgreSQL access (via `pg`)
  -> response
```

Cross-cutting middleware: JWT auth (`middleware/auth.ts`), zod request validation
(`middleware/validate.ts`), and a centralized error handler (`middleware/errorHandler.ts`)
that maps typed `AppError`s to JSON responses. Every response is wrapped as `{ data: ... }`.

### Authentication

Auth is fully local (no third-party service):

- `POST /auth/register` and `POST /auth/login` hash/verify passwords with **bcrypt**
  and issue a stateless **JWT** signed with `JWT_SECRET`.
- `middleware/auth.ts` verifies the `Authorization: Bearer <token>` header and
  attaches the user to the request.

### Event-driven pattern (order.created)

Stock deduction is **decoupled** from order creation using Node's `EventEmitter`:

1. `orders.service` persists the order and its items (in a transaction), then emits
   an `order.created` event on a shared bus (`events/bus.ts`). It never touches stock directly.
2. A separate handler, `events/handlers/inventoryUpdated.handler.ts`, listens for
   `order.created` and deducts stock for each purchased item via the products repository.
3. Handlers are wired once at boot in `events/registerHandlers.ts`.

This keeps order creation and inventory management independent — you could add more
listeners (emails, analytics) to the same event without changing the order logic.

## API endpoints

| Method | Path                | Auth | Description                                 |
| ------ | ------------------- | ---- | ------------------------------------------- |
| GET    | `/health`           | no   | Liveness check                              |
| POST   | `/auth/register`    | no   | Create an account, returns a JWT            |
| POST   | `/auth/login`       | no   | Log in, returns a JWT                       |
| GET    | `/auth/me`          | yes  | Current user from the bearer token          |
| GET    | `/products`         | no   | List all products                           |
| GET    | `/products/:id`     | no   | Get a single product                        |
| POST   | `/orders`           | yes  | Create an order (emits `order.created`)     |
| GET    | `/orders`           | yes  | List the logged-in user's orders            |
| POST   | `/events/pageview`  | no   | Record a page view (analytics)              |
| GET    | `/events/stats`     | no   | Aggregate page-view stats                   |

Authenticated requests send the JWT as `Authorization: Bearer <token>`.

## Page analytics (nice-to-have)

Every route change sends a fire-and-forget beacon to `/events/pageview`. The
**Analytics** page (`/stats`) renders the aggregate: total views and the most-viewed
paths. See `PageViewTracker`, the `analytics.*` backend layer, and the `page_views` table.

## Running without Docker

You need Node.js >= 20 and a local PostgreSQL.

```bash
# 1. Create the database and load schema + seed
createdb quickcart
psql quickcart -f db/init/01_schema.sql
psql quickcart -f db/init/02_seed.sql

# 2. Configure env (defaults already point at the local db)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# 3. Install and run both apps
npm run install:all
npm run dev
```

## Tests

```bash
npm test                  # backend + frontend
npm --prefix backend test # 18 tests: order pricing, inventory event handler, auth service
npm --prefix frontend test #  6 tests: ProductCard rendering/interaction, cart total math
```

## Postman

The `postman/` folder ships a runnable collection and environment:

1. Import `QuickCart.postman_collection.json` and `QuickCart.postman_environment.json`,
   then select the **QuickCart Local** environment.
2. Run **Auth → Register** (or **Login** if the account exists) — it saves the JWT to `token`.
3. Run **Products → List products** — it saves the first product's id to `productId`.
4. Run **Orders → Create order**, then **List my orders**. Re-check the product's
   stock to see the `order.created` handler deducted it.

Requests chain via test scripts, so running the folders top-to-bottom works without
manual copy-paste.
