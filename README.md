# EventPulse — Event Ticket Booking System (TDD Kata)

A full-stack, concurrency-safe **Event Ticket Booking System** built with **Node.js**, **Express.js**, **PostgreSQL** (`pg`), **JWT authentication**, **React**, and **Tailwind CSS**, developed using strict **Red → Green → Refactor** Test-Driven Development.

---

## Features

- **Role-Based Authentication & Security**: JWT-based login, forced `USER` role on public registration, `bcrypt` password hashing, strong password policy, `helmet`, CORS, and auth rate limiting.
- **Event Discovery & Multi-Filter Search**: Chronological upcoming events, combined `AND` search by name, venue, category, date range, and price range.
- **Transactional Ticket Booking**: PostgreSQL `BEGIN` / `COMMIT` / `ROLLBACK` transactions with `SELECT ... FOR UPDATE` row-level locking to prevent overselling under concurrent requests, plus historical price preservation.
- **My Bookings & Cancellation**: View `CONFIRMED` and `CANCELLED` bookings; cancel eligible bookings before event start with atomic seat restoration.
- **Administrator Module**: Create, edit (with automatic `availableSeats` recalculation), add seats, and soft-delete (`is_archived` + `deleted_at`) events while preserving booking history.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js (JavaScript ESM) |
| Database | PostgreSQL (`pg` parameterized SQL queries & transactions) |
| Auth & Security | JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `helmet`, `cors`, `express-rate-limit` |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router |
| Testing | Vitest, Supertest (PostgreSQL integration), Playwright (E2E) |

---

## Application Architecture

```text
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment configuration (dev & test)
│   │   ├── controllers/     # HTTP request/response handlers
│   │   ├── db/              # Pool, transaction helper, SQL migrations, admin seed
│   │   ├── middleware/      # JWT auth, RBAC, rate limiting, error handling
│   │   ├── repositories/    # Parameterized PostgreSQL queries & row locks
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic & orchestration
│   │   ├── utils/           # AppError & standardized JSON responses
│   │   └── validators/      # Pure input & business-rule validators
│   └── tests/
│       ├── unit/            # Vitest unit tests
│       └── integration/     # Supertest + real PostgreSQL integration tests
├── frontend/
│   ├── src/
│   │   ├── api/             # Centralized fetch client
│   │   ├── components/      # Navbar, EventCard, BookingModal, SearchFilters, Modal
│   │   ├── context/         # AuthContext (JWT & role state)
│   │   ├── pages/           # Login, Register, Events, MyBookings, AdminDashboard
│   │   └── utils/           # Currency & date formatters
│   └── e2e/                 # Playwright end-to-end tests
├── docs/screenshots/        # Application screenshots
└── prompts/                 # Complete, unedited AI session history
```

---

## Database Schema & Relationships

Defined in [`backend/src/db/migrations/001_initial_schema.sql`](backend/src/db/migrations/001_initial_schema.sql):

- **`users`**: `id` (UUID PK), `name`, `email` (UNIQUE), `password_hash`, `role` (`USER` | `ADMIN`), `created_at` (TIMESTAMPTZ).
- **`events`**: `id` (UUID PK), `event_code` (UNIQUE), `name`, `venue`, `category`, `date_time` (TIMESTAMPTZ), `ticket_price` (NUMERIC(12,2) >= 0), `total_seats` (INTEGER > 0), `available_seats` (INTEGER, `0 <= available_seats <= total_seats`), `is_archived` (BOOLEAN), `deleted_at` (TIMESTAMPTZ), `created_at` (TIMESTAMPTZ).
- **`bookings`**: `id` (UUID PK), `user_id` (UUID FK → `users.id`), `event_id` (UUID FK → `events.id`), `tickets` (INTEGER > 0), `unit_price` (NUMERIC(12,2)), `total_price` (NUMERIC(12,2)), `booking_date` (TIMESTAMPTZ), `status` (`CONFIRMED` | `CANCELLED`).

**Relationships**:
- One `user` → many `bookings` (`ON DELETE RESTRICT`).
- One `event` → many `bookings` (`ON DELETE RESTRICT`).
- Deleting an event performs a **soft-delete** (`is_archived = TRUE`, `deleted_at = NOW()`) so historical booking records remain intact.

