# Estimating-Board
Backend API for an estimating board project (similar to planning poker/scrum poker).

## Features
- Create and manage estimation boards
- Create estimation sessions with different voting systems (Fibonacci, T-shirt sizes, etc.)
- Submit and track votes from team members
- Reveal votes when ready
- Reset sessions for new rounds

## Setup

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

```bash
npm install
```

### Running the Server

```bash
npm start
```

The server will start on port 3000 by default. You can change this by setting the `PORT` environment variable.

## API Endpoints

### Health Check
- `GET /health` - Check if the server is running

### Boards
- `GET /api/boards` - Get all boards
- `POST /api/boards` - Create a new board
  - Body: `{ "name": "Board Name", "description": "Optional description" }`
- `GET /api/boards/:id` - Get a specific board
- `DELETE /api/boards/:id` - Delete a board

### Estimation Sessions
- `POST /api/boards/:boardId/sessions` - Create a new estimation session
  - Body: `{ "title": "Session Title", "votingSystem": "fibonacci" }`
  - Voting systems: `fibonacci`, `tshirt`, `linear`
- `GET /api/sessions/:id` - Get a specific session
- `POST /api/sessions/:id/vote` - Submit a vote
  - Body: `{ "userName": "John", "value": "5" }`
- `POST /api/sessions/:id/reveal` - Reveal all votes
- `POST /api/sessions/:id/reset` - Reset the session (clear votes)
- `DELETE /api/sessions/:id` - Delete a session

## Example Usage

### Create a Board
```bash
curl -X POST http://localhost:3000/api/boards \
  -H "Content-Type: application/json" \
  -d '{"name": "My Team Board", "description": "Sprint Planning"}'
```

### Create a Session
```bash
curl -X POST http://localhost:3000/api/boards/{boardId}/sessions \
  -H "Content-Type: application/json" \
  -d '{"title": "User Story #123", "votingSystem": "fibonacci"}'
```

### Submit a Vote
```bash
curl -X POST http://localhost:3000/api/sessions/{sessionId}/vote \
  -H "Content-Type: application/json" \
  -d '{"userName": "Alice", "value": "8"}'
```

### Reveal Votes
```bash
curl -X POST http://localhost:3000/api/sessions/{sessionId}/reveal
``` 
