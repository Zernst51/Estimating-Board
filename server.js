const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// In-memory storage
const boards = new Map();
const sessions = new Map();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Board endpoints
app.get('/api/boards', (req, res) => {
  const boardList = Array.from(boards.values());
  res.json(boardList);
});

app.post('/api/boards', (req, res) => {
  const { name, description } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Board name is required' });
  }

  const board = {
    id: uuidv4(),
    name,
    description: description || '',
    createdAt: new Date().toISOString(),
    sessions: []
  };

  boards.set(board.id, board);
  res.status(201).json(board);
});

app.get('/api/boards/:id', (req, res) => {
  const board = boards.get(req.params.id);
  
  if (!board) {
    return res.status(404).json({ error: 'Board not found' });
  }

  res.json(board);
});

app.delete('/api/boards/:id', (req, res) => {
  const deleted = boards.delete(req.params.id);
  
  if (!deleted) {
    return res.status(404).json({ error: 'Board not found' });
  }

  res.status(204).send();
});

// Estimation session endpoints
app.post('/api/boards/:boardId/sessions', (req, res) => {
  const { boardId } = req.params;
  const { title, votingSystem } = req.body;
  
  const board = boards.get(boardId);
  if (!board) {
    return res.status(404).json({ error: 'Board not found' });
  }

  if (!title) {
    return res.status(400).json({ error: 'Session title is required' });
  }

  const session = {
    id: uuidv4(),
    boardId,
    title,
    votingSystem: votingSystem || 'fibonacci', // fibonacci, tshirt, linear
    status: 'active', // active, revealed, closed
    votes: [],
    createdAt: new Date().toISOString()
  };

  sessions.set(session.id, session);
  board.sessions.push(session.id);
  
  res.status(201).json(session);
});

app.get('/api/sessions/:id', (req, res) => {
  const session = sessions.get(req.params.id);
  
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  res.json(session);
});

app.post('/api/sessions/:id/vote', (req, res) => {
  const { id } = req.params;
  const { userName, value } = req.body;
  
  const session = sessions.get(id);
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  if (session.status === 'closed') {
    return res.status(400).json({ error: 'Session is closed' });
  }

  if (!userName || value === undefined) {
    return res.status(400).json({ error: 'userName and value are required' });
  }

  // Remove existing vote from this user
  session.votes = session.votes.filter(v => v.userName !== userName);
  
  // Add new vote
  session.votes.push({
    userName,
    value,
    timestamp: new Date().toISOString()
  });

  res.json(session);
});

app.post('/api/sessions/:id/reveal', (req, res) => {
  const session = sessions.get(req.params.id);
  
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  session.status = 'revealed';
  res.json(session);
});

app.post('/api/sessions/:id/reset', (req, res) => {
  const session = sessions.get(req.params.id);
  
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  session.votes = [];
  session.status = 'active';
  res.json(session);
});

app.delete('/api/sessions/:id', (req, res) => {
  const session = sessions.get(req.params.id);
  
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  const board = boards.get(session.boardId);
  if (board) {
    board.sessions = board.sessions.filter(sid => sid !== req.params.id);
  }

  sessions.delete(req.params.id);
  res.status(204).send();
});

// Start server
app.listen(PORT, () => {
  console.log(`Estimating Board API server running on port ${PORT}`);
});
