
import React, { useState } from 'react';
import { DailyEntry } from '../types';
import { CASK_NAMES, REPAIR_NAMES, ERU_VALUES } from '../constants';

interface HistoryItemProps {
  entry: DailyEntry;
  onDelete: () => void;
}

const TrashIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const HistoryItem: React.FC<HistoryItemProps> = ({ entry, onDelete }) => {
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const formattedDate = new Date(entry.date).toLocaleDateString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric',
    });

    const hasCounts = CASK_NAMES.some(caskName => 
        REPAIR_NAMES.some(repairName => entry.counts[caskName][repairName] > 0)
    );

    return (
        <div className="bg-gray-900/50 border border-gray-700 rounded-md p-3">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <p className="font-semibold text-gray-300">{formattedDate}</p>
                    <p className="text-amber-500 font-bold text-lg">{entry.totalEru.toFixed(2)} ERU</p>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-3">
                    {hasCounts && (
                         <button 
                            onClick={() => setIsDetailsOpen(!isDetailsOpen)}
                            className="text-sm text-cyan-400 hover:underline whitespace-nowrap"
                        >
                            {isDetailsOpen ? 'Hide Details' : 'Show Details'}
                        </button>
                    )}
                    <button 
                        onClick={onDelete}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/50 rounded-full transition-colors"
                        aria-label={`Delete entry from ${formattedDate}`}
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
            {isDetailsOpen && hasCounts && (
                <div className="mt-3 pt-3 border-t border-gray-700/50 text-sm">
                    <h4 className="font-semibold text-gray-400 mb-2">Details:</h4>
                    <div className="space-y-2 font-mono text-xs">
                        {CASK_NAMES.map(caskName => {
                            const repairs = REPAIR_NAMES
                                .map(repairName => ({
                                    name: repairName,
                                    count: entry.counts[caskName]?.[repairName] || 0
                                }))
                                .filter(r => r.count > 0);

                            if (repairs.length === 0) return null;

                            return (
                                <div key={caskName}>
                                    <p className="text-amber-300">{caskName}:</p>
                                    <ul className="pl-4 text-gray-300 list-disc list-inside">
                                        {repairs.map(repair => (
                                            <li key={repair.name}>
                                                {repair.name}: {repair.count} units ({ (repair.count * ERU_VALUES[caskName][repair.name]).toFixed(2) } ERU)
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
};

export default HistoryItem;
