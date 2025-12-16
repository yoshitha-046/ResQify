import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../theme/ThemeContext';
import { Phone, Bell, MapPin, Mic, Video, Star, ChevronRight } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

export default function ContactCard({ contact, onEdit, onToggleBestFriend }) {
  const { theme } = useTheme();
  
  const permissions = [
    { key: 'notify_on_alert', icon: Bell, label: 'Notify' },
    { key: 'call_on_alert', icon: Phone, label: 'Call' },
    { key: 'share_location', icon: MapPin, label: 'Location' },
    { key: 'share_audio', icon: Mic, label: 'Audio' },
    { key: 'share_video', icon: Video, label: 'Video' },
  ];

  const activePermissions = permissions.filter(p => contact[p.key]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg"
            style={{ backgroundColor: theme.primary }}
          >
            {contact.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-800">{contact.name}</h3>
              {contact.is_best_friend && (
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              )}
            </div>
            <p className="text-sm text-gray-500">{contact.relationship}</p>
            <p className="text-xs text-gray-400">{contact.phone}</p>
          </div>
        </div>
        <button 
          onClick={() => onEdit(contact)}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1">
          {activePermissions.map((perm) => (
            <div 
              key={perm.key}
              className="w-7 h-7 rounded-full flex items-center justify-center"
              style={{ backgroundColor: theme.primaryLight }}
            >
              <perm.icon className="w-3.5 h-3.5" style={{ color: theme.primaryDark }} />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Best Friend</span>
          <Switch 
            checked={contact.is_best_friend}
            onCheckedChange={() => onToggleBestFriend(contact)}
          />
        </div>
      </div>
    </motion.div>
  );
}