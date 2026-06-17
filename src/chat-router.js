const NIMClient = require('./providers/nim');
const ClaudeProxyClient = require('./providers/claude-proxy');

/**
 * Chat router that selects appropriate provider based on mode
 */
class ChatRouter {
  constructor() {
    this.nimClient = null;
    this.claudeClient = null;
    this._initializeClients();
  }

  _initializeClients() {
    const nimApiKey = process.env.NIM_API_KEY;
    const anthropicBaseUrl = process.env.ANTHROPIC_BASE_URL;
    const anthropicAuthToken = process.env.ANTHROPIC_AUTH_TOKEN;

    if (nimApiKey) {
      this.nimClient = new NIMClient(nimApiKey);
    }

    if (anthropicBaseUrl && anthropicAuthToken) {
      this.claudeClient = new ClaudeProxyClient(anthropicBaseUrl, anthropicAuthToken);
    }
  }

  /**
   * Determine which provider to use based on mode and override
   * @param {string} mode - 'jarvis', 'unibuddy', 'devbuddy'
   * @param {string} providerOverride - optional explicit provider ('nim' or 'claude-proxy')
   * @returns {string} provider key ('nim', 'claude-proxy', or 'mock')
   */
  getProvider(mode, providerOverride) {
    // If explicit override provided and valid, use it
    if (providerOverride && ['nim', 'claude-proxy'].includes(providerOverride)) {
      // Check if the overridden provider is actually configured
      if ((providerOverride === 'nim' && this.nimClient) ||
          (providerOverride === 'claude-proxy' && this.claudeClient)) {
        return providerOverride;
      }
      // If override requested but not configured, fall through to default logic
    }

    // Default routing logic
    switch (mode) {
      case 'devbuddy':
        // Dev mode prefers Claude proxy
        return this.claudeClient ? 'claude-proxy' : (this.nimClient ? 'nim' : 'mock');
      case 'jarvis':
      case 'unibuddy':
      case 'study':
        // Jarvis and Study modes prefer NIM by default
        return this.nimClient ? 'nim' : (this.claudeClient ? 'claude-proxy' : 'mock');
      default:
        // Fallback: try NIM first, then Claude, then mock
        return this.nimClient ? 'nim' : (this.claudeClient ? 'claude-proxy' : 'mock');
    }
  }

  /**
   * Get client instance for a provider
   * @param {string} provider - 'nim' or 'claude-proxy'
   * @returns {Object} client instance
   */
  getClient(provider) {
    switch (provider) {
      case 'nim': return this.nimClient;
      case 'claude-proxy': return this.claudeClient;
      default: return null;
    }
  }

  /**
   * Check if we have any real providers configured
   * @returns {boolean}
   */
  hasRealProviders() {
    return !!this.nimClient || !!this.claudeClient;
  }
}

module.exports = ChatRouter;
