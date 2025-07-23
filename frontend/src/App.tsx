import { useState, useRef, useMemo, useCallback } from 'react';
import AppLayout from './components/layout/AppLayout';
import Toolbar from './components/ui/Toolbar';
import InfoPanel from './components/ui/InfoPanel';
import GeometryModal from './components/ui/GeometryModal';
import MapView from './components/map/MapView';
import type { Type as GeometryType } from 'ol/geom/Geometry';
import WKT from 'ol/format/WKT';
import { addPoint, addLine, addPolygon, updatePoint, updateLine, updatePolygon, intersectsGeometry } from './services/apiService.ts';

function App() {
  // State'ler
  const [isIntersectMode, setIsIntersectMode] = useState(false);
  const [selectedFeatures, setSelectedFeatures] = useState<any[]>([]);
  const [intersectResult, setIntersectResult] = useState<string | null>(null);
  
  // Modal state'leri
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalGeometryType, setModalGeometryType] = useState<GeometryType | null>(null);
  const [newGeometryName, setNewGeometryName] = useState('');
  const [newGeometryDescription, setNewGeometryDescription] = useState('');
  const [isModalNameError, setIsModalNameError] = useState(false);
  
  // Çizim modu state'i
  const [currentDrawType, setCurrentDrawType] = useState<GeometryType | null>(null);
  
  // Ref'ler
  const tempDrawnFeatureRef = useRef<any>(null);

  // Sabit değerleri memoize et - bu çok önemli!
  const mapCenter = useMemo(() => [32.8597, 39.9334] as [number, number], []);
  const mapZoom = useMemo(() => 6, []);

  // Toolbar event handler'ları - useCallback ile optimize et
  const handleDrawPoint = useCallback(() => {
    setCurrentDrawType('Point');
  }, []);

  const handleDrawLine = useCallback(() => {
    setCurrentDrawType('LineString');
  }, []);

  const handleDrawPolygon = useCallback(() => {
    setCurrentDrawType('Polygon');
  }, []);

  const handleStopDrawing = useCallback(() => {
    setCurrentDrawType(null);
  }, []);

  const handleToggleIntersect = useCallback(() => {
    setIsIntersectMode(prev => !prev);
    setSelectedFeatures([]);
    setIntersectResult(null);
  }, []);

  // MapView event handler'ları - useCallback ile optimize et
  const handleFeatureSelectedForIntersect = useCallback((feature: any) => {
    setSelectedFeatures(prev => {
      const newSelected = [...prev, feature];
      if (newSelected.length >= 2) {
        // İki geometri seçildiğinde kesişim kontrolü yap
        handleIntersectionCheck(newSelected[0], newSelected[1]);
        return [];
      }
      return newSelected;
    });
  }, []);

  const handleFeatureSelectedForInfo = useCallback((feature: any) => {
    const properties = feature.getProperties();
    alert(`Seçilen Özellik:
Adı: ${properties.name || 'Yok'}
Açıklama: ${properties.description || 'Yok'}`);
  }, []);

  const handleDrawEnd = useCallback((feature: any, geometryType: GeometryType) => {
    // Geçici olarak sakla
    tempDrawnFeatureRef.current = feature;

    // Modal'ı açmak için state'leri ayarla
    setModalGeometryType(geometryType);
    setNewGeometryName(''); // Input'ları temizle
    setNewGeometryDescription('');
    setIsModalNameError(false); // Hata mesajını sıfırla
    setIsModalOpen(true); // Modal'ı göster
  }, []);

  const handleFeatureModified = useCallback(async (feature: any, geometryType: string, id: number | undefined, name: string) => {
    try {
      if (id) {
        const wktFormat = new WKT();
        const wkt = wktFormat.writeFeature(feature, {
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857',
        });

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
  }, []);

  // Modal handler'ları - useCallback ile optimize et
  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setModalGeometryType(null);
    setNewGeometryName('');
    setNewGeometryDescription('');
    setIsModalNameError(false);
    tempDrawnFeatureRef.current = null; // Ref'i temizle
  }, []);

  const handleSaveGeometry = useCallback(async () => {
    if (!newGeometryName.trim()) {
      setIsModalNameError(true);
      return;
    }

    setIsModalNameError(false);
    const feature = tempDrawnFeatureRef.current;
    if (!feature) {
      console.error("Kaydedilecek geometri bulunamadı.");
      closeModal(); // Modal'ı kapat
      return;
    }

    const wktFormat = new WKT();
    const wkt = wktFormat.writeFeature(feature, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    });
    const geometryType = feature.getGeometry()?.getType();

    const name = newGeometryName.trim();
    const description = newGeometryDescription.trim() || undefined; // API'de description opsiyonel olabilir

    try {
      if (geometryType === 'Point') {
        await addPoint({ name, wkt, description });
      } else if (geometryType === 'LineString') {
        await addLine({ name, wkt, description });
      } else if (geometryType === 'Polygon') {
        await addPolygon({ name, wkt, description });
      }

      // Başarı mesajı göster (alert yerine daha modern bir şey de olabilir)
      alert(`✅ ${geometryType === 'Point' ? 'Nokta' : geometryType === 'LineString' ? 'Çizgi' : 'Poligon'} "${name}" başarıyla eklendi!`);
      console.log(`${geometryType} başarıyla eklendi!`);

      closeModal(); // Modal'ı kapat
    } catch (error) {
      console.error(`Error adding ${geometryType}:`, error);
      alert(`❌ ${geometryType === 'Point' ? 'Nokta' : geometryType === 'LineString' ? 'Çizgi' : 'Poligon'} eklenirken bir hata oluştu!`);
      // Modal açık kalsın, kullanıcı tekrar deneyebilir
    }
  }, [newGeometryName, newGeometryDescription, closeModal]);

  // Kesişim kontrolü - useCallback ile optimize et
  const handleIntersectionCheck = useCallback(async (feature1: any, feature2: any) => {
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
    } catch (error) {
      console.error('Kesişim kontrolü hatası:', error);
      alert('❌ Kesişim kontrolü sırasında bir hata oluştu!');
      setIntersectResult('Hata: Kesişim kontrolü yapılamadı.');
      setIsIntersectMode(false);
      setSelectedFeatures([]);
    }
  }, []);

  return (
    <AppLayout
      toolbar={
        <Toolbar
          currentDrawType={currentDrawType}
          isIntersectMode={isIntersectMode}
          onDrawPoint={handleDrawPoint}
          onDrawLine={handleDrawLine}
          onDrawPolygon={handleDrawPolygon}
          onStopDrawing={handleStopDrawing}
          onToggleIntersect={handleToggleIntersect}
        />
      }
      mapView={
        <MapView
          center={mapCenter} // Artık sabit referans
          zoom={mapZoom}     // Artık sabit referans
          isIntersectMode={isIntersectMode}
          drawType={currentDrawType}
          onFeatureSelectedForIntersect={handleFeatureSelectedForIntersect}
          onFeatureSelectedForInfo={handleFeatureSelectedForInfo}
          onDrawEnd={handleDrawEnd}
          onFeatureModified={handleFeatureModified}
        />
      }
      infoPanel={
        <InfoPanel
          isIntersectMode={isIntersectMode}
          selectedFeaturesCount={selectedFeatures.length}
          intersectResult={intersectResult}
        />
      }
      modal={
        <GeometryModal
          isOpen={isModalOpen}
          geometryType={modalGeometryType}
          name={newGeometryName}
          description={newGeometryDescription}
          isNameError={isModalNameError}
          onNameChange={setNewGeometryName}
          onDescriptionChange={setNewGeometryDescription}
          onClose={closeModal}
          onSave={handleSaveGeometry}
        />
      }
    />
  );
}

export default App;