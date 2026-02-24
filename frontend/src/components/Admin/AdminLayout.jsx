// frontend/src/components/Admin/AdminLayout.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard,
    Calendar,
    Users,
    Scissors,
    Menu,
    X,
    LogOut
} from 'lucide-react';

const UserSection = () => {
    const navigate = useNavigate();
    const { admin, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    return (
        <div className="p-4 border-t border-purple-600">
            <div className="flex items-center space-x-3 px-4 py-3 bg-purple-600 rounded-lg mb-2">
                <div className="w-10 h-10 rounded-full bg-purple-400 flex items-center justify-center text-white font-bold">
                    {admin?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div className="flex-1">
                    <p className="text-white font-medium text-sm">{admin?.name || 'Admin User'}</p>
                    <p className="text-purple-200 text-xs">{admin?.email || 'admin@nailsalon.com'}</p>
                </div>
            </div>
            <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-2 text-purple-100 hover:bg-purple-600 rounded-lg transition"
            >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
            </button>
        </div>
    );
};

const AdminLayout = ({ children, activePage = 'dashboard' }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
        { id: 'appointments', label: 'Appointments', icon: Calendar, path: '/admin/appointments' },
        { id: 'staff', label: 'Staff', icon: Users, path: '/admin/staff' },
        { id: 'services', label: 'Services', icon: Scissors, path: '/admin/services' }
    ];

    const handleNavigation = (path) => {
        window.location.href = path;
        setSidebarOpen(false);
    };

    return (
        <div className="flex h-screen bg-gray-100">
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-64 bg-gradient-to-b from-purple-700 to-purple-900 
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
                <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between p-6 border-b border-purple-600">
                        <div>
                            <h1 className="text-2xl font-bold text-white">NailSalon</h1>
                            <p className="text-xs text-purple-200">Admin Panel</p>
                        </div>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden text-white hover:bg-purple-600 p-2 rounded-lg"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <nav className="flex-1 px-4 py-6 space-y-2">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = activePage === item.id;

                            return (
                                <button
                                    key={item.id}
                                    onClick={() => handleNavigation(item.path)}
                                    className={`
                    w-full flex items-center space-x-3 px-4 py-3 rounded-lg
                    transition-all duration-200
                    ${isActive
                                            ? 'bg-white text-purple-700 shadow-lg'
                                            : 'text-purple-100 hover:bg-purple-600'
                                        }
                  `}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span className="font-medium">{item.label}</span>
                                </button>
                            );
                        })}
                    </nav>

                    <UserSection />
                </div>
            </aside>

            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-white shadow-sm border-b border-gray-200">
                    <div className="flex items-center justify-between px-6 py-4">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-gray-600 hover:text-gray-900"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <h2 className="text-xl font-semibold text-gray-800 capitalize">
                            {activePage}
                        </h2>

                        <div className="flex items-center space-x-4">
                            <div className="hidden md:block text-right">
                                <p className="text-sm text-gray-600">
                                    {new Date().toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;