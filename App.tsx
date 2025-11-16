import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Header from './components/Header';
import CaskCard from './components/CaskCard';
import TotalSummary from './components/TotalSummary';
import HistoryLog from './components/HistoryLog';
import DailySummary from './components/DailySummary';
import OperationSelector from './components/OperationSelector';
import { CASK_NAMES, ERU_VALUES, INITIAL_COUNTS, REPAIR_NAMES } from './constants';
import { CaskName, RepairName, CaskCounts, DailyEntry } from './types';

const STORAGE_KEY = 'eruCaskCounterHistory';

const BananaMascot = () => (
    <div 
        className="fixed -bottom-20 -right-20 opacity-5 pointer-events-none transform -rotate-12"
        style={{ zIndex: 0 }}
        aria-hidden="true"
    >
        <svg width="600" height="600" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <g transform="translate(10, 10)">
                <path d="M60,150 C20,70 180,70 140,150 Q100,190 60,150 Z" fill="#FDE047"/>
                <path d="M90,70 C95,60 105,60 100,70 L98,82" stroke="#A16207" strokeWidth="8" fill="none" strokeLinecap="round" />
                <circle cx="85" cy="115" r="7" fill="#111827" />
                <circle cx="115" cy="115" r="7" fill="#111827" />
                <path d="M 90,135 Q 100,150 110,135" stroke="#111827" strokeWidth="5" fill="none" strokeLinecap="round" />
            </g>
        </svg>
  </div>
);

function App() {
  const [counts, setCounts] = useState<CaskCounts>(INITIAL_COUNTS);
  const [viewMode, setViewMode] = useState<'standard' | 'quick'>('standard');
  const [selectedOperation, setSelectedOperation] = useState<RepairName>(REPAIR_NAMES[0]);
  const [historicalEntries, setHistoricalEntries] = useState<DailyEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Failed to load history from localStorage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(historicalEntries));
    } catch (error) {
      console.error("Failed to save history to localStorage", error);
    }
  }, [historicalEntries]);

  const handleCountChange = useCallback((caskName: CaskName, repairName: RepairName, value: number) => {
    const newCount = Math.max(0, value); // Ensure count is not negative
    setCounts(prevCounts => ({
      ...prevCounts,
      [caskName]: {
        ...prevCounts[caskName],
        [repairName]: newCount,
      },
    }));
  }, []);

  const resetAllCounts = useCallback(() => {
    setCounts(INITIAL_COUNTS);
  }, []);

  const totalEru = useMemo(() => {
    let total = 0;
    for (const caskName of CASK_NAMES) {
      for (const repairName of REPAIR_NAMES) {
        const count = counts[caskName][repairName] || 0;
        const eruValue = ERU_VALUES[caskName][repairName] || 0;
        total += count * eruValue;
      }
    }
    return total;
  }, [counts]);

  const caskTotals = useMemo(() => {
    return CASK_NAMES.reduce((acc, caskName) => {
      acc[caskName] = REPAIR_NAMES.reduce((caskTotal, repairName) => {
        const count = counts[caskName][repairName] || 0;
        const eruValue = ERU_VALUES[caskName][repairName] || 0;
        return caskTotal + count * eruValue;
      }, 0);
      return acc;
    }, {} as Record<CaskName, number>);
  }, [counts]);

  const handleSaveDay = useCallback(() => {
    if (totalEru <= 0) return;

    const newEntry: DailyEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      counts,
      totalEru,
    };

    setHistoricalEntries(prevEntries => [newEntry, ...prevEntries]);
    resetAllCounts();
  }, [counts, totalEru, resetAllCounts]);

  const handleDeleteEntry = useCallback((id: string) => {
    setHistoricalEntries(prevEntries => prevEntries.filter(entry => entry.id !== id));
  }, []);

  const handleClearHistory = useCallback(() => {
    if (window.confirm('Are you sure you want to delete all historical entries? This cannot be undone.')) {
      setHistoricalEntries([]);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans relative overflow-hidden">
      <BananaMascot />
      <Header 
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      <main className="container mx-auto p-4 pb-48 relative z-10">
        {viewMode === 'quick' && (
          <OperationSelector 
            operations={REPAIR_NAMES}
            selectedOperation={selectedOperation}
            onOperationChange={setSelectedOperation}
          />
        )}
        <div className={`grid gap-6 items-start ${viewMode === 'quick' ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
          {CASK_NAMES.map(caskName => (
            <CaskCard
              key={caskName}
              caskName={caskName}
              counts={counts[caskName]}
              onCountChange={handleCountChange}
              caskTotalEru={caskTotals[caskName]}
              viewMode={viewMode}
              selectedOperation={selectedOperation}
            />
          ))}
        </div>

        <DailySummary 
          caskTotals={caskTotals}
          totalEru={totalEru}
        />

        <HistoryLog 
          entries={historicalEntries}
          onDelete={handleDeleteEntry}
          onClearAll={handleClearHistory}
        />
      </main>
      <TotalSummary 
        totalEru={totalEru} 
        onReset={resetAllCounts}
        onSave={handleSaveDay}
        counts={counts}
       />
    </div>
  );
}

export default App;
