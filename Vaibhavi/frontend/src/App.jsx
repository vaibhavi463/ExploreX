import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { useTheme } from './context/ThemeContext';

// Pages
import LandingPage from './pages/LandingPage';
import BlogListPage from './pages/BlogListPage';
import SingleBlogPage from './pages/SingleBlogPage';
import DestinationsPage from './pages/DestinationsPage';
import SingleDestinationPage from './pages/SingleDestinationPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import BlogEditorPage from './pages/BlogEditorPage';
import ProfilePage from './pages/ProfilePage';

// Pages without Navbar/Footer
const AUTH_ROUTES = ['/login', '/register'];

const App = () => {
  const location = useLocation();
  const { isDark } = useTheme();
  const isAuthPage = AUTH_ROUTES.includes(location.pathname);

  return (
    <div className="min-h-screen" id="app-root">
      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: isDark ? '#111827' : '#fff',
            color: isDark ? '#F0F6FF' : '#0F172A',
            border: `1px solid ${isDark ? '#1E2D45' : '#E2E8F0'}`,
            borderRadius: '14px',
            fontSize: '13.5px',
            fontWeight: '500',
            fontFamily: 'Inter, sans-serif',
            boxShadow: isDark
              ? '0 8px 32px rgba(0,0,0,0.5)'
              : '0 8px 24px rgba(0,0,0,0.1)',
            padding: '12px 16px',
          },
          success: { iconTheme: { primary: '#2563EB', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
        }}
      />

      {!isAuthPage && <Navbar />}

      <main>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/blogs" element={<BlogListPage />} />
            <Route path="/blogs/:id" element={<SingleBlogPage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/destinations/:id" element={<SingleDestinationPage />} />

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/dashboard/create" element={<ProtectedRoute><BlogEditorPage /></ProtectedRoute>} />
            <Route path="/dashboard/edit/:id" element={<ProtectedRoute><BlogEditorPage /></ProtectedRoute>} />
            <Route path="/dashboard/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

            {/* 404 */}
            <Route path="*" element={
              <div className="min-h-screen flex items-center justify-center px-4" id="not-found-page">
                <div className="text-center">
                  <div className="text-8xl font-black gradient-text mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>404</div>
                  <h2 className="text-2xl font-bold mb-3">Page not found</h2>
                  <p className="mb-8" style={{ color: 'var(--fg-2)' }}>The page you're looking for doesn't exist.</p>
                  <a href="/" className="btn-primary">Go Home</a>
                </div>
              </div>
            } />
          </Routes>
        </AnimatePresence>
      </main>

      {!isAuthPage && <Footer />}
    </div>
  );
};

export default App;
