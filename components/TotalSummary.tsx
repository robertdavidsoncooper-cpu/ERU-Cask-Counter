import React, { useState } from 'react';
import { CaskCounts } from '../types';
import { CASK_NAMES, REPAIR_NAMES, ERU_SERVICE_UUID, ERU_CHARACTERISTIC_UUID } from '../constants';

interface TotalSummaryProps {
  totalEru: number;
  onReset: () => void;
  onSave: () => void;
  counts: CaskCounts;
}

const ShareIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
      <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
    </svg>
);

const BluetoothIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M13.162 3.862a1.5 1.5 0 0 0-2.324 0L6.34 8.36a1.5 1.5 0 0 0 1.06 2.56h2.84v6.16l-2.5-2.5a1.5 1.5 0 0 0-2.122 2.12l4.75 4.75a1.5 1.5 0 0 0 2.122 0l4.75-4.75a1.5 1.5 0 0 0-2.122-2.12l-2.5 2.5V10.92h2.84a1.5 1.5 0 0 0 1.06-2.56l-4.498-4.498ZM12 5.984l2.379 2.378H9.62L12 5.984Zm0 12.032l-2.379-2.378h4.758L12 18.016Z" />
    </svg>
);

const TotalSummary: React.FC<TotalSummaryProps> = ({ totalEru, onReset, onSave, counts }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [btStatus, setBtStatus] = useState<'idle' | 'connecting' | 'sending' | 'sent' | 'error'>('idle');

  const generateSummaryText = () => {
    let summaryText = `ERU Daily Summary\nTotal ERU: ${totalEru.toFixed(2)}\n\n--- Breakdown ---\n`;
    let hasEntries = false;

    CASK_NAMES.forEach(caskName => {
        const repairsForCask = REPAIR_NAMES
            .map(repairName => ({
                name: repairName,
                count: counts[caskName]?.[repairName] || 0
            }))
            .filter(r => r.count > 0);

        if (repairsForCask.length > 0) {
            hasEntries = true;
            summaryText += `\n- ${caskName}:\n`;
            repairsForCask.forEach(repair => {
                summaryText += `  - ${repair.name}: ${repair.count} units\n`;
            });
        }
    });

    if (!hasEntries) {
        summaryText = `ERU Daily Summary\nTotal ERU: ${totalEru.toFixed(2)}\n\n(No individual items counted)`;
    }
    return summaryText;
  }

  const handleShare = async () => {
    if (totalEru <= 0) return;
    const summaryText = generateSummaryText();

    if (navigator.share) {
        try {
            await navigator.share({
                title: 'ERU Daily Summary',
                text: summaryText,
            });
        } catch (error) {
            console.log('Web Share API cancelled or failed:', error);
        }
    } else {
        try {
            await navigator.clipboard.writeText(summaryText);
            setCopyStatus('copied');
            setTimeout(() => setCopyStatus('idle'), 2500);
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            setCopyStatus('error');
            alert('Could not copy summary to clipboard. Your browser might not support this feature or permission was denied.');
            setTimeout(() => setCopyStatus('idle'), 3000);
        }
    }
  };
  
  const handleBluetoothShare = async () => {
    // Fix: Cast navigator to any to access the bluetooth property, which is not in the default TS types.
    if (!(navigator as any).bluetooth) {
      alert('Web Bluetooth API is not available on this browser.');
      return;
    }
    if (totalEru <= 0) return;
    
    const summaryText = generateSummaryText();
    let gattServer = null;

    try {
        setBtStatus('connecting');
        // Fix: Cast navigator to any to access the bluetooth property, which is not in the default TS types.
        const device = await (navigator as any).bluetooth.requestDevice({
            filters: [{ services: [ERU_SERVICE_UUID] }],
            optionalServices: [ERU_SERVICE_UUID]
        });

        if (!device.gatt) {
          throw new Error("GATT server not found on device.");
        }

        gattServer = await device.gatt.connect();
        const service = await gattServer.getPrimaryService(ERU_SERVICE_UUID);
        const characteristic = await service.getCharacteristic(ERU_CHARACTERISTIC_UUID);

        setBtStatus('sending');
        const encoder = new TextEncoder();
        await characteristic.writeValue(encoder.encode(summaryText));
        
        setBtStatus('sent');
        setTimeout(() => setBtStatus('idle'), 2500);

    } catch (error) {
        console.error('Bluetooth share failed:', error);
        setBtStatus('error');
        setTimeout(() => setBtStatus('idle'), 3000);
    } finally {
        if (gattServer?.connected) {
            gattServer.disconnect();
        }
    }
  };

  const canShare = typeof navigator.share === 'function';
  let shareButtonText: string;
  
  if (canShare) {
      shareButtonText = 'Share';
  } else {
      switch(copyStatus) {
          case 'copied': 
              shareButtonText = 'Copied!';
              break;
          case 'error':
              shareButtonText = 'Error';
              break;
          default:
              shareButtonText = 'Copy Summary';
      }
  }

  let btButtonText: string;
  switch (btStatus) {
      case 'connecting':
          btButtonText = 'Connecting...';
          break;
      case 'sending':
          btButtonText = 'Sending...';
          break;
      case 'sent':
          btButtonText = 'Sent!';
          break;
      case 'error':
          btButtonText = 'Error';
          break;
      default:
          btButtonText = 'BT Share';
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 bg-gray-800/80 backdrop-blur-lg border-t border-gray-700 shadow-2xl shadow-black">
      <div className="container mx-auto p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-baseline space-x-4">
          <h2 className="text-xl md:text-2xl font-bold text-gray-300">Total ERU:</h2>
          <span className="text-3xl md:text-4xl font-extrabold text-amber-400 tracking-tight">
            {totalEru.toFixed(2)}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
            <button
              onClick={handleShare}
              disabled={totalEru <= 0 || copyStatus !== 'idle'}
              className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-colors shadow-md flex items-center gap-2 disabled:bg-gray-500 disabled:cursor-not-allowed"
              aria-label="Share or copy total ERU summary"
            >
              <ShareIcon className="w-5 h-5" />
              {shareButtonText}
            </button>
            <button
                onClick={handleBluetoothShare}
                disabled={totalEru <= 0 || btStatus !== 'idle'}
                className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-colors shadow-md flex items-center gap-2 disabled:bg-gray-500 disabled:cursor-not-allowed"
                aria-label="Share summary via Bluetooth"
            >
                <BluetoothIcon className="w-5 h-5" />
                {btButtonText}
            </button>
            <button
                onClick={onSave}
                disabled={totalEru <= 0}
                className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 transition-colors shadow-md flex items-center gap-2 disabled:bg-gray-500 disabled:cursor-not-allowed"
                aria-label="Save current day's entry"
            >
              Save Day
            </button>
            <button
              onClick={onReset}
              className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 transition-colors shadow-md"
            >
              Reset
            </button>
        </div>
      </div>
    </div>
  );
};

export default TotalSummary;