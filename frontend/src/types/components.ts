// Shared types that can be used across features and components
// These are extracted from features to avoid shared components depending on features

import type { Type as GeometryType } from 'ol/geom/Geometry';

export interface ToolbarProps {
  currentDrawType: GeometryType | null;
  isIntersectMode: boolean;
  isEditMode: boolean;
  isDeleteMode: boolean;
  onDrawPoint: () => void;
  onDrawLine: () => void;
  onDrawPolygon: () => void;
  onStopDrawing: () => void;
  onToggleIntersect: () => void;
  onToggleEditMode: () => void;
  onToggleDeleteMode: () => void;
}

export interface InfoPanelProps {
  isIntersectMode: boolean;
  selectedFeaturesCount: number;
  intersectResult: string | null;
}
