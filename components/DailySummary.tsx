import React from 'react';
import { CaskName } from '../types';
import { CASK_NAMES } from '../constants';

interface DailySummaryProps {
  caskTotals: Record<CaskName, number>;
  totalEru: number;
}

const DailySummary: React.FC<DailySummaryProps> = ({ caskTotals, totalEru }) => {
  if (totalEru <= 0) {
    return null; // Don't render if there's nothing to summarize
  }

  const caskEntries = CASK_NAMES
    .map(caskName => ({
      name: caskName,
      eru: caskTotals[caskName],
      percentage: totalEru > 0 ? (caskTotals[caskName] / totalEru) * 100 : 0,
    }))
    .filter(entry => entry.eru > 0)
    .sort((a, b) => b.eru - a.eru); // Sort by highest ERU contribution

  return (
    <div className="my-8 bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-4 sm:p-6">
      <h3 className="text-xl font-bold text-amber-400 mb-4">Today's ERU Summary</h3>
      <div className="space-y-4">
        {caskEntries.map(cask => (
          <div key={cask.name}>
            <div className="flex justify-between items-baseline mb-1">
              <span className="font-semibold text-gray-300">{cask.name}</span>
              <span className="font-mono text-amber-400">{cask.eru.toFixed(2)} ERU</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2.5" role="progressbar" aria-label={`${cask.name} ERU contribution of ${cask.percentage.toFixed(1)}%`} aria-valuenow={cask.percentage} aria-valuemin={0} aria-valuemax={100}>
              <div 
                className="bg-amber-500 h-2.5 rounded-full" 
                style={{ width: `${cask.percentage}%` }}
              ></div>
            </div>
            <div className="text-right text-xs text-gray-500 mt-1">
              {cask.percentage.toFixed(1)}% of total
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DailySummary;
