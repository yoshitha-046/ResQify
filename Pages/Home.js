import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useTheme, ThemeProvider } from '@/components/theme/ThemeContext';
import BottomNav from '@/components/navigation/BottomNav';
import SOSButton from '@/components/sos/SOSButton';
import SOSCancelModal from '@/components/sos/SOSCancelModal';
import { Phone, MapPin, Users, Bell, Shield, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const quickActions = [
  { id: 'security', icon: Phone, label: 'Call Security', color: 'from-blue-400 to-blue-500' },
  { id: 'location', icon: MapPin, label: 'Share Location', color: 'from-green-400 to-green-500' },
  { id: 'contacts', icon: Users, label: 'Contacts', color: 'from-purple-400 to-purple-500' },
  { id: 'test', icon: Bell, label: 'Test Alert', color: 'from-orange-400 to-orange-500' },
];

function HomeContent() {
  const { theme, layout } = useTheme();
  const [profile, setProfile] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [activeAlert, setActiveAlert] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const profiles = await base44.entities.UserProfile.list();
      if (profiles.length > 0) {
        setProfile(profiles[0]);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const triggerSOS = async () => {
    try {
      const alert = await base44.entities.Alert.create({
        type: 'sos',
        status: 'active',
        latitude: 0,
        longitude: 0
      });
      setActiveAlert(alert);
      setShowCancelModal(true);
    } catch (error) {
      console.error('Error triggering SOS:', error);
    }
  };

  const triggerTestAlert = async () => {
    try {
      await base44.entities.Alert.create({
        type: 'test',
        status: 'resolved'
      });
    } catch (error) {
      console.error('Error triggering test:', error);
    }
  };

  const cancelSOS = async () => {
    if (activeAlert) {
      try {
        await base44.entities.Alert.update(activeAlert.id, {
          status: 'cancelled',
          cancelled_at: new Date().toISOString()
        });
        setActiveAlert(null);
      } catch (error) {
        console.error('Error cancelling SOS:', error);
      }
    }
    setShowCancelModal(false);
  };

  const handleQuickAction = (actionId) => {
    switch (actionId) {
      case 'test':
        triggerTestAlert();
        break;
      default:
        break;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 rounded-full animate-spin" 
          style={{ borderColor: `${theme.primaryLight}`, borderTopColor: theme.primary }} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white overflow-y-auto pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex items-center justify-between"
        >
          <div>
            <p className="text-gray-500 text-sm">Welcome back,</p>
            <h1 className="text-2xl font-bold text-gray-900">{profile?.name || 'User'}</h1>
          </div>
          <motion.div
            whileTap={{ scale: 0.95 }}
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ backgroundColor: theme.primaryLight }}
          >
            <Shield className="w-6 h-6" style={{ color: theme.primaryDark }} />
          </motion.div>
        </motion.div>

        {/* Status Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mt-6 p-5 rounded-2xl bg-white shadow-sm border border-gray-100"
        >
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            <span className="text-gray-700 font-medium">All systems active</span>
          </div>
          <p className="text-gray-400 text-sm mt-2">Your safety network is ready</p>
        </motion.div>
      </div>

      {/* SOS Section */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex justify-center py-10"
      >
        <SOSButton 
          onTrigger={triggerSOS}
          onLongPress={triggerSOS}
        />
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="px-6 mt-6"
      >
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-4">
          {quickActions.map((action, index) => (
            <motion.button
              key={action.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 + index * 0.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleQuickAction(action.id)}
              className="p-5 rounded-2xl bg-white shadow-sm border border-gray-100 flex flex-col items-center gap-3 hover:shadow-md transition-shadow"
            >
              <div 
                className={`w-14 h-14 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg`}
              >
                <action.icon className="w-7 h-7 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Active Alert Banner */}
      <AnimatePresence>
        {activeAlert && activeAlert.status === 'active' && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-20 left-4 right-4 bg-red-500 text-white rounded-2xl p-4 shadow-2xl z-40"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">SOS Alert Active</p>
                <p className="text-sm text-white/80">Alerting your emergency contacts...</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCancelModal(true)}
                className="text-white hover:bg-white/20"
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancel Modal */}
      <SOSCancelModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onCancel={cancelSOS}
        correctPin={profile?.sos_pin || '0000'}
      />

      {/* Bottom Navigation */}
      <BottomNav activePage="Home" />
    </div>
  );
}

export default function Home() {
  return (
    <ThemeProvider>
      <HomeContent />
    </ThemeProvider>
  );
}