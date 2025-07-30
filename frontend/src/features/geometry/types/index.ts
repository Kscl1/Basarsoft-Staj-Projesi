import type { Type as GeometryType } from 'ol/geom/Geometry';
import type { Feature } from 'ol';
import type { Geometry } from 'ol/geom';

/**
 * Geometry Feature Types
 * Types specific to geometry management functionality
 */

// API Data Types
export interface GeometryData {
  id?: number;
  name: string;
  description?: string;
  wkt: string;
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
  geometryType?: 'Point' | 'LineString' | 'Polygon';
}

export interface PointData extends GeometryData {}
export interface LineData extends GeometryData {}
export interface PolygonData extends GeometryData {}

// API Request/Response Types
export interface CreateGeometryRequest {
  name: string;
  wkt: string;
  description?: string;
}

export interface UpdateGeometryRequest {
  Id: number;
  Name: string;
  WKT: string;
}

export interface IntersectsRequest {
  Geometry1WKT: string;
  Geometry2WKT: string;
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

export interface UpdateConfirmationDialogProps {
  isOpen: boolean;
  geometryType: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export interface UpdateStatusNotificationProps {
  type: 'success' | 'error' | null;
  message: string;
  onClear: () => void;
}

export interface DeleteConfirmationDialogProps {
  isOpen: boolean;
  geometryType: string;
  geometryName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// Update State Types
export interface PendingUpdateState {
  feature: MapFeature;
  geometryType: string;
  id: number;
  name: string;
  originalGeometry: any;
}

export interface PendingDeleteState {
  feature: MapFeature;
  geometryType: string;
  id: number;
  name: string;
}

export interface UpdateStatusState {
  type: 'success' | 'error' | null;
  message: string;
}

export interface DeleteStatusState {
  type: 'success' | 'error' | null;
  message: string;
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
