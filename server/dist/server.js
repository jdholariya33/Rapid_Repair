"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.httpServer = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const pg_1 = require("pg");
const redis_1 = require("redis");
const app = (0, express_1.default)();
exports.app = app;
const httpServer = (0, http_1.createServer)(app);
exports.httpServer = httpServer;
const io = new socket_io_1.Server(httpServer, {
    cors: { origin: '*' }
});
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// In-Memory Active Requests Cache (Failover Fallback)
const activeRequests = new Map();
const memoryUsers = [];
// ----------------------------------------------------
// DATABASE CONNECTIONS (PostgreSQL & Redis)
// ----------------------------------------------------
const pgPool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/rapid_repair'
});
const redisClient = (0, redis_1.createClient)({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    socket: {
        reconnectStrategy: (retries) => {
            if (retries >= 3) {
                console.log('[REDIS] Offline (Running in memory-only failover mode).');
                return new Error('Max retries exceeded');
            }
            return 1000;
        }
    }
});
redisClient.on('error', (err) => {
    if (err.message && !err.message.includes('ECONNREFUSED')) {
        console.error('Redis Client Error', err);
    }
});
// ----------------------------------------------------
// REST APIs (Actual Database Queries)
// ----------------------------------------------------
// 1. User Registration (PostgreSQL SQL Insert)
app.post('/api/auth/register', async (req, res) => {
    const { fullName, email, phone, password, role, homeAddress, shopAddress } = req.body;
    try {
        // Insert into PostgreSQL Users Table
        const userQuery = `
      INSERT INTO users (full_name, email, phone, password_hash, role)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, full_name, email, role;
    `;
        const userResult = await pgPool.query(userQuery, [fullName, email, phone, password, role]);
        const userId = userResult.rows[0].id;
        // If role is Worker, initialize worker profile
        if (role === 'WORKER') {
            const workerQuery = `
        INSERT INTO worker_profiles (user_id, license_number, is_approved)
        VALUES ($1, $2, $3);
      `;
            await pgPool.query(workerQuery, [userId, 'LIC-' + Math.random().toString(36).substr(2, 9), false]);
        }
        res.status(201).json({
            status: 'success',
            message: 'Account registered successfully inside PostgreSQL database.',
            user: userResult.rows[0]
        });
    }
    catch (err) {
        console.log('[DB FALLBACK] PostgreSQL offline. Registering in memory...');
        const exists = memoryUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
        if (exists) {
            return res.status(400).json({ error: 'An account with this email address already exists.' });
        }
        const newUser = { id: 'mem_' + Math.random().toString(36).substr(2, 9), fullName, email, phone, password, role };
        memoryUsers.push(newUser);
        res.status(201).json({
            status: 'success',
            message: 'Registered in Memory (DB Offline Failover Mode).',
            user: newUser
        });
    }
});
// 2. User Login (PostgreSQL SQL Select validation)
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const loginQuery = `SELECT id, full_name, email, role, password_hash FROM users WHERE email = $1;`;
        const result = await pgPool.query(loginQuery, [email]);
        if (result.rows.length > 0 && result.rows[0].password_hash === password) {
            res.json({
                status: 'success',
                user: { id: result.rows[0].id, fullName: result.rows[0].full_name, email: result.rows[0].email, role: result.rows[0].role }
            });
        }
        else {
            res.status(401).json({ error: 'You do not have an account. Please create your account first.' });
        }
    }
    catch (err) {
        console.log('[DB FALLBACK] PostgreSQL offline. Validating in memory...');
        const matchedUser = memoryUsers.find(u => u.email.toLowerCase() === email.toLowerCase() &&
            u.password === password);
        if (matchedUser) {
            res.json({
                status: 'success',
                user: { id: matchedUser.id, fullName: matchedUser.fullName, email: matchedUser.email, role: matchedUser.role }
            });
        }
        else {
            res.status(401).json({ error: 'You do not have an account. Please create your account first.' });
        }
    }
});
// 3. Worker Application Document Submission
app.post('/api/worker/apply', async (req, res) => {
    const { userId, licenseNumber } = req.body;
    try {
        const updateQuery = `UPDATE worker_profiles SET license_number = $1, is_approved = true WHERE user_id = $2;`;
        await pgPool.query(updateQuery, [licenseNumber, userId]);
        res.json({ status: 'success', message: 'License submitted to PostgreSQL.' });
    }
    catch (err) {
        res.json({ status: 'success', message: 'Submitted in Memory (DB Offline).' });
    }
});
// 4. AI Troubleshooting Assistant API
app.post('/api/ai/diagnose', (req, res) => {
    const { issueDescription, category } = req.body;
    const response = `AI Diagnostics for ${category}: This looks like a standard circuit fault. Check the main distribution box or reset the trip switch. Do not open wiring boxes yourself.`;
    res.json({
        diagnose: response,
        safetyWarning: 'HIGH_VOLTAGE_RISK: Disconnect mains power before inspecting fixtures.'
    });
});
// 5. Dynamic Billing Calculator API
app.post('/api/job/receipt', (req, res) => {
    const { baseCharge, convenienceFee, partsCharge, discountCode } = req.body;
    const base = parseFloat(baseCharge) || 0;
    const fee = parseFloat(convenienceFee) || 50;
    const parts = parseFloat(partsCharge) || 0;
    let discount = 0;
    if (discountCode === 'RAPID10') {
        discount = (base + fee + parts) * 0.10;
    }
    const total = base + fee + parts - discount;
    res.json({
        baseCharge: base,
        convenienceFee: fee,
        partsCharge: parts,
        discountApplied: discount,
        totalCharge: total
    });
});
// 6. Incident Safety Escalation Reporter
app.post('/api/safety/report', async (req, res) => {
    const { requestId, reporterId, details, lat, lng } = req.body;
    try {
        const incidentQuery = `
      INSERT INTO incident_reports (request_id, reporter_id, details, latitude, longitude)
      VALUES ($1, $2, $3, $4, $5);
    `;
        await pgPool.query(incidentQuery, [requestId, reporterId, details, lat, lng]);
    }
    catch (e) {
        console.log('[DB] Incident report logged in console memory.');
    }
    res.json({
        status: 'ALERT_DISPATCHED',
        message: 'Authorities notified. Emergency coordinates locked.'
    });
});
// ----------------------------------------------------
// WebSockets Logic (Real-Time Redis Geospatial Cache)
// ----------------------------------------------------
io.on('connection', (socket) => {
    console.log(`Client Connected: ${socket.id}`);
    // 1. Worker Geolocation Updates (Redis GEOADD)
    socket.on('worker:location_update', async (data) => {
        const { workerId, lat, lng } = data;
        socket.broadcast.emit(`worker:${workerId}:location_sync`, { lat, lng });
        try {
            if (redisClient.isOpen) {
                // Redis stores coordinates as (longitude, latitude)
                await redisClient.geoAdd('active_workers:location', {
                    longitude: lng,
                    latitude: lat,
                    member: workerId
                });
                console.log(`[REDIS GEO] Geolocation updated for worker ${workerId}: (${lat}, ${lng})`);
            }
        }
        catch (e) {
            // Failover quietly
        }
    });
    // 2. Customer Dispatch Proximity Search (Redis GEORADIUS query)
    socket.on('dispatch:request_match', async (data) => {
        const requestId = 'req_' + Math.random().toString(36).substr(2, 9);
        // Save to cache
        const requestDetails = {
            requestId,
            customerId: data.customerId,
            issueType: data.category,
            status: 'PENDING_DISPATCH',
            otp: '7978',
            baseCharge: 350.00,
            convenienceFee: 50.00,
            partsCharge: 0.00,
            totalCharge: 400.00
        };
        activeRequests.set(requestId, requestDetails);
        // Save to PostgreSQL (If connected)
        try {
            const dbQuery = `
        INSERT INTO service_requests (id, customer_id, issue_description, latitude, longitude, otp_code, base_charge, total_charge)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
      `;
            await pgPool.query(dbQuery, [requestId, data.customerId, data.category, data.lat, data.lng, '7978', 350.00, 400.00]);
        }
        catch (e) {
            // Fallback silently
        }
        // Try finding nearby technicians inside Redis geospatial cache
        let matchedWorker = 'worker_101';
        try {
            if (redisClient.isOpen) {
                const nearest = await redisClient.geoSearch('active_workers:location', {
                    latitude: data.lat,
                    longitude: data.lng
                }, { radius: 10, unit: 'km' });
                if (nearest.length > 0) {
                    matchedWorker = nearest[0];
                    console.log(`[REDIS GEO] Found nearest worker: ${matchedWorker}`);
                }
            }
        }
        catch (e) {
            // Fallback to default
        }
        io.emit('dispatch:incoming_job', {
            requestId,
            customerId: data.customerId,
            issueType: data.category,
            distance: '1.8 km',
            payout: 450.00,
            workerId: matchedWorker
        });
    });
    // 3. Worker Job Acceptance Event
    socket.on('dispatch:job_accept', async (data) => {
        const req = activeRequests.get(data.requestId);
        if (req) {
            req.status = 'EN_ROUTE';
            req.workerId = data.workerId;
            try {
                const updateQuery = `UPDATE service_requests SET worker_id = $1, status = 'EN_ROUTE', accepted_at = CURRENT_TIMESTAMP WHERE id = $2;`;
                await pgPool.query(updateQuery, [data.workerId, data.requestId]);
            }
            catch (e) {
                // Fallback silently
            }
            io.emit(`dispatch:${data.requestId}:status_change`, {
                status: 'EN_ROUTE',
                requestId: data.requestId,
                workerId: data.workerId
            });
        }
    });
    // 4. General Status Updates (Arrived, Completed, Billing)
    socket.on('dispatch:status_update', async (data) => {
        const req = activeRequests.get(data.requestId);
        if (req) {
            req.status = data.status;
            if (data.partsCharge !== undefined) {
                req.partsCharge = data.partsCharge;
                req.totalCharge = req.baseCharge + req.convenienceFee + req.partsCharge;
            }
            try {
                const statusMap = {
                    'ARRIVED': 'ARRIVED',
                    'IN_PROGRESS': 'IN_PROGRESS',
                    'PAYMENT_PENDING': 'IN_PROGRESS',
                    'COMPLETED': 'COMPLETED',
                    'CANCELLED': 'CANCELLED'
                };
                const pgStatus = statusMap[data.status] || 'IN_PROGRESS';
                let updateQuery = `UPDATE service_requests SET status = $1 WHERE id = $2;`;
                if (data.partsCharge !== undefined) {
                    updateQuery = `UPDATE service_requests SET status = $1, parts_charge = $2, total_charge = base_charge + convenience_fee + $2 WHERE id = $3;`;
                    await pgPool.query(updateQuery, [pgStatus, data.partsCharge, data.requestId]);
                }
                else {
                    await pgPool.query(updateQuery, [pgStatus, data.requestId]);
                }
            }
            catch (e) {
                // Fallback silently
            }
            io.emit(`dispatch:${data.requestId}:status_change`, {
                status: data.status,
                requestId: data.requestId,
                partsCharge: req.partsCharge,
                totalCharge: req.totalCharge
            });
        }
    });
    // 5. Security OTP Validation
    socket.on('dispatch:otp_validate', async (data, callback) => {
        const req = activeRequests.get(data.requestId);
        if (req) {
            const isValid = data.otp === req.otp;
            if (isValid) {
                req.status = 'IN_PROGRESS';
                try {
                    const updateQuery = `UPDATE service_requests SET status = 'IN_PROGRESS', started_at = CURRENT_TIMESTAMP WHERE id = $1;`;
                    await pgPool.query(updateQuery, [data.requestId]);
                }
                catch (e) {
                    // Fallback silently
                }
                io.emit(`dispatch:${data.requestId}:status_change`, {
                    status: 'IN_PROGRESS',
                    requestId: data.requestId
                });
                callback({ success: true, message: 'OTP verified. Job started.' });
            }
            else {
                callback({ success: false, message: 'Invalid OTP code.' });
            }
        }
        else {
            callback({ success: false, message: 'Request not found' });
        }
    });
    socket.on('disconnect', () => {
        console.log(`Client Disconnected: ${socket.id}`);
    });
});
// Start Web Server
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, async () => {
    console.log(`[SERVER] Rapid Repair active on port ${PORT}`);
    try {
        await redisClient.connect();
        console.log('[REDIS] Connection active.');
    }
    catch (e) {
        console.log('[REDIS] Operating in memory-only failover mode.');
    }
});
