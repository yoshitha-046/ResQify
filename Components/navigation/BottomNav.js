import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Home, Map, Users, LayoutDashboard, Settings } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';
import { motion } from 'framer-motion';

const navItems = [
  { name: 'Home', icon: Home, page: 'Home' },
  { name: 'Maps', icon: Map, page: 'MapPage' },
  { name: 'Contacts', icon: Users, page: 'Contacts' },
  { name: 'Dashboard', icon: LayoutDashboard, page: 'Dashboard' },
  { name: 'Settings', icon: Settings, page: 'Settings' },
];

export default function BottomNav({ activePage }) {
  const { theme } = useTheme();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg z-50 safe-area-bottom">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-2">
        {navItems.map((item) => {
          const isActive = activePage === item.page;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              to={createPageUrl(item.page)}
              className="flex flex-col items-center justify-center flex-1 py-2 relative"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -top-1 w-12 h-1 rounded-full"
                  style={{ backgroundColor: theme.primary }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <motion.div
                whileTap={{ scale: 0.9 }}
                className={`flex flex-col items-center ${isActive ? '' : 'opacity-50'}`}
              >
                <Icon 
                  className="w-5 h-5 mb-1" 
                  style={{ color: isActive ? theme.primary : '#6B7280' }}
                />
                <span 
                  className="text-[10px] font-medium"
                  style={{ color: isActive ? theme.primary : '#6B7280' }}
                >
                  {item.name}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}