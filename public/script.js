document.addEventListener('DOMContentLoaded', () => {
  const statusEl = document.getElementById('status');
  const checkBtn = document.getElementById('checkBtn');

  async function checkHealth() {
    statusEl.textContent = 'Checking…';
    statusEl.style.color = '#555';
    try {
      const response = await fetch('/api/health', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      statusEl.textContent = `✅ Backend OK – ${data.status} at ${new Date(data.timestamp).toLocaleTimeString()}`;
      statusEl.style.color = '#28a745';
    } catch (err) {
      statusEl.textContent = `❌ Backend error: ${err.message}`;
      statusEl.style.color = '#dc3545';
    }
  }

  checkBtn.addEventListener('click', checkHealth);
  // Also run once on load
  checkHealth();
});
