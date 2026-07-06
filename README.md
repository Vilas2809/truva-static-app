# Truve Sol

A Bay Area startup community site — events, RSVPs, contact, and sponsorship —
built on a FastAPI backend + static HTML/JS frontend, behind Traefik, backed by PostgreSQL.

## Stack

- **backend/** — FastAPI app (SQLAlchemy async + asyncpg), exposes `/api/*`
- **frontend/** — static HTML/JS/CSS served by nginx (no build step, no framework)
- **traefik** — reverse proxy routing `localhost` -> frontend, `localhost/api` -> backend
- **db** — PostgreSQL 16

## Pages

- `/` — Home: hero, upcoming events preview, value props
- `/events.html` — Full events list with featured event + RSVP
- `/event.html?slug=...` — Event detail: agenda, speakers, availability, RSVP, share
- `/contact.html` — Contact form + FAQ
- `/sponsorship.html` — Sponsorship packages, Stripe Checkout for the fixed-price package

## API

- `GET /api/events`, `GET /api/events/{slug}`
- `POST /api/rsvp` — 409 if the same email already RSVP'd to that event
- `POST /api/contact`
- `POST /api/stripe/create-checkout-session`, `POST /api/stripe/webhook`

There is no admin dashboard or auth in this version — events are seeded directly
into the database on backend startup (`app/seed.py`), idempotently (skipped if
the `events` table already has rows).

## Run it

```bash
cp .env.example .env   # adjust credentials, add Stripe test keys if desired
docker compose up --build
```

- App: http://localhost:8091
- API: http://localhost:8091/api/events
- Traefik dashboard: http://localhost:8092

> Traefik listens on host port 8091 (not 80) because ports 80, 8080, and 8081 were already
> in use by other local projects on this machine. On a real server (or once those ports free
> up), change the `traefik` service's port mapping in `docker-compose.yml` back to `"80:80"`
> and update the `Host(...)` rules to your real domain.

### Sponsorship / Stripe

Without `STRIPE_SECRET_KEY` set, the "Sponsor a session" checkout button will
return a 503 ("Payment processing is not configured.") — this is expected in a
fresh checkout. To test the real flow, add Stripe **test-mode** keys to `.env`:

```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

Use the Stripe CLI to forward webhook events locally:

```bash
stripe listen --forward-to localhost:8091/api/stripe/webhook
```

## Notes

- Tables are created automatically on backend startup (no migrations tool wired up yet).
- Postgres data persists in the `db_data` docker volume.

## Deploying on Coolify

Coolify runs its own reverse proxy on ports 80/443, so the bundled `traefik`
service isn't used in production — deploy with **`docker-compose.coolify.yml`**
instead, which only defines `backend` and `frontend`.

1. **Database**: create a Postgres resource in Coolify (rather than running `db`
   in the compose file) and copy its internal connection string. Coolify gives
   you a `postgres://user:password@<container-name>:5432/<db>` URL — rewrite
   the scheme to `postgresql+asyncpg://` for `DATABASE_URL` since the backend
   uses SQLAlchemy's async driver.
2. **New resource**: in Coolify, create a "Docker Compose" application from this
   repo, pointing it at `docker-compose.coolify.yml`.
3. **Networking**: a standalone Coolify database resource lives on the shared
   `coolify` docker network, separate from the app's own per-deployment
   network — that's why `docker-compose.coolify.yml` explicitly attaches
   `backend` to both `default` and `coolify`. No action needed unless you add
   more services that also need to reach the database.
4. **Domains**: assign two domains — one to `frontend` (port `80`), one to
   `backend` (port `8000`) — e.g. `app.example.com` and `api.example.com`.
   Coolify handles SSL for both automatically once real DNS points at the
   server (for local/no-domain testing, a wildcard DNS service like
   `<ip>.sslip.io` works too, over HTTP only).
5. **Environment variables**: set the variables listed in
   `.env.coolify.example` (`DATABASE_URL`, `CORS_ORIGINS`, `API_BASE_URL`, and
   the Stripe keys if needed). `API_BASE_URL` is baked into the frontend at
   build time, so it must be the full backend URL including `/api`, e.g.
   `https://api.example.com/api`; `CORS_ORIGINS` must be the full frontend URL
   (`https://app.example.com`) so the backend accepts cross-origin requests
   from it.
6. Deploy. Backend tables are created and seeded automatically on first boot,
   same as local dev.
