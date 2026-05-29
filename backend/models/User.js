import mongoose from 'mongoose';
import { getDBMode } from '../config/db.js';
import { getCollection } from '../config/dbJsonStorage.js';

// 1. Define Mongoose schema & model
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'student'], default: 'student' },
  regNo: { type: String },
  phone: { type: String },
  gender: { type: String },
  emergencyContact: { type: String },
  roomAllocated: { type: String, default: null }, // Room ID or roomNumber
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  avatar: { type: String }
}, { timestamps: true });

const UserMongoose = mongoose.model('User', userSchema);

// 2. Define JSON model wrapper
const UserJson = getCollection('users');

// 3. Export unified interface
const User = {
  find: (query = {}) => getDBMode() === 'mongodb' ? UserMongoose.find(query) : UserJson.find(query),
  findOne: (query = {}) => getDBMode() === 'mongodb' ? UserMongoose.findOne(query) : UserJson.findOne(query),
  findById: (id) => getDBMode() === 'mongodb' ? UserMongoose.findById(id) : UserJson.findById(id),
  create: (data) => getDBMode() === 'mongodb' ? UserMongoose.create(data) : UserJson.create(data),
  findByIdAndUpdate: (id, update, options) => getDBMode() === 'mongodb' ? UserMongoose.findByIdAndUpdate(id, update, options) : UserJson.findByIdAndUpdate(id, update, options),
  findByIdAndDelete: (id) => getDBMode() === 'mongodb' ? UserMongoose.findByIdAndDelete(id) : UserJson.findByIdAndDelete(id),
  deleteMany: (query = {}) => getDBMode() === 'mongodb' ? UserMongoose.deleteMany(query) : UserJson.deleteMany(query),
  countDocuments: (query = {}) => getDBMode() === 'mongodb' ? UserMongoose.countDocuments(query) : UserJson.countDocuments(query),
};

export default User;
export { UserMongoose };
