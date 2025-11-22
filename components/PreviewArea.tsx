import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GridConfig, ImageFormat, CellData } from '../types';

interface PreviewAreaProps {
  config: GridConfig;
  setCanvasRef: (ref: HTMLCanvasElement | null) => void;
  onCellSelect: (r: number, c: number) => void;
  selectedCell: { r: number; c: number } | null;
}

export const PreviewArea: React.FC<PreviewAreaProps> = ({ config, setCanvasRef, onCellSelect, selectedCell }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [gridMetrics, setGridMetrics] = useState({ startX: 0, startY: 0 });

  // Expose canvas ref to parent for download
  useEffect(() => {
    setCanvasRef(canvasRef.current);
  }, [setCanvasRef]);

  // Helper function to wrap text
  const wrapText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, align: string, valign: string, height: number) => {
    if (!text) return;
    
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = ctx.measureText(currentLine + " " + word).width;
        if (width < maxWidth) {
            currentLine += " " + word;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    lines.push(currentLine);

    // Vertical Alignment Calculation
    const totalTextHeight = lines.length * lineHeight;
    let startY = y;

    if (valign === 'middle') {
        startY = y + (height - totalTextHeight) / 2 + (lineHeight * 0.8); // Approximate baseline
    } else if (valign === 'bottom') {
        startY = y + height - totalTextHeight + (lineHeight * 0.8); 
    } else {
        // Top
        startY = y + lineHeight;
    }

    lines.forEach((line, index) => {
        let lineX = x;
        if (align === 'center') {
            lineX = x + maxWidth / 2;
        } else if (align === 'right') {
            lineX = x + maxWidth - 5; // padding
        } else {
            lineX = x + 5; // padding
        }
        ctx.fillText(line, lineX, startY + (index * lineHeight));
    });
  };

  // Drawing Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Use sensible defaults if paddingX/Y are undefined during migration state
    const padX = config.paddingX ?? 20;
    const padY = config.paddingY ?? 20;

    // 1. Calculate Dimensions
    // Grid Total Size
    const gridWidth = config.cols * config.cellWidth;
    const gridHeight = config.rows * config.cellHeight;
    
    // Final Canvas Size
    let canvasWidth = 0;
    let canvasHeight = 0;

    if (config.autoSize) {
        canvasWidth = gridWidth + (padX * 2);
        canvasHeight = gridHeight + (padY * 2);
    } else {
        canvasWidth = config.customWidth;
        canvasHeight = config.customHeight;
    }

    // Update Canvas DOM Size
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // 2. Background Filling
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    if (!config.isTransparent || config.format === ImageFormat.JPEG) {
      ctx.fillStyle = config.paddingColor;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    // 3. Calculate Grid Origin
    let startX = padX;
    let startY = padY;

    if (!config.autoSize) {
        if (config.placement === 'center') {
            startX = (canvasWidth - gridWidth) / 2;
            startY = (canvasHeight - gridHeight) / 2;
        }
        // If placement is 'top-left', we stick to startX/Y = padX/padY defined above
    }
    
    // Store metrics for click detection
    setGridMetrics({ startX, startY });

    // 4. Draw Cells (Backgrounds & Text)
    for (let r = 0; r < config.rows; r++) {
        for (let c = 0; c < config.cols; c++) {
            const x = startX + (c * config.cellWidth);
            const y = startY + (r * config.cellHeight);
            
            // Background
            if (config.cellColor !== 'transparent') {
                ctx.fillStyle = config.cellColor;
                ctx.fillRect(x, y, config.cellWidth, config.cellHeight);
            }

            // Selected Highlight
            if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
                ctx.fillStyle = 'rgba(79, 70, 229, 0.1)'; // Indigo tint
                ctx.fillRect(x, y, config.cellWidth, config.cellHeight);
            }

            // Text Content
            const cellKey = `${r},${c}`;
            const cellData: CellData = config.cells[cellKey] || { ...config.defaultCellStyle, text: '' };
            
            if (cellData.text) {
                ctx.fillStyle = cellData.textColor;
                const fontStyle = cellData.italic ? 'italic' : 'normal';
                const fontWeight = cellData.bold ? 'bold' : 'normal';
                ctx.font = `${fontStyle} ${fontWeight} ${cellData.fontSize}px sans-serif`;
                ctx.textAlign = cellData.align;
                
                wrapText(
                    ctx, 
                    cellData.text, 
                    x, 
                    y, 
                    config.cellWidth, 
                    cellData.fontSize * 1.2, 
                    cellData.align, 
                    cellData.valign, 
                    config.cellHeight
                );
            }
        }
    }

    // 5. Draw Borders
    if (config.borderWidth > 0) {
        ctx.strokeStyle = config.borderColor;
        ctx.lineWidth = config.borderWidth;
        ctx.lineCap = 'square';

        const drawLine = (x1: number, y1: number, x2: number, y2: number) => {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        };
        
        for (let r = 0; r <= config.rows; r++) {
            const y = startY + (r * config.cellHeight);
            drawLine(startX, y, startX + gridWidth, y);
        }

        for (let c = 0; c <= config.cols; c++) {
            const x = startX + (c * config.cellWidth);
            drawLine(x, startY, x, startY + gridHeight);
        }
    }
    
    // Draw Highlight Border on top of grid lines
    if (selectedCell) {
        const x = startX + (selectedCell.c * config.cellWidth);
        const y = startY + (selectedCell.r * config.cellHeight);
        ctx.strokeStyle = '#4f46e5';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, config.cellWidth, config.cellHeight);
    }

  }, [config, selectedCell]);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check if click is within grid
    const gridWidth = config.cols * config.cellWidth;
    const gridHeight = config.rows * config.cellHeight;

    // Use the startX/startY calculated during render
    const { startX, startY } = gridMetrics;

    if (x >= startX && x <= startX + gridWidth && y >= startY && y <= startY + gridHeight) {
        const col = Math.floor((x - startX) / config.cellWidth);
        const row = Math.floor((y - startY) / config.cellHeight);
        
        const clampedCol = Math.max(0, Math.min(col, config.cols - 1));
        const clampedRow = Math.max(0, Math.min(row, config.rows - 1));

        onCellSelect(clampedRow, clampedCol);
    } else {
        // Clicked outside grid
        // onCellSelect(-1, -1); // Optional: Deselect
    }

  }, [config, gridMetrics, onCellSelect]);


  return (
    <div className="flex-1 h-screen bg-gray-100 relative overflow-hidden flex flex-col">
        {/* Toolbar */}
        <div className="absolute top-4 right-4 z-10 bg-white p-2 rounded-lg shadow-md flex gap-2 items-center">
            <span className="text-xs font-medium text-gray-500 px-2">Zoom</span>
            <button onClick={() => setZoom(z => Math.max(0.1, z - 0.1))} className="p-1 hover:bg-gray-100 rounded text-gray-700">-</button>
            <span className="text-xs font-mono w-12 text-center">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(3, z + 0.1))} className="p-1 hover:bg-gray-100 rounded text-gray-700">+</button>
        </div>

        {/* Canvas Container */}
        <div 
            ref={containerRef}
            className="flex-1 overflow-auto flex items-center justify-center p-10 relative"
            style={{ 
                backgroundImage: config.isTransparent ? 'linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)' : 'none',
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px' 
            }}
        >
            <div 
                style={{ 
                    transform: `scale(${zoom})`, 
                    transition: 'transform 0.1s ease-out',
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
                }}
            >
                <canvas 
                    ref={canvasRef} 
                    onClick={handleCanvasClick}
                    className="block bg-white cursor-crosshair" 
                />
            </div>
        </div>
    </div>
  );
};