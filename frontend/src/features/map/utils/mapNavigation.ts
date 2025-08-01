import Map from 'ol/Map';
import WKT from 'ol/format/WKT';
import { getCenter } from 'ol/extent';

export interface MapNavigationOptions {
  duration?: number;
  padding?: number;
  minZoom?: number;
  maxZoom?: number;
}

const DEFAULT_OPTIONS: Required<MapNavigationOptions> = {
  duration: 1000, // 1 second smooth animation
  padding: 50,    // 50px padding around the geometry
  minZoom: 10,    // Minimum zoom level for small geometries
  maxZoom: 18     // Maximum zoom level for point geometries
};

/**
 * Smoothly navigates the map to show a geometry with animation
 * @param map - OpenLayers map instance
 * @param wktString - WKT string of the geometry to navigate to (in EPSG:4326)
 * @param options - Navigation options
 */
export const navigateToGeometry = (
  map: Map,
  wktString: string,
  options: MapNavigationOptions = {}
): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      const opts = { ...DEFAULT_OPTIONS, ...options };
      const wktFormat = new WKT();
      
      // Parse WKT to geometry and transform from EPSG:4326 to EPSG:3857
      // This matches the transformation used when loading geometries into the map
      const geometry = wktFormat.readGeometry(wktString, {
        dataProjection: 'EPSG:4326',      // Input WKT is in geographic coordinates
        featureProjection: 'EPSG:3857'    // Map uses Web Mercator projection
      });
      
      if (!geometry) {
        reject(new Error('Invalid WKT geometry'));
        return;
      }
      
      console.log('🎯 Navigating to geometry:', {
        originalWKT: wktString.substring(0, 100) + '...',
        transformedExtent: geometry.getExtent(),
        mapProjection: map.getView().getProjection().getCode()
      });
      
      // Get geometry extent (now in map projection EPSG:3857)
      const extent = geometry.getExtent();
      const view = map.getView();
      
      // Determine if it's a point geometry for special handling
      const isPoint = wktString.trim().toUpperCase().startsWith('POINT');
      
      if (isPoint) {
        // For points, use center and a specific zoom level
        const center = getCenter(extent);
        const targetZoom = Math.min(opts.maxZoom, Math.max(opts.minZoom, 15));
        
        view.animate(
          {
            center: center,
            zoom: targetZoom,
            duration: opts.duration
          },
          () => {
            console.log('🎯 Successfully navigated to point geometry');
            resolve();
          }
        );
      } else {
        // For lines and polygons, fit to extent with padding
        view.fit(extent, {
          duration: opts.duration,
          padding: [opts.padding, opts.padding, opts.padding, opts.padding],
          minResolution: view.getResolutionForZoom(opts.maxZoom),
          maxZoom: opts.maxZoom,
          callback: () => {
            console.log('🎯 Successfully navigated to geometry extent');
            resolve();
          }
        });
      }
    } catch (error) {
      console.error('❌ Navigation failed:', error);
      reject(error);
    }
  });
};

/**
 * Gets the center point of a WKT geometry in map projection (EPSG:3857)
 * @param wktString - WKT string of the geometry (in EPSG:4326)
 * @returns Center coordinates [x, y] in EPSG:3857 or null if invalid
 */
export const getGeometryCenter = (wktString: string): [number, number] | null => {
  try {
    const wktFormat = new WKT();
    const geometry = wktFormat.readGeometry(wktString, {
      dataProjection: 'EPSG:4326',      // Input WKT is in geographic coordinates
      featureProjection: 'EPSG:3857'    // Convert to map projection
    });
    if (!geometry) return null;
    
    const extent = geometry.getExtent();
    const center = getCenter(extent);
    return [center[0], center[1]];
  } catch {
    return null;
  }
};

/**
 * Creates a highlight effect on the map for a specific geometry
 * This could be implemented later if needed for additional visual feedback
 * For now, the navigation animation provides sufficient visual indication
 */
export const highlightGeometry = (
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _map: Map,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _wktString: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _duration: number = 2000
): void => {
  // Implementation reserved for future enhancement
};
