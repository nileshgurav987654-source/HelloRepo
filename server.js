



const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory storage for signaling data
const rooms = new Map();

// Sharer sends offer
app.post('/api/offer', (req, res) => {
  const { roomId, offer } = req.body;
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      offer: null,
      answer: null,
      sharerCandidates: [],
      viewerCandidates: []
    });
  }
  rooms.get(roomId).offer = offer;
  console.log(`[Sharer Joined] Room ID: ${roomId}`);
  res.status(200).json({ message: 'Offer stored' });
});

// Viewer fetches offer
app.get('/api/offer/:roomId', (req, res) => {
  const offer = rooms.get(req.params.roomId)?.offer;
  if (!offer) return res.status(404).json({ message: 'No offer found' });
  res.status(200).json({ offer });
});

// Viewer sends answer
app.post('/api/answer', (req, res) => {
  const { roomId, answer } = req.body;
  if (!rooms.has(roomId)) {
    return res.status(404).json({ message: 'Room not found' });
  }
  rooms.get(roomId).answer = answer;
  console.log(`[Viewer Joined] Room ID: ${roomId}`);
  res.status(200).json({ message: 'Answer stored' });
});

// Sharer fetches answer
app.get('/api/answer/:roomId', (req, res) => {
  const answer = rooms.get(req.params.roomId)?.answer;
  if (!answer) return res.status(404).json({ message: 'No answer found' });
  res.status(200).json({ answer });
});

// Both sides send ICE candidates
app.post('/api/ice-candidate', (req, res) => {
  const { roomId, candidate, type } = req.body;
  if (!rooms.has(roomId)) {
    return res.status(404).json({ message: 'Room not found' });
  }
  const room = rooms.get(roomId);
  if (type === 'sharer') {
    room.sharerCandidates.push(candidate);
    console.log(`[ICE] Sharer candidate added to Room ID: ${roomId}`);
  } else {
    room.viewerCandidates.push(candidate);
    console.log(`[ICE] Viewer candidate added to Room ID: ${roomId}`);
  }
  res.status(200).json({ message: 'ICE candidate stored' });
});

// Retrieve ICE candidates
app.get('/api/ice-candidates/:roomId/:type', (req, res) => {
  const room = rooms.get(req.params.roomId);
  if (!room) return res.status(200).json([]);
  const candidates = req.params.type === 'sharer'
    ? room.sharerCandidates
    : room.viewerCandidates;
  res.status(200).json(candidates);
});

// Serve HTML pages
app.get('/sharer', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'sharer.html'));
});

app.get('/viewer', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'viewer.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Sharer: http://localhost:${PORT}/sharer`);
  console.log(`Viewer: http://localhost:${PORT}/viewer`);
});














// const express = require('express');
// const http = require('http');
// const path = require('path');
// const cors = require('cors');
// const WebSocket = require('ws');

// const app = express();
// const server = http.createServer(app);
// const wss = new WebSocket.Server({ server });

// app.use(cors());
// app.use(express.static(path.join(__dirname, 'public')));

// const rooms = new Map(); // roomId → { sharer, viewer }

// wss.on('connection', (ws) => {
//   ws.on('message', (msg) => {
//     try {
//       const data = JSON.parse(msg);
//       const { type, roomId, payload } = data;

//       if (!rooms.has(roomId)) rooms.set(roomId, {});

//       const room = rooms.get(roomId);

//       if (type === 'join') {
//         // Track sharer or viewer
//         if (payload.role === 'sharer') room.sharer = ws;
//         else if (payload.role === 'viewer') room.viewer = ws;

//       } else if (type === 'offer' && room.viewer) {
//         room.viewer.send(JSON.stringify({ type: 'offer', payload }));

//       } else if (type === 'answer' && room.sharer) {
//         room.sharer.send(JSON.stringify({ type: 'answer', payload }));

//       } else if (type === 'ice-candidate') {
//         const target = payload.role === 'sharer' ? room.viewer : room.sharer;
//         if (target) {
//           target.send(JSON.stringify({ type: 'ice-candidate', payload }));
//         }
//       }
//     } catch (err) {
//       console.error('Invalid message', err);
//     }
//   });
// });

// app.get('/sharer', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public/sharer.html'));
// });
// app.get('/viewer', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public/viewer.html'));
// });

// const PORT = process.env.PORT || 3000;
// server.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`);
// });




















// const express = require('express');
// const http = require('http');
// const path = require('path');
// const cors = require('cors');

// const app = express();
// const server = http.createServer(app);

// // Middleware
// app.use(cors());
// app.use(express.json());
// app.use(express.static(path.join(__dirname, 'public')));

// // In-memory storage for signaling data
// const rooms = new Map();

