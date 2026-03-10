import { ConnectionSection } from './ConnectionSection.js';
import { SubscriptionSection } from './SubscriptionSection.js';
import { PublishSection } from './PublishSection.js';

/**
 * ControlPanel - Left panel container component
 * Holds Connection, Subscription, and Publish sections
 */
class ControlPanel {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    
    if (!this.container) {
      throw new Error(`Container with id '${containerId}' not found`);
    }
    
    this.sections = {};
    
    this.init();
  }

  init() {
    this.render();
    this.mountSections();
  }

  render() {
    this.container.innerHTML = `
      <div class="control-panel">
        <h2 class="panel-title">MQTT Dashboard</h2>
        <div id="connection-section-container" class="panel-section"></div>
        <div id="subscription-section-container" class="panel-section"></div>
        <div id="publish-section-container" class="panel-section"></div>
      </div>
    `;
  }

  mountSections() {
    // Create Connection Section
    const connectionContainer = this.container.querySelector('#connection-section-container');
    connectionContainer.id = 'connection-section';
    this.sections.connection = new ConnectionSection('connection-section');
    
    // Create Subscription Section
    const subscriptionContainer = this.container.querySelector('#subscription-section-container');
    subscriptionContainer.id = 'subscription-section';
    this.sections.subscription = new SubscriptionSection('subscription-section');
    
    // Create Publish Section
    const publishContainer = this.container.querySelector('#publish-section-container');
    publishContainer.id = 'publish-section';
    this.sections.publish = new PublishSection('publish-section');
  }

  destroy() {
    Object.values(this.sections).forEach(section => {
      if (section && section.destroy) {
        section.destroy();
      }
    });
  }
}

export { ControlPanel };
export default ControlPanel;
