**English** | [Bahasa Indonesia](README.id.md)

# ChatNgobrol

ChatNgobrol is a realtime chat room web app with a cartoon look. A visitor enters a name, joins or creates a room, and starts chatting. There is no registration and no login. Messages appear on the screen of everyone in the same room without reloading the page.

It is a personal project built to learn WebSocket, ElysiaJS, SvelteKit (Svelte 5), and Drizzle ORM. The backend uses native WebSocket instead of Socket.io.

## Screenshots

<p align="center">
  <img src="docs/screenshots/chatngobrol-1.webp" width="100%" alt="ChatNgobrol" />
</p>
<p align="center">
  <img src="docs/screenshots/chatngobrol-2.webp" width="49%" alt="ChatNgobrol" />
  <img src="docs/screenshots/chatngobrol-3.webp" width="49%" alt="ChatNgobrol" />
</p>

## Features

- Realtime chat over native WebSocket, with no sign-up.
- Multiple rooms. Each room has its own conversation and its own list of online users.
- Presence: a sidebar lists the users online in the room, each with a blob-shaped avatar whose color is derived from the name.
- Typing indicator (three bouncing dots).
- Emoji reactions (thumbs up, heart, laugh, surprised, sad, fire), stored in the database and updated live for everyone.
- Toast notifications when a user joins or leaves a room.
- Dark mode toggle, saved in the browser.
- Automatic cleanup: every 5 minutes the server deletes rooms with no activity for 30 minutes and no users online, together with their messages and reactions.
- The last 100 messages of a room are loaded when someone opens it.
- Accessibility: keyboard navigation, visible focus rings, and `prefers-reduced-motion` is respected.

## Tech stack

| Part | Technology |
|---|---|
| Runtime | Bun |
| Backend | ElysiaJS, native WebSocket, `@elysiajs/cors` |
| Database | SQLite (`bun:sqlite`) with Drizzle ORM and drizzle-kit |
| Frontend | SvelteKit with Svelte 5, TypeScript, Tailwind CSS v4 |
| Fonts | Baloo 2 and Nunito (Google Fonts) |

## How it works

- The frontend opens one WebSocket per room at `ws://localhost:3001/ws/chat?room={room}&username={name}` and reconnects when the connection drops.
- The backend keeps the open connections and the typing users of each room in memory, and broadcasts events to the other connections in the same room.
- Rooms, messages, and reactions are stored in SQLite (`rooms`, `messages`, `reactions` tables).
- REST endpoints list rooms, create a room (idempotent), and return a room's recent messages.

### REST endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `GET` | `/api/rooms` | All rooms with the online count |
| `POST` | `/rooms` | Create a room (idempotent) |
| `GET` | `/rooms/:name` | Get a room by name |
| `GET` | `/rooms/:name/messages` | Last 100 messages with their reactions |

### WebSocket messages

Client to server: `chat`, `typing_start`, `typing_stop`, `react`, `unreact`.
Server to client: `connected`, `chat`, `chat_ack`, `user_joined`, `user_left`, `typing_update`, `reaction_update`.

## Project structure

```
live-chat-room/
├── backend/
│   ├── src/
│   │   ├── index.ts        # Server entry point and room cleanup interval
│   │   ├── db/             # SQLite connection and Drizzle schema
│   │   ├── routes/rooms.ts # REST endpoints
│   │   └── ws/chat.ts      # WebSocket handler
│   ├── drizzle/            # Migrations
│   └── drizzle.config.ts
└── frontend/
    └── src/
        ├── routes/         # Home (room list) and room/[name] (chat UI)
        ├── lib/stores/     # Svelte stores and WebSocket manager
        └── lib/components/ # ChatBubble, Avatar, TypingIndicator, OnlineSidebar, Toast, DarkModeToggle
```

## Getting started

Prerequisite: [Bun](https://bun.sh).

```bash
# Backend
cd backend
bun install
bun run db:push     # creates chatngobrol.db with the three tables
bun run dev         # http://localhost:3001

# Frontend (in a second terminal)
cd frontend
bun install
bun run dev         # http://localhost:5173
```

The frontend calls the backend at `http://localhost:3001` (the address is written in the frontend source), so run both together. No environment variables are needed.

## Context

Personal project built for learning realtime web development.
