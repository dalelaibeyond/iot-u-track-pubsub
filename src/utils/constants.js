/**
 * Constants - Application-wide constants
 */

// Re-export from logStore to maintain single source of truth
export { LOG_TYPES, EXPORT_FORMATS, DEFAULT_MAX_LOGS } from '../stores/logStore.js';

export const PUBLISH_FORMATS = {
  JSON: 'JSON',
  HEX: 'HEX',
  RAW: 'RAW'
};

export const MAX_LOGS = 1000;
export const DEFAULT_QOS = 0;

export const COLORS = {
  // Log type colors
  CONNECTION: '#3b82f6',
  SUBSCRIPTION: '#8b5cf6',
  PUBLISH: '#10b981',
  RECEIVED: '#06b6d4',
  ERROR: '#ef4444',
  
  // JSON syntax colors
  JSON_KEY: '#60a5fa',
  JSON_STRING: '#4ade80',
  JSON_NUMBER: '#fbbf24',
  JSON_BOOLEAN: '#f472b6',
  JSON_NULL: '#94a3b8'
};
