import React from 'react';
import { ThemeProvider } from './components/theme/ThemeContext';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        :root {
          --safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);
        }
        
        .safe-area-bottom {
          padding-bottom: var(--safe-area-inset-bottom);
        }
        
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }

        /* Leaflet fixes */
        .leaflet-container {
          height: 100%;
          width: 100%;
          z-index: 1;
        }

        .custom-marker {
          background: transparent;
          border: none;
        }

        /* Mobile optimizations */
        @media (max-width: 640px) {
          html {
            font-size: 16px;
            -webkit-tap-highlight-color: transparent;
          }
          
          input, textarea, select {
            font-size: 16px !important;
          }
        }

        /* Smooth scrolling */
        html {
          scroll-behavior: smooth;
        }
        
        body {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>
      {children}
    </div>
  );
}