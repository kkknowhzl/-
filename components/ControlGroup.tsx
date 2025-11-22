import React from 'react';

interface ControlGroupProps {
  title: string;
  children: React.ReactNode;
}

export const ControlGroup: React.FC<ControlGroupProps> = ({ title, children }) => {
  return (
    <div className="mb-6 border-b border-gray-200 pb-6 last:border-0">
      <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
        {title}
      </h3>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
};