import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Lightbulb, Settings as SettingsIcon } from 'lucide-react';

const Navbar: React.FC = () => {
  const location = useLocation();

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/record', label: 'Record Game', icon: PlusCircle },
    { to: '/recommendations', label: 'AI Advice', icon: Lightbulb },
    { to: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <nav className="bg-surface w-64 h-screen flex flex-col p-4 border-r border-slate-700">
      <div className="mb-8 px-2">
        <h1 className="text-xl font-bold text-primary">RL Tracker</h1>
      </div>
      <div className="flex-1 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-primary text-white' 
                  : 'text-secondary hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default Navbar;
