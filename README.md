# AgenticOS Phase 1

This is Phase 1 of AgenticOS: a local-only personal operating system with core backend + LLM routing.

## What this phase does
- Preserves Phase 0 health-check endpoint (`/api/health`)
- **As requested: Everything uses the free local Claude Code proxy by default**
- Adds LLM routing capabilities with three specialized assistants:
  - **Jarvis**: General/purpose assistant (defaults to Claude proxy)
  - **UniBuddy**: Study-focused assistant (defaults to Claude proxy)
  - **DevBuddy**: Development-focused assistant (defaults to Claude proxy)
- Integrates with:
  - **Free local Claude Code proxy** (via `ANTHROPIC_BASE_URL` and `ANTHROPIC_AUTH_TOKEN` environment variables)
  - NVIDIA NIM API (available for override via `NIM_API_KEY`, but not used by default as requested)
- Includes graceful fallback to mocked responses when API keys missing
- Provides a chat interface for testing all endpoints

## Files
- `server.js` - backend server with Express routes
- `package.json` - npm dependencies and scripts
- `src/` - source code for providers and routing logic
  - `src/providers/nim.js` - NVIDIA NIM client (kept for override capability)
  - `src/providers/claude-proxy.js` - Claude API proxy client (now working with SSE)
  - `src/chat-router.js` - Logic for selecting providers (**everything defaults to Claude proxy**)
- `public/` - frontend files
  - `public/index.html` - chat interface
  - `public/style.css` - styling
  - `public/script.js` - frontend logic
- `.env.example` - template for environment variables
- `README.md` - this file

## Environment Variables
Create a `.env` file in the root directory based on `.env.example`:

```env
# As requested: Everything uses Claude proxy by default
NIM_API_KEY=your_nim_api_key_here_if_you_want_to_override
ANTHROPIC_BASE_URL=http://127.0.0.1:8082
ANTHROPIC_AUTH_TOKEN=freecc
PORT=3000
```

**Note:** With this configuration, all assistants (Jarvis, UniBuddy, DevBuddy) will use the free local Claude Code proxy by default. 
You can override per-request using the `provider` field in your API calls.

## API Endpoints

### Health Check (Phase 0 preserved)
- `GET /api/health`
  - Returns: `{ status: 'ok', timestamp: ISO string, phase: 1, providers: { nim: boolean, claudeProxy: boolean } }`

### NIM Models (Reference)
- `GET /api/nim/models`
  - Returns list of available models (for reference - now primarily shows Claude proxy compatible models)
  - Note: As requested, chat functionality uses Claude proxy by default, not NIM

### Chat Endpoints
All chat endpoints accept POST requests with JSON body and return JSON responses.

#### Common Request Format:
```json
{
  "message": "Your message here",
  "mode": "general|study|dev", // Optional: overrides default mode (but still uses Claude proxy)
  "provider": "nim|claude-proxy" // Optional: forces specific provider (use "nim" to override default)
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
# All assistants use Claude proxy by default
curl -X POST http://localhost:3000/api/chat/jarvis \
  -H "Content-Type: application/json" \
  -d '{"message": "What should I study tonight?"}'

# Explicitly use Claude proxy (same as default)
curl -X POST http://localhost:3000/api/chat/devbuddy \
  -H "Content-Type: application/json" \
  -d '{"message": "Explain this Node.js error", "provider": "claude-proxy"}'

# Override to use NIM for a specific request (as requested)
curl -X POST http://localhost:3000/api/chat/jarvis \
  -H "Content-Type: application/json" \
  -d '{"message": "Test NIM override", "provider": "nim"}'

# Study question with explicit mode (still uses Claude proxy by default)
curl -X POST http://localhost:3000/api/chat/unibuddy \
  -H "Content-Type: application/json" \
  -d '{"message": "Summarize SQL injection prevention", "mode": "study"}'
```

## How to run
1. Make sure you have Node.js installed (v14+ recommended)
2. Clone or copy this folder to your machine
3. Open a terminal in this folder and run:
   ```bash
   npm install
   ```
4. Create a `.env` file from `.env.example` (the defaults will work for the free Claude Code proxy)
5. Start the server:
   ```bash
   npm start
   ```
   You should see: `AgenticOS Phase 1 server running at http://localhost:3000`
6. Open your browser to `http://localhost:3000`
   - The chat interface will appear
   - All assistants will use the free local Claude Code proxy by default
   - Select an assistant, optionally choose mode/provider, and type messages
   - Responses will appear in the chat window
   - Mocked responses are clearly labeled when no API keys are configured

## Verification
- The backend health endpoint returns JSON with status and provider information
- The frontend displays a status indicator showing backend connectivity
- Chat endpoints return properly formatted JSON responses
- **All assistants use Claude proxy by default** (as requested)
- When API keys are missing, responses are clearly marked as mocked
- Error handling returns appropriate status codes and messages
- Provider overrides work correctly (you can still use NIM if you want by specifying `"provider": "nim"`)

## Next steps
After verifying this phase works, we can proceed to Phase 2: adding data models for UniBuddy and DevBuddy (schedules, assignments, code snippets, etc.).
