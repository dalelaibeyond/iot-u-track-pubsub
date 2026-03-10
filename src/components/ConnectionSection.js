import { connectionStore } from '../stores/connectionStore.js';
import { mqttService } from '../services/mqttService.js';
import { createConnectionLog, createErrorLog } from '../services/logService.js';
import { validateBrokerUrl } from '../services/validationService.js';

/**
 * ConnectionSection - Broker connection form component
 */
class ConnectionSection {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.unsubscribe = null;
    
    if (!this.container) {
      throw new Error(`Container with id '${containerId}' not found`);
    }
    
    this.init();
  }

  init() {
    this.render();
    this.bindEvents();
    
    this.unsubscribe = connectionStore.subscribe((state) => {
      this.updateUI(state);
    });
  }

  render() {
    this.container.innerHTML = `
      <div class="connection-section">
        <h3 class="section-title">Broker Connection</h3>
        
        <div class="form-group">
          <label for="broker-url">Broker URL</label>
          <input 
            type="text" 
            id="broker-url" 
            class="form-input" 
            placeholder="ws://localhost:61614"
            value=""
          >
        </div>
        
        <div class="form-row">
          <div class="form-group form-group-half">
            <label for="broker-username">Username (optional)</label>
            <input 
              type="text" 
              id="broker-username" 
              class="form-input form-input-small" 
              placeholder="username"
            >
          </div>
          <div class="form-group form-group-half">
            <label for="broker-password">Password (optional)</label>
            <input 
              type="password" 
              id="broker-password" 
              class="form-input form-input-small" 
              placeholder="password"
            >
          </div>
        </div>
        
        <div class="connection-status" id="connection-status">
          <span class="status-indicator status-disconnected"></span>
          <span class="status-text">Disconnected</span>
        </div>
        
        <div class="button-group">
          <button id="btn-connect" class="btn btn-primary">Connect</button>
          <button id="btn-disconnect" class="btn btn-secondary" disabled>Disconnect</button>
        </div>
        
        <div class="error-message" id="connection-error"></div>
      </div>
    `;
  }

  bindEvents() {
    const connectBtn = this.container.querySelector('#btn-connect');
    const disconnectBtn = this.container.querySelector('#btn-disconnect');
    
    connectBtn.addEventListener('click', () => this.handleConnect());
    disconnectBtn.addEventListener('click', () => this.handleDisconnect());
  }

  updateUI(state) {
    const connectBtn = this.container.querySelector('#btn-connect');
    const disconnectBtn = this.container.querySelector('#btn-disconnect');
    const statusEl = this.container.querySelector('#connection-status');
    const errorEl = this.container.querySelector('#connection-error');
    const urlInput = this.container.querySelector('#broker-url');
    const usernameInput = this.container.querySelector('#broker-username');
    const passwordInput = this.container.querySelector('#broker-password');
    
    // Update button states
    connectBtn.disabled = state.isConnected || state.isConnecting;
    disconnectBtn.disabled = !state.isConnected;
    
    // Update input states
    urlInput.disabled = state.isConnected || state.isConnecting;
    usernameInput.disabled = state.isConnected || state.isConnecting;
    passwordInput.disabled = state.isConnected || state.isConnecting;
    
    // Update status
    if (state.isConnecting) {
      statusEl.innerHTML = '<span class="status-indicator status-connecting"></span><span class="status-text">Connecting...</span>';
      connectBtn.textContent = 'Connecting...';
    } else if (state.isConnected) {
      statusEl.innerHTML = '<span class="status-indicator status-connected"></span><span class="status-text">Connected</span>';
      connectBtn.textContent = 'Connect';
    } else {
      statusEl.innerHTML = '<span class="status-indicator status-disconnected"></span><span class="status-text">Disconnected</span>';
      connectBtn.textContent = 'Connect';
    }
    
    // Show error
    if (state.lastError) {
      errorEl.textContent = state.lastError;
      errorEl.style.display = 'block';
    } else {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  }

  async handleConnect() {
    const urlInput = this.container.querySelector('#broker-url');
    const usernameInput = this.container.querySelector('#broker-username');
    const passwordInput = this.container.querySelector('#broker-password');
    
    const brokerUrl = urlInput.value.trim();
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    
    // Validate inputs
    const validation = validateBrokerUrl(brokerUrl);
    if (!validation.valid) {
      createErrorLog(validation.error, 'Connection');
      return;
    }
    
    // Update credentials in store
    connectionStore.updateCredentials({ brokerUrl, username, password });
    
    // Set connecting state
    connectionStore.setConnecting();
    
    try {
      // Connect to MQTT broker
      await mqttService.connect(brokerUrl, {
        username: username || undefined,
        password: password || undefined
      });
      
      // Set connected state
      connectionStore.setConnected(`conn-${Date.now()}`);
      createConnectionLog('connected', brokerUrl);
      
    } catch (error) {
      connectionStore.setError(error.message);
      createConnectionLog('connected', brokerUrl, error.message);
    }
  }

  async handleDisconnect() {
    const state = connectionStore.getState();
    
    try {
      await mqttService.disconnect();
      connectionStore.setDisconnected();
      createConnectionLog('disconnected', state.brokerUrl);
    } catch (error) {
      createConnectionLog('disconnected', state.brokerUrl, error.message);
    }
  }

  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}

export { ConnectionSection };
export default ConnectionSection;
