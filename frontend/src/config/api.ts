/**
 * API Configuration
 * Global API configuration and settings
 */

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5262/api',
  TIMEOUT: import.meta.env.VITE_API_TIMEOUT ? parseInt(import.meta.env.VITE_API_TIMEOUT) : 10000,
  RETRY_ATTEMPTS: import.meta.env.VITE_API_RETRY_ATTEMPTS ? parseInt(import.meta.env.VITE_API_RETRY_ATTEMPTS) : 3,
} as const;

export const API_ENDPOINTS = {
  GEOMETRY: {
    POINTS: '/points',
    LINES: '/lines',
    POLYGONS: '/polygons',
    INTERSECTS: '/geometry/intersects',
  },
} as const;
