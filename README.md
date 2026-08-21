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
Open a new terminal window, navigate to the `web` directory, and start the Vite dev server:
```bash
cd web
npm install
npm run dev
```
*Open the local link printed in the terminal (usually `http://localhost:5173`) or use the VS Code **Live Server** extension on the `web/dist` folder to preview the fully compiled production bundle.*

---

## 🎓 Faculty Evaluation Highlights

When demonstrating the project, point out these fully functional items:
* **API Connection Status:** In the top-left of the webpage header, a green light says **`API_ONLINE`** when the frontend is connected to the backend.
* **Side-by-Side Real-Time Matching:** Open two browser tabs (one on page 6 as Customer, and one on page 14 as Worker). Select **AC Repair** on Customer, toggle **Online** on Worker, and watch the matching offer emit instantly over WebSockets.
* **Masked Communication Relay:** Secure Call/SMS links on tracking views prevent technicians from seeing user phone numbers.
* **XP Leveling Animations:** Profile views show worker XP bars progress and levels upgrade dynamically upon payment validation.
* **Admin Incident Controls:** Ban triggers and date-range logs demonstrate operational security moderation.
