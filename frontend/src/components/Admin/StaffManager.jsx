// frontend/src/components/Admin/StaffManager.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../../context/SocketContext';
import {
    Users,
    Plus,
    Edit,
    Trash2,
    Search,
    X,
    Loader,
    AlertCircle,
    Mail,
    Phone,
    Briefcase
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const StaffManager = () => {
    const { socket } = useSocket();
    const [staff, setStaff] = useState([]);
    const [services, setServices] = useState([]);
    const [filteredStaff, setFilteredStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingStaff, setEditingStaff] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        avatar: '',
        bio: '',
        skills: [],
        workSchedule: DAYS.map(day => ({
            day,
            isWorking: true,
            startTime: '09:00',
            endTime: '18:00'
        }))
    });

    useEffect(() => {
        fetchStaff();
        fetchServices();
    }, []);

    useEffect(() => {
        filterStaff();
    }, [staff, searchTerm]);

    useEffect(() => {
        if (!socket) return;

        socket.on('staff:created', (data) => {
            setStaff(prev => [data.staff, ...prev]);
        });

        socket.on('staff:updated', (data) => {
            setStaff(prev =>
                prev.map(s => s._id === data.staff._id ? data.staff : s)
            );
        });

        socket.on('staff:deleted', (data) => {
            setStaff(prev => prev.filter(s => s._id !== data.staffId));
        });

        return () => {
            socket.off('staff:created');
            socket.off('staff:updated');
            socket.off('staff:deleted');
        };
    }, [socket]);

    const fetchStaff = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/api/admin/staff`);
            setStaff(response.data.data);
        } catch (err) {
            setError('Failed to load staff');
        } finally {
            setLoading(false);
        }
    };

    const fetchServices = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/booking/services`);
            setServices(response.data.data);
        } catch (err) {
            console.error('Failed to load services');
        }
    };

    const filterStaff = () => {
        let filtered = [...staff];
        if (searchTerm) {
            filtered = filtered.filter(s =>
                s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (s.email && s.email.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }
        setFilteredStaff(filtered);
    };

    const handleOpenModal = (staffMember = null) => {
        const defaultSchedule = DAYS.map(day => ({
            day,
            isWorking: true,
            startTime: '09:00',
            endTime: '18:00'
        }));
        if (staffMember) {
            setEditingStaff(staffMember);
            setFormData({
                name: staffMember.name,
                email: staffMember.email || '',
                phone: staffMember.phone || '',
                avatar: staffMember.avatar || '',
                bio: staffMember.bio || '',

                // 👇 SỬA 1: Thêm ( || [] ) để nếu skills rỗng thì không lỗi
                skills: (staffMember.skills || []).map(s => s._id || s),

                // 👇 SỬA 2: Ưu tiên lấy 'workingHours' (tên mới), nếu không có thì lấy 'workSchedule' (tên cũ),
                // nếu không có cả 2 thì lấy lịch mặc định để không bị lỗi map khi render
                workSchedule: staffMember.workingHours || staffMember.workSchedule || defaultSchedule
            });
        } else {
            setEditingStaff(null);
            setFormData({
                name: '',
                email: '',
                phone: '',
                avatar: '',
                bio: '',
                skills: [],
                // Mặc định cho nhân viên mới
                workSchedule: defaultSchedule
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingStaff(null);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name) {
            setError('Name is required');
            return;
        }

        try {
            if (editingStaff) {
                await axios.patch(`${API_BASE_URL}/api/admin/staff/${editingStaff._id}`, formData);
            } else {
                await axios.post(`${API_BASE_URL}/api/admin/staff`, formData);
            }
            handleCloseModal();
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save staff');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this staff member?')) return;

        try {
            await axios.delete(`${API_BASE_URL}/api/admin/staff/${id}`);
        } catch (err) {
            setError('Failed to delete staff');
        }
    };

    const handleScheduleChange = (index, field, value) => {
        const newSchedule = [...formData.workSchedule];
        newSchedule[index][field] = value;
        setFormData({ ...formData, workSchedule: newSchedule });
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
                    <h2 className="text-2xl font-bold text-gray-800">Staff Management</h2>
                    <p className="text-gray-600">Manage your team members</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                >
                    <Plus className="w-5 h-5" />
                    <span>Add Staff</span>
                </button>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search staff..."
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
                {filteredStaff.map((member) => (
                    <div key={member._id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
                        <div className="flex items-start justify-between mb-4">
                            <img
                                src={member.avatar}
                                alt={member.name}
                                className="w-16 h-16 rounded-full object-cover"
                            />
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => handleOpenModal(member)}
                                    className="text-blue-600 hover:text-blue-700"
                                >
                                    <Edit className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => handleDelete(member._id)}
                                    className="text-red-600 hover:text-red-700"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <h3 className="text-lg font-bold text-gray-800 mb-2">{member.name}</h3>

                        {member.email && (
                            <p className="text-sm text-gray-600 flex items-center mb-1">
                                <Mail className="w-4 h-4 mr-2" />
                                {member.email}
                            </p>
                        )}

                        {member.phone && (
                            <p className="text-sm text-gray-600 flex items-center mb-3">
                                <Phone className="w-4 h-4 mr-2" />
                                {member.phone}
                            </p>
                        )}

                        {member.bio && (
                            <p className="text-sm text-gray-600 mb-3">{member.bio}</p>
                        )}

                        <div className="border-t pt-3">
                            <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center">
                                <Briefcase className="w-4 h-4 mr-1" />
                                Skills ({member.skills.length})
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {member.skills.map((skill) => (
                                    <span
                                        key={skill._id}
                                        className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded"
                                    >
                                        {skill.name}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className={`mt-3 text-xs ${member.isActive ? 'text-green-600' : 'text-red-600'}`}>
                            {member.isActive ? '● Active' : '● Inactive'}
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                            <h3 className="text-xl font-bold">
                                {editingStaff ? 'Edit Staff' : 'Add New Staff'}
                            </h3>
                            <button onClick={handleCloseModal}>
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full border rounded-lg px-4 py-2"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Email</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full border rounded-lg px-4 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Phone</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full border rounded-lg px-4 py-2"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Avatar URL</label>
                                <input
                                    type="url"
                                    value={formData.avatar}
                                    onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                                    className="w-full border rounded-lg px-4 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Bio</label>
                                <textarea
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    className="w-full border rounded-lg px-4 py-2"
                                    rows="3"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Skills</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {services.map((service) => (
                                        <label key={service._id} className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                checked={formData.skills.includes(service._id)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setFormData({ ...formData, skills: [...formData.skills, service._id] });
                                                    } else {
                                                        setFormData({
                                                            ...formData,
                                                            skills: formData.skills.filter(id => id !== service._id)
                                                        });
                                                    }
                                                }}
                                                className="rounded"
                                            />
                                            <span className="text-sm">{service.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Work Schedule</label>
                                <div className="space-y-2">
                                    {formData.workSchedule.map((schedule, index) => (
                                        <div key={schedule.day} className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                checked={schedule.isWorking}
                                                onChange={(e) => handleScheduleChange(index, 'isWorking', e.target.checked)}
                                                className="rounded"
                                            />
                                            <span className="w-24 text-sm">{schedule.day}</span>
                                            {schedule.isWorking && (
                                                <>
                                                    <input
                                                        type="time"
                                                        value={schedule.startTime}
                                                        onChange={(e) => handleScheduleChange(index, 'startTime', e.target.value)}
                                                        className="border rounded px-2 py-1 text-sm"
                                                    />
                                                    <span>-</span>
                                                    <input
                                                        type="time"
                                                        value={schedule.endTime}
                                                        onChange={(e) => handleScheduleChange(index, 'endTime', e.target.value)}
                                                        className="border rounded px-2 py-1 text-sm"
                                                    />
                                                </>
                                            )}
                                        </div>
                                    ))}
                                </div>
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
                                    {editingStaff ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StaffManager;