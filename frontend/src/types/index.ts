import type { Type as GeometryType } from 'ol/geom/Geometry';
import type { Feature } from 'ol';
import type { Geometry } from 'ol/geom';

// API Data Types
export interface GeometryData {
  id?: number;
  name: string;
  description?: string;
  wkt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PointData extends GeometryData {}
export interface LineData extends GeometryData {}
export interface PolygonData extends GeometryData {}

// API Request/Response
export interface CreateGeometryRequest {
  name: string;
  wkt: string;
  description?: string;
}

export interface UpdateGeometryRequest extends CreateGeometryRequest {}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

// Map Feature Types
export interface MapFeature extends Feature<Geometry> {
  getId(): string | number | undefined;
  getProperties(): {
    id?: number;
    name?: string;
    description?: string;
    geometryType?: string;
    [key: string]: any;
  };
}

// Component Props Types
export interface ToolbarProps {
  currentDrawType: GeometryType | null;
  isIntersectMode: boolean;
  onDrawPoint: () => void;
  onDrawLine: () => void;
  onDrawPolygon: () => void;
  onStopDrawing: () => void;
  onToggleIntersect: () => void;
}

export interface GeometryModalProps {
  isOpen: boolean;
  geometryType: GeometryType | null;
  name: string;
  description: string;
  isNameError: boolean;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  onClose: () => void;
  onSave: () => void;
}

export interface InfoPanelProps {
  isIntersectMode: boolean;
  selectedFeaturesCount: number;
  intersectResult: string | null;
}

export interface MapViewProps {
  center: [number, number];
  zoom: number;
  isIntersectMode: boolean;
  drawType: GeometryType | null;
  onFeatureSelectedForIntersect: (feature: MapFeature) => void;
  onFeatureSelectedForInfo: (feature: MapFeature) => void;
  onDrawEnd: (feature: MapFeature, geometryType: GeometryType) => void;
  onFeatureModified: (
    feature: MapFeature,
    geometryType: string,
    id: number | undefined,
    name: string
  ) => void;
}

// Hook Types
export interface UseMapProps extends MapViewProps {}

export interface UseMapReturn {
  mapRef: React.RefObject<HTMLDivElement | null>;
  mapInstanceRef: React.RefObject<import('ol/Map').default | null>;
  vectorSourceRef: React.RefObject<import('ol/source/Vector').default>;
  highlightSourceRef: React.RefObject<import('ol/source/Vector').default>;
}

// App State Types
export interface AppState {
  // Intersection Mode
  isIntersectMode: boolean;
  selectedFeatures: MapFeature[];
  intersectResult: string | null;
  
  // Modal State
  isModalOpen: boolean;
  modalGeometryType: GeometryType | null;
  newGeometryName: string;
  newGeometryDescription: string;
  isModalNameError: boolean;
  
  // Drawing State
  currentDrawType: GeometryType | null;
}

// Error Types
export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

// Utility Types
export type GeometryTypeString = 'Point' | 'LineString' | 'Polygon';

export interface GeometryDisplayConfig {
  name: string;
  icon: string;
  color: string;
}

// Constants
export const GEOMETRY_TYPES: Record<GeometryTypeString, GeometryDisplayConfig> = {
  Point: { name: 'Nokta', icon: '📍', color: '#ef4444' },
  LineString: { name: 'Çizgi', icon: '📏', color: '#3b82f6' },
  Polygon: { name: 'Poligon', icon: '⬜', color: '#22c55e' }
} as const;