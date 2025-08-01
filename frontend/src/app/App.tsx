import { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import type { Type as GeometryType } from 'ol/geom/Geometry';
import WKT from 'ol/format/WKT';

// Shared components
import AppLayout from '../components/layout/AppLayout';
import Toolbar from '../components/Toolbar';
import TopToolbar from '../components/TopToolbar';
import InfoPanel from '../components/InfoPanel';
import GeometryListSidebar, { SIDEBAR_WIDTH } from '../components/GeometryListSidebar';

// Feature components
import MapView from '../features/map/components/MapView';
import GeometryModal from '../features/geometry/components/GeometryModal';
import UpdateConfirmationDialog from '../features/geometry/components/UpdateConfirmationDialog';
import UpdateStatusNotification from '../features/geometry/components/UpdateStatusNotification';
import DeleteConfirmationDialog from '../features/geometry/components/DeleteConfirmationDialog';
import GeometryInfoPopup from '../features/geometry/components/GeometryInfoPopup';

// Feature services
import {
  addPoint,
  addLine,
  addPolygon,
  intersectsGeometry,
  fetchGeometriesList,
  deleteGeometry,
} from '../features/geometry/api/geometry-service';

// Feature hooks
import { useGeometryUpdate } from '../features/geometry/hooks/useGeometryUpdate';
import { useGeometryDelete } from '../features/geometry/hooks/useGeometryDelete';

// Types
import type { MapFeature } from '../features/geometry/types';
import type { ActiveTool, GeometryFilters } from '../types/components';
import type { GeometryData } from '../features/geometry/types';

// Configuration
import { MAP_CONFIG } from '../config/app';

function App() {
  // Active tool state (replaces individual mode states)
  const [activeTool, setActiveTool] = useState<ActiveTool>('none');
  
  // Toolbar collapse states
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isTopToolbarCollapsed, setIsTopToolbarCollapsed] = useState(false);
  
  // Geometry filter states
  const [geometryFilters, setGeometryFilters] = useState<GeometryFilters>({
    showAll: true,
    showPoint: true,
    showLineString: true,
    showPolygon: true
  });
  
  // Info popup state
  const [infoPopupFeature, setInfoPopupFeature] = useState<MapFeature | null>(null);
  
  // List panel state
  const [isListPanelOpen, setIsListPanelOpen] = useState(false);
  const [geometriesList, setGeometriesList] = useState<GeometryData[]>([]);
  
  // Other state'ler
  const [selectedFeatures, setSelectedFeatures] = useState<MapFeature[]>([]);
  const [intersectResult, setIntersectResult] = useState<string | null>(null);
  
  // Modal state'leri
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalGeometryType, setModalGeometryType] = useState<GeometryType | null>(null);
  const [newGeometryName, setNewGeometryName] = useState('');
  const [newGeometryDescription, setNewGeometryDescription] = useState('');
  const [isModalNameError, setIsModalNameError] = useState(false);
  
  // Geometry update hook
  const {
    pendingUpdate,
    updateStatus,
    handleFeatureModified,
    confirmUpdate,
    cancelUpdate,
    clearUpdateStatus
  } = useGeometryUpdate();
  
  // Ref'ler
  const tempDrawnFeatureRef = useRef<any>(null);
  const removeFeatureRef = useRef<((feature: any) => void) | null>(null);
  const navigateToGeometryRef = useRef<((wktString: string, options?: any) => Promise<void>) | null>(null);

  // Geometry delete hook with feature removal callback
  const {
    pendingDelete,
    deleteStatus,
    handleDeleteRequest,
    confirmDelete,
    cancelDelete,
    clearDeleteStatus
  } = useGeometryDelete({
    onFeatureRemoved: (feature) => {
      if (removeFeatureRef.current) {
        removeFeatureRef.current(feature);
      }
    }
  });

  // Derived states from activeTool
  const currentDrawType = 
    activeTool === 'draw-point' ? 'Point' :
    activeTool === 'draw-line' ? 'LineString' :
    activeTool === 'draw-polygon' ? 'Polygon' : null;
  
  const isIntersectMode = activeTool === 'intersect';
  const isEditMode = activeTool === 'edit';
  const isDeleteMode = activeTool === 'delete';
  const isInfoMode = activeTool === 'info';

  // Sabit değerleri memoize et
  const mapCenter = useMemo(() => MAP_CONFIG.DEFAULT_CENTER, []);
  const mapZoom = useMemo(() => MAP_CONFIG.DEFAULT_ZOOM, []);

  // Tool selection handler
  const handleToolSelect = useCallback((tool: ActiveTool) => {
    // Clear states when switching tools
    if (tool !== activeTool) {
      setSelectedFeatures([]);
      setIntersectResult(null);
      setInfoPopupFeature(null); // Close info popup when switching tools
    }
    setActiveTool(tool);
  }, [activeTool]);

  // Geometry filter handler
  const handleFiltersChange = useCallback((newFilters: GeometryFilters) => {
    setGeometryFilters(newFilters);
  }, []);

  // List panel handlers
  const handleToggleList = useCallback(() => {
    setIsListPanelOpen(prev => !prev);
  }, []);

  const handleGeometrySelect = useCallback(async (geometry: GeometryData) => {
    console.log('🎯 Navigating to geometry:', {
      id: geometry.id,
      name: geometry.name,
      type: geometry.geometryType,
      wktPreview: geometry.wkt?.substring(0, 50) + '...'
    });
    
    if (!navigateToGeometryRef.current) {
      console.warn('❌ Map navigation function not available');
      alert('Map navigation is not ready yet. Please wait a moment and try again.');
      return;
    }

    if (!geometry.wkt) {
      console.warn('❌ Geometry WKT data not available');
      alert('This geometry does not have valid coordinate data.');
      return;
    }

    try {
      await navigateToGeometryRef.current(geometry.wkt, {
        duration: 1200, // Smooth 1.2s animation
        padding: 80,    // More padding for better visual context
        minZoom: 12,    // Ensure minimum zoom for small geometries
        maxZoom: 17     // Reasonable maximum zoom
      });
      console.log('✅ Successfully navigated to geometry:', geometry.name);
    } catch (error) {
      console.error('❌ Failed to navigate to geometry:', error);
      alert('Failed to navigate to the selected geometry. Please try again.');
    }
  }, []);

  const handleDeleteGeometry = useCallback(async (id: number) => {
    // Find the geometry to determine its type
    const geometry = geometriesList.find(g => g.id === id);
    if (!geometry || !geometry.geometryType) {
      console.error('Geometry not found or type unknown');
      return;
    }

    try {
      await deleteGeometry(geometry.geometryType, id);
      // Refresh the geometries list
      await loadGeometriesList();
    } catch (error) {
      console.error('Failed to delete geometry:', error);
      throw error; // Re-throw to let the component handle it
    }
  }, [geometriesList]);

  // Load geometries list
  const loadGeometriesList = useCallback(async () => {
    try {
      const geometries = await fetchGeometriesList();
      setGeometriesList(geometries);
    } catch (error) {
      console.error('Failed to load geometries list:', error);
    }
  }, []);

  // Load geometries list when list panel opens
  useEffect(() => {
    if (isListPanelOpen) {
      loadGeometriesList();
    }
  }, [isListPanelOpen, loadGeometriesList]);

  // Feature seçim handler'ları
  const handleFeatureSelectedForIntersect = useCallback((feature: MapFeature) => {
    setSelectedFeatures(prev => {
      const newFeatures = [...prev, feature];
      if (newFeatures.length === 2) {
        handleIntersectionCheck(newFeatures[0], newFeatures[1]);
      }
      return newFeatures;
    });
  }, []);

  const handleFeatureSelectedForInfo = useCallback((feature: MapFeature) => {
    setInfoPopupFeature(feature);
  }, []);

  const handleCloseInfoPopup = useCallback(() => {
    setInfoPopupFeature(null);
  }, []);

  const handleFeatureSelectedForDelete = useCallback((feature: MapFeature) => {
    const props = feature.getProperties();
    const geometryType = feature.getGeometry()?.getType() || 'Unknown';
    
    handleDeleteRequest(
      feature,
      geometryType,
      props.id,
      props.name || 'İsimsiz Geometri'
    );
  }, [handleDeleteRequest]);

  const handleDrawEnd = useCallback((feature: MapFeature, geometryType: GeometryType) => {
    tempDrawnFeatureRef.current = feature;
    setModalGeometryType(geometryType);
    setNewGeometryName('');
    setNewGeometryDescription('');
    setIsModalNameError(false);
    setIsModalOpen(true);
  }, []);

  // Map ready handler to get the removeFeature function and navigation function
  const handleMapReady = useCallback((
    removeFeature: (feature: any) => void,
    navigateToGeometry: (wktString: string, options?: any) => Promise<void>
  ) => {
    removeFeatureRef.current = removeFeature;
    navigateToGeometryRef.current = navigateToGeometry;
  }, []);

  // Modal handler'ları
  const closeModal = useCallback(() => {
    // Remove the temporary feature from the map if it exists (for cancellation)
    const tempFeature = tempDrawnFeatureRef.current;
    if (tempFeature && removeFeatureRef.current) {
      removeFeatureRef.current(tempFeature);
    }
    
    setIsModalOpen(false);
    setModalGeometryType(null);
    setNewGeometryName('');
    setNewGeometryDescription('');
    setIsModalNameError(false);
    tempDrawnFeatureRef.current = null;
  }, []);

  const closeModalAfterSave = useCallback(() => {
    // Don't remove the feature - it's now a saved geometry
    setIsModalOpen(false);
    setModalGeometryType(null);
    setNewGeometryName('');
    setNewGeometryDescription('');
    setIsModalNameError(false);
    tempDrawnFeatureRef.current = null;
  }, []);

  const handleSaveGeometry = useCallback(async () => {
    if (!newGeometryName.trim()) {
      setIsModalNameError(true);
      return;
    }

    setIsModalNameError(false);
    const feature = tempDrawnFeatureRef.current;
    if (!feature) {
      console.error('Kaydedilecek geometri bulunamadı.');
      closeModalAfterSave(); // Use closeModalAfterSave since no temp feature to remove
      return;
    }

    const wktFormat = new WKT();
    const wkt = wktFormat.writeFeature(feature, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    });
    const geometryType = feature.getGeometry()?.getType();

    const name = newGeometryName.trim();
    const description = newGeometryDescription.trim() || undefined;

    try {
      let savedGeometry;
      if (geometryType === 'Point') {
        savedGeometry = await addPoint({ name, wkt, description });
      } else if (geometryType === 'LineString') {
        savedGeometry = await addLine({ name, wkt, description });
      } else if (geometryType === 'Polygon') {
        savedGeometry = await addPolygon({ name, wkt, description });
      }

      // Update the feature with the returned data from the backend
      if (savedGeometry) {
        feature.setProperties({
          id: savedGeometry.id,
          name: savedGeometry.name,
          description: savedGeometry.description,
          geometryType: geometryType,
          createdAt: savedGeometry.createdAt,
          updatedAt: savedGeometry.updatedAt
        });
        
        console.log(`Feature updated with ID: ${savedGeometry.id}`, {
          featureId: savedGeometry.id,
          featureName: savedGeometry.name,
          properties: feature.getProperties()
        });
      }

      const typeLabel = geometryType === 'Point' ? 'Nokta' :
                       geometryType === 'LineString' ? 'Çizgi' : 'Poligon';
      alert(`✅ ${typeLabel} "${name}" başarıyla eklendi!`);
      console.log(`${geometryType} başarıyla eklendi!`);

      closeModalAfterSave();
    } catch (error) {
      console.error(`Error adding ${geometryType}:`, error);
      const typeLabel = geometryType === 'Point' ? 'Nokta' :
                       geometryType === 'LineString' ? 'Çizgi' : 'Poligon';
      alert(`❌ ${typeLabel} eklenirken bir hata oluştu!`);
    }
  }, [newGeometryName, newGeometryDescription, closeModalAfterSave]);

  // Kesişim kontrolü
  const handleIntersectionCheck = useCallback(async (feature1: MapFeature, feature2: MapFeature) => {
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
        ? '✅ Seçilen geometriler kesişiyor!'
        : '❌ Seçilen geometriler kesişmiyor.';
        
      setIntersectResult(resultMessage);
      alert(resultMessage);
      
      setSelectedFeatures([]);
      setActiveTool('none');
    } catch (error) {
      console.error('Kesişim kontrolü hatası:', error);
      alert('❌ Kesişim kontrolü sırasında bir hata oluştu!');
      setIntersectResult('Hata: Kesişim kontrolü yapılamadı.');
      setSelectedFeatures([]);
      setActiveTool('none');
    }
  }, []);

  return (
    <>
      <AppLayout
        toolbar={
          <Toolbar
            activeTool={activeTool}
            onToolSelect={handleToolSelect}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={setIsSidebarCollapsed}
          />
        }
        mapView={
          <MapView
            center={mapCenter}
            zoom={mapZoom}
            isIntersectMode={isIntersectMode}
            drawType={currentDrawType}
            isEditMode={isEditMode}
            isDeleteMode={isDeleteMode}
            isInfoMode={isInfoMode}
            geometryFilters={geometryFilters}
            onFeatureSelectedForIntersect={handleFeatureSelectedForIntersect}
            onFeatureSelectedForInfo={handleFeatureSelectedForInfo}
            onFeatureSelectedForDelete={handleFeatureSelectedForDelete}
            onDrawEnd={handleDrawEnd}
            onFeatureModified={handleFeatureModified}
            onMapReady={handleMapReady}
          >
            {/* Top Toolbar - rendered inside map */}
            <TopToolbar
              isCollapsed={isTopToolbarCollapsed}
              onToggleCollapse={setIsTopToolbarCollapsed}
              geometryFilters={geometryFilters}
              onFiltersChange={handleFiltersChange}
              onToggleList={handleToggleList}
            />
            
            {/* Geometry Info Popup - rendered inside map */}
            <GeometryInfoPopup
              feature={infoPopupFeature}
              onClose={handleCloseInfoPopup}
            />
          </MapView>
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
        rightSidebar={
          <GeometryListSidebar
            isOpen={isListPanelOpen}
            onClose={() => setIsListPanelOpen(false)}
            geometries={geometriesList}
            onDeleteGeometry={handleDeleteGeometry}
            onSelectGeometry={handleGeometrySelect}
          />
        }
        rightSidebarWidth={isListPanelOpen ? SIDEBAR_WIDTH : 0}
      />
      
      {/* Update Confirmation Dialog */}
      <UpdateConfirmationDialog
        isOpen={pendingUpdate !== null}
        geometryType={pendingUpdate?.geometryType || ''}
        onConfirm={confirmUpdate}
        onCancel={cancelUpdate}
      />
      
      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={pendingDelete !== null}
        geometryType={pendingDelete?.geometryType || ''}
        geometryName={pendingDelete?.name || ''}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
      
      {/* Update Status Notification */}
      <UpdateStatusNotification
        type={updateStatus.type}
        message={updateStatus.message}
        onClear={clearUpdateStatus}
      />
      
      {/* Delete Status Notification */}
      <UpdateStatusNotification
        type={deleteStatus.type}
        message={deleteStatus.message}
        onClear={clearDeleteStatus}
      />
    </>
  );
}

export default App;
