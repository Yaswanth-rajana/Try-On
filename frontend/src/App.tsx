import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Providers and Utilities
import ToastProvider from './components/providers/ToastProvider';
import ScrollToTop from './components/common/ScrollToTop';
import SkipToContent from './components/common/SkipToContent';
import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingSpinner from './components/common/LoadingSpinner';
import ProtectedRoute from './components/common/ProtectedRoute';

// Layout
import { Layout } from './components/layout';
import { AuthProvider } from './contexts/AuthContext';

// Lazy Loaded Pages
const LandingPage = React.lazy(() => import('./pages/LandingPage/index'));
const LoginPage = React.lazy(() => import('./pages/Auth/LoginPage'));
const SignUpPage = React.lazy(() => import('./pages/Auth/SignUpPage'));
const ForgotPasswordPage = React.lazy(() => import('./pages/Auth/ForgotPasswordPage'));
const ResetPassword = React.lazy(() => import('./pages/Auth/ResetPassword'));
const VirtualTryOn = React.lazy(() => import('./pages/TryOn/VirtualTryOn'));
const Favourites = React.lazy(() => import('./pages/TryOn/Favourites'));
const History = React.lazy(() => import('./pages/TryOn/History'));
const Profile = React.lazy(() => import('./pages/User/Profile'));



const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public routes without layout */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Protected routes with layout */}
        <Route path="/virtual-try-on" element={
          <ProtectedRoute>
            <Layout>
              <VirtualTryOn />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/favorites" element={
          <ProtectedRoute>
            <Layout>
              <Favourites />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute>
            <Layout>
              <History />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Layout>
              <Profile />
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <SkipToContent />
          <ScrollToTop />
          <ToastProvider />
          <div className="App">
            <Suspense fallback={<LoadingSpinner />}>
              <AnimatedRoutes />
            </Suspense>
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
