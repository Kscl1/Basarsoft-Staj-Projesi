import type { Type as GeometryType } from 'ol/geom/Geometry';
import type { MapFeature } from '../../geometry/types';
import type { GeometryFilters } from '../../../types/components';
import type { MapNavigationOptions } from '../utils/mapNavigation';

/**
 * Map Feature Types
 * Types specific to map functionality
 */

export interface MapViewProps {
  center: [number, number];
  zoom: number;
  isIntersectMode: boolean;
  drawType: GeometryType | null;
  isEditMode?: boolean;
  isDeleteMode?: boolean;
  isInfoMode?: boolean;
  children?: React.ReactNode;
  geometryFilters?: GeometryFilters;
  onFeatureSelectedForIntersect: (feature: MapFeature) => void;
  onFeatureSelectedForInfo: (feature: MapFeature) => void;
  onFeatureSelectedForDelete?: (feature: MapFeature) => void;
  onDrawEnd: (feature: MapFeature, geometryType: GeometryType) => void;
  onFeatureModified: (
    feature: MapFeature,
    geometryType: string,
    id: number | undefined,
    name: string,
    originalGeometry?: any
  ) => void;
  onMapReady?: (
    removeFeature: (feature: any) => void,
    navigateToGeometry: (wktString: string, options?: MapNavigationOptions) => Promise<void>
  ) => void;
}

// Hook Types
export interface UseMapProps extends MapViewProps {}

export interface UseMapReturn {
  mapRef: React.RefObject<HTMLDivElement | null>;
  mapInstanceRef: React.RefObject<import('ol/Map').default | null>;
  vectorSourceRef: React.RefObject<import('ol/source/Vector').default>;
  highlightSourceRef: React.RefObject<import('ol/source/Vector').default>;
  removeFeature: (feature: any) => void;
  navigateToWktGeometry: (wktString: string, options?: MapNavigationOptions) => Promise<void>;
}
