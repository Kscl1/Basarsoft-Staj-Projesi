// Map View Component
import React, { useEffect } from 'react';
import 'ol/ol.css';
import { useMap } from '../hooks/useMap';
import type { MapViewProps } from '../types';

const MapView: React.FC<MapViewProps> = (props) => {
  // useMap hook'unu kullan
  const { mapRef, removeFeature } = useMap(props);

  // Pass removeFeature function to parent via callback
  useEffect(() => {
    if (props.onMapReady) {
      props.onMapReady(removeFeature);
    }
  }, [props.onMapReady, removeFeature]);

  // Sadece harita konteynerini render et
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      {props.children}
    </div>
  );
};

export default MapView;
