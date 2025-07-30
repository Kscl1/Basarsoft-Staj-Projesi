// Shared types that can be used across features and components
// These are extracted from features to avoid shared components depending on features

export type ActiveTool = 'none' | 'draw-point' | 'draw-line' | 'draw-polygon' | 'intersect' | 'edit' | 'delete' | 'info';

export type GeometryFilterType = 'Point' | 'LineString' | 'Polygon';

export interface GeometryFilters {
  showAll: boolean;
  showPoint: boolean;
  showLineString: boolean;
  showPolygon: boolean;
}

export interface ToolbarProps {
  activeTool: ActiveTool;
  onToolSelect: (tool: ActiveTool) => void;
}

export interface TopToolbarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: (collapsed: boolean) => void;
  geometryFilters: GeometryFilters;
  onFiltersChange: (filters: GeometryFilters) => void;
  onToggleList: () => void;
}

export interface InfoPanelProps {
  isIntersectMode: boolean;
  selectedFeaturesCount: number;
  intersectResult: string | null;
}
