import { useState, useCallback } from 'react';
import { updatePoint, updateLine, updatePolygon } from '../api/geometry-service';
import { featureToWKT } from '../utils';
import type { PendingUpdateState, UpdateStatusState, MapFeature } from '../types';

export const useGeometryUpdate = () => {
  const [pendingUpdate, setPendingUpdate] = useState<PendingUpdateState | null>(null);
  const [updateStatus, setUpdateStatus] = useState<UpdateStatusState>({ 
    type: null, 
    message: '' 
  });

  // Handle feature modification - called when user modifies geometry
  const handleFeatureModified = useCallback((
    feature: MapFeature,
    geometryType: string,
    id: number | undefined,
    name: string,
    originalGeometry?: any
  ) => {
    if (id) {
      // Set pending update for confirmation
      setPendingUpdate({
        feature,
        geometryType,
        id,
        name,
        originalGeometry
      });
    } else {
      console.warn(`Düzenlenen özelliğin ID'si bulunamadı:`, feature);
    }
  }, []);

  // Confirm and execute the update
  const confirmUpdate = useCallback(async () => {
    if (!pendingUpdate) return;

    try {
      setUpdateStatus({ type: null, message: '' });
      
      const wkt = featureToWKT(pendingUpdate.feature);

      const updateData = {
        Id: pendingUpdate.id,
        Name: pendingUpdate.name,
        WKT: wkt
      };

      console.log('Update data being sent:', updateData);
      console.log('Geometry type:', pendingUpdate.geometryType);
      console.log('ID:', pendingUpdate.id);

      if (pendingUpdate.geometryType === 'Point') {
        await updatePoint(pendingUpdate.id, updateData);
      } else if (pendingUpdate.geometryType === 'LineString') {
        await updateLine(pendingUpdate.id, updateData);
      } else if (pendingUpdate.geometryType === 'Polygon') {
        await updatePolygon(pendingUpdate.id, updateData);
      }
      
      setUpdateStatus({ 
        type: 'success', 
        message: `${pendingUpdate.geometryType} başarıyla güncellendi!` 
      });
      console.log(`${pendingUpdate.geometryType} başarıyla güncellendi!`);
    } catch (error) {
      console.error(`Error updating ${pendingUpdate.geometryType}:`, error);
      setUpdateStatus({ 
        type: 'error', 
        message: `${pendingUpdate.geometryType} güncellenirken bir hata oluştu!` 
      });
    } finally {
      setPendingUpdate(null);
    }
  }, [pendingUpdate]);

  // Cancel the update and revert changes
  const cancelUpdate = useCallback(() => {
    if (pendingUpdate && pendingUpdate.originalGeometry) {
      // Revert the feature to its original geometry
      pendingUpdate.feature.setGeometry(pendingUpdate.originalGeometry);
    }
    setPendingUpdate(null);
  }, [pendingUpdate]);

  // Clear update status
  const clearUpdateStatus = useCallback(() => {
    setUpdateStatus({ type: null, message: '' });
  }, []);

  return {
    pendingUpdate,
    updateStatus,
    handleFeatureModified,
    confirmUpdate,
    cancelUpdate,
    clearUpdateStatus
  };
};
