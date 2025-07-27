import { useEffect, useRef, useCallback } from 'react';
import type Map from 'ol/Map';
import type VectorSource from 'ol/source/Vector';
import type VectorLayer from 'ol/layer/Vector';
import { Draw, Modify, Select } from 'ol/interaction';
import { click } from 'ol/events/condition';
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
  isDeleteMode?: boolean;
  isInfoMode?: boolean;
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
}

export const useMapInteractions = ({
  map,
  vectorSource,
  highlightSource,
  vectorLayer,
  isIntersectMode,
  drawType,
  isEditMode = false,
  isDeleteMode = false,
  isInfoMode = false,
  onFeatureSelectedForIntersect,
  onFeatureSelectedForInfo,
  onFeatureSelectedForDelete,
  onDrawEnd,
  onFeatureModified,
}: UseMapInteractionsProps) => {
  
  // Refs for interactions
  const selectInteractionRef = useRef<Select | null>(null);
  const modifyInteractionRef = useRef<Modify | null>(null);
  const drawInteractionRef = useRef<Draw | null>(null);
  
  // Ref for current mode to avoid stale closures
  const isIntersectModeRef = useRef(isIntersectMode);
  const isDeleteModeRef = useRef(isDeleteMode);
  const isInfoModeRef = useRef(isInfoMode);
  useEffect(() => {
    isIntersectModeRef.current = isIntersectMode;
    isDeleteModeRef.current = isDeleteMode;
    isInfoModeRef.current = isInfoMode;
  }, [isIntersectMode, isDeleteMode, isInfoMode]);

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

  // Setup select interaction
  useEffect(() => {
    if (!map || !vectorLayer) return;

    // Create select interaction
    const selectInteraction = new Select({
      condition: click,
      layers: [vectorLayer],
    });

    // Handle feature selection
    selectInteraction.on('select', (event) => {
      const selectedFeatures = event.selected;
      const deselectedFeatures = event.deselected;

      // Clear highlights for deselected features
      deselectedFeatures.forEach((feature) => {
        highlightSource.removeFeature(feature);
      });

      selectedFeatures.forEach((feature) => {
        const mapFeature = feature as MapFeature;
        
        if (isIntersectModeRef.current) {
          // Add to highlight source for intersection mode
          const clonedFeature = feature.clone();
          highlightSource.addFeature(clonedFeature);
          onFeatureSelectedForIntersect(mapFeature);
        } else if (isDeleteModeRef.current) {
          // Handle delete mode selection
          if (onFeatureSelectedForDelete) {
            onFeatureSelectedForDelete(mapFeature);
          }
        } else if (isInfoModeRef.current) {
          // Handle info mode selection
          onFeatureSelectedForInfo(mapFeature);
        }
        // If no specific mode is active, don't do anything
      });
    });

    map.addInteraction(selectInteraction);
    selectInteractionRef.current = selectInteraction;

    return () => {
      map.removeInteraction(selectInteraction);
      selectInteractionRef.current = null;
    };
  }, [map, vectorLayer, highlightSource, onFeatureSelectedForIntersect, onFeatureSelectedForInfo]);

  // Setup modify interaction (for editing geometries)
  useEffect(() => {
    if (!map || !vectorSource || !isEditMode) return;

    const modifyInteraction = new Modify({
      source: vectorSource,
    });

    // Store original geometries when modification starts
    const originalGeometries = new window.Map<number, any>();

    modifyInteraction.on('modifystart', (event) => {
      const features = event.features.getArray();
      features.forEach((feature) => {
        const mapFeature = feature as MapFeature;
        const properties = mapFeature.getProperties();
        if (properties.id) {
          // Clone and store the original geometry
          const originalGeometry = mapFeature.getGeometry()?.clone();
          originalGeometries.set(properties.id, originalGeometry);
        }
      });
    });

    modifyInteraction.on('modifyend', (event) => {
      const features = event.features.getArray();
      features.forEach((feature) => {
        const mapFeature = feature as MapFeature;
        const properties = mapFeature.getProperties();
        const geometryType = mapFeature.getGeometry()?.getType() || 'Unknown';
        
        // Get the stored original geometry
        const originalGeometry = properties.id ? originalGeometries.get(properties.id) : undefined;
        
        onFeatureModified(
          mapFeature,
          geometryType,
          properties.id,
          properties.name || 'Unnamed',
          originalGeometry
        );

        // Clean up the stored original geometry
        if (properties.id) {
          originalGeometries.delete(properties.id);
        }
      });
    });

    map.addInteraction(modifyInteraction);
    modifyInteractionRef.current = modifyInteraction;

    return () => {
      map.removeInteraction(modifyInteraction);
      modifyInteractionRef.current = null;
    };
  }, [map, vectorSource, isEditMode, onFeatureModified]);

  // Setup draw interaction
  useEffect(() => {
    if (!map || !vectorSource || !drawType) return;

    const drawInteraction = new Draw({
      source: vectorSource,
      type: drawType,
    });

    drawInteraction.on('drawend', (event) => {
      const feature = event.feature as MapFeature;
      onDrawEnd(feature, drawType);
    });

    map.addInteraction(drawInteraction);
    drawInteractionRef.current = drawInteraction;

    return () => {
      map.removeInteraction(drawInteraction);
      drawInteractionRef.current = null;
    };
  }, [map, vectorSource, drawType, onDrawEnd]);

  // Clean up interactions when component unmounts
  useEffect(() => {
    return () => {
      if (map) {
        if (selectInteractionRef.current) {
          map.removeInteraction(selectInteractionRef.current);
        }
        if (modifyInteractionRef.current) {
          map.removeInteraction(modifyInteractionRef.current);
        }
        if (drawInteractionRef.current) {
          map.removeInteraction(drawInteractionRef.current);
        }
      }
    };
  }, [map]);
  
  return {
    clearHighlights,
    clearSelection,
  };
};
