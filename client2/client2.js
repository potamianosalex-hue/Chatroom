/*const chatroom = document.querySelector('#chatroom')
const message = document.querySelector('#message')
const sendButton = document.querySelector('#send')


await updateChatRoom()

setInterval(async () => {
  await updateChatRoom()
}, 1000)



sendButton.addEventListener('click', async evt => {
  await fetch('/send-message', {
    headers: {
      'Content-Type': 'application/json'
    },
    method: 'post',
    body: `{ "message": "${message.value}" }`
  })

  chatroom.innerHTML = chatroom.innerHTML + '<br>' + message.value
  message.value = ''
  message.focus()
})

message.addEventListener('keypress', e => {
  if (e.key === 'Enter') sendButton.click()
})




async function updateChatRoom() {
  const previusChatResponse = await fetch('/messages')
  const previusChat = await previusChatResponse.json()
  
  chatroom.innerHTML = ''
  for (const entry of previusChat) {
    chatroom.innerHTML = chatroom.innerHTML + '<br>' + entry
  }
 
}*/


// These lines grab HTML elements so JavaScript can update them.
const chatroom = document.querySelector('#chatroom');
const message = document.querySelector('#message');
const sendButton = document.querySelector('#send');
// Ask the user for a username once
let username = prompt("Enter your username:");
// Makes the cursor automatically jump into the message field
message.focus();
// 1. Create a WebSocket connection to the server
const socket = new WebSocket("ws://10.0.1.8:3000"); 
// When WebSocket connects
socket.addEventListener('open', () => {
  console.log("Connected to WebSocket server");
}); 
// When a message is received from the server
socket.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);

  if (data.type === "history") {
    data.messages.forEach(msg => addMessageToChatroom(msg));
    return;
  }

  if (data.type === "message") {
    addMessageToChatroom(data.message);
    return;
  }
});

// Function to visually display a message
function addMessageToChatroom(entry) {
  const bubble = document.createElement('div');
  bubble.classList.add('message');

  if (entry.username === username) {
    bubble.classList.add('self');
  } else {
    bubble.classList.add('other');
  }

  const time = new Date(entry.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  bubble.innerHTML = `
    <div class="bubble-text">
      <b>${entry.username}</b>: ${entry.message}
    </div>
    <div class="timestamp">${time}</div>
  `;

  chatroom.appendChild(bubble);
  chatroom.scrollTop = chatroom.scrollHeight; // auto-scroll
}

// Send button click → send message through WebSocket
sendButton.addEventListener('click', () => {
  if (!message.value) return;

  const data = {
    username: username,
    message: message.value,
    timestamp: Date.now()
  };

  // 2. Send message to WebSocket server
  socket.send(JSON.stringify(data));

  message.value = '';
  message.focus();
});


// Enter key also sends message
message.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendButton.click();
});