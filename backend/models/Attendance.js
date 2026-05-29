import mongoose from 'mongoose';
import { getDBMode } from '../config/db.js';
import { getCollection } from '../config/dbJsonStorage.js';

const attendanceSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  date: { type: String, required: true }, // Format YYYY-MM-DD
  status: { type: String, enum: ['present', 'absent', 'late'], required: true }
}, { timestamps: true });

const AttendanceMongoose = mongoose.model('Attendance', attendanceSchema);
const AttendanceJson = getCollection('attendance');

const Attendance = {
  find: (query = {}) => getDBMode() === 'mongodb' ? AttendanceMongoose.find(query) : AttendanceJson.find(query),
  findOne: (query = {}) => getDBMode() === 'mongodb' ? AttendanceMongoose.findOne(query) : AttendanceJson.findOne(query),
  findById: (id) => getDBMode() === 'mongodb' ? AttendanceMongoose.findById(id) : AttendanceJson.findById(id),
  create: (data) => getDBMode() === 'mongodb' ? AttendanceMongoose.create(data) : AttendanceJson.create(data),
  findByIdAndUpdate: (id, update, options) => getDBMode() === 'mongodb' ? AttendanceMongoose.findByIdAndUpdate(id, update, options) : AttendanceJson.findByIdAndUpdate(id, update, options),
  findByIdAndDelete: (id) => getDBMode() === 'mongodb' ? AttendanceMongoose.findByIdAndDelete(id) : AttendanceJson.findByIdAndDelete(id),
  deleteMany: (query = {}) => getDBMode() === 'mongodb' ? AttendanceMongoose.deleteMany(query) : AttendanceJson.deleteMany(query),
  countDocuments: (query = {}) => getDBMode() === 'mongodb' ? AttendanceMongoose.countDocuments(query) : AttendanceJson.countDocuments(query),
};

export default Attendance;
export { AttendanceMongoose };
