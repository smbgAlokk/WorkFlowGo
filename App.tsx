
import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Workflows from './pages/Workflows';
import NewRequest from './pages/NewRequest';
import Requests from './pages/Requests';
import Approvals from './pages/Approvals';
import Admin from './pages/Admin';
import SuperAdmin from './pages/SuperAdmin';
import UserManagement from './pages/admin/UserManagement';
import WorkflowTypes from './pages/admin/WorkflowTypes';
import WorkflowBuilder from './pages/admin/WorkflowBuilder';
import WhatsAppSettings from './pages/admin/WhatsAppSettings';
import SMTPSettings from './pages/admin/SMTPSettings';
import GoogleSettings from './pages/admin/GoogleSettings';
import AISettings from './pages/admin/AISettings';
import BillingSettings from './pages/admin/BillingSettings';
import BrandingSettings from './pages/admin/BrandingSettings';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Onboarding from './pages/Onboarding';
import AcceptInvite from './pages/AcceptInvite';
import { AuthProvider, useAuth } from './context/AuthContext';

const ProtectedLayout: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'SuperAdmin') return <Outlet />; 
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8"><Outlet /></main>
      <footer className="bg-brand-black text-white py-6"><div className="container mx-auto px-4 text-center text-sm text-gray-400">&copy; {new Date().getFullYear()} WorkFlowGo. All rights reserved.</div></footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/join" element={<AcceptInvite />} />
          <Route element={<ProtectedLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/workflows" element={<Workflows />} />
            <Route path="/workflows/:id/new" element={<NewRequest />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/approvals" element={<Approvals />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/workflows" element={<WorkflowTypes />} />
            <Route path="/admin/workflows/:id/builder" element={<WorkflowBuilder />} />
            <Route path="/admin/settings/whatsapp" element={<WhatsAppSettings />} />
            <Route path="/admin/settings/smtp" element={<SMTPSettings />} />
            <Route path="/admin/settings/google" element={<GoogleSettings />} />
            <Route path="/admin/settings/ai" element={<AISettings />} />
            <Route path="/admin/settings/billing" element={<BillingSettings />} />
            <Route path="/admin/settings/branding" element={<BrandingSettings />} />
            <Route path="/superadmin" element={<SuperAdmin />} />
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
};
export default App;
