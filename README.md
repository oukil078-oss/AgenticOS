# AgenticOS Phase 0

This is the initial phase of AgenticOS: a local-only personal operating system.

## What this phase does
- Provides a simple Express.js backend with a health-check endpoint (`/api/health`)
- Serves a basic HTML page that calls the health-check and displays the result
- No extra features: no authentication, no database, no command processing

## Files
- `server.js` - backend server
- `package.json` - npm dependencies and scripts
- `public/index.html` - frontend page
- `public/style.css` - styling
- `public/script.js` - frontend logic

## How to run
1. Make sure you have Node.js installed (v14+ recommended)
2. Clone or copy this folder to your machine
3. Open a terminal in this folder and run:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
   You should see: `AgenticOS Phase 0 server running at http://localhost:3000`
5. Open your browser to `http://localhost:3000`
   - The page will automatically check the backend and show a status message
   - You can also click the "Check Health" button to re-run the check

## Verification
- The backend health endpoint returns JSON: `{ "status": "ok", "timestamp": "..." }`
- The frontend displays a green checkmark and the time when the backend is reachable
- If the backend is not reachable, it shows an error message

## Next steps
After verifying this phase works, we can proceed to Phase 1: adding command processing (time, open app, create note).

