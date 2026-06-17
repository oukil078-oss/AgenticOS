/**
 * Claude API proxy client
 * Handles both JSON and Server-Sent Events (SSE) responses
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
        // Note: Not specifying stream - let the proxy decide
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Claude Proxy API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    // Check if response is SSE (text/event-stream) or JSON
    const contentType = response.headers.get('content-type') || '';
    
    if (contentType.includes('text/event-stream')) {
      // Handle SSE response
      return await this._handleSseResponse(response.body);
    } else {
      // Handle JSON response
      const data = await response.json();
      // Claude returns content as array
      const reply = Array.isArray(data.content) ? data.content.map(c => c.text).join('\n') : data.content || '';
      return {
        reply,
        usage: data.usage
      };
    }
  }

  /**
   * Parse Server-Sent Events response and extract final content
   * @param {ReadableStream} body - SSE response body
   * @returns {Promise<Object>} - Object with reply and usage
   */
  async _handleSseResponse(body) {
    const reader = body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let content = '';
    let usage = null;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        let lines = buffer.split('\n');
        buffer = lines.pop(); // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6); // Remove 'data: ' prefix
            
            if (data === '[DONE]') {
              // End of stream
              break;
            }

            try {
              const eventData = JSON.parse(data);
              
              // Handle different event types
              if (eventData.type === 'content_block_delta') {
                if (eventData.delta.type === 'text_delta') {
                  content += eventData.delta.text;
                }
              } else if (eventData.type === 'message_delta') {
                if (eventData.delta.usage) {
                  usage = eventData.delta.usage;
                }
              } else if (eventData.type === 'message_start') {
                // Initial usage info might be here
                if (eventData.message.usage) {
                  usage = eventData.message.usage;
                }
              }
            } catch (e) {
              // Ignore malformed JSON in SSE data
              console.warn('Failed to parse SSE data:', data);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    // If we didn't get usage from deltas, try to get a minimal usage object
    if (!usage) {
      usage = {
        input_tokens: 0,
        output_tokens: content.length // Rough estimate
      };
    }

    return {
      reply: content,
      usage: usage
    };
  }
}

module.exports = ClaudeProxyClient;
