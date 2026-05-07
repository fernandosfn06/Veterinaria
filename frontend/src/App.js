import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import TopBar from './components/TopBar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import PatientDetail from './pages/PatientDetail';
import PatientForm from './pages/PatientForm';
import ConsultationForm from './pages/ConsultationForm';
import CalendarPage from './pages/CalendarPage';

const Layout = ({ children, topBarProps }) => (
  <div className="bg-background min-h-screen">
    <Navbar />
    <div className="ml-64 flex flex-col min-h-screen">
      <TopBar {...topBarProps} />
      <main className="flex-1">{children}</main>
    </div>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout topBarProps={{ actionLabel: 'New Appointment', actionTo: '/calendar' }}>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/patients" element={
            <ProtectedRoute>
              <Layout topBarProps={{ actionLabel: 'Add Patient', actionTo: '/patients/new' }}>
                <Patients />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/patients/new" element={
            <ProtectedRoute>
              <Layout topBarProps={{ actionLabel: 'Back to Patients', actionTo: '/patients' }}>
                <PatientForm />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/patients/:id" element={
            <ProtectedRoute>
              <Layout topBarProps={{ actionLabel: 'Back to Patients', actionTo: '/patients' }}>
                <PatientDetail />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/patients/:id/edit" element={
            <ProtectedRoute>
              <Layout topBarProps={{ actionLabel: 'Back to Patients', actionTo: '/patients' }}>
                <PatientForm />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/patients/:id/consultation/new" element={
            <ProtectedRoute>
              <Layout topBarProps={{ actionLabel: 'Back to Patient', actionTo: '/patients' }}>
                <ConsultationForm />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="/calendar" element={
            <ProtectedRoute>
              <Layout topBarProps={{ actionLabel: 'New Appointment', actionTo: '/calendar' }}>
                <CalendarPage />
              </Layout>
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
