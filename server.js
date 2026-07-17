const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*', // For development, allow all origins
    methods: ['GET', 'POST']
  }
});

// In-memory state for the poll
let pollResults = {
  'น่าน': 0,
  'เชียงใหม่': 0,
  'เกาะช้าง': 0,
  'เกาะล้าน': 0,
  'ชุมพร (ขับรถลงใต้ไปเยี่ยมพ่อแม่กัน! 🚗)': 0,
  'สิงห์บุรี (ขับรถไปเยี่ยมพ่อแม่กัน! 🚗)': 0,
};

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Send current poll results to the newly connected client
  socket.emit('poll-update', pollResults);

  // Handle floating hearts event
  socket.on('send-hearts', () => {
    // Broadcast hearts to all connected clients including the sender
    io.emit('receive-hearts');
  });

  // Handle poll voting
  socket.on('vote-poll', (option) => {
    if (pollResults[option] !== undefined) {
      pollResults[option] += 1;
    } else {
      // If it's a new custom option typed by the user
      pollResults[option] = 1;
    }
    // Broadcast updated poll results to all clients
    io.emit('poll-update', pollResults);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Socket.IO Server running on port ${PORT}`);
});
