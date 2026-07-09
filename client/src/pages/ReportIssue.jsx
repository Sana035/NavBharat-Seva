import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api.js';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, MapPin, AlertCircle, Sparkles, CheckCircle2, ChevronRight, CornerDownRight, X, AlertTriangle } from 'lucide-react';

// Pre-defined base64 templates for immediate user-testing without needing actual local photos
const DUMMY_IMAGES = {
  pothole: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%232D3748"/><circle cx="150" cy="100" r="50" fill="%231A202C" stroke="%23E2E8F0" stroke-width="2"/><path d="M120 90 Q 150 120 180 90" stroke="%23E2E8F0" stroke-width="3" fill="none"/></svg>',
  light: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%231A202C"/><line x1="150" y1="20" x2="150" y2="180" stroke="%234A5568" stroke-width="6"/><circle cx="150" cy="50" r="20" fill="%23ECC94B" filter="blur(2px)"/><path d="M130 50 L170 50" stroke="%23E2E8F0" stroke-width="3"/></svg>',
  garbage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%232D3748"/><path d="M100 160 L120 100 L180 100 L200 160 Z" fill="%23718096"/><circle cx="120" cy="120" r="10" fill="%23E53E3E"/><circle cx="160" cy="140" r="15" fill="%234A5568"/><circle cx="180" cy="120" r="8" fill="%233182CE"/></svg>',
  water: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="100%" height="100%" fill="%232B6CB0"/><path d="M0 150 Q 75 100 150 150 T 300 150 L300 200 L0 200 Z" fill="%233182CE"/><circle cx="150" cy="80" r="12" fill="%2363B3ED" stroke="%23E2E8F0" stroke-width="2"/></svg>'
};

