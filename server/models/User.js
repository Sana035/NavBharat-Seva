import mongoose from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { isMongo } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '../data/users.json');

// --- MongoDB / Mongoose Setup ---
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['citizen', 'authority', 'rwa'], default: 'citizen' },
  createdAt: { type: Date, default: Date.now }
});

const MongoUser = mongoose.models.User || mongoose.model('User', UserSchema);

// --- JSON Database Fallback Helpers ---
async function readUsers() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

async function writeUsers(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// --- Unified User Interface ---
export class User {
  static async findOne(query) {
    if (isMongo()) {
      return await MongoUser.findOne(query).lean();
    }
    const users = await readUsers();
    return users.find(u => {
      for (const key in query) {
        if (u[key] !== query[key]) return false;
      }
      return true;
    }) || null;
  }

  static async findById(id) {
    if (isMongo()) {
      return await MongoUser.findById(id).lean();
    }
    const users = await readUsers();
    return users.find(u => u._id === id) || null;
  }

  static async create(fields) {
    if (isMongo()) {
      const user = new MongoUser(fields);
      const saved = await user.save();
      return saved.toObject();
    }
    const users = await readUsers();
    const newUser = {
      _id: crypto.randomUUID(),
      ...fields,
      role: fields.role || 'citizen',
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    await writeUsers(users);
    return newUser;
  }
}
