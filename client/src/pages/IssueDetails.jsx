import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { motion } from 'framer-motion';
import { MapPin, User, Calendar, Shield, MessageSquare, CheckCircle, Clock, AlertTriangle, ArrowLeft } from 'lucide-react';

export default function IssueDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Status Update form state
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getComplaintDetail(id);
      setComplaint(data);
      setStatus(data.status);
    } catch (err) {
      console.error(err);
      setError('Failed to load complaint details.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!status || !note) {
      setError('Please select a status and write an audit note.');
      return;
    }

    setUpdateLoading(true);
    setUpdateSuccess(false);
    setError('');
    
    try {
      const updated = await api.updateComplaintStatus(id, status, note);
      setComplaint(updated);
      setNote('');
      setUpdateSuccess(true);
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to update complaint status.');
    } finally {
      setUpdateLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-4">
        <span className="w-10 h-10 border-4 border-saffron-500 border-t-transparent rounded-full animate-spin"></span>
        <p className="text-slate-500 dark:text-gray-400 text-sm font-medium">Fetching details timeline...</p>
      </div>
    );
  }

  if (error && !complaint) {
    return (
      <div className="text-center py-20 max-w-md mx-auto">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-800 dark:text-gray-200">Error Loading Ticket</h3>
        <p className="text-sm text-slate-500 dark:text-gray-400 mt-2">{error}</p>
        <Link to="/" className="mt-6 inline-block text-sm font-bold text-saffron-500 hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  // Get active steps based on state
  const timelineSteps = [
    { label: 'Grievance Logged', desc: 'Complaint registered by citizen', matches: ['Pending', 'In Progress', 'Resolved'] },
    { label: 'Under Review', desc: 'Assigned to local municipal inspector', matches: ['In Progress', 'Resolved'] },
    { label: 'Work In Progress', desc: 'Field team dispatched to site', matches: ['In Progress', 'Resolved'] },
    { label: 'Resolved', desc: 'Work completed and verified', matches: ['Resolved'] }
  ];

  // Find index of current progress step
  let currentStepIndex = 0;
  if (complaint.status === 'In Progress') {
    currentStepIndex = 2; // Under Review + WIP
  } else if (complaint.status === 'Resolved') {
    currentStepIndex = 3; // Fully resolved
  }

  const getSeverityBadgeClass = (severity) => {
    switch (severity) {
      case 'High': return 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';
      case 'Low': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20';
      default: return 'bg-slate-500/10 text-slate-600 border border-slate-500/20';
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Resolved': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
      case 'In Progress': return 'bg-saffron-500/10 text-saffron-500 border border-saffron-500/20';
      case 'Pending': return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/20';
      default: return 'bg-slate-500/10 text-slate-600';
    }
  };

  return (
    <div className="space-y-8">
      {/* Return link */}
      <div>
        <Link
          to="/"
          className="inline-flex items-center text-xs font-bold text-slate-500 dark:text-gray-400 hover:text-saffron-500 space-x-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Image, Info, Location details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-3xl overflow-hidden shadow-sm">
            {/* Header info */}
            <div className="p-6 border-b border-slate-100 dark:border-dark-border/40 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-gray-300">
                  {complaint.category}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getSeverityBadgeClass(complaint.severity)}`}>
                  {complaint.severity} Severity
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(complaint.status)} ml-auto`}>
                  {complaint.status}
                </span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                {complaint.title}
              </h2>
              
              <div className="flex flex-wrap gap-4 text-xs text-slate-400 dark:text-gray-500">
                <span className="flex items-center space-x-1">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-600 dark:text-gray-300 font-semibold">{complaint.userName || 'Citizen'}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>Reported: {new Date(complaint.createdAt).toLocaleString()}</span>
                </span>
              </div>
            </div>

            {/* Photo preview container */}
            <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-slate-950 border-b border-slate-100 dark:border-dark-border/40 relative">
              <img src={complaint.image} alt={complaint.title} className="w-full h-full object-cover" />
            </div>

            {/* Description */}
            <div className="p-6 space-y-4">
              <h3 className="font-extrabold text-slate-950 dark:text-white text-base">Grievance Description</h3>
              <p className="text-sm text-slate-600 dark:text-gray-300 leading-relaxed">
                {complaint.description}
              </p>
            </div>
          </div>

          {/* Location details card */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-950 dark:text-white text-base flex items-center space-x-1.5">
              <MapPin className="w-5 h-5 text-saffron-500" />
              <span>Location Coordinate Mapping</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-dark-border/40">
              <div>
                <span className="text-slate-400 dark:text-gray-500 font-bold block uppercase mb-1">Landmark Address</span>
                <span className="text-slate-800 dark:text-gray-200 font-semibold">{complaint.location?.address || 'No Address Tag'}</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-gray-500 font-bold block uppercase mb-1">Latitude</span>
                <code className="text-saffron-500 font-bold text-sm">{complaint.location?.lat?.toFixed(6) || '28.6139'}</code>
              </div>
              <div>
                <span className="text-slate-400 dark:text-gray-500 font-bold block uppercase mb-1">Longitude</span>
                <code className="text-saffron-500 font-bold text-sm">{complaint.location?.lng?.toFixed(6) || '77.2090'}</code>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive timeline & Admin Tool */}
        <div className="space-y-6">
          
          {/* Resolution Timeline Visualizer */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 rounded-3xl shadow-sm space-y-6">
            <h3 className="font-extrabold text-slate-950 dark:text-white text-base flex items-center space-x-2">
              <Clock className="w-5 h-5 text-saffron-500" />
              <span>Resolution Progress</span>
            </h3>

            {/* Steps timeline vertical */}
            <div className="relative border-l border-slate-200 dark:border-dark-border ml-3 space-y-6 pt-1">
              {timelineSteps.map((step, idx) => {
                const isActive = idx <= currentStepIndex;
                return (
                  <div key={idx} className="relative pl-7">
                    {/* Circle icon marker */}
                    <div className={`absolute -left-[11px] top-0.5 w-[22px] h-[22px] rounded-full border-4 flex items-center justify-center transition-all duration-300 ${
                      isActive 
                        ? 'bg-saffron-500 border-saffron-100 dark:border-saffron-500/20' 
                        : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border'
                    }`}>
                      {isActive && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                    </div>

                    <div className="space-y-0.5">
                      <span className={`text-sm font-extrabold ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-gray-500'}`}>
                        {step.label}
                      </span>
                      <p className="text-[11px] text-slate-400 dark:text-gray-500 font-medium leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Audit History Log */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-950 dark:text-white text-base flex items-center space-x-1.5">
              <MessageSquare className="w-5 h-5 text-saffron-500" />
              <span>Audit Log Notes</span>
            </h3>

            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {complaint.history?.map((log, idx) => (
                <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-dark-border/40 text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-saffron-500">{log.status}</span>
                    <span className="text-[9px] text-slate-400 font-semibold">{new Date(log.updatedAt || log.date).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-600 dark:text-gray-300 leading-normal font-medium">{log.note}</p>
                  <div className="text-[9px] text-slate-400 text-right font-medium">Logged by: {log.updatedBy || 'Inspector'}</div>
                </div>
              ))}
            </div>
          </div>

          {/* MUNICIPAL AUTHORITY / ADMIN ACTION TOOLBAR */}
          {user && (user.role === 'authority' || user.role === 'rwa') && (
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-tr from-navy-950/5 to-slate-900/5 dark:from-slate-900 dark:to-navy-950 p-6 rounded-3xl border border-saffron-500/10 dark:border-saffron-500/20 space-y-5"
            >
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-saffron-500" />
                <h3 className="font-black text-slate-900 dark:text-white text-sm uppercase tracking-wider">
                  Authority Resolution Tool
                </h3>
              </div>

              {updateSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs font-semibold flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  <span>Status and Log notes updated!</span>
                </div>
              )}

              <form onSubmit={handleStatusUpdate} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-gray-400 mb-1.5">
                    Update Ticket Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card text-xs focus:outline-none focus:ring-2 focus:ring-saffron-500/25"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-gray-400 mb-1.5">
                    Audit Note / Action Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Describe material dispatched, site team details, or verification resolution..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card text-xs focus:outline-none focus:ring-2 focus:ring-saffron-500/25 leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updateLoading}
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-saffron-500 to-amber-500 hover:opacity-95 shadow-md shadow-saffron-500/10 transition-all flex items-center justify-center space-x-1"
                >
                  {updateLoading ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <span>Update Resolution Ticket</span>
                  )}
                </button>
              </form>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
