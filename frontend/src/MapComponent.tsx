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
import { 
  fetchPoints, 
  fetchLines, 
  fetchPolygons, 
  addPoint, 
  addLine, 
  addPolygon, 
  updatePoint, 
  updateLine, 
  updatePolygon, 
  intersectsGeometry 
} from './apiService';

interface MapComponentProps {
  center: [number, number];
  zoom: number;
}

const MapComponent: React.FC<MapComponentProps> = ({ center, zoom }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<Map | null>(null);
  const [drawInteraction, setDrawInteraction] = useState<Draw | null>(null);
  const [currentDrawType, setCurrentDrawType] = useState<GeometryType | null>(null); // Yeni state
  const [isIntersectMode, setIsIntersectMode] = useState(false);
  const [selectedFeatures, setSelectedFeatures] = useState<any[]>([]);
  const [intersectResult, setIntersectResult] = useState<string | null>(null);
  const vectorSourceRef = useRef(new VectorSource());
  const highlightSourceRef = useRef(new VectorSource());

  // Harita başlatma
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

    initialMap.addLayer(vectorLayer);

    const highlightLayer = new VectorLayer({
      source: highlightSourceRef.current,
      style: new Style({
        fill: new Fill({ color: 'rgba(255, 255, 0, 0.6)' }),
        stroke: new Stroke({ color: '#ff0000', width: 3 }),
        image: new CircleStyle({
          radius: 8,
          fill: new Fill({ color: 'rgba(255, 255, 0, 0.8)' }),
          stroke: new Stroke({ color: '#ff0000', width: 3 }),
        }),
      }),
    });

    initialMap.addLayer(highlightLayer);
    setMap(initialMap);

    // Seçim etkileşimi
    const select = new Select({
      condition: click,
      layers: [vectorLayer],
    });
    initialMap.addInteraction(select);

    select.on('select', (event) => {
      const selectedFeatures = event.selected;
      if (isIntersectMode) {
        if (selectedFeatures.length > 0) {
          const feature = selectedFeatures[0];
          const clonedFeature = feature.clone();
          highlightSourceRef.current.addFeature(clonedFeature);
          setSelectedFeatures(prev => {
            const newSelected = [...prev, feature];
            if (newSelected.length >= 2) {
              handleIntersectionCheck(newSelected[0], newSelected[1]);
              return [];
            }
            return newSelected;
          });
        }
      } else {
        if (selectedFeatures.length > 0) {
          const feature = selectedFeatures[0];
          const properties = feature.getProperties();
          alert(`Seçilen Özellik:
Adı: ${properties.name || 'Yok'}
Açıklama: ${properties.description || 'Yok'}`);
        }
      }
    });

    // Düzenleme etkileşimi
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
        const id = feature.getId();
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

    // Verileri haritaya ekle
    const addFeaturesToMap = async () => {
      const pointsData = await fetchPoints();
      const linesData = await fetchLines();
      const polygonsData = await fetchPolygons();

      const wktFormat = new WKT();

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

  // Çizim etkileşimi ekle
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
      setCurrentDrawType(type); // Yeni state'i güncelle

      draw.on('drawend', async (event) => {
        const feature = event.feature;
        const wktFormat = new WKT();
        const wkt = wktFormat.writeFeature(feature, {
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857',
        });
        const geometryType = feature.getGeometry()?.getType();

        let geometryName: string | null = '';
        const geometryTypeText = geometryType === 'Point' ? 'Nokta' :
                               geometryType === 'LineString' ? 'Çizgi' : 'Poligon';
                               
        while (!geometryName || geometryName.trim() === '') {
          geometryName = prompt(`${geometryTypeText} adını girin:`);
          if (geometryName === null) {
            geometryName = `${geometryTypeText} - ${new Date().toLocaleString()}`;
            break;
          }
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
          
          alert(`✅ ${geometryTypeText} "${name}" başarıyla eklendi!`);
          console.log(`${geometryType} başarıyla eklendi!`);
        } catch (error) {
          console.error(`Error adding ${geometryType}:`, error);
          alert(`❌ ${geometryTypeText} eklenirken bir hata oluştu!`);
        }
        
        // Çizim tamamlandığında state'leri sıfırla
        setCurrentDrawType(null);
      });
    }
  };

  // Kesişim kontrolü
  const handleIntersectionCheck = async (feature1: any, feature2: any) => {
    try {
      const wktFormat = new WKT();
      const wkt1 = wktFormat.writeFeature(feature1, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857',
      });
      const wkt2 = wktFormat.writeFeature(feature2, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857',
      });

      console.log('Kesişim kontrolü yapılıyor...', { wkt1, wkt2 });
      const intersects = await intersectsGeometry(wkt1, wkt2);
      
      const resultMessage = intersects
        ? "✅ Seçilen geometriler kesişiyor!"
        : "❌ Seçilen geometriler kesişmiyor.";
        
      setIntersectResult(resultMessage);
      alert(resultMessage);
      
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

  // Kesişim modunu aç/kapat
  const toggleIntersectMode = () => {
    setIsIntersectMode(!isIntersectMode);
    setSelectedFeatures([]);
    setIntersectResult(null);
    highlightSourceRef.current.clear();
    
    if (map && drawInteraction) {
      map.removeInteraction(drawInteraction);
      setDrawInteraction(null);
      setCurrentDrawType(null);
    }
  };

  // Vurgulamaları temizle
  const clearHighlights = () => {
    highlightSourceRef.current.clear();
    setSelectedFeatures([]);
    setIntersectResult(null);
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Toolbar */}
      <div style={{ 
        backgroundColor: '#f8f9fa', 
        padding: '12px', 
        borderBottom: '1px solid #dee2e6',
        marginBottom: '16px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '8px',
          alignItems: 'center'
        }}>
          <button 
            onClick={() => addInteraction('Point')}
            style={{
              padding: '8px 16px',
              backgroundColor: currentDrawType === 'Point' ? '#007bff' : '#e9ecef',
              color: currentDrawType === 'Point' ? 'white' : '#495057',
              border: '1px solid #ced4da',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = currentDrawType === 'Point' ? '#0056b3' : '#dee2e6'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = currentDrawType === 'Point' ? '#007bff' : '#e9ecef'}
          >
            Nokta Çiz
          </button>
          
          <button 
            onClick={() => addInteraction('LineString')}
            style={{
              padding: '8px 16px',
              backgroundColor: currentDrawType === 'LineString' ? '#28a745' : '#e9ecef',
              color: currentDrawType === 'LineString' ? 'white' : '#495057',
              border: '1px solid #ced4da',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = currentDrawType === 'LineString' ? '#1e7e34' : '#dee2e6'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = currentDrawType === 'LineString' ? '#28a745' : '#e9ecef'}
          >
            Çizgi Çiz
          </button>
          
          <button 
            onClick={() => addInteraction('Polygon')}
            style={{
              padding: '8px 16px',
              backgroundColor: currentDrawType === 'Polygon' ? '#6f42c1' : '#e9ecef',
              color: currentDrawType === 'Polygon' ? 'white' : '#495057',
              border: '1px solid #ced4da',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = currentDrawType === 'Polygon' ? '#5a32a3' : '#dee2e6'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = currentDrawType === 'Polygon' ? '#6f42c1' : '#e9ecef'}
          >
            Poligon Çiz
          </button>
          
          <button 
            onClick={() => { 
              if (map && drawInteraction) {
                map.removeInteraction(drawInteraction);
                setDrawInteraction(null);
                setCurrentDrawType(null);
              }
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: '1px solid #6c757d',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#545b62'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#6c757d'}
          >
            Çizimi Durdur
          </button>
          
          <button
            onClick={toggleIntersectMode}
            style={{
              padding: '8px 16px',
              backgroundColor: isIntersectMode ? '#dc3545' : '#ffc107',
              color: isIntersectMode ? 'white' : '#212529',
              border: '1px solid ' + (isIntersectMode ? '#dc3545' : '#ffc107'),
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s',
              marginLeft: '8px'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = isIntersectMode ? '#c82333' : '#e0a800'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = isIntersectMode ? '#dc3545' : '#ffc107'}
          >
            {isIntersectMode ? 'Kesişim Modunu Kapat' : 'Kesişim Kontrolü'}
          </button>
          
          {(selectedFeatures.length > 0 || intersectResult) && (
            <button
              onClick={clearHighlights}
              style={{
                padding: '8px 16px',
                backgroundColor: '#343a40',
                color: 'white',
                border: '1px solid #343a40',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '500',
                transition: 'all 0.2s',
                marginLeft: '8px'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#23272b'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#343a40'}
            >
              Seçimleri Temizle
            </button>
          )}
        </div>
      </div>

      {/* Kesişim Modu Bilgisi */}
      {isIntersectMode && (
        <div style={{
          backgroundColor: '#d1ecf1',
          border: '1px solid #bee5eb',
          borderRadius: '6px',
          padding: '12px',
          marginBottom: '16px'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center',
            fontWeight: '600',
            color: '#0c5460'
          }}>
            <span style={{ marginRight: '8px' }}>🎯</span>
            <span>Kesişim Modu Aktif</span>
          </div>
          <p style={{ 
            fontSize: '14px', 
            color: '#0c5460',
            margin: '8px 0 0 0'
          }}>
            Kesişimini kontrol etmek istediğiniz iki geometriyi sırayla tıklayın.
          </p>
          <div style={{ 
            marginTop: '8px', 
            fontSize: '13px', 
            color: '#0c5460'
          }}>
            Seçilen geometri sayısı: <span style={{ fontWeight: '600' }}>{selectedFeatures.length}/2</span>
            {selectedFeatures.length > 0 && (
              <span style={{ marginLeft: '8px' }}>• Sarı ile vurgulanan geometriler seçildi</span>
            )}
          </div>
        </div>
      )}

      {/* Kesişim Sonucu */}
      {intersectResult && (
        <div style={{
          borderRadius: '6px',
          padding: '12px',
          marginBottom: '16px',
          backgroundColor: intersectResult.includes('✅') ? '#d4edda' :
                          intersectResult.includes('❌') ? '#f8d7da' : '#fff3cd',
          border: `1px solid ${intersectResult.includes('✅') ? '#c3e6cb' :
                              intersectResult.includes('❌') ? '#f5c6cb' : '#ffeaa7'}`,
          color: intersectResult.includes('✅') ? '#155724' :
                 intersectResult.includes('❌') ? '#721c24' : '#856404'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center',
            fontWeight: '600'
          }}>
            <span style={{ marginRight: '8px' }}>
              {intersectResult.includes('✅') ? '✅' : 
               intersectResult.includes('❌') ? '❌' : '⚠️'}
            </span>
            <span>{intersectResult}</span>
          </div>
        </div>
      )}

      {/* Harita */}
      <div 
        ref={mapRef} 
        style={{ 
          flexGrow: 1, 
          borderRadius: '8px', 
          overflow: 'hidden',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }} 
      />
    </div>
  );
};

export default MapComponent;