import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Providers and Utilities
import ToastProvider from './components/providers/ToastProvider';
import ScrollToTop from './components/common/ScrollToTop';
import SkipToContent from './components/common/SkipToContent';
import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingSpinner from './components/common/LoadingSpinner';

// Layout
import { Layout } from './components/layout';

// Lazy Loaded Pages
const LandingPage = React.lazy(() => import('./pages/LandingPage/index'));
const LoginPage = React.lazy(() => import('./pages/Auth/LoginPage'));
const SignUpPage = React.lazy(() => import('./pages/Auth/SignUpPage'));
const ForgotPasswordPage = React.lazy(() => import('./pages/Auth/ForgotPasswordPage'));
const ResetPassword = React.lazy(() => import('./pages/Auth/ResetPassword'));
const VirtualTryOn = React.lazy(() => import('./pages/TryOn/VirtualTryOn'));
const Favourites = React.lazy(() => import('./pages/TryOn/Favourites'));

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <SkipToContent />
        <ScrollToTop />
        <ToastProvider />
        <div className="App">
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              {/* Public routes without layout */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Protected routes with layout */}
              <Route path="/virtual-try-on" element={
                <Layout>
                  <VirtualTryOn />
                </Layout>
              } />
              <Route path="/favorites" element={
                <Layout>
                  <Favourites />
                </Layout>
              } />
            </Routes>
          </Suspense>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
