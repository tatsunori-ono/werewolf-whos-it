const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);
const PORT = process.env.PORT || 8080;

app.get('/', (req, res) => res.sendFile(__dirname + '/index.html'));

// rooms: code -> { hostId }
const rooms = {};

io.on('connection', (socket) => {
  let myRoom = null;

  socket.on('create_room', ({ code }) => {
    if (rooms[code]) { socket.emit('room_error', 'Code taken, try again.'); return; }
    myRoom = code;
    socket.join(code);
    rooms[code] = { hostId: socket.id };
    socket.emit('room_ok');
  });

  socket.on('join_room', ({ code, name }) => {
    if (!rooms[code]) { socket.emit('room_error', 'No room with code ' + code + '.'); return; }
    myRoom = code;
    socket.join(code);
    io.to(rooms[code].hostId).emit('client_msg', { from: socket.id, data: { t: 'join', name } });
    socket.emit('room_ok');
  });

  // Client -> Host
  socket.on('to_host', ({ data }) => {
    if (!myRoom || !rooms[myRoom]) return;
    io.to(rooms[myRoom].hostId).emit('client_msg', { from: socket.id, data });
  });

  // Host -> All clients
  socket.on('broadcast', ({ data }) => {
    socket.to(myRoom).emit('host_msg', data);
  });

  // Host -> Specific client
  socket.on('to_client', ({ targetId, data }) => {
    io.to(targetId).emit('host_msg', data);
  });

  socket.on('disconnect', () => {
    if (!myRoom) return;
    if (rooms[myRoom] && rooms[myRoom].hostId === socket.id) {
      socket.to(myRoom).emit('host_msg', { t: 'host_disconnected' });
      delete rooms[myRoom];
    } else if (rooms[myRoom]) {
      io.to(rooms[myRoom].hostId).emit('client_msg', { from: socket.id, data: { t: 'disconnect' } });
    }
  });
});

httpServer.listen(PORT, () => console.log('Listening on port', PORT));
