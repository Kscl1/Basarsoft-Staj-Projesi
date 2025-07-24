import type { Type as GeometryType } from 'ol/geom/Geometry';
import type { MapFeature } from '../../geometry/types';

/**
 * Map Feature Types
 * Types specific to map functionality
 */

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
  isEditMode?: boolean;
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
