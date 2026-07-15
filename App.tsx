import React, { useState } from 'react';
import { HashRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import OfficerDashboard from './pages/OfficerDashboard';
import PublicTracking from './pages/PublicTracking';
import SystemConfig from './pages/SystemConfig';
import { UserRole } from './types';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole | null>(null);
  const handleLogout = () => setRole(null);
  const protectedPage = (element: React.ReactElement) => role && role !== 'public' ? element : <Navigate to="/" replace />;

  return (
    <Router>
      <div className="min-h-screen bg-slate-100 text-slate-900">
        <Navbar role={role} onLogout={handleLogout} />
        <Routes>
          <Route path="/" element={<LandingPage onRoleSelect={setRole} />} />
          <Route path="/track" element={role ? <PublicTracking /> : <Navigate to="/" replace />} />
          <Route path="/dashboard" element={protectedPage(<OfficerDashboard section="dashboard" />)} />
          <Route path="/manage" element={protectedPage(<OfficerDashboard section="manage" />)} />
          <Route path="/appointments" element={protectedPage(<OfficerDashboard section="appointments" />)} />
          <Route path="/settings" element={protectedPage(<SystemConfig />)} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
