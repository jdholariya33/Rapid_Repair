# ⚡ Rapid Repair — Start Guide

## Prerequisites
- Node.js v20+ installed ✅  (you have v24)
- No Docker needed — uses SQLite

---

## First Time Only (run once)

Open a terminal in `e:\Rapid_Repair\apps\api` and run:

```bat
set DATABASE_URL=file:./dev.db && npx prisma db push --schema=..\..\prisma\schema.prisma
```

You should see:
```
SQLite database dev.db created at file:./dev.db
Your database is now in sync with your Prisma schema. Done.
```

---

## Every Time You Work

### Terminal 1 — API Backend

```bat
cd e:\Rapid_Repair\apps\api
npm run dev
```

Wait until you see:
```
🚀 Rapid Repair API running → http://localhost:4000
✅ Database connected
```

### Terminal 2 — Web Frontend

```bat
cd e:\Rapid_Repair\apps\web
npm run dev
```

Open **http://localhost:5173**

---

## Registration Flow

1. Fill the form with your details
2. Click **Create Account**
3. **Look at the API terminal** — you'll see:
   ```
   ======================================
     📧  EMAIL VERIFICATION OTP (DEV)
     Account : your@email.com
     OTP Code: 482910  ← enter this
   ======================================
   ```
4. Enter that code in the browser
5. Click **Verify & Continue** → goes to login
6. Login with your email + password ✅

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `Cannot find module '@prisma/client'` | Run `prisma generate` command above |
| `Can't reach database server` | Run `prisma db push` command above |
| `EADDRINUSE 4000` | Another process is using port 4000, kill it or change PORT in .env |
| `Registration failed` | Check the API terminal for the real error message |
