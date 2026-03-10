/**
 * ValidationService - Input validation logic
 */

/**
 * Validate broker URL
 * @param {string} url - Broker URL to validate
 * @returns {Object} Validation result { valid: boolean, error?: string }
 */
export function validateBrokerUrl(url) {
  if (!url || typeof url !== 'string') {
    return { valid: false, error: 'Broker URL is required' };
  }
  
  if (!url.trim()) {
    return { valid: false, error: 'Broker URL cannot be empty' };
  }
  
  // Check for valid protocols
  const validProtocols = ['ws://', 'wss://', 'mqtt://', 'mqtts://'];
  const hasValidProtocol = validProtocols.some(protocol => url.startsWith(protocol));
  
  if (!hasValidProtocol) {
    return { valid: false, error: 'URL must start with ws://, wss://, mqtt://, or mqtts://' };
  }
  
  return { valid: true };
}

/**
 * Validate topic list
 * @param {string|string[]} topics - Topic(s) to validate
 * @returns {Object} Validation result { valid: boolean, error?: string }
 */
export function validateTopics(topics) {
  if (!topics) {
    return { valid: false, error: 'Topics are required' };
  }
  
  const topicArray = Array.isArray(topics) ? topics : [topics];
  
  if (topicArray.length === 0) {
    return { valid: false, error: 'At least one topic is required' };
  }
  
  for (const topic of topicArray) {
    if (typeof topic !== 'string' || !topic.trim()) {
      return { valid: false, error: 'Topic cannot be empty' };
    }
    
    if (!isValidTopic(topic)) {
      return { valid: false, error: `Invalid topic format: ${topic}` };
    }
  }
  
  return { valid: true };
}

/**
 * Validate single publish topic
 * @param {string} topic - Topic to validate
 * @returns {Object} Validation result
 */
export function validatePublishTopic(topic) {
  if (!topic || typeof topic !== 'string' || !topic.trim()) {
    return { valid: false, error: 'Topic is required' };
  }
  
  if (!isValidTopic(topic)) {
    return { valid: false, error: 'Invalid topic format' };
  }
  
  return { valid: true };
}

/**
 * Validate JSON payload
 * @param {string} payload - JSON payload to validate
 * @returns {Object} Validation result
 */
export function validateJsonPayload(payload) {
  if (payload === undefined || payload === null) {
    return { valid: false, error: 'Payload is required' };
  }
  
  const payloadString = typeof payload === 'string' ? payload : JSON.stringify(payload);
  
  if (!payloadString.trim()) {
    return { valid: false, error: 'Payload cannot be empty' };
  }
  
  try {
    JSON.parse(payloadString);
    return { valid: true };
  } catch (error) {
    return { valid: false, error: `Invalid JSON: ${error.message}` };
  }
}

/**
 * Validate HEX payload
 * @param {string} payload - HEX payload to validate
 * @returns {Object} Validation result
 */
export function validateHexPayload(payload) {
  if (!payload || typeof payload !== 'string') {
    return { valid: false, error: 'HEX payload is required' };
  }
  
  const cleanHex = payload.replace(/\s/g, '');
  
  if (!cleanHex) {
    return { valid: false, error: 'HEX payload cannot be empty' };
  }
  
  if (!/^[0-9a-fA-F]+$/.test(cleanHex)) {
    return { valid: false, error: 'HEX payload contains invalid characters' };
  }
  
  if (cleanHex.length % 2 !== 0) {
    return { valid: false, error: 'HEX payload must have even number of characters' };
  }
  
  return { valid: true };
}

/**
 * Check if topic format is valid
 * @param {string} topic - Topic string
 * @returns {boolean} True if valid
 */
export function isValidTopic(topic) {
  if (typeof topic !== 'string') {
    return false;
  }
  
  // MQTT topic cannot be empty
  if (!topic.length) {
    return false;
  }
  
  // MQTT topic cannot contain null character
  if (topic.includes('\0')) {
    return false;
  }
  
  // Topic segments should not be too long (65535 bytes is MQTT spec limit)
  const segments = topic.split('/');
  for (const segment of segments) {
    if (segment.length > 65535) {
      return false;
    }
  }
  
  return true;
}
