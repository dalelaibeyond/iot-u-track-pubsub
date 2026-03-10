/**
 * Log Store - State Management for Log History
 * Manages log entries with add, get, export, and subscription capabilities
 */

const LOG_TYPES = {
  CONNECTION: 'connection',
  SUBSCRIPTION: 'subscription',
  PUBLISH: 'publish',
  RECEIVED: 'received',
  ERROR: 'error'
};

const EXPORT_FORMATS = {
  TXT: 'txt',
  MD: 'md'
};

const DEFAULT_MAX_LOGS = 1000;

class LogStore {
  constructor() {
    this.state = {
      logs: [],
      exportFormat: EXPORT_FORMATS.TXT,
      maxLogs: DEFAULT_MAX_LOGS
    };
    this.subscribers = [];
  }

  /**
   * Add a new log entry
   * @param {Object} logEntry - The log entry to add
   * @param {string} logEntry.type - Log type: 'connection' | 'subscription' | 'publish' | 'received' | 'error'
   * @param {string} logEntry.message - Log message
   * @param {string} [logEntry.topic] - Topic if applicable
   * @param {string} [logEntry.rawPayload] - Raw payload for received messages
   * @param {object} [logEntry.parsedPayload] - Parsed JSON payload
   * @param {string} [logEntry.format] - Format info (JSON/HEX) for publish logs
   * @returns {Object} The added log entry with generated id and timestamp
   */
  addLog(logEntry) {
    if (!logEntry || typeof logEntry !== 'object') {
      throw new Error('Log entry must be an object');
    }

    if (!logEntry.type || !Object.values(LOG_TYPES).includes(logEntry.type)) {
      throw new Error(`Invalid log type. Must be one of: ${Object.values(LOG_TYPES).join(', ')}`);
    }

    if (!logEntry.message || typeof logEntry.message !== 'string') {
      throw new Error('Log entry must have a message string');
    }

    const newLog = {
      id: this._generateId(),
      timestamp: this._getTimestamp(),
      type: logEntry.type,
      message: logEntry.message,
      topic: logEntry.topic || null,
      rawPayload: logEntry.rawPayload || null,
      parsedPayload: logEntry.parsedPayload || null,
      format: logEntry.format || null
    };

    // Add to logs array
    this.state.logs.push(newLog);

    // Enforce max logs limit by removing oldest entries
    if (this.state.logs.length > this.state.maxLogs) {
      this.state.logs = this.state.logs.slice(-this.state.maxLogs);
    }

    // Notify subscribers
    this._notifySubscribers();

    return newLog;
  }

  /**
   * Get all logs or filter by criteria
   * @param {Object} [filter] - Optional filter criteria
   * @param {string} [filter.type] - Filter by log type
   * @param {string} [filter.topic] - Filter by topic
   * @param {number} [filter.limit] - Limit number of results
   * @returns {Array} Array of log entries
   */
  getLogs(filter = {}) {
    let logs = [...this.state.logs];

    if (filter.type) {
      logs = logs.filter(log => log.type === filter.type);
    }

    if (filter.topic) {
      logs = logs.filter(log => log.topic === filter.topic);
    }

    if (filter.limit && filter.limit > 0) {
      logs = logs.slice(-filter.limit);
    }

    return logs;
  }

  /**
   * Get logs by type
   * @param {string} type - Log type to filter by
   * @returns {Array} Array of matching log entries
   */
  getLogsByType(type) {
    return this.getLogs({ type });
  }

  /**
   * Export logs to the specified format
   * @param {Object} [options] - Export options
   * @param {string} [options.format] - Export format: 'txt' or 'md' (default: current exportFormat)
   * @param {Array} [options.logs] - Specific logs to export (default: all logs)
   * @returns {string} Formatted log content
   */
  exportLogs(options = {}) {
    const format = options.format || this.state.exportFormat;
    const logs = options.logs || this.state.logs;

    if (!logs || logs.length === 0) {
      return '';
    }

    if (format === EXPORT_FORMATS.MD) {
      return this._exportToMarkdown(logs);
    }

    return this._exportToText(logs);
  }

  /**
   * Clear all logs
   */
  clearLogs() {
    this.state.logs = [];
    this._notifySubscribers();
  }

