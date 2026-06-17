const NIMClient = require('./providers/nim');
const ClaudeProxyClient = require('./providers/claude-proxy');

/**
 * Chat router that selects appropriate provider based on mode
 * Everything defaults to Claude proxy as requested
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
   * Everything defaults to Claude proxy as requested
   * @param {string} mode - 'general', 'study', or 'dev'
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

    // DEFAULT LOGIC CHANGED: Everything uses Claude proxy by default
    switch (mode) {
      case 'dev':
      case 'study':
      case 'general':
        // All modes prefer Claude proxy by default
        return this.claudeClient ? 'claude-proxy' : (this.nimClient ? 'nim' : 'mock');
      default:
        // Fallback: try Claude first, then NIM, then mock
        return this.claudeClient ? 'claude-proxy' : (this.nimClient ? 'nim' : 'mock');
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
