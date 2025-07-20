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
  const [currentDrawType, setCurrentDrawType] = useState<GeometryType | null>(null);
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
      setCurrentDrawType(type);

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
      height: '100vh', // Full viewport height
      fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif",
      backgroundColor: '#f0f2f5'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(90deg, #4f46e5, #7c3aed)',
        color: 'white',
        padding: '15px 25px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)'
      }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
          🌍 Basarsoft Staj Projesi - Harita
        </h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              padding: '6px 14px',
              borderRadius: '6px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              backdropFilter: 'blur(4px)'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
          >
            ⚙️ Ayarlar
          </button>
          <button 
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              padding: '6px 14px',
              borderRadius: '6px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              backdropFilter: 'blur(4px)'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
          >
            👤 Profil
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{
        display: 'flex',
        flex: 1,
        padding: '20px',
        gap: '20px',
        overflow: 'hidden'
      }}>
        {/* Control Panel (Sidebar) */}
        <div style={{
          width: '280px',
          background: '#f8fafc',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '25px',
          border: '1px solid #e2e8f0',
          overflowY: 'auto'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{
              fontSize: '1.05rem',
              fontWeight: 600,
              color: '#475569',
              paddingBottom: '8px',
              borderBottom: '1px solid #e2e8f0'
            }}>
              📍 Çizim Araçları
            </h2>
            <button 
              onClick={() => addInteraction('Point')}
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: currentDrawType === 'Point' 
                  ? 'linear-gradient(to right, #4f46e5, #6366f1)' 
                  : 'white',
                color: currentDrawType === 'Point' ? 'white' : '#334155',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                if (currentDrawType !== 'Point') {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
                  e.currentTarget.style.borderColor = '#cbd5e1';
                }
              }}
              onMouseOut={(e) => {
                if (currentDrawType !== 'Point') {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }
              }}
            >
              <span>📍</span> Nokta Çiz
            </button>
            
            <button 
              onClick={() => addInteraction('LineString')}
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: currentDrawType === 'LineString' 
                  ? 'linear-gradient(to right, #10b981, #34d399)' 
                  : 'white',
                color: currentDrawType === 'LineString' ? 'white' : '#334155',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                if (currentDrawType !== 'LineString') {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
                  e.currentTarget.style.borderColor = '#cbd5e1';
                }
              }}
              onMouseOut={(e) => {
                if (currentDrawType !== 'LineString') {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }
              }}
            >
              <span>📏</span> Çizgi Çiz
            </button>
            
            <button 
              onClick={() => addInteraction('Polygon')}
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: currentDrawType === 'Polygon' 
                  ? 'linear-gradient(to right, #f59e0b, #fbbf24)' 
                  : 'white',
                color: currentDrawType === 'Polygon' ? 'white' : '#334155',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                if (currentDrawType !== 'Polygon') {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
                  e.currentTarget.style.borderColor = '#cbd5e1';
                }
              }}
              onMouseOut={(e) => {
                if (currentDrawType !== 'Polygon') {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }
              }}
            >
              <span>⬜</span> Poligon Çiz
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
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: 'linear-gradient(to right, #64748b, #94a3b8)',
                color: 'white',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
              }}
            >
              <span>⏹️</span> Çizimi Durdur
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{
              fontSize: '1.05rem',
              fontWeight: 600,
              color: '#475569',
              paddingBottom: '8px',
              borderBottom: '1px solid #e2e8f0'
            }}>
              🔍 Analiz Araçları
            </h2>
            <button
              onClick={toggleIntersectMode}
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: isIntersectMode 
                  ? 'linear-gradient(to right, #ef4444, #f87171)' 
                  : 'linear-gradient(to right, #0ea5e9, #38bdf8)',
                color: 'white',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
              }}
            >
              <span>🔍</span> {isIntersectMode ? 'Kesişim Modunu Kapat' : 'Kesişim Kontrolü'}
            </button>
            
            <button 
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: 'white',
                color: '#334155',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <span>📏</span> Mesafe Ölç
            </button>
            
            <button 
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: 'white',
                color: '#334155',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <span>📐</span> Alan Hesapla
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{
              fontSize: '1.05rem',
              fontWeight: 600,
              color: '#475569',
              paddingBottom: '8px',
              borderBottom: '1px solid #e2e8f0'
            }}>
              📂 Veri Yönetimi
            </h2>
            <button 
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: 'white',
                color: '#334155',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <span>💾</span> Katmanlar
            </button>
            
            <button 
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: 'white',
                color: '#334155',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <span>📤</span> Dışa Aktar
            </button>
            
            <button 
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
                background: 'white',
                color: '#334155',
                border: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <span>📥</span> İçe Aktar
            </button>
          </div>
        </div>

                    {/* Map Area Container */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Map Wrapper */}
            <div style={{
              position: 'relative', // *** Bu satır önemli ***
              flex: 1,
              background: '#e2e8f0',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
            }}>
              {/* OpenLayers Harita */}
              <div 
                ref={mapRef} 
                style={{ 
                  width: '100%', 
                  height: '100%' 
                }} 
              />
              {/* Info Panels Overlay - Haritanın Üzerinde */}
              {(isIntersectMode || intersectResult) && (
                <div style={{
                  position: 'absolute',
                  top: 16,
                  left: 16,
                  zIndex: 10, // Haritanın üzerinde olacak
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}>
                  {/* Kesişim Modu Paneli */}
                  {isIntersectMode && (
                    <div style={{
                      padding: '12px',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                      fontSize: '0.85rem',
                      lineHeight: 1.4,
                      border: '1px solid #bfdbfe',
                      background: 'rgba(219, 234, 254, 0.9)', // Hafif opak
                      color: '#1e40af',
                      maxWidth: '300px',
                    }}>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        🎯 Kesişim Modu
                      </h3>
                      <p>Kesişimini kontrol etmek istediğiniz iki geometriyi sırayla seçin.</p>
                      <p style={{ marginTop: '6px', fontSize: '0.8rem' }}>
                        <strong>Seçilen:</strong> {selectedFeatures.length}/2
                        {selectedFeatures.length > 0 && (
                          <span style={{ display: 'block', marginTop: '4px' }}>• Sarı ile vurgulanan geometriler seçildi</span>
                        )}
                      </p>
                    </div>
                  )}

                  {/* Sonuç Paneli */}
                  {intersectResult && (
                    <div style={{
                      padding: '12px',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                      fontSize: '0.85rem',
                      lineHeight: 1.4,
                      border: `1px solid ${intersectResult.includes('✅') ? '#bbf7d0' : '#fecaca'}`,
                      background: intersectResult.includes('✅')
                        ? 'rgba(220, 252, 231, 0.9)'
                        : 'rgba(254, 226, 226, 0.9)',
                      color: intersectResult.includes('✅') ? '#166534' : '#991b1b',
                      maxWidth: '300px',
                    }}>
                      <h3 style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        marginBottom: '5px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        {intersectResult.includes('✅') ? '✅ İşlem Başarılı' : '❌ İşlem Başarısız'}
                      </h3>
                      <p>{intersectResult.replace('✅ ', '').replace('❌ ', '')}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
      </div>
    </div>
  );
};

export default MapComponent;