  /**
   * Set the export format
   * @param {string} format - Export format: 'txt' or 'md'
   */
  setExportFormat(format) {
    if (!Object.values(EXPORT_FORMATS).includes(format)) {
      throw new Error(`Invalid export format. Must be one of: ${Object.values(EXPORT_FORMATS).join(', ')}`);
    }
    this.state.exportFormat = format;
    this._notifySubscribers();
  }

  /**
   * Set the maximum number of logs to keep
   * @param {number} maxLogs - Maximum number of logs
   */
  setMaxLogs(maxLogs) {
    if (typeof maxLogs !== 'number' || maxLogs < 1) {
      throw new Error('maxLogs must be a positive number');
    }
    this.state.maxLogs = maxLogs;

    // Trim existing logs if necessary
    if (this.state.logs.length > maxLogs) {
      this.state.logs = this.state.logs.slice(-maxLogs);
      this._notifySubscribers();
    }
  }

  /**
   * Subscribe to state changes
   * @param {Function} callback - Callback function to call on state changes
   * @returns {Function} Unsubscribe function
   */
  subscribe(callback) {
    if (typeof callback !== 'function') {
      throw new Error('Callback must be a function');
    }

    this.subscribers.push(callback);

    // Return unsubscribe function
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  /**
   * Get current state
   * @returns {Object} Current state object
   */
  getState() {
    return {
      logs: [...this.state.logs],
      exportFormat: this.state.exportFormat,
      maxLogs: this.state.maxLogs
    };
  }

  /**
   * Get the count of logs
   * @returns {number} Number of logs
   */
  getLogCount() {
    return this.state.logs.length;
  }

  /**
   * Generate a unique ID for log entries
   * @private
   * @returns {string} Unique identifier
   */
  _generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get formatted timestamp [HH:MM:SS]
   * @private
   * @returns {string} Formatted timestamp
   */
  _getTimestamp() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `[${hours}:${minutes}:${seconds}]`;
  }

  /**
   * Export logs to plain text format
   * @private
   * @param {Array} logs - Logs to export
   * @returns {string} Text formatted logs
   */
  _exportToText(logs) {
    const lines = [];
    
    logs.forEach(log => {
      let line = `${log.timestamp} [${log.type.toUpperCase()}] ${log.message}`;
      
      if (log.topic) {
        line += ` | Topic: ${log.topic}`;
      }
      
      if (log.format) {
        line += ` | Format: ${log.format}`;
      }
      
      if (log.rawPayload) {
        line += ` | Payload: ${log.rawPayload}`;
      }
      
      lines.push(line);
    });
    
    return lines.join('\n');
  }

  /**
   * Export logs to Markdown format
   * @private
   * @param {Array} logs - Logs to export
   * @returns {string} Markdown formatted logs
   */
  _exportToMarkdown(logs) {
    const lines = [];
    
    lines.push('# MQTT Dashboard Logs');
    lines.push('');
    lines.push(`Generated: ${new Date().toISOString()}`);
    lines.push('');
    lines.push('---');
    lines.push('');
    
    logs.forEach(log => {
      lines.push(`## ${log.timestamp} - ${log.type.toUpperCase()}`);
      lines.push('');
      lines.push(`**Message:** ${log.message}`);
      
      if (log.topic) {
        lines.push(`**Topic:** \`${log.topic}\``);
      }
      
      if (log.format) {
        lines.push(`**Format:** ${log.format}`);
      }
      
      if (log.rawPayload) {
        lines.push('**Payload:**');
        lines.push('```');
        lines.push(log.rawPayload);
        lines.push('```');
      }
      
      if (log.parsedPayload) {
        lines.push('**Parsed Payload:**');
        lines.push('```json');
        lines.push(JSON.stringify(log.parsedPayload, null, 2));
        lines.push('```');
      }
      
      lines.push('');
      lines.push('---');
      lines.push('');
    });
    
    return lines.join('\n');
  }

  /**
   * Notify all subscribers of state changes
   * @private
   */
  _notifySubscribers() {
    const state = this.getState();
    this.subscribers.forEach(callback => {
      try {
        callback(state);
      } catch (error) {
        console.error('Error in log store subscriber:', error);
      }
    });
  }
}

// Export singleton instance
export const logStore = new LogStore();

// Export constants for external use
export { LOG_TYPES, EXPORT_FORMATS, DEFAULT_MAX_LOGS };

// Export class for testing
export { LogStore };

export default logStore;
