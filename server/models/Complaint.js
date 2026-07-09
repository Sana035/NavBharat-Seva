import mongoose from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { isMongo } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '../data/complaints.json');

// --- MongoDB / Mongoose Setup ---
const ComplaintSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true }, // Base64 encoding or mockup image URL
  category: { type: String, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String }
  },
  severity: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
  userId: { type: String, required: true },
  userName: { type: String },
  createdAt: { type: Date, default: Date.now },
  history: [{
    status: { type: String },
    note: { type: String },
    updatedAt: { type: Date, default: Date.now },
    updatedBy: { type: String }
  }]
});

const MongoComplaint = mongoose.models.Complaint || mongoose.model('Complaint', ComplaintSchema);

// --- JSON Database Fallback Helpers ---
async function readComplaints() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

async function writeComplaints(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// --- Unified Complaint Interface ---
export class Complaint {
  static async find(query = {}) {
    if (isMongo()) {
      return await MongoComplaint.find(query).sort({ createdAt: -1 }).lean();
    }
    const complaints = await readComplaints();
    // Simple filter support
    let filtered = complaints.filter(c => {
      for (const key in query) {
        if (query[key] && typeof query[key] === 'object') {
          // e.g. location sub-properties if needed, or skip complex queries
          continue;
        }
        if (c[key] !== query[key]) return false;
      }
      return true;
    });
    // Sort by createdAt desc
    return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  static async findById(id) {
    if (isMongo()) {
      return await MongoComplaint.findById(id).lean();
    }
    const complaints = await readComplaints();
    return complaints.find(c => c._id === id) || null;
  }

  static async create(fields) {
    if (isMongo()) {
      const complaint = new MongoComplaint({
        ...fields,
        history: fields.history || [{ status: 'Pending', note: 'Complaint submitted successfully.', updatedBy: fields.userName || 'System' }]
      });
      const saved = await complaint.save();
      return saved.toObject();
    }
    const complaints = await readComplaints();
    const newComplaint = {
      _id: crypto.randomUUID(),
      ...fields,
      status: fields.status || 'Pending',
      createdAt: new Date().toISOString(),
      history: fields.history || [{
        status: 'Pending',
        note: 'Complaint submitted successfully.',
        updatedAt: new Date().toISOString(),
        updatedBy: fields.userName || 'System'
      }]
    };
    complaints.push(newComplaint);
    await writeComplaints(complaints);
    return newComplaint;
  }

  static async findByIdAndUpdate(id, updateFields, options = {}) {
    if (isMongo()) {
      return await MongoComplaint.findByIdAndUpdate(id, updateFields, { new: true, ...options }).lean();
    }
    const complaints = await readComplaints();
    const index = complaints.findIndex(c => c._id === id);
    if (index === -1) return null;

    // Handle updates, including array push or direct object merging
    const current = complaints[index];
    
    // Simple update logic for simulation (handles history push and direct keys)
    let updated = { ...current };
    
    for (const key in updateFields) {
      if (key === '$push' && updateFields.$push.history) {
        updated.history = [...(updated.history || []), {
          ...updateFields.$push.history,
          updatedAt: new Date().toISOString()
        }];
      } else {
        updated[key] = updateFields[key];
      }
    }

    complaints[index] = updated;
    await writeComplaints(complaints);
    return updated;
  }
}
