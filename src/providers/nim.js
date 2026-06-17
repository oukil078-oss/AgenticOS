/**
 * NVIDIA NIM API client
 */
class NIMClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    // Try different base URL if the default doesn't work
    this.baseUrl = 'https://api.nim.nvidia.com/v1';
  }

  async chatCompletions(messages, options = {}) {
    if (!this.apiKey) {
      throw new Error('NIM_API_KEY is not configured');
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: options.model || 'nim/llama-3.1-8b-instruct',
        messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 1000,
        stream: false
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`NIM API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return {
      reply: data.choices[0]?.message?.content || '',
      usage: data.usage
    };
  }
}

module.exports = NIMClient;
