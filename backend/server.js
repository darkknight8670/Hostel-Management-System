import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';

// Import Routes
import authRoutes from './routes/authRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import feeRoutes from './routes/feeRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

// Import Models for Seeding
import User from './models/User.js';
import Room from './models/Room.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes Mount
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check and db mode route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Database Seed Function
const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments({});
    if (userCount === 0) {
      console.log('Seeding database: creating default accounts...');
      
      const salt = await bcrypt.genSalt(10);
      const adminPassword = await bcrypt.hash('admin123', salt);
      const studentPassword = await bcrypt.hash('student123', salt);

      // Create Admin
      await User.create({
        name: 'Hostel Warden',
        email: 'admin@hostel.com',
        password: adminPassword,
        role: 'admin',
        phone: '9876543210',
        gender: 'Male',
        status: 'active',
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Warden'
      });

      // Create Student
      await User.create({
        name: 'John Doe',
        email: 'student@hostel.com',
        password: studentPassword,
        role: 'student',
        regNo: 'HST2026001',
        phone: '8765432109',
        gender: 'Male',
        emergencyContact: 'Jane Doe (9998887776)',
        roomAllocated: null,
        status: 'active',
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=John'
      });

      console.log('----------------------------------------------------');
      console.log('SEED ACCOUNTS CREATED SUCCESSFUL:');
      console.log('Admin Access:   admin@hostel.com  / admin123');
      console.log('Student Access: student@hostel.com / student123');
      console.log('----------------------------------------------------');
    }

    const roomCount = await Room.countDocuments({});
    if (roomCount === 0) {
      console.log('Seeding database: creating default rooms...');
      const defaultRooms = [
        { roomNumber: '101', block: 'A', floor: 1, capacity: 2, price: 5000, occupancy: 0, students: [], status: 'available' },
        { roomNumber: '102', block: 'A', floor: 1, capacity: 4, price: 3500, occupancy: 0, students: [], status: 'available' },
        { roomNumber: '201', block: 'B', floor: 2, capacity: 2, price: 5500, occupancy: 0, students: [], status: 'available' },
        { roomNumber: '202', block: 'B', floor: 2, capacity: 1, price: 8000, occupancy: 0, students: [], status: 'available' },
        { roomNumber: '301', block: 'C', floor: 3, capacity: 3, price: 4200, occupancy: 0, students: [], status: 'available' }
      ];

      for (const r of defaultRooms) {
        await Room.create(r);
      }
      console.log('Default rooms seeded successfully!');
    }
  } catch (error) {
    console.error('Error during database seeding:', error);
  }
};

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await seedDatabase();
  
  app.listen(PORT, () => {
    console.log(`Hostel Management API server running on port ${PORT}`);
  });
};

startServer();
