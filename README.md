# QuickCart

A mini full-stack e-commerce app built for a technical exam. Browse products, add them to a cart, check out, and view your order history. Authentication is handled by Supabase; the backend deducts stock through an event-driven pattern.

## Tech stack

| Layer     | Technology                                        |
| --------- | ------------------------------------------------- |
| Frontend  | Next.js (App Router) + TypeScript + Bootstrap     |
| Backend   | Node.js + Express + TypeScript (layered)          |
| Database  | Supabase (PostgreSQL)                             |
| Auth      | Supabase Auth (email/password)                    |
| API docs  | Postman collection (`/postman`)                   |

## Repository layout

```
QuickCart/
  backend/      Express + TypeScript API (layered: routes -> controllers -> services -> repositories)
  frontend/     Next.js App Router frontend
  supabase/     schema.sql, seed.sql, policies.sql
  postman/      Postman collection + environment
  package.json  root scripts (runs both apps via concurrently)
```

## Architecture overview

The backend follows a **layered architecture** so each concern lives in one place:

```
HTTP request
  -> routes/          define paths, attach auth + validation middleware
  -> controllers/     parse the request, call a service, shape the response
  -> services/        business logic (order total, orchestration)
  -> repositories/    all Supabase (database) access
  -> response
```

Cross-cutting middleware: JWT auth (`middleware/auth.ts`), zod request validation
(`middleware/validate.ts`), and a centralized error handler (`middleware/errorHandler.ts`)
that maps typed `AppError`s to JSON responses.

### Event-driven pattern (order.created)

Stock deduction is **decoupled** from order creation using Node's `EventEmitter`:

1. `orders.service` persists the order and its items, then emits an `order.created`
   event on a shared event bus (`events/bus.ts`). It never touches product stock directly.
2. A separate handler, `events/handlers/inventoryUpdated.handler.ts`, listens for
   `order.created` and deducts stock for each purchased item via the products repository.
3. Handlers are wired once at boot in `events/registerHandlers.ts`.

This keeps order creation and inventory management independent — you could add more
listeners (emails, analytics) to the same event without changing the order logic.

> Note: because the handler runs after the emit, stock deduction is logically a
> separate concern. The order API still reports success/failure of the deduction, but
> the code path stays decoupled through the event bus.

## Prerequisites

- Node.js >= 20 (an active LTS; tested on 20 and 22 — see `.nvmrc`)
- A free [Supabase](https://supabase.com) account

> Using [nvm](https://github.com/nvm-sh/nvm)? Run `nvm use` in the project root to
> switch to the version pinned in `.nvmrc`.

## Setup

### 1. Create a Supabase project

1. Create a new project at https://supabase.com.
2. In the SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`.
3. From **Project Settings -> API**, copy the Project URL, the `anon` key, and the
   `service_role` key.
4. Under **Authentication -> Providers -> Email**, disable "Confirm email" so that
   accounts created on the signup page can log in immediately (or leave it on and
   confirm via the emailed link).

### 2. Configure environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Fill in the Supabase values in both files (see comments inside each `.env.example`).

### 3. Install dependencies

```bash
npm run install:all
```

### 4. Run both apps

```bash
npm run dev
```

- Backend API: http://localhost:4000
- Frontend: http://localhost:3000

You can also run them separately with `npm run dev:backend` and `npm run dev:frontend`.

## Tests

```bash
npm test              # backend + frontend
npm --prefix backend test
npm --prefix frontend test
```

## API endpoints

| Method | Path            | Auth | Description                                    |
| ------ | --------------- | ---- | ---------------------------------------------- |
| GET    | `/health`       | no   | Liveness check                                 |
| GET    | `/products`     | no   | List all products                              |
| GET    | `/products/:id` | no   | Get a single product                           |
| POST   | `/orders`       | yes  | Create an order (emits `order.created`)        |
| GET    | `/orders`       | yes  | List the logged-in user's orders               |

Authenticated requests send the Supabase access token as `Authorization: Bearer <token>`.

## Postman

The `postman/` folder ships a runnable collection and environment:

- `QuickCart.postman_collection.json` — Health, Auth, Products, Orders (incl. a 401 negative test)
- `QuickCart.postman_environment.json` — **QuickCart Local** env vars

Steps:

1. Import both files, then select the **QuickCart Local** environment.
2. Fill in `supabaseUrl`, `supabaseAnonKey`, `email`, and `password` (an account you created via the signup page).
3. Run **Auth → Login (get token)** — it stores the JWT in `token`.
4. Run **Products → List products** — it stores the first product's id in `productId`.
5. Run **Orders → Create order**, then **List my orders**. Re-check the product's stock to see the `order.created` handler deducted it.

The requests chain via test scripts, so running the folders top-to-bottom works without manual copy-paste.
