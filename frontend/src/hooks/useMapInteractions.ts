// src/hooks/useMapInteractions.ts
import { useEffect, useRef } from 'react';
import type Map from 'ol/Map';
import type VectorSource from 'ol/source/Vector';
import type VectorLayer from 'ol/layer/Vector'; // VectorLayer import edildi
import { Draw, Modify, Select } from 'ol/interaction';
import { click } from 'ol/events/condition';
import type { Type as GeometryType } from 'ol/geom/Geometry';

interface UseMapInteractionsProps {
  map: Map | null;
  vectorSource: VectorSource;
  highlightSource: VectorSource;
  // VectorLayer ve HighlightLayer nesneleri eklendi
  vectorLayer: VectorLayer<VectorSource> | null;
  highlightLayer: VectorLayer<VectorSource> | null;
  isIntersectMode: boolean;
  drawType: GeometryType | null;
  onFeatureSelectedForIntersect: (feature: any) => void;
  onFeatureSelectedForInfo: (feature: any) => void;
  onDrawEnd: (feature: any, geometryType: GeometryType) => void;
  onFeatureModified: (feature: any, geometryType: string, id: number | undefined, name: string) => void;
}

const useMapInteractions = ({
  map,
  vectorSource,
  highlightSource,
  vectorLayer, // Yeni prop
  highlightLayer, // Yeni prop
  isIntersectMode,
  drawType,
  onFeatureSelectedForIntersect,
  onFeatureSelectedForInfo,
  onDrawEnd,
  onFeatureModified,
}: UseMapInteractionsProps) => {
  // isIntersectMode değerini bir ref'te sakla
  const isIntersectModeRef = useRef(isIntersectMode);
  useEffect(() => {
    isIntersectModeRef.current = isIntersectMode;
  }, [isIntersectMode]);

  // Draw interaction ref
  const drawInteractionRef = useRef<Draw | null>(null);

  // Harita etkileşimlerini yönet
  useEffect(() => {
    if (!map || !vectorLayer) return; // vectorLayer null ise işlem yapma

    // 1. Seçim Etkileşimi (Select)
    // layers seçeneğinde vectorLayer nesnesini doğrudan kullan
    const select = new Select({
      condition: click,
      layers: [vectorLayer], // Doğru katman referansı
    });
    map.addInteraction(select);

    // Select event listener
    const onSelect = (event: any) => {
      const selectedFeatures = event.selected;
      if (isIntersectModeRef.current) {
        if (selectedFeatures.length > 0) {
          const feature = selectedFeatures[0];
          const clonedFeature = feature.clone();
          highlightSource.addFeature(clonedFeature);
          onFeatureSelectedForIntersect(feature);
        }
      } else {
        if (selectedFeatures.length > 0) {
          const feature = selectedFeatures[0];
          onFeatureSelectedForInfo(feature);
        }
      }
    };
    select.on('select', onSelect);

    // 2. Düzenleme Etkileşimi (Modify)
    const modify = new Modify({
      source: vectorSource,
      features: select.getFeatures(),
    });
    map.addInteraction(modify);

    // Modify event listener
    const onModifyEnd = (event: any) => {
      event.features.forEach((feature: any) => {
        const geometryType = feature.getGeometry()?.getType();
        const id = feature.getId();
        const name = `${geometryType} - ${new Date().toLocaleString()}`;

        onFeatureModified(feature, geometryType, id, name);
      });
    };
    modify.on('modifyend', onModifyEnd);

    // Cleanup function
    return () => {
      // Event listener'ları kaldır
      select.un('select', onSelect);
      modify.un('modifyend', onModifyEnd);
      
      // Etkileşimleri haritadan kaldır
      map.removeInteraction(select);
      map.removeInteraction(modify);
      
      // Draw interaction varsa kaldır
      if (drawInteractionRef.current) {
        map.removeInteraction(drawInteractionRef.current);
        drawInteractionRef.current = null;
      }
    };
  }, [
    map,
    vectorSource,
    highlightSource,
    vectorLayer, // Dependency olarak eklendi
    highlightLayer, // Dependency olarak eklendi (kullanılmıyor ama future-proof için)
    onFeatureSelectedForIntersect,
    onFeatureSelectedForInfo,
    onFeatureModified,
  ]); // Dependency'ler

  // 4. Çizim Etkileşimi (Draw) - drawType değişikliği için ayrı useEffect
  useEffect(() => {
    if (!map) return;

    // Önceki çizim etkileşimini kaldır
    if (drawInteractionRef.current) {
      map.removeInteraction(drawInteractionRef.current);
      drawInteractionRef.current = null;
    }

    if (drawType) {
      const draw = new Draw({
        source: vectorSource,
        type: drawType,
      });

      map.addInteraction(draw);
      drawInteractionRef.current = draw;

      // Draw end event listener
      const onDrawEndHandler = (event: any) => {
        const feature = event.feature;
        onDrawEnd(feature, drawType);
      };
      draw.on('drawend', onDrawEndHandler);

      // Cleanup for draw interaction
      return () => {
        draw.un('drawend', onDrawEndHandler);
        if (map && drawInteractionRef.current === draw) {
          map.removeInteraction(draw);
          drawInteractionRef.current = null;
        }
      };
    }
  }, [map, vectorSource, drawType, onDrawEnd]); // Dependency'ler

};

export default useMapInteractions;