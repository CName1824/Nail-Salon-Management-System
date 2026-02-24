// backend/scripts/createAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin'); // Import đúng Model Admin xịn

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nailsalon');
        console.log('✅ Đã kết nối MongoDB');

        const email = "admin@gmail.com";
        const password = "admin123"; // Mật khẩu thô (Plain text)

        // 1. Kiểm tra tồn tại
        let admin = await Admin.findOne({ email });

        if (admin) {
            console.log('⚠️ Admin đã tồn tại. Đang cập nhật mật khẩu...');
            // Gán mật khẩu thô, Mongoose sẽ tự động mã hóa nhờ pre('save')
            admin.password = password;
            admin.isActive = true;
            await admin.save();
            console.log('🔁 Đã cập nhật xong!');
        } else {
            console.log('✨ Đang tạo Admin mới...');
            admin = new Admin({
                name: "Super Admin",
                email: email,
                password: password, // Gửi pass thô
                role: "superadmin",
                isActive: true
            });
            await admin.save();
            console.log('🎉 Đã tạo mới thành công!');
        }

        console.log('---------------------------------');
        console.log('📧 Email:', email);
        console.log('🔑 Pass: ', password);
        console.log('---------------------------------');

        process.exit();

    } catch (error) {
        console.error('❌ Lỗi:', error);
        process.exit(1);
    }
};

createAdmin();