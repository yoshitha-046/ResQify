import React, { createContext, useContext, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const characterThemes = {
  bubbles: {
    primary: '#7DD3FC', // sky blue
    primaryLight: '#E0F2FE',
    primaryDark: '#0284C7',
    gradient: 'from-sky-400 to-cyan-300'
  },
  blossom: {
    primary: '#FDA4AF', // coral pink
    primaryLight: '#FFE4E6',
    primaryDark: '#E11D48',
    gradient: 'from-rose-400 to-pink-300'
  },
  bunny: {
    primary: '#C4B5FD', // lavender
    primaryLight: '#EDE9FE',
    primaryDark: '#7C3AED',
    gradient: 'from-violet-400 to-purple-300'
  },
  buttercup: {
    primary: '#BEF264', // lime green
    primaryLight: '#ECFCCB',
    primaryDark: '#65A30D',
    gradient: 'from-lime-400 to-green-300'
  }
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [character, setCharacter] = useState('bubbles');
  const [layout, setLayout] = useState('classic');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserTheme();
  }, []);

  const loadUserTheme = async () => {
    try {
      const profiles = await base44.entities.UserProfile.list();
      if (profiles.length > 0) {
        setCharacter(profiles[0].character || 'bubbles');
        setLayout(profiles[0].layout || 'classic');
      }
    } catch (error) {
      console.log('No profile found');
    } finally {
      setIsLoading(false);
    }
  };

  const theme = characterThemes[character] || characterThemes.bubbles;

  return (
    <ThemeContext.Provider value={{ 
      character, 
      setCharacter, 
      layout, 
      setLayout, 
      theme, 
      isLoading,
      refreshTheme: loadUserTheme 
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

export { characterThemes };