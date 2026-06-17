document.addEventListener('DOMContentLoaded', () => {
  const statusIndicator = document.getElementById('statusIndicator');
  const chatMessages = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const messageInput = document.getElementById('messageInput');
  const assistantSelect = document.getElementById('assistantSelect');
  const modeSelect = document.getElementById('modeSelect');
  const providerSelect = document.getElementById('providerSelect');

  let isChecking = false;

  // Update status indicator
  async function updateStatus() {
    if (isChecking) return;
    isChecking = true;
    statusIndicator.textContent = 'Checking…';
    statusIndicator.style.background = '#ffc107';
    
    try {
      const response = await fetch('/api/health', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      
      statusIndicator.textContent = `✅ Backend OK • ${data.phase ? `Phase ${data.phase}` : 'Unknown'} • ${data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : ''}`;
      statusIndicator.style.background = '#28a745';
      
      // Show provider status if available
      if (data.providers) {
        const providers = Object.entries(data.providers)
          .filter(([_, configured]) => configured)
          .map(([name]) => name);
        if (providers.length > 0) {
          statusIndicator.textContent += ` • Providers: ${providers.join(', ')}`;
        }
      }
    } catch (err) {
      statusIndicator.textContent = `❌ Backend error: ${err.message}`;
      statusIndicator.style.background = '#dc3545';
    } finally {
      isChecking = false;
    }
  }

  // Add a message to the chat
  function addMessage(content, type = 'system') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = content;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Show loading state on form
  function setLoading(isLoading) {
    chatForm.querySelector('button').disabled = isLoading;
    if (isLoading) {
      chatForm.querySelector('button').textContent = 'Sending…';
    } else {
      chatForm.querySelector('button').textContent = 'Send';
    }
  }

  // Handle form submission
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const message = messageInput.value.trim();
    if (!message) return;
    
    // Add user message
    addMessage(message, 'user');
    messageInput.value = '';
    messageInput.focus();
    
    // Show loading
    setLoading(true);
    
    try {
      // Get selected values
      const assistant = assistantSelect.value;
      const mode = modeSelect.value || null; // null means use default based on assistant
      const provider = providerSelect.value || null; // null means auto-select
      
      // Prepare request
      const requestData = { message };
      if (mode) requestData.mode = mode;
      if (provider) requestData.provider = provider;
      
      // Send request to appropriate endpoint
      const response = await fetch(`/api/chat/${assistant}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      }
      
      const data = await response.json();
      
      // Add assistant response
      let prefix = '';
      if (data.mocked) prefix = '[MOCKED] ';
      if (data.provider) prefix += `[${data.provider.toUpperCase()}] `;
      
      addMessage(`${prefix}${data.reply}`, 'assistant');
      
    } catch (err) {
      addMessage(`❌ Error: ${err.message}`, 'system');
    } finally {
      setLoading(false);
    }
  });

  // Initialize
  updateStatus();
  
  // Periodically check backend status (every 30 seconds)
  setInterval(updateStatus, 30000);
  
  // Focus input on load
  messageInput.focus();
  
  // Add example messages on first load
  setTimeout(() => {
    if (chatMessages.children.length === 1) { // Only the welcome message
      addMessage('Try asking: "What should I study tonight?" with Jarvis assistant', 'system');
      addMessage('Or: "Explain this Node.js error" with DevBuddy', 'system');
    }
  }, 1000);
});
