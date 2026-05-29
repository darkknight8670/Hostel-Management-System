import mongoose from 'mongoose';

let isMongooseConnected = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hostel';
  console.log('Attempting to connect to MongoDB...');
  
  try {
    // Set a strict connection timeout of 2.5 seconds to avoid hanging the app launch
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2500,
    });
    isMongooseConnected = true;
    console.log('MongoDB Connected Successfully! Running in standard MERN Database Mode.');
  } catch (error) {
    isMongooseConnected = false;
    console.warn('----------------------------------------------------------------------');
    console.warn(`WARNING: Failed to connect to MongoDB at: ${mongoURI}`);
    console.warn('FAILING OVER: Switching to Local JSON Storage DB Mode automatically.');
    console.warn('All data will be safely stored in the backend/.data/ folder as JSON.');
    console.warn('----------------------------------------------------------------------');
  }
};

export const getDBMode = () => {
  return isMongooseConnected ? 'mongodb' : 'json';
};
