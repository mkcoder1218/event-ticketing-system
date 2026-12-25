# Eventra — Event Ticketing System

Eventra is a full-stack event ticketing, simulated payment, digital ticket issuance, and single-use gate check-in platform built with **Django REST Framework**, **React + TypeScript**, and **PostgreSQL**.

---

## 1. Project Overview

The platform supports the end-to-end event lifecycle across three distinct user roles:

- **Attendee:** Discovers published events, creates purchases, completes simulated payments, and accesses issued digital tickets with QR codes.
- **Organizer:** Creates, edits, and publishes events, manages ticket pricing and capacity, and monitors live ticket sales and check-in counts.
- **Door Staff:** Scans ticket QR codes via device camera or enters ticket UUIDs manually to receive immediate, single-use admission decisions.

---

## 2. Features by User Role

### Public & Attendee
- Public event discovery (`/`) and searchable/sortable event directory (`/events`).
- Event detail view (`/events/:slug`) with server-authoritative pricing and capacity.
- Public attendee registration (`POST /api/auth/register/`) and JWT login (`POST /api/auth/login/`).
- Purchase creation (`POST /api/purchases/`) and simulated payment (`POST /api/purchases/{purchase_id}/pay/`) with dedicated success and failure states.
- Digital ticket wallet (`/attendee/tickets`) and mobile-friendly QR pass view (`/attendee/tickets/:code`) encoding the exact ticket UUID.

### Organizer
- Organizer dashboard (`/organizer/dashboard`) showing owned event counts, configured capacity, tickets sold, and checked-in admissions (`GET /api/events/mine/`).
- Event management table (`/organizer/events`) with status filtering (`all`, `published`, `draft`, `cancelled`) and draft publication (`POST /api/events/{slug}/publish/`).
- Event creation (`/organizer/events/new`) and editing (`/organizer/events/:slug/edit`) with React Hook Form + Zod validation and server-side capacity-invariant protection.

### Door Staff
- Dedicated Gate Check-In Console (`/door-staff/check-in`) with browser camera QR scanning (`html5-qrcode`) and manual UUID fallback.
- Immediate backend-authoritative admission banners (`ADMITTED`, `REFUSED — ALREADY CHECKED IN`, `REFUSED — INVALID TICKET`, `VERIFICATION ERROR`).

---

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.13, Django 5.2, Django REST Framework 3.18, SimpleJWT 5.5, drf-spectacular |
| Frontend | React 19, TypeScript (strict), Vite 8, Tailwind CSS 4, React Router 7, TanStack Query 5, Axios, React Hook Form, Zod, Lucide React, `qrcode.react`, `html5-qrcode` |
| Database | PostgreSQL 16 (`psycopg` 3) |
| Containers | Docker Compose (`postgres:16-alpine`, `python:3.13-slim`, `node:24-alpine` + `nginx:1.27-alpine`) |

---

## 4. Architecture Overview

- **Backend (`backend/apps/`):** Modular Django apps (`accounts`, `events`, `tickets`, `checkins`) with thin DRF views, explicit role/object permissions (`permissions.py`), serializers for boundary validation, and transactional service modules (`services/`) using `transaction.atomic()` and `select_for_update()`.
- **Frontend (`frontend/src/`):** Feature-oriented architecture (`app/`, `components/ui/`, `features/{auth,events,purchases,tickets,organizer,checkins}/`, `lib/api/`, `styles/`, `types/`). Axios handles JWT injection, single-flight refresh retry, and centralized error normalization (`ApiClientError`).

---

## 5. Repository Structure

```text
event-ticketing-system/
├── backend/
│   ├── apps/
│   │   ├── accounts/          # Custom User model, registration, JWT login/refresh, /me/
│   │   ├── events/            # Event model, public/organizer APIs, seed_sample_data
│   │   ├── tickets/           # Purchase, PaymentAttempt, Ticket models, services & APIs
│   │   └── checkins/          # CheckIn model, atomic admission service & API
│   ├── config/                # Django settings & root URLconf
│   ├── .env.example
│   ├── .dockerignore
│   ├── Dockerfile
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── app/               # Layouts, providers, router
│   │   ├── components/ui/     # Shared Eventra UI primitives
│   │   ├── features/          # auth, events, purchases, tickets, organizer, checkins
│   │   ├── lib/api/           # Axios client, token storage, error normalization
│   │   ├── styles/            # Tailwind v4 @theme tokens
│   │   └── types/             # Shared API types
│   ├── .env.example
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── .env.example
├── CONTRIBUTING.md
├── docker-compose.yml
├── requirements.txt
└── README.md
```

