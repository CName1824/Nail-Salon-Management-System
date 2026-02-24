// frontend/src/components/BookingWizard.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
    ChevronRight,
    ChevronLeft,
    CheckCircle,
    Clock,
    DollarSign,
    User,
    Calendar,
    Phone,
    Mail,
    Loader
} from 'lucide-react';

// Normalize API base: remove trailing `/api` if present
const rawBase = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const API_BASE_URL = rawBase.replace(/\/?api\/?$/i, '').replace(/\/$/, '');

const BookingWizard = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    // Form data
    const [formData, setFormData] = useState({
        serviceId: '',
        staffId: '',
        date: '',
        startTime: '',
        customerName: '',
        phone: '',
        email: '',
        notes: ''
    });

    // Fetched data
    const [services, setServices] = useState([]);
    const [staff, setStaff] = useState([]);
    const [selectedService, setSelectedService] = useState(null);
    const [selectedStaff, setSelectedStaff] = useState(null);

    // Available time slots
    const [availableSlots, setAvailableSlots] = useState([]);

    // Step 1: Fetch services on mount
    useEffect(() => {
        fetchServices();
    }, []);

    // Step 2: Fetch staff when service is selected
    useEffect(() => {
        if (formData.serviceId) {
            fetchStaffByService(formData.serviceId);
        }
    }, [formData.serviceId]);

    // Step 3: Generate time slots when staff and date are selected
    useEffect(() => {
        if (formData.staffId && formData.date) {
            generateTimeSlots();
        }
    }, [formData.staffId, formData.date]);

    const fetchServices = async () => {
        try {
            setLoading(true);
            // use public booking endpoint
            const response = await axios.get(`${API_BASE_URL}/api/booking/services`);
            setServices(response.data.data);
            setError('');
        } catch (err) {
            setError('Failed to load services. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStaffByService = async (serviceId) => {
        try {
            setLoading(true);
            // use public booking endpoint
            const response = await axios.get(`${API_BASE_URL}/api/booking/staff?serviceId=${serviceId}`);
            setStaff(response.data.data);
            setError('');
        } catch (err) {
            setError('Failed to load staff. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const generateTimeSlots = () => {
        const selectedDate = new Date(formData.date);
        const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });

        const staffMember = staff.find(s => s._id === formData.staffId);
        if (!staffMember) return;

        // support both `workSchedule` (older seed) and `workingHours` (model)
        let daySchedule = (staffMember.workSchedule && staffMember.workSchedule.find(d => d.day === dayName))
            || (staffMember.workingHours && staffMember.workingHours.find(d => d.day === dayName));

        // If no schedule provided, assume default working hours
        if (!daySchedule) {
            daySchedule = { isWorking: true, startTime: '09:00', endTime: '18:00' };
        }

        if (!daySchedule.isWorking) {
            setAvailableSlots([]);
            setError(`Staff member does not work on ${dayName}`);
            return;
        }

        // Generate 30-minute time slots
        const slots = [];
        const startTimeStr = daySchedule.startTime || '09:00';
        const endTimeStr = daySchedule.endTime || '18:00';
        const [startHour, startMin] = startTimeStr.split(':').map(Number);
        const [endHour, endMin] = endTimeStr.split(':').map(Number);

        let currentTime = startHour * 60 + startMin;
        const endTime = endHour * 60 + endMin;

        while (currentTime < endTime) {
            const hours = Math.floor(currentTime / 60);
            const minutes = currentTime % 60;
            const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
            slots.push(timeString);
            currentTime += 30;
        }

        setAvailableSlots(slots);
        setError('');
    };

    const handleServiceSelect = (service) => {
        setSelectedService(service);
        setFormData({ ...formData, serviceId: service._id, staffId: '', date: '', startTime: '' });
        setSelectedStaff(null);
    };

    const handleStaffSelect = (staffMember) => {
        setSelectedStaff(staffMember);
        setFormData({ ...formData, staffId: staffMember._id, date: '', startTime: '' });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleNext = () => {
        setError('');

        if (currentStep === 1 && !formData.serviceId) {
            setError('Please select a service');
            return;
        }
        if (currentStep === 2 && !formData.staffId) {
            setError('Please select a staff member');
            return;
        }
        if (currentStep === 3 && (!formData.date || !formData.startTime)) {
            setError('Please select date and time');
            return;
        }

        setCurrentStep(currentStep + 1);
    };

    const handleBack = () => {
        setError('');
        setCurrentStep(currentStep - 1);
    };

    // frontend/src/components/BookingWizard.jsx
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.customerName || !formData.phone) {
            setError('Please fill in all required fields');
            return;
        }

        try {
            setLoading(true);
            setError('');

            // ✅ HARDCODE URL đầy đủ
            console.log('📤 Submitting booking to:', 'http://localhost:5000/api/booking/book');
            console.log('📦 Form data:', formData);

            const response = await axios.post('http://localhost:5000/api/booking/book', formData);

            console.log('✅ Booking success:', response.data);
            setSuccess(true);
        } catch (err) {
            console.error('❌ Booking error:', err);
            console.error('❌ Error response:', err.response);
            setError(err.response?.data?.message || 'Booking failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const resetWizard = () => {
        setFormData({
            serviceId: '',
            staffId: '',
            date: '',
            startTime: '',
            customerName: '',
            phone: '',
            email: '',
            notes: ''
        });
        setCurrentStep(1);
        setSuccess(false);
        setError('');
        setSelectedService(null);
        setSelectedStaff(null);
    };

    if (success) {
        return (
            <div className="max-w-2xl mx-auto p-6">
                <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Booking Confirmed!</h2>
                    <p className="text-gray-600 mb-6">
                        Your appointment has been successfully booked. We'll send you a confirmation shortly.
                    </p>
                    <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                        <p className="text-sm text-gray-600 mb-1"><strong>Service:</strong> {selectedService?.name}</p>
                        <p className="text-sm text-gray-600 mb-1"><strong>Staff:</strong> {selectedStaff?.name}</p>
                        <p className="text-sm text-gray-600 mb-1"><strong>Date:</strong> {new Date(formData.date).toLocaleDateString()}</p>
                        <p className="text-sm text-gray-600"><strong>Time:</strong> {formData.startTime}</p>
                    </div>
                    <button
                        onClick={resetWizard}
                        className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
                    >
                        Book Another Appointment
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                {/* Progress Bar */}
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6">
                    <h1 className="text-2xl font-bold text-white mb-4">Book Your Appointment</h1>
                    <div className="flex justify-between items-center">
                        {[1, 2, 3, 4].map((step) => (
                            <div key={step} className="flex items-center">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${currentStep >= step ? 'bg-white text-purple-600' : 'bg-purple-400 text-white'
                                    }`}>
                                    {step}
                                </div>
                                {step < 4 && (
                                    <div className={`w-16 h-1 mx-2 ${currentStep > step ? 'bg-white' : 'bg-purple-400'
                                        }`} />
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-2 text-white text-sm">
                        <span>Service</span>
                        <span>Staff</span>
                        <span>Date & Time</span>
                        <span>Confirm</span>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 m-6">
                        <p className="text-red-700">{error}</p>
                    </div>
                )}

                {/* Step Content */}
                <div className="p-6 min-h-96">
                    {/* STEP 1: Select Service */}
                    {currentStep === 1 && (
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Select a Service</h2>
                            {loading ? (
                                <div className="flex justify-center items-center py-12">
                                    <Loader className="w-8 h-8 animate-spin text-purple-600" />
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {services.map((service) => (
                                        <div
                                            key={service._id}
                                            onClick={() => handleServiceSelect(service)}
                                            className={`border-2 rounded-lg p-4 cursor-pointer transition hover:shadow-lg ${formData.serviceId === service._id
                                                    ? 'border-purple-600 bg-purple-50'
                                                    : 'border-gray-200 hover:border-purple-300'
                                                }`}
                                        >
                                            <img
                                                src={service.imageURL}
                                                alt={service.name}
                                                className="w-full h-40 object-cover rounded-md mb-3"
                                            />
                                            <h3 className="font-bold text-lg text-gray-800 mb-2">{service.name}</h3>
                                            <div className="flex justify-between items-center text-sm text-gray-600">
                                                <span className="flex items-center">
                                                    <DollarSign className="w-4 h-4 mr-1" />
                                                    ${service.price.toFixed(2)}
                                                </span>
                                                <span className="flex items-center">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    {service.duration} min
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* STEP 2: Select Staff */}
                    {currentStep === 2 && (
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Select Your Technician</h2>
                            {loading ? (
                                <div className="flex justify-center items-center py-12">
                                    <Loader className="w-8 h-8 animate-spin text-purple-600" />
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {staff.map((member) => (
                                        <div
                                            key={member._id}
                                            onClick={() => handleStaffSelect(member)}
                                            className={`border-2 rounded-lg p-4 cursor-pointer transition hover:shadow-lg ${formData.staffId === member._id
                                                    ? 'border-purple-600 bg-purple-50'
                                                    : 'border-gray-200 hover:border-purple-300'
                                                }`}
                                        >
                                            <img
                                                src={member.avatar}
                                                alt={member.name}
                                                className="w-24 h-24 rounded-full mx-auto mb-3 object-cover"
                                            />
                                            <h3 className="font-bold text-center text-gray-800 mb-1">{member.name}</h3>
                                            {member.bio && (
                                                <p className="text-xs text-gray-600 text-center">{member.bio}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* STEP 3: Select Date & Time */}
                    {currentStep === 3 && (
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Choose Date & Time</h2>
                            <div className="max-w-md mx-auto space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                        <Calendar className="w-4 h-4 mr-2" />
                                        Select Date
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleInputChange}
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                                    />
                                </div>

                                {formData.date && availableSlots.length > 0 && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                            <Clock className="w-4 h-4 mr-2" />
                                            Select Time
                                        </label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {availableSlots.map((slot) => (
                                                <button
                                                    key={slot}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, startTime: slot })}
                                                    className={`py-2 px-3 rounded-lg text-sm font-medium transition ${formData.startTime === slot
                                                            ? 'bg-purple-600 text-white'
                                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    {slot}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* STEP 4: Customer Info & Confirm */}
                    {currentStep === 4 && (
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Your Information</h2>
                            <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                        <User className="w-4 h-4 mr-2" />
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="customerName"
                                        value={formData.customerName}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                                        placeholder="John Doe"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                        <Phone className="w-4 h-4 mr-2" />
                                        Phone Number *
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                                        placeholder="555-0123"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                                        <Mail className="w-4 h-4 mr-2" />
                                        Email (Optional)
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                                        placeholder="john@example.com"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Special Requests (Optional)
                                    </label>
                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleInputChange}
                                        rows="3"
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                                        placeholder="Any special requests or preferences..."
                                    />
                                </div>

                                {/* Booking Summary */}
                                <div className="bg-gray-50 rounded-lg p-4 mt-6">
                                    <h3 className="font-bold text-gray-800 mb-2">Booking Summary</h3>
                                    <div className="space-y-1 text-sm text-gray-600">
                                        <p><strong>Service:</strong> {selectedService?.name}</p>
                                        <p><strong>Staff:</strong> {selectedStaff?.name}</p>
                                        <p><strong>Date:</strong> {new Date(formData.date).toLocaleDateString('en-US', {
                                            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                                        })}</p>
                                        <p><strong>Time:</strong> {formData.startTime}</p>
                                        <p><strong>Duration:</strong> {selectedService?.duration} minutes</p>
                                        <p className="text-lg font-bold text-purple-600 mt-2">
                                            <strong>Total:</strong> ${selectedService?.price.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            </form>
                        </div>
                    )}
                </div>

                {/* Navigation Buttons */}
                <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t">
                    <button
                        onClick={handleBack}
                        disabled={currentStep === 1}
                        className={`flex items-center px-4 py-2 rounded-lg transition ${currentStep === 1
                                ? 'text-gray-400 cursor-not-allowed'
                                : 'text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        <ChevronLeft className="w-5 h-5 mr-1" />
                        Back
                    </button>

                    {currentStep < 4 ? (
                        <button
                            onClick={handleNext}
                            className="flex items-center bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
                        >
                            Next
                            <ChevronRight className="w-5 h-5 ml-1" />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="flex items-center bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition disabled:bg-gray-400"
                        >
                            {loading ? (
                                <>
                                    <Loader className="w-5 h-5 mr-2 animate-spin" />
                                    Booking...
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="w-5 h-5 mr-2" />
                                    Confirm Booking
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookingWizard;