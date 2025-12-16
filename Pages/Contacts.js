import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useTheme, ThemeProvider } from '@/components/theme/ThemeContext';
import BottomNav from '@/components/navigation/BottomNav';
import ContactCard from '@/components/contacts/ContactCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Plus, X, Loader2, User, Phone, Heart, Bell, MapPin, Mic, Video, Trash2 } from 'lucide-react';

const permissions = [
  { key: 'notify_on_alert', icon: Bell, label: 'Send Notification' },
  { key: 'call_on_alert', icon: Phone, label: 'Auto Call' },
  { key: 'share_location', icon: MapPin, label: 'Share Location' },
  { key: 'share_audio', icon: Mic, label: 'Share Audio' },
  { key: 'share_video', icon: Video, label: 'Share Video' },
];

function ContactsContent() {
  const { theme } = useTheme();
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSheet, setShowSheet] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    relationship: '',
    notify_on_alert: true,
    call_on_alert: false,
    share_location: true,
    share_audio: false,
    share_video: false,
    is_best_friend: false
  });

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const data = await base44.entities.EmergencyContact.list('-created_date');
      setContacts(data);
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      relationship: '',
      notify_on_alert: true,
      call_on_alert: false,
      share_location: true,
      share_audio: false,
      share_video: false,
      is_best_friend: false
    });
    setEditingContact(null);
  };

  const handleOpenSheet = (contact = null) => {
    if (contact) {
      setEditingContact(contact);
      setFormData({
        name: contact.name,
        phone: contact.phone,
        relationship: contact.relationship || '',
        notify_on_alert: contact.notify_on_alert ?? true,
        call_on_alert: contact.call_on_alert ?? false,
        share_location: contact.share_location ?? true,
        share_audio: contact.share_audio ?? false,
        share_video: contact.share_video ?? false,
        is_best_friend: contact.is_best_friend ?? false
      });
    } else {
      resetForm();
    }
    setShowSheet(true);
  };

  const handleCloseSheet = () => {
    setShowSheet(false);
    resetForm();
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (editingContact) {
        await base44.entities.EmergencyContact.update(editingContact.id, formData);
      } else {
        await base44.entities.EmergencyContact.create(formData);
      }
      await loadContacts();
      handleCloseSheet();
    } catch (error) {
      console.error('Error saving contact:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingContact) return;
    setIsSaving(true);
    try {
      await base44.entities.EmergencyContact.delete(editingContact.id);
      await loadContacts();
      handleCloseSheet();
    } catch (error) {
      console.error('Error deleting contact:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleBestFriend = async (contact) => {
    try {
      const newValue = !contact.is_best_friend;
      const updateData = { is_best_friend: newValue };
      
      if (newValue) {
        updateData.notify_on_alert = true;
        updateData.call_on_alert = true;
        updateData.share_location = true;
        updateData.share_audio = true;
        updateData.share_video = true;
      }
      
      await base44.entities.EmergencyContact.update(contact.id, updateData);
      await loadContacts();
    } catch (error) {
      console.error('Error updating contact:', error);
    }
  };

  const handleBestFriendToggle = (value) => {
    if (value) {
      setFormData({
        ...formData,
        is_best_friend: true,
        notify_on_alert: true,
        call_on_alert: true,
        share_location: true,
        share_audio: true,
        share_video: true
      });
    } else {
      setFormData({ ...formData, is_best_friend: false });
    }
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
            <p className="text-gray-500 text-sm mt-1">{contacts.length} emergency contacts</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => handleOpenSheet()}
            className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg"
            style={{ backgroundColor: theme.primary }}
          >
            <Plus className="w-6 h-6 text-white" />
          </motion.button>
        </div>
      </div>

      {/* Contacts List */}
      <div className="px-6 py-6">
        {contacts.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
            <div 
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4"
              style={{ backgroundColor: theme.primaryLight }}
            >
              <User className="w-8 h-8" style={{ color: theme.primaryDark }} />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">No contacts yet</h3>
            <p className="text-sm text-gray-500 mb-4">Add emergency contacts to alert during SOS</p>
            <Button
              onClick={() => handleOpenSheet()}
              className="text-white"
              style={{ backgroundColor: theme.primary }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Contact
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {contacts.map((contact, index) => (
              <motion.div
                key={contact.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <ContactCard 
                  contact={contact}
                  onEdit={handleOpenSheet}
                  onToggleBestFriend={handleToggleBestFriend}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Sheet */}
      <Sheet open={showSheet} onOpenChange={setShowSheet}>
        <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-xl font-bold">
              {editingContact ? 'Edit Contact' : 'Add Contact'}
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-6 pb-8">
            {/* Basic Info */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-gray-700">Name</Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Contact name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="pl-12 h-14 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="pl-12 h-14 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700">Relationship</Label>
                <div className="relative">
                  <Heart className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="e.g., Mom, Partner, Friend"
                    value={formData.relationship}
                    onChange={(e) => setFormData({...formData, relationship: e.target.value})}
                    className="pl-12 h-14 rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* Best Friend Toggle */}
            <div 
              className="p-4 rounded-2xl border-2 transition-all"
              style={{ 
                borderColor: formData.is_best_friend ? theme.primary : '#E5E7EB',
                backgroundColor: formData.is_best_friend ? `${theme.primary}10` : 'white'
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: theme.primaryLight }}
                  >
                    <Heart className="w-5 h-5" style={{ color: theme.primaryDark }} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">Best Friend Mode</p>
                    <p className="text-sm text-gray-500">Continuous live location sharing</p>
                  </div>
                </div>
                <Switch
                  checked={formData.is_best_friend}
                  onCheckedChange={handleBestFriendToggle}
                />
              </div>
            </div>

            {/* Alert Permissions */}
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Alert Permissions</h3>
              <p className="text-sm text-gray-500 mb-4">These activate only when an alert is triggered</p>
              
              <div className="space-y-3">
                {permissions.map((perm) => (
                  <div 
                    key={perm.key}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <perm.icon className="w-5 h-5 text-gray-500" />
                      <span className="font-medium text-gray-700">{perm.label}</span>
                    </div>
                    <Switch
                      checked={formData[perm.key]}
                      onCheckedChange={(val) => setFormData({...formData, [perm.key]: val})}
                      disabled={formData.is_best_friend}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-4">
              <Button
                onClick={handleSave}
                disabled={isSaving || !formData.name || !formData.phone}
                className="w-full h-14 rounded-xl text-white font-semibold text-lg"
                style={{ backgroundColor: theme.primary }}
              >
                {isSaving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  editingContact ? 'Save Changes' : 'Add Contact'
                )}
              </Button>

              {editingContact && (
                <Button
                  variant="outline"
                  onClick={handleDelete}
                  disabled={isSaving}
                  className="w-full h-14 rounded-xl text-red-500 border-red-200 hover:bg-red-50"
                >
                  <Trash2 className="w-5 h-5 mr-2" />
                  Delete Contact
                </Button>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <BottomNav activePage="Contacts" />
    </div>
  );
}

export default function Contacts() {
  return (
    <ThemeProvider>
      <ContactsContent />
    </ThemeProvider>
  );
}