---

## 6. Prerequisites

- **Local Development:** Python 3.13+, Node.js 20+ (tested on v24.18.0), PostgreSQL 15+
- **Docker:** Docker Engine + Docker Compose v2

---

## 7. Local Development Setup

### Backend
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy backend\.env.example backend\.env
# Edit backend\.env with your local PostgreSQL credentials and SECRET_KEY
python backend/manage.py migrate
python backend/manage.py seed_sample_data
python backend/manage.py runserver
```

### Frontend
```powershell
cd frontend
copy .env.example .env
npm ci
npm run dev
```

Open `http://localhost:5173`.

---

## 8. Environment Configuration

- **Root `.env.example`:** Used for Docker Compose (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_PORT`, `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `VITE_API_BASE_URL`).
- **`backend/.env.example`:** Django database and security settings.
- **`frontend/.env.example`:** `VITE_API_BASE_URL=http://localhost:8000/api`.

Never commit real `.env` files or production secrets.

---

## 9. Database & Migrations

```powershell
python backend/manage.py migrate
python backend/manage.py makemigrations --check --dry-run
```

PostgreSQL is required (database-level `CheckConstraint`s, `select_for_update()`, and `TransactionTestCase` concurrency tests rely on PostgreSQL semantics).

---

## 10. Docker Compose Setup

```bash
cp .env.example .env
docker compose up --build
```

Services started:
- `db` (`postgres:16-alpine` on port `5432` with `postgres_data` volume and `pg_isready` healthcheck)
- `backend` (runs migrations, seeds demo data idempotently, and serves Django on port `8000`)
- `frontend` (builds Vite production bundle and serves via Nginx on port `5173`)

> **Note:** Docker is not installed in the assessment build environment where this repository was authored, so `docker compose up --build` runtime execution remains to be verified in a Docker-enabled environment.

---

## 11. Sample Data & Demo Accounts

Run the idempotent seed command:

```powershell
python backend/manage.py seed_sample_data
```

### Development-Only Demo Credentials

| Role | Username | Password | Email |
|---|---|---|---|
| **Attendee** | `demo_attendee` | `DemoPass123!` | `attendee.demo@eventra.local` |
| **Organizer** | `demo_organizer` | `DemoPass123!` | `organizer.demo@eventra.local` |
| **Door Staff** | `demo_door_staff` | `DemoPass123!` | `doorstaff.demo@eventra.local` |

The command also creates 6 published sample events and 1 draft event owned by `demo_organizer`. It uses `get_or_create` and does not overwrite existing users or passwords.

---

## 12. Running Tests & Checks

### Backend Tests & System Checks
```powershell
python backend/manage.py test apps.accounts apps.events apps.tickets apps.checkins
python backend/manage.py check
python backend/manage.py makemigrations --check --dry-run
```

### Frontend Lint & Production Build
```powershell
cd frontend
npm run lint
npm run build
```

---

## 13. API Endpoints Overview

- **Auth (`/api/auth/`):** `POST register/`, `POST login/`, `POST token/refresh/`, `GET me/`
- **Events (`/api/events/`):** `GET /` (public published), `POST /` (organizer), `GET mine/` (organizer with `tickets_sold` & `checked_in_count`), `GET {slug}/` (public or owner), `PATCH {slug}/` (owner), `POST {slug}/publish/` (owner)
- **Tickets & Purchases (`/api/`):** `POST purchases/` (attendee), `POST purchases/{purchase_id}/pay/` (attendee), `GET tickets/mine/` (attendee)
- **Check-Ins (`/api/checkins/`):** `POST /` (door staff)

`drf-spectacular` is configured as `DEFAULT_SCHEMA_CLASS`, though dedicated `/api/schema/` or Swagger UI routes are not mounted in `config/urls.py`.

---

## 14. Key Architecture & Business-Rule Decisions

