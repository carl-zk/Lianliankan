const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const rooms = {};

io.on('connection', socket => {
  console.log('conn', socket.id);
  socket.on('create-room', ({roomId})=>{
    rooms[roomId] = { players: [socket.id], board: null };
    socket.join(roomId);
    socket.emit('room-created', {roomId});
  });
  socket.on('join-room', ({roomId})=>{
    socket.join(roomId);
    rooms[roomId] = rooms[roomId] || { players: [] , board: null };
    rooms[roomId].players.push(socket.id);
    io.to(roomId).emit('player-joined', {roomId, players: rooms[roomId].players});
  });
  socket.on('player-move', ({roomId, move})=>{
    // broadcast move to room (server should validate move)
    socket.to(roomId).emit('opponent-move', move);
  });
  socket.on('disconnect', ()=>{ console.log('dc', socket.id) });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, ()=> console.log('server listening', PORT));