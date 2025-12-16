import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../theme/ThemeContext';
import { ShieldAlert } from 'lucide-react';

export default function SOSButton({ onTrigger, onLongPress }) {
  const { theme } = useTheme();
  const [isPressing, setIsPressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const pressTimer = useRef(null);
  const progressInterval = useRef(null);

  const handlePressStart = () => {
    setIsPressing(true);
    setProgress(0);
    
    progressInterval.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval.current);
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    pressTimer.current = setTimeout(() => {
      onLongPress?.();
      setIsPressing(false);
      setProgress(0);
    }, 1500);
  };

  const handlePressEnd = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
    }
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
    }
    
    if (isPressing && progress < 100) {
      onTrigger?.();
    }
    
    setIsPressing(false);
    setProgress(0);
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer pulse rings */}
      <AnimatePresence>
        {isPressing && (
          <>
            <motion.div
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 1, repeat: Infinity }}
              className="absolute w-40 h-40 rounded-full"
              style={{ backgroundColor: theme.primary }}
            />
            <motion.div
              initial={{ scale: 1, opacity: 0.4 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.3 }}
              className="absolute w-40 h-40 rounded-full"
              style={{ backgroundColor: theme.primary }}
            />
          </>
        )}
      </AnimatePresence>

      {/* Progress ring */}
      <svg className="absolute w-44 h-44" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="#f3f4f6"
          strokeWidth="4"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={theme.primaryDark}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${progress * 2.83} 283`}
          transform="rotate(-90 50 50)"
        />
      </svg>

      {/* Main button */}
      <motion.button
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        whileTap={{ scale: 0.95 }}
        className="relative w-36 h-36 rounded-full shadow-2xl flex items-center justify-center z-10"
        style={{ 
          background: `linear-gradient(145deg, ${theme.primary}, ${theme.primaryDark})`,
          boxShadow: `0 10px 40px ${theme.primary}66`
        }}
      >
        <div className="flex flex-col items-center text-white">
          <ShieldAlert className="w-12 h-12 mb-1" />
          <span className="text-xl font-bold tracking-wide">SOS</span>
        </div>
      </motion.button>

      <p className="absolute -bottom-10 text-xs text-gray-400 text-center">
        Tap or hold for emergency
      </p>
    </div>
  );
}