const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const ChatRouter = require('./src/chat-router');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize chat router
const chatRouter = new ChatRouter();

// Middleware
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Phase 0: Health-check route (preserved)
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    phase: 1,
    providers: {
      nim: !!chatRouter.nimClient,
      claudeProxy: !!chatRouter.claudeClient
    }
  });
});

// Phase 1: NIM models endpoint
app.get('/api/nim/models', async (req, res) => {
  try {
    if (!chatRouter.nimClient) {
      return res.status(503).json({ 
        ok: false, 
        error: 'NIM client not configured - missing NIM_API_KEY' 
      });
    }

    // Note: NIM doesn't have a public models endpoint in the same way
    // Returning a static list of common models for demonstration
    const models = [
      { id: 'nim/llama-3.1-8b-instruct', name: 'Llama 3.1 8B Instruct' },
      { id: 'nim/llama-3.1-70b-instruct', name: 'Llama 3.1 70B Instruct' },
      { id: 'nim/nemotron-4-340b-instruct', name: 'Nemotron 4 340B Instruct' }
    ];
    
    res.json({ ok: true, data: models });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Phase 1: Chat endpoints
const chatEndpoints = ['jarvis', 'unibuddy', 'devbuddy'];

chatEndpoints.forEach(assistant => {
  app.post(`/api/chat/${assistant}`, async (req, res) => {
    try {
      const { message, mode, provider: providerOverride } = req.body;

      // Validation
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ 
          ok: false, 
          error: 'Message is required and must be a string' 
        });
      }

      // Determine mode based on assistant type if not provided
      const effectiveMode = mode || 
        (assistant === 'devbuddy' ? 'dev' : 
         assistant === 'unibuddy' ? 'study' : 
         'general');

      // Get provider selection
      const provider = chatRouter.getProvider(effectiveMode, providerOverride);
      const client = chatRouter.getClient(provider);

      let reply = '';
      let mocked = false;

      if (provider === 'mock' || !client) {
        // Mock response when no provider configured
        mocked = true;
        reply = `[MOCKED ${assistant.toUpperCase()} RESPONSE] \n` +
                `Received: "${message}"\n` +
                `Mode: ${effectiveMode}\n` +
                `This is a mock response because no API keys are configured.\n` +
                `To get real responses, set:\n` +
                `- NIM_API_KEY for NVIDIA NIM\n` +
                `- ANTHROPIC_BASE_URL and ANTHROPIC_AUTH_TOKEN for Claude proxy`;
      } else {
        // Real API call
        try {
          const chatResponse = await client.chatCompletions([
            { role: 'user', content: message }
          ], {
            model: effectiveMode === 'dev' ? 'claude-3-haiku-20240307' : undefined,
            temperature: 0.7
          });
          
          reply = chatResponse.reply;
          mocked = false;
        } catch (apiError) {
          // Fallback to mock on API error
          mocked = true;
          reply = `[API ERROR FALLBACK] \n` +
                  `Error: ${apiError.message}\n` +
                  `Falling back to mock response.\n` +
                  `Original message: "${message}"`;
        }
      }

      res.json({
        ok: true,
        provider,
        assistant,
        reply,
        mocked
      });

    } catch (error) {
      console.error(`Error in /api/chat/${assistant}:`, error);
      res.status(500).json({ 
        ok: false, 
        error: 'Internal server error' 
      });
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`AgenticOS Phase 1 server running at http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Available chat endpoints:`);
  chatEndpoints.forEach(ep => {
    console.log(`  POST /api/chat/${ep}`);
  });
  console.log(`Providers configured:`);
  console.log(`  NIM: ${chatRouter.nimClient ? '✓' : '✗'}`);
  console.log(`  Claude Proxy: ${chatRouter.claudeClient ? '✓' : '✗'}`);
});
