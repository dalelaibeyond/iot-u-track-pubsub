/**
 * Parser - Main MQTT Message Parser Router
 * Routes messages to appropriate parsers based on topic prefix
 */

import { v5008parser } from './v5008parser.js';
import { v6800parser } from './v6800parser.js';
import { logStore, LOG_TYPES } from '../stores/logStore.js';

/**
 * Check if message is binary (contains non-printable characters)
 * @param {string|Uint8Array|Buffer} message - Message to check
 * @returns {boolean} True if message is binary
 */
function isBinaryMessage(message) {
  if (message instanceof Uint8Array || (typeof Buffer !== 'undefined' && Buffer.isBuffer(message))) {
    return true;
  }
  if (typeof message === 'string') {
    // Check for non-printable characters
    for (let i = 0; i < message.length; i++) {
      const charCode = message.charCodeAt(i);
      // Allow printable ASCII (32-126), tab (9), newline (10), carriage return (13)
      if ((charCode < 32 || charCode > 126) && charCode !== 9 && charCode !== 10 && charCode !== 13) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Convert Uint8Array to hex string
 * @param {Uint8Array} uint8Array - Uint8Array to convert
 * @returns {string} Hex string (uppercase, no spaces)
 */
function uint8ArrayToHex(uint8Array) {
  let hex = '';
  for (let i = 0; i < uint8Array.length; i++) {
    hex += uint8Array[i].toString(16).padStart(2, '0');
  }
  return hex.toUpperCase();
}

/**
 * Convert binary message to hex string
 * @param {Uint8Array|Buffer|string} message - Binary message
 * @returns {string} Hex string (uppercase, no spaces)
 */
function binaryToHex(message) {
  let uint8Array;
  
  if (message instanceof Uint8Array) {
    uint8Array = message;
  } else if (typeof Buffer !== 'undefined' && Buffer.isBuffer(message)) {
    uint8Array = new Uint8Array(message);
  } else if (typeof message === 'string') {
    // Convert string to Uint8Array
    uint8Array = new TextEncoder().encode(message);
  } else {
    return '';
  }
  
  return uint8ArrayToHex(uint8Array);
}

/**
 * Format hex string with spaces every 2 characters
 * @param {string} hexString - Hex string without spaces
 * @returns {string} Formatted hex string with spaces
 */
function formatHexString(hexString) {
  // More efficient than regex for large strings
  const chunks = [];
  for (let i = 0; i < hexString.length; i += 2) {
    chunks.push(hexString.slice(i, i + 2));
  }
  return chunks.join(' ');
}

/**
 * Print hex string to UI panel
 * @param {string} topic - MQTT topic
 * @param {string} hexString - Hex string to display
 */
function printHexToUI(topic, hexString) {
  const formattedHex = formatHexString(hexString);
  
  logStore.addLog({
    type: LOG_TYPES.RECEIVED,
    message: `Received binary message on ${topic}`,
    topic: topic,
    rawPayload: formattedHex,
    parsedPayload: null,
    format: 'HEX'
  });
}

/**
 * Print JSON string to UI panel (for raw device messages)
 * @param {string} topic - MQTT topic
 * @param {string} message - Original message string
 * @param {string} format - Format label ('RAW' or 'JSON'), defaults to 'RAW'
 */
function printJsonToUI(topic, message, format = 'RAW') {
  // Parse JSON for display purposes
  let parsedPayload = null;
  try {
    parsedPayload = JSON.parse(message);
  } catch {
    // Not valid JSON, treat as plain text
  }
  
  logStore.addLog({
    type: LOG_TYPES.RECEIVED,
    message: `Received message on ${topic}`,
    topic: topic,
    rawPayload: message,
    parsedPayload: format === 'JSON' ? parsedPayload : null,
    format: format
  });
}

/**
 * Parse MQTT message and route to appropriate parser
 * @param {string} topic - MQTT topic
 * @param {string|Uint8Array|Buffer} message - Message payload
 * @returns {Object|null} Parsed SIF result or null
 */
function parse(topic, message) {
  if (typeof topic !== 'string') {
    console.error('Parser: Topic must be a string');
    return null;
  }

  // 1. Check if topic starts with "V5008Upload"
  if (topic.startsWith('V5008Upload')) {
    console.log('[parser.js] V5008 message detected:', topic);
    // Print raw binary message to UI
    const hexString = binaryToHex(message);
    console.log('[parser.js] hexString:', hexString.substring(0, 50) + '...');
    printHexToUI(topic, hexString);
    // Parse to SIF
    console.log('[parser.js] Calling v5008parser.parseToSIF...');
    const sif = v5008parser.parseToSIF(topic, message);
    console.log('[parser.js] v5008parser result:', sif);
    // Print SIF to UI
    if (sif) {
      logStore.addLog({
        type: LOG_TYPES.RECEIVED,
        message: `Parsed SIF for ${topic}`,
        topic: topic,
        rawPayload: null,
        parsedPayload: sif,
        format: 'SIF'
      });
    }
    return sif;
  }

  // 2. Check if topic starts with "V6800Upload"
  if (topic.startsWith('V6800Upload')) {
    // Convert to string for printing raw message
    let messageString;
    if (message instanceof Uint8Array || (typeof Buffer !== 'undefined' && Buffer.isBuffer(message))) {
      try {
        messageString = new TextDecoder().decode(message);
      } catch {
        messageString = null;
      }
    } else {
      messageString = message;
    }
    // Print raw JSON message to UI
    if (typeof messageString === 'string') {
      printJsonToUI(topic, messageString);
    }
    // Parse to SIF
    const sif = v6800parser.parseToSIF(topic, message);
    // Print SIF to UI
    if (sif) {
      logStore.addLog({
        type: LOG_TYPES.RECEIVED,
        message: `Parsed SIF for ${topic}`,
        topic: topic,
        rawPayload: null,
        parsedPayload: sif,
        format: 'SIF'
      });
    }
    return sif;
  }

  // 3. Convert message to string for processing
  let messageString;
  if (message instanceof Uint8Array || (typeof Buffer !== 'undefined' && Buffer.isBuffer(message))) {
    try {
      messageString = new TextDecoder().decode(message);
    } catch {
      // If decoding fails, treat as binary
      const hexString = binaryToHex(message);
      printHexToUI(topic, hexString);
      return {
        topic,
        format: 'HEX',
        hex: hexString,
        data: null
      };
    }
  } else if (typeof message === 'string') {
    messageString = message;
  } else {
    console.error('Parser: Message must be a string, Uint8Array, or Buffer');
    return null;
  }

  // 4. Check if message is valid JSON
  let parsedData = null;
  let isJson = false;
  
  try {
    parsedData = JSON.parse(messageString);
    isJson = true;
  } catch {
    // Not valid JSON, continue to check if binary
  }

  // If it's JSON, log as JSON format
  if (isJson) {
    printJsonToUI(topic, messageString, 'JSON');
    return {
      topic,
      format: 'JSON',
      data: parsedData
    };
  }

  // 5. Check if string contains non-printable characters (binary data)
  if (isBinaryMessage(messageString)) {
    const hexString = binaryToHex(messageString);
    printHexToUI(topic, hexString);
    return {
      topic,
      format: 'HEX',
      hex: hexString,
      data: null
    };
  }

  // 6. Default: plain text
  printJsonToUI(topic, messageString, 'RAW');
  return {
    topic,
    format: 'TEXT',
    data: messageString
  };
}

/**
 * Parse MQTT message payload into multiple formats (legacy function)
 * Parses MQTT message payloads into multiple formats (hex, text, json)
 * @param {string} topic - The MQTT topic
 * @param {Uint8Array|Buffer|Array|string} payload - The message payload
 * @returns {Object|null} Parsed result with topic, hex, text, and json, or null on error
 */
function parsePayload(topic, payload) {
  if (typeof topic !== 'string') {
    console.error('Parser: Topic must be a string');
    return null;
  }

  // Convert payload to Uint8Array if needed
  let uint8Array;
  if (payload instanceof Uint8Array) {
    uint8Array = payload;
  } else if (Array.isArray(payload)) {
    uint8Array = new Uint8Array(payload);
  } else if (typeof payload === 'string') {
    // Already a string, encode it
    uint8Array = new TextEncoder().encode(payload);
  } else if (typeof Buffer !== 'undefined' && Buffer.isBuffer(payload)) {
    uint8Array = new Uint8Array(payload);
  } else {
    console.error('Parser: Payload must be a Uint8Array, Array, Buffer, or string');
    return null;
  }

  // Convert to HEX string (uppercase, no spaces) - use shared utility
  const hex = uint8ArrayToHex(uint8Array);

  // Convert buffer to text (UTF-8)
  let text;
  try {
    text = new TextDecoder().decode(uint8Array);
  } catch (err) {
    text = '[Binary data]';
  }

  // Attempt JSON parsing
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // Not valid JSON, leave as null
    json = null;
  }

  return {
    topic,
    hex,
    text,
    json
  };
}

export { parse, parsePayload };
export default parse;
