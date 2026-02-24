// frontend/src/components/Admin/Dashboard.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Calendar,
    Users,
    Scissors,
    DollarSign,
    TrendingUp,
    Clock,
    CheckCircle,
    AlertCircle,
    Loader
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalAppointments: 0,
        todayAppointments: 0,
        totalRevenue: 0,
        totalStaff: 0,
        totalServices: 0,
        pendingAppointments: 0,
        confirmedAppointments: 0,
        completedAppointments: 0
    });
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            const [appointmentsRes, staffRes, servicesRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/api/admin/appointments`),
                axios.get(`${API_BASE_URL}/api/admin/staff`),
                axios.get(`${API_BASE_URL}/api/admin/services`)
            ]);

            const appointments = appointmentsRes.data.data;
            const staff = staffRes.data.data;
            const services = servicesRes.data.data;

            const today = new Date().toDateString();
            const todayAppointments = appointments.filter(
                apt => new Date(apt.date).toDateString() === today
            );

            const revenue = appointments
                .filter(apt => apt.status === 'Done')
                .reduce((sum, apt) => sum + (apt.serviceId?.price || 0), 0);

            setStats({
                totalAppointments: appointments.length,
                todayAppointments: todayAppointments.length,
                totalRevenue: revenue,
                totalStaff: staff.filter(s => s.isActive).length,
                totalServices: services.filter(s => s.isActive).length,
                pendingAppointments: appointments.filter(apt => apt.status === 'Pending').length,
                confirmedAppointments: appointments.filter(apt => apt.status === 'Confirmed').length,
                completedAppointments: appointments.filter(apt => apt.status === 'Done').length
            });

            const recent = appointments
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 5);
            setRecentAppointments(recent);

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ icon: Icon, title, value, color, subtitle }) => (
        <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-600 mb-1">{title}</p>
                    <p className={`text-3xl font-bold ${color}`}>{value}</p>
                    {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
                </div>
                <div className={`p-3 rounded-full ${color.replace('text', 'bg').replace('600', '100')}`}>
                    <Icon className={`w-8 h-8 ${color}`} />
                </div>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader className="w-12 h-12 animate-spin text-purple-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg shadow-lg p-6 text-white">
                <h1 className="text-3xl font-bold mb-2">Welcome to Dashboard</h1>
                <p className="text-purple-100">Here's what's happening with your salon today</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={Calendar}
                    title="Total Appointments"
                    value={stats.totalAppointments}
                    color="text-purple-600"
                />
                <StatCard
                    icon={Clock}
                    title="Today's Appointments"
                    value={stats.todayAppointments}
                    color="text-blue-600"
                />
                <StatCard
                    icon={DollarSign}
                    title="Total Revenue"
                    value={`$${stats.totalRevenue.toFixed(2)}`}
                    color="text-green-600"
                />
                <StatCard
                    icon={Users}
                    title="Active Staff"
                    value={stats.totalStaff}
                    color="text-orange-600"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-yellow-50 border-l-4 border-yellow-500 rounded-lg p-4">
                    <div className="flex items-center">
                        <AlertCircle className="w-8 h-8 text-yellow-600 mr-3" />
                        <div>
                            <p className="text-sm text-yellow-700 font-medium">Pending</p>
                            <p className="text-2xl font-bold text-yellow-900">{stats.pendingAppointments}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4">
                    <div className="flex items-center">
                        <Calendar className="w-8 h-8 text-blue-600 mr-3" />
                        <div>
                            <p className="text-sm text-blue-700 font-medium">Confirmed</p>
                            <p className="text-2xl font-bold text-blue-900">{stats.confirmedAppointments}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-green-50 border-l-4 border-green-500 rounded-lg p-4">
                    <div className="flex items-center">
                        <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
                        <div>
                            <p className="text-sm text-green-700 font-medium">Completed</p>
                            <p className="text-2xl font-bold text-green-900">{stats.completedAppointments}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                        Quick Stats
                    </h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center py-2 border-b">
                            <span className="text-gray-600">Active Services</span>
                            <span className="font-bold text-purple-600">{stats.totalServices}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b">
                            <span className="text-gray-600">Team Members</span>
                            <span className="font-bold text-purple-600">{stats.totalStaff}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b">
                            <span className="text-gray-600">Avg. Revenue/Appointment</span>
                            <span className="font-bold text-purple-600">
                                ${stats.completedAppointments > 0
                                    ? (stats.totalRevenue / stats.completedAppointments).toFixed(2)
                                    : '0.00'}
                            </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                            <span className="text-gray-600">Success Rate</span>
                            <span className="font-bold text-green-600">
                                {stats.totalAppointments > 0
                                    ? ((stats.completedAppointments / stats.totalAppointments) * 100).toFixed(1)
                                    : 0}%
                            </span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                        <Calendar className="w-5 h-5 mr-2 text-purple-600" />
                        Recent Appointments
                    </h3>
                    <div className="space-y-3">
                        {recentAppointments.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">No recent appointments</p>
                        ) : (
                            recentAppointments.map((apt) => (
                                <div key={apt._id} className="flex items-center justify-between py-2 border-b">
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-800">{apt.customerName}</p>
                                        <p className="text-sm text-gray-500">{apt.serviceId?.name}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded ${apt.status === 'Done' ? 'bg-green-100 text-green-700' :
                                            apt.status === 'Confirmed' ? 'bg-blue-100 text-blue-700' :
                                                apt.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-gray-100 text-gray-700'
                                        }`}>
                                        {apt.status}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;