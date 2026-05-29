import mongoose from 'mongoose';
import { getDBMode } from '../config/db.js';
import { getCollection } from '../config/dbJsonStorage.js';

const complaintSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['pending', 'in-progress', 'resolved'], default: 'pending' },
  adminComment: { type: String, default: '' }
}, { timestamps: true });

const ComplaintMongoose = mongoose.model('Complaint', complaintSchema);
const ComplaintJson = getCollection('complaints');

const Complaint = {
  find: (query = {}) => getDBMode() === 'mongodb' ? ComplaintMongoose.find(query) : ComplaintJson.find(query),
  findOne: (query = {}) => getDBMode() === 'mongodb' ? ComplaintMongoose.findOne(query) : ComplaintJson.findOne(query),
  findById: (id) => getDBMode() === 'mongodb' ? ComplaintMongoose.findById(id) : ComplaintJson.findById(id),
  create: (data) => getDBMode() === 'mongodb' ? ComplaintMongoose.create(data) : ComplaintJson.create(data),
  findByIdAndUpdate: (id, update, options) => getDBMode() === 'mongodb' ? ComplaintMongoose.findByIdAndUpdate(id, update, options) : ComplaintJson.findByIdAndUpdate(id, update, options),
  findByIdAndDelete: (id) => getDBMode() === 'mongodb' ? ComplaintMongoose.findByIdAndDelete(id) : ComplaintJson.findByIdAndDelete(id),
  deleteMany: (query = {}) => getDBMode() === 'mongodb' ? ComplaintMongoose.deleteMany(query) : ComplaintJson.deleteMany(query),
  countDocuments: (query = {}) => getDBMode() === 'mongodb' ? ComplaintMongoose.countDocuments(query) : ComplaintJson.countDocuments(query),
};

export default Complaint;
export { ComplaintMongoose };
