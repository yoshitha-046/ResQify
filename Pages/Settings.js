import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useTheme, ThemeProvider, characterThemes } from '@/components/theme/ThemeContext';
import BottomNav from '@/components/navigation/BottomNav';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { 
  Loader2, 
  Shield, 
  Bell, 
  Mic, 
  Battery, 
  Clock, 
  ChevronRight,
  User,
  LogOut,
  Palette,
  AlertTriangle
} from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

const CHARACTER_IMAGE = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_694131f43a6896faf3bd747d/b45c4d369_powerpuff.jpg';

const characters = [
  { id: 'bubbles', name: 'Bubbles', color: '#7DD3FC' },
  { id: 'blossom', name: 'Blossom', color: '#FDA4AF' },
  { id: 'bunny', name: 'Bunny', color: '#C4B5FD' },
  { id: 'buttercup', name: 'Buttercup', color: '#BEF264' }
];

function SettingsContent() {
  const { theme, character, setCharacter, refreshTheme } = useTheme();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showThemeSheet, setShowThemeSheet] = useState(false);

  const [settings, setSettings] = useState({
    fall_detection: false,
    distress_sound: false,
    low_battery_sos: false,
    safety_checkins: false,
    checkin_interval: 1
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const profiles = await base44.entities.UserProfile.list();
      if (profiles.length > 0) {
        setProfile(profiles[0]);
        setSettings({
          fall_detection: profiles[0].fall_detection ?? false,
          distress_sound: profiles[0].distress_sound ?? false,
          low_battery_sos: profiles[0].low_battery_sos ?? false,
          safety_checkins: profiles[0].safety_checkins ?? false,
          checkin_interval: profiles[0].checkin_interval ?? 1
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSetting = async (key, value) => {
    if (!profile) return;
    
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    try {
      await base44.entities.UserProfile.update(profile.id, { [key]: value });
    } catch (error) {
      console.error('Error updating setting:', error);
    }
  };

  const handleCharacterChange = async (newCharacter) => {
    if (!profile) return;
    
    setIsSaving(true);
    try {
      await base44.entities.UserProfile.update(profile.id, { character: newCharacter });
      setCharacter(newCharacter);
      await refreshTheme();
      setShowThemeSheet(false);
    } catch (error) {
      console.error('Error updating character:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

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
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Customize your safety preferences</p>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Profile Section */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
        >
          <div className="flex items-center gap-4">
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold"
              style={{ backgroundColor: theme.primary }}
            >
              {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-gray-900 text-lg">{profile?.name || 'User'}</h2>
              <p className="text-gray-500 text-sm">{profile?.home_address || 'No address set'}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </motion.div>

        {/* Theme Section */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Appearance</h3>
          <button
            onClick={() => setShowThemeSheet(true)}
            className="w-full bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: theme.primaryLight }}
              >
                <Palette className="w-6 h-6" style={{ color: theme.primaryDark }} />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">Character Theme</p>
                <p className="text-sm text-gray-500 capitalize">{character}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div 
                className="w-6 h-6 rounded-full"
                style={{ backgroundColor: theme.primary }}
              />
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
          </button>
        </motion.div>

        {/* Auto Triggers */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Auto Triggers</h3>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
            {/* Fall Detection */}
            <div className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Fall Detection</p>
                  <p className="text-sm text-gray-500">Auto SOS when fall detected</p>
                </div>
              </div>
              <Switch
                checked={settings.fall_detection}
                onCheckedChange={(val) => updateSetting('fall_detection', val)}
              />
            </div>

            {/* Distress Sound */}
            <div className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center">
                  <Mic className="w-5 h-5 text-pink-500" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Distress Sound</p>
                  <p className="text-sm text-gray-500">Trigger on distress sounds</p>
                </div>
              </div>
              <Switch
                checked={settings.distress_sound}
                onCheckedChange={(val) => updateSetting('distress_sound', val)}
              />
            </div>

            {/* Low Battery SOS */}
            <div className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                  <Battery className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Low Battery SOS</p>
                  <p className="text-sm text-gray-500">Alert when battery critical</p>
                </div>
              </div>
              <Switch
                checked={settings.low_battery_sos}
                onCheckedChange={(val) => updateSetting('low_battery_sos', val)}
              />
            </div>
          </div>
        </motion.div>

        {/* Safety Features */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Safety Features</h3>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Safety Check-ins</p>
                    <p className="text-sm text-gray-500">Periodic "Are you OK?" alerts</p>
                  </div>
                </div>
                <Switch
                  checked={settings.safety_checkins}
                  onCheckedChange={(val) => updateSetting('safety_checkins', val)}
                />
              </div>

              {settings.safety_checkins && (
                <div className="pl-14 pt-4 border-t border-gray-100">
                  <p className="text-sm text-gray-600 mb-3">
                    Check-in every <span className="font-semibold">{settings.checkin_interval} hour{settings.checkin_interval > 1 ? 's' : ''}</span>
                  </p>
                  <Slider
                    value={[settings.checkin_interval]}
                    onValueChange={([val]) => updateSetting('checkin_interval', val)}
                    min={1}
                    max={12}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between mt-2 text-xs text-gray-400">
                    <span>1h</span>
                    <span>6h</span>
                    <span>12h</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Logout */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            variant="outline"
            onClick={handleLogout}
            className="w-full h-14 rounded-xl border-gray-200 text-red-500 hover:bg-red-50 hover:border-red-200"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </Button>
        </motion.div>
      </div>

      {/* Theme Sheet */}
      <Sheet open={showThemeSheet} onOpenChange={setShowThemeSheet}>
        <SheetContent side="bottom" className="h-auto rounded-t-3xl">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-xl font-bold">Choose Character</SheetTitle>
          </SheetHeader>

          <div className="relative aspect-square max-w-xs mx-auto mb-6">
            <img 
              src={CHARACTER_IMAGE} 
              alt="Characters" 
              className="w-full h-full object-cover rounded-3xl shadow-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pb-8">
            {characters.map((char) => (
              <motion.button
                key={char.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCharacterChange(char.id)}
                disabled={isSaving}
                className={`p-4 rounded-2xl border-2 transition-all ${
                  character === char.id 
                    ? 'border-current shadow-lg' 
                    : 'border-gray-200'
                }`}
                style={{ 
                  borderColor: character === char.id ? char.color : undefined,
                  backgroundColor: character === char.id ? `${char.color}20` : undefined
                }}
              >
                <div 
                  className="w-8 h-8 rounded-full mx-auto mb-2"
                  style={{ backgroundColor: char.color }}
                />
                <span className="font-medium text-gray-800">{char.name}</span>
              </motion.button>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <BottomNav activePage="Settings" />
    </div>
  );
}

export default function Settings() {
  return (
    <ThemeProvider>
      <SettingsContent />
    </ThemeProvider>
  );
}