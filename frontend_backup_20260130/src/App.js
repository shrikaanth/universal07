import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MachineMaster from './pages/MachineMaster';
import MachineForm from './pages/MachineForm';
import MachineDetails from './pages/MachineDetails';
import IncentiveCalculation from './pages/IncentiveCalculation';
import EmployeeManagement from './pages/EmployeeManagement';
import ProductionEntry from './pages/ProductionEntry';
import Approvals from './pages/Approvals';
import Reports from './pages/Reports';
import HierarchyMaster from './pages/HierarchyMaster';
import OCStageMaster from './pages/OCStageMaster';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/masters/machines"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <MachineMaster />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/masters/machines/details/:machineId"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <MachineDetails />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/masters/machines/new"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <MachineForm />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/masters/machines/edit/:id"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <MachineForm />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/masters/hierarchy"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <HierarchyMaster />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/masters/oc-stages"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <OCStageMaster />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/masters/employees"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <EmployeeManagement />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/data-inputs/calculation"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <IncentiveCalculation />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/production/entry"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProductionEntry />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/production/entry/:id"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProductionEntry />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            {/* Approval Routes */}
            <Route
              path="/approvals/admin"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Approvals />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/approvals/site"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Approvals />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/approvals/hr"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Approvals />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            {/* Reports/Analytics Route */}
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Reports />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
