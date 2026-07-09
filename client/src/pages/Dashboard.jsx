import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { motion } from 'framer-motion';
import { Search, MapPin, AlertTriangle, CheckCircle, Clock, ArrowRight, User, PlusCircle, Filter } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filters state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all'); // all vs mine

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, categoryFilter, scopeFilter]); // Refetch on direct database filters

  const fetchComplaints = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (scopeFilter === 'mine' && user) {
        params.userId = user.id || user._id;
      }
      
      const data = await api.getComplaints(params);
      setComplaints(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch complaints.');
    } finally {
      setLoading(false);
    }
  };

  // Local filter for reactive search
  const filteredComplaints = complaints.filter(c => {
    if (!search) return true;
    const query = search.toLowerCase();
    return (
      c.title.toLowerCase().includes(query) ||
      c.description.toLowerCase().includes(query) ||
      (c.location && c.location.address && c.location.address.toLowerCase().includes(query))
    );
  });

  // Calculate Metrics
  const totalCount = complaints.length;
  const pendingCount = complaints.filter(c => c.status === 'Pending').length;
  const inProgressCount = complaints.filter(c => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;

  const categories = [
    'Pothole',
    'Broken Street Light',
    'Garbage Accumulation',
    'Water Leakage',
    'Damaged Infrastructure'
  ];

  // Helper to count issues by category for analytics
  const getCategoryCount = (cat) => {
    return complaints.filter(c => c.category === cat).length;
  };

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
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Namaste, {user?.name || 'Guest'}
          </h1>
          <p className="text-slate-500 dark:text-gray-400 text-sm mt-1">
            Track civic grievances or file a new one to help clean up the neighborhood.
          </p>
        </div>
        <Link
          to="/report"
          className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-saffron-500 to-amber-500 hover:from-saffron-600 hover:to-amber-600 text-white font-semibold text-sm shadow-lg shadow-saffron-500/20 transition-all duration-200"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Report Civic Issue</span>
        </Link>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Total Reported', count: totalCount, icon: AlertTriangle, color: 'text-blue-500', bg: 'bg-blue-500/5 border-blue-500/10' },
          { title: 'Pending Audit', count: pendingCount, icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/5 border-yellow-500/10' },
          { title: 'In Progress', count: inProgressCount, icon: Clock, color: 'text-saffron-500', bg: 'bg-saffron-500/5 border-saffron-500/10' },
          { title: 'Resolved Issues', count: resolvedCount, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/5 border-emerald-500/10' }
        ].map((m, idx) => {
          // Inline component hack for icon
          const Icon = m.title === 'In Progress' ? Clock : m.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`p-5 rounded-2xl border bg-white dark:bg-dark-card flex items-center justify-between shadow-sm ${m.bg}`}
            >
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider block">
                  {m.title}
                </span>
                <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
                  {m.count}
                </span>
              </div>
              <div className={`p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 ${m.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main Board Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Main Column: Search and Complaint List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            
            {/* Search Bar */}
            <div className="relative flex-grow">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-gray-500 pointer-events-none">
                <Search className="w-5 h-5" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search issues, categories, landmarks..."
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500/25 focus:border-saffron-500 transition-all"
              />
            </div>

            {/* Scope Filter (All vs Mine) */}
            {user && (
              <div className="flex bg-slate-200/50 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-dark-border">
                <button
                  onClick={() => setScopeFilter('all')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    scopeFilter === 'all'
                      ? 'bg-white dark:bg-dark-card text-saffron-500 shadow-sm'
                      : 'text-slate-600 dark:text-gray-400 hover:text-slate-900'
                  }`}
                >
                  All Issues
                </button>
                <button
                  onClick={() => setScopeFilter('mine')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    scopeFilter === 'mine'
                      ? 'bg-white dark:bg-dark-card text-saffron-500 shadow-sm'
                      : 'text-slate-600 dark:text-gray-400 hover:text-slate-900'
                  }`}
                >
                  My Reports
                </button>
              </div>
            )}
          </div>

          {/* Quick Filter Tags (Status) */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400 dark:text-gray-500 mr-2 flex items-center space-x-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Status:</span>
            </span>
            {[
              { label: 'All Statuses', value: '' },
              { label: 'Pending', value: 'Pending' },
              { label: 'In Progress', value: 'In Progress' },
              { label: 'Resolved', value: 'Resolved' }
            ].map(f => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  statusFilter === f.value
                    ? 'bg-navy-900 dark:bg-saffron-500 text-white border-transparent'
                    : 'border-slate-200 dark:border-dark-border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-gray-300 bg-white dark:bg-dark-card'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Complaints Feed */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <span className="w-10 h-10 border-4 border-saffron-500 border-t-transparent rounded-full animate-spin"></span>
              <p className="text-slate-500 dark:text-gray-400 text-sm font-medium">Fetching dashboard records...</p>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-slate-200 dark:border-dark-border rounded-3xl bg-white dark:bg-dark-card/50">
              <AlertTriangle className="w-12 h-12 mx-auto text-slate-400 dark:text-gray-500 mb-4" />
              <h3 className="text-lg font-bold text-slate-800 dark:text-gray-200">No complaints found</h3>
              <p className="text-sm text-slate-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
                No issues match your criteria. Try adjusting the search text or filtering parameters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredComplaints.map((c) => (
                <motion.div
                  key={c._id}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="group relative p-5 rounded-2xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card hover:shadow-md transition-all duration-200 flex flex-col md:flex-row gap-5"
                >
                  {/* Photo Preview Container */}
                  <div className="w-full md:w-36 h-28 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-dark-border flex-shrink-0 relative">
                    {c.image.startsWith('data:') ? (
                      <img src={c.image} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      // Generic dynamic placeholder colored based on category
                      <div className="w-full h-full bg-gradient-to-tr from-saffron-500/20 to-indigo-500/20 flex items-center justify-center font-bold text-lg text-slate-400">
                        🇮🇳
                      </div>
                    )}
                  </div>

                  {/* Text Information */}
                  <div className="flex-grow flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-gray-300">
                          {c.category}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getSeverityBadgeClass(c.severity)}`}>
                          {c.severity} Severity
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadgeClass(c.status)} ml-auto md:ml-0`}>
                          {c.status}
                        </span>
                      </div>
                      <Link to={`/complaints/${c._id}`} className="block">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-saffron-500 transition-colors flex items-center gap-1.5">
                          <span>{c.title}</span>
                          <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 text-saffron-500" />
                        </h3>
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2">
                        {c.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-dark-border/40 pt-3 mt-3 text-xs text-slate-400 dark:text-gray-500 font-medium">
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-saffron-500 flex-shrink-0" />
                        <span className="truncate max-w-[200px] md:max-w-xs">{c.location?.address || 'Geolocation Coordinates'}</span>
                      </span>
                      <span className="flex items-center space-x-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="text-slate-500 dark:text-gray-300">{c.userName || 'Citizen'}</span>
                        <span>•</span>
                        <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Category Metrics & Filters */}
        <div className="space-y-6">
          
          {/* Quick Stats sidebar widget */}
          <div className="p-6 rounded-3xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card space-y-4 shadow-sm">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-lg flex items-center space-x-2">
              <span>Category Analytics</span>
            </h3>
            
            <div className="space-y-3.5">
              {categories.map((cat, idx) => {
                const count = getCategoryCount(cat);
                const percent = totalCount > 0 ? (count / totalCount) * 100 : 0;
                
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-600 dark:text-gray-300">{cat}</span>
                      <span className="text-slate-900 dark:text-white">{count}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.8, delay: idx * 0.05 }}
                        className="bg-gradient-to-r from-saffron-500 to-amber-500 h-full rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RWA & Authorities announcement card */}
          <div className="p-6 rounded-3xl border border-saffron-500/10 dark:border-saffron-500/20 bg-gradient-to-br from-saffron-500/5 to-amber-500/5 space-y-4">
            <h4 className="font-bold text-saffron-500 text-sm uppercase tracking-wider">
              Citizen Safety Guidelines
            </h4>
            <ul className="text-xs text-slate-600 dark:text-gray-300 space-y-2.5 list-disc pl-4 leading-relaxed">
              <li>Always upload high resolution, clear photos in good day lighting.</li>
              <li>Include visible landmarks when choosing your report description.</li>
              <li>Before submitting, verify that the same issue hasn't been logged by a neighbor.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
