import { connectionStore } from '../stores/connectionStore.js';
import { publishStore } from '../stores/publishStore.js';
import { mqttService } from '../services/mqttService.js';
import { createPublishLog, createErrorLog } from '../services/logService.js';
import { validatePublishTopic, validateJsonPayload, validateHexPayload } from '../services/validationService.js';
import { hexToBuffer, getByteCount, removeSpaces } from '../utils/hexUtils.js';
import { PUBLISH_FORMATS } from '../utils/constants.js';

/**
 * PublishSection - Message publish form component
 */
class PublishSection {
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
      console.log('[PublishSection] Connection state changed:', state.isConnected);
      this.updateConnectionState(state.isConnected);
    });
    
    // Get initial state
    const initialState = connectionStore.getState();
    console.log('[PublishSection] Initial state:', initialState.isConnected);
    this.updateConnectionState(initialState.isConnected);
  }

  render() {
    this.container.innerHTML = `
      <div class="publish-section">
        <h3 class="section-title">Publish Message</h3>
        
        <div class="form-group">
          <label for="publish-topic">Topic</label>
          <input 
            type="text" 
            id="publish-topic" 
            class="form-input" 
            placeholder="sensor/data"
            value=""
          >
        </div>
        
        <div class="form-group">
          <label>Format</label>
          <div class="format-selector">
            <label class="radio-label">
              <input type="radio" name="publish-format" value="JSON" checked>
              <span>JSON</span>
            </label>
            <label class="radio-label">
              <input type="radio" name="publish-format" value="HEX">
              <span>HEX</span>
            </label>
            <label class="radio-label">
              <input type="radio" name="publish-format" value="RAW">
              <span>Plain Text</span>
            </label>
          </div>
        </div>
        
        <div class="form-group">
          <label for="publish-payload">Payload</label>
          <textarea 
            id="publish-payload" 
            class="form-textarea" 
            rows="5"
            placeholder='{"temp": 25.5, "humidity": 60}'
          ></textarea>
        </div>
        
        <div class="button-group">
          <button id="btn-publish" class="btn btn-primary">Publish</button>
        </div>
        
        <div class="error-message" id="publish-error"></div>
      </div>
    `;
  }

  bindEvents() {
    const publishBtn = this.container.querySelector('#btn-publish');
    const formatRadios = this.container.querySelectorAll('input[name="publish-format"]');
    
    publishBtn.addEventListener('click', () => this.handlePublish());
    
    formatRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        publishStore.setFormat(e.target.value);
        this.updatePayloadPlaceholder(e.target.value);
      });
    });
  }

  updateConnectionState(isConnected) {
    console.log('[PublishSection] updateConnectionState called:', isConnected);
    
    const publishBtn = this.container.querySelector('#btn-publish');
    const topicInput = this.container.querySelector('#publish-topic');
    const payloadInput = this.container.querySelector('#publish-payload');
    
    if (!publishBtn || !topicInput || !payloadInput) {
      console.error('[PublishSection] Elements not found!');
      return;
    }
    
    publishBtn.disabled = !isConnected;
    topicInput.disabled = !isConnected;
    payloadInput.disabled = !isConnected;
    
    console.log('[PublishSection] Topic input disabled:', topicInput.disabled);
  }

  updatePayloadPlaceholder(format) {
    const payloadInput = this.container.querySelector('#publish-payload');
    
    if (!payloadInput) return;
    
    if (format === PUBLISH_FORMATS.HEX) {
      payloadInput.placeholder = '0A FF 1B 2C';
    } else if (format === PUBLISH_FORMATS.RAW) {
      payloadInput.placeholder = 'Hello, this is plain text message';
    } else {
      payloadInput.placeholder = '{"temp": 25.5, "humidity": 60}';
    }
  }

  async handlePublish() {
    const topicInput = this.container.querySelector('#publish-topic');
    const payloadInput = this.container.querySelector('#publish-payload');
    const formatRadio = this.container.querySelector('input[name="publish-format"]:checked');
    const errorEl = this.container.querySelector('#publish-error');

    const topic = topicInput.value.trim();
    let payload = payloadInput.value;
    const format = formatRadio ? formatRadio.value : PUBLISH_FORMATS.JSON;

    // Clean HEX input: remove all spaces
    if (format === PUBLISH_FORMATS.HEX) {
      payload = removeSpaces(payload);
      payloadInput.value = payload;
    }
    
    // Clear previous error
    errorEl.textContent = '';
    errorEl.style.display = 'none';
    
    // Validate topic
    const topicValidation = validatePublishTopic(topic);
    if (!topicValidation.valid) {
      errorEl.textContent = topicValidation.error;
      errorEl.style.display = 'block';
      createErrorLog(topicValidation.error, 'Publish');
      return;
    }
    
    // Update store
    publishStore.setTopic(topic);
    publishStore.setPayload(payload);
    publishStore.setFormat(format);
    
    let validation;
    let buffer;
    let byteCount = null;

    if (format === PUBLISH_FORMATS.JSON) {
      // Validate JSON
      validation = validateJsonPayload(payload);
      if (!validation.valid) {
        errorEl.textContent = validation.error;
        errorEl.style.display = 'block';
        createErrorLog(validation.error, 'Publish');
        return;
      }
      
      // Use TextEncoder for browser compatibility
      buffer = new TextEncoder().encode(payload);
    } else if (format === PUBLISH_FORMATS.HEX) {
      // Validate HEX
      validation = validateHexPayload(payload);
      if (!validation.valid) {
        errorEl.textContent = validation.error;
        errorEl.style.display = 'block';
        createErrorLog(validation.error, 'Publish');
        return;
      }
      
      byteCount = getByteCount(payload);
      buffer = hexToBuffer(payload);
    } else {
      // RAW format - plain text, no validation needed
      buffer = new TextEncoder().encode(payload);
    }
    
    publishStore.setPublishing(true);
    
    try {
      await mqttService.publish(topic, buffer);
      
      publishStore.addToHistory({ topic, payload, format });
      createPublishLog(topic, format, payload, byteCount);
      
      // Clear payload after successful publish
      payloadInput.value = '';
      publishStore.setPayload('');
      
    } catch (error) {
      errorEl.textContent = error.message;
      errorEl.style.display = 'block';
      createErrorLog(error.message, 'Publish');
      publishStore.setError(error.message);
    } finally {
      publishStore.setPublishing(false);
    }
  }

  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}

export { PublishSection };
export default PublishSection;
