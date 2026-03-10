/**
 * LogEntry - Individual log entry display component
 * Renders a single log entry with formatting
 */
class LogEntry {
  constructor(log) {
    this.log = log;
  }

  /**
   * Render log entry to HTML string
   * @returns {string} HTML string
   */
  render() {
    const typeClass = this.getLogTypeClass(this.log.type);
    const typeLabel = this.getTypeLabel();
    const topicHtml = this.log.topic ? `<span class="log-topic">${this.escapeHtml(this.log.topic)}</span>` : '';
    const contentHtml = this.renderContent();
    
    return `
      <div class="log-entry ${typeClass}" data-log-id="${this.log.id}">
        <div class="log-entry-header">
          <span class="log-timestamp">${this.escapeHtml(this.log.timestamp)}</span>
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
   * @returns {string} Type label like "RECEIVED", "RECEIVED(RAW)", "RECEIVED(SIF)"
   */
  getTypeLabel() {
    const baseLabel = this.log.type.toUpperCase();
    
    // For received logs, add format suffix based on payload type
    if (this.log.type === 'received') {
      // Check if this is SIF (has parsedPayload with deviceType and messageType)
      if (this.log.parsedPayload && this.log.parsedPayload.deviceType && this.log.parsedPayload.messageType) {
        return `${baseLabel}(SIF)`;
      }
      // Check format field for JSON messages
      if (this.log.format === 'JSON') {
        return `${baseLabel}(JSON)`;
      }
      // Check format field for TEXT messages
      if (this.log.format === 'TEXT') {
        return `${baseLabel}(TEXT)`;
      }
      // Check format field for RAW/HEX messages
      if (this.log.format === 'HEX' || this.log.format === 'RAW') {
        return `${baseLabel}(RAW)`;
      }
      // Fallback: if has rawPayload but no parsedPayload, it's RAW
      if (this.log.rawPayload && !this.log.parsedPayload) {
        return `${baseLabel}(RAW)`;
      }
    }
    
    return baseLabel;
  }

  /**
   * Render log content based on type
   * @returns {string} HTML content
   */
  renderContent() {
    // If there's a parsed JSON payload, show formatted JSON
    if (this.log.parsedPayload !== null) {
      return this.formatJson(this.log.parsedPayload);
    }
    
    // If there's a raw payload, show it
    if (this.log.rawPayload) {
      try {
        const parsed = JSON.parse(this.log.rawPayload);
        return this.formatJson(parsed);
      } catch {
        if (this.log.format === 'HEX') {
          return `<pre class="log-hex">${this.escapeHtml(this.log.rawPayload)}</pre>`;
        }
        return `<pre class="log-text">${this.escapeHtml(this.log.rawPayload)}</pre>`;
      }
    }
    
    return `<span class="log-message">${this.escapeHtml(this.log.message)}</span>`;
  }

  /**
   * Format JSON with compact style and syntax highlighting
   * Arrays are shown with each item on a new line
   * @param {Object} json - JSON object
   * @returns {string} HTML string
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
   * @returns {string} CSS class
   */
  getLogTypeClass(type) {
    const classes = {
      connection: 'log-type-connection',
      subscription: 'log-type-subscription',
      publish: 'log-type-publish',
      received: 'log-type-received',
      error: 'log-type-error'
    };
    return classes[type] || '';
  }

  /**
   * Escape HTML special characters
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   */
  escapeHtml(text) {
    if (typeof text !== 'string') return String(text);
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

export { LogEntry };
export default LogEntry;
