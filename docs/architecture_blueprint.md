# Rapid Repair: System Architecture Blueprint

This document details the visual data flow and high-level architectural architecture connecting the Web and Mobile clients, Socket Server, Redis cache, PostgreSQL relational database, and Power BI business analytics tools.

---

## 1. System Components Overview

```mermaid
graph TD
    subgraph Clients ["Client Applications"]
        Web["React Web Client (Vite/Tailwind)"]
        Mobile["React Native App (Customer/Worker)"]
    end

    subgraph API_Layer ["API & Business Logic Layer"]
        Gateway["Express Gateway Controller"]
        Sockets["Socket.io Real-Time Server"]
        WorkerQueue["Worker Dispatch Engine"]
    end

    subgraph Data_Layer ["Database & Real-Time Storage"]
        PG["PostgreSQL Relational Database"]
        Redis["Redis Geocaching Layer"]
    end

    subgraph BI_Analytics ["Analytics & Business Intelligence"]
        ETL["Python Data Processing Pipelines"]
        PowerBI["Microsoft Power BI Dashboards"]
    end

    %% Client Connections
    Web -->|HTTP REST / HTTPS| Gateway
    Web -.->|WebSockets / WS| Sockets
    Mobile -->|HTTP REST / HTTPS| Gateway
    Mobile -.->|WebSockets / WS| Sockets

    %% API Layer Internal Flows & Data Connections
    Gateway --> PG
    Gateway --> Redis
    Sockets --> Redis
    Sockets --> PG
    WorkerQueue --> Sockets
    WorkerQueue --> PG

    %% Analytics Connection
    PG --> ETL
    ETL --> PowerBI
```

---

## 2. High-Level Data Flow Scenarios

### A. Geolocation Proximity Discovery Flow
1. **Worker App** connects to the real-time server (`Socket.io`) and transmits current GPS coordinates via WebSockets every 10 seconds.
2. The **Socket Server** caches coordinates inside **Redis** using a geospatial index (`GEOADD`) set to expire after 30 seconds.
3. **Customer App** initiates a service dispatch request. It queries the backend via HTTP.
4. The **Express API** performs a `GEORADIUS` lookup in **Redis** with an expanding radius (2km, 5km, 10km) to find active, online workers.
5. Filtered results (sorted by proximity and rating) are returned back to the customer's UI in real time.

### B. Security & OTP Job Dispatch Validation Flow
1. Customer accepts a worker proposal. An active request record is stored in **PostgreSQL** in `PENDING_START` status.
2. An automated, cryptographically secure 4-digit OTP is generated on the server and transmitted to the **Customer's Web/Mobile client** over Socket.io.
3. Upon arriving on-site, the worker prompts the customer for the OTP and inputs it on the **Worker App**.
4. The **Worker App** transmits the OTP to the server over WebSockets.
5. The **Socket Server** validates the code against the database. If validated, the job status changes to `IN_PROGRESS`, database timestamps are captured, and a live timer starts.

### C. Post-Job Payment & Billing Flow
1. Upon job completion, the worker uploads photographic proof of completed work to the storage server and updates any custom parts used via the **Worker App**.
2. The server calculates the final itemized receipt (Base Fee + Convenince Fee + Parts - Discounts).
3. The **Express API** updates the job record in **PostgreSQL** and emits a payment prompt to the **Customer Client** via WebSockets.
4. The customer selects the payment method (e.g. UPI) and completes transaction.
5. Upon verification, the transaction is logged in PostgreSQL, an invoice is generated, and a success callback returns the client to their home dashboard.
6. Standard PostgreSQL replicas feed the historical databases, where **Python pre-processing pipelines** clean and format log tables, and **DAX queries** update key performance indicators inside the embedded **Power BI Admin Dashboard**.
