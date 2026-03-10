import mqtt from 'mqtt';

/**
 * MQTT Client Wrapper
 * Provides a high-level interface for MQTT operations with event handling
 */
class MqttClient {
  constructor() {
    this.client = null;
    this.eventHandlers = {
      connect: [],
      error: [],
      close: [],
      offline: [],
      message: []
    };
    this._connectPromise = null;
  }

  /**
   * Connect to an MQTT broker
   * @param {string} brokerUrl - The broker URL (e.g., 'ws://localhost:61614')
   * @param {Object} options - Connection options
   * @param {string} options.username - Optional username for authentication
   * @param {string} options.password - Optional password for authentication
   * @param {string} options.clientId - Optional client ID (auto-generated if not provided)
   * @param {number} options.keepalive - Keepalive interval in seconds (default: 60)
   * @param {number} options.connectTimeout - Connection timeout in milliseconds (default: 30000)
   * @param {boolean} options.reconnect - Whether to auto-reconnect (default: false)
   * @returns {Promise<void>}
   */
  async connect(brokerUrl, options = {}) {
    if (this.client) {
      throw new Error('Already connected or connecting');
    }

    // Prevent concurrent connection attempts
    if (this._connectPromise) {
      return this._connectPromise;
    }

    const mqttOptions = {
      clientId: options.clientId || `mqtt-dashboard-${Date.now()}`,
      keepalive: options.keepalive || 60,
      connectTimeout: options.connectTimeout || 30000,
      reconnectPeriod: options.reconnect ? 1000 : 0,
      clean: true
    };

    if (options.username) {
      mqttOptions.username = options.username;
    }

    if (options.password) {
      mqttOptions.password = options.password;
    }

    this._connectPromise = new Promise((resolve, reject) => {
      let isSettled = false;
      
      const settle = (success, result) => {
        if (isSettled) return;
        isSettled = true;
        this._connectPromise = null;
        if (success) resolve(result);
        else reject(result);
      };

      try {
        this.client = mqtt.connect(brokerUrl, mqttOptions);

        // Handle connection success
        this.client.on('connect', () => {
          this._emit('connect');
          settle(true);
        });

        // Handle connection error
        this.client.on('error', (error) => {
          this._emit('error', error);
          if (!this.client?.connected) {
            this.cleanupClient();
            settle(false, error);
          }
        });

        // Handle connection close
        this.client.on('close', () => {
          this._emit('close');
          this.cleanupClient();
        });

        // Handle offline event
        this.client.on('offline', () => {
          this._emit('offline');
        });

        // Handle incoming messages
        this.client.on('message', (topic, payload, packet) => {
          this._emit('message', topic, payload, packet);
        });

      } catch (error) {
        this.cleanupClient();
        settle(false, error);
      }
    });

    return this._connectPromise;
  }

  /**
   * Clean up client resources
   * @private
   */
  cleanupClient() {
    if (this.client) {
      this.client.removeAllListeners();
      this.client = null;
    }
  }

  /**
   * Disconnect from the MQTT broker
   * @param {boolean} force - Force disconnect without waiting for ACK (default: false)
   * @returns {Promise<void>}
   */
  async disconnect(force = false) {
    if (!this.client) {
      return;
    }

    const client = this.client;
    
    // Clear the reference immediately to prevent operations during disconnect
    this.client = null;

    return new Promise((resolve) => {
      if (!client.connected) {
        client.removeAllListeners();
        resolve();
        return;
      }

      // Set up one-time close handler to resolve promise
      const onClose = () => {
        clearTimeout(timeout);
        resolve();
      };

      client.once('close', onClose);

      // Force disconnect after timeout if not closed
      const timeout = setTimeout(() => {
        client.removeListener('close', onClose);
        client.removeAllListeners();
        resolve();
      }, 5000);

      try {
        client.end(force, () => {
          clearTimeout(timeout);
          client.removeListener('close', onClose);
          client.removeAllListeners();
          resolve();
        });
      } catch (error) {
        clearTimeout(timeout);
        client.removeListener('close', onClose);
        client.removeAllListeners();
        resolve();
      }
    });
  }

