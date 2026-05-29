import mongoose from 'mongoose';
import { getDBMode } from '../config/db.js';
import { getCollection } from '../config/dbJsonStorage.js';

const notificationSchema = new mongoose.Schema({
  userId: { type: String, default: null }, // Null means broadcast to all
  title: { type: String, required: true },
  message: { type: String, required: true },
  readBy: [{ type: String }] // Array of User IDs who have read it
}, { timestamps: true });

const NotificationMongoose = mongoose.model('Notification', notificationSchema);
const NotificationJson = getCollection('notifications');

const Notification = {
  find: (query = {}) => getDBMode() === 'mongodb' ? NotificationMongoose.find(query) : NotificationJson.find(query),
  findOne: (query = {}) => getDBMode() === 'mongodb' ? NotificationMongoose.findOne(query) : NotificationJson.findOne(query),
  findById: (id) => getDBMode() === 'mongodb' ? NotificationMongoose.findById(id) : NotificationJson.findById(id),
  create: (data) => getDBMode() === 'mongodb' ? NotificationMongoose.create(data) : NotificationJson.create(data),
  findByIdAndUpdate: (id, update, options) => getDBMode() === 'mongodb' ? NotificationMongoose.findByIdAndUpdate(id, update, options) : NotificationJson.findByIdAndUpdate(id, update, options),
  findByIdAndDelete: (id) => getDBMode() === 'mongodb' ? NotificationMongoose.findByIdAndDelete(id) : NotificationJson.findByIdAndDelete(id),
  deleteMany: (query = {}) => getDBMode() === 'mongodb' ? NotificationMongoose.deleteMany(query) : NotificationJson.deleteMany(query),
  countDocuments: (query = {}) => getDBMode() === 'mongodb' ? NotificationMongoose.countDocuments(query) : NotificationJson.countDocuments(query),
};

export default Notification;
export { NotificationMongoose };
