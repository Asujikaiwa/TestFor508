import React from 'react';
import { Sun, Moon, LogOut } from 'lucide-react';
import type { User } from '../services/userService';

interface NavbarProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
  user: User | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ isDarkMode, toggleTheme, user, onLogout }) => {
  return (
    <nav className="fixed top-0 w-full z-40 glass border-b border-luxe-pink/10 dark:border-white/5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Section */}
          <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-luxe-pink to-rose-500 flex items-center justify-center text-white font-bold text-lg shadow-md group-hover:shadow-luxe-pink/50 transition-all duration-300">
              L
            </div>
            <div className="flex flex-col">
                <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white leading-none">
                LUXE
                </span>
                <span className="text-xs text-luxe-pink font-semibold tracking-widest">STYLING</span>
            </div>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <a href="#detection" className="text-gray-600 dark:text-gray-300 hover:text-luxe-pink dark:hover:text-luxe-pink px-3 py-2 rounded-md text-sm font-medium transition-colors">
                วิเคราะห์สไตล์
              </a>
              <a href="#features" className="text-gray-600 dark:text-gray-300 hover:text-luxe-pink dark:hover:text-luxe-pink px-3 py-2 rounded-md text-sm font-medium transition-colors">
                ฟีเจอร์
              </a>
            </div>
          </div>

          {/* Right Section: Theme Toggle & User Profile */}
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-gray-500 hover:text-luxe-pink hover:bg-pink-50 dark:hover:bg-gray-800 transition-all"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            {user && (
              <div className="flex items-center gap-3 pl-6 border-l border-gray-200 dark:border-gray-700">
                 <div className="flex flex-col items-end hidden sm:flex">
                    <span className="text-xs text-gray-400">สวัสดีคุณ,</span>
                    <span className="text-sm font-bold text-gray-800 dark:text-luxe-pink">{user.username}</span>
                 </div>
                <button 
                  onClick={onLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-200 hover:border-luxe-pink hover:text-luxe-pink transition-all"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};