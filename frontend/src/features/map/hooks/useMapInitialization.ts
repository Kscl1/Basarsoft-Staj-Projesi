import { useEffect, useRef } from 'react';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import { Style, Fill, Stroke, Circle as CircleStyle } from 'ol/style';
import { fetchPoints, fetchLines, fetchPolygons } from '../../geometry/api/geometry-service';
import WKT from 'ol/format/WKT';

interface UseMapInitializationProps {
  mapRef: React.RefObject<HTMLDivElement | null>;
  center: [number, number];
  zoom: number;
  vectorSource: VectorSource;
  highlightSource: VectorSource;
  // Yeni callback: Katmanlar oluşturulduktan sonra çağrılır
  onLayersCreated: (vectorLayer: VectorLayer<VectorSource>, highlightLayer: VectorLayer<VectorSource>) => void;
  onMapInitialized: (map: Map) => void;
  onMapDestroyed: () => void;
}

export const useMapInitialization = ({
  mapRef,
  center,
  zoom,
  vectorSource,
  highlightSource,
  onLayersCreated,
  onMapInitialized,
  onMapDestroyed,
}: UseMapInitializationProps) => {
  
  // Map instance'ını saklamak için ref kullan
  const mapInstanceRef = useRef<Map | null>(null);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (!mapRef.current || isInitializedRef.current) return;

    const initialCenter = fromLonLat(center);
    const initialMap = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
      ],
      view: new View({
        center: initialCenter,
        zoom: zoom,
      }),
    });

    // Map instance'ını sakla
    mapInstanceRef.current = initialMap;
    isInitializedRef.current = true;

    // Vektör katmanı (nokta, çizgi, poligon) - vectorSource prop'u kullanılıyor
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: (feature: any) => {
        const geometryType = feature.getGeometry()?.getType();
        if (geometryType === 'Point') {
          return new Style({
            image: new CircleStyle({
              radius: 6,
              fill: new Fill({ color: 'red' }),
              stroke: new Stroke({ color: 'white', width: 2 }),
            }),
          });
        } else if (geometryType === 'LineString') {
          return new Style({
            stroke: new Stroke({ color: 'blue', width: 3 }),
          });
        } else if (geometryType === 'Polygon') {
          return new Style({
            fill: new Fill({ color: 'rgba(0, 255, 0, 0.4)' }),
            stroke: new Stroke({ color: 'green', width: 2 }),
          });
        }
        return undefined;
      },
    });

    // Vurgulama katmanı - seçilen geometriler için - highlightSource prop'u kullanılıyor
    const highlightLayer = new VectorLayer({
      source: highlightSource,
      style: new Style({
        fill: new Fill({ color: 'rgba(255, 255, 0, 0.6)' }), // Sarı vurgulama
        stroke: new Stroke({ color: '#ff0000', width: 3 }), // Kırmızı kenarlık
        image: new CircleStyle({
          radius: 8,
          fill: new Fill({ color: 'rgba(255, 255, 0, 0.8)' }),
          stroke: new Stroke({ color: '#ff0000', width: 3 }),
        }),
      }),
    });

    // Katmanları haritaya ekle
    initialMap.addLayer(vectorLayer);
    initialMap.addLayer(highlightLayer);

    // Katmanlar oluşturulduktan sonra callback çağır
    onLayersCreated(vectorLayer, highlightLayer);

    // Harita başlatıldığında callback çağır
    onMapInitialized(initialMap);

    // Verileri haritaya ekle
    const addFeaturesToMap = async () => {
      try {
        console.log('Fetching geometry data from API...');
        const pointsData = await fetchPoints();
        const linesData = await fetchLines();
        const polygonsData = await fetchPolygons();

        console.log('Fetched data:', { points: pointsData.length, lines: linesData.length, polygons: polygonsData.length });

        const wktFormat = new WKT();

        pointsData.forEach((p: any) => {
          if (p.wkt) {
            try {
              const feature = wktFormat.readFeature(p.wkt, {
                dataProjection: 'EPSG:4326',
                featureProjection: 'EPSG:3857',
              });
              feature.setProperties({ 
                id: p.id, 
                name: p.name, 
                description: p.description,
                wkt: p.wkt,
                createdBy: p.createdBy,
                createdAt: p.createdAt,
                updatedAt: p.updatedAt,
                updatedBy: p.updatedBy,
                geometryType: 'Point'
              });
              vectorSource.addFeature(feature);
            } catch (e) {
              console.error("Nokta WKT'si ayrıştırılırken hata oluştu:", p.wkt, e);
            }
          }
        });

        linesData.forEach((l: any) => {
          if (l.wkt) {
            try {
              const feature = wktFormat.readFeature(l.wkt, {
                dataProjection: 'EPSG:4326',
                featureProjection: 'EPSG:3857',
              });
              feature.setProperties({ 
                id: l.id, 
                name: l.name, 
                description: l.description,
                wkt: l.wkt,
                createdBy: l.createdBy,
                createdAt: l.createdAt,
                updatedAt: l.updatedAt,
                updatedBy: l.updatedBy,
                geometryType: 'LineString'
              });
              vectorSource.addFeature(feature);
            } catch (e) {
              console.error("Çizgi WKT'si ayrıştırılırken hata oluştu:", l.wkt, e);
            }
          }
        });

        polygonsData.forEach((poly: any) => {
          if (poly.wkt) {
            try {
              const feature = wktFormat.readFeature(poly.wkt, {
                dataProjection: 'EPSG:4326',
                featureProjection: 'EPSG:3857',
              });
              feature.setProperties({ 
                id: poly.id, 
                name: poly.name, 
                description: poly.description,
                wkt: poly.wkt,
                createdBy: poly.createdBy,
                createdAt: poly.createdAt,
                updatedAt: poly.updatedAt,
                updatedBy: poly.updatedBy,
                geometryType: 'Polygon'
              });
              vectorSource.addFeature(feature);
            } catch (e) {
              console.error("Poligon WKT'si ayrıştırılırken hata oluştu:", poly.wkt, e);
            }
          }
        });
      } catch (error) {
        console.error("Veriler haritaya eklenirken hata oluştu:", error);
        console.warn("Harita geometriler olmadan başlatıldı. API bağlantısını kontrol edin.");
        // Don't throw the error - let the map initialize without data
      }
    };

    addFeaturesToMap();

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setTarget(undefined);
        mapInstanceRef.current = null;
      }
      isInitializedRef.current = false;
      onMapDestroyed();
    };
  }, []); // Dependency array'i boş bırak - sadece mount/unmount'ta çalışsın

  // Center ve zoom değişikliklerini ayrı bir useEffect'te handle et
  useEffect(() => {
    if (mapInstanceRef.current && isInitializedRef.current) {
      const view = mapInstanceRef.current.getView();
      const currentCenter = view.getCenter();
      const currentZoom = view.getZoom();
      
      const newCenter = fromLonLat(center);
      
      // Sadece değer gerçekten değiştiyse güncelle
      if (currentZoom !== zoom || 
          !currentCenter || 
          Math.abs(currentCenter[0] - newCenter[0]) > 0.001 || 
          Math.abs(currentCenter[1] - newCenter[1]) > 0.001) {
        
        view.animate({
          center: newCenter,
          zoom: zoom,
          duration: 500
        });
      }
    }
  }, [center[0], center[1], zoom]); // Array'in elemanlarını ayrı ayrı dependency olarak ekle

};
