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
import type { Type as GeometryType } from 'ol/geom/Geometry';
import { Style, Fill, Stroke, Circle as CircleStyle } from 'ol/style';
import 'ol/ol.css';
import { fetchPoints, fetchLines, fetchPolygons, addPoint, addLine, addPolygon, updatePoint, updateLine, updatePolygon, intersectsGeometry } from './apiService';

interface MapComponentProps {
  center: [number, number];
  zoom: number;
}

const MapComponent: React.FC<MapComponentProps> = ({ center, zoom }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<Map | null>(null);
  const [drawInteraction, setDrawInteraction] = useState<Draw | null>(null);
  const [isIntersectMode, setIsIntersectMode] = useState(false);
  const [selectedFeatures, setSelectedFeatures] = useState<any[]>([]);
  const [intersectResult, setIntersectResult] = useState<string | null>(null);
  const vectorSourceRef = useRef(new VectorSource());
  const highlightSourceRef = useRef(new VectorSource());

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
    initialMap.addLayer(vectorLayer); 

    // Vurgulama katmanı - seçilen geometriler için
    const highlightLayer = new VectorLayer({
      source: highlightSourceRef.current,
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
    initialMap.addLayer(highlightLayer); // Vurgulama katmanını ekle

    setMap(initialMap);

    const select = new Select({
      condition: click,
      layers: [vectorLayer],
    });
    initialMap.addInteraction(select);

    select.on('select', (event) => {
      const selectedFeatures = event.selected;
      
      if (isIntersectMode) {
        // Kesişim modunda seçilen geometrileri topla
        if (selectedFeatures.length > 0) {
          const feature = selectedFeatures[0];
          
          // Seçilen geometriyi vurgula
          const clonedFeature = feature.clone();
          highlightSourceRef.current.addFeature(clonedFeature);
          
          setSelectedFeatures(prev => {
            const newSelected = [...prev, feature];
            if (newSelected.length >= 2) {
              // İki geometri seçildiğinde kesişim kontrolü yap
              handleIntersectionCheck(newSelected[0], newSelected[1]);
              return [];
            }
            return newSelected;
          });
        }
      } else {
        // Normal mod - özellik detaylarını göster
        if (selectedFeatures.length > 0) {
          const feature = selectedFeatures[0];
          const properties = feature.getProperties();
          console.log('Seçilen Özellik:', properties);
          alert(`Seçilen Özellik:\nAdı: ${properties.name || 'Yok'}\nAçıklama: ${properties.description || 'Yok'}`);
        }
      }
    });

    const modify = new Modify({
      source: vectorSourceRef.current,
      features: select.getFeatures(),
    });
    initialMap.addInteraction(modify);

    modify.on('modifyend', async (event) => {
      event.features.forEach(async (feature: any) => { 
        const wktFormat = new WKT();
        const wkt = wktFormat.writeFeature(feature, {
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857',
        });

        const geometryType = feature.getGeometry()?.getType();
        const id = feature.getId(); // Düzenlenen özelliğin ID'si
        const name = `${geometryType} - ${new Date().toLocaleString()}`; 

        try {
          if (id) {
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
  }, [center, zoom, isIntersectMode]);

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
        
        // Kullanıcıdan geometri adı al
        let geometryName: string | null = '';
        const geometryTypeText = geometryType === 'Point' ? 'Nokta' :
                               geometryType === 'LineString' ? 'Çizgi' : 'Poligon';
        
        while (!geometryName || geometryName.trim() === '') {
          geometryName = prompt(`${geometryTypeText} adını girin:`);
          
          // Kullanıcı iptal ederse varsayılan isim kullan
          if (geometryName === null) {
            geometryName = `${geometryTypeText} - ${new Date().toLocaleString()}`;
            break;
          }
          
          // Boş string girerse tekrar sor
          if (geometryName.trim() === '') {
            alert('Lütfen geçerli bir isim girin!');
          }
        }
        
        const name = geometryName.trim();

        try {
          if (geometryType === 'Point') {
            await addPoint({ name, wkt });
          } else if (geometryType === 'LineString') {
            await addLine({ name, wkt });
          } else if (geometryType === 'Polygon') {
            await addPolygon({ name, wkt });
          }
          
          // Başarı mesajı göster
          alert(`✅ ${geometryTypeText} "${name}" başarıyla eklendi!`);
          console.log(`${geometryType} başarıyla eklendi!`);
          
        } catch (error) {
          console.error(`Error adding ${geometryType}:`, error);
          alert(`❌ ${geometryTypeText} eklenirken bir hata oluştu!`);
        }
      });
    }
  };

  const handleIntersectionCheck = async (feature1: any, feature2: any) => {
    try {
      const wktFormat = new WKT();
      
      // İlk geometriyi WKT formatına çevir
      const wkt1 = wktFormat.writeFeature(feature1, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857',
      });
      
      // İkinci geometriyi WKT formatına çevir
      const wkt2 = wktFormat.writeFeature(feature2, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857',
      });
      
      console.log('Kesişim kontrolü yapılıyor...', { wkt1, wkt2 });
      
      // Backend'den kesişim kontrolü yap
      const intersects = await intersectsGeometry(wkt1, wkt2);
      
      const resultMessage = intersects
        ? "✅ Seçilen geometriler kesişiyor!"
        : "❌ Seçilen geometriler kesişmiyor.";
      
      setIntersectResult(resultMessage);
      
      // Sonucu alert ile de göster
      alert(resultMessage);
      
      // Kesişim modunu kapat ve vurgulamaları temizle
      setIsIntersectMode(false);
      setSelectedFeatures([]);
      highlightSourceRef.current.clear();
      
    } catch (error) {
      console.error('Kesişim kontrolü hatası:', error);
      alert('❌ Kesişim kontrolü sırasında bir hata oluştu!');
      setIntersectResult('Hata: Kesişim kontrolü yapılamadı.');
      setIsIntersectMode(false);
      setSelectedFeatures([]);
      highlightSourceRef.current.clear();
    }
  };

  const toggleIntersectMode = () => {
    setIsIntersectMode(!isIntersectMode);
    setSelectedFeatures([]);
    setIntersectResult(null);
    highlightSourceRef.current.clear(); // Vurgulamaları temizle
    
    // Çizim etkileşimini kapat
    if (map && drawInteraction) {
      map.removeInteraction(drawInteraction);
      setDrawInteraction(null);
    }
  };

  const clearHighlights = () => {
    highlightSourceRef.current.clear();
    setSelectedFeatures([]);
    setIntersectResult(null);
  };

  return (
    <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      <div style={{ marginBottom: '10px' }}>
        <button onClick={() => addInteraction('Point')}>Nokta Çiz</button>
        <button onClick={() => addInteraction('LineString')}>Çizgi Çiz</button>
        <button onClick={() => addInteraction('Polygon')}>Poligon Çiz</button>
        <button onClick={() => { if (map && drawInteraction) map.removeInteraction(drawInteraction); setDrawInteraction(null); }}>Çizimi Durdur</button>
        <button
          onClick={toggleIntersectMode}
          style={{
            backgroundColor: isIntersectMode ? '#ff6b6b' : '#4ecdc4',
            color: 'white',
            marginLeft: '10px'
          }}
        >
          {isIntersectMode ? 'Kesişim Modunu Kapat' : 'Kesişim Kontrolü'}
        </button>
        {(selectedFeatures.length > 0 || intersectResult) && (
          <button
            onClick={clearHighlights}
            style={{
              backgroundColor: '#6c757d',
              color: 'white',
              marginLeft: '5px'
            }}
          >
            Seçimleri Temizle
          </button>
        )}
      </div>
      
      {isIntersectMode && (
        <div style={{
          marginBottom: '10px',
          padding: '10px',
          backgroundColor: '#e8f4f8',
          borderRadius: '4px',
          fontSize: '14px'
        }}>
          <strong>🎯 Kesişim Modu Aktif:</strong> Kesişimini kontrol etmek istediğiniz iki geometriyi sırayla tıklayın.
          <br />
          <small>
            Seçilen geometri sayısı: {selectedFeatures.length}/2
            {selectedFeatures.length > 0 && ' • Sarı ile vurgulanan geometriler seçildi'}
          </small>
        </div>
      )}
      
      {intersectResult && (
        <div style={{
          marginBottom: '10px',
          padding: '10px',
          backgroundColor: intersectResult.includes('✅') ? '#d4edda' :
                          intersectResult.includes('❌') ? '#f8d7da' : '#fff3cd',
          borderRadius: '4px',
          fontSize: '14px',
          fontWeight: 'bold',
          border: `2px solid ${intersectResult.includes('✅') ? '#28a745' :
                              intersectResult.includes('❌') ? '#dc3545' : '#ffc107'}`
        }}>
          {intersectResult}
        </div>
      )}
      
      <div ref={mapRef} style={{ width: '100%', height: '100%', flexGrow: 1 }} />
    </div>
  );
};

export default MapComponent;