  /**
   * Subscribe to one or more topics
   * @param {string|string[]} topics - Single topic or array of topics to subscribe to
   * @param {number} qos - Quality of Service level (0, 1, or 2)
   * @returns {Promise<void>}
   */
  async subscribe(topics, qos = 0) {
    if (!this.client || !this.client.connected) {
      throw new Error('Not connected to broker');
    }

    const topicArray = Array.isArray(topics) ? topics : [topics];
    
    if (topicArray.length === 0) {
      throw new Error('No topics provided');
    }

    // Validate QoS
    if (qos < 0 || qos > 2) {
      throw new Error('Invalid QoS level. Must be 0, 1, or 2');
    }

    return new Promise((resolve, reject) => {
      this.client.subscribe(topicArray, { qos }, (error, granted) => {
        if (error) {
          reject(error);
        } else {
          resolve(granted);
        }
      });
    });
  }

  /**
   * Unsubscribe from one or more topics
   * @param {string|string[]} topics - Single topic or array of topics to unsubscribe from
   * @returns {Promise<void>}
   */
  async unsubscribe(topics) {
    if (!this.client || !this.client.connected) {
      throw new Error('Not connected to broker');
    }

    const topicArray = Array.isArray(topics) ? topics : [topics];
    
    if (topicArray.length === 0) {
      throw new Error('No topics provided');
    }

    return new Promise((resolve, reject) => {
      this.client.unsubscribe(topicArray, (error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });
  }

  /**
   * Publish a message to a topic
   * @param {string} topic - The topic to publish to
   * @param {string|Buffer|Object} payload - The message payload
   * @param {Object} options - Publish options
   * @param {number} options.qos - Quality of Service level (0, 1, or 2)
   * @param {boolean} options.retain - Whether to retain the message
   * @param {string} options.format - Payload format: 'JSON' or 'HEX' (default: auto-detect)
   * @returns {Promise<void>}
   */
  async publish(topic, payload, options = {}) {
    if (!this.client || !this.client.connected) {
      throw new Error('Not connected to broker');
    }

    if (!topic || typeof topic !== 'string') {
      throw new Error('Invalid topic');
    }

    const publishOptions = {
      qos: options.qos || 0,
      retain: options.retain || false
    };

    // Validate QoS
    if (publishOptions.qos < 0 || publishOptions.qos > 2) {
      throw new Error('Invalid QoS level. Must be 0, 1, or 2');
    }

    // Convert payload based on format
    let messageBuffer;
    const format = options.format || this._detectFormat(payload);

    try {
      if (format === 'HEX') {
        messageBuffer = this._hexToBuffer(payload);
      } else if (format === 'JSON') {
        messageBuffer = this._jsonToBuffer(payload);
      } else {
        // Default: treat as string or binary array
        messageBuffer = (payload instanceof Uint8Array) ? payload : new TextEncoder().encode(String(payload));
      }
    } catch (error) {
      throw new Error(`Failed to encode payload: ${error.message}`);
    }

    return new Promise((resolve, reject) => {
      this.client.publish(topic, messageBuffer, publishOptions, (error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });
  }

  /**
   * Publish a JSON message
   * @param {string} topic - The topic to publish to
   * @param {Object|string} jsonPayload - JSON object or string
   * @param {Object} options - Publish options
   * @returns {Promise<void>}
   */
  async publishJson(topic, jsonPayload, options = {}) {
    return this.publish(topic, jsonPayload, { ...options, format: 'JSON' });
  }

  /**
   * Publish a HEX message
   * @param {string} topic - The topic to publish to
   * @param {string} hexPayload - HEX string (e.g., '0A1B2C' or '0A 1B 2C')
   * @param {Object} options - Publish options
   * @returns {Promise<void>}
   */
  async publishHex(topic, hexPayload, options = {}) {
    return this.publish(topic, hexPayload, { ...options, format: 'HEX' });
  }

  /**
   * Check if connected to broker
   * @returns {boolean}
   */
  isConnected() {
    return this.client !== null && this.client.connected === true;
  }

  /**
   * Register an event handler
   * @param {string} event - Event name: 'connect', 'error', 'close', 'offline', 'message'
   * @param {Function} callback - Event callback function
   */
  on(event, callback) {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(callback);
  }

  /**
   * Remove an event handler
   * @param {string} event - Event name
   * @param {Function} callback - Event callback function to remove
   */
  off(event, callback) {
    if (!this.eventHandlers[event]) {
      return;
    }
    const index = this.eventHandlers[event].indexOf(callback);
    if (index > -1) {
      this.eventHandlers[event].splice(index, 1);
    }
  }

  /**
   * Remove all event handlers for an event
   * @param {string} event - Event name
   */
  removeAllListeners(event) {
    if (event) {
      this.eventHandlers[event] = [];
    } else {
      // Clear all events
      Object.keys(this.eventHandlers).forEach(key => {
        this.eventHandlers[key] = [];
      });
    }
  }

  /**
   * Get the underlying MQTT.js client instance
   * @returns {Object|null}
   */
  getClient() {
    return this.client;
  }

  /**
   * Emit an event to all registered handlers
   * @private
   */
  _emit(event, ...args) {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event].forEach(callback => {
        try {
          callback(...args);
        } catch (error) {
          console.error(`Error in ${event} handler:`, error);
        }
      });
    }
  }

  /**
   * Detect payload format
   * @private
   * @param {*} payload
   * @returns {string} 'JSON', 'HEX', or 'STRING'
   */
  _detectFormat(payload) {
    if (typeof payload === 'object' && payload !== null && !(payload instanceof Uint8Array)) {
      return 'JSON';
    }
    
    if (typeof payload === 'string') {
      // Check if it's valid HEX (only hex digits and optional spaces)
      const hexPattern = /^[0-9a-fA-F\s]+$/;
      const cleanPayload = payload.replace(/\s/g, '');
      if (hexPattern.test(cleanPayload) && cleanPayload.length % 2 === 0 && cleanPayload.length >= 2) {
        return 'HEX';
      }
      
      // Check if it's valid JSON
      try {
        JSON.parse(payload);
        return 'JSON';
      } catch {
        // Not JSON
      }
    }
    
    return 'STRING';
  }

  /**
   * Convert HEX string to Buffer
   * @private
   * @param {string} hexString - HEX string (e.g., '0A1B2C' or '0A 1B 2C')
   * @returns {Buffer}
   */
  _hexToBuffer(hexString) {
    if (typeof hexString !== 'string') {
      throw new Error('HEX payload must be a string');
    }

    // Remove all whitespace
    const cleanHex = hexString.replace(/\s/g, '');

    // Validate HEX format
    if (!/^[0-9a-fA-F]+$/.test(cleanHex)) {
      throw new Error('Invalid HEX format: contains non-hexadecimal characters');
    }

    // Validate even length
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
   * Convert JSON to Buffer
   * @private
   * @param {Object|string} jsonPayload
   * @returns {Buffer}
   */
  _jsonToBuffer(jsonPayload) {
    let jsonString;
    
    if (typeof jsonPayload === 'object' && jsonPayload !== null) {
      try {
        jsonString = JSON.stringify(jsonPayload);
      } catch (error) {
        throw new Error(`Failed to stringify JSON: ${error.message}`);
      }
    } else if (typeof jsonPayload === 'string') {
      // Validate it's actually valid JSON
      try {
        JSON.parse(jsonPayload);
        jsonString = jsonPayload;
      } catch (error) {
        throw new Error(`Invalid JSON string: ${error.message}`);
      }
    } else {
      throw new Error('JSON payload must be an object or a valid JSON string');
    }

    return new TextEncoder().encode(jsonString);
  }
}

// Export singleton instance
export const mqttService = new MqttClient();

// Also export the class for testing or multiple instances
export { MqttClient };

export default mqttService;
