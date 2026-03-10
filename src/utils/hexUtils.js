/**
 * HexUtils - HEX conversion utilities
 */

/**
 * Validate HEX string
 * @param {string} hexString - HEX string to validate
 * @returns {boolean} True if valid
 */
export function validateHex(hexString) {
  if (typeof hexString !== 'string') {
    return false;
  }
  const cleanHex = hexString.replace(/\s/g, '');
  if (cleanHex.length === 0) {
    return false;
  }
  if (cleanHex.length % 2 !== 0) {
    return false;
  }
  return /^[0-9a-fA-F]+$/.test(cleanHex);
}

/**
 * Remove spaces from HEX string
 * @param {string} hexString - HEX string with optional spaces
 * @returns {string} HEX without spaces
 */
export function removeSpaces(hexString) {
  if (typeof hexString !== 'string') {
    throw new Error('Input must be a string');
  }
  return hexString.replace(/\s/g, '');
}

/**
 * Convert HEX string to Uint8Array (browser-compatible)
 * @param {string} hexString - HEX string
 * @returns {Uint8Array} Binary array
 */
export function hexToBuffer(hexString) {
  if (typeof hexString !== 'string') {
    throw new Error('HEX payload must be a string');
  }
  
  const cleanHex = removeSpaces(hexString);
  
  if (!/^[0-9a-fA-F]+$/.test(cleanHex)) {
    throw new Error('Invalid HEX format: contains non-hexadecimal characters');
  }
  
  if (cleanHex.length % 2 !== 0) {
    throw new Error('Invalid HEX format: odd number of characters');
  }
  
  if (cleanHex.length === 0) {
    throw new Error('Empty HEX payload');
  }
  
  // Browser-compatible: convert hex to Uint8Array
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = parseInt(cleanHex.substr(i, 2), 16);
  }
  return bytes;
}

/**
 * Format HEX for display with spaces
 * @param {string} hexString - HEX string
 * @returns {string} Formatted HEX
 */
export function formatHexForDisplay(hexString) {
  const cleanHex = removeSpaces(hexString);
  return cleanHex.match(/.{1,2}/g)?.join(' ') || '';
}

/**
 * Get byte count from HEX string
 * @param {string} hexString - HEX string
 * @returns {number} Number of bytes
 */
export function getByteCount(hexString) {
  const cleanHex = removeSpaces(hexString);
  return cleanHex.length / 2;
}
