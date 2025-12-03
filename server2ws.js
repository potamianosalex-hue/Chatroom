import express from 'express';
import { WebSocketServer } from 'ws';

// Create Express app
const server = express();

// Serve static files
server.use(express.static('client2'));

// Parse JSON for safety (not strictly needed now)
server.use(express.json());

// Store chat messages in memory
const chat = [];

const PORT = 3000;
const httpServer = server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://10.0.1.8:${PORT}/`);
});

/*
  --- WEBSOCKET PART (NEW) ---
*/

// Create WebSocket server, attached to the same HTTP server
const wss = new WebSocketServer({ server: httpServer });

// When a client connects...
wss.on('connection', (ws) => {
  console.log('A user connected.');

  // 1. Send chat history to the newly connected client
  ws.send(JSON.stringify({ type: "history", messages: chat }));

  // 2. Handle incoming messages
  ws.on('message', (data) => {
    const message = JSON.parse(data);

    // Save the message
    chat.push(message);
    if (chat.length > 50) chat.shift();

    // 3. Broadcast the message to ALL connected clients
    wss.clients.forEach((client) => {
      if (client.readyState === client.OPEN) {
        client.send(JSON.stringify({ type: "message", message }));
      }
    });
  });

  // (Optional) Handle disconnects
  ws.on('close', () => {
    console.log('A user disconnected.');
  });
});
