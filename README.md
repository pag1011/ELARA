<div align="center">

# ELARA

**A full-stack booking and business management platform for salons, clinics and studios.**

Customers book a time slot in seconds. Owners run the whole business from one admin panel.

[Live Demo](https://YOUR-VERCEL-URL.vercel.app) &nbsp;|&nbsp;
[Report a Bug](https://github.com/pag1011/ELARA/issues) &nbsp;|&nbsp;
[Author](https://github.com/pag1011)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

</div>

> The app is hosted on free plans. The first request after a quiet period can take 30 to 60 seconds
> while the server wakes up.

---

## Table of contents

- [Overview](#overview)
- [Live demo and demo accounts](#live-demo-and-demo-accounts)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Key engineering decisions](#key-engineering-decisions)
- [Project structure](#project-structure)
- [API overview](#api-overview)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Overview

Small service businesses lose time and money to phone calls, double bookings and missed appointments.
ELARA replaces that with an online booking flow for customers and a single admin panel for the owner.

- Customers pick a service, a date and a free slot, then confirm and optionally pay online.
- Owners manage services, bookings, working hours, weekly off days and special holidays.
- The server is the source of truth: slots, closures, prices and payments are all checked on the backend.

<!--
Add screenshots to docs/screenshots and uncomment this block.

## Screenshots

| Home | Booking |
| --- | --- |
| ![Home](docs/screenshots/home.png) | ![Booking](docs/screenshots/booking.png) |

| Admin dashboard | Admin calendar |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Calendar](docs/screenshots/calendar.png) |
-->

## Live demo and demo accounts

**Live site:** https://YOUR-VERCEL-URL.vercel.app

| Role | Email | Password | What you can do |
| --- | --- | --- | --- |
| Customer | `customer@elara.com` | `Demo@123` | Book, pay (test mode), cancel unpaid bookings |
| Admin | `admin@elara.com` | `Admin@123` | View everything. **Read-only** on the live demo |

The demo accounts contain only fake data. On the live demo the admin cannot change anything, and the
demo customer can hold at most 5 upcoming bookings, so the demo always stays usable.

## Features

### Customer

- Register and login with JWT authentication, with a show/hide password field
- Browse services and book a date and time slot
- Live slot availability: booked, past and closed slots are never offered
- Pay online with Razorpay (test mode) and see a "paid" status
- View booking history and cancel unpaid bookings
- Email confirmation after every booking (Brevo)

### Admin

- **Dashboard:** total bookings, revenue, upcoming bookings, customers, 14-day trend and popular services
- **Services:** add, edit, hide and show services without breaking old bookings
- **Bookings:** filter by status and change status (confirmed, completed, cancelled)
- **Settings:** opening and closing time, slot length and weekly off days
- **Business calendar:** monthly view, close or open any single date (holidays, maintenance),
  monthly summary, upcoming holidays, and a warning when a closed date already has bookings

### Experience

- Modern dark glass UI with a 3D hero (React Three Fiber), tilt cards and smooth animations
- Fully responsive, skeleton loaders and clear error messages

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Tailwind CSS 4, Framer Motion, Recharts, Lucide icons |
| 3D and effects | React Three Fiber, drei, react-parallax-tilt |
| Backend | Node.js, Express 5, Mongoose |
| Database | MongoDB Atlas |
| Auth and security | JWT, bcryptjs, Helmet, CORS, express-rate-limit, Zod validation |
| Payments | Razorpay (test mode), HMAC signature verification |
| Email | Brevo transactional email API |
| Hosting | Vercel (client), Render (API), MongoDB Atlas (database) |

## Architecture

```mermaid
flowchart LR
  A["React + Vite client<br/>(Vercel)"] -->|"REST + JWT"| B["Express API<br/>(Render)"]
  B --> C[("MongoDB Atlas")]
  B --> D["Razorpay<br/>(test mode)"]
  B --> E["Brevo<br/>(email)"]
```

## Key engineering decisions

- **No double bookings, enforced by the database.** `Booking` has a unique partial index on
  `(date, startTime)` for active bookings. If two customers click the same slot together, one of them
  gets a clear "slot was just booked" error instead of a duplicate.
- **One rule for "is this date open?".** A weekly off day can be overridden by a special date
  (`DateOverride`). The same `dayStatus` function drives the slot list, the booking API and the admin
  calendar, so they can never disagree.
- **Server-side trust.** Roles are checked on every admin route, new users are always customers, the
  payment amount comes from the database price, and payments are verified with an HMAC signature.
- **Timezone-safe dates.** "Today" and "past slot" are computed in IST on the server, so a server in
  UTC still behaves correctly for Indian businesses.
- **Soft delete for services.** Hiding a service keeps old bookings and reports intact.
- **Safe demo mode.** `DEMO_READONLY` makes demo accounts read-only for writes, and the demo customer
  has a booking limit, so a public portfolio demo cannot be wrecked.
- **Refund-safe cancellation.** Paid bookings cannot be cancelled online, because refunds are handled
  by the business.

## Project structure

```text
ELARA/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── api/                # axios instance and error helper
│   │   ├── components/         # Navbar, ServiceCard, Hero3D, PasswordInput, ProtectedRoute
│   │   ├── context/            # AuthContext
│   │   ├── pages/              # Home, Services, Book, MyBookings, Login, Register
│   │   │   └── admin/          # Dashboard, ManageServices, ManageBookings, ManageCalendar, ManageSettings
│   │   └── utils/              # Razorpay script loader
│   └── vercel.json             # SPA rewrite rule for Vercel
└── server/                     # Express API
    ├── middleware/             # auth (protect, adminOnly), error handler
    ├── models/                 # User, Service, Booking, Settings, DateOverride
    ├── routes/                 # auth, services, slots, bookings, payments, admin
    ├── utils/                  # dates (IST), slots, calendar, email
    ├── seed.js                 # demo data
    └── server.js               # app entry point
```

## API overview

All routes are prefixed with `/api`. Routes marked **Admin** need an admin token.

| Area | Method and path | Description |
| --- | --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` | Register, login, current user |
| Services | `GET /services`, `GET /services/:id` | Active services |
| Services | `GET /services/all` **Admin** | All services including hidden |
| Services | `POST /services`, `PUT /services/:id`, `DELETE /services/:id` **Admin** | Create, update, hide |
| Slots | `GET /slots?date=YYYY-MM-DD` | Free slots, or the closed reason |
| Bookings | `POST /bookings`, `GET /bookings/mine`, `PATCH /bookings/:id/cancel` | Book, history, cancel |
| Payments | `POST /payments/order`, `POST /payments/verify` | Razorpay order and verification |
| Admin | `GET /admin/stats` | Dashboard numbers |
| Admin | `GET /admin/bookings`, `PATCH /admin/bookings/:id/status` | Manage bookings |
| Admin | `GET /admin/calendar?month=YYYY-MM`, `PUT /admin/calendar/day` | Business calendar |
| Admin | `GET /admin/settings`, `PUT /admin/settings` | Hours, slot length, weekly off days |

## Getting started

### Prerequisites

- Node.js 20 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- Optional: Razorpay test keys and a Brevo API key

### 1. Clone and install

```bash
git clone https://github.com/pag1011/ELARA.git
cd ELARA

cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `server/.env` (see the table below). Keep `DEMO_READONLY=false` while developing.

### 3. Add demo data

```bash
cd server
npm run seed
```

This **deletes existing data** in the configured database and creates demo users, services, bookings,
settings and one sample holiday. Use it only on a demo database.

### 4. Run

```bash
# terminal 1
cd server && npm run dev        # http://localhost:5000

# terminal 2
cd client && npm run dev        # http://localhost:5173
```

## Environment variables

### `server/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port (default 5000). Render sets it automatically |
| `MONGO_URI` | Yes | MongoDB Atlas connection string |
| `JWT_SECRET` | Yes | Long random string used to sign tokens |
| `CLIENT_URL` | Yes | Frontend URL(s) allowed by CORS, comma separated, no trailing slash |
| `DEMO_READONLY` | No | `true` makes demo accounts read-only (use on the public demo) |
| `DEMO_ADMIN_EMAIL`, `DEMO_CUSTOMER_EMAIL` | No | Demo account emails (defaults are the demo logins above) |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | No | Razorpay test keys. Payments are disabled without them |
| `BREVO_API_KEY`, `SENDER_EMAIL` | No | Booking emails. Emails are skipped without them |

### `client/.env`

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API base URL, for example `http://localhost:5000/api` |
| `VITE_DEMO_MODE` | `true` shows the "Try demo admin / customer" buttons on the login page |

## Scripts

| Where | Command | What it does |
| --- | --- | --- |
| `server` | `npm run dev` | Start the API with auto restart |
| `server` | `npm start` | Start the API (production) |
| `server` | `npm run seed` | Reset the database with demo data |
| `client` | `npm run dev` | Start the Vite dev server |
| `client` | `npm run build` | Production build |
| `client` | `npm run lint` | Run ESLint |

## Deployment

| Part | Platform | Settings |
| --- | --- | --- |
| Database | MongoDB Atlas (free M0) | Allow network access from `0.0.0.0/0` |
| API | Render (free web service) | Root directory `server`, build `npm install`, start `npm start` |
| Client | Vercel | Root directory `client`, framework Vite, `VITE_API_URL` points to the Render URL plus `/api` |

After both are live, set `CLIENT_URL` on Render to the exact Vercel URL (no trailing slash).

## Roadmap

- [x] Authentication and role-based access
- [x] Slot booking with database-level double-booking protection
- [x] Admin dashboard, services, bookings and settings
- [x] Business calendar with special holidays
- [x] Razorpay test payments and email confirmation
- [ ] Multiple staff members, each with their own schedule
- [ ] Reminder emails before appointments
- [ ] Per-service durations that span several slots
- [ ] Automated tests in CI

## Author

**Prachi Agrawal**
GitHub: [@pag1011](https://github.com/pag1011)
