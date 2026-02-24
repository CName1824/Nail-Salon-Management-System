// frontend/src/components/LandingPage.jsx
import { useNavigate } from 'react-router-dom';
import {
    Sparkles,
    Heart,
    Star,
    Calendar,
    Clock,
    MapPin,
    Phone,
    Mail,
    Instagram,
    Facebook,
    ChevronRight
} from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();

    const services = [
        {
            name: 'Classic Manicure',
            price: '$25',
            duration: '45 min',
            image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400',
            description: 'Professional nail care and polish'
        },
        {
            name: 'Deluxe Pedicure',
            price: '$35',
            duration: '60 min',
            image: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=400',
            description: 'Relaxing foot spa treatment'
        },
        {
            name: 'Gel Nails',
            price: '$45',
            duration: '75 min',
            image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=400',
            description: 'Long-lasting gel polish'
        },
        {
            name: 'Nail Art',
            price: '$40',
            duration: '90 min',
            image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=400',
            description: 'Creative custom designs'
        }
    ];

    const reviews = [
        {
            name: 'Sarah Johnson',
            rating: 5,
            text: 'Best nail salon in town! The staff is so friendly and professional.',
            image: 'https://i.pravatar.cc/150?img=1'
        },
        {
            name: 'Emily Chen',
            rating: 5,
            text: 'I love coming here! My nails always look perfect and last for weeks.',
            image: 'https://i.pravatar.cc/150?img=5'
        },
        {
            name: 'Jessica Brown',
            rating: 5,
            text: 'Amazing service! The salon is so clean and the nail art is stunning.',
            image: 'https://i.pravatar.cc/150?img=9'
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
            {/* Header/Navbar */}
            <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-2">
                            <Sparkles className="w-8 h-8 text-pink-500" />
                            <span className="text-2xl font-bold text-gray-800">Nail Salon</span>
                        </div>
                        <div className="hidden md:flex items-center space-x-8">
                            <a href="#services" className="text-gray-600 hover:text-pink-500 transition">Services</a>
                            <a href="#gallery" className="text-gray-600 hover:text-pink-500 transition">Gallery</a>
                            <a href="#reviews" className="text-gray-600 hover:text-pink-500 transition">Reviews</a>
                            <a href="#contact" className="text-gray-600 hover:text-pink-500 transition">Contact</a>
                        </div>
                        <button
                            onClick={() => navigate('/booking')}
                            className="bg-gradient-to-r from-pink-400 to-pink-500 text-white px-6 py-2 rounded-full hover:from-pink-500 hover:to-pink-600 transition shadow-lg flex items-center space-x-2"
                        >
                            <Calendar className="w-4 h-4" />
                            <span>Book Now</span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative py-20 px-4 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-pink-100 to-purple-100 opacity-30"></div>
                <div className="max-w-7xl mx-auto relative">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <div className="inline-flex items-center space-x-2 bg-pink-100 px-4 py-2 rounded-full">
                                <Heart className="w-4 h-4 text-pink-500" />
                                <span className="text-pink-700 text-sm font-medium">Premium Nail Care</span>
                            </div>
                            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 leading-tight">
                                Your Beauty,
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-500"> Our Passion</span>
                            </h1>
                            <p className="text-xl text-gray-600">
                                Experience luxury nail care with our professional team.
                                We use only premium products to make your nails beautiful and healthy.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <button
                                    onClick={() => navigate('/booking')}
                                    className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-4 rounded-full text-lg font-semibold hover:shadow-xl transition-all transform hover:scale-105 flex items-center space-x-2"
                                >
                                    <Calendar className="w-5 h-5" />
                                    <span>Book Appointment</span>
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                                <button className="border-2 border-pink-300 text-pink-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-pink-50 transition">
                                    View Gallery
                                </button>
                            </div>
                            <div className="flex items-center space-x-8 pt-4">
                                <div>
                                    <p className="text-3xl font-bold text-gray-800">500+</p>
                                    <p className="text-gray-600">Happy Clients</p>
                                </div>
                                <div>
                                    <p className="text-3xl font-bold text-gray-800">5.0</p>
                                    <div className="flex items-center space-x-1">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative">
                            <div className="absolute -top-10 -right-10 w-72 h-72 bg-pink-200 rounded-full opacity-50 blur-3xl"></div>
                            <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-purple-200 rounded-full opacity-50 blur-3xl"></div>
                            <img
                                src="https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600"
                                alt="Nail care"
                                className="rounded-3xl shadow-2xl relative z-10"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Services Section */}
            <section id="services" className="py-20 px-4 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center space-x-2 bg-pink-100 px-4 py-2 rounded-full mb-4">
                            <Sparkles className="w-4 h-4 text-pink-500" />
                            <span className="text-pink-700 text-sm font-medium">Our Services</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
                            Premium Nail Services
                        </h2>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Choose from our wide range of professional nail care services
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {services.map((service, index) => (
                            <div
                                key={index}
                                className="group bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2"
                            >
                                <div className="relative overflow-hidden">
                                    <img
                                        src={service.image}
                                        alt={service.name}
                                        className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-300"
                                    />
                                    <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full shadow-lg">
                                        <span className="text-pink-600 font-bold">{service.price}</span>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">{service.name}</h3>
                                    <p className="text-gray-600 mb-4">{service.description}</p>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center text-gray-500 text-sm">
                                            <Clock className="w-4 h-4 mr-1" />
                                            <span>{service.duration}</span>
                                        </div>
                                        <button
                                            onClick={() => navigate('/booking')}
                                            className="text-pink-500 font-semibold hover:text-pink-600 transition flex items-center"
                                        >
                                            Book Now
                                            <ChevronRight className="w-4 h-4 ml-1" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="py-20 px-4 bg-gradient-to-r from-pink-100 to-purple-100">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
                            Why Choose Us?
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white rounded-2xl p-8 text-center shadow-xl">
                            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Sparkles className="w-8 h-8 text-pink-500" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Premium Products</h3>
                            <p className="text-gray-600">We use only high-quality, branded products for your nails</p>
                        </div>
                        <div className="bg-white rounded-2xl p-8 text-center shadow-xl">
                            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Heart className="w-8 h-8 text-pink-500" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Expert Team</h3>
                            <p className="text-gray-600">Our technicians are highly trained and experienced</p>
                        </div>
                        <div className="bg-white rounded-2xl p-8 text-center shadow-xl">
                            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Star className="w-8 h-8 text-pink-500" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Hygiene First</h3>
                            <p className="text-gray-600">We maintain strict hygiene and sterilization standards</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Reviews */}
            <section id="reviews" className="py-20 px-4 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
                            What Our Clients Say
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {reviews.map((review, index) => (
                            <div key={index} className="bg-pink-50 rounded-2xl p-8 shadow-lg">
                                <div className="flex items-center mb-4">
                                    {[...Array(review.rating)].map((_, i) => (
                                        <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                                    ))}
                                </div>
                                <p className="text-gray-700 mb-6 italic">"{review.text}"</p>
                                <div className="flex items-center">
                                    <img
                                        src={review.image}
                                        alt={review.name}
                                        className="w-12 h-12 rounded-full mr-4"
                                    />
                                    <div>
                                        <p className="font-bold text-gray-800">{review.name}</p>
                                        <p className="text-gray-600 text-sm">Verified Customer</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4 bg-gradient-to-r from-pink-500 to-purple-500">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                        Ready to Get Beautiful Nails?
                    </h2>
                    <p className="text-xl text-pink-100 mb-8">
                        Book your appointment now and experience the best nail care in town
                    </p>
                    <button
                        onClick={() => navigate('/booking')}
                        className="bg-white text-pink-600 px-8 py-4 rounded-full text-lg font-semibold hover:shadow-2xl transition-all transform hover:scale-105 inline-flex items-center space-x-2"
                    >
                        <Calendar className="w-5 h-5" />
                        <span>Book Now</span>
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </section>

            {/* Contact */}
            <section id="contact" className="py-20 px-4 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div>
                            <h2 className="text-4xl font-bold text-gray-800 mb-6">Get in Touch</h2>
                            <div className="space-y-4">
                                <div className="flex items-start space-x-4">
                                    <MapPin className="w-6 h-6 text-pink-500 mt-1" />
                                    <div>
                                        <p className="font-semibold text-gray-800">Address</p>
                                        <p className="text-gray-600">123 Beauty Street, City, State 12345</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-4">
                                    <Phone className="w-6 h-6 text-pink-500 mt-1" />
                                    <div>
                                        <p className="font-semibold text-gray-800">Phone</p>
                                        <p className="text-gray-600">(555) 123-4567</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-4">
                                    <Mail className="w-6 h-6 text-pink-500 mt-1" />
                                    <div>
                                        <p className="font-semibold text-gray-800">Email</p>
                                        <p className="text-gray-600">info@nailsalon.com</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-4">
                                    <Clock className="w-6 h-6 text-pink-500 mt-1" />
                                    <div>
                                        <p className="font-semibold text-gray-800">Hours</p>
                                        <p className="text-gray-600">Mon-Fri: 9AM - 7PM</p>
                                        <p className="text-gray-600">Sat: 10AM - 6PM</p>
                                        <p className="text-gray-600">Sun: Closed</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex space-x-4 mt-8">
                                <a href="#" className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center hover:bg-pink-200 transition">
                                    <Instagram className="w-6 h-6 text-pink-600" />
                                </a>
                                <a href="#" className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center hover:bg-pink-200 transition">
                                    <Facebook className="w-6 h-6 text-pink-600" />
                                </a>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-2xl p-8">
                            <h3 className="text-2xl font-bold text-gray-800 mb-6">Send us a Message</h3>
                            <form className="space-y-4">
                                <input
                                    type="text"
                                    placeholder="Your Name"
                                    className="w-full px-4 py-3 rounded-lg border border-pink-200 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                />
                                <input
                                    type="email"
                                    placeholder="Your Email"
                                    className="w-full px-4 py-3 rounded-lg border border-pink-200 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                />
                                <textarea
                                    placeholder="Your Message"
                                    rows="4"
                                    className="w-full px-4 py-3 rounded-lg border border-pink-200 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                ></textarea>
                                <button
                                    type="submit"
                                    className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition"
                                >
                                    Send Message
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-800 text-white py-8 px-4">
                <div className="max-w-7xl mx-auto text-center">
                    <div className="flex items-center justify-center space-x-2 mb-4">
                        <Sparkles className="w-6 h-6 text-pink-400" />
                        <span className="text-2xl font-bold">Nail Salon</span>
                    </div>
                    <p className="text-gray-400">© 2026 Nail Salon. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;