// // API Endpoints
// app.post('/api/offer', (req, res) => {
//   const { roomId, offer } = req.body;
//   if (!rooms.has(roomId)) {
//     rooms.set(roomId, {
//       offer: null,
//       answer: null,
//       sharerCandidates: [],
//       viewerCandidates: []
//     });
//   }
//   rooms.get(roomId).offer = offer;
//   res.status(200).json({ message: 'Offer stored' });
// });

// app.get('/api/offer/:roomId', (req, res) => {
//   const offer = rooms.get(req.params.roomId)?.offer;
//   if (!offer) return res.status(404).json({ message: 'No offer found' });
//   res.status(200).json({ offer });
// });

// app.post('/api/answer', (req, res) => {
//   const { roomId, answer } = req.body;
//   if (!rooms.has(roomId)) {
//     return res.status(404).json({ message: 'Room not found' });
//   }
//   rooms.get(roomId).answer = answer;
//   res.status(200).json({ message: 'Answer stored' });
// });

// app.get('/api/answer/:roomId', (req, res) => {
//   const answer = rooms.get(req.params.roomId)?.answer;
//   if (!answer) return res.status(404).json({ message: 'No answer found' });
//   res.status(200).json({ answer });
// });

// app.post('/api/ice-candidate', (req, res) => {
//   const { roomId, candidate, type } = req.body;
//   if (!rooms.has(roomId)) {
//     return res.status(404).json({ message: 'Room not found' });
//   }
//   const room = rooms.get(roomId);
//   if (type === 'sharer') {
//     room.sharerCandidates.push(candidate);
//   } else {
//     room.viewerCandidates.push(candidate);
//   }
//   res.status(200).json({ message: 'ICE candidate stored' });
// });

// app.get('/api/ice-candidates/:roomId/:type', (req, res) => {
//   const room = rooms.get(req.params.roomId);
//   if (!room) return res.status(200).json([]);
  
//   const candidates = req.params.type === 'sharer' 
//     ? room.sharerCandidates 
//     : room.viewerCandidates;
//   res.status(200).json(candidates);
// });

// // Serve HTML files
// app.get('/sharer', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public', 'sharer.html'));
// });

// app.get('/viewer', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public', 'viewer.html'));
// });

// const PORT = process.env.PORT || 3000;
// server.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
//   console.log(`Sharer: http://localhost:${PORT}/sharer`);
//   console.log(`Viewer: http://localhost:${PORT}/viewer`);
// });



// const express = require('express');
// const http = require('http');
// const path = require('path');
// const cors = require('cors');

// const app = express();
// const server = http.createServer(app);

// // Middleware
// app.use(cors());
// app.use(express.json());
// app.use(express.static(path.join(__dirname, 'public')));

// // Room storage
// const rooms = new Map();

// // API Endpoints
// app.post('/api/offer', (req, res) => {
//   const { roomId, offer } = req.body;
//   if (!rooms.has(roomId)) {
//     rooms.set(roomId, { 
//       offer: null, 
//       answer: null,
//       sharerCandidates: [],
//       viewerCandidates: []
//     });
//   }
//   rooms.get(roomId).offer = offer;
//   res.status(200).json({ message: 'Offer stored' });
// });

// app.get('/api/offer/:roomId', (req, res) => {
//   const room = rooms.get(req.params.roomId);
//   res.json(room?.offer ? { offer: room.offer } : {});
// });

// app.post('/api/answer', (req, res) => {
//   const { roomId, answer } = req.body;
//   if (!rooms.has(roomId)) {
//     return res.status(404).json({ message: 'Room not found' });
//   }
//   rooms.get(roomId).answer = answer;
//   res.status(200).json({ message: 'Answer stored' });
// });

// app.get('/api/answer/:roomId', (req, res) => {
//   const room = rooms.get(req.params.roomId);
//   res.json(room?.answer ? { answer: room.answer } : {});
// });

// app.post('/api/ice-candidate', (req, res) => {
//   const { roomId, candidate, type } = req.body;
//   if (!rooms.has(roomId)) {
//     return res.status(404).json({ message: 'Room not found' });
//   }
//   const room = rooms.get(roomId);
//   if (type === 'sharer') {
//     room.sharerCandidates.push(candidate);
//   } else {
//     room.viewerCandidates.push(candidate);
//   }
//   res.status(200).json({ message: 'ICE candidate stored' });
// });

// app.get('/api/ice-candidates/:roomId/:type', (req, res) => {
//   const room = rooms.get(req.params.roomId);
//   if (!room) return res.json([]);
//   const candidates = req.params.type === 'sharer' 
//     ? room.sharerCandidates 
//     : room.viewerCandidates;
//   res.json(candidates);
// });

// // Serve HTML
// app.get('/sharer', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public', 'sharer.html'));
// });

// app.get('/viewer', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public', 'viewer.html'));
// });

// const PORT = 3000;
// server.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });