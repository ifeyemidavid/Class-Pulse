const express = require('express');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
    cors: { origin: "*" }
});

// Store messages per room
const rooms = new Map(); // roomId -> { messages: [], roles: { A: socketId, B: socketId } }

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join-room', ({ secret, role }) => {
        const roomId = `private_${secret}`;
        
        if (!rooms.has(roomId)) {
            rooms.set(roomId, { messages: [], roles: { A: null, B: null } });
        }
        
        const room = rooms.get(roomId);
        
        // Check if role already taken
        if (room.roles[role] && room.roles[role] !== socket.id) {
            socket.emit('error-message', `Role ${role} is already taken in this chat!`);
            return;
        }
        
        // Assign role
        room.roles[role] = socket.id;
        socket.join(roomId);
        
        // Send history
        socket.emit('room-joined', {
            roomId: roomId,
            history: room.messages
        });
        
        console.log(`${role} joined room ${roomId}`);
    });
    
    socket.on('send-message', ({ roomId, role, text }) => {
        const room = rooms.get(roomId);
        if (!room) return;
        
        const message = {
            id: Date.now(),
            authorRole: role,
            text: text,
            timestamp: new Date().toISOString()
        };
        
        room.messages.push(message);
        io.to(roomId).emit('receive-message', message);
    });
    
    socket.on('miss-you', ({ roomId, role }) => {
        const message = {
            id: Date.now(),
            authorRole: role,
            text: "💗 misses you so much! 💗",
            timestamp: new Date().toISOString(),
            isMissYou: true
        };
        
        const room = rooms.get(roomId);
        if (room) {
            room.messages.push(message);
            io.to(roomId).emit('receive-message', message);
        }
    });
    
    socket.on('disconnect', () => {
        // Clean up roles
        for (let [roomId, room] of rooms) {
            if (room.roles.A === socket.id) room.roles.A = null;
            if (room.roles.B === socket.id) room.roles.B = null;
        }
        console.log('User disconnected:', socket.id);
    });
});

server.listen(3000, () => {
    console.log('🚀 Chat server running on http://localhost:3000');
});