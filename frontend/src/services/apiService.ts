import axios, { AxiosResponse, AxiosError } from 'axios';
import type { 
  GeometryData, 
  CreateGeometryRequest, 
  UpdateGeometryRequest, 
  ApiResponse,
  ApiError 
} from '../types';

// API Configuration
const API_BASE_URL = 'http://localhost:5262/api';
const REQUEST_TIMEOUT = 10000; // 10 saniye

// default config ile axios örneği oluşturma
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    const apiError: ApiError = {
      message: error.message || 'An unknown error occurred',
      status: error.response?.status,
      code: error.code,
    };
    
    if (error.response?.data) {
      const errorData = error.response.data as any;
      apiError.message = errorData.message || errorData.error || apiError.message;
    }
    
    console.error('API Response Error:', apiError);
    return Promise.reject(apiError);
  }
);

// Generic API request wrapper
async function apiRequest<T>(
  requestFn: () => Promise<AxiosResponse<ApiResponse<T>>>
): Promise<T> {
  try {
    const response = await requestFn();
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'API request failed');
    }
    
    return response.data.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('An unexpected error occurred');
  }
}

// Fetch functions
export const fetchPoints = async (): Promise<GeometryData[]> => {
  return apiRequest(() => apiClient.get<ApiResponse<GeometryData[]>>('/Point'));
};

export const fetchLines = async (): Promise<GeometryData[]> => {
  return apiRequest(() => apiClient.get<ApiResponse<GeometryData[]>>('/Line'));
};

export const fetchPolygons = async (): Promise<GeometryData[]> => {
  return apiRequest(() => apiClient.get<ApiResponse<GeometryData[]>>('/Polygon'));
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

// Create functions
export const addPoint = async (pointData: CreateGeometryRequest): Promise<GeometryData> => {
  return apiRequest(() => apiClient.post<ApiResponse<GeometryData>>('/Point', pointData));
};

export const addLine = async (lineData: CreateGeometryRequest): Promise<GeometryData> => {
  return apiRequest(() => apiClient.post<ApiResponse<GeometryData>>('/Line', lineData));
};

export const addPolygon = async (polygonData: CreateGeometryRequest): Promise<GeometryData> => {
  return apiRequest(() => apiClient.post<ApiResponse<GeometryData>>('/Polygon', polygonData));
};

// Generic add geometry function
export const addGeometry = async (
  geometryType: 'Point' | 'LineString' | 'Polygon',
  data: CreateGeometryRequest
): Promise<GeometryData> => {
  const endpoint = geometryType === 'LineString' ? 'Line' : geometryType;
  return apiRequest(() => apiClient.post<ApiResponse<GeometryData>>(`/${endpoint}`, data));
};

// Update functions
export const updatePoint = async (
  id: number, 
  pointData: UpdateGeometryRequest
): Promise<GeometryData> => {
  return apiRequest(() => apiClient.put<ApiResponse<GeometryData>>(`/Point/${id}`, pointData));
};

export const updateLine = async (
  id: number, 
  lineData: UpdateGeometryRequest
): Promise<GeometryData> => {
  return apiRequest(() => apiClient.put<ApiResponse<GeometryData>>(`/Line/${id}`, lineData));
};

export const updatePolygon = async (
  id: number, 
  polygonData: UpdateGeometryRequest
): Promise<GeometryData> => {
  return apiRequest(() => apiClient.put<ApiResponse<GeometryData>>(`/Polygon/${id}`, polygonData));
};

// Generic update geometry function
export const updateGeometry = async (
  geometryType: 'Point' | 'LineString' | 'Polygon',
  id: number,
  data: UpdateGeometryRequest
): Promise<GeometryData> => {
  const endpoint = geometryType === 'LineString' ? 'Line' : geometryType;
  return apiRequest(() => apiClient.put<ApiResponse<GeometryData>>(`/${endpoint}/${id}`, data));
};

// Delete functions
export const deletePoint = async (id: number): Promise<void> => {
  return apiRequest(() => apiClient.delete<ApiResponse<void>>(`/Point/${id}`));
};

export const deleteLine = async (id: number): Promise<void> => {
  return apiRequest(() => apiClient.delete<ApiResponse<void>>(`/Line/${id}`));
};

export const deletePolygon = async (id: number): Promise<void> => {
  return apiRequest(() => apiClient.delete<ApiResponse<void>>(`/Polygon/${id}`));
};

// Spatial query functions
export const intersectsGeometry = async (
  geometry1WKT: string, 
  geometry2WKT: string
): Promise<boolean> => {
  return apiRequest(() => 
    apiClient.post<ApiResponse<boolean>>('/Geometry/Intersects', {
      geometry1WKT,
      geometry2WKT,
    })
  );
};

// Additional spatial operations (belki ileride kullanırım)
export const bufferGeometry = async (
  geometryWKT: string, 
  distance: number
): Promise<string> => {
  return apiRequest(() => 
    apiClient.post<ApiResponse<string>>('/Geometry/Buffer', {
      geometryWKT,
      distance,
    })
  );
};

export const calculateArea = async (geometryWKT: string): Promise<number> => {
  return apiRequest(() => 
    apiClient.post<ApiResponse<number>>('/Geometry/Area', { geometryWKT })
  );
};

export const calculateLength = async (geometryWKT: string): Promise<number> => {
  return apiRequest(() => 
    apiClient.post<ApiResponse<number>>('/Geometry/Length', { geometryWKT })
  );
};

// Health check
export const healthCheck = async (): Promise<{ status: string; timestamp: string }> => {
  return apiRequest(() => 
    apiClient.get<ApiResponse<{ status: string; timestamp: string }>>('/health')
  );
};