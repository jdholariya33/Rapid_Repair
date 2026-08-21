# Rapid Repair: UI Component & Data Mapping

This document maps the custom, high-fidelity UI components, data structures, and real-time events that compose the web, mobile, and server layers of the Rapid Repair platform, matching the **Crimson Void** theme specifications.

---

## 1. Global Crimson Void Design System Tokens

These variables are defined across the CSS / Tailwind configuration layers:

| Token Name | Color Space / Value | Component Placement |
| :--- | :--- | :--- |
| `color-bg-base` | `#050508` (Obsidian) | Main body backgrounds, void spacing |
| `color-bg-surface` | `#121216` (Brushed Charcoal) | Card bases, dashboard tiles, navigation shells |
| `color-border-dim` | `#2D1015` (Muted Rose) | Default borders, subtle separators |
| `color-border-glow` | `#D50000` (Blood Red) | Glowing borders on focus, active dispatch radar, highlighted stats |
| `color-accent` | `#FF1E27` (Electric Crimson) | Primary call-to-actions, brand identity |
| `color-highlight` | `#FF3D00` (Lava Orange) | In-progress tags, active GPS tracks, emergency notifications |
| `color-success` | `#E5E5E5` (Silver Slate) | Receipts, validated states, offline confirmations |
| `font-header` | `'Sora', sans-serif` | Brand, screen headers, display analytics numbers |
| `font-body` | `'Inter', sans-serif` | Descriptive details, input fields, receipt logs |

---

## 2. Interactive Page Matrix (24 screens) Component Blueprint

### A. PUBLIC & AUTHENTICATION FLOW
1. **Landing Page (`web/src/pages/LandingPage.jsx`)**
   - **Visuals:** Grid of floating tools (screwdrivers, wrenches) built as glassmorphic card containers with glowing red borders on hover.
   - **Interactive Elements:** Role-aware headers, Sign In/Up CTA triggers, scrollable step onboarding guide.
2. **Sign In Page (`web/src/pages/SignIn.jsx`)**
   - **Inputs:** `emailOrPhone` (String), `password` (String).
   - **Actions:** Verification triggers, forgot credentials routing, registration toggles.
3. **Sign Up Page (`web/src/pages/SignUp.jsx`)**
   - **Inputs:** `fullName`, `email`, `phone`, `role` (enum: `CUSTOMER`, `WORKER`).
   - **Actions:** Registration submit, password confirmations.
4. **Forgot Password Page (`web/src/pages/ForgotPassword.jsx`)**
   - **States:** Verification method selectors (Email / SMS), 6-digit OTP code text boxes with resend timers, new password reset fields.
5. **Worker Pending Page (`web/src/pages/WorkerPending.jsx`)**
   - **States:** Checklist for admin document reviews (License, BG Check, Tool Check). Banners denoting profile submission status.

### B. USER (CUSTOMER) FLOW
6. **User Dashboard (`web/src/pages/UserDashboard.jsx`)**
   - **Grid Options:** Request Service, Active Tracking, Wallet/Transactions, History, Help/AI Diagnostic Support.
7. **Service Selection Page (`web/src/pages/ServiceSelection.jsx`)**
   - **Grids:** Category list, location dropdown, custom text issue area.
   - **Buttons:** standard vs. Premium "Elite Professional Worker" option toggle.
8. **Live Search Radar (`web/src/pages/RadarSearch.jsx`)**
   - **Visuals:** Pulse canvas simulating coordinates, nearby worker cards (ratings, base price, distance).
9. **Expanded Search (`web/src/pages/ExpandedSearch.jsx`)**
   - **Actions:** Expanding radius animation (10km -> 25km), matching with corporate-affiliated workers.
10. **Worker Tracking Page (`web/src/pages/WorkerTracking.jsx`)**
    - **Visuals:** Live map routes, active worker identity card, SMS/call integration.
    - **Actions:** Cancel request selector with drop-down cancel reasons, and one-click safety alert triggers.
