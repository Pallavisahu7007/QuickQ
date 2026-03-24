import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';

// Context & Hooks
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth'; 

// Components & Pages
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import SplashScreen from './pages/SplashScreen';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import LiveQueue from './pages/LiveQueue';
import Auth from './pages/Auth'; 
import Features from './pages/Features';
import BookSlot from './pages/BookSlot';
import Notifications from './pages/Notifications';
import CreateProfile from './pages/CreateProfile';
import AuthSelection from "./pages/AuthSelection";
import BusinessSetup from './pages/BusinessSetup';
import BusinessDashboard from './pages/BusinessDashboard';
import LiveTicket from './pages/LiveTicket';

/**
 * --- ROLE-BASED PROTECTED ROUTE ---
 * Prevents the "Redirect back to Select Role" bug by waiting for userData.
 */
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, userData, loading } = useAuth();
  
  // 1. If Firebase is still initializing, show nothing (prevents flicker)
  if (loading) return null; 

  // 2. If NO user is logged in, send to the role selection gatekeeper
  if (!user) return <Navigate to="/select-role" replace />;
  
  // 3. CRITICAL: If user is logged in but Firestore role hasn't arrived yet, 
  // show a small loader instead of redirecting. This is the fix for your bug.
  if (user && !userData) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Verifying Role...</p>
      </div>
    );
  }
  
  // 4. Role Enforcement: If they have a role, but it's the WRONG one for this page.
  if (allowedRole && userData?.role !== allowedRole) {
    const fallback = userData?.role === 'business' ? '/business-dashboard' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }
  
  return children;
};

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const { loading } = useAuth();

  useEffect(() => {
    // Keep splash for 2.5s minimum
    const timer = setTimeout(() => {
      if (!loading) setShowSplash(false);
    }, 2500);

    // If Auth finishes, close splash after a tiny delay for smoothness
    if (!loading && showSplash === true) {
      const checkAuth = setTimeout(() => setShowSplash(false), 500);
      return () => clearTimeout(checkAuth);
    }

    return () => clearTimeout(timer);
  }, [loading, showSplash]);

  return (
    <AnimatePresence mode="wait">
      {showSplash ? (
        <SplashScreen key="splash" />
      ) : (
        <motion.div 
          key="app-root" 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="min-h-screen bg-[#F8FAFC]"
        >
          <Router>
            {/* Global Toaster for Notifications */}
            <Toaster 
              position="top-right"
              toastOptions={{
                style: { borderRadius: '20px', fontWeight: 'bold' }
              }} 
            />
            
            <Navbar /> 
            
            <Routes>
              {/* --- PUBLIC ACCESSIBLE --- */}
              <Route path="/" element={<Landing />} />
              <Route path="/features" element={<Features />} />
              <Route path="/select-role" element={<AuthSelection />} />
              <Route path="/auth" element={<Auth />} />

              {/* --- VISITOR (USER) PORTAL --- */}
              <Route path="/dashboard" element={
                <ProtectedRoute allowedRole="user">
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/create-profile" element={
                <ProtectedRoute allowedRole="user">
                  <CreateProfile />
                </ProtectedRoute>
              } />
              <Route path="/book-slot" element={
                <ProtectedRoute allowedRole="user">
                  <BookSlot />
                </ProtectedRoute>
              } />
              <Route path="/live" element={
                <ProtectedRoute allowedRole="user">
                  <LiveQueue />
                </ProtectedRoute>
              } />
              <Route path="/ticket/:businessId" element={
                <ProtectedRoute allowedRole="user">
                  <LiveTicket />
                </ProtectedRoute>
              } />

              {/* --- PARTNER (BUSINESS) PORTAL --- */}
              <Route path="/business-setup" element={
                <ProtectedRoute allowedRole="business">
                  <BusinessSetup />
                </ProtectedRoute>
              } />
              <Route path="/business-dashboard" element={
                <ProtectedRoute allowedRole="business">
                  <BusinessDashboard />
                </ProtectedRoute>
              } />

              {/* --- SHARED PROTECTED --- */}
              <Route path="/notifications" element={
                <ProtectedRoute>
                  <Notifications/>
                </ProtectedRoute>
              } />

              {/* --- CATCH ALL --- */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            
            <Chatbot /> 
          </Router>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}