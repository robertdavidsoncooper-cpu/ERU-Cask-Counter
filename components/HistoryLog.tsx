import React, { useState, useMemo } from 'react';
import { DailyEntry } from '../types';
import HistoryItem from './HistoryItem';
import { CASK_NAMES, REPAIR_NAMES, ERU_VALUES } from '../constants';

interface HistoryLogProps {
  entries: DailyEntry[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

const ChevronDownIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const ExportIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);


const HistoryLog: React.FC<HistoryLogProps> = ({ entries, onDelete, onClearAll }) => {
    const [isOpen, setIsOpen] = useState(true);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const handleResetFilters = () => {
        setStartDate('');
        setEndDate('');
    };

    const handleExportAll = () => {
        if (entries.length === 0) return;

        const headers = ['Date', 'Cask Name', 'Repair Name', 'Count', 'ERU per Unit', 'Row Total ERU'];
        const csvRows = [headers.join(',')];

        // Use original entries array for a full export, not filteredEntries
        entries.forEach(entry => {
            const entryDate = new Date(entry.date).toISOString().split('T')[0]; // Format as YYYY-MM-DD
            
            CASK_NAMES.forEach(caskName => {
                REPAIR_NAMES.forEach(repairName => {
                    const count = entry.counts[caskName]?.[repairName] || 0;
                    if (count > 0) {
                        const eruValue = ERU_VALUES[caskName][repairName];
                        const rowTotal = count * eruValue;
                        const row = [
                            entryDate,
                            `"${caskName}"`, // Enclose in quotes for safety
                            `"${repairName}"`,
                            count,
                            eruValue.toFixed(2),
                            rowTotal.toFixed(2)
                        ];
                        csvRows.push(row.join(','));
                    }
                });
            });
        });

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'eru_history_export.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredEntries = useMemo(() => {
        return entries.filter(entry => {
            const entryDate = entry.date.substring(0, 10); // YYYY-MM-DD format for string comparison
            if (startDate && entryDate < startDate) {
                return false;
            }
            if (endDate && entryDate > endDate) {
                return false;
            }
            return true;
        });
    }, [entries, startDate, endDate]);

    if (entries.length === 0) {
        return (
            <div className="mt-8 text-center text-gray-500 py-8">
                <p className="text-lg">No saved entries yet.</p>
                <p className="text-sm">Complete a day's work and click 'Save Day' to start your history log.</p>
            </div>
        );
    }
    
    return (
        <div className="mt-8 bg-gray-800 border border-gray-700 rounded-lg shadow-lg">
            <button 
                className="w-full flex justify-between items-center p-4 text-left"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
            >
                <h3 className="text-xl font-bold text-amber-400">Daily History</h3>
                <div className="flex items-center gap-2 sm:gap-4">
                    <button
                        onClick={(e) => { e.stopPropagation(); handleExportAll(); }}
                        className="text-sm text-cyan-400 hover:text-cyan-300 hover:underline disabled:text-gray-500 disabled:cursor-not-allowed flex items-center gap-1.5"
                        aria-label="Export all history to CSV"
                        disabled={entries.length === 0}
                    >
                        <ExportIcon className="w-4 h-4" />
                        <span className="hidden sm:inline">Export All</span>
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onClearAll(); }}
                        className="text-sm text-red-400 hover:text-red-300 hover:underline disabled:text-gray-500 disabled:cursor-not-allowed"
                        aria-label="Clear all history"
                        disabled={entries.length === 0}
                    >
                        Clear All
                    </button>
                    <ChevronDownIcon className={`w-6 h-6 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </div>
            </button>
            {isOpen && (
                <div className="border-t border-gray-700 p-2 sm:p-4">
                    <div className="mb-4 p-3 bg-gray-900/50 rounded-md">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 items-end">
                            <div className="md:col-span-2">
                                <label htmlFor="start-date" className="block text-xs font-medium text-gray-400 mb-1">Start Date</label>
                                <input 
                                    type="date" 
                                    id="start-date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-600 rounded-md py-1 px-2 text-white focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-sm"
                                    aria-label="Filter start date"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label htmlFor="end-date" className="block text-xs font-medium text-gray-400 mb-1">End Date</label>
                                <input 
                                    type="date" 
                                    id="end-date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-600 rounded-md py-1 px-2 text-white focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-sm"
                                    aria-label="Filter end date"
                                />
                            </div>
                            <div className="md:col-span-1">
                                <button 
                                    onClick={handleResetFilters}
                                    className="w-full text-sm text-cyan-400 hover:text-cyan-300 hover:underline disabled:text-gray-500 disabled:cursor-not-allowed py-1.5 px-2 rounded-md bg-gray-700/50 hover:bg-gray-700 transition-colors"
                                    disabled={!startDate && !endDate}
                                    aria-label="Reset date filters"
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    </div>

                    {filteredEntries.length > 0 ? (
                        <div className="space-y-3">
                            {filteredEntries.map((entry) => (
                                <HistoryItem 
                                    key={entry.id}
                                    entry={entry}
                                    onDelete={() => onDelete(entry.id)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 py-6">
                            <p>No entries found for the selected date range.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HistoryLog;