export default function ReportIssue() {
  const navigate = useNavigate();
  
  // Step indicator: 1 = upload, 2 = AI analyze & location, 3 = review / duplicates
  const [step, setStep] = useState(1);
  const [image, setImage] = useState('');
  const [imageName, setImageName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // AI Generated fields
  const [aiData, setAiData] = useState({
    title: '',
    description: '',
    category: '',
    severity: 'Medium'
  });

  // Location fields
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [address, setAddress] = useState('');
  const [fetchingLocation, setFetchingLocation] = useState(false);

  // Duplicate checks fields
  const [duplicates, setDuplicates] = useState([]);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);

  // Handle local image file load
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result);
      setStep(2);
      // Auto Geolocate when image is picked
      triggerGeolocation();
    };
    reader.readAsDataURL(file);
  };

  // Select preset sample images
  const selectPreset = (type) => {
    setImage(DUMMY_IMAGES[type]);
    setImageName(`${type}_incident.jpg`);
    setStep(2);
    // Auto geolocate
    triggerGeolocation();
  };

  // Browser Geolocation
  const triggerGeolocation = () => {
    if (!navigator.geolocation) {
      setAddress('New Delhi Municipal Area');
      setLat(28.6139);
      setLng(77.2090);
      return;
    }

    setFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setAddress(`Near Coordinates: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
        setFetchingLocation(false);
      },
      (error) => {
        console.warn('Geolocation failed, fallback to New Delhi coordinates:', error.message);
        // Fallback to New Delhi coordinates
        setLat(28.6139);
        setLng(77.2090);
        setAddress('Sansad Marg, Area, New Delhi, Delhi 110001');
        setFetchingLocation(false);
      },
      { timeout: 10000 }
    );
  };

  // Trigger AI Image analysis
  const runAIAnalysis = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.analyzeImage(imageName, image);
      setAiData(data);
      
      // Look for similar duplicate issues
      setCheckingDuplicates(true);
      // Let's use current coordinates or fallback coordinates
      const currentLat = lat || 28.6139;
      const currentLng = lng || 77.2090;
      
      const dupIssues = await api.checkDuplicates(data.category, currentLat, currentLng);
      setDuplicates(dupIssues);
      setCheckingDuplicates(false);
      
      setStep(3);
    } catch (err) {
      setError(err.message || 'AI processing encountered an error.');
    } finally {
      setLoading(false);
    }
  };

  // Submit Complaint details to database
  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const complaintPayload = {
        title: aiData.title,
        description: aiData.description,
        category: aiData.category,
        severity: aiData.severity,
        image,
        location: {
          lat: parseFloat(lat) || 28.6139,
          lng: parseFloat(lng) || 77.2090,
          address
        }
      };

      const result = await api.submitComplaint(complaintPayload);
      navigate(`/complaints/${result._id || result.id}`);
    } catch (err) {
      setError(err.message || 'Failed to submit complaint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Wizard Progress Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-dark-border pb-5">
        <div>
          <span className="text-xs font-bold text-saffron-500 uppercase tracking-widest">Reporting Wizard</span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-1">Submit Civic Grievance</h1>
        </div>
        
        {/* Step indicator breadcrumbs */}
        <div className="flex items-center space-x-2 text-xs font-bold">
          <span className={`px-2.5 py-1 rounded-full ${step >= 1 ? 'bg-saffron-500 text-white' : 'bg-slate-200 text-slate-500'}`}>1</span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className={`px-2.5 py-1 rounded-full ${step >= 2 ? 'bg-saffron-500 text-white' : 'bg-slate-200 text-slate-500'}`}>2</span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className={`px-2.5 py-1 rounded-full ${step >= 3 ? 'bg-saffron-500 text-white' : 'bg-slate-200 text-slate-500'}`}>3</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: Upload Photo or Select Presets */}
      {step === 1 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="p-10 border-2 border-dashed border-slate-300 dark:border-dark-border hover:border-saffron-500 dark:hover:border-saffron-500/50 rounded-3xl bg-white dark:bg-dark-card transition-all flex flex-col items-center justify-center text-center group">
            <div className="p-4 rounded-full bg-slate-50 dark:bg-slate-900 text-slate-400 group-hover:text-saffron-500 transition-colors mb-4">
              <Upload className="w-8 h-8" />
            </div>
            <h3 className="font-extrabold text-slate-800 dark:text-gray-200 text-lg">Upload Issue Photo</h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-2 max-w-xs leading-relaxed">
              Drag & drop your photo or browse files. Support JPEG, PNG (Max 10MB)
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="absolute opacity-0 w-full max-w-sm h-48 cursor-pointer"
            />
            <button className="mt-5 px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-dark-border text-slate-700 dark:text-gray-300 group-hover:bg-saffron-500 group-hover:text-white group-hover:border-transparent transition-all">
              Browse Files
            </button>
          </div>

          {/* Preset templates for quick demo */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-400 dark:text-gray-500 block uppercase tracking-wider">
              No local photo? Select an incident preset:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { type: 'pothole', label: 'Road Pothole', emoji: '🕳️' },
                { type: 'light', label: 'Street Light', emoji: '💡' },
                { type: 'garbage', label: 'Garbage Heap', emoji: '🗑️' },
                { type: 'water', label: 'Water Leakage', emoji: '🚰' }
              ].map(p => (
                <button
                  key={p.type}
                  type="button"
                  onClick={() => selectPreset(p.type)}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card hover:border-saffron-500 dark:hover:border-saffron-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all text-center flex flex-col items-center justify-center font-semibold"
                >
                  <span className="text-2xl mb-1">{p.emoji}</span>
                  <span className="text-xs text-slate-700 dark:text-gray-200">{p.label}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* STEP 2: Configure Location & Trigger AI */}
      {step === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {/* Photo Preview with Scanner effect */}
          <div className="md:col-span-1 space-y-4">
            <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card relative aspect-square shadow-sm flex items-center justify-center">
              <img src={image} alt="Report preview" className="w-full h-full object-cover" />
              {loading && <div className="animate-laser" />}
            </div>
            <button
              onClick={() => setStep(1)}
              className="flex items-center justify-center space-x-1.5 w-full py-2.5 rounded-xl border border-slate-200 dark:border-dark-border text-xs font-semibold hover:bg-red-500/5 hover:text-red-500 hover:border-red-500/10 transition-all text-slate-500 dark:text-gray-400"
            >
              <X className="w-4 h-4" />
              <span>Change Photo</span>
            </button>
          </div>

          {/* Location setup */}
          <div className="md:col-span-2 space-y-6 bg-white dark:bg-dark-card p-6 rounded-3xl border border-slate-200 dark:border-dark-border">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-lg flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-saffron-500" />
              <span>Tag Location Coordinates</span>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-2">
                  Address / Landmark Location
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter landmark or street address..."
                    className="flex-grow px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500/25 focus:border-saffron-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={triggerGeolocation}
                    disabled={fetchingLocation}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center gap-1 text-slate-600 dark:text-gray-300"
                  >
                    {fetchingLocation ? 'Fetching...' : 'Geolocate'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-2">Latitude</label>
                  <input
                    type="number"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    placeholder="28.6139"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-2">Longitude</label>
                  <input
                    type="number"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    placeholder="77.2090"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={runAIAnalysis}
              disabled={loading || !address}
              className="flex items-center justify-center space-x-2 w-full mt-6 py-3.5 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-navy-900 to-indigo-950 dark:from-saffron-500 dark:to-amber-500 hover:opacity-90 shadow-md shadow-saffron-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>AI analyzing image classification...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Analyze with AI</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: Review AI generated complaint & Duplicate verification */}
      {step === 3 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Duplicate Warnings Alert */}
          {duplicates.length > 0 && (
            <motion.div
              initial={{ scale: 0.98 }}
              animate={{ scale: 1 }}
              className="p-6 rounded-3xl border border-amber-500/20 bg-amber-500/5 text-amber-900 dark:text-amber-300 space-y-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-base">Duplicate Issue Alert ({duplicates.length} Similar Near Coordinates)</h4>
                  <p className="text-xs mt-1 text-slate-600 dark:text-gray-400 leading-relaxed">
                    Other neighbors have reported similar issues in this immediate 500-meter cluster. Please check the lists below to see if your concern has already been recorded.
                  </p>
                </div>
              </div>

              {/* Duplicate List */}
              <div className="space-y-2.5 pl-9">
                {duplicates.map((dup) => (
                  <div
                    key={dup._id}
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 rounded-2xl bg-white dark:bg-dark-card border border-amber-500/10 hover:border-amber-500/20 transition-all gap-3"
                  >
                    <div>
                      <span className="block font-bold text-sm text-slate-800 dark:text-gray-200">{dup.title}</span>
                      <span className="block text-[10px] text-slate-500 dark:text-gray-400 mt-0.5">
                        Status: <b className="text-saffron-500">{dup.status}</b> • Reported on {new Date(dup.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/complaints/${dup._id}`)}
                      className="flex items-center text-xs font-bold text-saffron-500 hover:text-saffron-600 space-x-1 hover:translate-x-0.5 transition-all"
                    >
                      <span>View & Follow Up</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* AI generated Complaint Form Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-sm aspect-square">
                <img src={image} alt="Complaint source" className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="md:col-span-2 bg-white dark:bg-dark-card p-6 rounded-3xl border border-slate-200 dark:border-dark-border space-y-5">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-lg flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-saffron-500" />
                <span>Verify AI Generated Report</span>
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-2">Category</label>
                  <select
                    value={aiData.category}
                    onChange={(e) => setAiData({ ...aiData, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500/25"
                  >
                    <option value="Pothole">Pothole</option>
                    <option value="Broken Street Light">Broken Street Light</option>
                    <option value="Garbage Accumulation">Garbage Accumulation</option>
                    <option value="Water Leakage">Water Leakage</option>
                    <option value="Damaged Infrastructure">Damaged Infrastructure</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-2">Severity Assessment</label>
                  <div className="flex gap-2">
                    {['Low', 'Medium', 'High'].map(sev => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setAiData({ ...aiData, severity: sev })}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                          aiData.severity === sev
                            ? sev === 'High' ? 'bg-red-500 text-white border-transparent' :
                              sev === 'Medium' ? 'bg-amber-500 text-white border-transparent' :
                              'bg-blue-500 text-white border-transparent'
                            : 'border-slate-200 dark:border-dark-border hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-2">Complaint Title</label>
                  <input
                    type="text"
                    value={aiData.title}
                    onChange={(e) => setAiData({ ...aiData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500/25"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-2">Detailed Description</label>
                  <textarea
                    rows={4}
                    value={aiData.description}
                    onChange={(e) => setAiData({ ...aiData, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500/25 leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-200 dark:border-dark-border text-xs font-bold text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-saffron-500 to-amber-500 hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 shadow-lg shadow-saffron-500/10"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Submit Grievance</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
