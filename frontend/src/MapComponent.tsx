import React, { useEffect, useRef, useState } from 'react';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import WKT from 'ol/format/WKT';
import { Draw, Modify, Select } from 'ol/interaction';
import { click } from 'ol/events/condition';
import type { Type as GeometryType } from 'ol/geom/Geometry'; // type-only import
import { Style, Fill, Stroke, Circle as CircleStyle } from 'ol/style';
import 'ol/ol.css'; // OpenLayers CSS'i
import { fetchPoints, fetchLines, fetchPolygons, addPoint, addLine, addPolygon, updatePoint, updateLine, updatePolygon } from './apiService';

interface MapComponentProps {
  center: [number, number];
  zoom: number;
}

const MapComponent: React.FC<MapComponentProps> = ({ center, zoom }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<Map | null>(null);
  const [drawInteraction, setDrawInteraction] = useState<Draw | null>(null);
  const vectorSourceRef = useRef(new VectorSource());

  useEffect(() => {
    if (!mapRef.current) return;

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

    const vectorLayer = new VectorLayer({
      source: vectorSourceRef.current,
      style: (feature: any) => { // Geçici olarak any kullanıyorum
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
    initialMap.addLayer(vectorLayer); // Haritaya ekliyoruz

    setMap(initialMap);

    const select = new Select({
      condition: click,
      layers: [vectorLayer], // Doğru katman referansını kullanıyoruz
    });
    initialMap.addInteraction(select);

    select.on('select', (event) => {
      const selectedFeatures = event.selected;
      if (selectedFeatures.length > 0) {
        const feature = selectedFeatures[0];
        const properties = feature.getProperties();
        console.log('Seçilen Özellik:', properties);
        // Burada seçilen özelliğin detaylarını göstermek için bir UI elemanı kullanabiliriz
        alert(`Seçilen Özellik:\nAdı: ${properties.name || 'Yok'}\nAçıklama: ${properties.description || 'Yok'}`);
      }
    });

    const modify = new Modify({
      source: vectorSourceRef.current,
      features: select.getFeatures(),
    });
    initialMap.addInteraction(modify);

    modify.on('modifyend', async (event) => {
      event.features.forEach(async (feature: any) => { // feature'a any tipini verdim
        const wktFormat = new WKT();
        const wkt = wktFormat.writeFeature(feature, {
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857',
        });

        const geometryType = feature.getGeometry()?.getType();
        const id = feature.getId(); // Düzenlenen özelliğin ID'si
        const name = `${geometryType} - ${new Date().toLocaleString()}`; // Varsayılan isim

        try {
          if (id) { // ID varsa güncelleme, yoksa yeni ekleme (bu senaryoda sadece güncelleme)
            if (geometryType === 'Point') {
              await updatePoint(id, { name, wkt });
            } else if (geometryType === 'LineString') {
              await updateLine(id, { name, wkt });
            } else if (geometryType === 'Polygon') {
              await updatePolygon(id, { name, wkt });
            }
            console.log(`${geometryType} başarıyla güncellendi!`);
          } else {
            console.warn(`Düzenlenen özelliğin ID'si bulunamadı:`, feature);
          }
        } catch (error) {
          console.error(`Error updating ${geometryType}:`, error);
        }
      });
    });

    const wktFormat = new WKT();

    const addFeaturesToMap = async () => {
      const pointsData = await fetchPoints();
      const linesData = await fetchLines();
      const polygonsData = await fetchPolygons();

      pointsData.forEach((p: any) => {
        if (p.wkt) {
          try {
            const feature = wktFormat.readFeature(p.wkt, {
              dataProjection: 'EPSG:4326',
              featureProjection: 'EPSG:3857',
            });
            vectorSourceRef.current.addFeature(feature);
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
            vectorSourceRef.current.addFeature(feature);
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
            vectorSourceRef.current.addFeature(feature);
          } catch (e) {
            console.error("Poligon WKT'si ayrıştırılırken hata oluştu:", poly.wkt, e);
          }
        }
      });
    };

    addFeaturesToMap();

    return () => {
      initialMap.setTarget(undefined);
    };
  }, [center, zoom]);

  const addInteraction = (type: GeometryType) => {
    if (map) {
      if (drawInteraction) {
        map.removeInteraction(drawInteraction);
      }
      const draw = new Draw({
        source: vectorSourceRef.current,
        type: type,
      });
      map.addInteraction(draw);
      setDrawInteraction(draw);

      draw.on('drawend', async (event) => {
        const feature = event.feature;
        const wktFormat = new WKT();
        const wkt = wktFormat.writeFeature(feature, {
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857',
        });

        const geometryType = feature.getGeometry()?.getType();
        const name = `${geometryType} - ${new Date().toLocaleString()}`; // Varsayılan isim

        try {
          if (geometryType === 'Point') {
            await addPoint({ name, wkt });
          } else if (geometryType === 'LineString') {
            await addLine({ name, wkt });
          } else if (geometryType === 'Polygon') {
            await addPolygon({ name, wkt });
          }
          console.log(`${geometryType} başarıyla eklendi!`);
          // Haritayı yeniden yükleyerek yeni eklenen özelliği göstermek için
          // addFeaturesToMap(); // Bu fonksiyonu tekrar çağırmak için scope'a ihtiyacımız var
        } catch (error) {
          console.error(`Error adding ${geometryType}:`, error);
        }
      });
    }
  };

  return (
    <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      <div style={{ marginBottom: '10px' }}>
        <button onClick={() => addInteraction('Point')}>Nokta Çiz</button>
        <button onClick={() => addInteraction('LineString')}>Çizgi Çiz</button>
        <button onClick={() => addInteraction('Polygon')}>Poligon Çiz</button>
        <button onClick={() => { if (map && drawInteraction) map.removeInteraction(drawInteraction); setDrawInteraction(null); }}>Çizimi Durdur</button>
      </div>
      <div ref={mapRef} style={{ width: '100%', height: '100%', flexGrow: 1 }} />
    </div>
  );
};

export default MapComponent;