// Shared types that can be used across features and components
// These are extracted from features to avoid shared components depending on features

export type ActiveTool = 'none' | 'draw-point' | 'draw-line' | 'draw-polygon' | 'intersect' | 'edit' | 'delete' | 'info';

export interface ToolbarProps {
  activeTool: ActiveTool;
  onToolSelect: (tool: ActiveTool) => void;
}

export interface InfoPanelProps {
  isIntersectMode: boolean;
  selectedFeaturesCount: number;
  intersectResult: string | null;
}
