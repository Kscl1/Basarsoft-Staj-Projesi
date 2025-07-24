import { useEffect, useRef, useCallback } from 'react';
import type Map from 'ol/Map';
import type VectorSource from 'ol/source/Vector';
import type VectorLayer from 'ol/layer/Vector';
import { Select } from 'ol/interaction';
import type { Type as GeometryType } from 'ol/geom/Geometry';
import type { MapFeature } from '../../geometry/types';

interface UseMapInteractionsProps {
  map: Map | null;
  vectorSource: VectorSource;
  highlightSource: VectorSource;
  vectorLayer: VectorLayer<VectorSource> | null;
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

export const useMapInteractions = (props: UseMapInteractionsProps) => {
  const { highlightSource, isIntersectMode } = props;
  
  // Refs for interactions
  const selectInteractionRef = useRef<Select | null>(null);
  
  // Ref for current mode to avoid stale closures
  const isIntersectModeRef = useRef(isIntersectMode);
  useEffect(() => {
    isIntersectModeRef.current = isIntersectMode;
  }, [isIntersectMode]);

  // Clear highlights function
  const clearHighlights = useCallback(() => {
    highlightSource.clear();
  }, [highlightSource]);

  // Clear selection function
  const clearSelection = useCallback(() => {
    if (selectInteractionRef.current) {
      selectInteractionRef.current.getFeatures().clear();
    }
  }, []);

  // TODO: Move the rest of the interaction logic from the original hook
  // This is a simplified implementation for now
  console.log('Map interactions props:', props); // Temporary to avoid unused warning
  
  return {
    clearHighlights,
    clearSelection,
  };
};
