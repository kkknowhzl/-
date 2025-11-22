import React from 'react';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

export const NumberInput: React.FC<NumberInputProps> = ({ 
  label, value, onChange, min = 0, max, step = 1, disabled = false 
}) => {
  return (
    <div className={`flex flex-col ${disabled ? 'opacity-50' : ''}`}>
      <label className="text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="block w-full rounded-md border-gray-300 bg-gray-50 border px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 outline-none transition-colors"
      />
    </div>
  );
};