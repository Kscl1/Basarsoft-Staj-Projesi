/**
 * Application Configuration
 * Global application settings and constants
 */

export const APP_CONFIG = {
  NAME: 'Basarsoft GIS Application',
  VERSION: '1.0.0',
  DESCRIPTION: 'A geographic information system for managing geometric data',
} as const;

export const MAP_CONFIG = {
  DEFAULT_CENTER: [32.8597, 39.9334] as [number, number],
  DEFAULT_ZOOM: 6,
  MIN_ZOOM: 1,
  MAX_ZOOM: 20,
} as const;

export const UI_CONFIG = {
  SIDEBAR_WIDTH: 300,
  TOOLBAR_HEIGHT: 60,
  ANIMATION_DURATION: 200,
} as const;
