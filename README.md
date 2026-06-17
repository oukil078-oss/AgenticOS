# AgenticOS Phase 1

This is Phase 1 of AgenticOS: a local-only personal operating system with core backend + LLM routing.

## What this phase does
- Preserves Phase 0 health-check endpoint (`/api/health`)
- Adds LLM routing capabilities with three specialized assistants:
  - **Jarvis**: General/purpose assistant (defaults to NIM for study/general queries)
  - **UniBuddy**: Study-focused assistant (defaults to NIM)
  - **DevBuddy**: Development-focused assistant (defaults to Claude proxy)
- Integrates with:
  - NVIDIA NIM API (via `NIM_API_KEY` environment variable)
  - Claude API proxy (via `ANTHROPIC_BASE_URL` and `ANTHROPIC_AUTH_TOKEN` environment variables)
- Includes graceful fallback to mocked responses when API keys are missing
- Provides a chat interface for testing all endpoints

## Files
- `server.js` - backend server with Express routes
- `package.json` - npm dependencies and scripts
- `src/` - source code for providers and routing logic
  - `src/providers/nim.js` - NVIDIA NIM client
  - `src/providers/claude-proxy.js` - Claude API proxy client
  - `src/chat-router.js` - Logic for selecting providers based on mode
- `public/` - frontend files
  - `public/index.html` - chat interface
  - `public/style.css` - styling
  - `public/script.js` - frontend logic
- `.env.example` - template for environment variables
- `README.md` - this file

## Environment Variables
Create a `.env` file in the root directory based on `.env.example`:

```env
NIM_API_KEY=your_nim_api_key_here
ANTHROPIC_BASE_URL=https://api.anthropic.com
ANTHROPIC_AUTH_TOKEN=your_anthropic_api_key_here
PORT=3000
```

**Note:** If you don't have API keys, the system will automatically use mocked responses for testing.

## API Endpoints

### Health Check (Phase 0 preserved)
- `GET /api/health`
  - Returns: `{ status: 'ok', timestamp: ISO string, phase: 1, providers: { nim: boolean, claudeProxy: boolean } }`

### NIM Models
- `GET /api/nim/models`
  - Returns list of available NIM models (static list for demonstration)
  - Requires: `NIM_API_KEY` environment variable

### Chat Endpoints
All chat endpoints accept POST requests with JSON body and return JSON responses.

#### Common Request Format:
```json
{
  "message": "Your message here",
  "mode": "general|study|dev", // Optional: overrides default mode
  "provider": "nim|claude-proxy" // Optional: forces specific provider
}
```

#### Common Response Format:
```json
{
  "ok": true,
  "provider": "nim|claude-proxy|mock",
  "assistant": "jarvis|unibuddy|devbuddy",
  "reply": "AI response text",
  "mocked": true|false
}
```

#### Specific Endpoints:
- `POST /api/chat/jarvis` - General assistant
- `POST /api/chat/unibuddy` - Study assistant  
- `POST /api/chat/devbuddy` - Development assistant

#### Examples:
```bash
# General query with Jarvis (will use NIM by default)
curl -X POST http://localhost:3000/api/chat/jarvis \
  -H "Content-Type: application/json" \
  -d '{"message": "What should I study tonight?"}'

# Development question with DevBuddy (will use Claude proxy by default)
curl -X POST http://localhost:3000/api/chat/devbuddy \
  -H "Content-Type: application/json" \
  -d '{"message": "Explain this Node.js error: Cannot find module express"}'

# Study question with UniBuddy, forcing Claude proxy
curl -X POST http://localhost:3000/api/chat/unibuddy \
  -H "Content-Type: application/json" \
  -d '{"message": "Summarize SQL injection prevention", "provider": "claude-proxy"}'

# General query with explicit mode override
curl -X POST http://localhost:3000/api/chat/jarvis \
  -H "Content-Type: application/json" \
  -d '{"message": "Help me refactor this code", "mode": "dev"}'
```

## How to run
1. Make sure you have Node.js installed (v14+ recommended)
2. Clone or copy this folder to your machine
3. Open a terminal in this folder and run:
   ```bash
   npm install
   ```
4. (Optional) Create a `.env` file from `.env.example` and add your API keys
5. Start the server:
   ```bash
   npm start
   ```
   You should see: `AgenticOS Phase 1 server running at http://localhost:3000`
6. Open your browser to `http://localhost:3000`
   - The chat interface will appear
   - Select an assistant, optionally choose mode/provider, and type messages
   - Responses will appear in the chat window
   - Mocked responses are clearly labeled when no API keys are configured

## Verification
- The backend health endpoint returns JSON with status and provider information
- The frontend displays a status indicator showing backend connectivity
- Chat endpoints return properly formatted JSON responses
- When API keys are missing, responses are clearly marked as mocked
- When API keys are provided, real API calls are made to the respective providers
- Error handling returns appropriate status codes and messages

## Next steps
After verifying this phase works, we can proceed to Phase 2: adding data models for UniBuddy and DevBuddy (schedules, assignments, code snippets, etc.).
