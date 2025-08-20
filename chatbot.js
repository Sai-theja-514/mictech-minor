document.getElementById('chatbot-toggle').addEventListener('click', () => {
    const widget = document.getElementById('chatbot-widget');
    widget.style.display = widget.style.display === 'flex' ? 'none' : 'flex';
});

document.getElementById('chatbot-send').addEventListener('click', sendMessage);
document.getElementById('chatbot-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') sendMessage();
});

async function sendMessage() {
    const inputField = document.getElementById('chatbot-input');
    const message = inputField.value.trim();
    if (!message) return;

    // Display user message
    addMessage('user', message);
    inputField.value = '';

    try {
        // Send to backend (chatbot.php)
        const res = await fetch('chatbot.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });

        if (!res.ok) {
            throw new Error(`HTTP error! Status: ${res.status}`);
        }

        const data = await res.json();
        addMessage('bot', data.reply);
    } catch (error) {
        console.error('Chatbot fetch error:', error);
        addMessage('bot', '⚠️ There was a problem connecting to the server.');
    }
}

// Function to add messages to chat window
function addMessage(sender, text) {
    const msgContainer = document.createElement('div');
    msgContainer.className = sender === 'user' ? 'user-msg' : 'bot-msg';
    msgContainer.textContent = text;
    document.getElementById('chatbot-messages').appendChild(msgContainer);

    // Auto-scroll to the latest message
    document.getElementById('chatbot-messages').scrollTop = 
        document.getElementById('chatbot-messages').scrollHeight;
}
