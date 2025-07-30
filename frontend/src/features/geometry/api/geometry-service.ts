import { apiClient } from '../../../lib/api-client';
import { API_ENDPOINTS } from '../../../config/api';
import type { ApiResponse } from '../../../types';
import type { 
  GeometryData, 
  CreateGeometryRequest, 
  UpdateGeometryRequest
} from '../types';

/**
 * Geometry API Service
 * API functions for geometry CRUD operations
 */

// Generic API request wrapper
async function apiRequest<T>(
  requestFn: () => Promise<{ data: ApiResponse<T> }>
): Promise<T> {
  try {
    const response = await requestFn();
    
    if (!response.data.success) {
      throw new Error(response.data.error || response.data.message || 'API request failed');
    }
    
    return response.data.data;
  } catch (error) {
    // Enhanced error logging
    console.error('API Request Error Details:', {
      error,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('An unexpected error occurred');
  }
}

// Fetch functions
export const fetchPoints = async (): Promise<GeometryData[]> => {
  return apiRequest(() => apiClient.get<ApiResponse<GeometryData[]>>(API_ENDPOINTS.GEOMETRY.POINTS));
};

export const fetchLines = async (): Promise<GeometryData[]> => {
  return apiRequest(() => apiClient.get<ApiResponse<GeometryData[]>>(API_ENDPOINTS.GEOMETRY.LINES));
};

export const fetchPolygons = async (): Promise<GeometryData[]> => {
  return apiRequest(() => apiClient.get<ApiResponse<GeometryData[]>>(API_ENDPOINTS.GEOMETRY.POLYGONS));
};

// Generic fetch function for all geometries
export const fetchAllGeometries = async (): Promise<{
  points: GeometryData[];
  lines: GeometryData[];
  polygons: GeometryData[];
}> => {
  try {
    const [points, lines, polygons] = await Promise.all([
      fetchPoints(),
      fetchLines(),
      fetchPolygons(),
    ]);
    
    return { points, lines, polygons };
  } catch (error) {
    console.error('Error fetching all geometries:', error);
    // Return empty arrays instead of throwing
    return { points: [], lines: [], polygons: [] };
  }
};

// Combined fetch function for list display
export const fetchGeometriesList = async (): Promise<GeometryData[]> => {
  try {
    const { points, lines, polygons } = await fetchAllGeometries();
    
    // Add geometry type information and combine all geometries
    const allGeometries: GeometryData[] = [
      ...points.map(p => ({ ...p, geometryType: 'Point' as const })),
      ...lines.map(l => ({ ...l, geometryType: 'LineString' as const })),
      ...polygons.map(pol => ({ ...pol, geometryType: 'Polygon' as const }))
    ];
    
    // Sort by creation date (newest first)
    return allGeometries.sort((a, b) => {
      if (!a.createdAt || !b.createdAt) return 0;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  } catch (error) {
    console.error('Error fetching geometries list:', error);
    return [];
  }
};

// Generic delete function
export const deleteGeometry = async (
  geometryType: 'Point' | 'LineString' | 'Polygon',
  id: number
): Promise<void> => {
  switch (geometryType) {
    case 'Point':
      return deletePoint(id);
    case 'LineString':
      return deleteLine(id);
    case 'Polygon':
      return deletePolygon(id);
    default:
      throw new Error(`Unsupported geometry type: ${geometryType}`);
  }
};

// Create functions
export const addPoint = async (pointData: CreateGeometryRequest): Promise<GeometryData> => {
  return apiRequest(() => apiClient.post<ApiResponse<GeometryData>>(API_ENDPOINTS.GEOMETRY.POINTS, pointData));
};

export const addLine = async (lineData: CreateGeometryRequest): Promise<GeometryData> => {
  return apiRequest(() => apiClient.post<ApiResponse<GeometryData>>(API_ENDPOINTS.GEOMETRY.LINES, lineData));
};

export const addPolygon = async (polygonData: CreateGeometryRequest): Promise<GeometryData> => {
  return apiRequest(() => apiClient.post<ApiResponse<GeometryData>>(API_ENDPOINTS.GEOMETRY.POLYGONS, polygonData));
};

// Generic add geometry function
export const addGeometry = async (
  geometryType: 'Point' | 'LineString' | 'Polygon',
  data: CreateGeometryRequest
): Promise<GeometryData> => {
  switch (geometryType) {
    case 'Point':
      return addPoint(data);
    case 'LineString':
      return addLine(data);
    case 'Polygon':
      return addPolygon(data);
    default:
      throw new Error(`Unsupported geometry type: ${geometryType}`);
  }
};

// Update functions
export const updatePoint = async (
  id: number, 
  pointData: UpdateGeometryRequest
): Promise<GeometryData> => {
  return apiRequest(() => apiClient.put<ApiResponse<GeometryData>>(`${API_ENDPOINTS.GEOMETRY.POINTS}/${id}`, pointData));
};

export const updateLine = async (
  id: number, 
  lineData: UpdateGeometryRequest
): Promise<GeometryData> => {
  return apiRequest(() => apiClient.put<ApiResponse<GeometryData>>(`${API_ENDPOINTS.GEOMETRY.LINES}/${id}`, lineData));
};

export const updatePolygon = async (
  id: number, 
  polygonData: UpdateGeometryRequest
): Promise<GeometryData> => {
  return apiRequest(() => apiClient.put<ApiResponse<GeometryData>>(`${API_ENDPOINTS.GEOMETRY.POLYGONS}/${id}`, polygonData));
};

// Generic update geometry function
export const updateGeometry = async (
  geometryType: 'Point' | 'LineString' | 'Polygon',
  id: number,
  data: UpdateGeometryRequest
): Promise<GeometryData> => {
  switch (geometryType) {
    case 'Point':
      return updatePoint(id, data);
    case 'LineString':
      return updateLine(id, data);
    case 'Polygon':
      return updatePolygon(id, data);
    default:
      throw new Error(`Unsupported geometry type: ${geometryType}`);
  }
};

// Delete functions
export const deletePoint = async (id: number): Promise<void> => {
  return apiRequest(() => apiClient.delete<ApiResponse<void>>(`${API_ENDPOINTS.GEOMETRY.POINTS}/${id}`));
};

export const deleteLine = async (id: number): Promise<void> => {
  return apiRequest(() => apiClient.delete<ApiResponse<void>>(`${API_ENDPOINTS.GEOMETRY.LINES}/${id}`));
};

export const deletePolygon = async (id: number): Promise<void> => {
  return apiRequest(() => apiClient.delete<ApiResponse<void>>(`${API_ENDPOINTS.GEOMETRY.POLYGONS}/${id}`));
};

// Spatial query functions
export const intersectsGeometry = async (
  geometry1WKT: string, 
  geometry2WKT: string
): Promise<boolean> => {
  const requestData = {
    Geometry1WKT: geometry1WKT,
    Geometry2WKT: geometry2WKT,
  };
  
  return apiRequest(() => 
    apiClient.post<ApiResponse<boolean>>(API_ENDPOINTS.GEOMETRY.INTERSECTS, requestData)
  );
};
