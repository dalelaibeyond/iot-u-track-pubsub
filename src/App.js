import { ControlPanel } from './components/ControlPanel.js';
import { LogPanel } from './components/LogPanel.js';
import { mqttService } from './services/mqttService.js';
import { subscriptionStore } from './stores/subscriptionStore.js';
import { connectionStore } from './stores/connectionStore.js';
import { createErrorLog } from './services/logService.js';
import { parse } from './utils/parser.js';

/**
 * App - Root component
 * Main application entry point
 */
class App {
  constructor() {
    this.controlPanel = null;
    this.logPanel = null;
    this.mqttUnsubscribeHandlers = [];
  }

  /**
   * Initialize the application
   */
  init() {
    this.render();
    this.mountComponents();
    this.setupMqttHandlers();
    this.setupGlobalErrorHandling();
  }

  /**
   * Render main layout
   */
  render() {
    const root = document.getElementById('app');
    
    if (!root) {
      throw new Error('Root element with id "app" not found');
    }
    
    root.innerHTML = `
      <div class="app-container">
        <div class="left-panel" id="control-panel"></div>
        <div class="right-panel" id="log-panel"></div>
      </div>
    `;
  }

  /**
   * Mount child components
   */
  mountComponents() {
    // Mount Control Panel (Left)
    this.controlPanel = new ControlPanel('control-panel');
    
    // Mount Log Panel (Right)
    this.logPanel = new LogPanel('log-panel');
  }

  /**
   * Setup MQTT event handlers
   */
  setupMqttHandlers() {
    // Handle incoming messages
    const messageHandler = (topic, payload) => {
      // parse() handles all logging internally (RAW and SIF)
      parse(topic, payload);
    };
    mqttService.on('message', messageHandler);
    this.mqttUnsubscribeHandlers.push(() => mqttService.off('message', messageHandler));

    // Handle connection events
    const connectHandler = () => {
      console.log('MQTT connected');
    };
    mqttService.on('connect', connectHandler);
    this.mqttUnsubscribeHandlers.push(() => mqttService.off('connect', connectHandler));

    const errorHandler = (error) => {
      console.error('MQTT error:', error);
      createErrorLog(error.message, 'MQTT');
    };
    mqttService.on('error', errorHandler);
    this.mqttUnsubscribeHandlers.push(() => mqttService.off('error', errorHandler));

    const closeHandler = () => {
      console.log('MQTT connection closed');
      connectionStore.setDisconnected();
      subscriptionStore.clearAll();
    };
    mqttService.on('close', closeHandler);
    this.mqttUnsubscribeHandlers.push(() => mqttService.off('close', closeHandler));

    const offlineHandler = () => {
      console.log('MQTT client offline');
      connectionStore.setDisconnected();
      subscriptionStore.clearAll();
    };
    mqttService.on('offline', offlineHandler);
    this.mqttUnsubscribeHandlers.push(() => mqttService.off('offline', offlineHandler));
  }

  /**
   * Setup global error handling
   */
  setupGlobalErrorHandling() {
    const errorHandler = (event) => {
      console.error('Global error:', event.error);
      createErrorLog(event.message || 'Unknown error', 'Application');
    };
    
    const rejectionHandler = (event) => {
      console.error('Unhandled rejection:', event.reason);
      createErrorLog(String(event.reason || 'Unknown rejection'), 'Application');
    };
    
    window.addEventListener('error', errorHandler);
    window.addEventListener('unhandledrejection', rejectionHandler);
    
    // Store for cleanup
    this.globalErrorHandlers = { error: errorHandler, rejection: rejectionHandler };
  }

  /**
   * Handle global errors
   * @param {Error} error - Error object
   */
  handleGlobalError(error) {
    console.error('Application error:', error);
    createErrorLog(error?.message || 'Unknown error', 'Application');
  }

  /**
   * Destroy the application
   */
  destroy() {
    // Cleanup MQTT handlers
    this.mqttUnsubscribeHandlers.forEach(unsubscribe => unsubscribe());
    this.mqttUnsubscribeHandlers = [];
    
    // Cleanup global error handlers
    if (this.globalErrorHandlers) {
      window.removeEventListener('error', this.globalErrorHandlers.error);
      window.removeEventListener('unhandledrejection', this.globalErrorHandlers.rejection);
    }
    
    // Cleanup components
    if (this.controlPanel) {
      this.controlPanel.destroy();
    }
    if (this.logPanel) {
      this.logPanel.destroy();
    }
    
    // Disconnect MQTT
    mqttService.disconnect().catch(() => {});
  }
}

export { App };
export default App;
