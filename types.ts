export enum ImageFormat {
  PNG = 'image/png',
  JPEG = 'image/jpeg',
}

export interface CellStyle {
  fontSize: number;
  textColor: string;
  bold: boolean;
  italic: boolean;
  align: 'left' | 'center' | 'right';
  valign: 'top' | 'middle' | 'bottom';
}

export interface CellData extends CellStyle {
  text: string;
}

export interface GridConfig {
  // Output Settings
  format: ImageFormat;
  quality: number; // 0.1 to 1.0 (for JPEG)
  
  // Dimensions
  autoSize: boolean; // If true, canvas fits the grid. If false, uses custom width/height
  customWidth: number;
  customHeight: number;
  
  // Content Placement (only used when autoSize is false)
  placement: 'center' | 'top-left';

  // Margin / Padding (Gap between image edge and table)
  paddingX: number;
  paddingY: number;
  paddingColor: string; // Background of the padding area
  isTransparent: boolean; // If true, background is transparent (PNG only)

  // Grid Structure
  rows: number;
  cols: number;
  cellWidth: number;
  cellHeight: number;

  // Visuals
  borderWidth: number;
  borderColor: string;
  cellColor: string; // Background of the actual cells
  
  // Content
  cells: Record<string, CellData>; // Key format: "row,col"
  defaultCellStyle: CellStyle;
}

export const DEFAULT_CELL_STYLE: CellStyle = {
  fontSize: 14,
  textColor: '#000000',
  bold: false,
  italic: false,
  align: 'center',
  valign: 'middle',
};

export const DEFAULT_CONFIG: GridConfig = {
  format: ImageFormat.PNG,
  quality: 1.0,
  autoSize: true,
  customWidth: 800,
  customHeight: 600,
  placement: 'center',
  paddingX: 20,
  paddingY: 20,
  paddingColor: '#ffffff',
  isTransparent: false,
  rows: 5,
  cols: 4,
  cellWidth: 100,
  cellHeight: 50,
  borderWidth: 2,
  borderColor: '#000000',
  cellColor: 'transparent',
  cells: {},
  defaultCellStyle: DEFAULT_CELL_STYLE,
};

export interface Template {
  id: string;
  name: string;
  config: Partial<GridConfig>;
}

export const TEMPLATES: Template[] = [
  {
    id: 'standard',
    name: 'Standard Grid',
    config: {
      rows: 5,
      cols: 4,
      cellWidth: 120,
      cellHeight: 60,
      cellColor: 'transparent',
      borderColor: '#000000',
      cells: {}
    }
  },
  {
    id: 'finance',
    name: 'Financial Report',
    config: {
      rows: 10,
      cols: 6,
      cellWidth: 100,
      cellHeight: 40,
      cellColor: '#f8fafc',
      borderColor: '#cbd5e1',
      borderWidth: 1,
      cells: {}
    }
  },
  {
    id: 'schedule',
    name: 'Weekly Schedule',
    config: {
      rows: 8,
      cols: 7,
      cellWidth: 110,
      cellHeight: 80,
      borderColor: '#e2e8f0',
      borderWidth: 1,
      cells: {
        '0,0': { ...DEFAULT_CELL_STYLE, text: 'Mon', bold: true, textColor: '#4f46e5' },
        '0,1': { ...DEFAULT_CELL_STYLE, text: 'Tue', bold: true, textColor: '#4f46e5' },
        '0,2': { ...DEFAULT_CELL_STYLE, text: 'Wed', bold: true, textColor: '#4f46e5' },
        '0,3': { ...DEFAULT_CELL_STYLE, text: 'Thu', bold: true, textColor: '#4f46e5' },
        '0,4': { ...DEFAULT_CELL_STYLE, text: 'Fri', bold: true, textColor: '#4f46e5' },
        '0,5': { ...DEFAULT_CELL_STYLE, text: 'Sat', bold: true, textColor: '#4f46e5' },
        '0,6': { ...DEFAULT_CELL_STYLE, text: 'Sun', bold: true, textColor: '#4f46e5' },
      }
    }
  },
  {
    id: 'compact',
    name: 'Compact Data',
    config: {
      rows: 20,
      cols: 10,
      cellWidth: 60,
      cellHeight: 30,
      paddingX: 10,
      paddingY: 10,
      borderWidth: 1,
      cells: {}
    }
  }
];