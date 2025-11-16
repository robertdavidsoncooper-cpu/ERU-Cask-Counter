import React from 'react';
import { CaskName, RepairName } from '../types';
import { ERU_VALUES, REPAIR_NAMES } from '../constants';

interface CaskCardProps {
  caskName: CaskName;
  counts: Record<RepairName, number>;
  onCountChange: (caskName: CaskName, repairName: RepairName, count: number) => void;
  caskTotalEru: number;
  viewMode: 'standard' | 'quick';
  selectedOperation?: RepairName;
}

const PlusIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);

const MinusIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
    </svg>
);

const RepairRow: React.FC<{
  caskName: CaskName;
  repairName: RepairName;
  count: number;
  onCountChange: (caskName: CaskName, repairName: RepairName, count: number) => void;
}> = ({ caskName, repairName, count, onCountChange }) => {
  
  const eruValue = ERU_VALUES[caskName][repairName] || 0;

  if (caskName === 'Shifters' && repairName !== 'Knockdown / Shifter') {
    return null;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseInt(e.target.value, 10);
      onCountChange(caskName, repairName, isNaN(value) ? 0 : value);
  };

  const increment = () => {
      onCountChange(caskName, repairName, count + 1);
  };

  const decrement = () => {
      onCountChange(caskName, repairName, Math.max(0, count - 1));
  };

  return (
    <div className="grid grid-cols-[1fr_auto_auto] gap-3 items-center py-2 border-b border-gray-700/50 last:border-b-0">
      <div>
        <span className="text-gray-300 text-sm">{repairName}</span>
        <p className="text-xs text-gray-500 font-mono">{eruValue.toFixed(2)} ERU/unit</p>
      </div>
      
      <div className="flex items-center space-x-2">
        <button onClick={decrement} className="p-1 rounded-full bg-red-800/50 text-red-300 hover:bg-red-700/70 transition-colors" aria-label={`Decrement ${repairName} for ${caskName}`}>
            <MinusIcon className="w-4 h-4" />
        </button>
        <input
          type="number"
          min="0"
          value={count}
          onChange={handleInputChange}
          className="w-16 bg-gray-900 border border-gray-600 rounded-md text-center text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
          aria-label={`${caskName} ${repairName} count`}
        />
        <button onClick={increment} className="p-1 rounded-full bg-green-800/50 text-green-300 hover:bg-green-700/70 transition-colors" aria-label={`Increment ${repairName} for ${caskName}`}>
            <PlusIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="text-right w-20">
        <span className="font-bold text-lg text-amber-400">{(count * eruValue).toFixed(2)}</span>
      </div>
    </div>
  );
};

const QuickAddCaskCard: React.FC<Omit<CaskCardProps, 'caskTotalEru' | 'viewMode'>> = ({
  caskName,
  counts,
  onCountChange,
  selectedOperation,
}) => {
  if (!selectedOperation) return null;

  const isShifterInvalid = caskName === 'Shifters' && selectedOperation !== 'Knockdown / Shifter';
  const count = counts[selectedOperation] || 0;
  const eruValue = isShifterInvalid ? 0 : (ERU_VALUES[caskName][selectedOperation] || 0);

  const increment = () => {
    if (isShifterInvalid) return;
    onCountChange(caskName, selectedOperation, count + 1);
  };

  const decrement = () => {
    if (isShifterInvalid) return;
    onCountChange(caskName, selectedOperation, Math.max(0, count - 1));
  };
  
  return (
    <div className={`relative rounded-lg shadow-lg flex flex-col justify-between p-4 transition-all duration-200 ${isShifterInvalid ? 'bg-gray-800/50 opacity-50 cursor-not-allowed' : 'bg-gray-800 border border-gray-700 hover:border-amber-600'}`}>
      <div className="flex justify-between items-start">
        <h3 className="text-lg font-bold text-amber-400">{caskName}</h3>
        <div className="flex items-center gap-2">
            <button 
                onClick={decrement} 
                disabled={isShifterInvalid}
                className="p-1.5 rounded-full bg-red-800/50 text-red-300 hover:bg-red-700/70 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
                aria-label={`Decrement ${selectedOperation} for ${caskName}`}
            >
                <MinusIcon className="w-5 h-5" />
            </button>
        </div>
      </div>

      <button 
        onClick={increment} 
        disabled={isShifterInvalid}
        className="flex-grow flex flex-col items-center justify-center text-center my-4 py-2 disabled:cursor-not-allowed group"
        aria-label={`Increment ${selectedOperation} for ${caskName}`}
      >
        <div className={`font-mono font-extrabold text-6xl transition-colors ${isShifterInvalid ? 'text-gray-600' : 'text-white group-hover:text-amber-400'}`}>
          {count}
        </div>
        <div className="flex items-center justify-center -mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <PlusIcon className="w-6 h-6 text-green-400" />
        </div>
      </button>

      <div className="text-right text-sm">
        <span className="font-mono text-gray-400">
            {(count * eruValue).toFixed(2)} ERU
        </span>
      </div>
       {isShifterInvalid && <div className="absolute inset-0" title="This operation is not applicable to Shifters."></div>}
    </div>
  );
};


const CaskCard: React.FC<CaskCardProps> = (props) => {
  const { viewMode, caskName, counts, onCountChange, caskTotalEru, selectedOperation } = props;

  if (viewMode === 'quick') {
    return <QuickAddCaskCard 
      caskName={caskName}
      counts={counts}
      onCountChange={onCountChange}
      selectedOperation={selectedOperation}
    />;
  }

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden border border-gray-700 hover:border-amber-600 transition-all duration-300 flex flex-col">
      <div className="p-4 bg-gray-800 border-b border-gray-700">
        <h2 className="text-xl font-bold text-amber-400">{caskName}</h2>
        {caskName === 'Shifters' && <p className="text-xs text-gray-400 mt-1">Note: Only tracks 'Knockdown / Shifter'.</p>}
      </div>
      <div className="p-4 flex-grow">
        {REPAIR_NAMES.map(repairName => (
          <RepairRow 
            key={repairName}
            caskName={caskName}
            repairName={repairName}
            count={counts[repairName] || 0}
            onCountChange={onCountChange}
          />
        ))}
      </div>
      <div className="p-3 bg-gray-900/50 text-right mt-auto">
        <span className="text-sm text-gray-400">Cask Total: </span>
        <span className="font-bold text-lg text-amber-500">{caskTotalEru.toFixed(2)} ERU</span>
      </div>
    </div>
  );
};

export default CaskCard;
