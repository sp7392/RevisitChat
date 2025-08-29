document.addEventListener('DOMContentLoaded', () => {
    const chatFileInput = document.getElementById('chatFile');
    const loadChatButton = document.getElementById('loadChat');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const chatDisplay = document.getElementById('chatDisplay');

    const currentUser = 'Shivam'; // Set the current user for message alignment

    loadChatButton.addEventListener('click', () => {
        const file = chatFileInput.files[0];
        if (file) {
            readChatFile(file);
        } else {
            alert('Please select a chat file.');
        }
    });

    function readChatFile(file) {
        const reader = new FileReader();

        reader.onload = (e) => {
            const content = e.target.result;
            const fileExtension = file.name.split('.').pop().toLowerCase();

            let messages = [];
            if (fileExtension === 'txt') {
                messages = parseTxtChat(content);
            } else if (fileExtension === 'json') {
                messages = parseJsonChat(content);
            } else {
                alert('Unsupported file type. Please select a .txt or .json file.');
                return;
            }
            displayChatMessages(messages);
        };

        reader.onerror = (e) => {
            console.error('Error reading file:', e);
            alert('Error reading file. Please try again.');
        };

        reader.readAsText(file);
    }

    function parseTxtChat(content) {
        const messages = [];
        // Regex to match the format: [timestamp] username: text
        // Using a global flag and a non-greedy message capture that stops before the next '['
        const chatRegex = /\[(.+?)\]\s(.*?):\s([^\[]*?)(?=\s*\[|\n|$)/g;

        let matches = Array.from(content.matchAll(chatRegex));

        matches.forEach(match => {
            const timestamp = match[1];
            const sender = match[2].trim();
            const message = match[3].trim();
            messages.push({ timestamp, sender, message });
        });

        return messages;
    }

    function parseJsonChat(content) {
        try {
            const data = JSON.parse(content);
            // Assuming JSON format is an array of objects like:
            // [{ "timestamp": "...", "sender": "...", "message": "..." }]
            if (Array.isArray(data) && data.every(item => item.timestamp && item.sender && item.message)) {
                return data;
            } else {
                alert('Invalid JSON format. Expected an array of message objects with timestamp, sender, and message properties.');
                return [];
            }
        } catch (error) {
            console.error('Error parsing JSON:', error);
            alert('Error parsing JSON file. Please ensure it is valid JSON.');
            return [];
        }
    }

    function displayChatMessages(messages) {
        chatDisplay.innerHTML = ''; // Clear previous messages
        messages.forEach(msg => {
            const messageElement = document.createElement('div');
            messageElement.classList.add('message');
            // Assign a class based on sender for styling
            // Assign a class based on sender for styling and alignment
            if (msg.sender.toLowerCase() === currentUser.toLowerCase()) {
                messageElement.classList.add('my-message');
            } else {
                messageElement.classList.add('other-message'); // Generic class for other users
            }
            messageElement.classList.add(`sender-${msg.sender.replace(/\s/g, '-').toLowerCase()}`); // Keep for potential unique styling per sender

            messageElement.innerHTML = `
                <span class="sender">${msg.sender}:</span>
                <span class="text">${msg.message}</span>
                <span class="timestamp">${msg.timestamp}</span>
            `;
            chatDisplay.appendChild(messageElement);
        });
        chatDisplay.scrollTop = chatDisplay.scrollHeight; // Scroll to bottom
    }

    // Dark Mode Toggle
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
    });
});
