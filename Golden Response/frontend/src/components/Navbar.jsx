import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, User as UserIcon } from 'lucide-react';

const Navbar = ({ setIsSidebarOpen }) => {
  const { user } = useAuth();
  const location = useLocation();

  // Helper to determine active page name for header
  const getPageTitle = (path) => {
    switch (path) {
      case '/dashboard':
        return 'Overview Dashboard';
      case '/income':
        return 'Income Tracker';
      case '/expenses':
        return 'Expense Tracker';
      case '/budgets':
        return 'Monthly Budgets';
      case '/analytics':
        return 'Insights & Analytics';
      case '/profile':
        return 'User Account Settings';
      default:
        return 'Expense Tracker Pro';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-white border-b border-gray-200 shadow-sm">
      {/* Mobile Toggle & Title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-1 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 md:hidden focus:outline-none"
          aria-label="Open sidebar"
        >
          <Menu size={24} />
        </button>
        <h1 className="text-lg font-bold text-gray-900 md:text-xl tracking-tight">
          {getPageTitle(location.pathname)}
        </h1>
      </div>

      {/* User Actions Profile Thumbnail */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2.5">
          <span className="hidden text-sm font-semibold text-gray-700 md:inline-block">
            {user?.name}
          </span>
          <div className="flex-shrink-0">
            {user?.avatar ? (
              <img
                className="w-9 h-9 rounded-full object-cover border border-gray-200"
                src={user.avatar}
                alt={user.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`;
                }}
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-brand-accent/10 text-brand-accent flex items-center justify-center font-bold text-sm">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
