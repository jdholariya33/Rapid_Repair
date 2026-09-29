import React from 'react';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ServiceBookingPage from './pages/ServiceBookingPage';
import LiveDispatchTracking from './pages/LiveDispatchTracking';
import WorkerDocumentsPage from './pages/WorkerDocumentsPage';
import WorkerVerificationPage from './pages/WorkerVerificationPage';
import WorkerDashboard from './pages/WorkerDashboard';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/dashboard" element={<CustomerDashboard />} />
        <Route path="/book-service" element={<ServiceBookingPage />} />
        <Route path="/track-dispatch" element={<LiveDispatchTracking />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/worker-documents" element={<WorkerDocumentsPage />} />
        <Route path="/worker-verification" element={<WorkerVerificationPage />} />
        <Route path="/pending" element={<WorkerVerificationPage />} />
        <Route path="/worker-dashboard" element={<WorkerDashboard />} />
      </Routes>
    </Router>
  );
};

export default App;

