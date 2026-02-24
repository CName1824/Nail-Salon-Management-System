// backend/scripts/seedData.js
const mongoose = require('mongoose');
const Service = require('../models/Service');
const Staff = require('../models/Staff');
require('dotenv').config();

const services = [
    {
        name: 'Manicure',
        price: 25,
        duration: 60,
        imageURL: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400'
    },
    {
        name: 'Pedicure',
        price: 35,
        duration: 90,
        imageURL: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=400'
    },
    {
        name: 'Gel Nails',
        price: 45,
        duration: 75,
        imageURL: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=400'
    },
    {
        name: 'Acrylic Nails',
        price: 50,
        duration: 120,
        imageURL: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=400'
    }
];

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nailsalon');
        console.log('✅ MongoDB Connected');

        // Clear existing data
        await Service.deleteMany({});
        await Staff.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create services
        const createdServices = await Service.insertMany(services);
        console.log(`✅ Created ${createdServices.length} services`);

        // Create staff
        const staff = [
        
            {
                name: 'Jennifer',
                email: 'jennifer@nailsalon.com',
                phone: '555-0101',
                avatar: 'https://i.pravatar.cc/150?img=1',
                bio: 'Expert in nail art with 5 years experience',
                skills: createdServices.map(s => s._id),
                workingHours: [
                    { day: 'Monday', isWorking: true, startTime: '09:00', endTime: '18:00' },
                    { day: 'Tuesday', isWorking: true, startTime: '09:00', endTime: '18:00' },
                    { day: 'Wednesday', isWorking: true, startTime: '09:00', endTime: '18:00' },
                    { day: 'Thursday', isWorking: true, startTime: '09:00', endTime: '18:00' },
                    { day: 'Friday', isWorking: true, startTime: '09:00', endTime: '18:00' },
                    { day: 'Saturday', isWorking: true, startTime: '10:00', endTime: '16:00' },
                    { day: 'Sunday', isWorking: false, startTime: '09:00', endTime: '18:00' }
                ]
            },
            {
                name: 'Emma',
                email: 'emma@nailsalon.com',
                phone: '555-0102',
                avatar: 'https://i.pravatar.cc/150?img=5',
                bio: 'Specialist in gel and acrylic nails',
                skills: createdServices.map(s => s._id),
                workingHours: [
                    { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '19:00' },
                    { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '19:00' },
                    { day: 'Wednesday', isWorking: true, startTime: '10:00', endTime: '19:00' },
                    { day: 'Thursday', isWorking: true, startTime: '10:00', endTime: '19:00' },
                    { day: 'Friday', isWorking: true, startTime: '10:00', endTime: '19:00' },
                    { day: 'Saturday', isWorking: true, startTime: '09:00', endTime: '17:00' },
                    { day: 'Sunday', isWorking: false, startTime: '10:00', endTime: '19:00' }
                ]
            },
            {
                name: "Võ Công Danh",
                email: "danh@gmail.com",
                role: "staff",
                avatar: "https://i.pravatar.cc/150?img=1",

                workingHours: [
                    { day: "Monday", startTime: "09:00", endTime: "18:00", isWorking: true },
                    { day: "Tuesday", startTime: "09:00", endTime: "18:00", isWorking: true },
                    { day: "Wednesday", startTime: "09:00", endTime: "18:00", isWorking: true },
                    { day: "Thursday", startTime: "09:00", endTime: "18:00", isWorking: true },
                    { day: "Friday", startTime: "09:00", endTime: "18:00", isWorking: true },
                    { day: "Saturday", startTime: "09:00", endTime: "17:00", isWorking: true },
                    { day: "Sunday", startTime: "00:00", endTime: "00:00", isWorking: false }
                ]
            }
        ];

        const createdStaff = await Staff.insertMany(staff);
        console.log(`✅ Created ${createdStaff.length} staff members`);

        console.log('\n🎉 Seed data completed successfully!');
        console.log('\n📊 Summary:');
        console.log(`   Services: ${createdServices.length}`);
        console.log(`   Staff: ${createdStaff.length}`);
        console.log('\n✅ You can now use the booking system!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding data:', error);
        process.exit(1);
    }
};

seedData();