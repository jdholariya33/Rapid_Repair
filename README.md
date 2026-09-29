# Rapid Repair: On-Demand Onboarding & Home Services Platform

An on-demand, location-based digital service platform designed to connect homeowners and commercial clients with verified local technicians and skilled professionals (plumbers, electricians, AC technicians, carpenters, and appliance repair specialists). 

This repository contains the complete frontend, backend, database migrations, analytics templates, and documentation for the project submission.

---

## 🏗️ System Architecture & Data Flows

The platform is designed around a three-tier architecture (Customer, Worker, and Admin) connecting multiple data engines:

```
[React Web Client] <====== WebSockets (Socket.io) ======> [Node.js Backend] <====== Geospatial Index ======> [Redis Cache]
        ||                                                      ||
   (HTTP REST)                                              (TypeORM/PG)
        ||                                                      ||
        \/                                                      \/
[Vite Dev Server]                                        [PostgreSQL DB] ======> [Python Pipeline] ======> [Power BI BI]
```

### Core Operations:
1. **Real-Time Geolocation Tracking:** Active workers stream GPS coordinates via Socket.io. The backend caches coordinates inside a Redis geospatial index (`GEOADD`), allowing customers to query nearby workers using a radial distance algorithm.
2. **OTP Dispatch Authentication:** When a worker is dispatched, a cryptographically secure 4-digit OTP is generated. The worker must enter this OTP on-site to validate identity, log timestamps, and begin the repair.
3. **Dynamic Invoice Builder:** Workers can add parts and material fees dynamically, generating a real-time invoice. Upon confirmation, a dynamic UPI QR Code is generated matching the exact total amount.
4. **Admin Moderation & Business Intelligence:** Business logs are written to PostgreSQL. A Python pipeline processes database tables for Power BI dashboards, which display metrics such as revenue logs, cancellation ratios, and worker tier distributions using DAX formulas.

---

## 🛠️ Technology Stack Specification

* **Frontend:** HTML5, CSS3, Tailwind CSS, React.js (Vite), Lucide Icons, Socket.io-client.
* **Backend:** Node.js, Express, TypeScript, Socket.io (WebSockets).
* **Database & Cache:** PostgreSQL (Relational Data), Redis (Geospatial Location Caching).
* **BI Analytics:** Microsoft Power BI (Embedded Visuals), DAX (Data Analysis Expressions), Python (ETL Pipelines).

---

## 📂 Project Repository Map

```
Rapid_Repair_Project/
├── docs/                      # Architecture Design & Component Mappings
│   ├── architecture_blueprint.md
│   └── component_mapping.md
├── web/                       # React (Vite) + Tailwind CSS Web Frontend
│   ├── src/
│   │   ├── components/        # Reusable UI widgets (Tier badges, etc.)
│   │   ├── pages/             # Layouts for all 24 interactive prototype screens
│   │   ├── App.jsx            # Main Router & real-time socket controller
│   │   └── main.jsx
│   ├── tailwind.config.js     # Custom Crimson Void style tokens
│   ├── postcss.config.js      # PostCSS Tailwind directives compiler
│   └── package.json
├── server/                    # Node.js + TypeScript + Express Backend API
│   ├── src/
│   │   └── server.ts          # REST endpoints & Socket.io events handler
│   ├── tsconfig.json          # TypeScript compilation settings
│   └── package.json
├── db/                        # Database Schemas & Cache Scripts
│   ├── schema.sql             # PostgreSQL tables (users, requests, etc.)
│   └── redis_geo.py           # Redis geospatial query utility script
└── analytics/                 # BI Reporting Templates
    ├── dax_metrics.dax        # Custom Power BI DAX formulas
    └── preprocess.py          # Python ETL data cleaning pipeline
```

---

## 🚀 How to Install and Run the Project

Follow these steps to present a working demo to the faculty:

### 1. Prerequisite Checklist
Ensure you have **Node.js** (v18 or higher) installed on your system.

### 2. Run the Backend API Engine
Open your terminal, navigate to the `server` directory, and start the backend:
```bash
cd server
npm install
npm run build
npm start
```
*The server will start listening on port `4000` (`http://127.0.0.1:4000`). It automatically handles WebSockets and fails over gracefully if Postgres/Redis are not running locally.*

### 3. Run the Web Frontend Portal

**Option A (Recommended for Development & Hot-Reload):**
Open your terminal in the project directory:
```bash
npm run dev
```
*(Or inside `web`: `cd web && npm run dev`)*. Open `http://localhost:5173` in your browser.

**Option B (Using VS Code Live Server):**
- Right-click the root [`index.html`](./index.html) file in VS Code and select **"Open with Live Server"**.
- Alternatively, right-click [`web/dist/index.html`](./web/dist/index.html) and select **"Open with Live Server"**.

---

## 🔑 Ready-to-Use Credentials for Demo & Evaluation

Use these credentials to test multi-role interaction (open two browser windows/incognito tabs for Customer and Worker simultaneously):

