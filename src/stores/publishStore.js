/**
 * PublishStore - Publish form state management
 */

import { PUBLISH_FORMATS } from '../utils/constants.js';

class PublishStore {
  constructor() {
    this.state = {
      topic: '',
      payload: '',
      format: PUBLISH_FORMATS.JSON,
      isPublishing: false,
      lastError: null,
      history: []
    };
    this.subscribers = [];
  }

  /**
   * Set topic
   * @param {string} topic - Topic name
   */
  setTopic(topic) {
    this.state.topic = topic;
    this._notifySubscribers();
  }

  /**
   * Set payload
   * @param {string} payload - Message payload
   */
  setPayload(payload) {
    this.state.payload = payload;
    this._notifySubscribers();
  }

  /**
   * Set format
   * @param {string} format - Format: 'JSON' or 'HEX'
   */
  setFormat(format) {
    if (!Object.values(PUBLISH_FORMATS).includes(format)) {
      throw new Error(`Invalid format. Must be one of: ${Object.values(PUBLISH_FORMATS).join(', ')}`);
    }
    this.state.format = format;
    this._notifySubscribers();
  }

  /**
   * Set publishing state
   * @param {boolean} isPublishing - Whether publishing is in progress
   */
  setPublishing(isPublishing) {
    this.state.isPublishing = isPublishing;
    this._notifySubscribers();
  }

  /**
   * Set last error
   * @param {string} error - Error message
   */
  setError(error) {
    this.state.lastError = error;
    this._notifySubscribers();
  }

  /**
   * Add to publish history
   * @param {Object} entry - History entry
   * @param {string} entry.topic - Topic
   * @param {string} entry.payload - Payload
   * @param {string} entry.format - Format
   */
  addToHistory(entry) {
    const historyEntry = {
      topic: entry.topic,
      payload: entry.payload,
      format: entry.format,
      timestamp: new Date().toISOString()
    };
    
    this.state.history.unshift(historyEntry);
    
    // Keep only last 50 entries
    if (this.state.history.length > 50) {
      this.state.history = this.state.history.slice(0, 50);
    }
    
    this._notifySubscribers();
  }

  /**
   * Clear publish history
   */
  clearHistory() {
    this.state.history = [];
    this._notifySubscribers();
  }

  /**
   * Reset form to defaults
   */
  resetForm() {
    this.state.payload = '';
    this.state.lastError = null;
    this._notifySubscribers();
  }

  /**
   * Subscribe to state changes
   * @param {Function} callback - Callback function
   * @returns {Function} Unsubscribe function
   */
  subscribe(callback) {
    if (typeof callback !== 'function') {
      throw new Error('Callback must be a function');
    }
    
    this.subscribers.push(callback);
    
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  /**
   * Get current state
   * @returns {Object} Current state
   */
  getState() {
    return {
      topic: this.state.topic,
      payload: this.state.payload,
      format: this.state.format,
      isPublishing: this.state.isPublishing,
      lastError: this.state.lastError,
      history: [...this.state.history]
    };
  }

  /**
   * Notify all subscribers
   * @private
   */
  _notifySubscribers() {
    const state = this.getState();
    this.subscribers.forEach(callback => {
      try {
        callback(state);
      } catch (error) {
        console.error('Error in publish store subscriber:', error);
      }
    });
  }
}

export const publishStore = new PublishStore();
export { PublishStore };
export default publishStore;
