import axios, { AxiosResponse, AxiosError, AxiosInstance } from 'axios';
import { API_CONFIG } from '../config/api';

/**
 * API Client Library
 * Configured axios instance for making API requests
 */

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

// Create axios instance with default configuration
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    console.log('Full URL:', `${config.baseURL}${config.url}`);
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

export default apiClient;
