import { logStore, EXPORT_FORMATS } from '../stores/logStore.js';
import { exportLogs, downloadFile } from '../services/exportService.js';

/**
 * ExportControls - Log export controls component
 */
class ExportControls {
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
    
    this.unsubscribe = logStore.subscribe((state) => {
      this.updateUI(state);
    });
  }

  render() {
    this.container.innerHTML = `
      <div class="export-controls">
        <label for="export-format">Export Format:</label>
        <select id="export-format" class="export-select">
          <option value="${EXPORT_FORMATS.TXT}">Text (.txt)</option>
          <option value="${EXPORT_FORMATS.MD}">Markdown (.md)</option>
        </select>
        <button id="btn-save-logs" class="btn btn-export" disabled>Save Logs</button>
      </div>
    `;
  }

  bindEvents() {
    const formatSelect = this.container.querySelector('#export-format');
    const saveBtn = this.container.querySelector('#btn-save-logs');
    
    formatSelect.addEventListener('change', (e) => {
      logStore.setExportFormat(e.target.value);
    });
    
    saveBtn.addEventListener('click', () => this.handleSaveLogs());
  }

  updateUI(state) {
    const saveBtn = this.container.querySelector('#btn-save-logs');
    const formatSelect = this.container.querySelector('#export-format');
    
    // Enable/disable save button based on log count
    saveBtn.disabled = state.logs.length === 0;
    
    // Update format select to match state
    if (formatSelect.value !== state.exportFormat) {
      formatSelect.value = state.exportFormat;
    }
  }

  handleSaveLogs() {
    const state = logStore.getState();
    
    if (state.logs.length === 0) {
      return;
    }
    
    const { content, filename } = exportLogs(state.logs, state.exportFormat);
    downloadFile(content, filename);
  }

  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}

export { ExportControls };
export default ExportControls;
