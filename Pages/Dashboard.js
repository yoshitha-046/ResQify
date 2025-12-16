import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useTheme, ThemeProvider } from '@/components/theme/ThemeContext';
import BottomNav from '@/components/navigation/BottomNav';
import { AlertTriangle, Bell, CheckCircle, XCircle, Clock, Loader2, ShieldAlert, Battery, Mic, Footprints } from 'lucide-react';
import moment from 'moment';

const alertTypeConfig = {
  sos: { icon: ShieldAlert, label: 'SOS Alert', color: '#EF4444' },
  test: { icon: Bell, label: 'Test Alert', color: '#F59E0B' },
  fall_detected: { icon: Footprints, label: 'Fall Detected', color: '#8B5CF6' },
  distress_sound: { icon: Mic, label: 'Distress Sound', color: '#EC4899' },
  low_battery: { icon: Battery, label: 'Low Battery', color: '#F97316' },
  checkin_missed: { icon: Clock, label: 'Missed Check-in', color: '#6366F1' }
};

const statusConfig = {
  active: { icon: AlertTriangle, label: 'Active', color: '#EF4444', bg: 'bg-red-50' },
  cancelled: { icon: XCircle, label: 'Cancelled', color: '#6B7280', bg: 'bg-gray-50' },
  resolved: { icon: CheckCircle, label: 'Resolved', color: '#22C55E', bg: 'bg-green-50' }
};

function DashboardContent() {
  const { theme } = useTheme();
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const alertData = await base44.entities.Alert.list('-created_date', 50);
      setAlerts(alertData);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStats = () => {
    const total = alerts.length;
    const active = alerts.filter(a => a.status === 'active').length;
    const resolved = alerts.filter(a => a.status === 'resolved').length;
    const cancelled = alerts.filter(a => a.status === 'cancelled').length;
    return { total, active, resolved, cancelled };
  };

  const stats = getStats();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pb-20">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: theme.primary }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 overflow-y-auto pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-6 bg-white shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Your safety activity overview</p>
      </div>

      {/* Stats */}
      <div className="px-6 py-6">
        <div className="grid grid-cols-2 gap-4">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ backgroundColor: theme.primaryLight }}
            >
              <Bell className="w-5 h-5" style={{ color: theme.primaryDark }} />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-sm text-gray-500">Total Alerts</p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.active}</p>
            <p className="text-sm text-gray-500">Active Now</p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center mb-3">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.resolved}</p>
            <p className="text-sm text-gray-500">Resolved</p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center mb-3">
              <XCircle className="w-5 h-5 text-gray-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.cancelled}</p>
            <p className="text-sm text-gray-500">Cancelled</p>
          </motion.div>
        </div>
      </div>

      {/* Alert History */}
      <div className="px-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Alert History</h2>
        
        {alerts.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
            <div 
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4"
              style={{ backgroundColor: theme.primaryLight }}
            >
              <Bell className="w-8 h-8" style={{ color: theme.primaryDark }} />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">No alerts yet</h3>
            <p className="text-sm text-gray-500">Your alert history will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert, index) => {
              const typeConfig = alertTypeConfig[alert.type] || alertTypeConfig.sos;
              const statusConf = statusConfig[alert.status] || statusConfig.resolved;
              const TypeIcon = typeConfig.icon;
              const StatusIcon = statusConf.icon;

              return (
                <motion.div
                  key={alert.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className={`bg-white rounded-2xl p-4 shadow-sm border border-gray-100 ${
                    alert.status === 'active' ? 'ring-2 ring-red-200' : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${typeConfig.color}15` }}
                    >
                      <TypeIcon className="w-6 h-6" style={{ color: typeConfig.color }} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-gray-800">{typeConfig.label}</h3>
                          <p className="text-sm text-gray-500 mt-0.5">
                            {moment(alert.created_date).format('MMM D, YYYY • h:mm A')}
                          </p>
                        </div>
                        
                        <span 
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusConf.bg}`}
                          style={{ color: statusConf.color }}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {statusConf.label}
                        </span>
                      </div>

                      {alert.address && (
                        <p className="text-sm text-gray-500 mt-2 truncate">
                          📍 {alert.address}
                        </p>
                      )}

                      {alert.cancelled_at && (
                        <p className="text-xs text-gray-400 mt-2">
                          Cancelled {moment(alert.cancelled_at).fromNow()}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <BottomNav activePage="Dashboard" />
    </div>
  );
}

export default function Dashboard() {
  return (
    <ThemeProvider>
      <DashboardContent />
    </ThemeProvider>
  );
}