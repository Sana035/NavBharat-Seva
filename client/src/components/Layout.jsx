import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { Sun, Moon, LogOut, FileText, PlusCircle, LayoutDashboard, User as UserIcon } from 'lucide-react';

export const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-dark-bg dark:text-gray-100 transition-colors duration-300">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 dark:border-dark-border bg-white/80 dark:bg-dark-bg/85 backdrop-blur-md transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-saffron-500 to-amber-500 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-saffron-500/20 group-hover:scale-105 transition-transform duration-200">
                🇮🇳
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-saffron-500 via-amber-500 to-navy-900 dark:to-indigo-400 bg-clip-text text-transparent">
                  NavBharat Seva
                </span>
                <span className="block text-[10px] text-slate-500 dark:text-gray-400 font-medium">
                  Empowering Citizens, Strengthening Communities
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            {user && (
              <nav className="hidden md:flex space-x-1">
                <Link
                  to="/"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive('/')
                      ? 'bg-saffron-500/10 text-saffron-500 font-semibold'
                      : 'text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  to="/report"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive('/report')
                      ? 'bg-saffron-500/10 text-saffron-500 font-semibold'
                      : 'text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Report Issue</span>
                </Link>
              </nav>
            )}

            {/* Utility Controls */}
            <div className="flex items-center space-x-4">
              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl border border-slate-200 dark:border-dark-border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-gray-400 transition-all duration-200"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* User profile dropdown / login */}
              {user ? (
                <div className="flex items-center space-x-3 border-l border-slate-200 dark:border-dark-border pl-4">
                  <div className="hidden sm:block text-right">
                    <span className="block text-sm font-semibold text-slate-700 dark:text-gray-200">
                      {user.name}
                    </span>
                    <span className="block text-[11px] font-medium uppercase tracking-wider text-saffron-500">
                      {user.role}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-xl border border-slate-200 dark:border-dark-border hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 text-slate-500 dark:text-gray-400 transition-all duration-200"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex space-x-2">
                  <Link
                    to="/login"
                    className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-200 hover:text-saffron-500 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 text-sm font-medium text-white bg-saffron-500 hover:bg-saffron-600 rounded-xl transition-all duration-200 shadow-md shadow-saffron-500/10"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-dark-border bg-white dark:bg-dark-bg/60 py-8 text-center text-sm text-slate-500 dark:text-gray-400 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} NavBharat Seva. Empowering Citizens, Strengthening Communities. 🇮🇳</p>
          <div className="flex space-x-6">
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-gray-300 font-medium">
              Version 1.0.0 (MVP)
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
