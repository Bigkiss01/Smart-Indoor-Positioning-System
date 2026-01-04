import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './contexts/AuthContext';
import theme from './theme';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import DeviceOverviewPage from './pages/DeviceOverviewPage';
import AllDevicesPage from './pages/AllDevicesPage';
import DeviceDetailPage from './pages/DeviceDetailPage';
import AddDevicePage from './pages/AddDevicePage';
import DeleteDevicePage from './pages/DeleteDevicePage';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <div className="App">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/device-overview"
                element={
                  <ProtectedRoute>
                    <DeviceOverviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/all-devices"
                element={
                  <ProtectedRoute>
                    <AllDevicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/device/:deviceId"
                element={
                  <ProtectedRoute>
                    <DeviceDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/add-device"
                element={
                  <ProtectedRoute>
                    <AddDevicePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/delete-device"
                element={
                  <ProtectedRoute requireAdmin>
                    <DeleteDevicePage />
                  </ProtectedRoute>
                }
              />
              
              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;