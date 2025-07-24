import type { Type as GeometryType } from 'ol/geom/Geometry';

/**
 * Shared Types
 * Common types used across the application
 */

// Re-export MapFeature from geometry feature for shared use
export type { MapFeature } from '../features/geometry/types';

// API Common Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

// App State Types
export interface AppState {
  // Intersection Mode
  isIntersectMode: boolean;
  selectedFeatures: import('../features/geometry/types').MapFeature[];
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