/**
 * Timestamp - Timestamp formatting utilities
 */

/**
 * Get current timestamp in [HH:MM:SS] format
 * @returns {string} Formatted timestamp
 */
export function getTimestamp() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `[${hours}:${minutes}:${seconds}]`;
}

/**
 * Get full timestamp with date
 * @returns {string} Full timestamp
 */
export function getFullTimestamp() {
  const now = new Date();
  return now.toISOString();
}

/**
 * Format a date object
 * @param {Date} date - Date to format
 * @returns {string} Formatted date
 */
export function formatDate(date) {
  if (!(date instanceof Date)) {
    throw new Error('Input must be a Date object');
  }
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `[${hours}:${minutes}:${seconds}]`;
}
