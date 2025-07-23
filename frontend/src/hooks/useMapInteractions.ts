import { useEffect, useRef, useCallback } from 'react';
import type Map from 'ol/Map';
import type VectorSource from 'ol/source/Vector';
import type VectorLayer from 'ol/layer/Vector';
import { Draw, Modify, Select } from 'ol/interaction';
import { click } from 'ol/events/condition';
import type { Type as GeometryType } from 'ol/geom/Geometry';
import type { MapFeature } from '../types';

interface UseMapInteractionsProps {
  map: Map | null;
  vectorSource: VectorSource;
  highlightSource: VectorSource;
  vectorLayer: VectorLayer<VectorSource> | null;
  isIntersectMode: boolean;
  drawType: GeometryType | null;
  isEditMode?: boolean; // New prop to control editing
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

const useMapInteractions = ({
  map,
  vectorSource,
  highlightSource,
  vectorLayer,
  isIntersectMode,
  drawType,
  isEditMode = false, // Default to false - no editing allowed
  onFeatureSelectedForIntersect,
  onFeatureSelectedForInfo,
  onDrawEnd,
  onFeatureModified,
}: UseMapInteractionsProps) => {
  
  // Refs for interactions
  const selectInteractionRef = useRef<Select | null>(null);
  const modifyInteractionRef = useRef<Modify | null>(null);
  const drawInteractionRef = useRef<Draw | null>(null);
  
  // Ref for current mode to avoid stale closures
  const isIntersectModeRef = useRef(isIntersectMode);
  useEffect(() => {
    isIntersectModeRef.current = isIntersectMode;
  }, [isIntersectMode]);

  // Stable callback for select events
  const handleSelect = useCallback((event: any) => {
    const selectedFeatures = event.selected;
    if (selectedFeatures.length === 0) return;

    const feature = selectedFeatures[0] as MapFeature;
    
    if (isIntersectModeRef.current) {
      // Clone feature for highlight to avoid modifying original
      const clonedFeature = feature.clone();
      highlightSource.addFeature(clonedFeature);
      onFeatureSelectedForIntersect(feature);
    } else {
      onFeatureSelectedForInfo(feature);
    }
  }, [highlightSource, onFeatureSelectedForIntersect, onFeatureSelectedForInfo]);

  // Stable callback for modify events
  const handleModifyEnd = useCallback((event: any) => {
    event.features.forEach((feature: MapFeature) => {
      const geometryType = feature.getGeometry()?.getType();
      const properties = feature.getProperties();
      const id = properties.id;
      const name = properties.name || `${geometryType} - ${new Date().toLocaleString()}`;

      onFeatureModified(feature, geometryType || 'Unknown', id, name);
    });
  }, [onFeatureModified]);

  // Stable callback for draw end events
  const handleDrawEnd = useCallback((event: any, currentDrawType: GeometryType) => {
    const feature = event.feature as MapFeature;
    onDrawEnd(feature, currentDrawType);
  }, [onDrawEnd]);

  // Setup select and modify interactions (persistent)
  useEffect(() => {
    if (!map || !vectorLayer) return;

    // Cleanup existing interactions
    if (selectInteractionRef.current) {
      selectInteractionRef.current.un('select', handleSelect);
      map.removeInteraction(selectInteractionRef.current);
    }
    if (modifyInteractionRef.current) {
      modifyInteractionRef.current.un('modifyend', handleModifyEnd);
      map.removeInteraction(modifyInteractionRef.current);
    }

    // Create select interaction
    const select = new Select({
      condition: click,
      layers: [vectorLayer],
      style: null,
    });
    
    select.on('select', handleSelect);
    map.addInteraction(select);
    selectInteractionRef.current = select;

    // Create modify interaction ONLY if editing is enabled
    if (isEditMode) {
      const modify = new Modify({
        source: vectorSource,
        features: select.getFeatures(),
      });
      
      modify.on('modifyend', handleModifyEnd);
      map.addInteraction(modify);
      modifyInteractionRef.current = modify;
    }

    // Cleanup function
    return () => {
      if (selectInteractionRef.current) {
        selectInteractionRef.current.un('select', handleSelect);
        map.removeInteraction(selectInteractionRef.current);
        selectInteractionRef.current = null;
      }
      if (modifyInteractionRef.current) {
        modifyInteractionRef.current.un('modifyend', handleModifyEnd);
        map.removeInteraction(modifyInteractionRef.current);
        modifyInteractionRef.current = null;
      }
    };
  }, [map, vectorSource, vectorLayer, isEditMode, handleSelect, handleModifyEnd]);

  // Setup draw interaction (changes based on drawType)
  useEffect(() => {
    if (!map) return;

    // Remove existing draw interaction
    if (drawInteractionRef.current) {
      map.removeInteraction(drawInteractionRef.current);
      drawInteractionRef.current = null;
    }

    // Add new draw interaction if drawType is specified
    if (drawType) {
      const draw = new Draw({
        source: vectorSource,
        type: drawType,
      });

      // Create a stable callback for this specific draw instance
      const onDrawEndHandler = (event: any) => handleDrawEnd(event, drawType);
      
      draw.on('drawend', onDrawEndHandler);
      map.addInteraction(draw);
      drawInteractionRef.current = draw;

      // Cleanup for this specific draw interaction
      return () => {
        draw.un('drawend', onDrawEndHandler);
        if (map && drawInteractionRef.current === draw) {
          map.removeInteraction(draw);
          drawInteractionRef.current = null;
        }
      };
    }
  }, [map, vectorSource, drawType, handleDrawEnd]);

  // Public methods for external control
  const clearHighlights = useCallback(() => {
    highlightSource.clear();
  }, [highlightSource]);

  const clearSelection = useCallback(() => {
    if (selectInteractionRef.current) {
      selectInteractionRef.current.getFeatures().clear();
    }
  }, []);

  const getSelectedFeatures = useCallback(() => {
    if (selectInteractionRef.current) {
      return selectInteractionRef.current.getFeatures().getArray();
    }
    return [];
  }, []);

  return {
    clearHighlights,
    clearSelection,
    getSelectedFeatures,
  };
};

export default useMapInteractions;