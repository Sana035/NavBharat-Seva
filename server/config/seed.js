import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Complaint } from '../models/Complaint.js';

// Pre-defined base64 strings or SVG tags representing seeded complaints images
const SEED_IMAGES = {
  pothole: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%232D3748"/><circle cx="150" cy="100" r="50" fill="%231A202C" stroke="%23E2E8F0" stroke-width="2"/><path d="M120 90 Q 150 120 180 90" stroke="%23E2E8F0" stroke-width="3" fill="none"/></svg>',
  light: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%231A202C"/><line x1="150" y1="20" x2="150" y2="180" stroke="%234A5568" stroke-width="6"/><circle cx="150" cy="50" r="20" fill="%23ECC94B" filter="blur(2px)"/><path d="M130 50 L170 50" stroke="%23E2E8F0" stroke-width="3"/></svg>',
  garbage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%232D3748"/><path d="M100 160 L120 100 L180 100 L200 160 Z" fill="%23718096"/><circle cx="120" cy="120" r="10" fill="%23E53E3E"/><circle cx="160" cy="140" r="15" fill="%234A5568"/><circle cx="180" cy="120" r="8" fill="%233182CE"/></svg>',
  water: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%232B6CB0"/><path d="M0 150 Q 75 100 150 150 T 300 150 L300 200 L0 200 Z" fill="%233182CE"/><circle cx="150" cy="80" r="12" fill="%2363B3ED" stroke="%23E2E8F0" stroke-width="2"/></svg>'
};

export const seedDatabase = async () => {
  try {
    // Check if users already exist
    const citizenCheck = await User.findOne({ email: 'citizen@navbharat.in' });
    if (citizenCheck) {
      console.log('🌱 Database already seeded. Skipping.');
      return;
    }

    console.log('🌱 Database is empty. Seeding demo profiles & complaints...');

    // Hash demo password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    // 1. Create Users
    const citizen = await User.create({
      name: 'Rajesh Kumar',
      email: 'citizen@navbharat.in',
      password: passwordHash,
      role: 'citizen'
    });

    const authority = await User.create({
      name: 'Inspector Sharma',
      email: 'authority@navbharat.in',
      password: passwordHash,
      role: 'authority'
    });

    const rwa = await User.create({
      name: 'President Gupta',
      email: 'rwa@navbharat.in',
      password: passwordHash,
      role: 'rwa'
    });

    // 2. Create Complaints
    const citizenId = citizen._id || citizen.id;

    // Complaint 1: Pothole
    await Complaint.create({
      title: 'Dangerous Deep Pothole on Connaught Circus Outer Ring',
      description: 'A deep pothole has formed right after the curve on the outer circle. It is highly hazardous for two-wheelers during night driving, forcing cars to swerve unpredictably.',
      image: SEED_IMAGES.pothole,
      category: 'Pothole',
      location: {
        lat: 28.6304,
        lng: 77.2177,
        address: 'Radial Road Number 4, Connaught Place, New Delhi, Delhi 110001'
      },
      severity: 'High',
      status: 'Pending',
      userId: citizenId,
      userName: citizen.name,
      history: [
        {
          status: 'Pending',
          note: 'Complaint submitted by citizen. AI flagged severity as High.',
          updatedBy: 'System'
        }
      ]
    });

    // Complaint 2: Street Light
    await Complaint.create({
      title: 'Inactive Street Light Poles Creating Black Spot',
      description: 'The street lights near Block C Park are completely out for 4 days. Seniors and kids are finding it difficult to walk in the evening, raising security concerns.',
      image: SEED_IMAGES.light,
      category: 'Broken Street Light',
      location: {
        lat: 28.5684,
        lng: 77.2064,
        address: 'C Block Lane, Hauz Khas, New Delhi, Delhi 110016'
      },
      severity: 'Medium',
      status: 'In Progress',
      userId: citizenId,
      userName: citizen.name,
      history: [
        {
          status: 'Pending',
          note: 'Complaint registered successfully.',
          updatedBy: 'System'
        },
        {
          status: 'In Progress',
          note: 'Work order #9283 assigned to electrical team. Spare bulb requisitioned.',
          updatedBy: authority.name
        }
      ]
    });

    // Complaint 3: Garbage
    await Complaint.create({
      title: 'Overflowing Municipal Dumpster and Plastic Accumulation',
      description: 'Public dustbin is overflowing. Stray dogs and cows are pulling garbage across the walkway, emitting an unbearable smell that spreads to local residential gates.',
      image: SEED_IMAGES.garbage,
      category: 'Garbage Accumulation',
      location: {
        lat: 28.6442,
        lng: 77.1224,
        address: 'Gate 2 Road, Rajouri Garden, New Delhi, Delhi 110027'
      },
      severity: 'High',
      status: 'Resolved',
      userId: citizenId,
      userName: citizen.name,
      history: [
        {
          status: 'Pending',
          note: 'Complaint submitted successfully.',
          updatedBy: 'System'
        },
        {
          status: 'In Progress',
          note: 'Sanitation truck dispatched to clear accumulated solid waste.',
          updatedBy: authority.name
        },
        {
          status: 'Resolved',
          note: 'Waste bin cleared completely and area sanitized with disinfectant powder.',
          updatedBy: authority.name
        }
      ]
    });

    // Complaint 4: Water leak
    await Complaint.create({
      title: 'Burst Water Main Pipe Causing Water logging',
      description: 'Clean drinking water is spraying from the ground, flooding the walking path and creating muddy craters. Thousands of liters of water are going down the storm drain.',
      image: SEED_IMAGES.water,
      category: 'Water Leakage',
      location: {
        lat: 28.6315,
        lng: 77.3712,
        address: 'Industrial Area Phase 2, Sector 62, Noida, Uttar Pradesh 201301'
      },
      severity: 'Medium',
      status: 'In Progress',
      userId: citizenId,
      userName: citizen.name,
      history: [
        {
          status: 'Pending',
          note: 'Complaint submitted successfully.',
          updatedBy: 'System'
        },
        {
          status: 'In Progress',
          note: 'Jal Board engineers have arrived on site and shut off local valves to patch the joint.',
          updatedBy: authority.name
        }
      ]
    });

    console.log('🌱 Database seeded successfully!');
  } catch (error) {
    console.error('🚨 Error seeding database:', error);
  }
};
