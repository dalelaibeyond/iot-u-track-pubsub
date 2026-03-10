/**
 * ExportService - Log export functionality
 */

import { EXPORT_FORMATS } from '../utils/constants.js';

/**
 * Export logs to plain text format
 * @param {Array} logs - Array of log entries
 * @returns {string} Text formatted logs
 */
export function exportToText(logs) {
  if (!logs || logs.length === 0) {
    return '';
  }
  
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
 * @param {Array} logs - Array of log entries
 * @returns {string} Markdown formatted logs
 */
export function exportToMarkdown(logs) {
  if (!logs || logs.length === 0) {
    return '';
  }
  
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
 * Generate export filename
 * @param {string} format - Export format ('txt' or 'md')
 * @returns {string} Filename
 */
export function generateFilename(format) {
  const date = new Date().toISOString().slice(0, 10);
  const extension = format === EXPORT_FORMATS.MD ? 'md' : 'txt';
  return `mqtt-log-${date}.${extension}`;
}

/**
 * Trigger file download
 * @param {string} content - File content
 * @param {string} filename - Filename
 */
export function downloadFile(content, filename) {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  URL.revokeObjectURL(url);
}

/**
 * Unified export function
 * @param {Array} logs - Logs to export
 * @param {string} format - Export format
 * @returns {Object} Export result with content and filename
 */
export function exportLogs(logs, format) {
  let content;
  
  if (format === EXPORT_FORMATS.MD) {
    content = exportToMarkdown(logs);
  } else {
    content = exportToText(logs);
  }
  
  const filename = generateFilename(format);
  
  return { content, filename };
}
