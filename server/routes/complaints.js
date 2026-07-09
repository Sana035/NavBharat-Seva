import express from 'express';
import { Complaint } from '../models/Complaint.js';
import { AIService } from '../services/aiService.js';
import { authMiddleware } from './auth.js';

const router = express.Router();

// Helper to calculate distance in km using Haversine formula
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; // Distance in km
  return d;
}

// POST /api/complaints/analyze
// Analyzes base64 image or filename to extract category, title, description, severity
router.post('/analyze', async (req, res) => {
  try {
    const { fileName, image } = req.body;
    if (!image) {
      return res.status(400).json({ message: 'Image data is required for analysis' });
    }
    const analysis = AIService.analyzeImage(fileName, image);
    res.json(analysis);
  } catch (error) {
    console.error('AI Analysis error:', error);
    res.status(500).json({ message: 'AI processing failed' });
  }
});

// POST /api/complaints/check-duplicate
// Check for similar issues within 500m of the given coordinates
router.post('/check-duplicate', async (req, res) => {
  try {
    const { category, lat, lng } = req.body;
    if (!lat || !lng) {
      return res.status(400).json({ message: 'Coordinates (lat, lng) are required' });
    }

    const allComplaints = await Complaint.find();
    
    // Filter by same category and within 0.5 km (500 meters)
    const similar = allComplaints.filter(c => {
      // Category matching
      if (category && c.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      
      // Calculate distance
      const distance = getDistance(lat, lng, c.location.lat, c.location.lng);
      return distance <= 0.5; // 500 meters
    });

    res.json(similar);
  } catch (error) {
    console.error('Duplicate checking error:', error);
    res.status(500).json({ message: 'Failed to verify nearby issues' });
  }
});

// POST /api/complaints
// Submits a new complaint
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, image, category, location, severity } = req.body;
    
    if (!title || !description || !image || !category || !location || !location.lat || !location.lng) {
      return res.status(400).json({ message: 'All complaint fields are required' });
    }

    const newComplaint = await Complaint.create({
      title,
      description,
      image,
      category,
      location,
      severity: severity || 'Medium',
      status: 'Pending',
      userId: req.user.id || req.user._id,
      userName: req.user.name
    });

    res.status(201).json(newComplaint);
  } catch (error) {
    console.error('Complaint submission error:', error);
    res.status(500).json({ message: 'Failed to submit complaint' });
  }
});

// GET /api/complaints
// Retrieve complaints with support for searching, category filtering, and status filtering
router.get('/', async (req, res) => {
  try {
    const { status, category, search, userId } = req.query;
    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (userId) query.userId = userId;

    let complaints = await Complaint.find(query);

    // Apply search string filtering locally for maximum reliability
    if (search) {
      const s = search.toLowerCase();
      complaints = complaints.filter(c => 
        c.title.toLowerCase().includes(s) || 
        c.description.toLowerCase().includes(s) ||
        (c.location && c.location.address && c.location.address.toLowerCase().includes(s))
      );
    }

    res.json(complaints);
  } catch (error) {
    console.error('Fetching complaints error:', error);
    res.status(500).json({ message: 'Failed to fetch complaints' });
  }
});

// GET /api/complaints/:id
// Get a single complaint's details
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.json(complaint);
  } catch (error) {
    console.error('Get complaint detail error:', error);
    res.status(500).json({ message: 'Failed to retrieve complaint details' });
  }
});

// PATCH /api/complaints/:id/status
// Transition complaint status (Pending -> In Progress -> Resolved)
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status, note } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const updateLog = {
      status,
      note: note || `Status updated to ${status}`,
      updatedBy: req.user.name
    };

    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        status,
        $push: { history: updateLog }
      },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    console.error('Update complaint status error:', error);
    res.status(500).json({ message: 'Failed to update status' });
  }
});

export default router;
