import React from 'react';

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({ label, value, onChange, disabled }) => {
  return (
    <div className={`flex items-center justify-between ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <label className="text-xs font-medium text-gray-600">{label}</label>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 font-mono uppercase">{value}</span>
        <div className="relative overflow-hidden w-8 h-8 rounded-full border border-gray-200 shadow-sm">
            <input
                type="color"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] p-0 border-0 cursor-pointer"
            />
        </div>
      </div>
    </div>
  );
};