---

## Business Rules

1. **Password Policy**: Minimum 8 characters, at least 1 uppercase, 1 lowercase, 1 number, and 1 special character.
2. **Role Integrity**: Public `/api/auth/register` always assigns `USER`; `ADMIN` is created only via `npm run seed:admin`.
3. **Unique Event Code**: Duplicate `eventCode` is rejected (`409`); updating an event may retain its own `eventCode`.
4. **Capacity Invariant**: Updating `totalSeats` recalculates `availableSeats = newTotalSeats - bookedSeats` and rejects `newTotalSeats < bookedSeats` (`409`).
5. **Booking Integrity**: `tickets` must be an integer `>= 1` and `<= availableSeats`, event must be future-dated and not archived. Executed inside a PostgreSQL transaction with `SELECT ... FOR UPDATE` to prevent overselling.
6. **Price Preservation**: Bookings store `unit_price` and `total_price` at booking time; subsequent event price updates do not alter existing bookings.
7. **Cancellation**: Only the booking owner can cancel a `CONFIRMED` booking before `date_time` (`403` for other users, `409` if already cancelled or started), restoring `tickets` atomically.

---

## Complete API Documentation

All responses follow a consistent envelope:
- Success: `{ "success": true, "message": "...", "data": { ... } }`
- Error: `{ "success": false, "message": "...", "error": "ERROR_CODE" }`

### Authentication
1. **`POST /api/auth/register`** (Public)
   - Request: `{ "name": "Aryan", "email": "aryan@example.com", "password": "Secure@Password123" }`
   - Response (`201`): `{ "success": true, "message": "User registered successfully", "data": { "user": { "id": "...", "name": "Aryan", "email": "aryan@example.com", "role": "USER" } } }`
2. **`POST /api/auth/login`** (Public)
   - Request: `{ "email": "aryan@example.com", "password": "Secure@Password123" }`
   - Response (`200`): `{ "success": true, "message": "Login successful", "data": { "token": "<jwt>", "user": { ... } } }`

### Events (Requires `Authorization: Bearer <token>`)
3. **`POST /api/events`** (`ADMIN`)
   - Request: `{ "eventCode": "TECH2027", "name": "Tech Conference 2027", "venue": "Ahmedabad Convention Centre", "category": "CONFERENCE", "dateTime": "2027-02-15T10:00:00Z", "ticketPrice": 1000, "totalSeats": 100 }`
   - Response (`201`): `{ "success": true, "message": "Event created successfully", "data": { "event": { ... } } }`
4. **`GET /api/events`** (Authenticated) — Upcoming non-archived events sorted chronologically (supports `?page=&limit=`).
5. **`GET /api/events/search`** (Authenticated) — Combined `AND` filters: `?name=&venue=&category=&startDate=&endDate=&minPrice=&maxPrice=`.
6. **`PUT /api/events/:id`** (`ADMIN`) — Updates event details and recalculates `availableSeats`.
7. **`DELETE /api/events/:id`** (`ADMIN`) — Soft-deletes (archives) event while preserving bookings.
8. **`POST /api/events/:id/add-seats`** (`ADMIN`) — Request: `{ "seats": 50 }`. Increments `totalSeats` and `availableSeats`.

### Bookings (Requires `Authorization: Bearer <token>`)
9. **`POST /api/events/:id/book`** (Authenticated)
   - Request: `{ "tickets": 2 }`
   - Response (`201`): `{ "success": true, "message": "Tickets booked successfully", "data": { "booking": { "id": "...", "tickets": 2, "unitPrice": 1000, "totalPrice": 2000, "status": "CONFIRMED" } } }`
10. **`GET /api/bookings/me`** (Authenticated) — Returns the logged-in user's `CONFIRMED` and `CANCELLED` bookings with event metadata.
11. **`POST /api/bookings/:id/cancel`** (Booking Owner) — Transitions `CONFIRMED` → `CANCELLED` and restores `tickets` atomically.

---

## Local Setup & Running Instructions

### 1. Prerequisites
- Node.js 20+ (tested on `v24.18.0`)
- PostgreSQL running locally on port `5432` with two databases created:
  - `event_booking_dev`
  - `event_booking_test`

