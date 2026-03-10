/**
 * JsonUtils - JSON validation and formatting utilities
 */

/**
 * Validate if string is valid JSON
 * @param {string} jsonString - String to validate
 * @returns {boolean} True if valid JSON
 */
export function isValidJson(jsonString) {
  if (typeof jsonString !== 'string') {
    return false;
  }
  try {
    JSON.parse(jsonString);
    return true;
  } catch {
    return false;
  }
}

/**
 * Format JSON object with indentation
 * @param {Object} jsonObject - JSON object to format
 * @returns {string} Formatted JSON string
 */
export function formatJson(jsonObject) {
  try {
    return JSON.stringify(jsonObject, null, 2);
  } catch (error) {
    throw new Error(`Failed to format JSON: ${error.message}`);
  }
}

/**
 * Parse JSON string with error handling
 * @param {string} jsonString - JSON string to parse
 * @returns {Object} Parsed object
 * @throws {Error} If invalid JSON
 */
export function parseJson(jsonString) {
  if (typeof jsonString !== 'string') {
    throw new Error('Input must be a string');
  }
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    throw new Error(`Invalid JSON: ${error.message}`);
  }
}

/**
 * Apply syntax highlighting to JSON (returns HTML)
 * @param {Object} jsonObject - JSON object
 * @returns {string} HTML with syntax highlighting
 */
export function highlightJson(jsonObject) {
  const jsonString = formatJson(jsonObject);
  return jsonString
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/("(?:[^"\\]|\\.)*")(\s*:)/g, '<span class="json-key">$1</span>$2')
    .replace(/: ("(?:[^"\\]|\\.)*")/g, ': <span class="json-string">$1</span>')
    .replace(/: (-?\d+\.?\d*)/g, ': <span class="json-number">$1</span>')
    .replace(/: (true|false)/g, ': <span class="json-boolean">$1</span>')
    .replace(/: (null)/g, ': <span class="json-null">$1</span>');
}
