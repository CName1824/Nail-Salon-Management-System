// frontend/src/components/Admin/ServiceManager.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../../context/SocketContext';
import {
    Scissors,
    Plus,
    Edit,
    Trash2,
    Search,
    X,
    Loader,
    AlertCircle,
    DollarSign,
    Clock
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const ServiceManager = () => {
    const { socket } = useSocket();
    const [services, setServices] = useState([]);
    const [filteredServices, setFilteredServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        duration: '',
        imageURL: ''
    });

    useEffect(() => {
        fetchServices();
    }, []);

    useEffect(() => {
        filterServices();
    }, [services, searchTerm]);

    useEffect(() => {
        if (!socket) return;

        socket.on('service:created', (data) => {
            setServices(prev => [data.service, ...prev]);
        });

        socket.on('service:updated', (data) => {
            setServices(prev =>
                prev.map(s => s._id === data.service._id ? data.service : s)
            );
        });

        socket.on('service:deleted', (data) => {
            setServices(prev => prev.filter(s => s._id !== data.serviceId));
        });

        return () => {
            socket.off('service:created');
            socket.off('service:updated');
            socket.off('service:deleted');
        };
    }, [socket]);

    const fetchServices = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/api/admin/services`);
            setServices(response.data.data);
        } catch (err) {
            setError('Failed to load services');
        } finally {
            setLoading(false);
        }
    };

    const filterServices = () => {
        let filtered = [...services];
        if (searchTerm) {
            filtered = filtered.filter(s =>
                s.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        setFilteredServices(filtered);
    };

    const handleOpenModal = (service = null) => {
        if (service) {
            setEditingService(service);
            setFormData({
                name: service.name,
                price: service.price,
                duration: service.duration,
                imageURL: service.imageURL
            });
        } else {
            setEditingService(null);
            setFormData({
                name: '',
                price: '',
                duration: '',
                imageURL: ''
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingService(null);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name || !formData.price || !formData.duration) {
            setError('All fields are required');
            return;
        }

        try {
            if (editingService) {
                await axios.patch(`${API_BASE_URL}/api/admin/services/${editingService._id}`, formData);
            } else {
                await axios.post(`${API_BASE_URL}/api/admin/services`, formData);
            }
            handleCloseModal();
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save service');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this service?')) return;

        try {
            await axios.delete(`${API_BASE_URL}/api/admin/services/${id}`);
        } catch (err) {
            setError('Failed to delete service');
        }
    };

    const toggleActive = async (id, currentStatus) => {
        try {
            await axios.patch(`${API_BASE_URL}/api/admin/services/${id}`, {
                isActive: !currentStatus
            });
        } catch (err) {
            setError('Failed to update service status');
        }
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
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Service Management</h2>
                    <p className="text-gray-600">Manage your salon services</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                >
                    <Plus className="w-5 h-5" />
                    <span>Add Service</span>
                </button>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search services..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                    />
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredServices.map((service) => (
                    <div key={service._id} className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
                        <img
                            src={service.imageURL}
                            alt={service.name}
                            className="w-full h-48 object-cover"
                        />

                        <div className="p-4">
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="text-lg font-bold text-gray-800">{service.name}</h3>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => handleOpenModal(service)}
                                        className="text-blue-600 hover:text-blue-700"
                                    >
                                        <Edit className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(service._id)}
                                        className="text-red-600 hover:text-red-700"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2 mb-3">
                                <div className="flex items-center text-gray-600">
                                    <DollarSign className="w-4 h-4 mr-2" />
                                    <span className="font-semibold text-purple-600">${service.price.toFixed(2)}</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                    <Clock className="w-4 h-4 mr-2" />
                                    <span>{service.duration} minutes</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t">
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={service.isActive}
                                        onChange={() => toggleActive(service._id, service.isActive)}
                                        className="mr-2 rounded"
                                    />
                                    <span className="text-sm text-gray-600">Active</span>
                                </label>
                                <span className={`text-xs px-2 py-1 rounded ${service.isActive
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {service.isActive ? 'Available' : 'Unavailable'}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-md w-full">
                        <div className="border-b px-6 py-4 flex justify-between items-center">
                            <h3 className="text-xl font-bold">
                                {editingService ? 'Edit Service' : 'Add New Service'}
                            </h3>
                            <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Service Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full border rounded-lg px-4 py-2"
                                    placeholder="e.g., Manicure"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Price ($) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        className="w-full border rounded-lg px-4 py-2"
                                        placeholder="25.00"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Duration (min) *</label>
                                    <input
                                        type="number"
                                        min="15"
                                        step="15"
                                        value={formData.duration}
                                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                        className="w-full border rounded-lg px-4 py-2"
                                        placeholder="60"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Image URL</label>
                                <input
                                    type="url"
                                    value={formData.imageURL}
                                    onChange={(e) => setFormData({ ...formData, imageURL: e.target.value })}
                                    className="w-full border rounded-lg px-4 py-2"
                                    placeholder="https://example.com/image.jpg"
                                />
                                {formData.imageURL && (
                                    <img
                                        src={formData.imageURL}
                                        alt="Preview"
                                        className="mt-2 w-full h-32 object-cover rounded"
                                        onError={(e) => e.target.style.display = 'none'}
                                    />
                                )}
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                                >
                                    {editingService ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ServiceManager;