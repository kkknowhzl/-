import React from 'react';
import { GridConfig, ImageFormat, TEMPLATES, CellData, DEFAULT_CELL_STYLE } from '../types';
import { ControlGroup } from './ControlGroup';
import { NumberInput } from './NumberInput';
import { ColorPicker } from './ColorPicker';
import { Download, RefreshCw, FileSpreadsheet, FileText, AlignLeft, AlignCenter, AlignRight, Bold, Italic, LayoutTemplate, Move } from 'lucide-react';
import * as XLSX from 'xlsx';

interface SidebarProps {
  config: GridConfig;
  setConfig: React.Dispatch<React.SetStateAction<GridConfig>>;
  onDownload: () => void;
  selectedCell: { r: number; c: number } | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ config, setConfig, onDownload, selectedCell }) => {
  
  const updateConfig = <K extends keyof GridConfig>(key: K, value: GridConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const applyTemplate = (templateId: string) => {
    const template = TEMPLATES.find(t => t.id === templateId);
    if (template) {
      setConfig(prev => ({
        ...prev,
        ...template.config,
        // Preserve some settings if needed, or reset completely. Here we merge.
        cells: template.config.cells || {} 
      }));
    }
  };

  const updateCellData = (updates: Partial<CellData>) => {
    if (!selectedCell) return;
    const key = `${selectedCell.r},${selectedCell.c}`;
    setConfig(prev => {
      const currentCell = prev.cells[key] || { ...prev.defaultCellStyle, text: '' };
      return {
        ...prev,
        cells: {
          ...prev.cells,
          [key]: { ...currentCell, ...updates }
        }
      };
    });
  };

  const getSelectedCellData = (): CellData => {
    if (!selectedCell) return { ...config.defaultCellStyle, text: '' };
    return config.cells[`${selectedCell.r},${selectedCell.c}`] || { ...config.defaultCellStyle, text: '' };
  };

  const currentCell = getSelectedCellData();

  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    for (let r = 0; r < config.rows; r++) {
        const rowData = [];
        for (let c = 0; c < config.cols; c++) {
            const cellText = config.cells[`${r},${c}`]?.text || "";
            // Escape quotes for CSV
            rowData.push(`"${cellText.replace(/"/g, '""')}"`);
        }
        csvContent += rowData.join(",") + "\r\n";
    }
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "table_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
     const data = [];
     for (let r = 0; r < config.rows; r++) {
         const row = [];
         for (let c = 0; c < config.cols; c++) {
             row.push(config.cells[`${r},${c}`]?.text || "");
         }
         data.push(row);
     }
     const ws = XLSX.utils.aoa_to_sheet(data);
     const wb = XLSX.utils.book_new();
     XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
     XLSX.writeFile(wb, "table_data.xlsx");
  };

  return (
    <aside className="w-full md:w-80 bg-white border-r border-gray-200 h-screen overflow-y-auto shadow-xl flex flex-col z-20">
      <div className="p-6 bg-indigo-600 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <RefreshCw className="w-5 h-5" />
          GridGenius
        </h1>
        <p className="text-indigo-100 text-xs mt-1">Professional Table Generator</p>
      </div>

      <div className="flex-1 p-6 space-y-6">
        
        {/* Templates */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <LayoutTemplate className="w-4 h-4" /> Templates
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {TEMPLATES.map(t => (
              <button
                key={t.id}
                onClick={() => applyTemplate(t.id)}
                className="px-3 py-2 text-xs bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-200 rounded-md text-gray-700 hover:text-indigo-700 transition-colors text-left"
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Cell Editor - Only visible when selected */}
        {selectedCell ? (
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 animate-in slide-in-from-right-5 duration-300">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-indigo-900">Selected Cell ({selectedCell.r + 1}, {selectedCell.c + 1})</h3>
                </div>
                
                <div className="space-y-3">
                    <div className="flex flex-col">
                        <label className="text-xs font-medium text-indigo-700 mb-1">Content</label>
                        <textarea 
                            value={currentCell.text}
                            onChange={(e) => updateCellData({ text: e.target.value })}
                            className="w-full rounded-md border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2"
                            rows={2}
                            placeholder="Enter text..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <NumberInput label="Font Size" value={currentCell.fontSize} onChange={(v) => updateCellData({ fontSize: v })} min={8} />
                        <ColorPicker label="Color" value={currentCell.textColor} onChange={(v) => updateCellData({ textColor: v })} />
                    </div>

                    <div className="flex justify-between items-end gap-1">
                        <div className="flex bg-white rounded-md border border-gray-200 p-1">
                             <button 
                                onClick={() => updateCellData({ align: 'left' })}
                                className={`p-1 rounded ${currentCell.align === 'left' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}
                             >
                                <AlignLeft className="w-4 h-4" />
                             </button>
                             <button 
                                onClick={() => updateCellData({ align: 'center' })}
                                className={`p-1 rounded ${currentCell.align === 'center' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}
                             >
                                <AlignCenter className="w-4 h-4" />
                             </button>
                             <button 
                                onClick={() => updateCellData({ align: 'right' })}
                                className={`p-1 rounded ${currentCell.align === 'right' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}
                             >
                                <AlignRight className="w-4 h-4" />
                             </button>
                        </div>
                        <div className="flex bg-white rounded-md border border-gray-200 p-1">
                             <button 
                                onClick={() => updateCellData({ bold: !currentCell.bold })}
                                className={`p-1 rounded ${currentCell.bold ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}
                             >
                                <Bold className="w-4 h-4" />
                             </button>
                             <button 
                                onClick={() => updateCellData({ italic: !currentCell.italic })}
                                className={`p-1 rounded ${currentCell.italic ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}
                             >
                                <Italic className="w-4 h-4" />
                             </button>
                        </div>
                    </div>
                </div>
            </div>
        ) : (
            <div className="p-4 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-center">
                <p className="text-xs text-gray-500">Click a cell in the preview to edit text and styles.</p>
            </div>
        )}

        <ControlGroup title="Output Settings">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-xs font-medium text-gray-600 mb-1">Format</label>
              <select 
                value={config.format}
                onChange={(e) => updateConfig('format', e.target.value as ImageFormat)}
                className="block w-full rounded-md border-gray-300 bg-gray-50 border px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={ImageFormat.PNG}>PNG</option>
                <option value={ImageFormat.JPEG}>JPG</option>
              </select>
            </div>
             {config.format === ImageFormat.JPEG && (
               <NumberInput 
                 label="Quality (0-1)" 
                 value={config.quality} 
                 onChange={(v) => updateConfig('quality', Math.min(1, Math.max(0.1, v)))} 
                 step={0.1} 
                 min={0.1} 
                 max={1} 
                />
             )}
          </div>
        </ControlGroup>

        <ControlGroup title="Grid Structure">
           <div className="grid grid-cols-2 gap-4">
              <NumberInput label="Rows" value={config.rows} onChange={(v) => updateConfig('rows', v)} min={1} />
              <NumberInput label="Columns" value={config.cols} onChange={(v) => updateConfig('cols', v)} min={1} />
              <div className="col-span-2 text-xs text-gray-400 text-center">
                  Total Cells: {config.rows * config.cols}
              </div>
           </div>
           <div className="grid grid-cols-2 gap-4 mt-4">
              <NumberInput label="Cell Width (px)" value={config.cellWidth} onChange={(v) => updateConfig('cellWidth', v)} min={10} />
              <NumberInput label="Cell Height (px)" value={config.cellHeight} onChange={(v) => updateConfig('cellHeight', v)} min={10} />
           </div>
        </ControlGroup>

        <ControlGroup title="Visual Styles">
           <div className="space-y-4">
              <NumberInput label="Border Width (px)" value={config.borderWidth} onChange={(v) => updateConfig('borderWidth', v)} min={0} />
              <ColorPicker label="Border Color" value={config.borderColor} onChange={(v) => updateConfig('borderColor', v)} />
              <ColorPicker label="Cell Background" value={config.cellColor} onChange={(v) => updateConfig('cellColor', v)} />
           </div>
        </ControlGroup>

        <ControlGroup title="Canvas & Layout">
          <div className="flex items-center justify-between mb-4">
              <label className="text-sm font-medium text-gray-700">Auto-Fit Grid</label>
              <input 
                type="checkbox" 
                checked={config.autoSize}
                onChange={(e) => updateConfig('autoSize', e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
              />
          </div>

          {!config.autoSize && (
            <div className="space-y-4 mb-4 animate-in fade-in slide-in-from-top-2 duration-300">
               <div className="grid grid-cols-2 gap-4">
                  <NumberInput label="Canvas Width" value={config.customWidth} onChange={(v) => updateConfig('customWidth', v)} min={100} />
                  <NumberInput label="Canvas Height" value={config.customHeight} onChange={(v) => updateConfig('customHeight', v)} min={100} />
               </div>
               
               <div className="flex flex-col">
                 <label className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    <Move className="w-3 h-3" /> Content Placement
                 </label>
                 <select 
                    value={config.placement || 'center'}
                    onChange={(e) => updateConfig('placement', e.target.value as 'center' | 'top-left')}
                    className="block w-full rounded-md border-gray-300 bg-gray-50 border px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
                 >
                    <option value="center">Center</option>
                    <option value="top-left">Top-Left (Use Padding)</option>
                 </select>
               </div>
            </div>
          )}

          <div className="space-y-4 border-t border-gray-100 pt-4">
             <div className="grid grid-cols-2 gap-4">
                <NumberInput label="Horizontal Gap" value={config.paddingX ?? 20} onChange={(v) => updateConfig('paddingX', v)} min={0} />
                <NumberInput label="Vertical Gap" value={config.paddingY ?? 20} onChange={(v) => updateConfig('paddingY', v)} min={0} />
             </div>
             
             <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-600">Transparent Background</label>
                 <input 
                  type="checkbox" 
                  disabled={config.format === ImageFormat.JPEG}
                  checked={config.isTransparent}
                  onChange={(e) => updateConfig('isTransparent', e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 disabled:opacity-50"
                />
             </div>

             <ColorPicker 
                label="Background Color" 
                value={config.paddingColor} 
                onChange={(v) => updateConfig('paddingColor', v)}
                disabled={config.isTransparent && config.format === ImageFormat.PNG}
             />
          </div>
        </ControlGroup>
      </div>

      <div className="p-4 bg-gray-50 border-t border-gray-200 sticky bottom-0 space-y-2">
        <div className="flex gap-2">
             <button 
              onClick={handleExportExcel}
              className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2 px-3 rounded shadow transition-all"
              title="Export to Excel"
            >
              <FileSpreadsheet className="w-4 h-4" /> Excel
            </button>
            <button 
              onClick={handleExportCSV}
              className="flex-1 flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white text-sm font-semibold py-2 px-3 rounded shadow transition-all"
              title="Export to CSV"
            >
              <FileText className="w-4 h-4" /> CSV
            </button>
        </div>
        <button 
          onClick={onDownload}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg shadow-md transition-all transform active:scale-95"
        >
          <Download className="w-5 h-5" />
          Download Image
        </button>
      </div>
    </aside>
  );
};