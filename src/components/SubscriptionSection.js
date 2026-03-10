import { connectionStore } from '../stores/connectionStore.js';
import { subscriptionStore } from '../stores/subscriptionStore.js';
import { mqttService } from '../services/mqttService.js';
import { createSubscriptionLog, createErrorLog } from '../services/logService.js';
import { validateTopics } from '../services/validationService.js';

/**
 * SubscriptionSection - Topic subscription form component
 */
class SubscriptionSection {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.unsubscribeConnection = null;
    this.unsubscribeSubscription = null;
    
    if (!this.container) {
      throw new Error(`Container with id '${containerId}' not found`);
    }
    
    this.init();
  }

  init() {
    this.render();
    this.bindEvents();
    
    // Subscribe to connection state
    this.unsubscribeConnection = connectionStore.subscribe((state) => {
      console.log('[SubscriptionSection] Connection state changed:', state.isConnected);
      this.updateConnectionState(state.isConnected);
    });
    
    // Subscribe to subscription state
    this.unsubscribeSubscription = subscriptionStore.subscribe((state) => {
      this.updateSubscriptionList(state.subscribedTopics);
      this.updateSubscribeButtonState(state.subscribedTopics);
    });
    
    // Get initial state
    const initialState = connectionStore.getState();
    console.log('[SubscriptionSection] Initial state:', initialState.isConnected);
    this.updateConnectionState(initialState.isConnected);
  }

  render() {
    this.container.innerHTML = `
      <div class="subscription-section">
        <h3 class="section-title">Subscribe Topics</h3>
        
        <div class="form-group">
          <label for="topics-input">Topics (use ; to separate)</label>
          <input 
            type="text" 
            id="topics-input" 
            class="form-input" 
            placeholder="sensor/temp;sensor/humidity;device/+/status"
            value=""
          >
        </div>
        
        <div class="button-group">
          <button id="btn-subscribe" class="btn btn-primary">Subscribe</button>
          <button id="btn-unsubscribe" class="btn btn-secondary">Unsubscribe</button>
        </div>
        
        <div class="subscriptions-list">
          <h4>Active Subscriptions</h4>
          <ul id="subscriptions-list" class="subscriptions-ul">
            <li class="no-subscriptions">No active subscriptions</li>
          </ul>
        </div>
      </div>
    `;
  }

  bindEvents() {
    const subscribeBtn = this.container.querySelector('#btn-subscribe');
    const unsubscribeBtn = this.container.querySelector('#btn-unsubscribe');
    const topicsInput = this.container.querySelector('#topics-input');
    
    subscribeBtn.addEventListener('click', () => this.handleSubscribe());
    unsubscribeBtn.addEventListener('click', () => this.handleUnsubscribe());
    
    // Update button state when input changes
    topicsInput.addEventListener('input', () => {
      const state = subscriptionStore.getState();
      this.updateSubscribeButtonState(state.subscribedTopics);
    });
  }

  updateConnectionState(isConnected) {
    console.log('[SubscriptionSection] updateConnectionState called:', isConnected);
    
    const topicsInput = this.container.querySelector('#topics-input');
    
    if (!topicsInput) {
      console.error('[SubscriptionSection] Input element not found!');
      return;
    }
    
    topicsInput.disabled = !isConnected;
    
    // Update subscribe/unsubscribe buttons based on both connection and subscription state
    const state = subscriptionStore.getState();
    this.updateSubscribeButtonState(state.subscribedTopics);
    
    console.log('[SubscriptionSection] Input disabled:', topicsInput.disabled);
  }

  /**
   * Update subscribe/unsubscribe button states based on subscription status
   * @param {Array} subscribedTopics - List of subscribed topics
   */
  updateSubscribeButtonState(subscribedTopics) {
    const subscribeBtn = this.container.querySelector('#btn-subscribe');
    const unsubscribeBtn = this.container.querySelector('#btn-unsubscribe');
    const topicsInput = this.container.querySelector('#topics-input');
    
    if (!subscribeBtn || !unsubscribeBtn || !topicsInput) {
      return;
    }
    
    const isConnected = connectionStore.getState().isConnected;
    const inputTopics = this.parseTopics(topicsInput.value.trim());
    
    if (!isConnected) {
      // When disconnected, both buttons disabled
      subscribeBtn.disabled = true;
      unsubscribeBtn.disabled = true;
      return;
    }
    
    if (inputTopics.length === 0) {
      // No topics in input - Subscribe enabled (to allow new subscriptions), Unsubscribe disabled
      subscribeBtn.disabled = false;
      unsubscribeBtn.disabled = true;
      return;
    }
    
    // Check if all input topics are already subscribed
    const allSubscribed = inputTopics.every(topic => 
      subscribedTopics.some(st => st.topic === topic)
    );
    
    // Check if any input topic is subscribed (for unsubscribe button)
    const anySubscribed = inputTopics.some(topic => 
      subscribedTopics.some(st => st.topic === topic)
    );
    
    if (allSubscribed) {
      // All topics subscribed - Subscribe disabled, Unsubscribe enabled
      subscribeBtn.disabled = true;
      unsubscribeBtn.disabled = false;
    } else if (anySubscribed) {
      // Some topics subscribed - both buttons enabled
      subscribeBtn.disabled = false;
      unsubscribeBtn.disabled = false;
    } else {
      // No topics subscribed - Subscribe enabled, Unsubscribe disabled
      subscribeBtn.disabled = false;
      unsubscribeBtn.disabled = true;
    }
  }

  updateSubscriptionList(subscribedTopics) {
    const listEl = this.container.querySelector('#subscriptions-list');
    
    if (!listEl) return;
    
    if (subscribedTopics.length === 0) {
      listEl.innerHTML = '<li class="no-subscriptions">No active subscriptions</li>';
      return;
    }
    
    listEl.innerHTML = subscribedTopics.map(sub => `
      <li class="subscription-item">
        <span class="subscription-topic">${this.escapeHtml(sub.topic)}</span>
        <span class="subscription-qos">QoS ${sub.qos}</span>
      </li>
    `).join('');
  }

  async handleSubscribe() {
    const topicsInput = this.container.querySelector('#topics-input');
    const topicsString = topicsInput.value.trim();
    
    if (!topicsString) {
      createErrorLog('Please enter at least one topic', 'Subscription');
      return;
    }
    
    // Parse topics (semicolon separated)
    const topics = this.parseTopics(topicsString);
    
    // Validate topics
    const validation = validateTopics(topics);
    if (!validation.valid) {
      createErrorLog(validation.error, 'Subscription');
      return;
    }
    
    subscriptionStore.setInputTopics(topicsString);
    subscriptionStore.setSubscribing(true);
    
    // Subscribe to each topic
    for (const topic of topics) {
      try {
        await mqttService.subscribe(topic, 0);
        subscriptionStore.addTopic(topic, 0);
        createSubscriptionLog('subscribed', topic);
      } catch (error) {
        createSubscriptionLog('subscribed', topic, error.message);
      }
    }
    
    subscriptionStore.setSubscribing(false);
    
    // Update button states after subscription
    const state = subscriptionStore.getState();
    this.updateSubscribeButtonState(state.subscribedTopics);
  }

  async handleUnsubscribe() {
    const topicsInput = this.container.querySelector('#topics-input');
    const topicsString = topicsInput.value.trim();
    
    // Get topics to unsubscribe (either from input or all subscribed)
    let topics;
    if (topicsString) {
      topics = this.parseTopics(topicsString);
    } else {
      topics = subscriptionStore.getSubscribedTopics().map(t => t.topic);
    }
    
    if (topics.length === 0) {
      createErrorLog('No topics to unsubscribe', 'Subscription');
      return;
    }
    
    // Unsubscribe from each topic
    for (const topic of topics) {
      try {
        await mqttService.unsubscribe(topic);
        subscriptionStore.removeTopic(topic);
        createSubscriptionLog('unsubscribed', topic);
      } catch (error) {
        createSubscriptionLog('unsubscribed', topic, error.message);
      }
    }
    
    // Update button states after unsubscription
    const state = subscriptionStore.getState();
    this.updateSubscribeButtonState(state.subscribedTopics);
  }

  parseTopics(topicsString) {
    return topicsString
      .split(';')
      .map(t => t.trim())
      .filter(t => t.length > 0);
  }

  escapeHtml(text) {
    if (typeof text !== 'string') return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  destroy() {
    if (this.unsubscribeConnection) this.unsubscribeConnection();
    if (this.unsubscribeSubscription) this.unsubscribeSubscription();
  }
}

export { SubscriptionSection };
export default SubscriptionSection;
