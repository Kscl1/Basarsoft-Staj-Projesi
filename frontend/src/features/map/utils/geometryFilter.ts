import type { Feature } from 'ol';
import type { Geometry } from 'ol/geom';
import { Style } from 'ol/style';
import type { GeometryFilters } from '../../../types/components';

/**
 * Utility functions for filtering map features based on geometry type
 */

// Hidden style - completely transparent
const HIDDEN_STYLE = new Style({});

/**
 * Determines if a feature should be visible based on current geometry filters
 * @param feature - The OpenLayers feature to check
 * @param filters - Current geometry filter settings
 * @returns boolean indicating if feature should be visible
 */
export const shouldFeatureBeVisible = (
  feature: Feature<Geometry>,
  filters: GeometryFilters
): boolean => {
  // If showAll is true, show everything
  if (filters.showAll) {
    return true;
  }

  // Get the geometry type from feature properties (preferred) or geometry itself
  const properties = feature.getProperties();
  const geometryType = properties.geometryType || feature.getGeometry()?.getType();

  switch (geometryType) {
    case 'Point':
      return filters.showPoint;
    case 'LineString':
      return filters.showLineString;
    case 'Polygon':
      return filters.showPolygon;
    default:
      // For unknown geometry types, hide by default
      return false;
  }
};

/**
 * Applies geometry filters to a vector source by showing/hiding features
 * @param vectorSource - The OpenLayers vector source containing features
 * @param filters - Current geometry filter settings
 */
export const applyGeometryFilters = (
  vectorSource: import('ol/source/Vector').default,
  filters: GeometryFilters
): void => {
  const features = vectorSource.getFeatures();
  
  features.forEach(feature => {
    const shouldBeVisible = shouldFeatureBeVisible(feature, filters);
    
    // We use the feature's style to control visibility
    // If a feature should be hidden, we set its style to a hidden style
    // If it should be visible, we let the layer's default style function handle it
    if (!shouldBeVisible) {
      feature.setStyle(HIDDEN_STYLE); // This will hide the feature
    } else {
      feature.setStyle(undefined); // This will use the layer's default style
    }
  });
};

/**
 * Gets a count of visible features by geometry type
 * @param vectorSource - The OpenLayers vector source containing features
 * @param filters - Current geometry filter settings
 * @returns Object with counts of visible features by type
 */
export const getVisibleFeatureCounts = (
  vectorSource: import('ol/source/Vector').default,
  filters: GeometryFilters
): { points: number; lines: number; polygons: number; total: number } => {
  const features = vectorSource.getFeatures();
  const counts = { points: 0, lines: 0, polygons: 0, total: 0 };
  
  features.forEach(feature => {
    if (shouldFeatureBeVisible(feature, filters)) {
      const properties = feature.getProperties();
      const geometryType = properties.geometryType || feature.getGeometry()?.getType();
      
      switch (geometryType) {
        case 'Point':
          counts.points++;
          break;
        case 'LineString':
          counts.lines++;
          break;
        case 'Polygon':
          counts.polygons++;
          break;
      }
      counts.total++;
    }
  });
  
  return counts;
};
