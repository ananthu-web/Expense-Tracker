import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAppStore } from './store/useAppStore';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import CalendarView from './pages/CalendarView';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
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
    return Promise.reject(error);
  }
);

function App() {
  return (
    <Router>
      <Toaster position="top-center" reverseOrder={false} toastOptions={{
        className: 'glass-card text-white',
        style: { background: 'rgba(30, 41, 59, 0.9)', color: '#fff', backdropFilter: 'blur(12px)' }
      }} />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="calendar" element={<CalendarView />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
