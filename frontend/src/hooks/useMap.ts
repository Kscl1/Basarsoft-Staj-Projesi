// src/hooks/useMap.ts
import { useRef, useEffect } from 'react';
import Map from 'ol/Map';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector'; 
import useMapInitialization from './useMapInitialization';
import useMapInteractions from './useMapInteractions';

interface UseMapProps {
  center: [number, number];
  zoom: number;
  isIntersectMode: boolean;
  drawType: import('ol/geom/Geometry').Type | null;
  isEditMode?: boolean; // New prop to control editing
  onFeatureSelectedForIntersect: (feature: any) => void;
  onFeatureSelectedForInfo: (feature: any) => void;
  onDrawEnd: (feature: any, geometryType: import('ol/geom/Geometry').Type) => void;
  onFeatureModified: (
    feature: any,
    geometryType: string,
    id: number | undefined,
    name: string
  ) => void;
}

interface UseMapReturn {
  mapRef: React.RefObject<HTMLDivElement | null>;
  mapInstanceRef: React.RefObject<Map | null>;
  vectorSourceRef: React.RefObject<VectorSource>;
  highlightSourceRef: React.RefObject<VectorSource>;
}

const useMap = ({
  center,
  zoom,
  isIntersectMode,
  drawType,
  isEditMode = false, // Default to false - read-only mode
  onFeatureSelectedForIntersect,
  onFeatureSelectedForInfo,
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
    onLayersCreated: (vectorLayer, highlightLayer) => {
      vectorLayerRef.current = vectorLayer;
      highlightLayerRef.current = highlightLayer;
    },
    onMapInitialized: (map) => {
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
    isEditMode, // Pass the edit mode to control modification behavior
    onFeatureSelectedForIntersect,
    onFeatureSelectedForInfo,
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

  return {
    mapRef,
    mapInstanceRef,
    vectorSourceRef,
    highlightSourceRef,
  };
};

export default useMap;