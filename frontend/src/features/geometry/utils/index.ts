/**
 * Geometry-specific utility functions
 */

import WKT from 'ol/format/WKT';
import type { MapFeature } from '../types';

/**
 * Converts a map feature to WKT format
 */
export const featureToWKT = (feature: MapFeature): string => {
  const wktFormat = new WKT();
  return wktFormat.writeFeature(feature, {
    dataProjection: 'EPSG:4326',
    featureProjection: 'EPSG:3857',
  });
};

/**
 * Validates if a geometry name is valid
 */
export const isValidGeometryName = (name: string): boolean => {
  return name.trim().length > 0 && name.trim().length <= 100;
};

/**
 * Gets the display name for a geometry type
 */
export const getGeometryTypeDisplayName = (geometryType: string): string => {
  switch (geometryType) {
    case 'Point':
      return 'Nokta';
    case 'LineString':
      return 'Çizgi';
    case 'Polygon':
      return 'Poligon';
    default:
      return geometryType;
  }
};
