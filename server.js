const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 4000;

function sampleMultiplier() {
  const u = Math.random();
  if (u < 0.95) {
    return +(1 + Math.random() * 2.5).toFixed(2);
  } else if (u < 0.995) {
    return +(3 + Math.random() * 12).toFixed(2);
  } else {
    return +(20 + Math.random() * 200).toFixed(2);
  }
}

const HISTORY_LENGTH = 200;
let rounds = [];
for (let i = 0; i < 30; i++) rounds.push({ id: i, multiplier: sampleMultiplier(), ts: Date.now() - (30-i)*5000 });

let nextRoundId = 1000;

io.on('connection', (socket) => {
  socket.emit('init', { rounds });
  console.log('client connected', socket.id);
});

setInterval(() => {
  const multiplier = sampleMultiplier();
  const round = { id: nextRoundId++, multiplier, ts: Date.now() };
  rounds.push(round);
  if (rounds.length > HISTORY_LENGTH) rounds.shift();
  io.emit('round', round);
}, 7000 + Math.random()*3000);

app.get('/', (req, res) => {
  res.send('Crash demo server running');
});

server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
