import React from 'react';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import CustomerDashboard from './pages/CustomerDashboard';

// Stubs for dashboards to allow successful redirect testing
const WorkerDashboardStub = () => (
  <div className="min-h-screen bg-obsidian text-white flex flex-col justify-center items-center gap-4 p-8 text-center">
    <div className="w-16 h-16 bg-crimson-dark/20 border border-crimson/30 rounded-full flex items-center justify-center text-crimson-light animate-bounce">
      <span>🛠️</span>
    </div>
    <h2 className="text-xl font-bold">Worker Dashboard Stub</h2>
    <p className="text-zinc-550 text-xs max-w-sm">You have successfully logged in as a Worker! This page will be designed next when we refine the Worker dashboard.</p>
    <Link to="/" className="text-crimson hover:underline text-xs">Return to Landing Page</Link>
  </div>
);

const WorkerPendingStub = () => (
  <div className="min-h-screen bg-obsidian text-white flex flex-col justify-center items-center gap-4 p-8 text-center">
    <div className="w-16 h-16 bg-orange-950/20 border border-orange-850/40 rounded-full flex items-center justify-center text-orange-650 animate-bounce">
      <span>⏳</span>
    </div>
    <h2 className="text-xl font-bold">Worker Registration Pending</h2>
    <p className="text-zinc-550 text-xs max-w-sm">Your worker documents are being processed by authorities. This page will be designed next when we refine worker registration details.</p>
    <Link to="/" className="text-crimson hover:underline text-xs">Return to Landing Page</Link>
  </div>
);

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/dashboard" element={<CustomerDashboard />} />
        <Route path="/worker-dashboard" element={<WorkerDashboardStub />} />
        <Route path="/pending" element={<WorkerPendingStub />} />
      </Routes>
    </Router>
  );
};

export default App;
