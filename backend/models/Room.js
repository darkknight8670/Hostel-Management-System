import mongoose from 'mongoose';
import { getDBMode } from '../config/db.js';
import { getCollection } from '../config/dbJsonStorage.js';

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  block: { type: String, required: true },
  floor: { type: Number, required: true },
  capacity: { type: Number, required: true },
  occupancy: { type: Number, default: 0 },
  students: [{ type: String }], // Array of Student User IDs
  price: { type: Number, required: true },
  status: { type: String, enum: ['available', 'full'], default: 'available' }
}, { timestamps: true });

const RoomMongoose = mongoose.model('Room', roomSchema);
const RoomJson = getCollection('rooms');

const Room = {
  find: (query = {}) => getDBMode() === 'mongodb' ? RoomMongoose.find(query) : RoomJson.find(query),
  findOne: (query = {}) => getDBMode() === 'mongodb' ? RoomMongoose.findOne(query) : RoomJson.findOne(query),
  findById: (id) => getDBMode() === 'mongodb' ? RoomMongoose.findById(id) : RoomJson.findById(id),
  create: (data) => getDBMode() === 'mongodb' ? RoomMongoose.create(data) : RoomJson.create(data),
  findByIdAndUpdate: (id, update, options) => getDBMode() === 'mongodb' ? RoomMongoose.findByIdAndUpdate(id, update, options) : RoomJson.findByIdAndUpdate(id, update, options),
  findByIdAndDelete: (id) => getDBMode() === 'mongodb' ? RoomMongoose.findByIdAndDelete(id) : RoomJson.findByIdAndDelete(id),
  deleteMany: (query = {}) => getDBMode() === 'mongodb' ? RoomMongoose.deleteMany(query) : RoomJson.deleteMany(query),
  countDocuments: (query = {}) => getDBMode() === 'mongodb' ? RoomMongoose.countDocuments(query) : RoomJson.countDocuments(query),
};

export default Room;
export { RoomMongoose };
