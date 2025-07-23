// src/components/map/MapView.tsx
import React from 'react';
import 'ol/ol.css';
import useMap from '../../hooks/useMap';

// Props interface'i
interface MapViewProps {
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

const MapView: React.FC<MapViewProps> = (props) => {
  // useMap hook'unu kullan
  const { mapRef } = useMap(props);

  // Sadece harita konteynerini render et
  return <div ref={mapRef} style={{ width: '100%', height: '100%' }} />;
};

export default MapView;