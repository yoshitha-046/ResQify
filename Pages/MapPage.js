import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import { base44 } from '@/api/base44Client';
import { useTheme, ThemeProvider } from '@/components/theme/ThemeContext';
import BottomNav from '@/components/navigation/BottomNav';
import { Shield, Building2, Heart, MapPin, Users, Navigation, Loader2 } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const filters = [
  { id: 'police', label: 'Police', icon: Shield, color: '#3B82F6' },
  { id: 'hospital', label: 'Hospital', icon: Building2, color: '#EF4444' },
  { id: 'safe', label: 'Safe Zones', icon: Heart, color: '#22C55E' },
  { id: 'friends', label: 'Best Friends', icon: Users, color: '#A855F7' },
];

function MapRecenter({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 15);
    }
  }, [position, map]);
  return null;
}

function MapContent() {
  const { theme } = useTheme();
  const [activeFilters, setActiveFilters] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(true);
  const [bestFriends, setBestFriends] = useState([]);

  useEffect(() => {
    getUserLocation();
    loadBestFriends();
  }, []);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.watchPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
          setIsLocating(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setUserLocation([51.505, -0.09]); // Default to London
          setIsLocating(false);
        },
        { enableHighAccuracy: true }
      );
    } else {
      setUserLocation([51.505, -0.09]);
      setIsLocating(false);
    }
  };

  const loadBestFriends = async () => {
    try {
      const contacts = await base44.entities.EmergencyContact.filter({ is_best_friend: true });
      setBestFriends(contacts);
    } catch (error) {
      console.error('Error loading best friends:', error);
    }
  };

  const toggleFilter = (filterId) => {
    setActiveFilters(prev => 
      prev.includes(filterId) 
        ? prev.filter(f => f !== filterId)
        : [...prev, filterId]
    );
  };

  const createCustomIcon = (color, IconComponent) => {
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="background: ${color}; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.3); border: 3px solid white;">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
    });
  };

  const userIcon = L.divIcon({
    className: 'custom-marker',
    html: `<div style="background: ${theme.primary}; width: 24px; height: 24px; border-radius: 50%; border: 4px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.3);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

  // Mock nearby locations based on user position
  const getMockLocations = (type) => {
    if (!userLocation) return [];
    const [lat, lng] = userLocation;
    const offset = 0.01;
    
    switch (type) {
      case 'police':
        return [
          { position: [lat + offset, lng - offset], name: 'Central Police Station' },
          { position: [lat - offset * 0.5, lng + offset], name: 'East District Station' },
        ];
      case 'hospital':
        return [
          { position: [lat - offset, lng - offset * 0.5], name: 'City Hospital' },
          { position: [lat + offset * 0.8, lng + offset * 0.8], name: 'Medical Center' },
        ];
      case 'safe':
        return [
          { position: [lat + offset * 0.3, lng], name: 'Community Center' },
          { position: [lat, lng - offset * 0.6], name: 'Public Library' },
        ];
      default:
        return [];
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="px-4 pt-6 pb-4 bg-white shadow-sm z-10">
        <h1 className="text-xl font-bold text-gray-900 mb-4">Safety Map</h1>
        
        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {filters.map((filter) => {
            const isActive = activeFilters.includes(filter.id);
            return (
              <motion.button
                key={filter.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleFilter(filter.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                  isActive 
                    ? 'text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-700'
                }`}
                style={{ 
                  backgroundColor: isActive ? filter.color : undefined,
                  boxShadow: isActive ? `0 4px 14px ${filter.color}50` : undefined
                }}
              >
                <filter.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{filter.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative m-4 mb-20 rounded-2xl overflow-hidden shadow-lg border border-gray-200">
        {isLocating ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white z-20">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: theme.primary }} />
              <p className="text-gray-500">Finding your location...</p>
            </div>
          </div>
        ) : (
          userLocation && (
            <MapContainer
              center={userLocation}
              zoom={15}
              className="h-full w-full"
              zoomControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              <MapRecenter position={userLocation} />

              {/* User location */}
              <Marker position={userLocation} icon={userIcon}>
                <Popup>
                  <span className="font-medium">You are here</span>
                </Popup>
              </Marker>
              
              <Circle 
                center={userLocation} 
                radius={100} 
                pathOptions={{ 
                  color: theme.primary, 
                  fillColor: theme.primary, 
                  fillOpacity: 0.1 
                }} 
              />

              {/* Filtered locations */}
              {activeFilters.includes('police') && getMockLocations('police').map((loc, i) => (
                <Marker 
                  key={`police-${i}`} 
                  position={loc.position} 
                  icon={createCustomIcon('#3B82F6', Shield)}
                >
                  <Popup>{loc.name}</Popup>
                </Marker>
              ))}

              {activeFilters.includes('hospital') && getMockLocations('hospital').map((loc, i) => (
                <Marker 
                  key={`hospital-${i}`} 
                  position={loc.position} 
                  icon={createCustomIcon('#EF4444', Building2)}
                >
                  <Popup>{loc.name}</Popup>
                </Marker>
              ))}

              {activeFilters.includes('safe') && getMockLocations('safe').map((loc, i) => (
                <Marker 
                  key={`safe-${i}`} 
                  position={loc.position} 
                  icon={createCustomIcon('#22C55E', Heart)}
                >
                  <Popup>{loc.name}</Popup>
                </Marker>
              ))}

              {activeFilters.includes('friends') && bestFriends.map((friend, i) => {
                if (friend.latitude && friend.longitude) {
                  return (
                    <Marker 
                      key={`friend-${i}`} 
                      position={[friend.latitude, friend.longitude]} 
                      icon={createCustomIcon('#A855F7', Users)}
                    >
                      <Popup>{friend.name}</Popup>
                    </Marker>
                  );
                }
                return null;
              })}
            </MapContainer>
          )
        )}

        {/* Locate Me Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={getUserLocation}
          className="absolute bottom-4 right-4 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center z-10"
        >
          <Navigation className="w-5 h-5" style={{ color: theme.primary }} />
        </motion.button>
      </div>

      <BottomNav activePage="MapPage" />
    </div>
  );
}

export default function MapPage() {
  return (
    <ThemeProvider>
      <MapContent />
    </ThemeProvider>
  );
}