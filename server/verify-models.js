import { connectDB, isMongo } from './config/db.js';
import { seedDatabase } from './config/seed.js';
import { User } from './models/User.js';
import { Complaint } from './models/Complaint.js';
import { AIService } from './services/aiService.js';
import bcrypt from 'bcryptjs';

async function runTests() {
  console.log('🧪 Starting isolation tests for NavBharat Seva models and services...\n');
  
  // 1. Initialize Connection
  console.log('--- DB connection setup ---');
  await connectDB();
  await seedDatabase();
  console.log(`Database engine is: ${isMongo() ? 'MongoDB' : 'Local JSON Fallback'}\n`);

  // 2. Test User Model Operations
  console.log('--- Testing User Registration and Auth helper ---');
  const testEmail = `test_${Date.now()}@navbharat.in`;
  const plainPassword = 'secure_password_abc';
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(plainPassword, salt);

  const testUser = await User.create({
    name: 'Test Citizen',
    email: testEmail,
    password: hashedPassword,
    role: 'citizen'
  });

  console.log('Created User profile:', {
    id: testUser._id,
    name: testUser.name,
    email: testUser.email,
    role: testUser.role
  });

  const queryUser = await User.findOne({ email: testEmail });
  if (queryUser) {
    const isPasswordValid = await bcrypt.compare(plainPassword, queryUser.password);
    console.log(`Query User found? YES. Password matches? ${isPasswordValid ? '✅ Yes' : '❌ No'}\n`);
  } else {
    console.log('❌ Query User found? NO\n');
  }

  // 3. Test AI Analysis Service
  console.log('--- Testing AI classification matching ---');
  const testImageName = 'garbage_pile_near_school.png';
  const analysisResult = AIService.analyzeImage(testImageName, 'base64_data_placeholder');
  console.log(`Input filename: "${testImageName}"`);
  console.log('AI categorization:', analysisResult);
  if (analysisResult.category === 'Garbage Accumulation' && analysisResult.severity === 'High') {
    console.log('✅ AI classification logic passes.\n');
  } else {
    console.log('❌ AI classification mismatch.\n');
  }

  // 4. Test Complaint Model and Nearby duplicate checks
  console.log('--- Testing Complaint logging and duplicate checks ---');
  const lat = 28.5685;
  const lng = 77.2065; // Very close to Hauz Khas Hauz Khas (28.5684, 77.2064)
  
  // Check duplicates in category 'Broken Street Light' close to coordinates
  console.log(`Checking duplicate street light issues near: Lat ${lat}, Lng ${lng}...`);
  const allComplaints = await Complaint.find();
  
  // Haversine distance check helper
  function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; 
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    return R * c;
  }

  const similar = allComplaints.filter(c => {
    if (c.category.toLowerCase() !== 'broken street light') return false;
    const distance = getDistance(lat, lng, c.location.lat, c.location.lng);
    return distance <= 0.5; // 500 meters
  });

  console.log(`Similar complaints found: ${similar.length}`);
  similar.forEach((s, idx) => {
    console.log(`  [${idx + 1}] Title: "${s.title}" at Location: "${s.location?.address}"`);
  });

  if (similar.length > 0) {
    console.log('✅ Duplicate checks logic passes.\n');
  } else {
    console.log('❌ No duplicates detected. (Did Hauz Khas complaint seed correctly?)\n');
  }

  console.log('🧪 Testing completed successfully.');
  process.exit(0);
}

runTests().catch(err => {
  console.error('🚨 Test runner error:', err);
  process.exit(1);
});
