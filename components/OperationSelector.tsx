
import React from 'react';
import { RepairName } from '../types';

interface OperationSelectorProps {
  operations: RepairName[];
  selectedOperation: RepairName;
  onOperationChange: (operation: RepairName) => void;
}

const OperationSelector: React.FC<OperationSelectorProps> = ({ operations, selectedOperation, onOperationChange }) => {
  return (
    <div className="mb-6 max-w-md mx-auto">
      <label htmlFor="operation-select" className="block text-sm font-medium text-amber-500 mb-2 text-center">
        Current Operation
      </label>
      <select
        id="operation-select"
        value={selectedOperation}
        onChange={(e) => onOperationChange(e.target.value as RepairName)}
        className="w-full bg-gray-800 border border-gray-600 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 shadow-md"
      >
        {operations.map(op => (
          <option key={op} value={op}>
            {op}
          </option>
        ))}
      </select>
    </div>
  );
};

export default OperationSelector;