# ⚡ Rapid Repair

> On-demand home services platform with real-time location-based worker matching.

---

## Prerequisites

Make sure these are installed on your machine:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v20+ | https://nodejs.org |
| Docker Desktop | Latest | https://docker.com/products/docker-desktop |
| Git | Latest | https://git-scm.com |

---

## 🚀 Quick Start (First Time)

**Step 1 — Run the setup script** (installs everything + starts DB):

```bat
cd e:\Rapid_Repair
setup.bat
```

**Step 2 — Start the API server** (open a terminal):

```bat
cd e:\Rapid_Repair\apps\api
npm run dev
```

API runs at: http://localhost:4000

**Step 3 — Start the Web app** (open a second terminal):

```bat
cd e:\Rapid_Repair\apps\web
npm run dev
```

Web app opens at: **http://localhost:5173**

---

## 🔁 Daily Development (after first-time setup)

```bat
# Terminal 1 — Start database services
cd e:\Rapid_Repair\infra
docker-compose up -d

# Terminal 2 — API
cd e:\Rapid_Repair\apps\api
npm run dev

# Terminal 3 — Web
cd e:\Rapid_Repair\apps\web
npm run dev
```

---

## 📁 Project Structure

```
rapid-repair/
├── apps/
│   ├── api/          ← Node.js + Express + Socket.io backend
│   └── web/          ← React 18 + Vite + Three.js frontend
├── infra/
│   └── docker-compose.yml  ← PostgreSQL + Redis
├── prisma/
│   └── schema.prisma       ← Database schema
├── .env.example            ← Environment variable template
└── setup.bat               ← One-command setup script
```

---

## 🔑 Environment Variables

Copy `.env.example` to `.env` and fill in:

- `DATABASE_URL` — auto-set by setup.bat for local dev
- `REDIS_URL` — auto-set for local dev
- `JWT_ACCESS_SECRET` — change to a random 32+ char string
- `ADDRESS_ENCRYPTION_KEY` — exactly 32 characters
- `SENDGRID_API_KEY` — from https://sendgrid.com
- `TWILIO_*` — from https://twilio.com (for SMS OTP)
- `MAPBOX_PUBLIC_TOKEN` — from https://mapbox.com

> For local dev/testing, email and SMS won't work without real API keys,
> but all other features work. Check the API logs for OTP codes during testing.

---

## 🧪 Test Accounts (after setup)

Register via the UI at http://localhost:5173/register

---

## 🗃️ Database Management

```bat
cd apps\api

# Open Prisma Studio (visual DB browser)
npx prisma studio

# Reset database
npx prisma migrate reset

# Create new migration after schema change
npx prisma migrate dev --name your_change_name
```

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| 3D / Animation | Three.js, React Three Fiber, Framer Motion |
| State | Zustand |
| Backend | Node.js, Express, TypeScript |
| Real-time | Socket.io |
| Job Queue | BullMQ + Redis |
| Database | PostgreSQL + PostGIS |
| ORM | Prisma |
| Auth | JWT + bcrypt |
| Email | SendGrid |
| SMS | Twilio |
