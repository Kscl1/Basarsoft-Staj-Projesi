import { useState, useCallback } from 'react';
import { deletePoint, deleteLine, deletePolygon } from '../api/geometry-service';
import type { PendingDeleteState, DeleteStatusState, MapFeature } from '../types';

interface UseGeometryDeleteProps {
  onFeatureRemoved?: (feature: MapFeature) => void;
}

export const useGeometryDelete = ({ onFeatureRemoved }: UseGeometryDeleteProps = {}) => {
  const [pendingDelete, setPendingDelete] = useState<PendingDeleteState | null>(null);
  const [deleteStatus, setDeleteStatus] = useState<DeleteStatusState>({ 
    type: null, 
    message: '' 
  });

  // Handle delete request - called when user wants to delete a geometry
  const handleDeleteRequest = useCallback((
    feature: MapFeature,
    geometryType: string,
    id: number | undefined,
    name: string
  ) => {
    if (id) {
      // Set pending delete for confirmation
      setPendingDelete({
        feature,
        geometryType,
        id,
        name
      });
    } else {
      console.warn(`Silinecek özelliğin ID'si bulunamadı:`, {
        feature,
        properties: feature.getProperties(),
        geometryType,
        name
      });
      alert('Bu geometri henüz kaydedilmemiş veya ID bilgisi eksik. Lütfen sayfayı yenileyip tekrar deneyin.');
    }
  }, []);

  // Confirm and execute the delete
  const confirmDelete = useCallback(async () => {
    if (!pendingDelete) return;

    try {
      setDeleteStatus({ type: null, message: '' });

      console.log('Delete data:', {
        geometryType: pendingDelete.geometryType,
        id: pendingDelete.id,
        name: pendingDelete.name
      });

      if (pendingDelete.geometryType === 'Point') {
        await deletePoint(pendingDelete.id);
      } else if (pendingDelete.geometryType === 'LineString') {
        await deleteLine(pendingDelete.id);
      } else if (pendingDelete.geometryType === 'Polygon') {
        await deletePolygon(pendingDelete.id);
      }
      
      setDeleteStatus({ 
        type: 'success', 
        message: `${pendingDelete.name} başarıyla silindi!` 
      });
      console.log(`${pendingDelete.geometryType} "${pendingDelete.name}" başarıyla silindi!`);

      // Remove the feature from the map immediately
      if (onFeatureRemoved) {
        onFeatureRemoved(pendingDelete.feature);
      }
      
    } catch (error) {
      console.error(`Error deleting ${pendingDelete.geometryType}:`, error);
      setDeleteStatus({ 
        type: 'error', 
        message: `${pendingDelete.name} silinirken bir hata oluştu!` 
      });
    } finally {
      setPendingDelete(null);
    }
  }, [pendingDelete]);

  // Cancel the delete
  const cancelDelete = useCallback(() => {
    setPendingDelete(null);
  }, []);

  // Clear delete status
  const clearDeleteStatus = useCallback(() => {
    setDeleteStatus({ type: null, message: '' });
  }, []);

  return {
    pendingDelete,
    deleteStatus,
    handleDeleteRequest,
    confirmDelete,
    cancelDelete,
    clearDeleteStatus
  };
};
