import { App } from './App.js';
import './styles/main.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/themes.css';

/**
 * Application entry point
 */
function initializeApp() {
  console.log('[MQTT Dashboard] Starting initialization...');
  
  const appContainer = document.getElementById('app');
  if (!appContainer) {
    console.error('[MQTT Dashboard] CRITICAL: #app element not found!');
    document.body.innerHTML = '<div style="padding: 20px; color: red;">Error: #app container not found</div>';
    return;
  }
  
  try {
    console.log('[MQTT Dashboard] Creating App instance...');
    const app = new App();
    
    console.log('[MQTT Dashboard] Calling app.init()...');
    app.init();
    
    console.log('[MQTT Dashboard] ✅ Initialized successfully');
    
    // Store for debugging
    window.mqttDashboard = app;
  } catch (error) {
    console.error('[MQTT Dashboard] ❌ Failed to initialize:', error);
    console.error(error.stack);
    
    document.body.innerHTML = `
      <div style="padding: 20px; color: #ef4444; background: #1a1a2e; min-height: 100vh;">
        <h1>Failed to start MQTT Dashboard</h1>
        <p><strong>Error:</strong> ${error.message}</p>
        <pre style="background: #0f172a; padding: 10px; overflow: auto;">${error.stack}</pre>
        <p>Check browser console for more details.</p>
      </div>
    `;
  }
}

// Initialize when DOM is ready
console.log('[MQTT Dashboard] main.js loaded, readyState:', document.readyState);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
