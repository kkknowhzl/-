import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { PreviewArea } from './components/PreviewArea';
import { GridConfig, DEFAULT_CONFIG } from './types';

const App: React.FC = () => {
  const [config, setConfig] = useState<GridConfig>(DEFAULT_CONFIG);
  const [canvasInstance, setCanvasInstance] = useState<HTMLCanvasElement | null>(null);
  const [selectedCell, setSelectedCell] = useState<{r: number, c: number} | null>(null);

  const handleDownload = () => {
    if (!canvasInstance) return;

    try {
        // Temporarily clear selection highlight for clean download?
        // Or we accept the highlight is part of it? 
        // Usually people don't want the blue selection box in the image.
        // For now, we rely on the user clicking away or we handle it by re-rendering without selection, 
        // but doing that synchronously before toDataURL is tricky in React.
        // A simple hack: Deselect -> wait -> download. But users want instant.
        // Better: The draw function in PreviewArea handles "rendering for export" vs "rendering for view".
        // Currently the canvas IS the view.
        // We can quickly toggle selection off, grab data, toggle on.
        
        const currentSelection = selectedCell;
        setSelectedCell(null);

        // Use setTimeout to allow the state change to propagate and canvas to redraw
        setTimeout(() => {
            const dataUrl = canvasInstance.toDataURL(config.format, config.quality);
            const link = document.createElement('a');
            link.href = dataUrl;
            
            const date = new Date().toISOString().split('T')[0];
            const ext = config.format.split('/')[1];
            link.download = `grid-${config.rows}x${config.cols}-${date}.${ext}`;
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Restore selection
            setSelectedCell(currentSelection);
        }, 50);

    } catch (error) {
        console.error("Error downloading image:", error);
        alert("Failed to generate image. Check console for details.");
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen overflow-hidden text-slate-800 font-sans antialiased">
      <Sidebar 
        config={config} 
        setConfig={setConfig} 
        onDownload={handleDownload}
        selectedCell={selectedCell}
      />
      <PreviewArea 
        config={config} 
        setCanvasRef={setCanvasInstance}
        onCellSelect={(r, c) => setSelectedCell({r, c})}
        selectedCell={selectedCell}
      />
    </div>
  );
};

export default App;