// frontend/src/components/Admin/AppointmentManager.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../../context/SocketContext';
import {
    Calendar,
    Clock,
    User,
    Phone,
    Mail,
    Scissors,
    Search,
    Filter,
    RefreshCw,
    CheckCircle,
    XCircle,
    Circle,
    Ban,
    Loader,
    AlertCircle,
    Wifi,
    WifiOff
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const AppointmentManager = () => {
    const { socket, connected } = useSocket();
    const [appointments, setAppointments] = useState([]);
    const [filteredAppointments, setFilteredAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [updatingId, setUpdatingId] = useState(null);
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        fetchAppointments();
    }, []);

    useEffect(() => {
        filterAppointments();
    }, [appointments, searchTerm, statusFilter]);

    useEffect(() => {
        if (!socket) return;

        socket.emit('join-admin');

        socket.on('appointment:created', (data) => {
            console.log('🔔 New appointment:', data);
            setAppointments(prev => [data.appointment, ...prev]);
            showNotification('New appointment booked!', 'success');
        });

        socket.on('appointment:updated', (data) => {
            console.log('🔔 Appointment updated:', data);
            setAppointments(prev =>
                prev.map(apt =>
                    apt._id === data.appointment._id ? data.appointment : apt
                )
            );
            showNotification('Appointment updated', 'info');
        });

        socket.on('appointment:deleted', (data) => {
            console.log('🔔 Appointment deleted:', data);
            setAppointments(prev =>
                prev.filter(apt => apt._id !== data.appointmentId)
            );
            showNotification('Appointment deleted', 'warning');
        });

        return () => {
            socket.off('appointment:created');
            socket.off('appointment:updated');
            socket.off('appointment:deleted');
        };
    }, [socket]);

    const showNotification = (message, type = 'info') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/api/admin/appointments`);
            setAppointments(response.data.data);
            setError('');
        } catch (err) {
            setError('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    };

    const filterAppointments = () => {
        let filtered = [...appointments];

        if (statusFilter !== 'All') {
            filtered = filtered.filter(apt => apt.status === statusFilter);
        }

        if (searchTerm) {
            filtered = filtered.filter(apt =>
                apt.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                apt.phone.includes(searchTerm)
            );
        }

        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        setFilteredAppointments(filtered);
    };

    const updateAppointmentStatus = async (appointmentId, newStatus) => {
        try {
            setUpdatingId(appointmentId);
            await axios.patch(
                `${API_BASE_URL}/api/admin/appointments/${appointmentId}/status`,
                { status: newStatus }
            );
            setError('');
        } catch (err) {
            setError('Failed to update appointment status');
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            Pending: { color: 'bg-yellow-100 text-yellow-800 border-yellow-300', icon: Circle },
            Confirmed: { color: 'bg-blue-100 text-blue-800 border-blue-300', icon: CheckCircle },
            Done: { color: 'bg-green-100 text-green-800 border-green-300', icon: CheckCircle },
            Cancelled: { color: 'bg-red-100 text-red-800 border-red-300', icon: XCircle },
            'No-Show': { color: 'bg-gray-100 text-gray-800 border-gray-300', icon: Ban }
        };

        const config = statusConfig[status] || statusConfig.Pending;
        const Icon = config.icon;

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}>
                <Icon className="w-3 h-3 mr-1" />
                {status}
            </span>
        );
    };

    const getStatusActions = (appointment) => {
        const actions = [];

        switch (appointment.status) {
            case 'Pending':
                actions.push(
                    { label: 'Confirm', status: 'Confirmed', color: 'bg-blue-600 hover:bg-blue-700' },
                    { label: 'Cancel', status: 'Cancelled', color: 'bg-red-600 hover:bg-red-700' }
                );
                break;
            case 'Confirmed':
                actions.push(
                    { label: 'Complete', status: 'Done', color: 'bg-green-600 hover:bg-green-700' },
                    { label: 'No-Show', status: 'No-Show', color: 'bg-gray-600 hover:bg-gray-700' },
                    { label: 'Cancel', status: 'Cancelled', color: 'bg-red-600 hover:bg-red-700' }
                );
                break;
            default:
                break;
        }

        return actions;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <Loader className="w-8 h-8 animate-spin text-purple-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${connected ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}>
                {connected ? (
                    <>
                        <Wifi className="w-4 h-4" />
                        <span className="text-sm font-medium">Real-time updates active</span>
                    </>
                ) : (
                    <>
                        <WifiOff className="w-4 h-4" />
                        <span className="text-sm font-medium">Reconnecting...</span>
                    </>
                )}
            </div>

            {notification && (
                <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg animate-slide-in ${notification.type === 'success' ? 'bg-green-500' :
                        notification.type === 'warning' ? 'bg-yellow-500' :
                            'bg-blue-500'
                    } text-white`}>
                    <div className="flex items-center space-x-2">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-medium">{notification.message}</span>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {['All', 'Pending', 'Confirmed', 'Done'].map(status => {
                    const count = status === 'All'
                        ? appointments.length
                        : appointments.filter(apt => apt.status === status).length;

                    return (
                        <div key={status} className="bg-white rounded-lg shadow p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">{status}</p>
                                    <p className="text-2xl font-bold text-gray-800">{count}</p>
                                </div>
                                <Calendar className="w-8 h-8 text-purple-600" />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white rounded-lg shadow p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by customer name or phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                        />
                    </div>

                    <div className="flex items-center space-x-2">
                        <Filter className="text-gray-400 w-5 h-5" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="border border-gray-300 rounded-lg px-4 py-2"
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Done">Done</option>
                            <option value="Cancelled">Cancelled</option>
                            <option value="No-Show">No-Show</option>
                        </select>
                    </div>

                    <button
                        onClick={fetchAppointments}
                        className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                    >
                        <RefreshCw className="w-4 h-4" />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                    <div className="flex items-center">
                        <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                        <p className="text-red-700">{error}</p>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service & Staff</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date & Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredAppointments.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                                        <Calendar className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                                        <p>No appointments found</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredAppointments.map((appointment) => (
                                    <tr key={appointment._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                                                    <User className="w-5 h-5 text-purple-600" />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{appointment.customerName}</div>
                                                    <div className="text-sm text-gray-500 flex items-center">
                                                        <Phone className="w-3 h-3 mr-1" />
                                                        {appointment.phone}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="text-sm">
                                                <div className="font-medium text-gray-900 flex items-center">
                                                    <Scissors className="w-4 h-4 mr-1 text-purple-600" />
                                                    {appointment.serviceId?.name || 'N/A'}
                                                </div>
                                                <div className="text-gray-500">by {appointment.staffId?.name || 'N/A'}</div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="text-sm">
                                                <div className="font-medium text-gray-900">{formatDate(appointment.date)}</div>
                                                <div className="text-gray-500 flex items-center">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    {appointment.startTime}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            {getStatusBadge(appointment.status)}
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-2">
                                                {getStatusActions(appointment).map((action) => (
                                                    <button
                                                        key={action.status}
                                                        onClick={() => updateAppointmentStatus(appointment._id, action.status)}
                                                        disabled={updatingId === appointment._id}
                                                        className={`px-3 py-1 rounded text-xs font-medium text-white ${action.color}`}
                                                    >
                                                        {updatingId === appointment._id ? (
                                                            <Loader className="w-3 h-3 animate-spin" />
                                                        ) : (
                                                            action.label
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AppointmentManager;