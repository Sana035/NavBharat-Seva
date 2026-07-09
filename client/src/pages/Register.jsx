import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { motion } from 'framer-motion';
import { User as UserIcon, Mail, Lock, UserPlus, AlertCircle, Building2, ShieldAlert } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('citizen'); // citizen, rwa, authority
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await register(name, email, password, role);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const roles = [
    {
      id: 'citizen',
      title: 'Citizen',
      desc: 'Report issues & track neighborhood fixes',
      icon: UserIcon,
      color: 'border-saffron-500 text-saffron-500 bg-saffron-500/5'
    },
    {
      id: 'rwa',
      title: 'RWA',
      desc: 'Verify and coordinate local cluster reports',
      icon: Building2,
      color: 'border-blue-500 text-blue-500 bg-blue-500/5'
    },
    {
      id: 'authority',
      title: 'Authority',
      desc: 'Municipal officer handling resolution tickets',
      icon: ShieldAlert,
      color: 'border-emerald-500 text-emerald-500 bg-emerald-500/5'
    }
  ];

  return (
    <div className="flex items-center justify-center min-h-[85vh]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg p-8 rounded-3xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-xl dark:shadow-2xl/10"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Create Account
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-gray-400">
            Join NavBharat Seva and help build cleaner cities
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center space-x-2 p-4 mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-2">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-gray-500 pointer-events-none">
                <UserIcon className="w-5 h-5" />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-black focus:outline-none focus:ring-2 focus:ring-saffron-500/35 focus:border-saffron-500 text-sm transition-all"
                placeholder="Rohit Sharma"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-gray-500 pointer-events-none">
                <Mail className="w-5 h-5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-black focus:outline-none focus:ring-2 focus:ring-saffron-500/35 focus:border-saffron-500 text-sm transition-all"
                placeholder="rohit@gmail.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-gray-500 pointer-events-none">
                <Lock className="w-5 h-5" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-black focus:outline-none focus:ring-2 focus:ring-saffron-500/35 focus:border-saffron-500 text-sm transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Premium Account Role Selector */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-3">
              I want to sign up as a
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {roles.map((r) => {
                const Icon = r.icon;
                const isSelected = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`flex flex-col items-center text-center p-4 rounded-2xl border transition-all duration-200 ${
                      isSelected
                        ? `${r.color} ring-2 ring-offset-2 ring-saffron-500 dark:ring-offset-slate-950 font-bold border-transparent`
                        : 'border-slate-200 dark:border-dark-border hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-6 h-6 mb-2" />
                    <span className="text-sm font-semibold block">{r.title}</span>
                    <span className="text-[10px] text-slate-500 dark:text-gray-400 leading-tight mt-1">
                      {r.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center space-x-2 w-full py-3.5 px-4 rounded-2xl font-semibold text-white bg-gradient-to-r from-saffron-500 to-amber-500 hover:from-saffron-600 hover:to-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-saffron-500 shadow-lg shadow-saffron-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                <span>Register</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-500 dark:text-gray-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-saffron-500 hover:text-saffron-600 transition-colors"
          >
            Sign in instead
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