11. **Work Progress Page (`web/src/pages/WorkProgress.jsx`)**
    - **Visuals:** Live status logs (ETA, OTP Validated, Diagnostics, In Progress, Review Receipt). Media upload for completed service review.
12. **Payment Page (`web/src/pages/Payment.jsx`)**
    - **Breakdown:** Base Charge + convenience fee - promo code discount = Total.
    - **Options:** UPI QR code generation, Card, COD. Digital receipt display.
13. **Completion Return (`web/src/pages/CompletionReturn.jsx`)**
    - **Actions:** Success notification overlay, automatic home dashboard redirect after 5 seconds.

### C. WORKER (SERVICE PROVIDER) FLOW
14. **Worker Dashboard (`web/src/pages/WorkerDashboard.jsx`)**
    - **State:** Online/Offline ready toggle. Incoming dispatch popup showing customer info.
15. **Alternative Request Screen (`web/src/pages/JobQueue.jsx`)**
    - **State:** Displays next nearest client in queue upon active reject actions.
16. **Accepted Job Overview (`web/src/pages/JobOverview.jsx`)**
    - **State:** Target map directions, required parts suggestions list, distance details.
17. **On-Site Verification (`web/src/pages/OnSiteStart.jsx`)**
    - **Inputs:** 4-digit customer security OTP check.
    - **State:** Live billing generator allowing the worker to dynamically append materials/parts fees.
18. **Proof & Collection Screen (`web/src/pages/ProofCollection.jsx`)**
    - **Inputs:** Required photo upload validation. Payment collection prompt (confirm cash / show client UPI QR).
19. **Post-Job Summary (`web/src/pages/PostJobSummary.jsx`)**
    - **Visuals:** Revenue summary addition, XP progression indicator adding level progress.
20. **Worker Profile & Level (`web/src/pages/WorkerProfile.jsx`)**
    - **Visuals:** Gamified XP bars, total job counts, customer reviews.
21. **Tiered Worker UI Badge Elements (`web/src/components/TierBadge.jsx`)**
    - **Renders:** Level tags (Bronze, Silver, Gold, Platinum/Elite) styled with glowing borders according to worker rating.

### D. ADMIN PANEL
22. **Admin Overview Dashboard (`web/src/pages/AdminDashboard.jsx`)**
    - **Visuals:** Power BI dashboard embedding, aggregate metrics showing total bookings and live map density.
23. **Admin Management Modules (`web/src/pages/AdminModules.jsx`)**
    - **Tabs:** Verification Queues, Logs, Escalations, Active Requests.
24. **Security & Moderation System (`web/src/pages/AdminSecurity.jsx`)**
    - **Actions:** Active user/worker block triggers, incident log details, IP and ban controls.

---

## 3. Real-Time Socket.io Events

All client-server messages are structured as follows:

| Event Name | Sender | Recipient | Payload Structure |
| :--- | :--- | :--- | :--- |
| `worker:location_update` | Worker App | Server | `{ workerId: string, coordinates: { lat: number, lng: number } }` |
| `dispatch:request_match` | Server | Worker App | `{ requestId: string, customerName: string, distance: string, payout: number }` |
| `dispatch:job_accept` | Worker App | Server | `{ requestId: string, workerId: string }` |
| `dispatch:otp_validate` | Worker App | Server | `{ requestId: string, otp: string }` |
| `dispatch:status_change` | Server | Customer/Worker | `{ requestId: string, status: 'EN_ROUTE' \| 'ARRIVED' \| 'IN_PROGRESS' \| 'COMPLETED' }` |
| `dispatch:location_sync` | Server | Customer App | `{ workerId: string, coordinates: { lat: number, lng: number } }` |
| `safety:escalate` | Customer/Worker | Server / Admins | `{ requestId: string, userId: string, location: { lat: number, lng: number } }` |
