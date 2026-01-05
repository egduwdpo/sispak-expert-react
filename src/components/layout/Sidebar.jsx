import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiHome, 
  FiLayers, 
  FiActivity, 
  FiClipboard,
  FiSettings,
  FiHelpCircle,
  FiX,
  FiPlus,
  FiList,
  FiSearch
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, isPakar } = useAuth();

  // Menu untuk Pakar
  const pakarMenuItems = [
    {
      title: 'Dashboard',
      icon: FiHome,
      path: '/dashboard',
    },
    {
      title: 'Sistem Pakar',
      icon: FiLayers,
      path: '/systems',
    },
    {
      title: 'Bantuan',
      icon: FiHelpCircle,
      path: '/help',
    },
  ];

  // Menu untuk User
  const userMenuItems = [
    {
      title: 'Dashboard',
      icon: FiHome,
      path: '/dashboard',
    },
    {
      title: 'Konsultasi',
      icon: FiSearch,
      path: '/consultation',
    },
    {
      title: 'Riwayat',
      icon: FiClipboard,
      path: '/history',
    },
    {
      title: 'Bantuan',
      icon: FiHelpCircle,
      path: '/help',
    },
  ];

  const menuItems = isPakar ? pakarMenuItems : userMenuItems;

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-40 h-screen pt-16 transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          w-64 bg-gradient-to-b from-gray-900 to-gray-800 border-r border-gray-700
        `}
      >
        {/* Close button for mobile */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:bg-gray-700 lg:hidden"
        >
          <FiX className="h-6 w-6" />
        </button>

        {/* Sidebar content */}
        <div className="h-full px-3 pb-4 overflow-y-auto">
          {/* User info */}
          <div className="mb-6 p-4 bg-gray-800 rounded-lg">
            <div className="flex items-center">
              <div className="flex items-center justify-center h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white font-bold text-lg">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-white">{user?.name}</p>
                <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>

          {/* Navigation menu */}
          <nav className="space-y-2">
            {menuItems.map((item, index) => (
              <NavLink
                key={index}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-lg transition-all duration-200 group ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`
                }
              >
                <item.icon className="h-5 w-5 mr-3" />
                <span className="font-medium">{item.title}</span>
              </NavLink>
            ))}
          </nav>

          {/* Quick actions for Pakar */}
          {isPakar && (
            <div className="mt-8">
              <p className="px-4 mb-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Quick Actions
              </p>
              <NavLink
                to="/systems/create"
                onClick={onClose}
                className="flex items-center px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-all duration-200"
              >
                <FiPlus className="h-5 w-5 mr-3" />
                <span className="font-medium">Buat Sistem Baru</span>
              </NavLink>
            </div>
          )}

          {/* Footer info */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
            <div className="text-center">
              <p className="text-xs text-gray-500">Expert System v1.0</p>
              <p className="text-xs text-gray-600 mt-1">Certainty Factor AaaS</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;