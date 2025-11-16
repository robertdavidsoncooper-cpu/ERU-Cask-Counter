import React, { useState } from 'react';

const BarrelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3 text-amber-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 5h-2V4a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v1H7a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3zM8 8h8v1H8V8zm8 5H8v-1h8v1zm-1-3h-2v-1h2v1zM8 12h2v1H8v-1zm10 4H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V7h1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1z"/>
    </svg>
);

const ShareAppIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
      <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
    </svg>
);

const GridIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
);

const BoltIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5.268l4.06-4.06a1 1 0 011.414 1.414l-4.06 4.06H17a1 1 0 011 1v2a1 1 0 01-1 1h-2.14l4.06 4.06a1 1 0 01-1.414 1.414l-4.06-4.06V18a1 1 0 01-1.7.707l-7-15a1 1 0 011-1.414l7-1.001z" clipRule="evenodd" />
    </svg>
);

interface HeaderProps {
    viewMode: 'standard' | 'quick';
    onViewModeChange: (mode: 'standard' | 'quick') => void;
}

const Header: React.FC<HeaderProps> = ({ viewMode, onViewModeChange }) => {
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleShareApp = async () => {
      const shareData = {
          title: 'ERU Cask Counter',
          text: 'Check out this application for calculating cask repair ERUs.',
          url: window.location.href
      };

      if (navigator.share) {
          try {
              await navigator.share(shareData);
          } catch (error) {
              // The user probably canceled the share action, so we don't need to show an error.
              console.log('Web Share API cancelled.', error);
          }
      } else {
          // Fallback for browsers that don't support Web Share API
          try {
              await navigator.clipboard.writeText(window.location.href);
              setShareStatus('copied');
              setTimeout(() => setShareStatus('idle'), 2500);
          } catch (err) {
              console.error('Failed to copy URL:', err);
              setShareStatus('error');
              setTimeout(() => setShareStatus('idle'), 3000);
          }
      }
  };

  let shareButtonText = 'Share App';
  if (typeof navigator.share !== 'function') {
      switch (shareStatus) {
          case 'copied':
              shareButtonText = 'URL Copied!';
              break;
          case 'error':
              shareButtonText = 'Copy Error';
              break;
          default:
              shareButtonText = 'Copy URL';
      }
  }

  return (
    <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-20 shadow-lg shadow-black/20">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center">
            <BarrelIcon />
            <h1 className="text-2xl md:text-3xl font-bold text-amber-500 tracking-wider">
              ERU Cask Counter
            </h1>
        </div>
        <div className="flex items-center gap-2">
            <div className="flex items-center bg-gray-900/50 rounded-lg p-1">
                <button 
                    onClick={() => onViewModeChange('standard')}
                    className={`px-3 py-1.5 rounded-md text-sm font-semibold flex items-center gap-2 transition-colors ${viewMode === 'standard' ? 'bg-amber-600 text-white shadow' : 'text-gray-400 hover:bg-gray-700/50'}`}
                    aria-pressed={viewMode === 'standard'}
                    aria-label="Switch to Standard View"
                >
                    <GridIcon className="w-5 h-5" />
                    <span className="hidden md:inline">Standard</span>
                </button>
                <button 
                    onClick={() => onViewModeChange('quick')}
                    className={`px-3 py-1.5 rounded-md text-sm font-semibold flex items-center gap-2 transition-colors ${viewMode === 'quick' ? 'bg-amber-600 text-white shadow' : 'text-gray-400 hover:bg-gray-700/50'}`}
                    aria-pressed={viewMode === 'quick'}
                    aria-label="Switch to Quick Add View"
                >
                    <BoltIcon className="w-5 h-5" />
                    <span className="hidden md:inline">Quick Add</span>
                </button>
            </div>

            <button
                onClick={handleShareApp}
                disabled={shareStatus !== 'idle'}
                className="px-3 py-2 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-50 transition-colors shadow-md flex items-center gap-2 disabled:bg-gray-500 disabled:cursor-not-allowed"
                aria-label="Share this application"
            >
                <ShareAppIcon className="w-5 h-5" />
                <span className="hidden sm:inline">{shareButtonText}</span>
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
