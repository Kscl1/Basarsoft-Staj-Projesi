import { useRef, useEffect, useCallback } from 'react';
import Map from 'ol/Map';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector'; 
import { useMapInitialization } from './useMapInitialization';
import { useMapInteractions } from './useMapInteractions';
import { applyGeometryFilters } from '../utils/geometryFilter';
import { navigateToGeometry } from '../utils/mapNavigation';
import type { UseMapProps, UseMapReturn } from '../types';
import type { MapNavigationOptions } from '../utils/mapNavigation';

export const useMap = ({
  center,
  zoom,
  isIntersectMode,
  drawType,
  isEditMode = false, 
  isDeleteMode = false, 
  isInfoMode = false,
  geometryFilters,
  onFeatureSelectedForIntersect,
  onFeatureSelectedForInfo,
  onFeatureSelectedForDelete,
  onDrawEnd,
  onFeatureModified,
}: UseMapProps): UseMapReturn => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<Map | null>(null);
  const vectorSourceRef = useRef(new VectorSource());
  const highlightSourceRef = useRef(new VectorSource());
  
  // VectorLayer ve HighlightLayer nesnelerini burada oluştur
  const vectorLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const highlightLayerRef = useRef<VectorLayer<VectorSource> | null>(null);

  // Harita başlatma hook'u
  useMapInitialization({
    mapRef,
    center,
    zoom,
    vectorSource: vectorSourceRef.current,
    highlightSource: highlightSourceRef.current,
    // VectorLayer ve HighlightLayer nesnelerini callback ile al
    onLayersCreated: (vectorLayer: VectorLayer<VectorSource>, highlightLayer: VectorLayer<VectorSource>) => {
      vectorLayerRef.current = vectorLayer;
      highlightLayerRef.current = highlightLayer;
    },
    onMapInitialized: (map: Map) => {
      mapInstanceRef.current = map;
    },
    onMapDestroyed: () => {
      mapInstanceRef.current = null;
      highlightSourceRef.current.clear();
      vectorSourceRef.current.clear();
      vectorLayerRef.current = null;
      highlightLayerRef.current = null;
    },
  });

  // Harita etkileşimleri hook'u
  const { clearHighlights, clearSelection } = useMapInteractions({
    map: mapInstanceRef.current,
    vectorSource: vectorSourceRef.current,
    highlightSource: highlightSourceRef.current,
    vectorLayer: vectorLayerRef.current,
    isIntersectMode,
    drawType,
    isEditMode,
    isDeleteMode,
    isInfoMode,
    onFeatureSelectedForIntersect,
    onFeatureSelectedForInfo,
    onFeatureSelectedForDelete,
    onDrawEnd,
    onFeatureModified,
  });

  // Clear highlights and selections when intersection mode is disabled
  useEffect(() => {
    if (!isIntersectMode) {
      clearHighlights();
      clearSelection();
    }
  }, [isIntersectMode, clearHighlights, clearSelection]);

  // Apply geometry filters when they change
  useEffect(() => {
    if (geometryFilters && vectorSourceRef.current) {
      applyGeometryFilters(vectorSourceRef.current, geometryFilters);
    }
  }, [geometryFilters]);

  // Feature removal function
  const removeFeature = (feature: any) => {
    if (vectorSourceRef.current) {
      vectorSourceRef.current.removeFeature(feature);
    }
  };

  // Navigation function
  const navigateToWktGeometry = useCallback(
    (wktString: string, options?: MapNavigationOptions): Promise<void> => {
      if (!mapInstanceRef.current) {
        return Promise.reject(new Error('Map not initialized'));
      }
      return navigateToGeometry(mapInstanceRef.current, wktString, options);
    },
    []
  );

  return {
    mapRef,
    mapInstanceRef,
    vectorSourceRef,
    highlightSourceRef,
    removeFeature,
    navigateToWktGeometry,
  };
};
