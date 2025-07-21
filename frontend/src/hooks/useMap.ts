// src/hooks/useMap.ts
import { useRef } from 'react';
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
  useMapInteractions({
    map: mapInstanceRef.current,
    vectorSource: vectorSourceRef.current,
    highlightSource: highlightSourceRef.current,
    // VectorLayer ve HighlightLayer nesnelerini geç
    vectorLayer: vectorLayerRef.current,
    highlightLayer: highlightLayerRef.current,
    isIntersectMode,
    drawType,
    onFeatureSelectedForIntersect,
    onFeatureSelectedForInfo,
    onDrawEnd,
    onFeatureModified,
  });

  return {
    mapRef,
    mapInstanceRef,
    vectorSourceRef,
    highlightSourceRef,
  };
};

export default useMap;