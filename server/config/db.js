import fs from 'fs/promises';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../data');

// Ensure local data storage directory exists
try {
  await fs.mkdir(DATA_DIR, { recursive: true });
} catch (err) {
  // Already exists or other non-fatal error
}

let isMongoConnected = false;

export const connectDB = async () => {
  if (process.env.MONGO_URI) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('💚 MongoDB Connected successfully!');
      isMongoConnected = true;
      return true;
    } catch (error) {
      console.error('💔 MongoDB connection failed. Falling back to Local JSON database:', error.message);
    }
  } else {
    console.log('ℹ️ No MONGO_URI provided in environment. Initializing Local JSON database fallback.');
  }
  isMongoConnected = false;
  return false;
};

export const isMongo = () => isMongoConnected;
