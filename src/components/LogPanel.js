import { logStore } from '../stores/logStore.js';

/**
 * LogPanel Component - Right Panel Container
 * Displays logs with colorization, readable layout, and JSON formatting
 */
class LogPanel {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.logsContainer = null;
    this.unsubscribe = null;
    
    if (!this.container) {
      throw new Error(`Container with id '${containerId}' not found`);
    }
    
    this.init();
  }

  /**
   * Initialize the LogPanel component
   */
  init() {
    this.render();
    this.bindEvents();
    
    // Subscribe to log store changes
    this.unsubscribe = logStore.subscribe((state) => {
      this.renderLogs(state.logs);
    });
    
    // Initial render
    this.renderLogs(logStore.getState().logs);
  }

  /**
   * Render the main panel structure
   */
  render() {
    this.container.innerHTML = `
      <div class="log-panel">
        <div class="log-panel-header">
          <h3 class="log-panel-title">Message Logs</h3>
          <div class="log-panel-controls">
            <span class="log-count" id="log-count">0 logs</span>
            <button class="btn-export" id="btn-export" title="Export Logs">
              Export
            </button>
            <button class="btn-clear" id="btn-clear" title="Clear Logs">
              Clear
            </button>
          </div>
        </div>
        <div class="log-panel-content" id="log-container">
          <div class="log-empty-state">No messages yet</div>
        </div>
      </div>
    `;
    
    this.logsContainer = this.container.querySelector('#log-container');
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    const exportBtn = this.container.querySelector('#btn-export');
    const clearBtn = this.container.querySelector('#btn-clear');
    
    exportBtn.addEventListener('click', () => this.handleExport());
    clearBtn.addEventListener('click', () => this.handleClear());
  }

  /**
   * Render logs to the panel
   * @param {Array} logs - Array of log entries
   */
  renderLogs(logs) {
    if (!logs || logs.length === 0) {
      this.logsContainer.innerHTML = '<div class="log-empty-state">No messages yet</div>';
      this.updateLogCount(0);
      return;
    }
    
    // Reverse to show newest first (top)
    const reversedLogs = [...logs].reverse();
    const logsHtml = reversedLogs.map(log => this.renderLogEntry(log)).join('');
    this.logsContainer.innerHTML = logsHtml;
    this.updateLogCount(logs.length);
    
    // Auto-scroll to top (newest log)
    this.autoScrollToTop();
  }

  /**
   * Render a single log entry
   * @param {Object} log - Log entry object
   * @returns {string} HTML string for the log entry
   */
  renderLogEntry(log) {
    const typeClass = this.getLogTypeClass(log.type);
    const typeLabel = this.getTypeLabel(log);
    const topicHtml = log.topic ? `<span class="log-topic">${this.escapeHtml(log.topic)}</span>` : '';
    const contentHtml = this.renderLogContent(log);
    
    return `
      <div class="log-entry ${typeClass}" data-log-id="${log.id}">
        <div class="log-entry-header">
          <span class="log-timestamp">${this.escapeHtml(log.timestamp)}</span>
          <span class="log-type">${typeLabel}</span>
          ${topicHtml}
        </div>
        <div class="log-entry-content">
          ${contentHtml}
        </div>
      </div>
    `;
  }

  /**
   * Get type label with format suffix for RECEIVED logs
   * @param {Object} log - Log entry object
   * @returns {string} Type label like "RECEIVED", "RECEIVED(RAW)", "RECEIVED(SIF)"
   */
  getTypeLabel(log) {
    const baseLabel = log.type.toUpperCase();
    
    // For received logs, add format suffix based on payload type
    if (log.type === 'received') {
      // Check if this is SIF (has parsedPayload with deviceType and messageType)
      if (log.parsedPayload && log.parsedPayload.deviceType && log.parsedPayload.messageType) {
        return `${baseLabel}(SIF)`;
      }
      // Check format field
      if (log.format) {
        if (log.format === 'SIF') {
          return `${baseLabel}(SIF)`;
        } else if (log.format === 'RAW' || log.format === 'HEX' || log.format === 'JSON') {
          return `${baseLabel}(RAW)`;
        }
      }
      // Fallback: if has rawPayload but no SIF-specific fields, it's RAW
      if (log.rawPayload && !log.parsedPayload) {
        return `${baseLabel}(RAW)`;
      }
    }
    
    return baseLabel;
  }

  /**
   * Render log content based on type and payload
   * @param {Object} log - Log entry object
   * @returns {string} HTML string for content
   */
  renderLogContent(log) {
    // If there's a parsed JSON payload, show formatted JSON
    if (log.parsedPayload !== null) {
      return this.formatJson(log.parsedPayload);
    }
    
    // If there's a raw payload, show it
    if (log.rawPayload) {
      // Try to parse as JSON for display
      try {
        const parsed = JSON.parse(log.rawPayload);
        return this.formatJson(parsed);
      } catch {
        // Not JSON, show as plain text or HEX
        if (log.format === 'HEX') {
          return `<pre class="log-hex">${this.escapeHtml(log.rawPayload)}</pre>`;
        }
        return `<pre class="log-text">${this.escapeHtml(log.rawPayload)}</pre>`;
      }
    }
    
    // Default: show message
    return `<span class="log-message">${this.escapeHtml(log.message)}</span>`;
  }

  /**
   * Format JSON with compact style and syntax highlighting
   * Arrays are shown with each item on a new line
   * @param {Object} json - JSON object to format
   * @returns {string} HTML string with colorized JSON
   */
  formatJson(json) {
    const compactJson = this.formatCompactJson(json);
    return `<pre class="log-json">${compactJson}</pre>`;
  }

  /**
   * Format JSON in compact style
   * - Arrays: each item on a new line
   * - Objects: inline if simple, multi-line if nested
   * - Keys and values have different colors
   * @param {Object} obj - JSON object
   * @param {number} indent - Current indentation level
   * @returns {string} HTML formatted JSON
   */
  formatCompactJson(obj, indent = 0) {
    const spaces = '  '.repeat(indent);
    
    if (obj === null) {
      return '<span class="json-null">null</span>';
    }
    
    if (typeof obj === 'boolean') {
      return `<span class="json-boolean">${obj}</span>`;
    }
    
    if (typeof obj === 'number') {
      return `<span class="json-number">${obj}</span>`;
    }
    
    if (typeof obj === 'string') {
      return `<span class="json-string">"${this.escapeHtml(obj)}"</span>`;
    }
    
    if (Array.isArray(obj)) {
      if (obj.length === 0) {
        return '[]';
      }
      
      // Array items each on new line
      const items = obj.map(item => {
        const formattedItem = this.formatCompactJson(item, indent + 1);
        return `${spaces}  ${formattedItem}`;
      }).join(',\n');
      
      return `[\n${items}\n${spaces}]`;
    }
    
    // Object
    const keys = Object.keys(obj);
    if (keys.length === 0) {
      return '{}';
    }
    
    // Check if object is simple (no nested objects/arrays)
    const isSimple = keys.every(key => {
      const val = obj[key];
      return val === null || 
             typeof val !== 'object' ||
             (Array.isArray(val) && val.length === 0);
    });
    
    if (isSimple) {
      // Simple object on one line
      const pairs = keys.map(key => {
        const keyHtml = `<span class="json-key">"${this.escapeHtml(key)}"</span>`;
        const valHtml = this.formatCompactJson(obj[key], indent);
        return `${keyHtml}: ${valHtml}`;
      }).join(', ');
      return `{ ${pairs} }`;
    }
    
    // Complex object with nested structures
    const pairs = keys.map(key => {
      const keyHtml = `<span class="json-key">"${this.escapeHtml(key)}"</span>`;
      const valHtml = this.formatCompactJson(obj[key], indent + 1);
      return `${spaces}  ${keyHtml}: ${valHtml}`;
    }).join(',\n');
    
    return `{\n${pairs}\n${spaces}}`;
  }

  /**
   * Get CSS class for log type
   * @param {string} type - Log type
   * @returns {string} CSS class name
   */
  getLogTypeClass(type) {
    const typeClasses = {
      connection: 'log-type-connection',
      subscription: 'log-type-subscription',
      publish: 'log-type-publish',
      received: 'log-type-received',
      error: 'log-type-error'
    };
    return typeClasses[type] || '';
  }

  /**
   * Escape HTML special characters
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   */
  escapeHtml(text) {
    if (typeof text !== 'string') {
      return String(text);
    }
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Update log count display
   * @param {number} count - Number of logs
   */
  updateLogCount(count) {
    const countEl = this.container.querySelector('#log-count');
    if (countEl) {
      countEl.textContent = `${count} log${count !== 1 ? 's' : ''}`;
    }
  }

  /**
   * Auto-scroll to top (newest log entry)
   */
  autoScrollToTop() {
    if (this.logsContainer) {
      this.logsContainer.scrollTop = 0;
    }
  }

  /**
   * Handle export logs button click
   */
  handleExport() {
    const content = logStore.exportLogs();
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `mqtt-logs-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    URL.revokeObjectURL(url);
  }

  /**
   * Handle clear logs button click
   */
  handleClear() {
    if (confirm('Are you sure you want to clear all logs?')) {
      logStore.clearLogs();
    }
  }

  /**
   * Destroy the component and cleanup
   */
  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}

export { LogPanel };
export default LogPanel;
