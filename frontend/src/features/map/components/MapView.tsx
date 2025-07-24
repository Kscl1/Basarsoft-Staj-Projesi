// Map View Component
import React from 'react';
import 'ol/ol.css';
import { useMap } from '../hooks/useMap';
import type { MapViewProps } from '../types';

const MapView: React.FC<MapViewProps> = (props) => {
  // useMap hook'unu kullan
  const { mapRef } = useMap(props);

  // Sadece harita konteynerini render et
  return <div ref={mapRef} style={{ width: '100%', height: '100%' }} />;
};

export default MapView;
