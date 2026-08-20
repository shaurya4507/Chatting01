const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve index.html static file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Socket.IO real-time connection logic
io.on('connection', (socket) => {
    let currentUser = '';

    // Handle user joining
    socket.on('join chat', (username) => {
        currentUser = username || 'Anonymous';
        
        // Notify all users someone joined
        io.emit('chat message', {
            type: 'system',
            text: `${currentUser} joined the chat.`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
    });

    // Handle incoming messages
    socket.on('send message', (msg) => {
        io.emit('chat message', {
            type: 'user',
            user: currentUser,
            text: msg,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
    });

    // Handle user disconnect
    socket.on('disconnect', () => {
        if (currentUser) {
            io.emit('chat message', {
                type: 'system',
                text: `${currentUser} left the chat.`,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
        }
    });
});

// Use Railway's environment PORT or fallback to 3000 locally
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
