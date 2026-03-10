/**
 * LogService - Log entry creation and formatting
 */

import { LOG_TYPES } from '../stores/logStore.js';
import { logStore } from '../stores/logStore.js';

/**
 * Create connection log
 * @param {string} type - 'connected' or 'disconnected'
 * @param {string} brokerUrl - Broker URL
 * @param {string} [error] - Error message if any
 * @returns {Object} Log entry
 */
export function createConnectionLog(type, brokerUrl, error = null) {
  const message = error 
    ? `Failed to ${type === 'connected' ? 'connect to' : 'disconnect from'} ${brokerUrl}: ${error}`
    : `${type === 'connected' ? 'Connected to' : 'Disconnected from'} ${brokerUrl}`;
  
  return logStore.addLog({
    type: error ? LOG_TYPES.ERROR : LOG_TYPES.CONNECTION,
    message,
    topic: null,
    rawPayload: null,
    parsedPayload: null,
    format: null
  });
}

/**
 * Create subscription log
 * @param {string} type - 'subscribed' or 'unsubscribed'
 * @param {string} topic - Topic name
 * @param {string} [error] - Error message if any
 * @returns {Object} Log entry
 */
export function createSubscriptionLog(type, topic, error = null) {
  const message = error 
    ? `Failed to ${type} ${topic}: ${error}`
    : `${type === 'subscribed' ? 'Subscribed to' : 'Unsubscribed from'} ${topic}`;
  
  return logStore.addLog({
    type: error ? LOG_TYPES.ERROR : LOG_TYPES.SUBSCRIPTION,
    message,
    topic,
    rawPayload: null,
    parsedPayload: null,
    format: null
  });
}

/**
 * Create publish log
 * @param {string} topic - Topic name
 * @param {string} format - 'JSON' or 'HEX'
 * @param {string} payload - Payload content
 * @param {number} [byteCount] - Number of bytes for HEX
 * @returns {Object} Log entry
 */
export function createPublishLog(topic, format, payload, byteCount = null) {
  let message = `Published to ${topic}`;
  if (byteCount !== null) {
    message += ` (${byteCount} bytes)`;
  }
  
  let parsedPayload = null;
  if (format === 'JSON') {
    try {
      parsedPayload = JSON.parse(payload);
    } catch {
      parsedPayload = null;
    }
  }
  
  return logStore.addLog({
    type: LOG_TYPES.PUBLISH,
    message,
    topic,
    rawPayload: payload,
    parsedPayload,
    format
  });
}

/**
 * Create received message log
 * @param {string} topic - Topic name
 * @param {string} rawPayload - Raw payload string
 * @param {Object} [parsedPayload] - Parsed JSON payload
 * @returns {Object} Log entry
 */
export function createReceivedLog(topic, rawPayload, parsedPayload = null) {
  return logStore.addLog({
    type: LOG_TYPES.RECEIVED,
    message: `Received message on ${topic}`,
    topic,
    rawPayload,
    parsedPayload,
    format: null
  });
}

/**
 * Create error log
 * @param {string} message - Error message
 * @param {string} [context] - Error context
 * @returns {Object} Log entry
 */
export function createErrorLog(message, context = '') {
  const fullMessage = context ? `[${context}] ${message}` : message;
  
  return logStore.addLog({
    type: LOG_TYPES.ERROR,
    message: fullMessage,
    topic: null,
    rawPayload: null,
    parsedPayload: null,
    format: null
  });
}

/**
 * Format JSON for display with syntax highlighting
 * @param {Object} jsonObject - JSON object
 * @returns {string} Formatted JSON string
 */
export function formatJsonForDisplay(jsonObject) {
  return JSON.stringify(jsonObject, null, 2);
}
