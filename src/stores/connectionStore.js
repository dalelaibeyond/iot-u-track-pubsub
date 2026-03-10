/**
 * ConnectionStore - Connection state management
 */

class ConnectionStore {
  constructor() {
    this.state = {
      isConnected: false,
      isConnecting: false,
      brokerUrl: '',
      username: '',
      password: '',
      lastError: null,
      connectionId: null
    };
    this.subscribers = [];
  }

  /**
   * Set connecting state
   */
  setConnecting() {
    this.state.isConnecting = true;
    this.state.lastError = null;
    this._notifySubscribers();
  }

  /**
   * Set connected state
   * @param {string} connectionId - Unique connection identifier
   */
  setConnected(connectionId) {
    this.state.isConnected = true;
    this.state.isConnecting = false;
    this.state.connectionId = connectionId;
    this.state.lastError = null;
    this._notifySubscribers();
  }

  /**
   * Set disconnected state
   */
  setDisconnected() {
    this.state.isConnected = false;
    this.state.isConnecting = false;
    this.state.connectionId = null;
    this.state.lastError = null;
    this._notifySubscribers();
  }

  /**
   * Set connection error
   * @param {string} error - Error message
   */
  setError(error) {
    this.state.isConnected = false;
    this.state.isConnecting = false;
    this.state.lastError = error;
    this._notifySubscribers();
  }

  /**
   * Update connection credentials
   * @param {Object} credentials - Credentials object
   * @param {string} credentials.brokerUrl - Broker URL
   * @param {string} [credentials.username] - Username
   * @param {string} [credentials.password] - Password
   */
  updateCredentials(credentials) {
    if (credentials.brokerUrl !== undefined) {
      this.state.brokerUrl = credentials.brokerUrl;
    }
    if (credentials.username !== undefined) {
      this.state.username = credentials.username;
    }
    if (credentials.password !== undefined) {
      this.state.password = credentials.password;
    }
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
    return { ...this.state };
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
        console.error('Error in connection store subscriber:', error);
      }
    });
  }
}

export const connectionStore = new ConnectionStore();
export { ConnectionStore };
export default connectionStore;