### 2. Environment Setup
Copy [`backend/.env.example`](backend/.env.example) to `backend/.env` and update `DB_PASSWORD`, `TEST_DB_PASSWORD`, and `JWT_SECRET`.
Optionally copy [`frontend/.env.example`](frontend/.env.example) to `frontend/.env`.

### 3. Install Dependencies & Initialize Databases
```powershell
cd backend
npm install
npm run migrate
npm run migrate:test
npm run seed:admin
```

```powershell
cd ../frontend
npm install
npx playwright install chromium
```

### 4. Start Backend & Frontend
Terminal 1 (Backend on `http://localhost:5000`):
```powershell
cd backend
npm run dev
```

Terminal 2 (Frontend on `http://localhost:5173`):
```powershell
cd frontend
npm run dev
```

---

## Test Execution & Results

### Backend Unit & Integration Tests (Real PostgreSQL `event_booking_test`)
```powershell
cd backend
npm run test:coverage
```
**Observed Results**:
- **6 test files passed, 51 / 51 tests passed**:
  - `tests/unit/authValidator.test.js` — 10 passed
  - `tests/unit/eventValidator.test.js` — 8 passed
  - `tests/unit/bookingValidator.test.js` — 6 passed
  - `tests/integration/auth.test.js` — 11 passed
  - `tests/integration/events.test.js` — 8 passed
  - `tests/integration/bookings.test.js` — 8 passed (includes simultaneous booking race test, price preservation, and transaction rollback)
- **V8 Coverage (`All files`)**: **80.18%** Statements / Lines, **73.21%** Branches, **83.33%** Functions (`100%` on `bookingService.js`, `bookingValidator.js`, `authValidator.js`, and all route modules).

### Frontend End-to-End Tests (Playwright)
```powershell
cd frontend
npm run test:e2e
```
**Observed Results**:
- **1 / 1 E2E suite passed (`7.9s`)**: Verified Admin login, event creation, seat addition, User registration, login, search/filtering, ticket booking, My Bookings cancellation, and seat restoration on the Events Dashboard.

---

## Application Screenshots

| Login Page | Admin Dashboard |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Admin Dashboard](docs/screenshots/02-admin-dashboard.png) |

| Events Dashboard | Booking Modal |
|---|---|
| ![Events Dashboard](docs/screenshots/03-events-dashboard.png) | ![Booking Modal](docs/screenshots/04-booking-modal.png) |

| My Bookings |
|---|
| ![My Bookings](docs/screenshots/05-my-bookings.png) |

---

## My AI Usage

- **AI Tools Used**: **Gemini (via Antigravity)**
- **How AI Was Used**:
  - **Requirements Analysis & Planning**: Structured the specification into a 4-phase TDD roadmap and surfaced edge-case ambiguities (soft-delete policy, start-time boundaries, pagination).
  - **Test-First Scaffolding**: Co-authored failing unit and integration tests (`RED`) before implementing validators, repositories, and services (`GREEN`).
  - **Concurrency & SQL Review**: Designed `SELECT ... FOR UPDATE` row-locking queries in `bookingRepository.js` and `eventRepository.js` and verified transaction rollback behavior.
  - **Frontend & E2E**: Built the React + Tailwind components and Playwright E2E suite, catching a post-login redirect race for `ADMIN` users during E2E execution.
- **Manual Review & Verification**:
  - Reviewed all generated SQL queries, JWT claims, password hashing, and error codes against the assessment rules.
  - Configured local PostgreSQL credentials in `.env` (excluded from Git) and verified all migrations, admin seeding, 51 backend tests, and Playwright E2E tests directly against local PostgreSQL.
- **Reflection**: Using AI alongside strict Red → Green → Refactor cycles accelerated boilerplate and edge-case test authoring while keeping database integrity and business rules verified by real PostgreSQL execution.

### AI Prompt History
Complete, unedited AI session history is stored in [`prompts/antigravity-session.jsonl`](prompts/antigravity-session.jsonl).

---

## Known Limitations
- Pagination controls are implemented on the backend API (`?page=&limit=`) while the frontend currently displays the first page of up to 20 results.
- Deployment is not configured (local development & test environments only).
