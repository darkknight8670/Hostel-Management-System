import mongoose from 'mongoose';
import { getDBMode } from '../config/db.js';
import { getCollection } from '../config/dbJsonStorage.js';

const feeSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  amount: { type: Number, required: true },
  billingMonth: { type: String, required: true },
  dueDate: { type: String, required: true },
  status: { type: String, enum: ['paid', 'pending'], default: 'pending' },
  transactionId: { type: String },
  paymentDate: { type: String },
  paymentMethod: { type: String }
}, { timestamps: true });

const FeeMongoose = mongoose.model('Fee', feeSchema);
const FeeJson = getCollection('fees');

const Fee = {
  find: (query = {}) => getDBMode() === 'mongodb' ? FeeMongoose.find(query) : FeeJson.find(query),
  findOne: (query = {}) => getDBMode() === 'mongodb' ? FeeMongoose.findOne(query) : FeeJson.findOne(query),
  findById: (id) => getDBMode() === 'mongodb' ? FeeMongoose.findById(id) : FeeJson.findById(id),
  create: (data) => getDBMode() === 'mongodb' ? FeeMongoose.create(data) : FeeJson.create(data),
  findByIdAndUpdate: (id, update, options) => getDBMode() === 'mongodb' ? FeeMongoose.findByIdAndUpdate(id, update, options) : FeeJson.findByIdAndUpdate(id, update, options),
  findByIdAndDelete: (id) => getDBMode() === 'mongodb' ? FeeMongoose.findByIdAndDelete(id) : FeeJson.findByIdAndDelete(id),
  deleteMany: (query = {}) => getDBMode() === 'mongodb' ? FeeMongoose.deleteMany(query) : FeeJson.deleteMany(query),
  countDocuments: (query = {}) => getDBMode() === 'mongodb' ? FeeMongoose.countDocuments(query) : FeeJson.countDocuments(query),
};

export default Fee;
export { FeeMongoose };
