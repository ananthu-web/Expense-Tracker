import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAppStore } from './store/useAppStore';
import { useThemeStore } from './store/useThemeStore';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import CalendarView from './pages/CalendarView';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Welcome from './pages/Auth/Welcome';
import Account from './pages/Account';
import WakeUpScreen from './components/WakeUpScreen';
import axios from 'axios';

// Set base URL for API requests based on environment (essential for production)
axios.defaults.baseURL = import.meta.env.VITE_API_URL || '';

const ProtectedRoute = ({ children }) => {
  const token = useAppStore((state) => state.token);
  return token ? children : <Navigate to="/login" />;
};

// Global Axios Interceptor for 401 Unauthorized
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      useAppStore.getState().logout();
    }
    // Catch generic Network Errors (like Render 521/sleep timeouts)
    if (!error.response && error.message === 'Network Error') {
      useAppStore.getState().setServerAwake(false);
    }
    return Promise.reject(error);
  }
);

function App() {
  const { isDark } = useThemeStore();
  const setServerAwake = useAppStore((state) => state.setServerAwake);

  // Proactive check on mount to see if server is sleeping (Render cold start)
  useEffect(() => {
    const checkServer = async () => {
      try {
        // Very short timeout (2s) - if it takes longer, it's likely sleeping
        await axios.get('/ping', { timeout: 2000 });
        setServerAwake(true);
      } catch (err) {
        // If it's a timeout or network error, assume it's sleeping
        if (err.code === 'ECONNABORTED' || !err.response) {
          setServerAwake(false);
        }
      }
    };
    checkServer();
  }, [setServerAwake]);

  return (
    <Router>
      <Toaster
        position="top-center"
        reverseOrder={false}
        containerStyle={{
          top: 'max(env(safe-area-inset-top), 16px)',
        }}
        toastOptions={{
          style: {
            background: isDark ? '#1f2937' : '#fff',
            color: isDark ? '#f1f5f9' : '#0f172a',
            borderRadius: '16px',
            boxShadow: isDark
              ? '0 8px 30px rgba(0,0,0,0.3)'
              : '0 8px 30px rgba(0,0,0,0.08)',
            fontWeight: '600',
            fontSize: '14px',
            padding: '12px 16px',
            border: isDark ? '1px solid #374151' : '1px solid #f1f5f9',
          },
          success: { iconTheme: { primary: '#10b981', secondary: isDark ? '#1f2937' : '#fff' } },
          error: { iconTheme: { primary: '#f43f5e', secondary: isDark ? '#1f2937' : '#fff' } },
        }}
      />
      
      <WakeUpScreen />

      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="calendar" element={<CalendarView />} />
          <Route path="account" element={<Account />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