1. **Pending Purchases Do Not Reserve Inventory:** `create_purchase()` checks current capacity under an `Event` lock and creates a `pending` purchase without reserving stock. `process_simulated_payment()` re-acquires `Purchase` and `Event` row locks (`select_for_update()`), re-verifies remaining capacity against issued `Ticket` rows, and atomically creates `Ticket` records. This prevents abandoned pending carts from locking out legitimate buyers while guaranteeing zero overselling.
2. **Capacity Reduction Invariant:** `update_event()` locks the `Event` row with `select_for_update()` and rejects any `ticket_quantity` below `Ticket.objects.filter(event_id=...).count()`.
3. **Single-Use Admission:** `check_in_ticket()` locks the `Ticket` row (`select_for_update()`), checks for an existing `CheckIn`, and relies on PostgreSQL's `OneToOneField` unique constraint (`checkins_checkin_ticket_id_key`) as the final safeguard, translating only that constraint violation to HTTP `409 Conflict`.
4. **Existence-Hiding Authorization:** Private draft/cancelled events return `404` to non-owners, and `POST /api/purchases/{id}/pay/` returns `404` for both missing purchases and purchases owned by other attendees.
5. **Server-Authoritative Identity & Pricing:** Public registration forces `role=attendee`; `Purchase.save()` computes `total_amount` using `Decimal` arithmetic from the snapshotted `event.ticket_price`.

---

## 15. Known Limitations & Unfinished Work

- **Check-in History & Detailed Sales Reports:** Door staff cannot list past check-ins (`GET /api/checkins/` is not implemented), and organizer gross revenue / per-order breakdown endpoints are not yet exposed (dashboard displays `tickets_sold` and `checked_in_count` per event).
- **Token Revocation:** Logout is client-side (clears local tokens and query cache); SimpleJWT refresh token rotation and blacklisting are not enabled.
- **Purchase Retrieval & Pending Expiry:** There is no `GET /api/purchases/` or `GET /api/purchases/{id}/` endpoint, so refreshing `/attendee/checkout` mid-flow prompts the attendee to restart from `/attendee/events`.
- **Event Images, Categories & Pagination:** `Event` does not yet store cover images or categories, and list endpoints are unpaginated.
- **Browser E2E & Docker Runtime:** Backend unit/API/concurrency tests (PostgreSQL) and frontend TypeScript/ESLint/Vite builds are verified, whereas live Chrome DevTools E2E and `docker compose up --build` execution remain to be run in a Docker/Chrome-debugging environment.

---

## 16. Production-Readiness Priorities

### One Week to Production-Ready
1. **Enforce Production Settings & Secrets:** Require `SECRET_KEY`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, HTTPS/HSTS, and Gunicorn/Whitenoise in `config/settings.py` when `DEBUG=False`.
2. **Real Payment Gateway & Webhooks:** Replace `process_simulated_payment` with an idempotent payment provider integration (signed webhooks + server-side verification).
3. **JWT Rotation, Blacklisting & HttpOnly Cookies:** Enable `ROTATE_REFRESH_TOKENS`, `BLACKLIST_AFTER_ROTATION`, a server-side `/api/auth/logout/` endpoint, and `HttpOnly` cookie transport to mitigate XSS token theft.
4. **Pagination, Rate Limiting & Error Monitoring:** Add DRF pagination, `ScopedRateThrottle` on auth/purchase/check-in endpoints, and structured logging + Sentry.
5. **CI/CD & Automated E2E:** Run PostgreSQL tests, `eslint`, `tsc`, `vite build`, and Playwright smoke tests on every pull request.

### Three Months to Production-Ready
1. **Short-Lived Inventory Holds (Redis/DB TTL):** Add timed checkout reservations (e.g., 10-minute hold) with automatic expiration so attendees do not lose seats mid-checkout.
2. **Tiered Ticketing & Dynamic Pricing:** Support multiple ticket tiers (GA, VIP, Early Bird), promo codes, and refunds/cancellations.
3. **Full Organizer Analytics & CSV Exports:** Add time-series sales revenue, attendee manifests, and downloadable check-in/financial audit reports.
4. **Email & Calendar Delivery:** Asynchronous Celery/worker queue for transactional ticket PDF/QR email delivery and reminders.
5. **Observability, Load Testing & Multi-Gate Sync:** Prometheus/OpenTelemetry metrics, k6 load testing for flash-sale spikes, and offline-resilient door-staff check-in sync.