| Role | Full Name | Email Address | Password | Profile Details & Access |
| :--- | :--- | :--- | :--- | :--- |
| **👤 Customer / User** | Alex Guru | `customer@rapidrepair.com` | `User@123` | Active resident in Ahmedabad (S.G. Highway), full booking, tracking, payment & review capabilities. *(Alias: `user@rapidrepair.com`)* |
| **🛠️ Worker / Specialist** | Honey Singh | `worker@rapidrepair.com` | `Worker@123` | **Level 4 Master Tech (3,450 XP)**, verified background, Electrical & AC Specialist, real-time incoming job radar, job execution & wallet payouts. *(Alias: `mechanic@rapidrepair.com`)* |
| **🛡️ Administrator** | System Administrator | `admin@rapidrepair.com` | `Admin@123` | Full admin suite: Worker KYC approval/rejection queue, safety SOS resolution, Kanban dispatch board, revenue analytics & settings. *(Alias: `admin@rapidrepair.in` / `AdminPass123!`)* |

*(Tip: On the [`/login`](http://localhost:5173/#/login) page, you can also use the 1-click **"Quick Demo Login"** buttons to auto-populate credentials for any role instantly!)*

---

## 🔄 End-to-End Live Workflow Walkthrough

### Step 1: User Request Service
1. Sign in as Customer (`customer@rapidrepair.com` / `User@123`).
2. Navigate to **Book a Service** (`/book-service`).
3. Select service category (e.g. Electrical Repair or AC Service), select symptoms/tags, enter delivery address, and click **"Confirm & Dispatch Request"**.
4. Screen transitions to **Live Dispatch Radar** (`/track-dispatch`), scanning for nearby technicians within 5 km.

### Step 2: Nearby Worker Dashboard Catches Request
1. Open a second browser window / incognito tab and sign in as Worker (`worker@rapidrepair.com` / `Worker@123`).
2. When Worker is **ONLINE**, the radar catches Alex Guru's incoming request in real time!
3. Worker sees the **Incoming Dispatch Alert Modal** with customer name, distance (`1.8 km`), address, and payout.
4. If no requests are in the queue, the worker radar stays on standby (no fabricated fake jobs).

### Step 3: Acceptance & Real-Time Sync
1. Worker clicks **"Accept Request"** -> Worker enters **Active Job** workflow (Step 1: En Route).
2. Customer's screen instantly updates in real time: "Technician Assigned: Honey Singh is En-Route!", showing live GPS tracking along S.G. Highway, ETA countdown, and Security OTP (`7978`).

### Step 4: Arrival & Security OTP Verification
1. Worker clicks **"Mark Arrived at Site"** -> Customer screen displays "Technician has arrived outside! Share your 4-digit OTP".
2. Customer provides the 4-digit OTP (`7978`).
3. Worker enters `7978` and clicks **"Verify OTP & Start Job"**.
4. Both screens start the **Live Work Stopwatch** and display real-time diagnostic progress.

### Step 5: Itemized Replacement Parts & Job Completion
1. Worker adds replacement spare parts (e.g. MCB Breaker ₹420, Copper Wire ₹350).
2. Customer screen updates dynamically with the itemized bill.
3. Worker clicks **"Complete Job & Generate Final Bill"**.
4. Worker earns +100 Base XP with Level-Up celebration if threshold reached!

### Step 6: Payment, Receipt & 5-Star Review
1. Customer screen transitions to **Digital Invoice Settlement**.
2. Customer selects settlement method (Instant UPI QR, Credit Card, or Cash) and clicks **"Confirm & Pay"**.
3. Official digital receipt is recorded in both Customer & Worker history ledgers.
4. **5-Star Rating & Review Modal** pops up on Customer screen:
   - Select 1-5 stars, choose compliment badges, write feedback.
   - Submitting review awards Worker +150 XP bonus!

### Step 7: State Reset for Next Job
1. Customer can now book their next service.
2. Worker's active job is cleared, worker status automatically returns to **ONLINE**, standing by for the next incoming dispatch!

---

## 🛡️ Admin Verification & Incident Management
1. Sign in as Admin (`admin@rapidrepair.com` / `Admin@123`).
2. **KYC Verification Stage:** Inspect worker IDs and trade licenses; 1-click **"Approve & Verify"** activates worker status immediately.
3. **Dispute & SOS Incident Hub:** Review emergency alerts, view full customer-technician chat logs, and resolve incidents.
4. **Kanban Board:** View live dispatches categorized by Incoming, Dispatched, In-Progress, and Completed.

---

## 🎓 Faculty Evaluation Highlights

When demonstrating the project, point out these fully functional items:
* **API Connection Status:** In the top-left of the webpage header, a green light says **`API_ONLINE`** when the frontend is connected to the backend.
* **Side-by-Side Real-Time Matching:** Open two browser tabs (one on page 6 as Customer, and one on page 14 as Worker). Select **AC Repair** on Customer, toggle **Online** on Worker, and watch the matching offer emit instantly over WebSockets.
* **Masked Communication Relay:** Secure Call/SMS links on tracking views prevent technicians from seeing user phone numbers.
* **XP Leveling Animations:** Profile views show worker XP bars progress and levels upgrade dynamically upon payment validation.
* **Admin Incident Controls:** Ban triggers and date-range logs demonstrate operational security moderation.
