// frontend/src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';
import BookingWizard from './components/BookingWizard';
import LoginPage from './components/Admin/LoginPage';
import AdminLayout from './components/Admin/AdminLayout';
import Dashboard from './components/Admin/Dashboard';
import AppointmentManager from './components/Admin/AppointmentManager';
import StaffManager from './components/Admin/StaffManager';
import ServiceManager from './components/Admin/ServiceManager';
import LandingPage from './components/LandingPage';

function App() {
    return (
        <AuthProvider>
            <SocketProvider>
                <Router>
                    <Routes>
                        {/* 1. Đưa LandingPage làm trang chủ */}
                        <Route path="/" element={<LandingPage />} />

                        {/* 2. Chuyển BookingWizard sang đường dẫn mới, ví dụ /booking */}
                        <Route path="/booking" element={<BookingWizard />} />
                        <Route path="/admin/login" element={<LoginPage />} />

                        <Route path="/admin" element={
                            <ProtectedRoute>
                                <AdminLayout activePage="dashboard">
                                    <Dashboard />
                                </AdminLayout>
                            </ProtectedRoute>
                        } />

                        <Route path="/admin/appointments" element={
                            <ProtectedRoute>
                                <AdminLayout activePage="appointments">
                                    <AppointmentManager />
                                </AdminLayout>
                            </ProtectedRoute>
                        } />

                        <Route path="/admin/staff" element={
                            <ProtectedRoute>
                                <AdminLayout activePage="staff">
                                    <StaffManager />
                                </AdminLayout>
                            </ProtectedRoute>
                        } />

                        <Route path="/admin/services" element={
                            <ProtectedRoute>
                                <AdminLayout activePage="services">
                                    <ServiceManager />
                                </AdminLayout>
                            </ProtectedRoute>
                        } />

                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </Router>
            </SocketProvider>
        </AuthProvider>
    );
}

export default App;