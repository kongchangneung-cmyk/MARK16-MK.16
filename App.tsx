
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import PublicTracking from './pages/PublicTracking';
import OfficerDashboard from './pages/OfficerDashboard';
import AdminManagement from './pages/AdminManagement';
import ImageEditor from './pages/ImageEditor';
import SystemConfig from './pages/SystemConfig';

const App: React.FC = () => {
  const [role, setRole] = useState<'public' | 'officer' | null>(null);

  const handleLogout = () => {
    setRole(null);
    window.location.hash = '/';
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar role={role} onLogout={handleLogout} />
        <main>
          <Routes>
            <Route path="/" element={<LandingPage onRoleSelect={setRole} />} />
            
            <Route 
              path="/track" 
              element={
                role === 'public' || role === 'officer' 
                  ? <PublicTracking /> 
                  : <Navigate to="/" replace />
              } 
            />
            
            <Route 
              path="/dashboard" 
              element={
                role === 'officer' 
                  ? <OfficerDashboard /> 
                  : <Navigate to="/" replace />
              } 
            />
            
            <Route 
              path="/manage" 
              element={
                role === 'officer' 
                  ? <AdminManagement /> 
                  : <Navigate to="/" replace />
              } 
            />

            <Route 
              path="/editor" 
              element={
                role === 'officer' 
                  ? <ImageEditor /> 
                  : <Navigate to="/" replace />
              } 
            />

            <Route 
              path="/settings" 
              element={
                role === 'officer' 
                  ? <SystemConfig /> 
                  : <Navigate to="/" replace />
              } 
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
