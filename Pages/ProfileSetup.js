import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, ArrowRight, ArrowLeft, MapPin, Lock, LayoutGrid, Grid3X3, LayoutList, User } from 'lucide-react';
import { characterThemes } from '@/components/theme/ThemeContext';

const CHARACTER_IMAGE = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_694131f43a6896faf3bd747d/b45c4d369_powerpuff.jpg';

const characters = [
  { id: 'bubbles', name: 'Bubbles', color: '#7DD3FC', position: 'top-left' },
  { id: 'blossom', name: 'Blossom', color: '#FDA4AF', position: 'top-right' },
  { id: 'bunny', name: 'Bunny', color: '#C4B5FD', position: 'bottom-left' },
  { id: 'buttercup', name: 'Buttercup', color: '#BEF264', position: 'bottom-right' }
];

const layouts = [
  { id: 'classic', name: 'Classic', icon: LayoutGrid, description: 'Large SOS with quick actions' },
  { id: 'minimal', name: 'Minimal', icon: Grid3X3, description: 'Clean and simple design' },
  { id: 'compact', name: 'Compact', icon: LayoutList, description: 'More info at a glance' }
];

export default function ProfileSetup() {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [existingProfile, setExistingProfile] = useState(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    character: '',
    layout: 'classic',
    name: '',
    sos_pin: '',
    home_address: ''
  });

  useEffect(() => {
    checkExistingProfile();
  }, []);

  const checkExistingProfile = async () => {
    try {
      const profiles = await base44.entities.UserProfile.list();
      if (profiles.length > 0) {
        if (profiles[0].setup_complete) {
          navigate(createPageUrl('Home'));
          return;
        }
        setExistingProfile(profiles[0]);
        setFormData({
          character: profiles[0].character || '',
          layout: profiles[0].layout || 'classic',
          name: profiles[0].name || '',
          sos_pin: profiles[0].sos_pin || '',
          home_address: profiles[0].home_address || ''
        });
      }
    } catch (error) {
      console.log('No existing profile');
    }
  };

  const theme = formData.character ? characterThemes[formData.character] : characterThemes.blossom;

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      const profileData = {
        ...formData,
        setup_complete: true
      };

      if (existingProfile) {
        await base44.entities.UserProfile.update(existingProfile.id, profileData);
      } else {
        await base44.entities.UserProfile.create(profileData);
      }
      
      navigate(createPageUrl('Home'));
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1: return !!formData.character;
      case 2: return !!formData.layout;
      case 3: return formData.name && formData.sos_pin.length === 4 && formData.home_address;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-y-auto">
      <div className="min-h-screen flex flex-col p-6 pb-10">
        {/* Progress indicator */}
        <div className="flex items-center gap-2 mb-8 pt-4">
          {[1, 2, 3].map((s) => (
            <React.Fragment key={s}>
              <motion.div
                animate={{ 
                  backgroundColor: s <= step ? theme.primary : '#E5E7EB',
                  scale: s === step ? 1.1 : 1
                }}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
              >
                {s < step ? <Check className="w-5 h-5" /> : s}
              </motion.div>
              {s < 3 && (
                <div 
                  className="flex-1 h-1 rounded-full transition-colors"
                  style={{ backgroundColor: s < step ? theme.primary : '#E5E7EB' }}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Character Selection */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1"
            >
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Guardian</h1>
              <p className="text-gray-500 mb-8">Select a character to personalize your app theme</p>

              <div className="relative aspect-square max-w-xs mx-auto mb-8">
                <img 
                  src={CHARACTER_IMAGE} 
                  alt="Characters" 
                  className="w-full h-full object-cover rounded-3xl shadow-lg"
                />
                
                {/* Character selection overlays */}
                <div className="absolute inset-0 grid grid-cols-2 gap-1 p-1">
                  {characters.map((char) => (
                    <button
                      key={char.id}
                      onClick={() => setFormData({...formData, character: char.id})}
                      className={`rounded-2xl transition-all ${
                        formData.character === char.id 
                          ? 'ring-4 ring-offset-2 bg-white/20' 
                          : 'hover:bg-white/10'
                      }`}
                      style={{ 
                        ringColor: formData.character === char.id ? char.color : 'transparent'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {characters.map((char) => (
                  <motion.button
                    key={char.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({...formData, character: char.id})}
                    className={`p-4 rounded-2xl border-2 transition-all ${
                      formData.character === char.id 
                        ? 'border-current shadow-lg' 
                        : 'border-gray-200'
                    }`}
                    style={{ 
                      borderColor: formData.character === char.id ? char.color : undefined,
                      backgroundColor: formData.character === char.id ? `${char.color}20` : undefined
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
            </motion.div>
          )}

          {/* Step 2: Layout Selection */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1"
            >
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Layout</h1>
              <p className="text-gray-500 mb-8">Select how your home screen looks</p>

              <div className="space-y-4">
                {layouts.map((layout) => (
                  <motion.button
                    key={layout.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({...formData, layout: layout.id})}
                    className={`w-full p-5 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                      formData.layout === layout.id 
                        ? 'shadow-lg' 
                        : 'border-gray-200'
                    }`}
                    style={{ 
                      borderColor: formData.layout === layout.id ? theme.primary : undefined,
                      backgroundColor: formData.layout === layout.id ? `${theme.primary}15` : undefined
                    }}
                  >
                    <div 
                      className="w-14 h-14 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: theme.primaryLight }}
                    >
                      <layout.icon className="w-7 h-7" style={{ color: theme.primaryDark }} />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-800">{layout.name}</h3>
                      <p className="text-sm text-gray-500">{layout.description}</p>
                    </div>
                    {formData.layout === layout.id && (
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: theme.primary }}
                      >
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 3: Profile Details */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1"
            >
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Profile</h1>
              <p className="text-gray-500 mb-8">Essential details for your safety</p>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-gray-700">Your Name</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="text"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="pl-12 h-14 rounded-xl border-gray-200"
                      style={{ 
                        '--tw-ring-color': theme.primary 
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">SOS Cancel PIN (4 digits)</Label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="password"
                      placeholder="Enter 4-digit PIN"
                      maxLength={4}
                      value={formData.sos_pin}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setFormData({...formData, sos_pin: val});
                      }}
                      className="pl-12 h-14 rounded-xl border-gray-200"
                    />
                  </div>
                  <p className="text-xs text-gray-500">This PIN will be used to cancel emergency alerts</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">Home Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="text"
                      placeholder="Enter your home address"
                      value={formData.home_address}
                      onChange={(e) => setFormData({...formData, home_address: e.target.value})}
                      className="pl-12 h-14 rounded-xl border-gray-200"
                    />
                  </div>
                  <p className="text-xs text-gray-500">Required for emergency services</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="flex gap-3 mt-8">
          {step > 1 && (
            <Button
              variant="outline"
              onClick={handleBack}
              className="h-14 px-6 rounded-xl border-gray-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          )}
          
          <Button
            onClick={step === 3 ? handleComplete : handleNext}
            disabled={!canProceed() || isLoading}
            className="flex-1 h-14 rounded-xl text-white font-semibold text-lg shadow-lg"
            style={{ 
              background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})`,
              boxShadow: `0 10px 30px ${theme.primary}40`
            }}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <div className="flex items-center gap-2">
                <span>{step === 3 ? 'Complete Setup' : 'Continue'}</span>
                <ArrowRight className="w-5 h-5" />
              </div>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}