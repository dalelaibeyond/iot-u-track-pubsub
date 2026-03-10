# MQTT Dashboard - Agent Guide

## Build Commands

```bash
# Development server (port 3111)
npm run dev

# Production build (outputs to dist/)
npm run build

# Preview production build
npm run preview

# Install dependencies
npm install
```

**Note:** No test or lint commands are currently configured. Tests should be run manually if added.

---

## Code Style Guidelines

### JavaScript
- Use ES6+ features (classes, arrow functions, destructuring, modules)
- Use `const` and `let` (avoid `var`)
- Use single quotes for strings
- Use 2-space indentation
- Max line length: ~100 characters
- Use JSDoc comments for all public methods

### Naming Conventions
- **Classes**: PascalCase (e.g., `ConnectionSection`, `MqttClient`)
- **Variables/Functions**: camelCase (e.g., `brokerUrl`, `handleConnect`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `LOG_TYPES`, `MAX_LOGS`)
- **Private methods**: Prefix with underscore (e.g., `_notifySubscribers`)
- **Files**: camelCase for modules, descriptive names

### Module Organization
1. Imports (external libraries first, then internal with `.js` extensions)
2. JSDoc comments
3. Class/Function definitions
4. Exports (named exports preferred, default export for singletons)

### Import Pattern
```javascript
// External first
import mqtt from 'mqtt';

// Then internal (ALWAYS include .js extension)
import { connectionStore } from '../stores/connectionStore.js';
import { mqttService } from '../services/mqttService.js';
```

### Error Handling
- Use try/catch for async operations
- Log errors with context using `createErrorLog(message, context)`
- Validate inputs before processing
- Graceful degradation (don't crash the UI)

---

## Architecture Patterns

### State Management Pattern
```javascript
class Store {
  constructor() {
    this.state = { /* state data */ };
    this.subscribers = [];
  }
  
  setXxx(value) {
    this.state.xxx = value;
    this._notifySubscribers();
  }
  
  subscribe(callback) {
    this.subscribers.push(callback);
    return () => { /* unsubscribe */ };
  }
  
  _notifySubscribers() {
    const state = this.getState();
    this.subscribers.forEach(cb => cb(state));
  }
}

// Export singleton
export const store = new Store();
```

### Component Pattern
```javascript
class Component {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.unsubscribe = null;
    this.init();
  }
  
  init() {
    this.render();
    this.bindEvents();
    this.unsubscribe = store.subscribe(state => this.updateUI(state));
  }
  
  render() { /* Create DOM elements */ }
  bindEvents() { /* Attach event listeners */ }
  updateUI(state) { /* Update based on state changes */ }
  
  destroy() {
    if (this.unsubscribe) this.unsubscribe();
  }
}
```

---

## Technology Stack

| Category | Technology |
|----------|------------|
| Build Tool | Vite 5.0.0 |
| Language | JavaScript (ES6+) |
| MQTT Library | MQTT.js 5.15.0 |
| Styling | CSS3 (custom, no frameworks) |
| Port | 3111 |

---

## Key File Reference

| File | Purpose |
|------|---------|
| `src/main.js` | App bootstrap, error handling |
| `src/App.js` | Root component, MQTT event wiring |
| `src/services/mqttService.js` | MQTT client wrapper |
| `src/stores/connectionStore.js` | Connection state |
| `src/utils/parser.js` | Message routing and parsing |
| `vite.config.js` | Vite config (port 3111) |
| `package.json` | Dependencies and scripts |

---

## Project Structure

```
src/
├── components/       # UI Components (ConnectionSection, LogPanel, etc.)
├── stores/          # State Management (connectionStore, logStore, etc.)
├── services/        # Business Logic (mqttService, logService, etc.)
├── utils/           # Utility Functions (parser.js, hexUtils.js, etc.)
├── styles/          # CSS (main.css, layout.css, components.css, themes.css)
└── assets/          # Static Assets
```

---

## MQTT Service Usage

```javascript
import { mqttService } from './services/mqttService.js';

// Connect
await mqttService.connect('ws://localhost:61614', {
  username: 'user',
  password: 'pass'
});

// Subscribe
await mqttService.subscribe(['topic/1', 'topic/2'], 0);

// Publish
await mqttService.publish('topic', '{"key":"value"}', { format: 'JSON' });

// Event handling
mqttService.on('message', (topic, payload) => { /* handle */ });
```
