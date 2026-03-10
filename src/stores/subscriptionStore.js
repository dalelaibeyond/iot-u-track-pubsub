/**
 * SubscriptionStore - Subscription state management
 */

class SubscriptionStore {
  constructor() {
    this.state = {
      subscribedTopics: [],
      inputTopics: '',
      isSubscribing: false,
      lastError: null
    };
    this.subscribers = [];
  }

  /**
   * Add topic to subscription list
   * @param {string} topic - Topic name
   * @param {number} qos - Quality of Service level
   */
  addTopic(topic, qos = 0) {
    const existingIndex = this.state.subscribedTopics.findIndex(t => t.topic === topic);
    
    if (existingIndex === -1) {
      this.state.subscribedTopics.push({
        topic,
        qos,
        status: 'subscribed'
      });
    }
    
    this._notifySubscribers();
  }

  /**
   * Remove topic from subscription list
   * @param {string} topic - Topic name
   */
  removeTopic(topic) {
    this.state.subscribedTopics = this.state.subscribedTopics.filter(t => t.topic !== topic);
    this._notifySubscribers();
  }

  /**
   * Update topic subscription status
   * @param {string} topic - Topic name
   * @param {string} status - Status: 'subscribed', 'pending', 'failed'
   */
  updateTopicStatus(topic, status) {
    const topicEntry = this.state.subscribedTopics.find(t => t.topic === topic);
    if (topicEntry) {
      topicEntry.status = status;
      this._notifySubscribers();
    }
  }

  /**
   * Set subscribing state
   * @param {boolean} isSubscribing - Whether subscribing is in progress
   */
  setSubscribing(isSubscribing) {
    this.state.isSubscribing = isSubscribing;
    this._notifySubscribers();
  }

  /**
   * Update input topics string
   * @param {string} topics - Raw input string
   */
  setInputTopics(topics) {
    this.state.inputTopics = topics;
    this._notifySubscribers();
  }

  /**
   * Clear all subscriptions
   */
  clearAll() {
    this.state.subscribedTopics = [];
    this.state.inputTopics = '';
    this.state.isSubscribing = false;
    this.state.lastError = null;
    this._notifySubscribers();
  }

  /**
   * Set last error
   * @param {string} error - Error message
   */
  setError(error) {
    this.state.lastError = error;
    this._notifySubscribers();
  }

  /**
   * Check if subscribed to a topic
   * @param {string} topic - Topic name
   * @returns {boolean}
   */
  isSubscribed(topic) {
    return this.state.subscribedTopics.some(t => t.topic === topic && t.status === 'subscribed');
  }

  /**
   * Get all subscribed topics
   * @returns {Array} Array of topic objects
   */
  getSubscribedTopics() {
    return [...this.state.subscribedTopics];
  }

  /**
   * Subscribe to state changes
   * @param {Function} callback - Callback function
   * @returns {Function} Unsubscribe function
   */
  subscribe(callback) {
    if (typeof callback !== 'function') {
      throw new Error('Callback must be a function');
    }
    
    this.subscribers.push(callback);
    
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  /**
   * Get current state
   * @returns {Object} Current state
   */
  getState() {
    return {
      subscribedTopics: [...this.state.subscribedTopics],
      inputTopics: this.state.inputTopics,
      isSubscribing: this.state.isSubscribing,
      lastError: this.state.lastError
    };
  }

  /**
   * Notify all subscribers
   * @private
   */
  _notifySubscribers() {
    const state = this.getState();
    this.subscribers.forEach(callback => {
      try {
        callback(state);
      } catch (error) {
        console.error('Error in subscription store subscriber:', error);
      }
    });
  }
}

export const subscriptionStore = new SubscriptionStore();
export { SubscriptionStore };
export default subscriptionStore;
