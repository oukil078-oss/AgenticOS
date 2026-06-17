/**
 * Claude API proxy client
 * Uses Anthropic-compatible API (can point to proxy or direct)
 */
class ClaudeProxyClient {
  constructor(baseUrl, authToken) {
    this.baseUrl = baseUrl.replace(/\/+$/, ''); // Remove trailing slashes
    this.authToken = authToken;
  }

  async chatCompletions(messages, options = {}) {
    if (!this.baseUrl || !this.authToken) {
      throw new Error('ANTHROPIC_BASE_URL or ANTHROPIC_AUTH_TOKEN is not configured');
    }

    const response = await fetch(`${this.baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.authToken,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: options.model || 'claude-3-haiku-20240307',
        messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 1000
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Claude Proxy API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    // Claude returns content as array
    const reply = Array.isArray(data.content) ? data.content.map(c => c.text).join('\n') : data.content || '';
    return {
      reply,
      usage: data.usage
    };
  }
}

module.exports = ClaudeProxyClient;
