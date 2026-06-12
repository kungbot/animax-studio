const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
require('dotenv').config();

const projectRouter = require('./routes/projects');
const aiRouter = require('./routes/ai');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// REST Routes
app.use('/api/projects', projectRouter);
app.use('/api/ai', aiRouter);

// Base Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'Animax Studio Backend' });
});

// Create HTTP server for WebSocket integration
const server = http.createServer(app);

// WebSocket Server for Real-Time Collaboration
const wss = new WebSocket.Server({ server });

// Map of collaboration sessions: projectId -> Set of connected WebSocket clients
const sessions = new Map();

wss.on('connection', (ws, req) => {
  let currentSessionId = null;

  console.log('New client connected to Animax Collaboration Hub.');

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      switch (data.type) {
        case 'join':
          // User joining a specific project room
          currentSessionId = data.projectId;
          if (!sessions.has(currentSessionId)) {
            sessions.set(currentSessionId, new Set());
          }
          sessions.get(currentSessionId).add(ws);
          console.log(`User joined session room: ${currentSessionId}`);
          break;

        case 'stroke':
        case 'frame_add':
        case 'layer_opacity':
          // Broadcast stroke drawings or timeline operations to all other clients in the project room
          if (currentSessionId && sessions.has(currentSessionId)) {
            const clients = sessions.get(currentSessionId);
            clients.forEach(client => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(data));
              }
            });
          }
          break;

        default:
          console.log(`Unknown packet protocol: ${data.type}`);
      }
    } catch (err) {
      console.error('Error parsing collaborative socket message:', err.message);
    }
  });

  ws.on('close', () => {
    if (currentSessionId && sessions.has(currentSessionId)) {
      const clients = sessions.get(currentSessionId);
      clients.delete(ws);
      if (clients.size === 0) {
        sessions.delete(currentSessionId);
      }
      console.log(`User disconnected from session room: ${currentSessionId}`);
    }
  });
});

// Start Server
server.listen(port, () => {
  console.log(`🚀 Animax Studio Server listening on port ${port}`);
});
